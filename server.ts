import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-helium';

const app = express();
app.use(express.json({ limit: '1mb' }));

interface LessonRequestBody {
  niveauScolaire?: string;
  matiere?: string;
  titreLecon?: string;
  duree?: string;
  objectifsPedagogiques?: string;
  competencesVisees?: string;
  prerequis?: string;
  difficultesEleves?: string;
}

const LESSON_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    metadata: {
      type: 'object',
      properties: {
        niveauScolaire: { type: 'string' },
        matiere: { type: 'string' },
        titreLecon: { type: 'string' },
        duree: { type: 'string' },
        domaine: {
          type: 'string',
          description: 'Domaine ou axe du programme primaire marocain (ex. Nombres et calcul, Le vivant, Matière et énergie, Compréhension de l’écrit).',
        },
        methode: {
          type: 'string',
          description: 'Approche pédagogique privilégiée (ex. Démarche d’investigation, Résolution de problèmes, Approche par compétences).',
        },
      },
      required: ['niveauScolaire', 'matiere', 'titreLecon', 'duree', 'domaine', 'methode'],
    },
    objectifsPedagogiques: {
      type: 'array',
      items: { type: 'string' },
      description: '3 à 5 objectifs opérationnels formulés avec des verbes d’action mesurables (taxonomie de Bloom).',
    },
    competences: {
      type: 'array',
      items: { type: 'string' },
      description: '3 à 5 compétences disciplinaires et transversales visées (programme marocain du primaire).',
    },
    materielDidactique: {
      type: 'array',
      items: { type: 'string' },
      description: 'Liste concrète et accessible du matériel didactique pour une classe primaire marocaine (collectif et individuel).',
    },
    situationDeDepart: {
      type: 'object',
      properties: {
        contexte: {
          type: 'string',
          description: 'Situation-problème ancrée dans le vécu quotidien des élèves marocains.',
        },
        questionDeclenchante: {
          type: 'string',
          description: 'Question ouverte mobilisant la curiosité et les représentations initiales.',
        },
        hypothesesAttendues: {
          type: 'array',
          items: { type: 'string' },
          description: '2 à 4 hypothèses ou pistes de réponse plausibles des élèves.',
        },
      },
      required: ['contexte', 'questionDeclenchante', 'hypothesesAttendues'],
    },
    deroulement: {
      type: 'array',
      description: '4 à 6 phases chronologiques dont la somme des durées correspond exactement à la durée totale demandée.',
      items: {
        type: 'object',
        properties: {
          etape: { type: 'string' },
          duree: { type: 'string', description: 'Ex. 10 min' },
          modalite: { type: 'string', description: 'Ex. Collectif, Binômes, Groupes de 4, Individuel' },
          description: { type: 'string' },
          activiteEnseignant: { type: 'string' },
          activiteApprenants: { type: 'string' },
          traceEcrite: { type: 'string' },
        },
        required: [
          'etape',
          'duree',
          'modalite',
          'description',
          'activiteEnseignant',
          'activiteApprenants',
          'traceEcrite',
        ],
      },
    },
    activitesEnseignant: {
      type: 'array',
      items: { type: 'string' },
      description: 'Synthèse structurée des gestes professionnels, guidage et postures de l’enseignant.',
    },
    activitesApprenants: {
      type: 'array',
      items: { type: 'string' },
      description: 'Synthèse des tâches actives réalisées par les élèves tout au long de la séance.',
    },
    differenciationPedagogique: {
      type: 'object',
      properties: {
        soutien: {
          type: 'array',
          items: { type: 'string' },
          description: 'Actions concrètes d’étayage pour les élèves rencontrant les difficultés signalées.',
        },
        consolidation: {
          type: 'array',
          items: { type: 'string' },
          description: 'Actions d’entraînement autonome pour le groupe intermédiaire.',
        },
        approfondissement: {
          type: 'array',
          items: { type: 'string' },
          description: 'Défis ou prolongements pour les élèves rapides.',
        },
        adaptations: {
          type: 'array',
          items: { type: 'string' },
          description: 'Adaptations inclusives (support visuel, rythme, tutorat entre pairs, verbalisation).',
        },
      },
      required: ['soutien', 'consolidation', 'approfondissement', 'adaptations'],
    },
    evaluation: {
      type: 'object',
      properties: {
        diagnostique: { type: 'string' },
        formative: { type: 'string' },
        sommative: { type: 'string' },
        consigneEleves: {
          type: 'array',
          items: { type: 'string' },
          description: '2 à 3 exercices ou items concrets prêts à copier au tableau.',
        },
      },
      required: ['diagnostique', 'formative', 'sommative', 'consigneEleves'],
    },
    criteresDeReussite: {
      type: 'array',
      description: '3 à 5 critères d’évaluation observables avec indicateurs mesurables.',
      items: {
        type: 'object',
        properties: {
          critere: { type: 'string' },
          indicateur: { type: 'string' },
          niveauAttendu: { type: 'string' },
        },
        required: ['critere', 'indicateur', 'niveauAttendu'],
      },
    },
    remediation: {
      type: 'array',
      description: '2 à 4 actions de remédiation ciblées directement liées aux difficultés des élèves.',
      items: {
        type: 'object',
        properties: {
          difficulteCiblee: { type: 'string' },
          strategie: { type: 'string' },
          activiteProposee: { type: 'string' },
        },
        required: ['difficulteCiblee', 'strategie', 'activiteProposee'],
      },
    },
  },
  required: [
    'metadata',
    'objectifsPedagogiques',
    'competences',
    'materielDidactique',
    'situationDeDepart',
    'deroulement',
    'activitesEnseignant',
    'activitesApprenants',
    'differenciationPedagogique',
    'evaluation',
    'criteresDeReussite',
    'remediation',
  ],
};

