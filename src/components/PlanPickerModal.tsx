import {
  BookOpen,
  Calendar,
  Check,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {PlanDefinition, PlanId} from '../data/plans';
import {getTodayLocalDate} from '../utils/storage';
import {CrossIcon, MenorahCrossIcon} from './PlanIcons';

interface PlanPickerModalProps {
  open: boolean;
  onClose: () => void;
  plans: PlanDefinition[];
  activePlanId: PlanId;
  startDatesByPlan: Record<PlanId, string>;
  onSelectPlan: (planId: PlanId, startDate: string) => void;
  onCustomizePlan: () => void;
}

const PLAN_VISUALS: Record<
  PlanId,
  {
    Icon: typeof BookOpen | typeof CrossIcon;
    badgeClass: string;
    subtitle: string;
  }
> = {
  'direto-365': {
    Icon: BookOpen,
    badgeClass: 'bg-[#013446] text-white dark:bg-[#1B576C] dark:text-[#F0F4F6]',
    subtitle: 'Gênesis a Apocalipse',
  },
  'mix-365': {
    Icon: MenorahCrossIcon,
    badgeClass: 'bg-[#80A3AA] text-white dark:bg-[#49717B] dark:text-white',
    subtitle: 'AT, Salmos e NT juntos',
  },
  'nt-365': {
    Icon: CrossIcon,
    badgeClass: 'bg-[#AA3238] text-white dark:bg-[#9C2F35] dark:text-white',
    subtitle: 'Mateus a Apocalipse',
  },
  personalizado: {
    Icon: SlidersHorizontal,
    badgeClass: 'bg-[#355E6D] text-white dark:bg-[#2B5666] dark:text-white',
    subtitle: 'Livros e ritmo livres',
  },
};

export function PlanPickerModal({
  open,
  onClose,
  plans,
  activePlanId,
  startDatesByPlan,
  onSelectPlan,
  onCustomizePlan,
}: PlanPickerModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId | null>(null);
  const [selectedStartDate, setSelectedStartDate] = useState<string>('');
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setSelectedPlanId(null);
      setSelectedStartDate(getTodayLocalDate());
    }
    wasOpenRef.current = open;
  }, [open, activePlanId, startDatesByPlan]);

  if (!open) return null;

  const displayedPlanId = selectedPlanId ?? activePlanId;
  const selectedPlan = selectedPlanId
    ? plans.find((p) => p.id === selectedPlanId)
    : null;

  const handleChoosePlan = (planId: PlanId) => {
    setSelectedPlanId(planId);
    setSelectedStartDate(getTodayLocalDate());
  };

  const handleConfirm = () => {
    if (!selectedPlanId || !selectedStartDate) return;
    onSelectPlan(selectedPlanId, selectedStartDate);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#012533]/50 dark:bg-black/65 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Escolher plano de leitura"
    >
      <div
        className="w-full max-w-[100vw] sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-[#F6F8F9] dark:bg-[#0E212B] border border-[#D4DFE3] dark:border-[#1E3B4A] shadow-2xl overflow-hidden pb-safe flex flex-col max-h-[88svh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle hint on mobile */}
        <div className="sm:hidden pt-2.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[#C2D2D8] dark:bg-[#2B4B5B]" />
        </div>

        {/* Header */}
        <div className="px-4 pt-3.5 pb-3 sm:px-6 sm:pt-5 flex items-start justify-between gap-3 border-b border-[#DFE7EA] dark:border-[#1E3B4A] shrink-0">
          <div className="min-w-0">
            <h2 className="font-editorial text-[26px] font-semibold leading-none text-[#013446] dark:text-[#F0F4F6]">
              Escolher plano
            </h2>
            <p className="text-[12.5px] text-[#56707A] dark:text-[#9AB1BC] mt-1">
              Toque em um plano para trocar sem sair da tela inicial.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer shrink-0"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Elevated 4-plan list */}
        <div className="p-4 sm:p-5 space-y-2.5 overflow-y-auto min-h-0 flex-1">
          {plans.map((plan) => {
            const isHighlighted = plan.id === displayedPlanId;
            const visual = PLAN_VISUALS[plan.id];
            const Icon = visual.Icon;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl transition-all border ${
                  isHighlighted
                    ? 'bg-white dark:bg-[#132C38] border-[#013446] dark:border-[#80A3AA] ring-1 ring-[#013446]/15 shadow-[0_6px_20px_-8px_rgba(1,52,70,0.22)]'
                    : 'bg-white/95 dark:bg-[#102530] border-[#D9E2E6] dark:border-[#1E3B4A] hover:border-[#80A3AA]'
                }`}
              >
                <button
                  onClick={() => handleChoosePlan(plan.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3.5 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${visual.badgeClass}`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[15.5px] font-bold text-[#013446] dark:text-[#F0F4F6] truncate">
                          {plan.name}
                        </h3>
                        <span className="text-[11px] font-medium text-[#5E7B86] dark:text-[#93AEB9] whitespace-nowrap hidden xs:inline">
                          · {visual.subtitle}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#4D6D79] dark:text-[#A2B7C1] mt-0.5 leading-snug line-clamp-1">
                        {plan.description}
                      </p>
                      <p className="text-[11.5px] font-medium text-[#6C8994] dark:text-[#8FA8B3] tabular-nums mt-1">
                        {plan.totalDays} dias · {plan.totalChapters} capítulos
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isHighlighted
                        ? 'bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820]'
                        : 'border-2 border-[#CBD8DD] dark:border-[#2C4E60]'
                    }`}
                    aria-hidden="true"
                  >
                    {isHighlighted && <Check className="w-4 h-4" strokeWidth={3} />}
                  </span>
                </button>

                {plan.id === 'personalizado' && (
                  <div className="px-4 pb-3 pt-0.5 border-t border-[#EBF0F2] dark:border-[#1E3B4A] flex justify-end">
                    <button
                      onClick={() => {
                        onClose();
                        onCustomizePlan();
                      }}
                      className="text-[12px] font-semibold text-[#AA3238] dark:text-[#E86D72] hover:underline pt-2 cursor-pointer"
                    >
                      Configurar livros e duração
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Start date selector shown when a plan is chosen */}
        {selectedPlan && (
          <div className="px-4 py-3.5 sm:px-5 bg-white dark:bg-[#102530] border-t border-[#D9E2E6] dark:border-[#1E3B4A] space-y-3 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="plan-picker-start-date"
                className="flex items-center gap-2 text-[13.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] min-w-0"
              >
                <Calendar className="w-4 h-4 text-[#4A727B] dark:text-[#80A3AA] shrink-0" strokeWidth={2} />
                <span className="truncate">Dia de início</span>
              </label>
              <input
                id="plan-picker-start-date"
                type="date"
                value={selectedStartDate}
                onChange={(e) => e.target.value && setSelectedStartDate(e.target.value)}
                className="rounded-xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-3 py-1.5 text-[13.5px] font-medium text-[#013446] dark:text-[#F0F4F6] outline-none shrink-0"
              />
            </div>

            <button
              onClick={handleConfirm}
              disabled={!selectedStartDate}
              className="w-full rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3] py-2.5 text-[14px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
            >
              {selectedPlan.id === activePlanId
                ? 'Salvar dia de início'
                : `Ativar ${selectedPlan.name}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
