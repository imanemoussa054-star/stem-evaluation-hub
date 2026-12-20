import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type ActiveView = 'concevoir' | 'fiche' | 'historique' | 'guide';

interface HeaderProps {
  activeView: ActiveView;
  hasActivePlan: boolean;
  historyCount: number;
  onNavigate: (view: ActiveView) => void;
  onNewLesson: () => void;
}

export function Header({
  activeView,
  hasActivePlan,
  historyCount,
  onNavigate,
  onNewLesson,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: ActiveView; label: string; disabled?: boolean }[] = [
    { id: 'concevoir', label: 'Concevoir' },
    { id: 'fiche', label: 'Fiche active', disabled: !hasActivePlan },
    {
      id: 'historique',
      label: historyCount > 0 ? `Historique (${historyCount})` : 'Historique',
    },
    { id: 'guide', label: 'Guide' },
  ];

  const handleSelect = (view: ActiveView, disabled?: boolean) => {
    if (disabled) return;
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#D9E5F0] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => handleSelect('concevoir')}
          className="font-display shrink-0 cursor-pointer whitespace-nowrap text-lg font-bold tracking-tight text-[#0B2545] transition-colors hover:text-[#0369A1]"
        >
          STEM &amp; Évaluation Hub
        </button>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Navigation principale">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => handleSelect(item.id, item.disabled)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors ${
                  item.disabled
                    ? 'cursor-not-allowed text-[#94A3B8]'
                    : isActive
                      ? 'cursor-pointer text-[#0369A1]'
                      : 'cursor-pointer text-[#475569] hover:text-[#0B2545]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#0D9488]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onNewLesson();
              setMobileMenuOpen(false);
            }}
            className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#0369A1] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545] sm:inline-flex"
          >
            Nouvelle fiche
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#D9E5F0] text-[#0B2545] transition-colors hover:bg-[#F0F7FC] md:hidden"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-[#D9E5F0] bg-white px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.disabled}
                  onClick={() => handleSelect(item.id, item.disabled)}
                  className={`flex min-h-[44px] w-full items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    item.disabled
                      ? 'cursor-not-allowed text-[#94A3B8]'
                      : isActive
                        ? 'bg-[#F0F7FC] text-[#0369A1]'
                        : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onNewLesson();
                setMobileMenuOpen(false);
              }}
              className="mt-2 min-h-[44px] w-full rounded-lg bg-[#0369A1] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0B2545]"
            >
              Nouvelle fiche
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
