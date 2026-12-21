import {ChevronDown, ChevronUp, RotateCcw, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {ReadingDay} from '../data/plans';
import {addDaysToDate} from '../utils/storage';
import {PWAInstallButton} from './PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  activePlanName: string;
  startDate: string;
  schedule: ReadingDay[];
  onChangeStartDate: (newDate: string) => void;
  onResetPlan: () => void;
  onGoToPlans: () => void;
}

interface MonthDistribution {
  key: string;
  label: string;
  totalDays: number;
  totalChapters: number;
  countsByChapters: Record<number, number>; // e.g. {3: 22, 4: 9}
}

export function SettingsModal({
  open,
  onClose,
  activePlanName,
  startDate,
  schedule,
  onChangeStartDate,
  onResetPlan,
  onGoToPlans,
}: SettingsModalProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [showDistribution, setShowDistribution] = useState(false);

  const distribution = useMemo(() => {
    const overall: Record<number, number> = {};
    const monthMap = new Map<string, MonthDistribution>();

    for (let i = 0; i < schedule.length; i++) {
      const chCount = schedule[i].chapters.length;
      overall[chCount] = (overall[chCount] || 0) + 1;

      const dt = addDaysToDate(startDate, i);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      let month = monthMap.get(key);
      if (!month) {
        const label = dt.toLocaleDateString('pt-BR', {
          month: 'long',
          year: 'numeric',
        });
        month = {
          key,
          label,
          totalDays: 0,
          totalChapters: 0,
          countsByChapters: {},
        };
        monthMap.set(key, month);
      }

      month.totalDays += 1;
      month.totalChapters += chCount;
      month.countsByChapters[chCount] = (month.countsByChapters[chCount] || 0) + 1;
    }

    const overallSorted = Object.entries(overall)
      .map(([ch, days]) => ({ch: Number(ch), days}))
      .sort((a, b) => a.ch - b.ch);

    return {
      overallSorted,
      months: Array.from(monthMap.values()),
    };
  }, [schedule, startDate]);

  if (!open) return null;

  const handleClose = () => {
    setConfirmingReset(false);
    setShowDistribution(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#012533]/40 dark:bg-black/60 backdrop-blur-[2px] p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Configurações"
    >
      <div
        className="w-full max-w-md max-h-[88svh] overflow-y-auto rounded-3xl bg-[#FFFFFF] dark:bg-[#102530] border border-[#D4DFE3] dark:border-[#1E3B4A] shadow-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-editorial text-[28px] leading-tight font-semibold text-[#013446] dark:text-[#F0F4F6]">
              Ajustes
            </h2>
            <p className="text-sm text-[#587681] dark:text-[#98B0BB] mt-0.5">
              Seus dados ficam salvos neste aparelho.
            </p>
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 -mr-1 -mt-1 rounded-full flex items-center justify-center text-[#0D4B61] dark:text-[#80A3AA] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
            aria-label="Fechar ajustes"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 space-y-5">
          {/* Active plan summary */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#DCE5E9] dark:border-[#1E3B4A]">
            <div>
              <p className="text-xs font-medium text-[#5E7B86] dark:text-[#98B0BB]">Plano atual</p>
              <p className="text-base font-semibold text-[#013446] dark:text-[#F0F4F6] mt-0.5">{activePlanName}</p>
            </div>
            <button
              onClick={() => {
                handleClose();
                onGoToPlans();
              }}
              className="px-4 py-2 rounded-full border border-[#C2D2D8] dark:border-[#2B4F61] text-sm font-medium text-[#013446] dark:text-[#80A3AA] hover:bg-[#EBF0F2] dark:hover:bg-[#193544] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Alterar plano
            </button>
          </div>

          {/* Start date picker */}
          <div className="pb-4 border-b border-[#DCE5E9] dark:border-[#1E3B4A]">
            <label
              htmlFor="settings-start-date"
              className="block text-sm font-medium text-[#013446] dark:text-[#F0F4F6] mb-2"
            >
              Data de início do plano
            </label>
            <input
              id="settings-start-date"
              type="date"
              value={startDate}
              onChange={(e) => {
                if (e.target.value) {
                  onChangeStartDate(e.target.value);
                }
              }}
              className="w-full rounded-2xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-4 py-3 text-[15px] text-[#013446] dark:text-[#F0F4F6] focus:border-[#0D4B61] outline-none"
            />
            <p className="text-xs text-[#5E7B86] dark:text-[#98B0BB] mt-2 leading-relaxed">
              O dia atual do plano é calculado automaticamente a partir desta data.
            </p>
          </div>

          {/* Yearly chapter distribution viewer */}
          <div className="pb-4 border-b border-[#DCE5E9] dark:border-[#1E3B4A]">
            <button
              onClick={() => setShowDistribution((prev) => !prev)}
              className="w-full flex items-center justify-between gap-3 py-1 text-left cursor-pointer"
              aria-expanded={showDistribution}
            >
              <div>
                <p className="text-sm font-medium text-[#013446] dark:text-[#F0F4F6]">
                  Divisão dos capítulos ao longo do ano
                </p>
                <p className="text-xs text-[#5E7B86] dark:text-[#98B0BB] mt-0.5">
                  Veja quantos dias têm 3, 4 ou mais capítulos em cada mês.
                </p>
              </div>
              {showDistribution ? (
                <ChevronUp className="w-5 h-5 text-[#013446] dark:text-[#80A3AA] shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#013446] dark:text-[#80A3AA] shrink-0" />
              )}
            </button>

            {showDistribution && (
              <div className="mt-4 space-y-4">
                {/* Overall summary */}
                <div className="rounded-2xl bg-[#F2F6F7] dark:bg-[#162E3A] border border-[#D9E2E6] dark:border-[#244455] p-4 space-y-2">
                  <p className="text-xs font-semibold text-[#4D6D79] dark:text-[#A2B7C1]">
                    Resumo geral ({schedule.length} dias)
                  </p>
                  <div className="space-y-1">
                    {distribution.overallSorted.map(({ch, days}) => (
                      <p
                        key={`overall-${ch}`}
                        className="text-sm text-[#013446] dark:text-[#F0F4F6] tabular-nums"
                      >
                        <strong>{days}</strong> {days === 1 ? 'dia' : 'dias'} com{' '}
                        {ch === 0
                          ? 'revisão/pausa'
                          : `${ch} ${ch === 1 ? 'capítulo' : 'capítulos'}`}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Month-by-month breakdown */}
                <div className="rounded-2xl border border-[#D9E2E6] dark:border-[#244455] bg-[#F6F8F9] dark:bg-[#142B37] overflow-hidden divide-y divide-[#DFE7EA] dark:divide-[#1E3B4A]">
                  {distribution.months.map((m) => {
                    const breakdown = Object.entries(m.countsByChapters)
                      .map(([ch, days]) => ({ch: Number(ch), days}))
                      .sort((a, b) => a.ch - b.ch)
                      .map(({ch, days}) =>
                        ch === 0
                          ? `${days}d pausa`
                          : `${days}d com ${ch} cap.`,
                      )
                      .join(' · ');

                    return (
                      <div key={m.key} className="px-4 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#013446] dark:text-[#F0F4F6] capitalize">
                            {m.label}
                          </span>
                          <span className="text-xs text-[#5E7B86] dark:text-[#98B0BB] tabular-nums">
                            {m.totalChapters} cap. · {m.totalDays} dias
                          </span>
                        </div>
                        <p className="text-xs text-[#476975] dark:text-[#A2B7C1] tabular-nums mt-1">
                          {breakdown}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* PWA Install */}
          <PWAInstallButton variant="subtle" />

          {/* Restart plan with confirmation */}
          <div className="pt-1">
            {!confirmingReset ? (
              <button
                onClick={() => setConfirmingReset(true)}
                className="w-full flex items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-medium text-[#AA3238] hover:bg-[#F6E3E4] transition-colors min-h-[44px] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reiniciar plano atual</span>
              </button>
            ) : (
              <div className="rounded-2xl border border-[#E5B9BB] bg-[#F9ECEC] p-4 space-y-3">
                <p className="text-sm text-[#7A2025] leading-relaxed">
                  Tem certeza? Todo o progresso marcado em <strong>{activePlanName}</strong> será apagado.
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setConfirmingReset(false)}
                    className="flex-1 rounded-full border border-[#C2D2D8] bg-[#FFFFFF] py-2.5 text-sm font-medium text-[#013446] hover:bg-[#EBF0F2] transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      onResetPlan();
                      setConfirmingReset(false);
                      onClose();
                    }}
                    className="flex-1 rounded-full bg-[#AA3238] py-2.5 text-sm font-medium text-white hover:bg-[#8D272C] transition-colors cursor-pointer"
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
