import type { LessonFormInput } from '../types/lesson';

export type EducationCategoryId =
  | 'prescolaire'
  | 'primaire'
  | 'collegial'
  | 'qualifiant'
  | 'superieur'
  | 'professionnelle'
  | 'continue';

export interface EducationCategory {
  id: EducationCategoryId;
  label: string;
  shortLabel: string;
  hint: string;
  levels: readonly string[];
  subjects: readonly string[];
  defaultDuration: string;
}

export const EDUCATION_CATEGORIES: readonly EducationCategory[] = [
  {
    id: 'prescolaire',
    label: 'Éducation préscolaire',
    shortLabel: 'Préscolaire',
    hint: 'Approche ludique, sensorielle, motrice et rituels courts adaptés à la petite enfance.',
    levels: ['Petite Section (PS)', 'Moyenne Section (MS)', 'Grande Section (GS)'],
    subjects: [
      'Découverte de soi et de l’environnement',
      'Éveil scientifique et sensoriel',
      'Construction des outils mathématiques',
      'Activités langagières (oral et pré-lecture)',
      'Éducation psychomotrice',
      'Activités artistiques et créatives',
      'Vivre ensemble et valeurs',
    ],
    defaultDuration: '30 min',
  },
  {
    id: 'primaire',
    label: 'Enseignement primaire',
    shortLabel: 'Primaire',
    hint: 'Approche par compétences, manipulation concrète et démarche d’investigation guidée.',
    levels: [
      '1ère année',
      '2ème année',
      '3ème année',
      '4ème année',
      '5ème année',
      '6ème année',
    ],
    subjects: [
      'Activités scientifiques / Éveil scientifique',
      'Mathématiques',
      'STEM et démarche de projet',
      'Français',
      'Informatique et initiation au codage',
      'Langue arabe',
      'Éducation artistique et technologie',
      'Histoire-Géographie (Éducation civique)',
    ],
    defaultDuration: '55 min',
  },
  {
    id: 'collegial',
    label: 'Enseignement secondaire collégial',
    shortLabel: 'Collégial',
    hint: 'Démarche expérimentale, modélisation progressive et travaux pratiques encadrés.',
    levels: ['1ère année collège', '2ème année collège', '3ème année collège'],
    subjects: [
      'Sciences de la Vie et de la Terre (SVT)',
      'Physique-Chimie',
      'Mathématiques',
      'Informatique et robotique',
      'Technologie industrielle',
      'Français',
      'Langue arabe',
      'Anglais',
      'Histoire-Géographie',
    ],
    defaultDuration: '55 min',
  },
  {
    id: 'qualifiant',
    label: 'Enseignement secondaire qualifiant',
    shortLabel: 'Qualifiant',
    hint: 'Rigueur analytique, résolution de problèmes complexes et préparation aux examens.',
    levels: ['Tronc commun', '1ère année baccalauréat', '2ème année baccalauréat'],
    subjects: [
      'Physique-Chimie',
      'Sciences de la Vie et de la Terre (SVT)',
      'Mathématiques',
      'Sciences de l’ingénieur',
      'Informatique et algorithmique',
      'Sciences économiques et gestion',
      'Philosophie',
      'Français',
      'Anglais',
    ],
    defaultDuration: '60 min',
  },
  {
    id: 'superieur',
    label: 'Enseignement supérieur',
    shortLabel: 'Supérieur',
    hint: 'Enseignement académique : cours magistral, TD/TP, séminaires, ateliers pratiques et recherche.',
    levels: [
      'Licence (L1, L2, L3)',
      'Master (M1, M2)',
      'Doctorat',
      'Formation universitaire spécialisée',
    ],
    subjects: [
      'Cours magistral et travaux dirigés (CM/TD)',
      'Séminaire de recherche et méthodologie',
      'Travaux pratiques et laboratoire (TP)',
      'Atelier pratique et projet tutoré',
      'Sciences de l’éducation et didactique',
      'Ingénierie, STEM et sciences appliquées',
      'Informatique, IA et science des données',
      'Mathématiques appliquées et statistiques',
      'Économie, management et droit',
      'Sciences humaines et sociales',
    ],
    defaultDuration: '90 min',
  },
  {
    id: 'professionnelle',
    label: 'Formation professionnelle',
    shortLabel: 'Professionnelle',
    hint: 'Approche par compétences métier (APC), ateliers pratiques, normes qualité et sécurité.',
    levels: ['Technicien spécialisé', 'Technicien', 'Qualification', 'Spécialisation'],
    subjects: [
      'Atelier pratique et travaux professionnels',
      'Développement digital et informatique',
      'Électricité, électronique et automatismes',
      'Génie mécanique et maintenance industrielle',
      'Gestion, commerce et comptabilité',
      'Bâtiment, travaux publics et architecture',
      'Santé, paramédical et services à la personne',
      'Hygiène, sécurité et environnement (HSE)',
    ],
    defaultDuration: '120 min',
  },
  {
    id: 'continue',
    label: 'Formation continue et formation des adultes',
    shortLabel: 'Formation continue',
    hint: 'Andragogie, études de cas réels, ateliers collaboratifs et transfert professionnel.',
    levels: [
      'Formation initiale',
      'Formation continue',
      'Formation des adultes',
      'Formation des formateurs',
    ],
    subjects: [
      'Ingénierie pédagogique et évaluation',
      'Formation des formateurs et andragogie',
      'Outils numériques et IA en éducation',
      'Management de projet et leadership',
      'Compétences transversales et communication',
      'Qualité, audit et amélioration continue',
      'Alphabétisation fonctionnelle et langues',
    ],
    defaultDuration: '120 min',
  },
] as const;

