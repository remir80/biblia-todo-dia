import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CalendarDays,
  Check,
  Moon,
  Sun,
} from 'lucide-react';
import {useMemo} from 'react';
import {ChapterRef} from '../data/bible';
import {MemorizeVerse} from '../data/memorize';
import {PlanDefinition, ReadingDay} from '../data/plans';
import {DailyVerse} from '../data/verses';
import {addDaysToDate, formatShortDate} from '../utils/storage';
import {BrandLogo} from './BrandLogo';

interface HomeViewProps {
  plan: PlanDefinition;
  currentDay: number;
  viewingDay: number;
  startDate: string;
  displayedReading: ReadingDay;
  completionPercent: number;
  completedDaysCount: number;
  pendingDaysCount: number;
  overdueCount: number;
  readChaptersCount: number;
  totalChaptersCount: number;
  isDisplayedCompleted: boolean;
  isTodayCompleted: boolean;
  checkedChapterIds: string[];
  verse: DailyVerse;
  memorizeInfo: {
    verse: MemorizeVerse;
    startDay: number;
    endDay: number;
  };
  isDark: boolean;
  onToggleTheme: () => void;
  onChangePlan: () => void;
  onToggleChapter: (day: number, chapterId: string) => void;
  onToggleDayCompleted: (day: number) => void;
  onOpenDatePicker: () => void;
  onBackToToday: () => void;
}

