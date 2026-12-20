import { useState, type FormEvent } from 'react';
import { ArrowRight, Loader2, RotateCcw } from 'lucide-react';
import type { LessonFormInput } from '../types/lesson';
import {
  DUREES_PRESETS,
  LESSON_PRESETS,
  MATIERES_PRIMAIRE,
  NIVEAUX_SCOLAIRES,
} from '../constants/curriculum';

interface LessonFormProps {
  value: LessonFormInput;
  isGenerating: boolean;
  onChange: (next: LessonFormInput) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export function LessonForm({
  value,
  isGenerating,
  onChange,
  onSubmit,
  onReset,
}: LessonFormProps) {
  const [validationError, setValidationError] = useState<string | null>(null);
  const [customSubject, setCustomSubject] = useState(
    !MATIERES_PRIMAIRE.includes(value.matiere as (typeof MATIERES_PRIMAIRE)[number]) &&
      value.matiere !== ''
  );

  const updateField = <K extends keyof LessonFormInput>(
    field: K,
    fieldValue: LessonFormInput[K]
  ) => {
    setValidationError(null);
    onChange({ ...value, [field]: fieldValue });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!value.titreLecon.trim()) {
      setValidationError('Veuillez saisir le titre de la leçon avant de générer la fiche.');
      return;
    }
    if (!value.matiere.trim()) {
      setValidationError('Veuillez préciser la matière enseignée.');
      return;
    }
    if (!value.duree.trim()) {
      setValidationError('Veuillez indiquer la durée de la séance.');
      return;
    }
    setValidationError(null);
    onSubmit();
  };

  const applyPreset = (presetData: LessonFormInput) => {
    setCustomSubject(false);
    setValidationError(null);
    onChange({ ...presetData });
  };

