import { ArrowUpRight, Copy, Trash2 } from 'lucide-react';
import type { SavedLessonRecord } from '../types/lesson';
import { formatDateFr } from '../utils/lessonText';

interface HistoryViewProps {
  records: SavedLessonRecord[];
  activeRecordId: string | null;
  onOpenRecord: (record: SavedLessonRecord) => void;
  onReuseInput: (record: SavedLessonRecord) => void;
  onDeleteRecord: (id: string) => void;
  onCreateNew: () => void;
}

export function HistoryView({
  records,
  activeRecordId,
  onOpenRecord,
  onReuseInput,
  onDeleteRecord,
  onCreateNew,
}: HistoryViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-[#D9E5F0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2545] sm:text-3xl">
            Historique de vos fiches
          </h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Retrouvez les fiches pédagogiques générées et modifiées sur cet appareil.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="shrink-0 cursor-pointer self-start whitespace-nowrap rounded-lg bg-[#0369A1] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545] sm:self-auto"
        >
          Nouvelle fiche
        </button>
      </div>

      {records.length === 0 ? (
        <div className="rounded-xl border border-[#D9E5F0] bg-white px-6 py-14 text-center">
          <p className="font-display text-lg font-semibold text-[#0B2545]">
            Aucune fiche enregistrée pour le moment
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B]">
            Dès que vous générez une fiche pédagogique, elle apparaît automatiquement ici afin
            que vous puissiez la relire, la modifier ou l’imprimer à nouveau.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 cursor-pointer rounded-lg bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
          >
            Concevoir ma première fiche
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E6EEF6] rounded-xl border border-[#D9E5F0] bg-white">
          {records.map((record) => {
            const isActive = record.id === activeRecordId;
            return (
              <div
                key={record.id}
                className={`flex flex-col gap-4 p-5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                  isActive ? 'bg-[#F0F7FC]/70' : 'hover:bg-[#F8FBFE]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B]">
                    <span className="font-medium text-[#0369A1]">
                      {record.plan.metadata.niveauScolaire}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{record.plan.metadata.matiere}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{record.plan.metadata.duree}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDateFr(record.updatedAt)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenRecord(record)}
                    className="font-display mt-1.5 block cursor-pointer text-left text-base font-bold text-[#0B2545] transition-colors hover:text-[#0369A1]"
                  >
                    {record.plan.metadata.titreLecon}
                  </button>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRecord(record)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B2545] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0369A1]"
                  >
                    Ouvrir
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onReuseInput(record)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D9E5F0] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-[#0284C7] hover:text-[#0369A1]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Réutiliser
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteRecord(record.id)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E6EEF6] text-[#94A3B8] transition-colors hover:border-[#FCA5A5] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                    aria-label={`Supprimer la fiche ${record.plan.metadata.titreLecon}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
