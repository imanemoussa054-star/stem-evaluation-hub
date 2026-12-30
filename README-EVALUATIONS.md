# STEM & Évaluation Hub — Mise à jour : Créer vos évaluations

Cette version part de la sauvegarde GitHub originale du 20 décembre 2026. Elle conserve l'application « Préparer vos leçons » sur `/` et ajoute une deuxième application à l'adresse `/evaluations`, sans changer la clé Gemini ni le modèle de l'outil initial. Le serveur utilise le même modèle que l'outil déjà déployé ; si nécessaire, il peut être remplacé pour la seule évaluation via la variable serveur facultative `GEMINI_EVALUATION_MODEL`.

## Déploiement recommandé

1. Conserver une sauvegarde du dépôt GitHub actuel. Décompresser ce fichier et intégrer les fichiers suivants dans les mêmes dossiers du dépôt existant (ne pas supprimer les autres fichiers).
   - `src/evaluation/` (nouveau dossier et quatre fichiers)
   - `api/generate-evaluation.ts`
   - `lib/evaluationGenerator.ts`
   - `src/main.tsx` (ajout de la nouvelle route)
   - `server.ts` (ajout de l'API locale)
   - `vercel.json` (ajout de la fonction serverless)
   - `tests/evaluation.test.ts` (facultatif)
2. Faire un commit. Vercel redéploie automatiquement le projet si l'intégration GitHub est active. Utiliser les mêmes paramètres et la même variable secrète `GEMINI_API_KEY`. La clé ne doit jamais être collée dans le code ni exposée dans le navigateur.
3. Tester d'abord l'adresse habituelle de l'application de leçons. Puis ouvrir celle-ci avec `/evaluations` à la fin.
4. Faire une génération de test. Contrôler le sujet, le corrigé et le total de points. Cliquer sur PDF / Imprimer et sélectionner Enregistrer au format PDF, ou télécharger le Word natif (.docx). Les exports contiennent uniquement l'onglet sélectionné.
5. Dans Webnode, attribuer l'URL de l'application suivie de `/evaluations` au bouton « Créer vos évaluations », puis publier.

## Test local

Le dépôt conserve son fichier de verrouillage Bun. Utiliser l'installation habituelle de l'application. Si npm récent indique un conflit de dépendances déjà présent dans la version d'origine : `npm install --legacy-peer-deps`.
- `npm run lint`
- `npm run build`
- `node --import tsx tests/evaluation.test.ts`
- Configurer `GEMINI_API_KEY` dans un fichier local .env ignoré par Git pour tester l'API réelle.
- `npm run dev`, puis ouvrir `http://localhost:3000/evaluations`.

## Fonctionnement et limites

La matrice de questions est déterminée par le niveau, le format, le nombre de questions, les niveaux de Bloom et le total demandé. Les scores sont répartis en demi-points, et leur somme est vérifiée mathématiquement. Gemini crée les contenus, le corrigé, les critères et la remédiation. Le barème détaillé et les réponses doivent être relus par le professionnel avant utilisation ; l'alignement à un programme officiel spécifique dépend des objectifs et du référentiel fournis. Aucune clé n'est incluse dans le ZIP. Le serveur réel Gemini doit être testé après déploiement. L'interface est en français ; les contenus peuvent être générés en français, arabe ou anglais. PDF via la fonction d'impression du navigateur, Word via un fichier .docx valide.
