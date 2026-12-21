import {BookOpen, CheckCircle2, ChevronLeft, ChevronRight} from 'lucide-react';
import {useMemo, useState} from 'react';
import {PlanDefinition, ReadingDay} from '../data/plans';
import {
  addDaysToDate,
  formatDisplayDate,
  formatLocalDate,
  getTodayLocalDate,
  parseLocalDate,
} from '../utils/storage';

interface CalendarViewProps {
  plan: PlanDefinition;
  schedule: ReadingDay[];
  startDate: string;
  completedSet: Set<number>;
  onOpenReadingDay: (day: number) => void;
}

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function CalendarView({
  plan,
  schedule,
  startDate,
  completedSet,
  onOpenReadingDay,
}: CalendarViewProps) {
  const todayStr = getTodayLocalDate();
  const todayDate = parseLocalDate(todayStr);

  const [viewYear, setViewYear] = useState(todayDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(todayDate.getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  // Map YYYY-MM-DD -> ReadingDay for fast calendar lookups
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
    const startWeekday = firstDay.getDay(); // 0 = Sunday
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const list: ({dateStr: string; dayNum: number} | null)[] = [];
    for (let i = 0; i < startWeekday; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = formatLocalDate(new Date(viewYear, viewMonth, d));
      list.push({dateStr, dayNum: d});
    }
    return list;
  }, [viewYear, viewMonth]);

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

  const selectedReading = dayByDateMap.get(selectedDateStr) || null;
  const selectedIsCompleted = selectedReading ? completedSet.has(selectedReading.day) : false;
  const selectedIsFuture = selectedDateStr > todayStr;

  return (
    <div className="max-w-md lg:max-w-5xl mx-auto px-5 lg:px-8 pt-safe pb-12 lg:pt-8">
      <header className="pt-3 lg:pt-0 pb-6">
        <h1 className="font-editorial text-[38px] lg:text-[46px] font-semibold leading-none text-[#013446]">
          Calendário
        </h1>
        <p className="mt-2 text-[15px] text-[#4D6D79]">
          {plan.name} · Toque em um dia para consultar a leitura.
        </p>
      </header>

      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start space-y-6 lg:space-y-0">
        {/* Monthly calendar grid */}
        <section className="lg:col-span-7 surface-card rounded-[28px] p-5 lg:p-6">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={goPrevMonth}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#013446] hover:bg-[#E7EFF2] transition-colors cursor-pointer"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-editorial text-[26px] font-semibold capitalize text-[#013446]">
              {monthLabel}
            </h2>
            <button
              onClick={goNextMonth}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#013446] hover:bg-[#E7EFF2] transition-colors cursor-pointer"
              aria-label="Próximo mês"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Weekday row */}
          <div className="grid grid-cols-7 gap-1 mb-2 text-center">
            {WEEKDAYS.map((w, i) => (
              <span
                key={`${w}-${i}`}
                className="text-xs font-semibold text-[#6C8994] py-1"
              >
                {w}
              </span>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }

              const reading = dayByDateMap.get(cell.dateStr);
              const isSelected = cell.dateStr === selectedDateStr;
              const isToday = cell.dateStr === todayStr;

              let statusClass = 'text-[#9AB0B8] hover:bg-[#EBF0F2]';
              let statusLabel = 'Sem leitura';

              if (reading) {
                if (completedSet.has(reading.day)) {
                  statusClass = 'bg-[#0D4B61] text-[#FFFFFF] font-semibold hover:bg-[#084156]';
                  statusLabel = 'Concluído';
                } else if (cell.dateStr <= todayStr) {
                  statusClass = 'bg-[#C5D9DE] text-[#1A3D45] font-semibold hover:bg-[#AEC9CF]';
                  statusLabel = 'Pendente';
                } else {
                  statusClass = 'bg-[#E6ECEF] text-[#4D6D79] hover:bg-[#D3DDE1]';
                  statusLabel = 'Futuro';
                }
              }

              return (
                <button
                  key={cell.dateStr}
                  onClick={() => setSelectedDateStr(cell.dateStr)}
                  className={`aspect-square rounded-2xl flex items-center justify-center text-[14px] tabular-nums transition-all cursor-pointer ${statusClass} ${
                    isSelected
                      ? 'ring-2 ring-offset-2 ring-offset-[#FFFFFF] ring-[#013446]'
                      : isToday
                        ? 'ring-1 ring-[#013446]/45'
                        : ''
                  }`}
                  aria-label={`${cell.dayNum} de ${monthLabel} — ${statusLabel}`}
                  aria-pressed={isSelected}
                >
                  {cell.dayNum}
                </button>
              );
            })}
          </div>

          {/* Minimal legend (color + label for accessibility) */}
          <div className="mt-6 pt-4 border-t border-[#DFE7EA] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#355E6D]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#0D4B61]" aria-hidden="true" />
              Concluído
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#C5D9DE]" aria-hidden="true" />
              Pendente
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#E6ECEF] border border-[#C2CFD4]" aria-hidden="true" />
              Futuro
            </span>
          </div>
        </section>

        {/* Selected day reading detail */}
        <section className="lg:col-span-5 surface-card-soft rounded-[28px] p-6 lg:p-7">
          <p className="text-[13px] font-medium text-[#5E7B86] capitalize">
            {formatDisplayDate(parseLocalDate(selectedDateStr))}
          </p>

          {selectedReading ? (
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 text-sm text-[#355E6D] tabular-nums">
                <span>Dia {selectedReading.day} de {plan.totalDays}</span>
                <span
                  className={`font-semibold ${
                    selectedIsCompleted
                      ? 'text-[#0D4B61]'
                      : selectedIsFuture
                        ? 'text-[#5E7B86]'
                        : 'text-[#4A727B]'
                  }`}
                >
                  {selectedIsCompleted
                    ? 'Concluído'
                    : selectedIsFuture
                      ? 'Programado'
                      : 'Pendente'}
                </span>
              </div>

              <h3 className="font-editorial text-[32px] font-semibold leading-[1.15] text-[#013446] mt-2">
                {selectedReading.reference}
              </h3>

              <button
                onClick={() => onOpenReadingDay(selectedReading.day)}
                className="mt-6 w-full hero-btn-olive text-[#FFFFFF] rounded-full min-h-[52px] px-5 flex items-center justify-center gap-2.5 text-[15px] font-semibold transition-all cursor-pointer"
              >
                {selectedIsCompleted ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>Ver leitura concluída</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="w-5 h-5 shrink-0" />
                    <span>Abrir leitura</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="mt-5 py-4">
              <p className="font-editorial text-2xl text-[#013446]">
                Sem leitura programada nesta data
              </p>
              <p className="text-sm text-[#5E7B86] mt-2 leading-relaxed">
                Esta data está fora do período do plano ativo. Selecione um dia destacado no calendário para ver as referências bíblicas.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
