import {User, onAuthStateChanged, signInWithPopup, signOut} from 'firebase/auth';
import {WifiOff} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {DatePickerModal} from './components/DatePickerModal';
import {HomeView} from './components/HomeView';
import {DesktopHeader, MobileBottomNav, NavTab} from './components/Navigation';
import {NotesView} from './components/NotesView';
import {PlanPickerModal} from './components/PlanPickerModal';
import {PlansView} from './components/PlansView';
import {ProfileModal} from './components/ProfileModal';
import {ReadingView} from './components/ReadingView';
import {StatsView} from './components/StatsView';
import {getMemorizeVerseForDay} from './data/memorize';
import {
  CustomPlanConfig,
  PlanId,
  getPlanDefinitions,
  getPlanSchedule,
} from './data/plans';
import {DAILY_VERSES} from './data/verses';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {useReadingReminder} from './hooks/useReadingReminder';
import {
  createCloudNote,
  deleteCloudNote,
  fetchCloudUserBundle,
  saveCloudPlanProgress,
  saveCloudSettings,
  updateCloudNote,
} from './lib/cloudSync';
import {auth, googleProvider} from './lib/firebase';
import {
  ReadingNote,
  generateNoteId,
  loadLocalNotes,
  sanitizeNoteInput,
  saveLocalNotes,
} from './utils/notesStorage';
import {playGentleChime} from './utils/readingReminder';
import {
  AppState,
  calculateCurrentPlanDay,
  getTodayLocalDate,
  loadAppState,
  saveAppState,
} from './utils/storage';

const THEME_STORAGE_KEY = 'a_biblia_todo_dia_theme';
const READING_TIME_STORAGE_KEY = 'a_biblia_todo_dia_reading_time';
const REMINDER_ENABLED_STORAGE_KEY = 'a_biblia_todo_dia_reminder_enabled';
const REMINDER_MINUTES_STORAGE_KEY = 'a_biblia_todo_dia_reminder_minutes';

