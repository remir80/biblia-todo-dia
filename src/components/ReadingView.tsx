import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {formatChapterLabel} from '../data/bible';
import {MemorizeVerse} from '../data/memorize';
import {PlanDefinition, ReadingDay} from '../data/plans';
import {addDaysToDate, formatDisplayDate} from '../utils/storage';

interface ReadingViewProps {
  plan: PlanDefinition;
  readingDay: ReadingDay;
  startDate: string;
  isCompleted: boolean;
  checkedChapterIds: string[];
  memorizeInfo: {
    verse: MemorizeVerse;
    startDay: number;
    endDay: number;
  };
  onToggleChapter: (day: number, chapterId: string) => void;
  onToggleDayCompleted: (day: number) => void;
  onNavigateDay: (day: number) => void;
  onBack: () => void;
  backLabel?: string;
}

export function ReadingView({
  plan,
  readingDay,
  startDate,
  isCompleted,
  checkedChapterIds,
  memorizeInfo,
  onToggleChapter,
  onToggleDayCompleted,
  onNavigateDay,
  onBack,
  backLabel = 'Voltar ao início',
}: ReadingViewProps) {
  const scheduledDate = addDaysToDate(startDate, readingDay.day - 1);
  const canGoPrev = readingDay.day > 1;
  const canGoNext = readingDay.day < plan.totalDays;
  const checkedSet = new Set(checkedChapterIds);
  const checkedCount = isCompleted
    ? readingDay.chapters.length
    : readingDay.chapters.filter((ch) => checkedSet.has(ch.id)).length;
  const allChaptersChecked =
    readingDay.chapters.length > 0 && checkedCount === readingDay.chapters.length;

  return (
    <div className="max-w-md lg:max-w-2xl mx-auto px-5 lg:px-8 pt-safe pb-12 lg:pt-8">
      {/* Top return control */}
      <div className="flex items-center justify-between pt-2 pb-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 -ml-2 px-3 py-2 rounded-full text-[15px] font-medium text-[#013446] hover:bg-[#E7EFF2] transition-colors min-h-[44px] cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          <span>{backLabel}</span>
        </button>

        {/* Subtle day stepper */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => canGoPrev && onNavigateDay(readingDay.day - 1)}
            disabled={!canGoPrev}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#013446] hover:bg-[#E7EFF2] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
            aria-label="Dia anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-medium text-[#587681] tabular-nums min-w-[44px] text-center">
            {readingDay.day}/{plan.totalDays}
          </span>
          <button
            onClick={() => canGoNext && onNavigateDay(readingDay.day + 1)}
            disabled={!canGoNext}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#013446] hover:bg-[#E7EFF2] disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
            aria-label="Próximo dia"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Header card with quick day check */}
      <section className="surface-card rounded-[28px] p-6 lg:p-8 text-center">
        <p className="text-[13.5px] font-medium text-[#5E7B86]">
          {plan.name} · Dia {readingDay.day} de {plan.totalDays}
        </p>
        <p className="text-[13px] text-[#728E99] mt-1 capitalize">
          {formatDisplayDate(scheduledDate)}
        </p>

        <div className="w-12 h-12 mx-auto mt-5 rounded-full bg-[#E7EFF1] flex items-center justify-center text-[#80A3AA]">
          <BookOpen className="w-6 h-6" strokeWidth={1.8} />
        </div>

        <h1 className="font-editorial text-[34px] lg:text-[42px] font-semibold leading-[1.12] text-[#013446] mt-4 text-balance">
          {readingDay.reference}
        </h1>

        {isCompleted && (
          <div className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#0D4B61]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Parabéns! Mais um dia concluído.</span>
          </div>
        )}
      </section>

      {/* Chapter list with "Marcar todos" */}
      <section className="mt-6">
        {readingDay.isRestDay ? (
          <div className="surface-card-soft rounded-[24px] p-6 text-center">
            <p className="font-editorial text-2xl text-[#013446]">
              Momento de pausa e revisão
            </p>
            <p className="text-[14.5px] text-[#4D6D79] mt-2 leading-relaxed max-w-sm mx-auto">
              Não há novos capítulos agendados para hoje. Aproveite para reler algum trecho marcante ou colocar leituras anteriores em dia.
            </p>
          </div>
        ) : (
          <div className="surface-card rounded-[26px] overflow-hidden divide-y divide-[#DFE7EA]">
            <div className="px-5 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="text-[13.5px] font-medium text-[#4D6D79]">
                  Capítulos deste dia
                </span>
                <span className="text-[13px] text-[#5E7B86] tabular-nums">
                  {checkedCount}/{readingDay.chapters.length}
                </span>
              </div>

              <button
                onClick={() => onToggleDayCompleted(readingDay.day)}
                className="text-[13px] font-semibold text-[#013446] hover:text-[#012533] underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {allChaptersChecked || isCompleted ? 'Desmarcar todos' : 'Marcar todos'}
              </button>
            </div>

            {readingDay.chapters.map((ch) => {
              const checked = isCompleted || checkedSet.has(ch.id);
              return (
                <button
                  key={ch.id}
                  onClick={() => onToggleChapter(readingDay.day, ch.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#EEF3F5]/65 transition-colors min-h-[60px] cursor-pointer text-left"
                  role="checkbox"
                  aria-checked={checked}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                        checked
                          ? 'bg-[#0D4B61] border-[#0D4B61] text-[#FFFFFF]'
                          : 'border-[#AFC2C9] bg-[#F6F8F9]'
                      }`}
                      aria-hidden="true"
                    >
                      {checked && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                    </span>
                    <span
                      className={`font-editorial text-[23px] leading-none transition-colors ${
                        checked ? 'text-[#65848F] line-through' : 'text-[#013446]'
                      }`}
                    >
                      {formatChapterLabel(ch)}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#6C8994] shrink-0">
                    {ch.testament === 'AT' ? 'Antigo T.' : 'Novo T.'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Mark as completed button */}
      <div className="mt-7 space-y-3">
        <button
          onClick={() => onToggleDayCompleted(readingDay.day)}
          className={`w-full rounded-full min-h-[58px] px-6 flex items-center justify-center gap-2.5 text-[16px] font-semibold tracking-[0.02em] transition-all cursor-pointer ${
            isCompleted
              ? 'border border-[#AFC2C9] bg-[#FFFFFF] text-[#013446] hover:bg-[#EBF0F2]'
              : 'hero-btn-olive text-[#FFFFFF]'
          }`}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={2} />
          <span>{isCompleted ? 'DESMARCAR LEITURA' : 'MARCAR COMO CONCLUÍDA'}</span>
        </button>

        <button
          onClick={onBack}
          className="w-full rounded-full min-h-[48px] px-6 text-[15px] font-medium text-[#355E6D] hover:text-[#013446] hover:bg-[#E7EFF2]/60 transition-colors cursor-pointer"
        >
          {backLabel}
        </button>
      </div>

      {/* Subtle memorization verse for the current 15-day period */}
      <section
        className="mt-8 surface-card-soft rounded-[24px] px-6 py-5 text-center"
        aria-label="Versículo para memorizar"
      >
        <p className="text-xs font-medium text-[#4A727B] tabular-nums mb-2">
          Para memorizar · Dias {memorizeInfo.startDay}–{memorizeInfo.endDay}
        </p>
        <p className="font-editorial italic text-[20px] leading-[1.32] text-[#013446] text-balance">
          “{memorizeInfo.verse.text}”
        </p>
        <p className="mt-2.5 text-[13px] font-semibold text-[#4A727B]">
          {memorizeInfo.verse.reference}
        </p>
      </section>
    </div>
  );
}
