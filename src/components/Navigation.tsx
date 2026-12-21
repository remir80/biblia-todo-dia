import {BarChart3, BookOpen, Home, Moon, NotebookPen, Sun} from 'lucide-react';
import {BrandLogo} from './BrandLogo';

export type NavTab = 'inicio' | 'notas' | 'plano' | 'estatisticas';

interface DesktopHeaderProps {
  activeTab: NavTab;
  isDark: boolean;
  onSelectTab: (tab: NavTab) => void;
  onToggleTheme: () => void;
}

const NAV_ITEMS: {id: NavTab; label: string; Icon: typeof Home}[] = [
  {id: 'inicio', label: 'Início', Icon: Home},
  {id: 'plano', label: 'Planos', Icon: BookOpen},
  {id: 'notas', label: 'Notas', Icon: NotebookPen},
  {id: 'estatisticas', label: 'Estatísticas', Icon: BarChart3},
];

export function DesktopHeader({
  activeTab,
  isDark,
  onSelectTab,
  onToggleTheme,
}: DesktopHeaderProps) {
  return (
    <header className="hidden lg:flex items-center justify-between gap-8 max-w-5xl mx-auto px-8 py-4 w-full relative z-20">
      {/* Zone 1: Exact attached logo */}
      <button
        onClick={() => onSelectTab('inicio')}
        className="text-left focus-visible:outline-none whitespace-nowrap shrink-0 cursor-pointer"
        aria-label="A Bíblia Todo Dia — Início"
      >
        <BrandLogo variant="compact" />
      </button>

      {/* Zone 2: 3 clean single-line navigation items */}
      <nav className="flex items-center gap-8" aria-label="Navegação principal">
        {NAV_ITEMS.map(({id, label}) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onSelectTab(id)}
              className={`relative py-2 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'text-[#013446] dark:text-[#F0F4F6]'
                  : 'text-[#587681] dark:text-[#98B0BB] hover:text-[#013446] dark:hover:text-[#F0F4F6]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              {label}
              {active && (
                <span className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[#0D4B61] dark:bg-[#80A3AA]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Light / Dark theme toggle */}
      <div className="flex items-center shrink-0">
        <button
          onClick={onToggleTheme}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-white dark:bg-[#102530] border border-[#D4DFE3] dark:border-[#1E3B4A] text-[#013446] dark:text-[#80A3AA] hover:bg-[#EBF0F2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
          aria-label={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
          title={isDark ? 'Tema claro' : 'Tema escuro'}
        >
          {isDark ? (
            <Sun className="w-[18px] h-[18px]" strokeWidth={1.9} />
          ) : (
            <Moon className="w-[18px] h-[18px]" strokeWidth={1.9} />
          )}
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
}: {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}) {
  return (
    <nav
      className="lg:hidden shrink-0 relative z-40 w-full bg-white/95 dark:bg-[#0C1E27]/95 backdrop-blur-md border-t border-[#D9E2E6] dark:border-[#1E3B4A] rounded-t-[24px] shadow-[0_-4px_20px_-8px_rgba(72,54,20,0.12)] dark:shadow-[0_-4px_20px_-8px_rgba(0,0,0,0.45)] pb-safe"
      aria-label="Navegação inferior"
    >
      <div className="grid grid-cols-4 items-center max-w-md mx-auto px-1 pt-1.5 pb-1">
        {NAV_ITEMS.map(({id, label, Icon}) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onSelectTab(id)}
              className="relative flex flex-col items-center justify-center min-h-[50px] gap-1 transition-colors cursor-pointer"
              aria-current={active ? 'page' : undefined}
            >
              <Icon
                className={`w-[21px] h-[21px] transition-colors ${
                  active
                    ? 'text-[#013446] dark:text-[#80A3AA]'
                    : 'text-[#265261]/75 dark:text-[#8FA8B3]'
                }`}
                strokeWidth={active ? 2.2 : 1.75}
                fill={active && id === 'inicio' ? 'currentColor' : 'none'}
              />
              <span
                className={`text-[11px] leading-none whitespace-nowrap ${
                  active
                    ? 'font-semibold text-[#013446] dark:text-[#F0F4F6]'
                    : 'font-medium text-[#2A5463] dark:text-[#98B0BB]'
                }`}
              >
                {label}
              </span>
              <span
                className={`mt-0.5 h-[2px] w-12 rounded-full transition-opacity ${
                  active
                    ? 'bg-[#0D4B61] dark:bg-[#80A3AA] opacity-100'
                    : 'opacity-0'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
