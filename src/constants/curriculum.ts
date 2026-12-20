import type { LessonFormInput } from '../types/lesson';

export const NIVEAUX_SCOLAIRES = [
  '1re année primaire (1AP)',
  '2e année primaire (2AP)',
  '3e année primaire (3AP)',
  '4e année primaire (4AP)',
  '5e année primaire (5AP)',
  '6e année primaire (6AP)',
] as const;

export const MATIERES_PRIMAIRE = [
  'Activités scientifiques / Éveil scientifique',
  'Mathématiques',
  'STEM et démarche de projet',
  'Français',
  'Informatique et initiation au codage',
  'Langue arabe',
  'Éducation artistique et technologie',
  'Histoire-Géographie (Éducation civique)',
] as const;

export const DUREES_PRESETS = ['30 min', '45 min', '55 min', '60 min', '90 min', '120 min'] as const;

export const EMPTY_FORM_INPUT: LessonFormInput = {
  niveauScolaire: '4e année primaire (4AP)',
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
    tag: '4AP · Sciences',
    data: {
      niveauScolaire: '4e année primaire (4AP)',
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
    label: 'Fractions simples',
    tag: '5AP · Maths',
    data: {
      niveauScolaire: '5e année primaire (5AP)',
      matiere: 'Mathématiques',
      titreLecon: 'Comparer et ranger des fractions de même dénominateur',
      duree: '55 min',
      objectifsPedagogiques:
        'Représenter une fraction simple par un partage équitable et comparer deux fractions ayant le même dénominateur ou le même numérateur.',
      competencesVisees:
        'Modéliser une situation de partage, raisonner sur des nombres rationnels simples et justifier sa réponse.',
      prerequis:
        'Lire et écrire une fraction simple ; comprendre le rôle du numérateur et du dénominateur.',
      difficultesEleves:
        'Tendance à croire qu’une fraction est plus grande lorsque son dénominateur est plus grand (ex. 1/8 > 1/4).',
    },
  },
  {
    label: 'Circuit électrique simple',
    tag: '6AP · STEM',
    data: {
      niveauScolaire: '6e année primaire (6AP)',
      matiere: 'STEM et démarche de projet',
      titreLecon: 'Concevoir un circuit électrique simple avec interrupteur et matériaux conducteurs',
      duree: '60 min',
      objectifsPedagogiques:
        'Réaliser un circuit électrique en série fonctionnel, schématiser ses composants et classer des matériaux en conducteurs ou isolants.',
      competencesVisees:
        'Concevoir un prototype technique simple, tester des hypothèses en équipe et communiquer ses résultats par un schéma normalisé.',
      prerequis:
        'Connaître les règles élémentaires de sécurité électrique et nommer une pile, une ampoule et un fil de connexion.',
      difficultesEleves:
        'Mauvais branchement des bornes de l’ampoule (plot et culot) ; confusion entre circuit ouvert et circuit fermé.',
    },
  },
];