  const fieldBase =
    'w-full rounded-lg border border-[#CBD8E6] bg-white px-3.5 py-2.5 text-[15px] text-[#0B2545] placeholder:text-[#8496AB] transition-colors hover:border-[#94B3CE] focus:border-[#0284C7] focus:outline-none disabled:bg-[#F1F5F9] disabled:text-[#64748B]';
  const labelBase = 'mb-1.5 block text-sm font-semibold text-[#0B2545]';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#D9E5F0] bg-white p-6 sm:p-8"
      noValidate
    >
      <div className="mb-6 flex flex-col gap-3 border-b border-[#E6EEF6] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[#0B2545]">
            Paramètres de la séance
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Renseignez les repères de votre classe pour obtenir une fiche prête à l’emploi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCustomSubject(false);
            setValidationError(null);
            onReset();
          }}
          disabled={isGenerating}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start whitespace-nowrap rounded-lg border border-[#D9E5F0] px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:border-[#94B3CE] hover:text-[#0B2545] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Réinitialiser
        </button>
      </div>

      {/* Exemples rapides */}
      <div className="mb-6">
        <p className="mb-2 text-xs font-medium text-[#64748B]">
          Exemples rapides du programme primaire :
        </p>
        <div className="flex flex-wrap gap-2">
          {LESSON_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isGenerating}
              onClick={() => applyPreset(preset.data)}
              className="cursor-pointer whitespace-nowrap rounded-lg border border-[#D9E5F0] bg-[#F4F8FB] px-3 py-1.5 text-xs font-medium text-[#0B2545] transition-colors hover:border-[#0284C7] hover:bg-[#EFF7FC] hover:text-[#0369A1] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{preset.label}</span>
              <span className="ml-1.5 text-[#64748B]">· {preset.tag}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {/* Row 1: Niveau + Matière */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="niveauScolaire" className={labelBase}>
              Niveau scolaire <span className="text-[#0D9488]">*</span>
            </label>
            <select
              id="niveauScolaire"
              value={value.niveauScolaire}
              disabled={isGenerating}
              onChange={(e) => updateField('niveauScolaire', e.target.value)}
              className={fieldBase}
              required
            >
              {NIVEAUX_SCOLAIRES.map((niveau) => (
                <option key={niveau} value={niveau}>
                  {niveau}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="matiere" className="text-sm font-semibold text-[#0B2545]">
                Matière <span className="text-[#0D9488]">*</span>
              </label>
              <button
                type="button"
                disabled={isGenerating}
                onClick={() => {
                  const nextCustom = !customSubject;
                  setCustomSubject(nextCustom);
                  if (!nextCustom) {
                    updateField('matiere', MATIERES_PRIMAIRE[0]);
                  } else {
                    updateField('matiere', '');
                  }
                }}
                className="cursor-pointer whitespace-nowrap text-xs font-medium text-[#0369A1] hover:underline"
              >
                {customSubject ? 'Choisir dans la liste' : 'Saisie libre'}
              </button>
            </div>
            {customSubject ? (
              <input
                id="matiere"
                type="text"
                value={value.matiere}
                disabled={isGenerating}
                onChange={(e) => updateField('matiere', e.target.value)}
                placeholder="Ex. Robotique éducative, Éducation à l’environnement"
                className={fieldBase}
                required
              />
            ) : (
              <select
                id="matiere"
                value={value.matiere}
                disabled={isGenerating}
                onChange={(e) => updateField('matiere', e.target.value)}
                className={fieldBase}
                required
              >
                {MATIERES_PRIMAIRE.map((matiere) => (
                  <option key={matiere} value={matiere}>
                    {matiere}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Row 2: Titre de la leçon */}
        <div>
          <label htmlFor="titreLecon" className={labelBase}>
            Titre de la leçon <span className="text-[#0D9488]">*</span>
          </label>
          <input
            id="titreLecon"
            type="text"
            value={value.titreLecon}
            disabled={isGenerating}
            onChange={(e) => updateField('titreLecon', e.target.value)}
            placeholder="Ex. Les changements d’état de l’eau, L’addition posée avec retenue..."
            className={fieldBase}
            required
          />
        </div>

        {/* Row 3: Durée */}
        <div>
          <label htmlFor="duree" className={labelBase}>
            Durée <span className="text-[#0D9488]">*</span>
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5">
              {DUREES_PRESETS.map((preset) => {
                const selected = value.duree === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => updateField('duree', preset)}
                    className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 font-mono text-xs font-medium tabular-nums transition-colors ${
                      selected
                        ? 'bg-[#0B2545] text-white'
                        : 'border border-[#D9E5F0] bg-[#F8FAFC] text-[#334155] hover:border-[#0284C7] hover:text-[#0369A1]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            <input
              id="duree"
              type="text"
              value={value.duree}
              disabled={isGenerating}
              onChange={(e) => updateField('duree', e.target.value)}
              placeholder="Ex. 55 min"
              className={`${fieldBase} font-mono tabular-nums sm:w-32`}
              aria-label="Durée personnalisée"
              required
            />
          </div>
        </div>

        <hr className="border-[#E6EEF6]" />

        {/* Row 4: Objectifs + Compétences */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="objectifsPedagogiques" className={labelBase}>
              Objectifs pédagogiques
            </label>
            <textarea
              id="objectifsPedagogiques"
              rows={3}
              value={value.objectifsPedagogiques}
              disabled={isGenerating}
              onChange={(e) => updateField('objectifsPedagogiques', e.target.value)}
              placeholder="Ce que l’élève devra savoir ou savoir faire à la fin de la séance..."
              className={fieldBase}
            />
          </div>

          <div>
            <label htmlFor="competencesVisees" className={labelBase}>
              Compétences visées
            </label>
            <textarea
              id="competencesVisees"
              rows={3}
              value={value.competencesVisees}
              disabled={isGenerating}
              onChange={(e) => updateField('competencesVisees', e.target.value)}
              placeholder="Compétences disciplinaires ou transversales (observer, raisonner, modéliser...)"
              className={fieldBase}
            />
          </div>
        </div>

        {/* Row 5: Prérequis + Difficultés des élèves */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="prerequis" className={labelBase}>
              Prérequis
            </label>
            <textarea
              id="prerequis"
              rows={3}
              value={value.prerequis}
              disabled={isGenerating}
              onChange={(e) => updateField('prerequis', e.target.value)}
              placeholder="Notions et acquis antérieurs indispensables pour aborder cette leçon..."
              className={fieldBase}
            />
          </div>

          <div>
            <label htmlFor="difficultesEleves" className={labelBase}>
              Difficultés des élèves
            </label>
            <textarea
              id="difficultesEleves"
              rows={3}
              value={value.difficultesEleves}
              disabled={isGenerating}
              onChange={(e) => updateField('difficultesEleves', e.target.value)}
              placeholder="Erreurs fréquentes, obstacles cognitifs ou besoins particuliers observés en classe..."
              className={fieldBase}
            />
          </div>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-sm font-medium text-[#92400E]"
        >
          {validationError}
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#64748B]">
          Les champs marqués <span className="font-semibold text-[#0D9488]">*</span> sont
          obligatoires. Les champs facultatifs sont complétés automatiquement selon le programme.
        </p>

        <button
          type="submit"
          disabled={isGenerating}
          className="inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-lg bg-[#0369A1] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545] disabled:cursor-wait disabled:bg-[#0284C7]/80"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Génération en cours...
            </>
          ) : (
            <>
              Générer ma fiche pédagogique
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
