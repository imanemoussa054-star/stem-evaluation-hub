export interface LessonFormInput {
  categorieNiveau?: string;
  niveauScolaire: string;
  matiere: string;
  titreLecon: string;
  duree: string;
  objectifsPedagogiques: string;
  competencesVisees: string;
  prerequis: string;
  difficultesEleves: string;
}

export interface LessonPhase {
  etape: string;
  duree: string;
  modalite: string;
  description: string;
  activiteEnseignant: string;
  activiteApprenants: string;
  traceEcrite: string;
}

export interface EvaluationCritere {
  critere: string;
  indicateur: string;
  niveauAttendu: string;
}

export interface RemediationAction {
  difficulteCiblee: string;
  strategie: string;
  activiteProposee: string;
}

export interface DifferentiationPlan {
  soutien: string[];
  consolidation: string[];
  approfondissement: string[];
  adaptations: string[];
}

export interface LessonPlan {
  metadata: {
    niveauScolaire: string;
    matiere: string;
    titreLecon: string;
    duree: string;
    domaine: string;
    methode: string;
  };
  objectifsPedagogiques: string[];
  competences: string[];
  materielDidactique: string[];
  situationDeDepart: {
    contexte: string;
    questionDeclenchante: string;
    hypothesesAttendues: string[];
  };
  deroulement: LessonPhase[];
  activitesEnseignant: string[];
  activitesApprenants: string[];
  differenciationPedagogique: DifferentiationPlan;
  evaluation: {
    diagnostique: string;
    formative: string;
    sommative: string;
    consigneEleves: string[];
  };
  criteresDeReussite: EvaluationCritere[];
  remediation: RemediationAction[];
}

export interface SavedLessonRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  input: LessonFormInput;
  plan: LessonPlan;
}
