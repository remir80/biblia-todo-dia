import {BarChart3, BookOpen, Home, Settings, X} from 'lucide-react';
import {BrandLogo} from './BrandLogo';
import {NavTab} from './Navigation';
import {PWAInstallButton} from './PWAInstallButton';

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
  activePlanName: string;
  currentDay: number;
  totalDays: number;
}

const ITEMS: {id: NavTab; label: string; Icon: typeof Home}[] = [
  {id: 'inicio', label: 'Início', Icon: Home},
  {id: 'plano', label: 'Planos', Icon: BookOpen},
  {id: 'estatisticas', label: 'Estatísticas', Icon: BarChart3},
];

export function MenuDrawer({
  open,
  onClose,
  activeTab,
  onSelectTab,
  onOpenSettings,
  activePlanName,
  currentDay,
  totalDays,
}: MenuDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex bg-[#012533]/40 dark:bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <aside
        className="w-[290px] max-w-[85vw] h-full bg-[#F6F8F9] dark:bg-[#0C1E27] border-r border-[#D4DFE3] dark:border-[#1E3B4A] shadow-2xl flex flex-col justify-between p-6 pt-safe pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <BrandLogo variant="compact" />
            <button
              onClick={onClose}
              className="w-10 h-10 -mr-2 -mt-1 rounded-full flex items-center justify-center text-[#0D4B61] dark:text-[#80A3AA] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
              aria-label="Fechar menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-6 pb-5 border-b border-[#D4DFE3] dark:border-[#1E3B4A]">
            <p className="text-xs font-medium text-[#5E7B86] dark:text-[#98B0BB]">Plano ativo</p>
            <p className="mt-1 font-editorial text-2xl font-semibold text-[#013446] dark:text-[#F0F4F6] leading-tight">
              {activePlanName}
            </p>
            <p className="mt-1 text-sm text-[#4D6D79] dark:text-[#A2B7C1] tabular-nums">
              Dia {currentDay} de {totalDays}
            </p>
          </div>

          <nav className="mt-5 space-y-1.5" aria-label="Atalhos">
            {ITEMS.map(({id, label, Icon}) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    onSelectTab(id);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-[15px] font-medium transition-colors min-h-[48px] cursor-pointer ${
                    active
                      ? 'bg-[#013446] dark:bg-[#0D4B61] text-[#FFFFFF]'
                      : 'text-[#013446] dark:text-[#E3ECEF] hover:bg-[#E7EFF2] dark:hover:bg-[#193544]'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px] shrink-0" strokeWidth={1.9} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-[#D4DFE3] dark:border-[#1E3B4A]">
          <PWAInstallButton variant="default" />
          <button
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full flex items-center justify-center gap-2 rounded-full border border-[#CBD8DD] dark:border-[#254657] bg-[#FFFFFF] dark:bg-[#142B37] px-4 py-2.5 text-sm font-medium text-[#013446] dark:text-[#F0F4F6] hover:bg-[#EBF0F2] dark:hover:bg-[#1C3B4B] transition-colors min-h-[44px] cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Ajustes</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
