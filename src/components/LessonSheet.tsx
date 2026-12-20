import { useState } from 'react';
import {
  Check,
  Copy,
  Loader2,
  Pencil,
  Plus,
  PlusCircle,
  Printer,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { LessonPhase, LessonPlan } from '../types/lesson';
import { extractMinutesSum, formatLessonPlanAsText } from '../utils/lessonText';
import { exportLessonPlanToPdf } from '../utils/exportPdf';

interface LessonSheetProps {
  plan: LessonPlan;
  onSaveEdit: (updatedPlan: LessonPlan) => void;
  onGenerateAnother: () => void;
  onNotify: (message: string) => void;
}

function clonePlan(plan: LessonPlan): LessonPlan {
  return JSON.parse(JSON.stringify(plan)) as LessonPlan;
}

export function LessonSheet({
  plan,
  onSaveEdit,
  onGenerateAnother,
  onNotify,
}: LessonSheetProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<LessonPlan>(() => clonePlan(plan));
  const [copied, setCopied] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  const displayedPlan = isEditing ? draft : plan;
  const phaseMinutesTotal = extractMinutesSum(displayedPlan.deroulement);

  const handleStartEdit = () => {
    setDraft(clonePlan(plan));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraft(clonePlan(plan));
    setIsEditing(false);
  };

  const handleSave = () => {
    onSaveEdit(clonePlan(draft));
    setIsEditing(false);
    onNotify('Modifications enregistrées dans votre fiche.');
  };

  const handleCopy = async () => {
    const formatted = formatLessonPlanAsText(displayedPlan);
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      onNotify('Fiche pédagogique copiée dans le presse-papiers.');
      setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      onNotify('Fiche pédagogique copiée dans le presse-papiers.');
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handlePrint = async () => {
    if (exportingPdf) return;
    const targetPlan = isEditing ? clonePlan(draft) : plan;
    if (isEditing) {
      onSaveEdit(targetPlan);
      setIsEditing(false);
    }

    setExportingPdf(true);
    try {
      const filename = await exportLessonPlanToPdf(targetPlan);
      onNotify(`PDF téléchargé : ${filename}`);
    } catch (err) {
      console.error('Erreur lors de la génération du PDF:', err);
      onNotify('Impossible de générer le PDF pour le moment. Veuillez réessayer.');
    } finally {
      setExportingPdf(false);
    }
  };

  const updateListItem = (
    key:
      | 'objectifsPedagogiques'
      | 'competences'
      | 'materielDidactique'
      | 'activitesEnseignant'
      | 'activitesApprenants',
    index: number,
    value: string
  ) => {
    setDraft((prev) => {
      const next = [...prev[key]];
      next[index] = value;
      return { ...prev, [key]: next };
    });
  };

  const addListItem = (
    key:
      | 'objectifsPedagogiques'
      | 'competences'
      | 'materielDidactique'
      | 'activitesEnseignant'
      | 'activitesApprenants'
  ) => {
    setDraft((prev) => ({ ...prev, [key]: [...prev[key], ''] }));
  };

  const removeListItem = (
    key:
      | 'objectifsPedagogiques'
      | 'competences'
      | 'materielDidactique'
      | 'activitesEnseignant'
      | 'activitesApprenants',
    index: number
  ) => {
    setDraft((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, idx) => idx !== index),
    }));
  };

  const updateDiffList = (
    bucket: keyof LessonPlan['differenciationPedagogique'],
    index: number,
    value: string
  ) => {
    setDraft((prev) => {
      const next = [...prev.differenciationPedagogique[bucket]];
      next[index] = value;
      return {
        ...prev,
        differenciationPedagogique: {
          ...prev.differenciationPedagogique,
          [bucket]: next,
        },
      };
    });
  };

  const addDiffItem = (bucket: keyof LessonPlan['differenciationPedagogique']) => {
    setDraft((prev) => ({
      ...prev,
      differenciationPedagogique: {
        ...prev.differenciationPedagogique,
        [bucket]: [...prev.differenciationPedagogique[bucket], ''],
      },
    }));
  };

  const removeDiffItem = (
    bucket: keyof LessonPlan['differenciationPedagogique'],
    index: number
  ) => {
    setDraft((prev) => ({
      ...prev,
      differenciationPedagogique: {
        ...prev.differenciationPedagogique,
        [bucket]: prev.differenciationPedagogique[bucket].filter((_, idx) => idx !== index),
      },
    }));
  };

  const updatePhase = <K extends keyof LessonPhase>(
    index: number,
    field: K,
    value: LessonPhase[K]
  ) => {
    setDraft((prev) => {
      const next = [...prev.deroulement];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, deroulement: next };
    });
  };

  const addPhase = () => {
    setDraft((prev) => ({
      ...prev,
      deroulement: [
        ...prev.deroulement,
        {
          etape: 'Nouvelle étape',
          duree: '10 min',
          modalite: 'Collectif',
          description: '',
          activiteEnseignant: '',
          activiteApprenants: '',
          traceEcrite: '',
        },
      ],
    }));
  };

  const removePhase = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      deroulement: prev.deroulement.filter((_, idx) => idx !== index),
    }));
  };

  const editInput =
    'w-full rounded-md border border-[#BFD3E6] bg-white px-2.5 py-1.5 text-sm text-[#0B2545] focus:border-[#0284C7] focus:outline-none';

  return (
    <div className="space-y-5">
      {/* Action Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9E5F0] bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#475569]">
          <span className="font-semibold text-[#0B2545]">
            {isEditing ? 'Mode édition actif' : 'Fiche pédagogique complète'}
          </span>
          <span aria-hidden="true">·</span>
          <span>11 rubriques structurées</span>
          {phaseMinutesTotal !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#0369A1]">
                {phaseMinutesTotal} min planifiées
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isEditing ? (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9E5F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2545] transition-colors hover:border-[#0284C7] hover:bg-[#F0F7FC] hover:text-[#0369A1]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0D9488]" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copier
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9E5F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2545] transition-colors hover:border-[#0284C7] hover:bg-[#F0F7FC] hover:text-[#0369A1]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Modifier
              </button>

              <button
                type="button"
                onClick={handlePrint}
                disabled={exportingPdf}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9E5F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2545] transition-colors hover:border-[#0284C7] hover:bg-[#F0F7FC] hover:text-[#0369A1] disabled:cursor-wait disabled:opacity-70"
              >
                {exportingPdf ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0369A1]" />
                    Génération PDF...
                  </>
                ) : (
                  <>
                    <Printer className="h-3.5 w-3.5" />
                    Imprimer / PDF
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onGenerateAnother}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E]"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Générer une autre fiche
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9E5F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F8FAFC]"
              >
                <X className="h-3.5 w-3.5" />
                Annuler
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0B2545]"
              >
                <Save className="h-3.5 w-3.5" />
                Enregistrer
              </button>
            </>
          )}
        </div>
      </div>

      {/* Document Sheet */}
      <article className="print-sheet mx-auto rounded-xl border border-[#D9E5F0] bg-white p-6 sm:p-10">
        {/* Sheet Header */}
        <header className="border-b border-[#0B2545] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#0369A1]">
            <span>STEM &amp; Évaluation Hub · Fiche pédagogique de préparation</span>
            <span className="font-mono tabular-nums text-[#0D9488]">
              Durée : {displayedPlan.metadata.duree}
            </span>
          </div>

          {isEditing ? (
            <input
              type="text"
              value={draft.metadata.titreLecon}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  metadata: { ...prev.metadata, titreLecon: e.target.value },
                }))
              }
              className="font-display mt-3 w-full rounded-lg border border-[#BFD3E6] px-3 py-2 text-2xl font-bold text-[#0B2545] focus:border-[#0284C7] focus:outline-none"
              aria-label="Titre de la leçon"
            />
          ) : (
            <h1 className="headline-balance font-display mt-3 text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
              {displayedPlan.metadata.titreLecon}
            </h1>
          )}

          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#E6EEF6] pt-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Niveau scolaire</dt>
              <dd className="mt-0.5 font-semibold text-[#0B2545]">
                {displayedPlan.metadata.niveauScolaire}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Matière</dt>
              <dd className="mt-0.5 font-semibold text-[#0B2545]">
                {displayedPlan.metadata.matiere}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Domaine</dt>
              <dd className="mt-0.5 font-semibold text-[#0B2545]">
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.metadata.domaine}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        metadata: { ...prev.metadata, domaine: e.target.value },
                      }))
                    }
                    className={editInput}
                  />
                ) : (
                  displayedPlan.metadata.domaine
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#64748B]">Approche pédagogique</dt>
              <dd className="mt-0.5 font-semibold text-[#0B2545]">
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.metadata.methode}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        metadata: { ...prev.metadata, methode: e.target.value },
                      }))
                    }
                    className={editInput}
                  />
                ) : (
                  displayedPlan.metadata.methode
                )}
              </dd>
            </div>
          </dl>
        </header>

        {/* Sections 1 to 3 */}
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-1 gap-8 border-b border-[#E6EEF6] pb-8 md:grid-cols-2">
            {/* 1. Objectifs pédagogiques */}
            <section className="print-avoid-break">
              <SectionHeading number="01" title="Objectifs pédagogiques" />
              <EditableList
                items={displayedPlan.objectifsPedagogiques}
                isEditing={isEditing}
                ordered
                onChange={(idx, val) => updateListItem('objectifsPedagogiques', idx, val)}
                onAdd={() => addListItem('objectifsPedagogiques')}
                onRemove={(idx) => removeListItem('objectifsPedagogiques', idx)}
              />
            </section>

            {/* 2. Compétences */}
            <section className="print-avoid-break">
              <SectionHeading number="02" title="Compétences" />
              <EditableList
                items={displayedPlan.competences}
                isEditing={isEditing}
                onChange={(idx, val) => updateListItem('competences', idx, val)}
                onAdd={() => addListItem('competences')}
                onRemove={(idx) => removeListItem('competences', idx)}
              />
            </section>
          </div>

          {/* 3. Matériel didactique */}
          <section className="print-avoid-break border-b border-[#E6EEF6] pb-8">
            <SectionHeading number="03" title="Matériel didactique" />
            {isEditing ? (
              <EditableList
                items={draft.materielDidactique}
                isEditing
                onChange={(idx, val) => updateListItem('materielDidactique', idx, val)}
                onAdd={() => addListItem('materielDidactique')}
                onRemove={(idx) => removeListItem('materielDidactique', idx)}
              />
            ) : (
              <ul className="grid grid-cols-1 gap-2 text-[15px] leading-relaxed text-[#1E3A5F] sm:grid-cols-2">
                {displayedPlan.materielDidactique.map((item, idx) => (
                  <li key={`${item}-${idx}`} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 4. Situation de départ */}
          <section className="print-avoid-break border-b border-[#E6EEF6] pb-8">
            <SectionHeading number="04" title="Situation de départ" />
            <div className="space-y-4 rounded-lg bg-[#F4F8FB] p-5">
              <div>
                <h3 className="text-xs font-semibold text-[#0369A1]">Contexte</h3>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={draft.situationDeDepart.contexte}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        situationDeDepart: {
                          ...prev.situationDeDepart,
                          contexte: e.target.value,
                        },
                      }))
                    }
                    className={`${editInput} mt-1`}
                  />
                ) : (
                  <p className="mt-1 text-[15px] leading-relaxed text-[#0B2545]">
                    {displayedPlan.situationDeDepart.contexte}
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#0D9488]">Question déclenchante</h3>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.situationDeDepart.questionDeclenchante}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        situationDeDepart: {
                          ...prev.situationDeDepart,
                          questionDeclenchante: e.target.value,
                        },
                      }))
                    }
                    className={`${editInput} mt-1`}
                  />
                ) : (
                  <p className="font-display mt-1 text-base font-semibold text-[#0B2545]">
                    « {displayedPlan.situationDeDepart.questionDeclenchante} »
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-1.5 text-xs font-semibold text-[#475569]">
                  Hypothèses ou représentations attendues
                </h3>
                {isEditing ? (
                  <EditableList
                    items={draft.situationDeDepart.hypothesesAttendues}
                    isEditing
                    onChange={(idx, val) =>
                      setDraft((prev) => {
                        const next = [...prev.situationDeDepart.hypothesesAttendues];
                        next[idx] = val;
                        return {
                          ...prev,
                          situationDeDepart: {
                            ...prev.situationDeDepart,
                            hypothesesAttendues: next,
                          },
                        };
                      })
                    }
                    onAdd={() =>
                      setDraft((prev) => ({
                        ...prev,
                        situationDeDepart: {
                          ...prev.situationDeDepart,
                          hypothesesAttendues: [
                            ...prev.situationDeDepart.hypothesesAttendues,
                            '',
                          ],
                        },
                      }))
                    }
                    onRemove={(idx) =>
                      setDraft((prev) => ({
                        ...prev,
                        situationDeDepart: {
                          ...prev.situationDeDepart,
                          hypothesesAttendues:
                            prev.situationDeDepart.hypothesesAttendues.filter(
                              (_, i) => i !== idx
                            ),
                        },
                      }))
                    }
                  />
                ) : (
                  <ul className="space-y-1.5 text-sm leading-relaxed text-[#334155]">
                    {displayedPlan.situationDeDepart.hypothesesAttendues.map((h, idx) => (
                      <li key={`${h}-${idx}`} className="flex items-start gap-2">
                        <span className="font-mono text-xs text-[#0369A1]">—</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* 5. Déroulement détaillé de la séance */}
          <section className="border-b border-[#E6EEF6] pb-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <SectionHeading number="05" title="Déroulement détaillé de la séance" inline />
              {isEditing && (
                <button
                  type="button"
                  onClick={addPhase}
                  className="no-print inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D9E5F0] px-2.5 py-1 text-xs font-medium text-[#0369A1] hover:bg-[#F0F7FC]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter une phase
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#D9E5F0]">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#0B2545] text-white">
                    <th className="w-[18%] px-4 py-3 font-semibold">Étape et durée</th>
                    <th className="w-[28%] px-4 py-3 font-semibold">Activités de l’enseignant</th>
                    <th className="w-[28%] px-4 py-3 font-semibold">Activités des apprenants</th>
                    <th className="w-[26%] px-4 py-3 font-semibold">Trace écrite / Repère</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EEF6]">
                  {displayedPlan.deroulement.map((phase, idx) => (
                    <tr
                      key={idx}
                      className={`print-avoid-break align-top ${
                        idx % 2 === 1 ? 'bg-[#F8FBFE]' : 'bg-white'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={phase.etape}
                              onChange={(e) => updatePhase(idx, 'etape', e.target.value)}
                              className={editInput}
                              placeholder="Nom de l’étape"
                            />
                            <div className="flex gap-1.5">
                              <input
                                type="text"
                                value={phase.duree}
                                onChange={(e) => updatePhase(idx, 'duree', e.target.value)}
                                className={`${editInput} font-mono tabular-nums`}
                                placeholder="10 min"
                              />
                              <input
                                type="text"
                                value={phase.modalite}
                                onChange={(e) => updatePhase(idx, 'modalite', e.target.value)}
                                className={editInput}
                                placeholder="Modalité"
                              />
                            </div>
                            <textarea
                              rows={2}
                              value={phase.description}
                              onChange={(e) => updatePhase(idx, 'description', e.target.value)}
                              className={editInput}
                              placeholder="Description"
                            />
                            {draft.deroulement.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removePhase(idx)}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#B91C1C] hover:underline"
                              >
                                <Trash2 className="h-3 w-3" />
                                Retirer
                              </button>
                            )}
                          </div>
                        ) : (
                          <div>
                            <p className="font-semibold text-[#0B2545]">
                              {idx + 1}. {phase.etape}
                            </p>
                            <p className="mt-1 font-mono text-xs tabular-nums text-[#0369A1]">
                              {phase.duree} · {phase.modalite}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                              {phase.description}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 leading-relaxed text-[#1E3A5F]">
                        {isEditing ? (
                          <textarea
                            rows={4}
                            value={phase.activiteEnseignant}
                            onChange={(e) =>
                              updatePhase(idx, 'activiteEnseignant', e.target.value)
                            }
                            className={editInput}
                          />
                        ) : (
                          phase.activiteEnseignant
                        )}
                      </td>
                      <td className="px-4 py-3.5 leading-relaxed text-[#1E3A5F]">
                        {isEditing ? (
                          <textarea
                            rows={4}
                            value={phase.activiteApprenants}
                            onChange={(e) =>
                              updatePhase(idx, 'activiteApprenants', e.target.value)
                            }
                            className={editInput}
                          />
                        ) : (
                          phase.activiteApprenants
                        )}
                      </td>
                      <td className="px-4 py-3.5 leading-relaxed text-[#334155]">
                        {isEditing ? (
                          <textarea
                            rows={4}
                            value={phase.traceEcrite}
                            onChange={(e) => updatePhase(idx, 'traceEcrite', e.target.value)}
                            className={editInput}
                          />
                        ) : (
                          phase.traceEcrite
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 6 & 7. Synthèse des rôles */}
          <div className="grid grid-cols-1 gap-8 border-b border-[#E6EEF6] pb-8 md:grid-cols-2">
            <section className="print-avoid-break">
              <SectionHeading number="06" title="Activités de l’enseignant" />
              <EditableList
                items={displayedPlan.activitesEnseignant}
                isEditing={isEditing}
                onChange={(idx, val) => updateListItem('activitesEnseignant', idx, val)}
                onAdd={() => addListItem('activitesEnseignant')}
                onRemove={(idx) => removeListItem('activitesEnseignant', idx)}
              />
            </section>

            <section className="print-avoid-break">
              <SectionHeading number="07" title="Activités des apprenants" />
              <EditableList
                items={displayedPlan.activitesApprenants}
                isEditing={isEditing}
                onChange={(idx, val) => updateListItem('activitesApprenants', idx, val)}
                onAdd={() => addListItem('activitesApprenants')}
                onRemove={(idx) => removeListItem('activitesApprenants', idx)}
              />
            </section>
          </div>

          {/* 8. Différenciation pédagogique */}
          <section className="print-avoid-break border-b border-[#E6EEF6] pb-8">
            <SectionHeading number="08" title="Différenciation pédagogique" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    key: 'soutien',
                    title: 'Soutien et étayage',
                    subtitle: 'Élèves en difficulté',
                    bg: 'bg-[#F0F7FC]',
                    titleColor: 'text-[#0369A1]',
                  },
                  {
                    key: 'consolidation',
                    title: 'Consolidation',
                    subtitle: 'Groupe intermédiaire',
                    bg: 'bg-[#F8FAFC]',
                    titleColor: 'text-[#0B2545]',
                  },
                  {
                    key: 'approfondissement',
                    title: 'Approfondissement',
                    subtitle: 'Élèves rapides',
                    bg: 'bg-[#EFFAF9]',
                    titleColor: 'text-[#0F766E]',
                  },
                  {
                    key: 'adaptations',
                    title: 'Adaptations inclusives',
                    subtitle: 'Supports et rythmes',
                    bg: 'bg-[#F8FAFC]',
                    titleColor: 'text-[#0B2545]',
                  },
                ] as const
              ).map((group) => (
                <div
                  key={group.key}
                  className={`rounded-lg border border-[#E6EEF6] p-4 ${group.bg}`}
                >
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <h3 className={`text-sm font-semibold ${group.titleColor}`}>{group.title}</h3>
                    <span className="text-xs text-[#64748B]">{group.subtitle}</span>
                  </div>
                  <EditableList
                    items={displayedPlan.differenciationPedagogique[group.key]}
                    isEditing={isEditing}
                    compact
                    onChange={(idx, val) => updateDiffList(group.key, idx, val)}
                    onAdd={() => addDiffItem(group.key)}
                    onRemove={(idx) => removeDiffItem(group.key, idx)}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 9. Évaluation */}
          <section className="print-avoid-break border-b border-[#E6EEF6] pb-8">
            <SectionHeading number="09" title="Évaluation" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {(
                [
                  { key: 'diagnostique', label: 'Évaluation diagnostique' },
                  { key: 'formative', label: 'Évaluation formative' },
                  { key: 'sommative', label: 'Évaluation sommative' },
                ] as const
              ).map((ev) => (
                <div key={ev.key} className="rounded-lg border border-[#E6EEF6] bg-[#F8FBFE] p-4">
                  <h3 className="text-xs font-semibold text-[#0369A1]">{ev.label}</h3>
                  {isEditing ? (
                    <textarea
                      rows={3}
                      value={draft.evaluation[ev.key]}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          evaluation: { ...prev.evaluation, [ev.key]: e.target.value },
                        }))
                      }
                      className={`${editInput} mt-2`}
                    />
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-[#1E3A5F]">
                      {displayedPlan.evaluation[ev.key]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-lg border border-[#D9E5F0] bg-white p-4">
              <h3 className="mb-2 text-xs font-semibold text-[#0B2545]">
                Consignes et exercices prêts pour la classe
              </h3>
              <EditableList
                items={displayedPlan.evaluation.consigneEleves}
                isEditing={isEditing}
                ordered
                onChange={(idx, val) =>
                  setDraft((prev) => {
                    const next = [...prev.evaluation.consigneEleves];
                    next[idx] = val;
                    return {
                      ...prev,
                      evaluation: { ...prev.evaluation, consigneEleves: next },
                    };
                  })
                }
                onAdd={() =>
                  setDraft((prev) => ({
                    ...prev,
                    evaluation: {
                      ...prev.evaluation,
                      consigneEleves: [...prev.evaluation.consigneEleves, ''],
                    },
                  }))
                }
                onRemove={(idx) =>
                  setDraft((prev) => ({
                    ...prev,
                    evaluation: {
                      ...prev.evaluation,
                      consigneEleves: prev.evaluation.consigneEleves.filter((_, i) => i !== idx),
                    },
                  }))
                }
              />
            </div>
          </section>

          {/* 10. Critères de réussite */}
          <section className="print-avoid-break border-b border-[#E6EEF6] pb-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <SectionHeading number="10" title="Critères de réussite" inline />
              {isEditing && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      criteresDeReussite: [
                        ...prev.criteresDeReussite,
                        { critere: '', indicateur: '', niveauAttendu: '' },
                      ],
                    }))
                  }
                  className="no-print inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D9E5F0] px-2.5 py-1 text-xs font-medium text-[#0369A1] hover:bg-[#F0F7FC]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter un critère
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#D9E5F0]">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-[#F0F7FC] text-[#0B2545]">
                    <th className="w-[28%] border-b border-[#D9E5F0] px-4 py-2.5 font-semibold">
                      Critère
                    </th>
                    <th className="w-[42%] border-b border-[#D9E5F0] px-4 py-2.5 font-semibold">
                      Indicateur observable
                    </th>
                    <th className="w-[30%] border-b border-[#D9E5F0] px-4 py-2.5 font-semibold">
                      Niveau attendu
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EEF6]">
                  {displayedPlan.criteresDeReussite.map((item, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="px-4 py-3 font-medium text-[#0B2545]">
                        {isEditing ? (
                          <div className="space-y-1">
                            <input
                              type="text"
                              value={item.critere}
                              onChange={(e) =>
                                setDraft((prev) => {
                                  const next = [...prev.criteresDeReussite];
                                  next[idx] = { ...next[idx], critere: e.target.value };
                                  return { ...prev, criteresDeReussite: next };
                                })
                              }
                              className={editInput}
                            />
                            {draft.criteresDeReussite.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((prev) => ({
                                    ...prev,
                                    criteresDeReussite: prev.criteresDeReussite.filter(
                                      (_, i) => i !== idx
                                    ),
                                  }))
                                }
                                className="cursor-pointer text-xs text-[#B91C1C] hover:underline"
                              >
                                Retirer
                              </button>
                            )}
                          </div>
                        ) : (
                          item.critere
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#334155]">
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={item.indicateur}
                            onChange={(e) =>
                              setDraft((prev) => {
                                const next = [...prev.criteresDeReussite];
                                next[idx] = { ...next[idx], indicateur: e.target.value };
                                return { ...prev, criteresDeReussite: next };
                              })
                            }
                            className={editInput}
                          />
                        ) : (
                          item.indicateur
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#0F766E]">
                        {isEditing ? (
                          <textarea
                            rows={2}
                            value={item.niveauAttendu}
                            onChange={(e) =>
                              setDraft((prev) => {
                                const next = [...prev.criteresDeReussite];
                                next[idx] = { ...next[idx], niveauAttendu: e.target.value };
                                return { ...prev, criteresDeReussite: next };
                              })
                            }
                            className={editInput}
                          />
                        ) : (
                          item.niveauAttendu
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 11. Remédiation */}
          <section className="print-avoid-break">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <SectionHeading number="11" title="Remédiation" inline />
              {isEditing && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      remediation: [
                        ...prev.remediation,
                        { difficulteCiblee: '', strategie: '', activiteProposee: '' },
                      ],
                    }))
                  }
                  className="no-print inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D9E5F0] px-2.5 py-1 text-xs font-medium text-[#0369A1] hover:bg-[#F0F7FC]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter une action
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {displayedPlan.remediation.map((action, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#D9E5F0] bg-[#F8FBFE] p-4"
                >
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <div>
                        <label className="text-xs font-semibold text-[#0B2545]">
                          Difficulté ciblée
                        </label>
                        <input
                          type="text"
                          value={action.difficulteCiblee}
                          onChange={(e) =>
                            setDraft((prev) => {
                              const next = [...prev.remediation];
                              next[idx] = {
                                ...next[idx],
                                difficulteCiblee: e.target.value,
                              };
                              return { ...prev, remediation: next };
                            })
                          }
                          className={`${editInput} mt-1`}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#0369A1]">Stratégie</label>
                        <textarea
                          rows={2}
                          value={action.strategie}
                          onChange={(e) =>
                            setDraft((prev) => {
                              const next = [...prev.remediation];
                              next[idx] = { ...next[idx], strategie: e.target.value };
                              return { ...prev, remediation: next };
                            })
                          }
                          className={`${editInput} mt-1`}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-[#0F766E]">
                          Activité proposée
                        </label>
                        <textarea
                          rows={2}
                          value={action.activiteProposee}
                          onChange={(e) =>
                            setDraft((prev) => {
                              const next = [...prev.remediation];
                              next[idx] = {
                                ...next[idx],
                                activiteProposee: e.target.value,
                              };
                              return { ...prev, remediation: next };
                            })
                          }
                          className={`${editInput} mt-1`}
                        />
                      </div>
                      {draft.remediation.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              remediation: prev.remediation.filter((_, i) => i !== idx),
                            }))
                          }
                          className="cursor-pointer text-xs font-medium text-[#B91C1C] hover:underline"
                        >
                          Retirer cette action
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2 text-sm">
                      <p className="font-semibold text-[#0B2545]">
                        {action.difficulteCiblee}
                      </p>
                      <p className="text-[#334155]">
                        <span className="font-medium text-[#0369A1]">Stratégie : </span>
                        {action.strategie}
                      </p>
                      <p className="text-[#334155]">
                        <span className="font-medium text-[#0F766E]">Activité : </span>
                        {action.activiteProposee}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Footer note on printable sheet */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EEF6] pt-4 text-xs text-[#64748B]">
          <span>STEM &amp; Évaluation Hub · Enseignement et formation au Maroc</span>
          <span>Fiche générée et adaptable selon les besoins réels de la classe</span>
        </footer>
      </article>
    </div>
  );
}

function SectionHeading({
  number,
  title,
  inline = false,
}: {
  number: string;
  title: string;
  inline?: boolean;
}) {
  return (
    <h2
      className={`font-display flex items-baseline gap-2.5 text-lg font-bold text-[#0B2545] ${
        inline ? '' : 'mb-3.5'
      }`}
    >
      <span className="font-mono text-sm font-semibold tabular-nums text-[#0D9488]">
        {number}.
      </span>
      <span>{title}</span>
    </h2>
  );
}

function EditableList({
  items,
  isEditing,
  ordered = false,
  compact = false,
  onChange,
  onAdd,
  onRemove,
}: {
  items: string[];
  isEditing: boolean;
  ordered?: boolean;
  compact?: boolean;
  onChange: (idx: number, val: string) => void;
  onAdd: () => void;
  onRemove: (idx: number) => void;
}) {
  if (isEditing) {
    return (
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <textarea
              rows={compact ? 2 : 2}
              value={item}
              onChange={(e) => onChange(idx, e.target.value)}
              className="w-full rounded-md border border-[#BFD3E6] bg-white px-2.5 py-1.5 text-sm text-[#0B2545] focus:border-[#0284C7] focus:outline-none"
            />
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="mt-1 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E6EEF6] text-[#94A3B8] hover:border-[#FCA5A5] hover:text-[#B91C1C]"
                aria-label="Supprimer cette ligne"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
        <button
          type="button"
          onClick={onAdd}
          className="no-print inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#0369A1] hover:underline"
        >
          <Plus className="h-3.5 w-3.5" />
          Ajouter un élément
        </button>
      </div>
    );
  }

  if (ordered) {
    return (
      <ol className={`space-y-2 ${compact ? 'text-sm' : 'text-[15px]'} leading-relaxed text-[#1E3A5F]`}>
        {items.map((item, idx) => (
          <li key={`${item}-${idx}`} className="flex items-start gap-2.5">
            <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#0369A1]">
              {idx + 1}.
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul className={`space-y-2 ${compact ? 'text-sm' : 'text-[15px]'} leading-relaxed text-[#1E3A5F]`}>
      {items.map((item, idx) => (
        <li key={`${item}-${idx}`} className="flex items-start gap-2.5">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284C7]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