const SYSTEM_INSTRUCTION = `Tu es un inspecteur pédagogique et formateur expert du cycle primaire au Maroc, spécialisé dans les approches STEM, l'évaluation critériée et l'approche par compétences (conformément aux orientations pédagogiques officielles du Ministère de l'Éducation Nationale, du Préscolaire et des Sports au Maroc).

Règles impératives :
1. Rédige intégralement en français professionnel, clair, précis et directement exploitable en classe primaire (aucun anglicisme inutile, aucune formule vague).
2. Respecte scrupuleusement le niveau scolaire indiqué (1re à 6e année primaire / 1AP à 6AP), la matière, la durée totale (la somme des durées des phases du déroulement doit correspondre EXACTEMENT à la durée demandée) et les prérequis.
3. Adapte la démarche à la matière :
   - Éveil scientifique / Activités scientifiques / STEM : démarche d'investigation (situation-problème, question, hypothèses, observation/expérimentation/modélisation, synthèse, transfert).
   - Mathématiques : calcul mental ou rappel bref, situation-problème, recherche et manipulation, mise en commun et institutionnalisation, entraînement, réinvestissement.
   - Langues / Français : mise en situation et motivation, observation/découverte, compréhension/structuration, entraînement guidé, production/transfert.
4. Ancrage contextuel marocain naturel et sobre (exemples du quotidien, matériel simple et réaliste disponible dans une école primaire publique ou privée : ardoises, tableau, jetons, bouchons, objets usuels, schémas, cahier de l'élève).
5. Réponds explicitement aux difficultés des élèves renseignées par l'enseignant dans la différenciation pédagogique et dans le plan de remédiation.
6. Produis uniquement un objet JSON strictement conforme au schéma fourni.`;

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'La clé API Gemini n’est pas configurée sur le serveur. Veuillez la vérifier dans Settings > Secrets.'
    ) as Error & { statusCode?: number };
    err.statusCode = 500;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function isRetryableError(err: unknown): boolean {
  const status = getErrorStatus(err);
  if (status === 502 || status === 503 || status === 504 || status === 500) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return msg.includes('timeout') || msg.includes('econnreset') || msg.includes('fetch failed');
}

function getErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const candidate = err as { status?: number; statusCode?: number; code?: number };
  if (typeof candidate.status === 'number') return candidate.status;
  if (typeof candidate.statusCode === 'number') return candidate.statusCode;
  if (typeof candidate.code === 'number') return candidate.code;
  return undefined;
}