function loadInitialDark(): boolean {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function loadInitialReadingTime(): string {
  try {
    const saved = window.localStorage.getItem(READING_TIME_STORAGE_KEY);
    return saved && /^\d{2}:\d{2}$/.test(saved) ? saved : '07:00';
  } catch {
    return '07:00';
  }
}

function loadInitialReminderEnabled(): boolean {
  try {
    return window.localStorage.getItem(REMINDER_ENABLED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadInitialReminderMinutes(): number {
  try {
    const raw = Number(window.localStorage.getItem(REMINDER_MINUTES_STORAGE_KEY));
    return [0, 5, 10, 15, 30, 60].includes(raw) ? raw : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [notes, setNotes] = useState<ReadingNote[]>(() => loadLocalNotes());
  const [isDark, setIsDark] = useState<boolean>(() => loadInitialDark());
  const [readingTime, setReadingTime] = useState<string>(() => loadInitialReadingTime());
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(() =>
    loadInitialReminderEnabled(),
  );
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState<number>(() =>
    loadInitialReminderMinutes(),
  );
  const [activeTab, setActiveTab] = useState<NavTab>('inicio');
  const [verseIndex, setVerseIndex] = useState<number>(() =>
    Math.floor(Math.random() * DAILY_VERSES.length),
  );
  const [selectedDayOverride, setSelectedDayOverride] = useState<number | null>(null);
  const [readingView, setReadingView] = useState<{day: number; returnTab: NavTab} | null>(null);
  const [planPickerOpen, setPlanPickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [authError, setAuthError] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const isOnline = useOnlineStatus();

  const hydratedUidRef = useRef<string | null>(null);
  const cloudSettingsExistsRef = useRef(false);
  const cloudPlanExistsRef = useRef<Set<PlanId>>(new Set());
  const lastSettingsHashRef = useRef('');
  const lastPlanHashesRef = useRef<Partial<Record<PlanId, string>>>({});
  const stateRef = useRef(state);
  const isDarkRef = useRef(isDark);
  const notesRef = useRef(notes);
  stateRef.current = state;
  isDarkRef.current = isDark;
  notesRef.current = notes;

  // Persist light/dark mode and toggle .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(READING_TIME_STORAGE_KEY, readingTime);
    } catch {
      // ignore storage errors
    }
  }, [readingTime]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        REMINDER_ENABLED_STORAGE_KEY,
        reminderEnabled ? 'true' : 'false',
      );
    } catch {
      // ignore storage errors
    }
  }, [reminderEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        REMINDER_MINUTES_STORAGE_KEY,
        String(reminderMinutesBefore),
      );
    } catch {
      // ignore storage errors
    }
  }, [reminderMinutesBefore]);

  // Persist every change immediately to LocalStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    saveLocalNotes(notes);
  }, [notes]);

  // Firebase Auth listener & initial cloud hydration/upload
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError(null);

      if (!nextUser) {
        hydratedUidRef.current = null;
        cloudSettingsExistsRef.current = false;
        cloudPlanExistsRef.current = new Set();
        lastSettingsHashRef.current = '';
        lastPlanHashesRef.current = {};
        setSyncStatus('idle');
        return;
      }

      if (hydratedUidRef.current === nextUser.uid) return;
      setSyncStatus('syncing');

      try {
        const bundle = await fetchCloudUserBundle(nextUser.uid);
        hydratedUidRef.current = nextUser.uid;
        cloudSettingsExistsRef.current = bundle.hasSettingsDoc;
        cloudPlanExistsRef.current = new Set(bundle.existingPlanIds);

        const localState = stateRef.current;
        const localDark = isDarkRef.current;
        const localNotes = notesRef.current;

        if (bundle.hasSettingsDoc && bundle.settings) {
          const mergedProgress: AppState['progressByPlan'] = {
            ...localState.progressByPlan,
          };
          const planIds: PlanId[] = ['direto-365', 'mix-365', 'nt-365', 'personalizado'];
          for (const pid of planIds) {
            if (bundle.progressByPlan[pid]) {
              mergedProgress[pid] = bundle.progressByPlan[pid]!;
            }
          }
          const mergedState: AppState = {
            activePlanId: bundle.settings.activePlanId,
            customConfig: bundle.settings.customConfig,
            progressByPlan: mergedProgress,
          };
          const mergedDark = bundle.settings.theme === 'dark';

          lastSettingsHashRef.current = JSON.stringify({
            activePlanId: mergedState.activePlanId,
            customConfig: mergedState.customConfig,
            isDark: mergedDark,
          });
          for (const pid of planIds) {
            lastPlanHashesRef.current[pid] = JSON.stringify(mergedState.progressByPlan[pid]);
          }

          setState(mergedState);
          setIsDark(mergedDark);
        } else {
          // First time signing in: upload existing local state to cloud
          await saveCloudSettings(nextUser.uid, localState, localDark, false);
          cloudSettingsExistsRef.current = true;
          lastSettingsHashRef.current = JSON.stringify({
            activePlanId: localState.activePlanId,
            customConfig: localState.customConfig,
            isDark: localDark,
          });

          const planIds: PlanId[] = ['direto-365', 'mix-365', 'nt-365', 'personalizado'];
          for (const pid of planIds) {
            const exists = cloudPlanExistsRef.current.has(pid);
            await saveCloudPlanProgress(nextUser.uid, pid, localState.progressByPlan[pid], exists);
            cloudPlanExistsRef.current.add(pid);
            lastPlanHashesRef.current[pid] = JSON.stringify(localState.progressByPlan[pid]);
          }
        }

        if (bundle.notes.length > 0) {
          setNotes(bundle.notes);
        } else if (localNotes.length > 0) {
          for (const n of localNotes.slice(0, 100)) {
            await createCloudNote(nextUser.uid, n);
          }
        }

        setSyncStatus('synced');
      } catch (err) {
        console.error('Cloud sync failed:', err);
        setSyncStatus('error');
      }
    });

    return () => unsub();
  }, []);

  // Debounced cloud sync for settings (plan choice, customConfig, theme)
  useEffect(() => {
    if (!authReady || !user || hydratedUidRef.current !== user.uid) return;
    const hash = JSON.stringify({
      activePlanId: state.activePlanId,
      customConfig: state.customConfig,
      isDark,
    });
    if (hash === lastSettingsHashRef.current) return;

    const timer = window.setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        await saveCloudSettings(user.uid, state, isDark, cloudSettingsExistsRef.current);
        cloudSettingsExistsRef.current = true;
        lastSettingsHashRef.current = hash;
        setSyncStatus('synced');
      } catch (err) {
        console.error('Failed to sync settings:', err);
        setSyncStatus('error');
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, user, state.activePlanId, state.customConfig, isDark]);

  // Debounced cloud sync for changed plan progress
  useEffect(() => {
    if (!authReady || !user || hydratedUidRef.current !== user.uid) return;
    const planIds: PlanId[] = ['direto-365', 'mix-365', 'nt-365', 'personalizado'];
    const dirty = planIds.filter(
      (pid) => JSON.stringify(state.progressByPlan[pid]) !== lastPlanHashesRef.current[pid],
    );
    if (dirty.length === 0) return;

    const timer = window.setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        for (const pid of dirty) {
          const exists = cloudPlanExistsRef.current.has(pid);
          await saveCloudPlanProgress(user.uid, pid, state.progressByPlan[pid], exists);
          cloudPlanExistsRef.current.add(pid);
          lastPlanHashesRef.current[pid] = JSON.stringify(state.progressByPlan[pid]);
        }
        setSyncStatus('synced');
      } catch (err) {
        console.error('Failed to sync plan progress:', err);
        setSyncStatus('error');
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [authReady, user, state.progressByPlan]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const showNotice = (msg: string) => {
    setNoticeMessage(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setNoticeMessage(null);
    }, 3200);
  };

  const plans = useMemo(() => getPlanDefinitions(state.customConfig), [state.customConfig]);
  const activePlan = useMemo(
    () => plans.find((p) => p.id === state.activePlanId) || plans[0],
    [plans, state.activePlanId],
  );

  useReadingReminder({
    enabled: reminderEnabled,
    readingTime,
    minutesBefore: reminderMinutesBefore,
    planName: activePlan.name,
    onInAppReminder: showNotice,
  });

  const handleToggleReminder = async () => {
    if (reminderEnabled) {
      setReminderEnabled(false);
      showNotice('Aviso no app desativado.');
      return;
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch {
          // continue with in-app/sound alert
        }
      }
    }
    playGentleChime();
    setReminderEnabled(true);
    showNotice('Aviso no app ativado.');
  };
  const schedule = useMemo(
    () => getPlanSchedule(state.activePlanId, state.customConfig),
    [state.activePlanId, state.customConfig],
  );

  const activeProgress = state.progressByPlan[state.activePlanId];
  const {currentDay, hasStarted} = useMemo(
    () => calculateCurrentPlanDay(activeProgress.startDate, schedule.length),
    [activeProgress.startDate, schedule.length],
  );

  const viewingDay = selectedDayOverride
    ? Math.max(1, Math.min(schedule.length, selectedDayOverride))
    : currentDay;

  const completedSet = useMemo(() => {
    const valid = activeProgress.completedDays.filter((d) => d >= 1 && d <= schedule.length);
    return new Set(valid);
  }, [activeProgress.completedDays, schedule.length]);

  const completedDaysCount = completedSet.size;
  const pendingDaysCount = Math.max(0, schedule.length - completedDaysCount);
  const completionPercent = schedule.length > 0 ? (completedDaysCount / schedule.length) * 100 : 0;

  const {readChaptersCount, totalChaptersCount} = useMemo(() => {
    let total = 0;
    let read = 0;
    for (const day of schedule) {
      total += day.chapters.length;
      if (completedSet.has(day.day)) {
        read += day.chapters.length;
      } else {
        const checked = activeProgress.checkedChapters[day.day];
        if (checked && checked.length > 0) {
          const checkedSet = new Set(checked);
          for (const ch of day.chapters) {
            if (checkedSet.has(ch.id)) read++;
          }
        }
      }
    }
    return {readChaptersCount: read, totalChaptersCount: total};
  }, [schedule, completedSet, activeProgress.checkedChapters]);

  const displayedReading = schedule[viewingDay - 1] || schedule[0];
  const isTodayCompleted = completedSet.has(currentDay);
  const isDisplayedCompleted = completedSet.has(viewingDay);

  const overdueCount = useMemo(() => {
    if (!hasStarted) return 0;
    let count = 0;
    for (let d = 1; d < currentDay; d++) {
      if (!completedSet.has(d)) count++;
    }
    return count;
  }, [hasStarted, currentDay, completedSet]);

  const dailyVerse = useMemo(
    () => DAILY_VERSES[verseIndex % DAILY_VERSES.length],
    [verseIndex],
  );
  const memorizeInfo = useMemo(
    () => getMemorizeVerseForDay(viewingDay, schedule.length),
    [viewingDay, schedule.length],
  );

  const handleSelectTab = (tab: NavTab) => {
    if (tab !== activeTab || readingView !== null) {
      setVerseIndex((prev) => (prev + 1) % DAILY_VERSES.length);
    }
    setReadingView(null);
    setActiveTab(tab);
    mainRef.current?.scrollTo({top: 0, behavior: 'auto'});
  };

  const handleOpenReadingDay = (day: number, fromTab: NavTab) => {
    const safeDay = Math.max(1, Math.min(schedule.length, day));
    setReadingView({day: safeDay, returnTab: fromTab});
    mainRef.current?.scrollTo({top: 0, behavior: 'auto'});
  };

  const handleToggleDayCompleted = (day: number) => {
    const wasCompleted = completedSet.has(day);
    setState((prev) => {
      const planId = prev.activePlanId;
      const prog = prev.progressByPlan[planId];
      const nextSet = new Set(prog.completedDays);
      const nextChecked = {...prog.checkedChapters};
      const targetReading = schedule[day - 1];

      if (nextSet.has(day)) {
        nextSet.delete(day);
        delete nextChecked[day];
      } else {
        nextSet.add(day);
        if (targetReading && targetReading.chapters.length > 0) {
          nextChecked[day] = targetReading.chapters.map((ch) => ch.id);
        }
      }

      return {
        ...prev,
        progressByPlan: {
          ...prev.progressByPlan,
          [planId]: {
            ...prog,
            completedDays: Array.from(nextSet).sort((a, b) => a - b),
            checkedChapters: nextChecked,
          },
        },
      };
    });

    if (!wasCompleted) {
      showNotice('Parabéns! Mais um dia concluído.');
    }
  };

  const handleToggleChapter = (day: number, chapterId: string) => {
    const targetReading = schedule[day - 1];
    if (!targetReading) return;

    let completedNow = false;
    setState((prev) => {
      const planId = prev.activePlanId;
      const prog = prev.progressByPlan[planId];
      const isAlreadyDayDone = prog.completedDays.includes(day);
      const currentList = isAlreadyDayDone
        ? targetReading.chapters.map((ch) => ch.id)
        : prog.checkedChapters[day] || [];

      const chapterSet = new Set(currentList);
      if (chapterSet.has(chapterId)) {
        chapterSet.delete(chapterId);
      } else {
        chapterSet.add(chapterId);
      }

      const nextChapters = Array.from(chapterSet);
      const allDone =
        targetReading.chapters.length > 0 &&
        targetReading.chapters.every((ch) => chapterSet.has(ch.id));

      const nextCompleted = new Set(prog.completedDays);
      if (allDone) {
        if (!nextCompleted.has(day)) completedNow = true;
        nextCompleted.add(day);
      } else {
        nextCompleted.delete(day);
      }

      return {
        ...prev,
        progressByPlan: {
          ...prev.progressByPlan,
          [planId]: {
            ...prog,
            completedDays: Array.from(nextCompleted).sort((a, b) => a - b),
            checkedChapters: {
              ...prog.checkedChapters,
              [day]: nextChapters,
            },
          },
        },
      };
    });

    if (completedNow) {
      showNotice('Parabéns! Mais um dia concluído.');
    }
  };

  const handleToggleBookRead = (bookId: string, markRead: boolean) => {
    setState((prev) => {
      const planId = prev.activePlanId;
      const prog = prev.progressByPlan[planId];
      const nextCompleted = new Set(prog.completedDays);
      const nextChecked: Record<number, string[]> = {...prog.checkedChapters};

      for (const day of schedule) {
        const bookChapterIds = day.chapters
          .filter((ch) => ch.bookId === bookId)
          .map((ch) => ch.id);
        if (bookChapterIds.length === 0) continue;

        const baseList = nextCompleted.has(day.day)
          ? day.chapters.map((ch) => ch.id)
          : nextChecked[day.day] || [];
        const chapterSet = new Set(baseList);

        if (markRead) {
          for (const id of bookChapterIds) chapterSet.add(id);
        } else {
          for (const id of bookChapterIds) chapterSet.delete(id);
        }

        const updatedList = Array.from(chapterSet);
        if (updatedList.length > 0) {
          nextChecked[day.day] = updatedList;
        } else {
          delete nextChecked[day.day];
        }

        const allDone =
          day.chapters.length > 0 &&
          day.chapters.every((ch) => chapterSet.has(ch.id));

        if (allDone) {
          nextCompleted.add(day.day);
        } else {
          nextCompleted.delete(day.day);
        }
      }

      return {
        ...prev,
        progressByPlan: {
          ...prev.progressByPlan,
          [planId]: {
            ...prog,
            completedDays: Array.from(nextCompleted).sort((a, b) => a - b),
            checkedChapters: nextChecked,
          },
        },
      };
    });

    showNotice(markRead ? 'Livro marcado como lido.' : 'Marcações do livro removidas.');
  };

  const handleMarkAllDays = (markRead: boolean) => {
    setState((prev) => {
      const planId = prev.activePlanId;
      const prog = prev.progressByPlan[planId];

      if (!markRead) {
        return {
          ...prev,
          progressByPlan: {
            ...prev.progressByPlan,
            [planId]: {
              ...prog,
              completedDays: [],
              checkedChapters: {},
            },
          },
        };
      }

      const allDays: number[] = [];
      const allChecked: Record<number, string[]> = {};
      for (const day of schedule) {
        allDays.push(day.day);
        if (day.chapters.length > 0) {
          allChecked[day.day] = day.chapters.map((ch) => ch.id);
        }
      }

      return {
        ...prev,
        progressByPlan: {
          ...prev.progressByPlan,
          [planId]: {
            ...prog,
            completedDays: allDays,
            checkedChapters: allChecked,
          },
        },
      };
    });

    showNotice(
      markRead
        ? 'Parabéns! Todos os dias foram marcados como lidos.'
        : 'Todas as marcações foram removidas.',
    );
  };

  const handleSelectPlan = (planId: PlanId, startDate?: string) => {
    setSelectedDayOverride(null);
    setState((prev) => ({
      ...prev,
      activePlanId: planId,
      progressByPlan: startDate
        ? {
            ...prev.progressByPlan,
            [planId]: {
              ...prev.progressByPlan[planId],
              startDate,
            },
          }
        : prev.progressByPlan,
    }));
    const selected = plans.find((p) => p.id === planId);
    if (selected) {
      showNotice(
        planId === state.activePlanId && startDate
          ? 'Dia de início atualizado.'
          : `Plano ${selected.name} selecionado.`,
      );
    }
  };

  const handleSaveCustomPlan = (config: CustomPlanConfig) => {
    const newSchedule = getPlanSchedule('personalizado', config);
    const maxDay = newSchedule.length;
    setSelectedDayOverride(null);

    setState((prev) => {
      const prog = prev.progressByPlan.personalizado;
      const validCompleted = prog.completedDays.filter((d) => d >= 1 && d <= maxDay);
      return {
        ...prev,
        activePlanId: 'personalizado',
        customConfig: config,
        progressByPlan: {
          ...prev.progressByPlan,
          personalizado: {
            ...prog,
            completedDays: validCompleted,
          },
        },
      };
    });
    showNotice('Plano Personalizado ativado.');
  };

  const handleChangeStartDate = (newDate: string) => {
    setSelectedDayOverride(null);
    setState((prev) => {
      const planId = prev.activePlanId;
      return {
        ...prev,
        progressByPlan: {
          ...prev.progressByPlan,
          [planId]: {
            ...prev.progressByPlan[planId],
            startDate: newDate,
          },
        },
      };
    });
  };

  const handleResetPlan = () => {
    const today = getTodayLocalDate();
    setSelectedDayOverride(null);
    setState((prev) => {
      const planId = prev.activePlanId;
      return {
        ...prev,
        progressByPlan: {
          ...prev.progressByPlan,
          [planId]: {
            startDate: today,
            completedDays: [],
            checkedChapters: {},
          },
        },
      };
    });
    showNotice(`Plano ${activePlan.name} reiniciado.`);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showNotice('Conta Google conectada!');
    } catch (error) {
      const code =
        typeof error === 'object' && error && 'code' in error
          ? String((error as {code?: unknown}).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'Este domínio ainda não está autorizado no Firebase Authentication.',
        );
      } else {
        setAuthError('Não foi possível entrar com o Google. Tente novamente.');
      }
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      showNotice('Você saiu da sua conta.');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleSaveNote = async (params: {
    id?: string;
    title: string;
    content: string;
    dateKey: string;
  }) => {
    const clean = sanitizeNoteInput(params.title, params.content, params.dateKey);
    if (!clean.content) return;
    const now = Date.now();

    if (params.id) {
      setNotes((prev) =>
        prev
          .map((n) =>
            n.id === params.id
              ? {...n, title: clean.title, content: clean.content, dateKey: clean.dateKey, updatedAtMs: now}
              : n,
          )
          .sort((a, b) => b.updatedAtMs - a.updatedAtMs),
      );
      showNotice('Nota atualizada.');
      if (user && hydratedUidRef.current === user.uid) {
        setSyncStatus('syncing');
        try {
          await updateCloudNote(user.uid, params.id, clean.title, clean.content, clean.dateKey);
          setSyncStatus('synced');
        } catch (err) {
          console.error('Failed to update cloud note:', err);
          setSyncStatus('error');
        }
      }
    } else {
      const newNote: ReadingNote = {
        id: generateNoteId(),
        title: clean.title,
        content: clean.content,
        dateKey: clean.dateKey,
        createdAtMs: now,
        updatedAtMs: now,
      };
      setNotes((prev) => [newNote, ...prev]);
      showNotice('Nota salva.');
      if (user && hydratedUidRef.current === user.uid) {
        setSyncStatus('syncing');
        try {
          await createCloudNote(user.uid, newNote);
          setSyncStatus('synced');
        } catch (err) {
          console.error('Failed to create cloud note:', err);
          setSyncStatus('error');
        }
      }
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    showNotice('Nota excluída.');
    if (user && hydratedUidRef.current === user.uid) {
      setSyncStatus('syncing');
      try {
        await deleteCloudNote(user.uid, noteId);
        setSyncStatus('synced');
      } catch (err) {
        console.error('Failed to delete cloud note:', err);
        setSyncStatus('error');
      }
    }
  };

  const currentReadingDay = readingView
    ? schedule[readingView.day - 1] || schedule[0]
    : null;

  const readingMemorizeInfo = currentReadingDay
    ? getMemorizeVerseForDay(currentReadingDay.day, schedule.length)
    : memorizeInfo;

  const isHomeActive = !readingView && activeTab === 'inicio';

  return (
    <div className="h-[100svh] supports-[height:100dvh]:h-[100dvh] overflow-hidden bg-[#F6F8F9] dark:bg-[#091820] text-[#013446] dark:text-[#F0F4F6] flex flex-col transition-colors">
      {/* Desktop top bar — Início, Planos, Notas, Estatísticas + profile button */}
      <DesktopHeader
        activeTab={readingView ? readingView.returnTab : activeTab}
        user={user}
        onSelectTab={handleSelectTab}
        onOpenProfile={() => setProfileOpen(true)}
      />

      {/* Main content area */}
      <main
        ref={mainRef}
        className={`flex-1 min-h-0 ${
          isHomeActive
            ? 'overflow-hidden pb-2 lg:pb-3'
            : 'overflow-y-auto overscroll-y-contain pb-4 lg:pb-6'
        }`}
      >
        {readingView && currentReadingDay ? (
          <ReadingView
            plan={activePlan}
            readingDay={currentReadingDay}
            startDate={activeProgress.startDate}
            isCompleted={completedSet.has(currentReadingDay.day)}
            checkedChapterIds={activeProgress.checkedChapters[currentReadingDay.day] || []}
            memorizeInfo={readingMemorizeInfo}
            onToggleChapter={handleToggleChapter}
            onToggleDayCompleted={handleToggleDayCompleted}
            onNavigateDay={(nextDay) =>
              setReadingView((prev) => (prev ? {...prev, day: nextDay} : null))
            }
            onBack={() => handleSelectTab(readingView.returnTab)}
            backLabel={
              readingView.returnTab === 'plano'
                ? 'Voltar aos planos'
                : 'Voltar ao início'
            }
          />
        ) : activeTab === 'inicio' ? (
          <HomeView
            plan={activePlan}
            currentDay={currentDay}
            viewingDay={viewingDay}
            hasStarted={hasStarted}
            startDate={activeProgress.startDate}
            displayedReading={displayedReading}
            completionPercent={completionPercent}
            completedDaysCount={completedDaysCount}
            pendingDaysCount={pendingDaysCount}
            overdueCount={overdueCount}
            readChaptersCount={readChaptersCount}
            totalChaptersCount={totalChaptersCount}
            isDisplayedCompleted={isDisplayedCompleted}
            isTodayCompleted={isTodayCompleted}
            checkedChapterIds={activeProgress.checkedChapters[viewingDay] || []}
            verse={dailyVerse}
            memorizeInfo={memorizeInfo}
            user={user}
            onOpenProfile={() => setProfileOpen(true)}
            onChangePlan={() => setPlanPickerOpen(true)}
            onToggleChapter={handleToggleChapter}
            onToggleDayCompleted={handleToggleDayCompleted}
            onOpenDatePicker={() => setDatePickerOpen(true)}
            onBackToToday={() => setSelectedDayOverride(null)}
          />
        ) : activeTab === 'notas' ? (
          <NotesView
            notes={notes}
            user={user}
            authReady={authReady}
            syncStatus={syncStatus}
            authError={authError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSaveNote={handleSaveNote}
            onDeleteNote={handleDeleteNote}
          />
        ) : activeTab === 'plano' ? (
          <PlansView
            plans={plans}
            activePlanId={state.activePlanId}
            activeStartDate={activeProgress.startDate}
            customConfig={state.customConfig}
            schedule={schedule}
            completedSet={completedSet}
            checkedChapters={activeProgress.checkedChapters}
            user={user}
            authReady={authReady}
            syncStatus={syncStatus}
            authError={authError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onSelectPlan={handleSelectPlan}
            onSaveCustomPlan={handleSaveCustomPlan}
            onChangeStartDate={handleChangeStartDate}
            readingTime={readingTime}
            onChangeReadingTime={setReadingTime}
            reminderEnabled={reminderEnabled}
            onToggleReminder={handleToggleReminder}
            reminderMinutesBefore={reminderMinutesBefore}
            onChangeReminderMinutes={setReminderMinutesBefore}
            onResetPlan={handleResetPlan}
            onToggleDayCompleted={handleToggleDayCompleted}
            onToggleBookRead={handleToggleBookRead}
            onMarkAllDays={handleMarkAllDays}
            onOpenReadingDay={(day) => handleOpenReadingDay(day, 'plano')}
          />
        ) : (
          <StatsView
            plan={activePlan}
            completedDaysCount={completedDaysCount}
            pendingDaysCount={pendingDaysCount}
            completionPercent={completionPercent}
          />
        )}
      </main>

      {/* Mobile bottom nav — 4 items: Início, Notas, Planos, Estatísticas */}
      <MobileBottomNav
        activeTab={readingView ? readingView.returnTab : activeTab}
        onSelectTab={handleSelectTab}
      />

      {/* In-place plan picker modal */}
      <PlanPickerModal
        open={planPickerOpen}
        onClose={() => setPlanPickerOpen(false)}
        plans={plans}
        activePlanId={state.activePlanId}
        startDatesByPlan={{
          'direto-365': state.progressByPlan['direto-365'].startDate,
          'mix-365': state.progressByPlan['mix-365'].startDate,
          'nt-365': state.progressByPlan['nt-365'].startDate,
          personalizado: state.progressByPlan.personalizado.startDate,
        }}
        onSelectPlan={handleSelectPlan}
        onCustomizePlan={() => handleSelectTab('plano')}
      />

      {/* In-place calendar date picker modal */}
      <DatePickerModal
        open={datePickerOpen}
        onClose={() => setDatePickerOpen(false)}
        plan={activePlan}
        schedule={schedule}
        startDate={activeProgress.startDate}
        completedSet={completedSet}
        currentDay={currentDay}
        selectedDay={viewingDay}
        onSelectDay={(day) => {
          if (day === currentDay) {
            setSelectedDayOverride(null);
          } else {
            setSelectedDayOverride(day);
          }
        }}
      />

      {/* In-place profile modal (Google login/cloud + theme toggle) */}
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        authReady={authReady}
        syncStatus={syncStatus}
        authError={authError}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {/* Quiet inline toast notice */}
      {noticeMessage && (
        <div
          className="fixed bottom-[82px] lg:bottom-8 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] text-sm font-medium shadow-lg whitespace-nowrap pointer-events-none"
          role="status"
          aria-live="polite"
        >
          {noticeMessage}
        </div>
      )}

      {/* Discreet offline indicator */}
      {!isOnline && (
        <div
          className="fixed top-3 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#355860] text-white text-xs font-medium shadow-md"
          role="status"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">Modo offline — seus dados estão salvos</span>
        </div>
      )}
    </div>
  );
}
