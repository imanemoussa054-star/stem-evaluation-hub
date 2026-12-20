import { GoogleGenAI } from '@google/genai';

export const MODEL_NAME = 'gemini-helium';

export interface LessonRequestBody {
  categorieNiveau?: string;
  niveauScolaire?: string;
  matiere?: string;
  titreLecon?: string;
  duree?: string;
  objectifsPedagogiques?: string;
  competencesVisees?: string;
  prerequis?: string;
  difficultesEleves?: string;
}

export interface LessonGenerationResult {
  status: number;
  plan?: unknown;
  error?: string;
  diagnostic?: {
    httpStatus: number;
    code?: string;
    detail?: string;
    model: string;
    durationMs?: number;
  };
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
          description:
            'Domaine ou axe du programme marocain (ex. Nombres et calcul, Le vivant, Matière et énergie, Didactique universitaire, Maintenance industrielle).',
        },
        methode: {
          type: 'string',
          description:
            'Approche pédagogique privilégiée (ex. Démarche d’investigation, Résolution de problèmes, Cours magistral interactif / Séminaire, APC).',
        },
      },
      required: ['niveauScolaire', 'matiere', 'titreLecon', 'duree', 'domaine', 'methode'],
    },
    objectifsPedagogiques: {
      type: 'array',
      items: { type: 'string' },
      description: '3 à 5 objectifs opérationnels formulés avec des verbes d’action mesurables.',
    },
    competences: {
      type: 'array',
      items: { type: 'string' },
      description: '3 à 5 compétences disciplinaires, transversales, académiques ou métier visées.',
    },
    materielDidactique: {
      type: 'array',
      items: { type: 'string' },
      description: 'Liste concrète du matériel didactique, scientifique, numérique ou professionnel.',
    },
    situationDeDepart: {
      type: 'object',
      properties: {
        contexte: {
          type: 'string',
          description: 'Situation-problème ou problématique ancrée dans le contexte du public cible.',
        },
        questionDeclenchante: {
          type: 'string',
          description: 'Question ouverte ou problématique mobilisant la réflexion initiale.',
        },
        hypothesesAttendues: {
          type: 'array',
          items: { type: 'string' },
          description: '2 à 4 hypothèses ou pistes de réponse plausibles.',
        },
      },
      required: ['contexte', 'questionDeclenchante', 'hypothesesAttendues'],
    },
    deroulement: {
      type: 'array',
      description:
        '4 à 6 phases chronologiques dont la somme des durées correspond exactement à la durée totale demandée.',
      items: {
        type: 'object',
        properties: {
          etape: { type: 'string' },
          duree: { type: 'string', description: 'Ex. 10 min' },
          modalite: {
            type: 'string',
            description: 'Ex. Collectif, Binômes, Groupes, Séminaire, Atelier pratique, Individuel',
          },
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
      description: 'Synthèse structurée des gestes professionnels et de l’accompagnement.',
    },
    activitesApprenants: {
      type: 'array',
      items: { type: 'string' },
      description: 'Synthèse des tâches actives réalisées par les apprenants/étudiants/participants.',
    },
    differenciationPedagogique: {
      type: 'object',
      properties: {
        soutien: { type: 'array', items: { type: 'string' } },
        consolidation: { type: 'array', items: { type: 'string' } },
        approfondissement: { type: 'array', items: { type: 'string' } },
        adaptations: { type: 'array', items: { type: 'string' } },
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
          description: '2 à 3 exercices, études de cas ou consignes prêtes à utiliser.',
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
      description: '2 à 4 actions de remédiation ou régulation ciblées.',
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

const SYSTEM_INSTRUCTION = `Tu es un expert en ingénierie pédagogique, inspecteur et enseignant-chercheur connaissant l'ensemble du système éducatif et de formation au Maroc (éducation préscolaire, enseignement primaire, secondaire collégial, secondaire qualifiant, enseignement supérieur universitaire, formation professionnelle, formation continue et formation des adultes).

Règles impératives :
1. Rédige intégralement en français professionnel, clair, précis et directement exploitable par l'enseignant, le professeur, l'enseignant-chercheur ou le formateur.
2. Adapte strictement le niveau de langage, la complexité conceptuelle, les objectifs (taxonomie de Bloom ou référentiels universitaires/professionnels), les compétences, les supports didactiques, la démarche, les activités et les critères d'évaluation au niveau exact sélectionné.
3. Respecte scrupuleusement la durée totale : la somme des durées des phases du déroulement doit correspondre EXACTEMENT à la durée demandée.
4. Adapte la posture et les modalités selon la catégorie d'enseignement :
   - Éducation préscolaire (PS, MS, GS) : approche ludique, sensorielle, psychomotrice, manipulation concrète, rituels courts, verbalisation et observation bienveillante (éviter les tâches écrites lourdes).
   - Enseignement primaire (1ère à 6ème année) : approche par compétences, manipulation concrète, démarche d'investigation en sciences/STEM, situations-problèmes, ardoises, tableau, cahier.
   - Enseignement secondaire collégial (1ère à 3ème année collège) : démarche scientifique et expérimentale, travaux pratiques encadrés, résolution de problèmes, autonomie progressive.
   - Enseignement secondaire qualifiant (Tronc commun, 1ère & 2ème année baccalauréat) : rigueur analytique et méthodologique, modélisation, raisonnement structuré, argumentation, préparation aux épreuves certifiantes et au baccalauréat.
   - Enseignement supérieur (Licence L1/L2/L3, Master M1/M2, Doctorat, Formation universitaire spécialisée) : adopte un cadre résolument académique et universitaire — cours magistral interactif (CM), travaux dirigés (TD), travaux pratiques (TP), séminaires, ateliers pratiques, activités de recherche (revue de littérature, méthodologie, esprit critique, problématisation, références scientifiques), évaluation académique (contrôle continu, soutenance, dossier de recherche, grille critériée universitaire, évaluation par les pairs) et accompagnement scientifique (ne jamais utiliser d'outils scolaires enfantins comme ardoises ou cahier de classe).
   - Formation professionnelle (Technicien spécialisé, Technicien, Qualification, Spécialisation) : approche par compétences métier (APC professionnelle), mise en situation d'atelier, normes qualité/hygiène/sécurité (QHSE), outils professionnels réels, évaluation sur tâche pratique et remédiation technique.
   - Formation continue et formation des adultes (Formation initiale, continue, adultes, formation des formateurs) : andragogie, valorisation de l'expérience antérieure des participants, études de cas concrets, ateliers collaboratifs, co-construction, transfert immédiat en situation professionnelle et auto-évaluation/co-évaluation réflexive.
5. Réponds explicitement aux difficultés des apprenants/étudiants/participants renseignées dans la différenciation pédagogique et dans le plan de remédiation (ou d'accompagnement/régulation).
6. Produis uniquement un objet JSON strictement conforme au schéma fourni.`;

function getLevelSpecificGuidance(categorieNiveau: string, niveauScolaire: string): string {
  const combined = `${categorieNiveau} ${niveauScolaire}`.toLowerCase();

  if (combined.includes('préscolaire') || combined.includes('section')) {
    return 'Cadre préscolaire : privilégie des activités ludiques, sensorielles, rythmées et très courtes, la manipulation, la verbalisation et une évaluation par observation directe bienveillante.';
  }
  if (
    combined.includes('supérieur') ||
    combined.includes('licence') ||
    combined.includes('master') ||
    combined.includes('doctorat') ||
    combined.includes('universitaire')
  ) {
    return 'Cadre universitaire / enseignement supérieur : intègre explicitement enseignement académique (cours magistral interactif, TD), séminaires, ateliers pratiques/TP, activités de recherche scientifique, esprit critique, bibliographie ou méthodologie et évaluation académique (grille critériée, soutenance, contrôle continu, retour par les pairs). Adapte le vocabulaire : étudiants / doctorants, enseignant-chercheur, syllabus/support scientifique, amphithéâtre/salle de séminaire/laboratoire.';
  }
  if (
    combined.includes('professionnelle') ||
    combined.includes('technicien') ||
    combined.includes('qualification') ||
    combined.includes('spécialisation')
  ) {
    return 'Cadre formation professionnelle (APC) : privilégie les mises en situation d’atelier, l’utilisation d’équipements métier, les consignes qualité/hygiène/sécurité (QHSE), les livrables techniques et l’évaluation par mise en situation pratique.';
  }
  if (
    combined.includes('continue') ||
    combined.includes('adulte') ||
    combined.includes('formateur') ||
    combined.includes('formation initiale')
  ) {
    return 'Cadre andragogie / formation continue et des adultes : mobilise l’expérience professionnelle des participants, des études de cas authentiques, des ateliers collaboratifs, le transfert opérationnel et l’évaluation réflexive ou entre pairs.';
  }
  if (
    combined.includes('qualifiant') ||
    combined.includes('tronc commun') ||
    combined.includes('baccalauréat')
  ) {
    return 'Cadre secondaire qualifiant (lycée) : développe la rigueur conceptuelle, la démonstration/modélisation, l’esprit critique, la méthodologie d’examen et la différenciation vers le niveau baccalauréat.';
  }
  if (combined.includes('collégial') || combined.includes('collège')) {
    return 'Cadre secondaire collégial : équilibre démarche scientifique/expérimentale, travaux pratiques encadrés, formalisation progressive et autonomie des élèves.';
  }
  return 'Cadre enseignement primaire : favorise la manipulation concrète, les situations-problèmes du quotidien, la démarche d’investigation guidée et les traces écrites structurées.';
}

function redactSecrets(text: string): string {
  const apiKey = process.env.GEMINI_API_KEY;
  let safe = text;
  if (apiKey && apiKey.length >= 8) {
    safe = safe.split(apiKey).join('[CLÉ_MASQUÉE]');
  }
  return safe.replace(/AIza[0-9A-Za-z\-_]{10,}/g, '[CLÉ_MASQUÉE]').slice(0, 400);
}

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'La clé API Gemini n’est pas configurée sur le serveur. Veuillez définir GEMINI_API_KEY dans les variables d’environnement (Settings > Secrets ou tableau de bord Vercel).'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 500;
    err.code = 'MISSING_GEMINI_API_KEY';
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const candidate = err as { status?: number; statusCode?: number; code?: number };
  if (typeof candidate.status === 'number') return candidate.status;
  if (typeof candidate.statusCode === 'number') return candidate.statusCode;
  if (typeof candidate.code === 'number') return candidate.code;
  return undefined;
}

function getErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const candidate = err as { code?: string | number; status?: string | number; name?: string };
  if (typeof candidate.code === 'string' && candidate.code) return candidate.code;
  if (typeof candidate.status === 'string' && candidate.status) return candidate.status;
  if (typeof candidate.name === 'string' && candidate.name && candidate.name !== 'Error') {
    return candidate.name;
  }
  return undefined;
}

function isRetryableError(err: unknown): boolean {
  const status = getErrorStatus(err);
  if (status === 502 || status === 503 || status === 504 || status === 500) {
    return true;
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : '';
  return msg.includes('timeout') || msg.includes('econnreset') || msg.includes('fetch failed');
}

function mapError(err: unknown, durationMs: number): LessonGenerationResult {
  const rawStatus = getErrorStatus(err);
  const rawCode = getErrorCode(err);
  const rawMessage = err instanceof Error ? err.message : String(err);
  const safeDetail = redactSecrets(rawMessage);
  const lower = rawMessage.toLowerCase();
  const isDev = process.env.NODE_ENV !== 'production';

  let status = rawStatus && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
  let error =
    'Impossible de générer la fiche pédagogique pour le moment. Veuillez réessayer dans quelques secondes.';
  let code = rawCode || 'GEMINI_GENERATION_ERROR';

  if (rawCode === 'MISSING_GEMINI_API_KEY' || rawMessage.includes('GEMINI_API_KEY')) {
    status = 500;
    code = 'MISSING_GEMINI_API_KEY';
    error =
      'La clé API Gemini (GEMINI_API_KEY) n’est pas configurée côté serveur. Vérifiez les variables d’environnement de votre déploiement (Settings > Secrets ou Vercel).';
  } else if (
    rawStatus === 401 ||
    rawStatus === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key')
  ) {
    status = 403;
    code = rawCode || 'API_KEY_INVALID';
    error =
      'La clé API Gemini est invalide ou non autorisée. Vérifiez votre clé dans Settings > Secrets ou dans les variables d’environnement Vercel.';
  } else if (rawStatus === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    status = 429;
    code = rawCode || 'RESOURCE_EXHAUSTED';
    error =
      'Le quota de l’API Gemini a été atteint temporairement. Patientez quelques instants avant de réessayer ou vérifiez la facturation de votre clé.';
  } else if (rawStatus === 404 || lower.includes('not_found')) {
    status = 502;
    code = rawCode || 'MODEL_NOT_FOUND';
    error = `Le modèle Gemini (${MODEL_NAME}) est introuvable ou indisponible sur cet endpoint.`;
  } else if (lower.includes('timeout') || rawStatus === 504) {
    status = 504;
    code = rawCode || 'GATEWAY_TIMEOUT';
    error =
      'La génération a dépassé le délai maximal autorisé par le serveur. Réessayez ou raccourcissez les champs facultatifs.';
  } else if (err instanceof SyntaxError || lower.includes('json')) {
    status = 502;
    code = 'INVALID_MODEL_JSON';
    error =
      'La réponse renvoyée par le modèle Gemini n’était pas un JSON valide. Veuillez relancer la génération.';
  }

  return {
    status,
    error,
    ...(isDev
      ? {
          diagnostic: {
            httpStatus: status,
            code,
            detail: safeDetail,
            model: MODEL_NAME,
            durationMs,
          },
        }
      : {}),
  };
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export async function generateLessonPlan(
  rawBody: unknown
): Promise<LessonGenerationResult> {
  const startedAt = Date.now();
  try {
    const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as LessonRequestBody;
    const categorieNiveau = cleanText(body.categorieNiveau, 120);
    const niveauScolaire = cleanText(body.niveauScolaire, 180);
    const matiere = cleanText(body.matiere, 150);
    const titreLecon = cleanText(body.titreLecon, 220);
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
      return {
        status: 400,
        error: `Veuillez renseigner les champs obligatoires : ${missing.join(', ')}.`,
      };
    }

    const ai = createGeminiClient();
    const levelGuidance = getLevelSpecificGuidance(categorieNiveau, niveauScolaire);

    const prompt = `Prépare une fiche pédagogique complète, détaillée et directement exploitable au Maroc à partir des paramètres suivants :

- Catégorie / Cycle : ${categorieNiveau || 'Déterminée à partir du niveau indiqué'}
- Niveau / Parcours : ${niveauScolaire}
- Matière / Module : ${matiere}
- Titre de la séance / du cours : ${titreLecon}
- Durée totale : ${duree}
- Objectifs pédagogiques souhaités : ${objectifsPedagogiques || 'À formuler avec précision en cohérence avec le niveau exact et les référentiels officiels.'}
- Compétences visées : ${competencesVisees || 'À préciser selon les attendus du niveau / parcours indiqué.'}
- Prérequis : ${prerequis || 'À identifier selon la progression du cycle ou du programme.'}
- Difficultés fréquentes observées : ${difficultesEleves || 'Difficultés courantes à anticiper pour ce public et cette thématique.'}

Directive spécifique au niveau sélectionné :
${levelGuidance}

Assure-toi que :
1. Les 11 sections obligatoires soient riches, concrètes, adaptées au public cible et cohérentes entre elles.
2. La somme des durées des étapes dans "deroulement" soit exactement égale à "${duree}".
3. Les objectifs, compétences, méthodes pédagogiques, supports didactiques, activités, critères de réussite et modalités d’évaluation reflètent authentiquement le niveau choisi (scolaire, universitaire, professionnel ou formation des adultes).
4. La différenciation, l’évaluation (avec consignes ou tâches prêtes à utiliser), les critères de réussite et la remédiation / régulation soient opérationnels.`;

    let lastError: unknown;
    let interaction;

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        interaction = await ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction: SYSTEM_INSTRUCTION,
          store: false,
          generation_config: {
            thinking_level: 'low',
          },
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
          await new Promise((resolve) => setTimeout(resolve, 800));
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
      return {
        status: 502,
        error: 'Le modèle Gemini n’a renvoyé aucun contenu exploitable. Veuillez réessayer.',
        ...(process.env.NODE_ENV !== 'production'
          ? {
              diagnostic: {
                httpStatus: 502,
                code: 'EMPTY_OUTPUT_TEXT',
                detail: 'interaction.output_text est vide ou indéfini.',
                model: MODEL_NAME,
                durationMs: Date.now() - startedAt,
              },
            }
          : {}),
      };
    }

    let parsedPlan: unknown;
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

    return { status: 200, plan: parsedPlan };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    console.error('Erreur lors de la génération de la fiche pédagogique:', {
      status: getErrorStatus(err),
      code: getErrorCode(err),
      message: redactSecrets(err instanceof Error ? err.message : String(err)),
      durationMs,
    });
    return mapError(err, durationMs);
  }
}
