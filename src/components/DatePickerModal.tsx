import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {PlanDefinition, ReadingDay} from '../data/plans';
import {
  addDaysToDate,
  formatLocalDate,
  getTodayLocalDate,
  parseLocalDate,
} from '../utils/storage';

interface DatePickerModalProps {
  open: boolean;
  onClose: () => void;
  plan: PlanDefinition;
  schedule: ReadingDay[];
  startDate: string;
  completedSet: Set<number>;
  currentDay: number;
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function DatePickerModal({
  open,
  onClose,
  plan,
  schedule,
  startDate,
  completedSet,
  currentDay,
  selectedDay,
  onSelectDay,
}: DatePickerModalProps) {
  const todayStr = getTodayLocalDate();
  const initialDate = addDaysToDate(startDate, Math.max(0, selectedDay - 1));
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const dayByDateMap = useMemo(() => {
    const map = new Map<string, ReadingDay>();
    for (let i = 0; i < schedule.length; i++) {
      const dt = addDaysToDate(startDate, i);
      map.set(formatLocalDate(dt), schedule[i]);
    }
    return map;
  }, [schedule, startDate]);

  const monthLabel = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'});
  }, [viewYear, viewMonth]);

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const list: ({dateStr: string; dayNum: number} | null)[] = [];
    for (let i = 0; i < startWeekday; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = formatLocalDate(new Date(viewYear, viewMonth, d));
      list.push({dateStr, dayNum: d});
    }
    return list;
  }, [viewYear, viewMonth]);

  if (!open) return null;

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const todayDate = parseLocalDate(todayStr);
    setViewYear(todayDate.getFullYear());
    setViewMonth(todayDate.getMonth());
    onSelectDay(currentDay);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#012533]/50 dark:bg-black/65 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ir para data específica"
    >
      <div
        className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#0E212B] border border-[#D4DFE3] dark:border-[#1E3B4A] shadow-2xl overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle hint on mobile */}
        <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-[#C2D2D8] dark:bg-[#2B4B5B]" />
        </div>

        {/* Header */}
        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-[#DFE7EA] dark:border-[#1E3B4A]">
          <div>
            <h2 className="font-editorial text-[26px] font-semibold leading-none text-[#013446] dark:text-[#F0F4F6]">
              Ir para data específica
            </h2>
            <p className="text-[12.5px] text-[#56707A] dark:text-[#9AB1BC] mt-1">
              {plan.name} · Escolha uma data para abrir a leitura.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 -mr-1 rounded-full flex items-center justify-center text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer shrink-0"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Monthly grid */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={goPrevMonth}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="font-editorial text-[24px] font-semibold capitalize text-[#013446] dark:text-[#F0F4F6]">
              {monthLabel}
            </h3>
            <button
              onClick={goNextMonth}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
              aria-label="Próximo mês"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
            {WEEKDAYS.map((w, i) => (
              <span
                key={`${w}-${i}`}
                className="text-xs font-semibold text-[#6C8994] dark:text-[#8FA8B3] py-1"
              >
                {w}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} className="aspect-square" />;

              const reading = dayByDateMap.get(cell.dateStr);
              const isSelected = reading?.day === selectedDay;
              const isToday = cell.dateStr === todayStr;

              let statusClass =
                'text-[#9AB0B8] dark:text-[#4F6B77] opacity-55 cursor-default';
              if (reading) {
                if (completedSet.has(reading.day)) {
                  statusClass =
                    'bg-[#0D4B61] text-white font-semibold hover:bg-[#084156] cursor-pointer';
                } else if (cell.dateStr <= todayStr) {
                  statusClass =
                    'bg-[#C5D9DE] text-[#1A3D45] font-semibold hover:bg-[#AEC9CF] dark:bg-[#274B58] dark:text-[#E7F1F4] cursor-pointer';
                } else {
                  statusClass =
                    'bg-[#EBF0F2] text-[#355E6D] hover:bg-[#D9E2E6] dark:bg-[#162E3A] dark:text-[#A2B7C1] cursor-pointer';
                }
              }

              return (
                <button
                  key={cell.dateStr}
                  disabled={!reading}
                  onClick={() => {
                    if (reading) {
                      onSelectDay(reading.day);
                      onClose();
                    }
                  }}
                  className={`aspect-square rounded-xl flex items-center justify-center text-[13.5px] tabular-nums transition-all ${statusClass} ${
                    isSelected
                      ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#0E212B] ring-[#013446] dark:ring-[#80A3AA]'
                      : isToday
                        ? 'ring-1 ring-[#AA3238]'
                        : ''
                  }`}
                >
                  {cell.dayNum}
                </button>
              );
            })}
          </div>

          {/* Minimal legend + jump to today */}
          <div className="mt-5 pt-4 border-t border-[#DFE7EA] dark:border-[#1E3B4A] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-[11px] text-[#4D6D79] dark:text-[#9AB1BC]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0D4B61]" />
                Lido
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C5D9DE] dark:bg-[#274B58]" />
                Pendente
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EBF0F2] dark:bg-[#162E3A]" />
                Futuro
              </span>
            </div>

            <button
              onClick={handleGoToday}
              className="text-[12.5px] font-semibold text-[#013446] dark:text-[#80A3AA] hover:underline cursor-pointer"
            >
              Ir para hoje
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