function mapErrorToFrench(err: unknown): { status: number; message: string } {
  const status = getErrorStatus(err);
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key')
  ) {
    return {
      status: 403,
      message:
        'La clé API Gemini est invalide ou non autorisée. Veuillez vérifier votre clé dans le panneau Settings > Secrets.',
    };
  }

  if (status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message:
        'Le quota de l’API Gemini a été atteint temporairement. Veuillez patienter quelques instants avant de réessayer ou vérifier la facturation de votre clé dans Settings > Secrets.',
    };
  }

  if (status === 404 || lower.includes('not_found')) {
    return {
      status: 502,
      message:
        'Le modèle Gemini demandé est temporairement indisponible. Veuillez réessayer dans un instant.',
    };
  }

  if (rawMessage.includes('La clé API Gemini n’est pas configurée')) {
    return { status: 500, message: rawMessage };
  }

  return {
    status: status && status >= 400 && status < 600 ? status : 500,
    message:
      'Impossible de générer la fiche pédagogique pour le moment. Veuillez réessayer dans quelques secondes.',
  };
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/generate-lesson', async (req: Request, res: Response) => {
  try {
    const body = (req.body ?? {}) as LessonRequestBody;
    const niveauScolaire = cleanText(body.niveauScolaire, 100);
    const matiere = cleanText(body.matiere, 120);
    const titreLecon = cleanText(body.titreLecon, 200);
    const duree = cleanText(body.duree, 60);
    const objectifsPedagogiques = cleanText(body.objectifsPedagogiques, 1500);
    const competencesVisees = cleanText(body.competencesVisees, 1500);
    const prerequis = cleanText(body.prerequis, 1200);
    const difficultesEleves = cleanText(body.difficultesEleves, 1500);

    const missing: string[] = [];
    if (!niveauScolaire) missing.push('Niveau scolaire');
    if (!matiere) missing.push('Matière');
    if (!titreLecon) missing.push('Titre de la leçon');
    if (!duree) missing.push('Durée');

    if (missing.length > 0) {
      res.status(400).json({
        error: `Veuillez renseigner les champs obligatoires : ${missing.join(', ')}.`,
      });
      return;
    }

    const ai = createGeminiClient();

    const prompt = `Prépare une fiche pédagogique complète, détaillée et directement exploitable en classe primaire au Maroc à partir des paramètres suivants :

- Niveau scolaire : ${niveauScolaire}
- Matière : ${matiere}
- Titre de la leçon : ${titreLecon}
- Durée totale de la séance : ${duree}
- Objectifs pédagogiques souhaités par l’enseignant : ${objectifsPedagogiques || 'À formuler avec précision en cohérence avec le programme officiel marocain.'}
- Compétences visées : ${competencesVisees || 'À préciser selon l’approche par compétences du cycle primaire marocain.'}
- Prérequis des élèves : ${prerequis || 'À identifier selon la progression annuelle du niveau.'}
- Difficultés fréquentes des élèves : ${difficultesEleves || 'Difficultés courantes à anticiper pour ce niveau et cette notion.'}

Assure-toi que :
1. Les 11 sections obligatoires soient riches, concrètes et cohérentes entre elles.
2. La somme des durées des étapes dans "deroulement" soit exactement égale à "${duree}".
3. Les activités de l’enseignant et celles des apprenants reflètent une pédagogie active.
4. La différenciation, l’évaluation (avec consignes prêtes à utiliser), les critères de réussite et la remédiation soient opérationnels.`;

    let lastError: unknown;
    let interaction;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        interaction = await ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction: SYSTEM_INSTRUCTION,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: LESSON_RESPONSE_SCHEMA,
          },
        });
        break;
      } catch (err) {
        lastError = err;
        if (attempt === 0 && isRetryableError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 900));
          continue;
        }
        throw err;
      }
    }

    if (!interaction) {
      throw lastError ?? new Error('Réponse vide du service Gemini.');
    }

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'Le modèle n’a renvoyé aucun contenu exploitable. Veuillez réessayer.',
      });
      return;
    }

    let parsedPlan;
    try {
      parsedPlan = JSON.parse(rawText);
    } catch {
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
      parsedPlan = JSON.parse(cleaned);
    }

    res.json({ plan: parsedPlan });
  } catch (err) {
    console.error('Erreur lors de la génération de la fiche pédagogique:', err);
    const mapped = mapErrorToFrench(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`STEM & Évaluation Hub prêt sur http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Échec du démarrage du serveur:', err);
  process.exit(1);
});
