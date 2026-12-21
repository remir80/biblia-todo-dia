import {CustomPlanConfig, DEFAULT_CUSTOM_CONFIG, PlanId} from '../data/plans';

export interface PlanProgress {
  startDate: string; // Local YYYY-MM-DD
  completedDays: number[]; // 1-based day numbers
  checkedChapters: Record<number, string[]>; // day -> array of chapter IDs (e.g. "gn-1")
}

export interface AppState {
  activePlanId: PlanId;
  customConfig: CustomPlanConfig;
  progressByPlan: Record<PlanId, PlanProgress>;
}

const STORAGE_KEY = 'jornada_biblica_state_v1';

export function getTodayLocalDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDate(dateStr: string, daysToAdd: number): Date {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + daysToAdd);
  return dt;
}

export function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });
}

/**
 * Calculates the 1-based current day number of a plan given its startDate and totalDays.
 * If today is before startDate, returns 1.
 * If today is past the end of the plan, clamps to totalDays.
 */
export function calculateCurrentPlanDay(startDate: string, totalDays: number): {
  currentDay: number;
  elapsedDays: number;
  hasStarted: boolean;
  isAfterEnd: boolean;
} {
  const start = parseLocalDate(startDate);
  const today = parseLocalDate(getTodayLocalDate());
  const diffMs = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays < 0) {
    return {
      currentDay: 1,
      elapsedDays: 0,
      hasStarted: false,
      isAfterEnd: false,
    };
  }

  const rawDay = diffDays + 1;
  return {
    currentDay: Math.min(totalDays, rawDay),
    elapsedDays: Math.min(totalDays, rawDay),
    hasStarted: true,
    isAfterEnd: rawDay > totalDays,
  };
}

function createEmptyProgress(startDate = getTodayLocalDate()): PlanProgress {
  return {
    startDate,
    completedDays: [],
    checkedChapters: {},
  };
}

export function createDefaultState(): AppState {
  const today = getTodayLocalDate();
  return {
    activePlanId: 'direto-365',
    customConfig: {...DEFAULT_CUSTOM_CONFIG},
    progressByPlan: {
      'direto-365': createEmptyProgress(today),
      'mix-365': createEmptyProgress(today),
      'nt-365': createEmptyProgress(today),
      personalizado: createEmptyProgress(today),
    },
  };
}

export function loadAppState(): AppState {
  const fallback = createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const validPlans: PlanId[] = ['direto-365', 'mix-365', 'nt-365', 'personalizado'];
    const activePlanId = validPlans.includes(parsed.activePlanId as PlanId)
      ? (parsed.activePlanId as PlanId)
      : 'direto-365';

    const customConfig: CustomPlanConfig = {
      bookIds: Array.isArray(parsed.customConfig?.bookIds) && parsed.customConfig.bookIds.length > 0
        ? parsed.customConfig.bookIds
        : [...DEFAULT_CUSTOM_CONFIG.bookIds],
      mode: parsed.customConfig?.mode === 'duration' ? 'duration' : 'chaptersPerDay',
      durationDays:
        typeof parsed.customConfig?.durationDays === 'number' && parsed.customConfig.durationDays >= 1
          ? Math.floor(parsed.customConfig.durationDays)
          : DEFAULT_CUSTOM_CONFIG.durationDays,
      chaptersPerDay:
        typeof parsed.customConfig?.chaptersPerDay === 'number' && parsed.customConfig.chaptersPerDay >= 1
          ? Math.floor(parsed.customConfig.chaptersPerDay)
          : DEFAULT_CUSTOM_CONFIG.chaptersPerDay,
    };

    const today = getTodayLocalDate();
    const progressByPlan = {} as Record<PlanId, PlanProgress>;
    for (const planId of validPlans) {
      const saved = parsed.progressByPlan?.[planId];
      progressByPlan[planId] = {
        startDate: typeof saved?.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.startDate)
          ? saved.startDate
          : today,
        completedDays: Array.isArray(saved?.completedDays)
          ? Array.from(new Set(saved.completedDays.filter((n) => typeof n === 'number' && n >= 1))).sort((a, b) => a - b)
          : [],
        checkedChapters:
          saved?.checkedChapters && typeof saved.checkedChapters === 'object'
            ? saved.checkedChapters
            : {},
      };
    }

    return {activePlanId, customConfig, progressByPlan};
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}
