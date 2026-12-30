export const BLOOM = ['Mémoriser', 'Comprendre', 'Appliquer', 'Analyser', 'Évaluer', 'Créer'] as const;
export const FORMATS = ['Mixte', 'QCM', 'Vrai / Faux', 'Réponses courtes', 'Questions ouvertes', 'Étude de cas / Situation-problème', 'Observation / Tâche pratique'] as const;
export const LEVELS: Record<string, string[]> = {
  'Préscolaire': ['Petite section', 'Moyenne section', 'Grande section'],
  'Primaire': ['1re année', '2e année', '3e année', '4e année', '5e année', '6e année'],
  'Collège': ['1re année collège', '2e année collège', '3e année collège'],
  'Lycée': ['Tronc commun', '1re année bac', '2e année bac'],
  'Enseignement supérieur': ['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2', 'Doctorat', 'Autre parcours'],
  'Formation professionnelle': ['Qualification', 'Technicien', 'Technicien spécialisé', 'Autre parcours'],
  'Formation continue': ['Formation des adultes', 'Formation des enseignants', 'Formation des formateurs', 'Autre public'],
};
export const EVALUATION_TYPES = ['Diagnostique', 'Formative', 'Sommative', 'Certificative'] as const;
export const LANGUAGES = ['Français', 'العربية', 'English'] as const;
export interface EvaluationInput {
  cycle: string; level: string; subject: string; topic: string; objectives: string;
  type: string; language: string; duration: number; total: number; count: number;
  format: string; difficulty: string; bloom: string[]; notes: string;
}
export interface Criterion { label: string; evidence: string }
export interface GeneratedQuestion {
  objective: string; prompt: string; options: string[]; answer: string; criteria: Criterion[];
}
export interface AssessmentQuestion extends GeneratedQuestion {
  number: number; points: number; bloom: string; format: string;
}
export interface Assessment {
  input: EvaluationInput; title: string; instructions: string;
  questions: AssessmentQuestion[]; remediation: string;
}
export const INITIAL_INPUT: EvaluationInput = {
  cycle: 'Primaire', level: '6e année', subject: '', topic: '', objectives: '',
  type: 'Sommative', language: 'Français', duration: 45, total: 20, count: 8,
  format: 'Mixte', difficulty: 'Intermédiaire', bloom: ['Comprendre', 'Appliquer', 'Analyser'], notes: '',
};
export function validateInput(raw: unknown): EvaluationInput {
  if (!raw || typeof raw !== 'object') throw new Error('Données invalides.');
  const r = raw as Record<string, unknown>;
  const clean = (key: string, max: number) => typeof r[key] === 'string' ? (r[key] as string).trim().slice(0, max) : '';
  const pick = (key: string, choices: readonly string[]) => {
    const val = clean(key, 100);
    if (!choices.includes(val)) throw new Error('Option invalide : ' + key);
    return val;
  };
  const integer = (key: string, min: number, max: number) => {
    const val = r[key];
    if (typeof val !== 'number' || !Number.isInteger(val) || val < min || val > max) throw new Error('Valeur invalide : ' + key);
    return val;
  };
  const cycle = pick('cycle', Object.keys(LEVELS));
  const level = pick('level', LEVELS[cycle]);
  const subject = clean('subject', 150), topic = clean('topic', 250);
  if (!subject || !topic) throw new Error('Renseignez la matière et le thème.');
  const total = integer('total', 1, 100), count = integer('count', 1, 20);
  if (count > total * 2) throw new Error('Prévoyez au moins 0,5 point par question.');
  const bloom = Array.isArray(r.bloom) ? Array.from(new Set(r.bloom.filter((b): b is string => typeof b === 'string' && BLOOM.includes(b as typeof BLOOM[number])))) : [];
  if (!bloom.length) throw new Error('Choisissez au moins un niveau de Bloom.');
  if (bloom.length > count) throw new Error('Le nombre de questions doit couvrir les niveaux de Bloom choisis.');
  const format = pick('format', FORMATS);
  if (bloom.includes('Créer') && (format === 'QCM' || format === 'Vrai / Faux')) throw new Error('Pour évaluer la création, choisissez un format avec production (mixte, question ouverte ou tâche pratique).');
  return {cycle, level, subject, topic, objectives: clean('objectives', 1800), type: pick('type', EVALUATION_TYPES), language: pick('language', LANGUAGES), duration: integer('duration', 5, 300), total, count, format, difficulty: pick('difficulty', ['Facile', 'Intermédiaire', 'Avancé', 'Progressif']), bloom, notes: clean('notes', 1500)};
}
export function questionPlan(input: EvaluationInput) {
  const units = input.total * 2;
  const formats = input.cycle === 'Préscolaire'
    ? ['Observation / Tâche pratique', 'Réponses courtes']
    : ['QCM', 'Réponses courtes', 'Vrai / Faux', 'Questions ouvertes', 'Étude de cas / Situation-problème'];
  return Array.from({ length: input.count }, (_, i) => ({
    number: i + 1, points: (Math.floor(units / input.count) + (i < units % input.count ? 1 : 0)) / 2,
    bloom: input.bloom[i % input.bloom.length],
    format: input.format !== 'Mixte' ? input.format : input.bloom[i % input.bloom.length] === 'Créer' ? 'Observation / Tâche pratique' : ['Analyser', 'Évaluer'].includes(input.bloom[i % input.bloom.length]) && input.cycle !== 'Préscolaire' ? 'Questions ouvertes' : formats[i % formats.length],
  }));
}