export function HomeView({
  plan,
  currentDay,
  viewingDay,
  startDate,
  displayedReading,
  completionPercent,
  completedDaysCount,
  pendingDaysCount,
  overdueCount,
  readChaptersCount,
  totalChaptersCount,
  isDisplayedCompleted,
  isTodayCompleted,
  checkedChapterIds,
  verse,
  memorizeInfo,
  isDark,
  onToggleTheme,
  onChangePlan,
  onToggleChapter,
  onToggleDayCompleted,
  onOpenDatePicker,
  onBackToToday,
}: HomeViewProps) {
  const checkedSet = useMemo(() => new Set(checkedChapterIds), [checkedChapterIds]);
  const isViewingToday = viewingDay === currentDay;
  const displayedDate = addDaysToDate(startDate, Math.max(0, viewingDay - 1));

  const groupedBooks = useMemo(() => {
    const groups: {bookId: string; bookName: string; chapters: ChapterRef[]}[] = [];
    for (const ch of displayedReading.chapters) {
      const last = groups[groups.length - 1];
      if (last && last.bookId === ch.bookId) {
        last.chapters.push(ch);
      } else {
        groups.push({bookId: ch.bookId, bookName: ch.bookName, chapters: [ch]});
      }
    }
    return groups;
  }, [displayedReading.chapters]);

  const checkedCountDisplayed = isDisplayedCompleted
    ? displayedReading.chapters.length
    : displayedReading.chapters.filter((ch) => checkedSet.has(ch.id)).length;
  const allDisplayedChecked =
    displayedReading.chapters.length > 0 &&
    checkedCountDisplayed === displayedReading.chapters.length;
  const roundedPercent = Math.max(0, Math.min(100, Math.round(completionPercent)));

  return (
    <div className="h-full flex flex-col">
      {/* Mobile top bar: crisp white edge-to-edge header cleanly separated from content */}
      <header className="lg:hidden bg-white dark:bg-[#0C1E27] border-b border-[#D9E2E6] dark:border-[#1E3B4A] shadow-[0_2px_10px_-6px_rgba(1,52,70,0.08)] pt-safe shrink-0">
        <div className="max-w-md mx-auto px-4 py-2 flex items-center justify-between gap-3">
          <BrandLogo variant="hero" />

          <button
            onClick={onToggleTheme}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#F6F8F9] dark:bg-[#152D39] border border-[#D4DFE3] dark:border-[#244455] text-[#013446] dark:text-[#80A3AA] hover:bg-[#EBF0F2] dark:hover:bg-[#1C3B4B] transition-colors cursor-pointer shrink-0"
            aria-label={isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
            title={isDark ? 'Tema claro' : 'Tema escuro'}
          >
            {isDark ? (
              <Sun className="w-[17px] h-[17px]" strokeWidth={2} />
            ) : (
              <Moon className="w-[17px] h-[17px]" strokeWidth={2} />
            )}
          </button>
        </div>
      </header>

      {/* Main content area */}
      <div className="flex-1 w-full max-w-md lg:max-w-4xl mx-auto px-3.5 lg:px-8 pt-2 pb-2 lg:py-4 flex flex-col justify-between gap-1.5 lg:gap-3.5 overflow-hidden">
        {/* 1. Versículo que exalta a Bíblia */}
        <section
          className="px-3 sm:px-5 shrink-0 text-center"
          aria-label="Versículo sobre a Palavra de Deus"
        >
          <p className="font-editorial italic font-medium text-[17px] sm:text-[18px] lg:text-[21px] leading-[1.2] text-[#013446] dark:text-[#F0F4F6] text-balance max-w-[44ch] lg:max-w-[66ch] mx-auto">
            “{verse.text}”{' '}
            <span className="not-italic font-sans text-[12px] lg:text-[13px] font-semibold text-[#AA3238] dark:text-[#E87A7E] whitespace-nowrap">
              ({verse.reference})
            </span>
          </p>
        </section>

        {/* 2. Plano ativo */}
        <section
          className="rounded-2xl px-3.5 py-2 lg:px-5 lg:py-3 bg-[#013446] dark:bg-[#133847] text-white shadow-[0_6px_18px_-8px_rgba(1,52,70,0.42)] flex items-center justify-between gap-3 shrink-0"
          aria-label="Plano ativo"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/12 flex items-center justify-center text-[#A9CAD1] shrink-0">
              <Calendar className="w-4 h-4" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#A9CAD1] leading-none">
                Plano ativo
              </p>
              <p className="text-[16px] lg:text-[18px] font-semibold text-white leading-tight mt-0.5 truncate">
                {plan.name}{' '}
                <span className="font-normal text-[14px] lg:text-[15.5px] text-[#C6DCE0] tabular-nums">
                  · Dia {viewingDay} de {plan.totalDays}
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={onChangePlan}
            className="px-3.5 py-1.5 rounded-full bg-white text-[#013446] hover:bg-[#EAF1F3] text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mudar
          </button>
        </section>

        {/* 3. Leitura de hoje — "Ir para data" no topo direito e "Marcar todos" abaixo da última leitura */}
        <section
          className="surface-card rounded-2xl overflow-hidden shrink-0"
          aria-label="Leitura do dia"
        >
          <div className="px-3.5 py-1.5 lg:px-5 lg:py-2 bg-[#EBF2F4] dark:bg-[#152D39] border-b border-[#D5E2E6] dark:border-[#1E3B4A] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <BookOpen className="w-4 h-4 text-[#013446] dark:text-[#80A3AA] shrink-0" strokeWidth={2.2} />
              <h2 className="text-[14px] lg:text-[15px] font-bold text-[#013446] dark:text-[#F0F4F6] truncate">
                {isViewingToday
                  ? 'Leitura de hoje'
                  : formatShortDate(displayedDate)}
              </h2>
              {!displayedReading.isRestDay && (
                <span className="text-[12.5px] font-semibold text-[#4A727B] dark:text-[#93AEB9] tabular-nums shrink-0">
                  {isViewingToday ? '· ' : ''}
                  {checkedCountDisplayed}/{displayedReading.chapters.length}
                </span>
              )}
            </div>

            <button
              onClick={onOpenDatePicker}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#102530] border border-[#CBD8DD] dark:border-[#2B4F61] text-[12px] font-semibold text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarDays className="w-3.5 h-3.5 text-[#4A727B] dark:text-[#80A3AA]" strokeWidth={2} />
              <span>Ir para data</span>
            </button>
          </div>

          <div className="px-3.5 lg:px-5">
            {displayedReading.isRestDay ? (
              <div className="py-2 flex items-center justify-between gap-3">
                <p className="font-editorial text-[21px] text-[#013446] dark:text-[#F0F4F6]">
                  Dia de revisão e reflexão
                </p>
                <button
                  onClick={() => onToggleDayCompleted(viewingDay)}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#013446] dark:text-[#80A3AA] cursor-pointer shrink-0"
                  role="checkbox"
                  aria-checked={isDisplayedCompleted}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border ${
                      isDisplayedCompleted
                        ? 'bg-[#013446] border-[#013446] text-white dark:bg-[#80A3AA] dark:border-[#80A3AA] dark:text-[#091820]'
                        : 'border-[#9FB6BF] dark:border-[#3A5B6C]'
                    }`}
                  >
                    {isDisplayedCompleted && <Check className="w-3 h-3" strokeWidth={3} />}
                  </span>
                  Concluído
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#EDF2F4] dark:divide-[#1C3644]">
                {groupedBooks.map((group) => (
                  <div
                    key={group.bookId}
                    className="py-1.5 lg:py-2 flex items-center justify-between gap-2.5"
                  >
                    <span className="font-editorial text-[20px] min-[380px]:text-[22px] lg:text-[24px] font-semibold leading-none text-[#013446] dark:text-[#F0F4F6] truncate">
                      {group.bookName}
                    </span>

                    <div className="flex items-center flex-wrap justify-end gap-1.5 shrink-0">
                      {group.chapters.map((ch) => {
                        const checked = isDisplayedCompleted || checkedSet.has(ch.id);
                        return (
                          <button
                            key={ch.id}
                            onClick={() => onToggleChapter(viewingDay, ch.id)}
                            role="checkbox"
                            aria-checked={checked}
                            aria-label={`${group.bookName} capítulo ${ch.chapter}`}
                            className={`inline-flex items-center justify-center gap-1 min-w-[40px] min-[380px]:min-w-[44px] h-[32px] lg:h-[36px] px-1.5 min-[380px]:px-2 rounded-lg border text-[14px] font-semibold tabular-nums transition-all cursor-pointer ${
                              checked
                                ? 'bg-[#013446] border-[#013446] text-white dark:bg-[#80A3AA] dark:border-[#80A3AA] dark:text-[#091820]'
                                : 'bg-[#F6F9FA] border-[#C5D5DB] text-[#013446] hover:border-[#013446] dark:bg-[#17303D] dark:border-[#2C4E60] dark:text-[#F0F4F6]'
                            }`}
                          >
                            {checked ? (
                              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />
                            ) : (
                              <span
                                className="w-3 h-3 rounded-[3px] border border-[#80A3AA] dark:border-[#6A8E9E] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>{ch.chapter}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom row inside Leitura de hoje: optional "Voltar para hoje" + "Marcar todos" */}
            <div className="py-1.5 border-t border-[#EDF2F4] dark:border-[#1C3644] flex items-center justify-between gap-2">
              {!isViewingToday ? (
                <button
                  onClick={onBackToToday}
                  className="inline-flex items-center gap-1 min-w-0 text-left text-[12px] font-semibold text-[#4A727B] dark:text-[#80A3AA] hover:underline cursor-pointer leading-tight"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Voltar para a leitura de hoje</span>
                </button>
              ) : (
                <span />
              )}

              <button
                onClick={() => onToggleDayCompleted(viewingDay)}
                className={`px-3.5 py-1 rounded-full text-[12.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isDisplayedCompleted || allDisplayedChecked
                    ? 'bg-[#D6E5E9] dark:bg-[#1E3E4E] text-[#013446] dark:text-[#BCE0EC]'
                    : 'bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3]'
                }`}
              >
                {isDisplayedCompleted || allDisplayedChecked
                  ? 'Desmarcar todos'
                  : 'Marcar todos'}
              </button>
            </div>
          </div>
        </section>

        {/* 4. Versículo para memorizar */}
        <section
          className="rounded-2xl px-3.5 py-2 lg:px-5 lg:py-3 bg-[#EBF2F4] dark:bg-[#152D39] border border-[#D5E2E6] dark:border-[#1E3B4A] shrink-0"
          aria-label="Versículo para memorizar"
        >
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[12px] font-semibold text-[#013446] dark:text-[#F0F4F6] tabular-nums">
              Para memorizar · Dias {memorizeInfo.startDay}–{memorizeInfo.endDay}
            </span>
            <span className="text-[12px] font-semibold text-[#4A727B] dark:text-[#93AEB9] shrink-0">
              {memorizeInfo.verse.reference}
            </span>
          </div>
          <p className="font-editorial text-[18px] lg:text-[20px] leading-[1.2] text-[#013446] dark:text-[#F0F4F6] text-left line-clamp-2 lg:line-clamp-none">
            “{memorizeInfo.verse.text}”
          </p>
        </section>

        {/* 5. Estatísticas, Atrasados e outros números */}
        <section
          className="surface-card rounded-2xl px-3 py-2 lg:px-5 lg:py-3 space-y-1.5 shrink-0"
          aria-label="Estatísticas e resumo"
        >
          <div className="grid grid-cols-4 divide-x divide-[#DCE5E9] dark:divide-[#1E3B4A] text-center">
            <div className="px-1">
              <p className="text-[20px] lg:text-[23px] font-bold leading-none text-[#013446] dark:text-[#F0F4F6] tabular-nums">
                {roundedPercent}%
              </p>
              <p className="mt-1 text-[11.5px] font-medium text-[#5E7B86] dark:text-[#93AEB9]">
                Concluído
              </p>
            </div>

            <div className="px-1">
              <p className="text-[20px] lg:text-[23px] font-bold leading-none text-[#4A727B] dark:text-[#80A3AA] tabular-nums">
                {completedDaysCount}
              </p>
              <p className="mt-1 text-[11.5px] font-medium text-[#5E7B86] dark:text-[#93AEB9]">
                Lidos
              </p>
            </div>

            <button
              onClick={onOpenDatePicker}
              className="px-1 cursor-pointer group"
              title="Escolher data no calendário"
            >
              <p
                className={`text-[20px] lg:text-[23px] font-bold leading-none tabular-nums ${
                  overdueCount > 0
                    ? 'text-[#AA3238] dark:text-[#E86D72]'
                    : 'text-[#6C8994] dark:text-[#93AEB9]'
                }`}
              >
                {overdueCount}
              </p>
              <p className="mt-1 text-[11.5px] font-medium text-[#5E7B86] dark:text-[#93AEB9] group-hover:underline">
                Atrasados
              </p>
            </button>

            <div className="px-1">
              <p className="text-[20px] lg:text-[23px] font-bold leading-none text-[#013446] dark:text-[#CFE1E6] tabular-nums">
                {pendingDaysCount}
              </p>
              <p className="mt-1 text-[11.5px] font-medium text-[#5E7B86] dark:text-[#93AEB9]">
                Restam
              </p>
            </div>
          </div>

          <div
            className="h-1.5 w-full rounded-full bg-[#E3EBEE] dark:bg-[#1B3543] overflow-hidden"
            role="progressbar"
            aria-valuenow={roundedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${roundedPercent}%`,
                background: 'linear-gradient(90deg, #013446 0%, #80A3AA 100%)',
              }}
            />
          </div>

          <p className="text-center text-[12px] font-medium text-[#56707A] dark:text-[#9AB1BC] tabular-nums leading-none">
            {readChaptersCount} de {totalChaptersCount} capítulos lidos
            {overdueCount === 0 && isTodayCompleted ? ' · Em dia' : ''}
          </p>
        </section>
      </div>
    </div>
  );
}