export const MATIERES_PRIMAIRE = EDUCATION_CATEGORIES[1].subjects;

export const DUREES_PRESETS = ['30 min', '45 min', '55 min', '60 min', '90 min', '120 min'] as const;

export function formatNiveauLabel(categoryLabel: string, level: string): string {
  return `${categoryLabel} — ${level}`;
}

export function findCategoryAndLevel(niveauScolaire: string): {
  category: EducationCategory;
  level: string;
} {
  const normalized = (niveauScolaire ?? '').trim();

  // Exact formatted match: "Category — Level"
  for (const category of EDUCATION_CATEGORIES) {
    for (const level of category.levels) {
      if (normalized === formatNiveauLabel(category.label, level)) {
        return { category, level };
      }
    }
  }

  // Direct level match
  for (const category of EDUCATION_CATEGORIES) {
    const matched = category.levels.find(
      (level) => level.toLowerCase() === normalized.toLowerCase()
    );
    if (matched) {
      return { category, level: matched };
    }
  }

  // Backward compatibility with legacy saved strings like "4e année primaire (4AP)"
  const lower = normalized.toLowerCase();
  if (lower.includes('préscolaire') || lower.includes('section')) {
    const cat = EDUCATION_CATEGORIES[0];
    const lvl =
      lower.includes('petite') || lower.includes('(ps)')
        ? cat.levels[0]
        : lower.includes('moyenne') || lower.includes('(ms)')
          ? cat.levels[1]
          : cat.levels[2];
    return { category: cat, level: lvl };
  }

  if (lower.includes('collège') || lower.includes('collégial')) {
    const cat = EDUCATION_CATEGORIES[2];
    const lvl =
      lower.includes('1') ? cat.levels[0] : lower.includes('2') ? cat.levels[1] : cat.levels[2];
    return { category: cat, level: lvl };
  }

  if (lower.includes('tronc') || lower.includes('bac') || lower.includes('qualifiant')) {
    const cat = EDUCATION_CATEGORIES[3];
    const lvl = lower.includes('tronc')
      ? cat.levels[0]
      : lower.includes('1')
        ? cat.levels[1]
        : cat.levels[2];
    return { category: cat, level: lvl };
  }

  if (
    lower.includes('licence') ||
    lower.includes('master') ||
    lower.includes('doctorat') ||
    lower.includes('universit') ||
    lower.includes('supérieur')
  ) {
    const cat = EDUCATION_CATEGORIES[4];
    const lvl = lower.includes('master')
      ? cat.levels[1]
      : lower.includes('doctorat')
        ? cat.levels[2]
        : lower.includes('spécialisée')
          ? cat.levels[3]
          : cat.levels[0];
    return { category: cat, level: lvl };
  }

  if (
    lower.includes('technicien') ||
    lower.includes('qualification') ||
    lower.includes('spécialisation') ||
    lower.includes('professionnelle')
  ) {
    const cat = EDUCATION_CATEGORIES[5];
    const lvl = lower.includes('spécialisé')
      ? cat.levels[0]
      : lower.includes('technicien')
        ? cat.levels[1]
        : lower.includes('qualification')
          ? cat.levels[2]
          : cat.levels[3];
    return { category: cat, level: lvl };
  }

  if (lower.includes('formateur') || lower.includes('adulte') || lower.includes('continue')) {
    const cat = EDUCATION_CATEGORIES[6];
    const lvl = lower.includes('initiale')
      ? cat.levels[0]
      : lower.includes('adulte')
        ? cat.levels[2]
        : lower.includes('formateur')
          ? cat.levels[3]
          : cat.levels[1];
    return { category: cat, level: lvl };
  }

  // Default to primary school with matching year number if found
  const primary = EDUCATION_CATEGORIES[1];
  const digitMatch = lower.match(/([1-6])/);
  const idx = digitMatch ? Number(digitMatch[1]) - 1 : 3;
  return { category: primary, level: primary.levels[idx] ?? primary.levels[3] };
}

