import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { Header, type ActiveView } from './components/Header';
import { LessonForm } from './components/LessonForm';
import { LessonSheet } from './components/LessonSheet';
import { HistoryView } from './components/HistoryView';
import { GuideView } from './components/GuideView';
import { EMPTY_FORM_INPUT } from './constants/curriculum';
import type { LessonFormInput, LessonPlan, SavedLessonRecord } from './types/lesson';

const STORAGE_KEY = 'stem_eval_hub_history_v1';
const HERO_IMAGE_SRC = '/src/assets/images/empty_state_lesson_1797787774966.jpg';

const SECTION_PREVIEW = [
  'Objectifs pédagogiques',
  'Compétences',
  'Matériel didactique',
  'Situation de départ',
  'Déroulement détaillé',
  'Activités enseignant',
  'Activités apprenants',
  'Différenciation',
  'Évaluation',
  'Critères de réussite',
  'Remédiation',
];

function loadHistory(): SavedLessonRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedLessonRecord[]) : [];
  } catch {
    return [];
  }
}

interface ApiDiagnostic {
  httpStatus: number;
  code?: string;
  detail?: string;
  model?: string;
  durationMs?: number;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('concevoir');
  const [formInput, setFormInput] = useState<LessonFormInput>(EMPTY_FORM_INPUT);
  const [history, setHistory] = useState<SavedLessonRecord[]>(() => loadHistory());
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDiagnostic, setErrorDiagnostic] = useState<ApiDiagnostic | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  const activeRecord = history.find((item) => item.id === activeRecordId) ?? null;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [history]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3000);
  };

  const handleGenerate = async () => {
    setErrorMessage(null);
    setErrorDiagnostic(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-lesson', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formInput),
      });

      const rawText = await response.text();
      let data: {
        plan?: LessonPlan;
        error?: string;
        diagnostic?: ApiDiagnostic;
      } = {};
      let isJson = false;

      if (rawText) {
        try {
          data = JSON.parse(rawText) as typeof data;
          isJson = true;
        } catch {
          isJson = false;
        }
      }

      if (!response.ok || !data.plan) {
        let friendlyError = data.error;

        if (!friendlyError) {
          if (response.status === 404 || response.status === 405) {
            friendlyError =
              'La route serveur /api/generate-lesson est introuvable sur ce déploiement. Vérifiez la configuration des fonctions serverless (/api et vercel.json).';
          } else if (response.status === 504) {
            friendlyError =
              'La requête a dépassé le délai maximal du serveur (HTTP 504). Veuillez réessayer.';
          } else if (response.status === 429) {
            friendlyError =
              'Le quota de l’API Gemini a été atteint temporairement (HTTP 429). Patientez quelques instants avant de réessayer.';
          } else if (!isJson) {
            friendlyError = `Réponse inattendue du serveur (HTTP ${response.status}). Vérifiez les logs de déploiement.`;
          } else {
            friendlyError = `Échec de la génération (HTTP ${response.status}). Veuillez réessayer dans un instant.`;
          }
        }

        setErrorMessage(friendlyError);
        if (import.meta.env.DEV) {
          setErrorDiagnostic(
            data.diagnostic ?? {
              httpStatus: response.status,
              code: isJson ? 'API_ERROR' : 'NON_JSON_RESPONSE',
              detail: isJson
                ? data.error || 'Réponse JSON sans fiche pédagogique.'
                : rawText.replace(/\s+/g, ' ').trim().slice(0, 220) || 'Corps de réponse vide.',
            }
          );
        }
        return;
      }

      const now = new Date().toISOString();
      const newRecord: SavedLessonRecord = {
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `fiche-${Date.now()}`,
        createdAt: now,
        updatedAt: now,
        input: { ...formInput },
        plan: data.plan,
      };

      setHistory((prev) => [newRecord, ...prev].slice(0, 30));
      setActiveRecordId(newRecord.id);
      setActiveView('fiche');
      showToast('Fiche pédagogique générée avec succès.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(
        'Connexion au serveur interrompue. Vérifiez votre réseau et réessayez.'
      );
      if (import.meta.env.DEV) {
        setErrorDiagnostic({
          httpStatus: 0,
          code: 'NETWORK_ERROR',
          detail: err instanceof Error ? err.message : String(err),
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveEdit = (updatedPlan: LessonPlan) => {
    if (!activeRecordId) return;
    const updatedAt = new Date().toISOString();
    setHistory((prev) =>
      prev.map((record) =>
        record.id === activeRecordId
          ? { ...record, updatedAt, plan: updatedPlan }
          : record
      )
    );
  };

  const handleNewLesson = () => {
    setErrorMessage(null);
    setFormInput(EMPTY_FORM_INPUT);
    setActiveView('concevoir');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRecord = (record: SavedLessonRecord) => {
    setActiveRecordId(record.id);
    setFormInput({ ...record.input });
    setActiveView('fiche');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReuseInput = (record: SavedLessonRecord) => {
    setFormInput({ ...record.input });
    setErrorMessage(null);
    setActiveView('concevoir');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Paramètres chargés dans le formulaire.');
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeRecordId === id) {
      setActiveRecordId(null);
      if (activeView === 'fiche') {
        setActiveView('concevoir');
      }
    }
    showToast('Fiche supprimée de l’historique.');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F8FB] text-[#0B2545]">
      <Header
        activeView={activeView}
        hasActivePlan={Boolean(activeRecord)}
        historyCount={history.length}
        onNavigate={(view) => {
          setErrorMessage(null);
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNewLesson={handleNewLesson}
      />

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-5 py-8 sm:px-8 sm:py-10">
        {activeView === 'concevoir' && (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Editorial Column */}
            <aside className="space-y-6 lg:col-span-5">
              <div>
                <p className="text-xs font-semibold text-[#0D9488]">
                  Assistant pédagogique intelligent · Tous niveaux d’enseignement au Maroc
                </p>
                <h1 className="headline-balance font-display mt-2 text-3xl font-bold tracking-tight text-[#0B2545] sm:text-4xl">
                  Préparez des fiches pédagogiques complètes en quelques instants
                </h1>
                <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
                  Concevez des séances structurées, différenciées et évaluables du préscolaire
                  à l’enseignement supérieur et à la formation continue, prêtes à copier,
                  modifier et exporter en PDF.
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#D9E5F0] bg-white">
                {!imageError ? (
                  <img
                    src={HERO_IMAGE_SRC}
                    alt="Matériel pédagogique et scientifique STEM : solides géométriques, prisme optique, loupe et cahier de préparation"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-gradient-to-br from-[#E6F3FA] via-[#F4F8FB] to-[#E6F6F4] p-6 text-center">
                    <p className="font-display text-lg font-bold text-[#0B2545]">
                      STEM &amp; Évaluation Hub
                    </p>
                    <p className="mt-1 text-sm text-[#475569]">
                      Préparation de séances · Tous niveaux d’enseignement
                    </p>
                  </div>
                )}

                <div className="border-t border-[#E6EEF6] p-5">
                  <p className="text-xs font-semibold text-[#0B2545]">
                    11 rubriques incluses dans chaque fiche
                  </p>
                  <ol className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#475569]">
                    {SECTION_PREVIEW.map((label, idx) => (
                      <li key={label} className="flex items-baseline gap-1.5">
                        <span className="font-mono text-[11px] font-medium tabular-nums text-[#0D9488]">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="truncate">{label}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {activeRecord && (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-[#D9E5F0] bg-white px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#64748B]">Dernière fiche active</p>
                    <p className="truncate text-sm font-semibold text-[#0B2545]">
                      {activeRecord.plan.metadata.titreLecon}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('fiche')}
                    className="shrink-0 cursor-pointer whitespace-nowrap text-xs font-semibold text-[#0369A1] hover:underline"
                  >
                    Consulter
                  </button>
                </div>
              )}
            </aside>

            {/* Right Form Column */}
            <section className="space-y-4 lg:col-span-7">
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3.5 text-sm text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="leading-relaxed font-medium">{errorMessage}</p>
                    {import.meta.env.DEV && errorDiagnostic && (
                      <p className="rounded border border-[#FECACA] bg-white/70 px-2.5 py-1.5 font-mono text-xs text-[#7F1D1D] break-words">
                        Diagnostic (dev) : HTTP {errorDiagnostic.httpStatus}
                        {errorDiagnostic.code ? ` · ${errorDiagnostic.code}` : ''}
                        {errorDiagnostic.model ? ` · modèle: ${errorDiagnostic.model}` : ''}
                        {typeof errorDiagnostic.durationMs === 'number'
                          ? ` · ${errorDiagnostic.durationMs} ms`
                          : ''}
                        {errorDiagnostic.detail ? ` — ${errorDiagnostic.detail}` : ''}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setErrorDiagnostic(null);
                    }}
                    className="cursor-pointer rounded p-0.5 text-[#991B1B] hover:bg-[#FEE2E2]"
                    aria-label="Fermer le message d’erreur"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {isGenerating && (
                <div className="flex items-center gap-3 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-5 py-4 text-sm text-[#0369A1]">
                  <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#0D9488]" />
                  <div>
                    <p className="font-semibold text-[#0B2545]">
                      Rédaction de votre fiche pédagogique par l’intelligence artificielle...
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      Structuration des 11 rubriques, minutage des phases, différenciation et
                      remédiation ciblée.
                    </p>
                  </div>
                </div>
              )}

              <LessonForm
                value={formInput}
                isGenerating={isGenerating}
                onChange={setFormInput}
                onSubmit={handleGenerate}
                onReset={() => {
                  setErrorMessage(null);
                  setFormInput(EMPTY_FORM_INPUT);
                }}
              />
            </section>
          </div>
        )}

        {activeView === 'fiche' && activeRecord && (
          <LessonSheet
            key={activeRecord.id}
            plan={activeRecord.plan}
            onSaveEdit={handleSaveEdit}
            onGenerateAnother={handleNewLesson}
            onNotify={showToast}
          />
        )}

        {activeView === 'fiche' && !activeRecord && (
          <div className="rounded-xl border border-[#D9E5F0] bg-white px-6 py-16 text-center">
            <p className="font-display text-xl font-bold text-[#0B2545]">
              Aucune fiche active sélectionnée
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B]">
              Complétez le formulaire pour générer une nouvelle fiche pédagogique complète.
            </p>
            <button
              type="button"
              onClick={handleNewLesson}
              className="mt-6 cursor-pointer rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545]"
            >
              Concevoir une fiche
            </button>
          </div>
        )}

        {activeView === 'historique' && (
          <HistoryView
            records={history}
            activeRecordId={activeRecordId}
            onOpenRecord={handleOpenRecord}
            onReuseInput={handleReuseInput}
            onDeleteRecord={handleDeleteRecord}
            onCreateNew={handleNewLesson}
          />
        )}

        {activeView === 'guide' && <GuideView onStartPlanning={handleNewLesson} />}
      </main>

      <footer className="no-print border-t border-[#D9E5F0] bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-5 py-5 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="font-medium text-[#0B2545]">
            STEM &amp; Évaluation Hub – Assistant pédagogique intelligent
          </p>
          <p>Conçu pour les enseignants, formateurs et chercheurs au Maroc</p>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg bg-[#0B2545] px-4 py-3 text-sm font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
