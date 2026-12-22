import {User} from 'firebase/auth';
import {
  BarChart3,
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {BIBLE_BOOKS, BibleBook} from '../data/bible';
import {
  CustomPlanConfig,
  PlanDefinition,
  PlanId,
  ReadingDay,
  buildCustomSchedule,
} from '../data/plans';
import {
  READING_REMINDER_OPTIONS,
  downloadDailyAlarmIcs,
} from '../utils/readingReminder';
import {addDaysToDate} from '../utils/storage';
import {CloudAccountCard} from './CloudAccountCard';
import {CrossIcon, MenorahCrossIcon} from './PlanIcons';
import {PWAInstallButton} from './PWAInstallButton';

interface PlansViewProps {
  plans: PlanDefinition[];
  activePlanId: PlanId;
  activeStartDate: string;
  customConfig: CustomPlanConfig;
  schedule: ReadingDay[];
  completedSet: Set<number>;
  checkedChapters: Record<number, string[]>;
  user: User | null;
  authReady: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSelectPlan: (planId: PlanId) => void;
  onSaveCustomPlan: (config: CustomPlanConfig) => void;
  onChangeStartDate: (dateStr: string) => void;
  readingTime: string;
  onChangeReadingTime: (timeStr: string) => void;
  reminderEnabled: boolean;
  onToggleReminder: () => void;
  reminderMinutesBefore: number;
  onChangeReminderMinutes: (minutes: number) => void;
  onResetPlan: () => void;
  onToggleDayCompleted: (day: number) => void;
  onToggleBookRead: (bookId: string, markRead: boolean) => void;
  onMarkAllDays: (markRead: boolean) => void;
  onOpenReadingDay: (day: number) => void;
}

interface BookScheduleSummary {
  book: BibleBook;
  chapterIds: string[];
  days: ReadingDay[];
  readChapterCount: number;
  isFullyRead: boolean;
}

interface MonthDistribution {
  key: string;
  label: string;
  totalDays: number;
  totalChapters: number;
  countsByChapters: Record<number, number>;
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

export function PlansView({
  plans,
  activePlanId,
  activeStartDate,
  customConfig,
  schedule,
  completedSet,
  checkedChapters,
  user,
  authReady,
  syncStatus,
  authError,
  onSignIn,
  onSignOut,
  onSelectPlan,
  onSaveCustomPlan,
  onChangeStartDate,
  readingTime,
  onChangeReadingTime,
  reminderEnabled,
  onToggleReminder,
  reminderMinutesBefore,
  onChangeReminderMinutes,
  onResetPlan,
  onToggleDayCompleted,
  onToggleBookRead,
  onMarkAllDays,
  onOpenReadingDay,
}: PlansViewProps) {
  const [sectionTab, setSectionTab] = useState<'planos' | 'livros'>('planos');
  const [draft, setDraft] = useState<CustomPlanConfig>(customConfig);
  const [expandedPlanId, setExpandedPlanId] = useState<PlanId | null>(null);
  const [showBuilder, setShowBuilder] = useState(activePlanId === 'personalizado');
  const [expandedBookId, setExpandedBookId] = useState<string | null>(null);
  const [showDistribution, setShowDistribution] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const activePlan = plans.find((p) => p.id === activePlanId) || plans[0];

  // Yearly / monthly chapter distribution summary (merged from Ajustes)
  const distribution = useMemo(() => {
    const overall: Record<number, number> = {};
    const monthMap = new Map<string, MonthDistribution>();

    for (let i = 0; i < schedule.length; i++) {
      const chCount = schedule[i].chapters.length;
      overall[chCount] = (overall[chCount] || 0) + 1;

      const dt = addDaysToDate(activeStartDate, i);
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
  }, [schedule, activeStartDate]);

  // Build book-by-book + day-by-day checklist from the active plan schedule
  const bookSummaries = useMemo<BookScheduleSummary[]>(() => {
    const map = new Map<
      string,
      {chapterIds: Set<string>; daysMap: Map<number, ReadingDay>}
    >();

    for (const day of schedule) {
      for (const ch of day.chapters) {
        let entry = map.get(ch.bookId);
        if (!entry) {
          entry = {chapterIds: new Set(), daysMap: new Map()};
          map.set(ch.bookId, entry);
        }
        entry.chapterIds.add(ch.id);
        entry.daysMap.set(day.day, day);
      }
    }

    const result: BookScheduleSummary[] = [];
    for (const book of BIBLE_BOOKS) {
      const entry = map.get(book.id);
      if (!entry) continue;

      const chapterIds = Array.from(entry.chapterIds);
      const days = Array.from(entry.daysMap.values()).sort((a, b) => a.day - b.day);

      let readChapterCount = 0;
      for (const day of days) {
        const isDayDone = completedSet.has(day.day);
        const checkedList = isDayDone
          ? day.chapters.map((c) => c.id)
          : checkedChapters[day.day] || [];
        const checkedSet = new Set(checkedList);
        for (const ch of day.chapters) {
          if (ch.bookId === book.id && checkedSet.has(ch.id)) {
            readChapterCount++;
          }
        }
      }

      result.push({
        book,
        chapterIds,
        days,
        readChapterCount,
        isFullyRead: chapterIds.length > 0 && readChapterCount === chapterIds.length,
      });
    }

    return result;
  }, [schedule, completedSet, checkedChapters]);

  const allDaysRead = schedule.length > 0 && completedSet.size === schedule.length;

  const selectedCount = draft.bookIds.length;
  const totalSelectedChapters = useMemo(() => {
    const set = new Set(draft.bookIds);
    return BIBLE_BOOKS.filter((b) => set.has(b.id)).reduce((sum, b) => sum + b.chapters, 0);
  }, [draft.bookIds]);

  const previewSchedule = useMemo(() => {
    if (draft.bookIds.length === 0) return [];
    return buildCustomSchedule(draft);
  }, [draft]);

  const toggleBookSelection = (bookId: string) => {
    setDraft((prev) => {
      const exists = prev.bookIds.includes(bookId);
      const nextIds = exists
        ? prev.bookIds.filter((id) => id !== bookId)
        : [...prev.bookIds, bookId];
      return {...prev, bookIds: nextIds};
    });
  };

  const applyPreset = (preset: 'all' | 'ot' | 'nt' | 'gospels' | 'wisdom' | 'clear') => {
    let bookIds: string[] = [];
    if (preset === 'all') bookIds = BIBLE_BOOKS.map((b) => b.id);
    if (preset === 'ot') bookIds = BIBLE_BOOKS.filter((b) => b.testament === 'AT').map((b) => b.id);
    if (preset === 'nt') bookIds = BIBLE_BOOKS.filter((b) => b.testament === 'NT').map((b) => b.id);
    if (preset === 'gospels') bookIds = ['mt', 'mc', 'lc', 'jo'];
    if (preset === 'wisdom') bookIds = ['sl', 'pv'];
    setDraft((prev) => ({...prev, bookIds}));
  };

  const otBooks = BIBLE_BOOKS.filter((b) => b.testament === 'AT');
  const ntBooks = BIBLE_BOOKS.filter((b) => b.testament === 'NT');

  return (
    <div className="max-w-md lg:max-w-5xl mx-auto px-4 lg:px-8 pt-safe pb-8 lg:pt-8 space-y-4">
      {/* Header */}
      <header className="pt-3 lg:pt-0 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[32px] lg:text-[42px] font-semibold leading-none text-[#013446] dark:text-[#F0F4F6]">
            Planos
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#4D6D79] dark:text-[#9AB1BC] tabular-nums">
            <strong className="font-semibold text-[#013446] dark:text-[#E4EEF2]">{activePlan.name}</strong>
            {' · '}
            {completedSet.size} de {schedule.length} dias concluídos
          </p>
        </div>

        <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-full bg-[#E7EFF2] dark:bg-[#152D39] w-full sm:w-auto shrink-0">
          <button
            onClick={() => setSectionTab('planos')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              sectionTab === 'planos'
                ? 'bg-white dark:bg-[#102530] text-[#013446] dark:text-[#F0F4F6] shadow-xs'
                : 'text-[#4D6D79] dark:text-[#9AB1BC] hover:text-[#013446]'
            }`}
          >
            Olhar o plano
          </button>
          <button
            onClick={() => setSectionTab('livros')}
            className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              sectionTab === 'livros'
                ? 'bg-white dark:bg-[#102530] text-[#013446] dark:text-[#F0F4F6] shadow-xs'
                : 'text-[#4D6D79] dark:text-[#9AB1BC] hover:text-[#013446]'
            }`}
          >
            Livros e dias
          </button>
        </div>
      </header>

      {/* 1. Olhar o plano — lista compacta mostrando todos os planos de uma vez */}
      {sectionTab === 'planos' ? (
        <section className="space-y-3">
          <div className="surface-card rounded-2xl overflow-hidden divide-y divide-[#E4ECEF] dark:divide-[#1E3B4A]">
            {plans.map((plan) => {
              const isActive = activePlanId === plan.id;
              const isExpanded = expandedPlanId === plan.id;
              const visual = PLAN_VISUALS[plan.id];
              const Icon = visual.Icon;

              return (
                <div
                  key={plan.id}
                  className={
                    isActive
                      ? 'bg-[#F7FAFB] dark:bg-[#132B37]'
                      : 'bg-transparent'
                  }
                >
                  <button
                    onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                    aria-expanded={isExpanded}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#EEF4F6]/60 dark:hover:bg-[#173342]/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${visual.badgeClass}`}
                      >
                        <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-[15px] font-bold leading-tight text-[#013446] dark:text-[#F0F4F6] truncate">
                            {plan.name}
                          </h2>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D4B61] dark:text-[#80A3AA] bg-[#E1ECEF] dark:bg-[#1C3C4C] px-2 py-0.5 rounded-full shrink-0">
                              <Check className="w-3 h-3" strokeWidth={2.8} />
                              Ativo
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5 tabular-nums truncate">
                          {visual.subtitle} · {plan.totalDays} dias · {plan.totalChapters} cap.
                        </p>
                      </div>
                    </div>

                    {isExpanded ? (
                      <ChevronUp className="w-4.5 h-4.5 text-[#013446] dark:text-[#80A3AA] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4.5 h-4.5 text-[#6C8994] dark:text-[#80A3AA] shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-3.5 pt-2.5 bg-[#EFF4F6]/80 dark:bg-[#0F242F] border-t border-[#E1E9EC] dark:border-[#1E3B4A] space-y-3">
                      <p className="text-[13.5px] leading-relaxed text-[#244B59] dark:text-[#B3C8D1]">
                        {plan.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <span className="text-[12px] font-medium text-[#5E7B86] dark:text-[#93AEB9] tabular-nums">
                          {plan.totalDays} dias · {plan.totalChapters} capítulos
                        </span>

                        <div className="flex items-center gap-2 ml-auto">
                          {plan.id === 'personalizado' ? (
                            <>
                              <button
                                onClick={() => setShowBuilder((prev) => !prev)}
                                className="rounded-full border border-[#B8C9D0] dark:border-[#2B4F61] bg-white dark:bg-[#162E3A] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] transition-colors cursor-pointer"
                              >
                                {showBuilder ? 'Ocultar' : 'Personalizar'}
                              </button>
                              {!isActive && (
                                <button
                                  onClick={() => onSelectPlan('personalizado')}
                                  className="rounded-full bg-[#013446] dark:bg-[#80A3AA] px-4 py-1.5 text-[12.5px] font-semibold text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3] transition-colors cursor-pointer"
                                >
                                  Ativar plano
                                </button>
                              )}
                            </>
                          ) : isActive ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE9EC] dark:bg-[#1B3B4B] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#013446] dark:text-[#BCE0EC]">
                              <Check className="w-3.5 h-3.5" strokeWidth={2.8} />
                              Plano ativo
                            </span>
                          ) : (
                            <button
                              onClick={() => onSelectPlan(plan.id)}
                              className="rounded-full bg-[#013446] dark:bg-[#80A3AA] px-4 py-1.5 text-[12.5px] font-semibold text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3] transition-colors cursor-pointer"
                            >
                              Ativar plano
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {showBuilder && (
            <section className="surface-card rounded-[26px] p-5 lg:p-7 space-y-5">
              <div>
                <h3 className="font-editorial text-[28px] font-semibold leading-tight text-[#013446] dark:text-[#F0F4F6]">
                  Configurar Plano Personalizado
                </h3>
                <p className="text-[14px] text-[#4D6D79] dark:text-[#9AB1BC] mt-1">
                  Selecione os livros desejados e escolha como distribuir os capítulos.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="block text-sm font-medium text-[#013446] dark:text-[#F0F4F6]">
                    Forma de distribuição
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#E7EFF2] dark:bg-[#152D39]">
                    <button
                      onClick={() => setDraft((prev) => ({...prev, mode: 'chaptersPerDay'}))}
                      className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        draft.mode === 'chaptersPerDay'
                          ? 'bg-white dark:bg-[#102530] text-[#013446] dark:text-[#F0F4F6] shadow-sm'
                          : 'text-[#4D6D79] dark:text-[#9AB1BC]'
                      }`}
                    >
                      Capítulos por dia
                    </button>
                    <button
                      onClick={() => setDraft((prev) => ({...prev, mode: 'duration'}))}
                      className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                        draft.mode === 'duration'
                          ? 'bg-white dark:bg-[#102530] text-[#013446] dark:text-[#F0F4F6] shadow-sm'
                          : 'text-[#4D6D79] dark:text-[#9AB1BC]'
                      }`}
                    >
                      Duração (dias)
                    </button>
                  </div>
                </div>

                {draft.mode === 'chaptersPerDay' ? (
                  <div className="space-y-2">
                    <label
                      htmlFor="custom-chapters-per-day"
                      className="block text-sm font-medium text-[#013446] dark:text-[#F0F4F6]"
                    >
                      Capítulos por dia
                    </label>
                    <input
                      id="custom-chapters-per-day"
                      type="number"
                      min={1}
                      max={20}
                      value={draft.chaptersPerDay}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(20, Number(e.target.value) || 1));
                        setDraft((prev) => ({...prev, chaptersPerDay: val}));
                      }}
                      className="w-full rounded-2xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-4 py-2.5 text-[15px] text-[#013446] dark:text-[#F0F4F6] tabular-nums outline-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label
                      htmlFor="custom-duration-days"
                      className="block text-sm font-medium text-[#013446] dark:text-[#F0F4F6]"
                    >
                      Duração total (em dias)
                    </label>
                    <input
                      id="custom-duration-days"
                      type="number"
                      min={1}
                      max={1095}
                      value={draft.durationDays}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(1095, Number(e.target.value) || 1));
                        setDraft((prev) => ({...prev, durationDays: val}));
                      }}
                      className="w-full rounded-2xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-4 py-2.5 text-[15px] text-[#013446] dark:text-[#F0F4F6] tabular-nums outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  {id: 'all', label: 'Toda a Bíblia'},
                  {id: 'ot', label: 'Antigo Testamento'},
                  {id: 'nt', label: 'Novo Testamento'},
                  {id: 'gospels', label: 'Evangelhos'},
                  {id: 'wisdom', label: 'Salmos e Provérbios'},
                  {id: 'clear', label: 'Limpar seleção'},
                ].map((p) => (
                  <button
                    key={p.id}
                    onClick={() => applyPreset(p.id as 'all' | 'ot' | 'nt' | 'gospels' | 'wisdom' | 'clear')}
                    className="px-3.5 py-1.5 rounded-full border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] text-xs font-medium text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#013446] dark:text-[#F0F4F6] mb-2">
                    Antigo Testamento
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {otBooks.map((book) => {
                      const selected = draft.bookIds.includes(book.id);
                      return (
                        <button
                          key={book.id}
                          onClick={() => toggleBookSelection(book.id)}
                          className={`px-3 py-1.5 rounded-xl text-[12.5px] font-medium transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#013446] text-white'
                              : 'bg-[#F6F8F9] dark:bg-[#162E3A] border border-[#CFDCE0] dark:border-[#2B4F61] text-[#2A5463] dark:text-[#A2B7C1]'
                          }`}
                        >
                          {book.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-[#013446] dark:text-[#F0F4F6] mb-2">
                    Novo Testamento
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {ntBooks.map((book) => {
                      const selected = draft.bookIds.includes(book.id);
                      return (
                        <button
                          key={book.id}
                          onClick={() => toggleBookSelection(book.id)}
                          className={`px-3 py-1.5 rounded-xl text-[12.5px] font-medium transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#013446] text-white'
                              : 'bg-[#F6F8F9] dark:bg-[#162E3A] border border-[#CFDCE0] dark:border-[#2B4F61] text-[#2A5463] dark:text-[#A2B7C1]'
                          }`}
                        >
                          {book.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#D4DFE3] dark:border-[#1E3B4A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-[#355E6D] dark:text-[#A2B7C1] tabular-nums">
                  {selectedCount === 0 ? (
                    'Selecione pelo menos um livro para criar o plano.'
                  ) : (
                    <>
                      <strong className="text-[#013446] dark:text-[#F0F4F6]">{selectedCount}</strong>{' '}
                      {selectedCount === 1 ? 'livro' : 'livros'} ·{' '}
                      <strong className="text-[#013446] dark:text-[#F0F4F6]">{totalSelectedChapters}</strong> capítulos ·{' '}
                      <strong className="text-[#013446] dark:text-[#F0F4F6]">{previewSchedule.length}</strong> dias
                    </>
                  )}
                </p>

                <button
                  onClick={() => {
                    if (draft.bookIds.length === 0) return;
                    onSaveCustomPlan(draft);
                    setShowBuilder(false);
                  }}
                  disabled={draft.bookIds.length === 0}
                  className="rounded-full hero-btn-olive px-7 py-3 text-sm font-semibold text-white disabled:opacity-40 transition-all min-h-[46px] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Ativar Plano Personalizado
                </button>
              </div>
            </section>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="surface-card rounded-[24px] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-semibold text-[#013446] dark:text-[#F0F4F6]">
                Marcar leitura por livro ou por dia
              </p>
              <p className="text-[13px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5 tabular-nums">
                {completedSet.size} de {schedule.length} dias concluídos em {activePlan.name}.
              </p>
            </div>
            <button
              onClick={() => onMarkAllDays(!allDaysRead)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer ${
                allDaysRead
                  ? 'border border-[#B8C9D0] bg-[#F6F8F9] text-[#013446]'
                  : 'hero-btn-olive text-white'
              }`}
            >
              {allDaysRead ? 'Desmarcar todos' : 'Marcar todos'}
            </button>
          </div>

          <div className="surface-card rounded-[24px] overflow-hidden divide-y divide-[#DFE7EA] dark:divide-[#1E3B4A]">
            {bookSummaries.map(({book, chapterIds, days, readChapterCount, isFullyRead}) => {
              const isExpanded = expandedBookId === book.id;
              return (
                <div key={book.id}>
                  <div className="px-4 lg:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#EEF3F5]/50 dark:hover:bg-[#162E3A]/60 transition-colors">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <button
                        onClick={() => onToggleBookRead(book.id, !isFullyRead)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                          isFullyRead
                            ? 'bg-[#0D4B61] border-[#0D4B61] text-white'
                            : readChapterCount > 0
                              ? 'bg-[#C5D9DE]/70 border-[#80A3AA] text-[#013446]'
                              : 'border-[#AFC2C9] bg-[#F6F8F9] dark:bg-[#162E3A]'
                        }`}
                        role="checkbox"
                        aria-checked={isFullyRead}
                        aria-label={`Marcar ${book.name} como lido`}
                      >
                        {isFullyRead && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                      </button>

                      <button
                        onClick={() => setExpandedBookId(isExpanded ? null : book.id)}
                        className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 py-1 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p
                            className={`font-editorial text-[22px] leading-tight truncate ${
                              isFullyRead
                                ? 'text-[#65848F] line-through'
                                : 'text-[#013446] dark:text-[#F0F4F6]'
                            }`}
                          >
                            {book.name}
                          </p>
                          <p className="text-[12.5px] text-[#5E7B86] dark:text-[#93AEB9] tabular-nums mt-0.5">
                            {readChapterCount} de {chapterIds.length} capítulos · {days.length}{' '}
                            {days.length === 1 ? 'dia' : 'dias'}
                          </p>
                        </div>

                        {isExpanded ? (
                          <ChevronDown className="w-5 h-5 text-[#013446] dark:text-[#80A3AA] shrink-0" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-[#5E7B86] shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="bg-[#F2F6F7]/80 dark:bg-[#122732] border-t border-[#DFE7EA] dark:border-[#1E3B4A] px-4 lg:px-6 py-3 space-y-1.5">
                      <div className="flex items-center justify-between pb-2">
                        <span className="text-xs font-medium text-[#5E7B86] dark:text-[#93AEB9]">
                          Dias com leitura de {book.name}
                        </span>
                        <button
                          onClick={() => onToggleBookRead(book.id, !isFullyRead)}
                          className="text-xs font-semibold text-[#013446] dark:text-[#80A3AA] underline underline-offset-2 cursor-pointer"
                        >
                          {isFullyRead ? 'Desmarcar todos' : 'Marcar todos'}
                        </button>
                      </div>

                      {days.map((day) => {
                        const dayDone = completedSet.has(day.day);
                        return (
                          <div
                            key={`${book.id}-day-${day.day}`}
                            className="flex items-center justify-between gap-3 py-2 px-3 rounded-2xl hover:bg-[#E9F0F2]/70 dark:hover:bg-[#17303D] transition-colors"
                          >
                            <button
                              onClick={() => onToggleDayCompleted(day.day)}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer min-h-[40px]"
                              role="checkbox"
                              aria-checked={dayDone}
                            >
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                                  dayDone
                                    ? 'bg-[#0D4B61] border-[#0D4B61] text-white'
                                    : 'border-[#AFC2C9] bg-white dark:bg-[#102530]'
                                }`}
                                aria-hidden="true"
                              >
                                {dayDone && <Check className="w-3 h-3" strokeWidth={2.8} />}
                              </span>
                              <span className="text-xs font-semibold text-[#5E7B86] tabular-nums shrink-0">
                                Dia {day.day}
                              </span>
                              <span
                                className={`text-[14px] truncate ${
                                  dayDone
                                    ? 'text-[#65848F] line-through'
                                    : 'text-[#013446] dark:text-[#F0F4F6]'
                                }`}
                              >
                                {day.reference}
                              </span>
                            </button>

                            <button
                              onClick={() => onOpenReadingDay(day.day)}
                              className="text-xs font-medium text-[#013446] dark:text-[#80A3AA] hover:underline shrink-0 px-2 py-1 cursor-pointer"
                            >
                              Abrir
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. Configurar início */}
      <section className="surface-card rounded-2xl px-4 py-3.5 lg:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#E7EFF2] dark:bg-[#162E3A] flex items-center justify-center text-[#013446] dark:text-[#80A3AA] shrink-0">
            <Calendar className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </div>
          <div className="min-w-0">
            <p className="text-[14.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] leading-tight">
              Configurar início
            </p>
            <p className="text-[12px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5">
              Define o dia atual do plano {activePlan.name}.
            </p>
          </div>
        </div>
        <input
          type="date"
          value={activeStartDate}
          onChange={(e) => e.target.value && onChangeStartDate(e.target.value)}
          aria-label="Configurar início do plano"
          className="rounded-xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-3.5 py-2 text-[14px] font-medium text-[#013446] dark:text-[#F0F4F6] outline-none shrink-0"
        />
      </section>

      {/* Horário da leitura */}
      <section className="surface-card rounded-2xl px-4 py-3.5 lg:px-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E7EFF2] dark:bg-[#162E3A] flex items-center justify-center text-[#013446] dark:text-[#80A3AA] shrink-0">
              <Clock className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <p className="text-[14.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] leading-tight">
                Horário da leitura
              </p>
              <p className="text-[12px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5">
                Todo dia
              </p>
            </div>
          </div>
          <input
            type="time"
            value={readingTime}
            onChange={(e) => onChangeReadingTime(e.target.value)}
            aria-label="Horário da leitura todo dia"
            className="rounded-xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-3.5 py-2 text-[14px] font-medium text-[#013446] dark:text-[#F0F4F6] outline-none tabular-nums shrink-0"
          />
        </div>

        <div className="pt-3 border-t border-[#EDF2F4] dark:border-[#1C3644] space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="reading-reminder-before"
              className="text-[13px] font-medium text-[#013446] dark:text-[#F0F4F6]"
            >
              Avisar antes
            </label>
            <select
              id="reading-reminder-before"
              value={reminderMinutesBefore}
              onChange={(e) => onChangeReminderMinutes(Number(e.target.value))}
              className="rounded-xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-3 py-1.5 text-[13px] font-medium text-[#013446] dark:text-[#F0F4F6] outline-none cursor-pointer"
            >
              {READING_REMINDER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleReminder}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                reminderEnabled
                  ? 'bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820]'
                  : 'border border-[#CBD8DD] dark:border-[#2B4F61] text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544]'
              }`}
              aria-pressed={reminderEnabled}
            >
              {reminderEnabled ? (
                <Bell className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
              ) : (
                <BellOff className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              )}
              <span>{reminderEnabled ? 'Aviso no app ativo' : 'Ativar aviso no app'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadDailyAlarmIcs(
                  readingTime,
                  reminderMinutesBefore,
                  activePlan.name,
                )
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#CBD8DD] dark:border-[#2B4F61] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              <span>Adicionar alarme no calendário</span>
            </button>
          </div>

          <p className="text-[11.5px] text-[#5E7B86] dark:text-[#93AEB9] leading-snug">
            Para tocar no celular mesmo com o app fechado, adicione o alarme diário no calendário.
          </p>
        </div>
      </section>

      {/* 3. Divisão de capítulos ao longo do ano */}
      <section className="surface-card rounded-2xl px-4 py-3.5 lg:px-5">
        <button
          onClick={() => setShowDistribution((prev) => !prev)}
          className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
          aria-expanded={showDistribution}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#E7EFF2] dark:bg-[#162E3A] flex items-center justify-center text-[#013446] dark:text-[#80A3AA] shrink-0">
              <BarChart3 className="w-[18px] h-[18px]" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <p className="text-[14.5px] font-semibold text-[#013446] dark:text-[#F0F4F6] leading-tight">
                Divisão de capítulos ao longo do ano
              </p>
              <p className="text-[12px] text-[#5E7B86] dark:text-[#93AEB9] mt-0.5">
                Quantos dias têm 2, 3 ou 4 capítulos em cada mês.
              </p>
            </div>
          </div>
          {showDistribution ? (
            <ChevronUp className="w-4.5 h-4.5 text-[#013446] dark:text-[#80A3AA] shrink-0" />
          ) : (
            <ChevronDown className="w-4.5 h-4.5 text-[#6C8994] dark:text-[#80A3AA] shrink-0" />
          )}
        </button>

        {showDistribution && (
          <div className="mt-3.5 space-y-3.5">
            <div className="rounded-2xl bg-[#F2F6F7] dark:bg-[#162E3A] border border-[#D9E2E6] dark:border-[#244455] p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#4D6D79] dark:text-[#A2B7C1]">
                Resumo geral ({schedule.length} dias)
              </p>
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

            <div className="rounded-2xl border border-[#D9E2E6] dark:border-[#244455] bg-[#F6F8F9] dark:bg-[#142B37] overflow-hidden divide-y divide-[#DFE7EA] dark:divide-[#1E3B4A]">
              {distribution.months.map((m) => {
                const breakdown = Object.entries(m.countsByChapters)
                  .map(([ch, days]) => ({ch: Number(ch), days}))
                  .sort((a, b) => a.ch - b.ch)
                  .map(({ch, days}) =>
                    ch === 0 ? `${days}d pausa` : `${days}d com ${ch} cap.`,
                  )
                  .join(' · ');

                return (
                  <div key={m.key} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#013446] dark:text-[#F0F4F6] capitalize">
                        {m.label}
                      </span>
                      <span className="text-xs text-[#5E7B86] dark:text-[#93AEB9] tabular-nums">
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
      </section>

      {/* 4. Reiniciar progresso de "Plano" */}
      <section className="pt-2 flex flex-col items-center gap-3">
        {!confirmingReset ? (
          <button
            onClick={() => setConfirmingReset(true)}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-[#AA3238] dark:text-[#E87A7E] hover:bg-[#F6E3E4] dark:hover:bg-[#3A2226] transition-colors min-h-[44px] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reiniciar progresso de “{activePlan.name}”</span>
          </button>
        ) : (
          <div className="w-full max-w-md rounded-2xl border border-[#E5B9BB] bg-[#F9ECEC] dark:bg-[#2E1A1E] dark:border-[#633238] p-5 text-center space-y-3.5">
            <p className="text-sm text-[#7A2025] dark:text-[#F3C5C7] leading-relaxed">
              Deseja mesmo reiniciar o plano <strong>{activePlan.name}</strong>? Todos os dias marcados serão limpos.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setConfirmingReset(false)}
                className="flex-1 rounded-full border border-[#C2D2D8] bg-white dark:bg-[#142B37] dark:text-[#F0F4F6] py-2.5 text-sm font-medium text-[#013446] hover:bg-[#EBF0F2] transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  onResetPlan();
                  setConfirmingReset(false);
                }}
                className="flex-1 rounded-full bg-[#AA3238] py-2.5 text-sm font-medium text-white hover:bg-[#8D272C] transition-colors cursor-pointer"
              >
                Confirmar reinício
              </button>
            </div>
          </div>
        )}

        <div className="w-full max-w-xs">
          <PWAInstallButton variant="subtle" />
        </div>
      </section>

      {/* Conta e salvamento na nuvem */}
      <CloudAccountCard
        user={user}
        authReady={authReady}
        syncStatus={syncStatus}
        authError={authError}
        onSignIn={onSignIn}
        onSignOut={onSignOut}
      />
    </div>
  );
}