export const EMPTY_FORM_INPUT: LessonFormInput = {
  categorieNiveau: EDUCATION_CATEGORIES[1].label,
  niveauScolaire: formatNiveauLabel(EDUCATION_CATEGORIES[1].label, '4ème année'),
  matiere: 'Activités scientifiques / Éveil scientifique',
  titreLecon: '',
  duree: '55 min',
  objectifsPedagogiques: '',
  competencesVisees: '',
  prerequis: '',
  difficultesEleves: '',
};

export interface LessonPreset {
  label: string;
  tag: string;
  data: LessonFormInput;
}

export const LESSON_PRESETS: LessonPreset[] = [
  {
    label: 'Les états de la matière',
    tag: 'Primaire · 4e année',
    data: {
      categorieNiveau: 'Enseignement primaire',
      niveauScolaire: formatNiveauLabel('Enseignement primaire', '4ème année'),
      matiere: 'Activités scientifiques / Éveil scientifique',
      titreLecon: 'Les changements d’état de l’eau (fusion, solidification, évaporation)',
      duree: '55 min',
      objectifsPedagogiques:
        'Identifier les trois états de l’eau et décrire les conditions de passage d’un état à un autre sous l’effet de la température.',
      competencesVisees:
        'Mettre en œuvre la démarche d’investigation : observer, formuler une hypothèse, expérimenter avec du matériel simple et conclure.',
      prerequis:
        'Connaître la différence entre solide, liquide et gaz ; savoir lire un thermomètre simple.',
      difficultesEleves:
        'Confusion entre évaporation et disparition de l’eau ; difficulté à distinguer la fumée de la vapeur d’eau invisible.',
    },
  },
  {
    label: 'Circuit électrique simple',
    tag: 'Collège · 1re année',
    data: {
      categorieNiveau: 'Enseignement secondaire collégial',
      niveauScolaire: formatNiveauLabel('Enseignement secondaire collégial', '1ère année collège'),
      matiere: 'Physique-Chimie',
      titreLecon: 'Réaliser et schématiser un circuit électrique en série et en dérivation',
      duree: '55 min',
      objectifsPedagogiques:
        'Distinguer un montage en série d’un montage en dérivation, schématiser les symboles normalisés et analyser l’effet d’une panne.',
      competencesVisees:
        'Appliquer la démarche expérimentale, manipuler en sécurité et interpréter des observations électriques.',
      prerequis:
        'Connaître le rôle d’une pile, d’une lampe, d’un interrupteur et la notion de circuit fermé.',
      difficultesEleves:
        'Confusion entre l’ordre des dipôles et la structure en boucles ; erreurs de normalisation des schémas.',
    },
  },
  {
    label: 'Évaluation & recherche',
    tag: 'Supérieur · Master',
    data: {
      categorieNiveau: 'Enseignement supérieur',
      niveauScolaire: formatNiveauLabel('Enseignement supérieur', 'Master (M1, M2)'),
      matiere: 'Séminaire de recherche et méthodologie',
      titreLecon: 'Conception de grilles critériées et analyse psychométrique des évaluations',
      duree: '90 min',
      objectifsPedagogiques:
        'Élaborer un référentiel critérié aligné sur les acquis d’apprentissage visés et interpréter des indices de fidélité et de validité.',
      competencesVisees:
        'Mobiliser la littérature scientifique récente, conduire une analyse critique en séminaire et concevoir un protocole empirique rigoureux.',
      prerequis:
        'Bases en évaluation formative/sommative, statistiques descriptives et lecture d’articles scientifiques.',
      difficultesEleves:
        'Confusion entre critère d’évaluation et indicateur mesurable ; difficulté à opérationnaliser la validité de construit.',
    },
  },
  {
    label: 'Atelier maintenance APC',
    tag: 'Pro · Tech. spécialisé',
    data: {
      categorieNiveau: 'Formation professionnelle',
      niveauScolaire: formatNiveauLabel('Formation professionnelle', 'Technicien spécialisé'),
      matiere: 'Électricité, électronique et automatismes',
      titreLecon: 'Diagnostic de panne sur une armoire de commande industrielle',
      duree: '120 min',
      objectifsPedagogiques:
        'Lire un schéma électrique industriel, appliquer les étapes de consignation et isoler une panne de relais ou de capteur.',
      competencesVisees:
        'Respecter les normes HSE, utiliser un multimètre avec précision et rédiger un compte rendu d’intervention conforme.',
      prerequis:
        'Schémas de commande et de puissance de base, mesure de tension et continuité, règles d’habilitation électrique.',
      difficultesEleves:
        'Oubli des vérifications hors tension avant test de continuité ; diagnostic précipité sans méthode de recherche logique.',
    },
  },
];
