import type { LessonPlan } from '../types/lesson';

export function formatLessonPlanAsText(plan: LessonPlan): string {
  const lines: string[] = [];

  lines.push('======================================================');
  lines.push('STEM & ÉVALUATION HUB — FICHE PÉDAGOGIQUE');
  lines.push('======================================================');
  lines.push(`Titre de la leçon : ${plan.metadata.titreLecon}`);
  lines.push(`Niveau scolaire   : ${plan.metadata.niveauScolaire}`);
  lines.push(`Matière           : ${plan.metadata.matiere}`);
  lines.push(`Domaine           : ${plan.metadata.domaine}`);
  lines.push(`Approche          : ${plan.metadata.methode}`);
  lines.push(`Durée             : ${plan.metadata.duree}`);
  lines.push('');

  lines.push('1. OBJECTIFS PÉDAGOGIQUES');
  plan.objectifsPedagogiques.forEach((item, idx) => lines.push(`   ${idx + 1}. ${item}`));
  lines.push('');

  lines.push('2. COMPÉTENCES');
  plan.competences.forEach((item) => lines.push(`   • ${item}`));
  lines.push('');

  lines.push('3. MATÉRIEL DIDACTIQUE');
  plan.materielDidactique.forEach((item) => lines.push(`   • ${item}`));
  lines.push('');

  lines.push('4. SITUATION DE DÉPART');
  lines.push(`   Contexte : ${plan.situationDeDepart.contexte}`);
  lines.push(`   Question déclenchante : ${plan.situationDeDepart.questionDeclenchante}`);
  lines.push('   Hypothèses attendues :');
  plan.situationDeDepart.hypothesesAttendues.forEach((item) => lines.push(`     - ${item}`));
  lines.push('');

  lines.push('5. DÉROULEMENT DÉTAILLÉ DE LA SÉANCE');
  plan.deroulement.forEach((phase, idx) => {
    lines.push(`   Phase ${idx + 1} — ${phase.etape} (${phase.duree} | ${phase.modalite})`);
    lines.push(`     Description           : ${phase.description}`);
    lines.push(`     Activité enseignant   : ${phase.activiteEnseignant}`);
    lines.push(`     Activité apprenants   : ${phase.activiteApprenants}`);
    lines.push(`     Trace écrite / Repère : ${phase.traceEcrite}`);
    lines.push('');
  });

  lines.push("6. ACTIVITÉS DE L'ENSEIGNANT");
  plan.activitesEnseignant.forEach((item) => lines.push(`   • ${item}`));
  lines.push('');

  lines.push('7. ACTIVITÉS DES APPRENANTS');
  plan.activitesApprenants.forEach((item) => lines.push(`   • ${item}`));
  lines.push('');

  lines.push('8. DIFFÉRENCIATION PÉDAGOGIQUE');
  lines.push('   Soutien :');
  plan.differenciationPedagogique.soutien.forEach((item) => lines.push(`     - ${item}`));
  lines.push('   Consolidation :');
  plan.differenciationPedagogique.consolidation.forEach((item) => lines.push(`     - ${item}`));
  lines.push('   Approfondissement :');
  plan.differenciationPedagogique.approfondissement.forEach((item) => lines.push(`     - ${item}`));
  lines.push('   Adaptations :');
  plan.differenciationPedagogique.adaptations.forEach((item) => lines.push(`     - ${item}`));
  lines.push('');

  lines.push('9. ÉVALUATION');
  lines.push(`   Diagnostique : ${plan.evaluation.diagnostique}`);
  lines.push(`   Formative    : ${plan.evaluation.formative}`);
  lines.push(`   Sommative    : ${plan.evaluation.sommative}`);
  lines.push('   Consignes élèves :');
  plan.evaluation.consigneEleves.forEach((item, idx) => lines.push(`     ${idx + 1}. ${item}`));
  lines.push('');

  lines.push('10. CRITÈRES DE RÉUSSITE');
  plan.criteresDeReussite.forEach((item) => {
    lines.push(`   • ${item.critere} — Indicateur : ${item.indicateur} (Attendu : ${item.niveauAttendu})`);
  });
  lines.push('');

  lines.push('11. REMÉDIATION');
  plan.remediation.forEach((item) => {
    lines.push(`   • Difficulté : ${item.difficulteCiblee}`);
    lines.push(`     Stratégie  : ${item.strategie}`);
    lines.push(`     Activité   : ${item.activiteProposee}`);
  });

  return lines.join('\n');
}

export function extractMinutesSum(phases: { duree: string }[]): number | null {
  let total = 0;
  let foundAny = false;
  for (const phase of phases) {
    const match = phase.duree.match(/(\d+)/);
    if (match) {
      total += Number(match[1]);
      foundAny = true;
    }
  }
  return foundAny ? total : null;
}

export function formatDateFr(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}
