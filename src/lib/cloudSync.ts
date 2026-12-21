import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {CustomPlanConfig, PlanId} from '../data/plans';
import {
  NOTE_CONTENT_MAX,
  NOTE_DATE_KEY_PATTERN,
  NOTE_TITLE_MAX,
  ReadingNote,
} from '../utils/notesStorage';
import {AppState, PlanProgress, getTodayLocalDate} from '../utils/storage';
import {OperationType, db, handleFirestoreError} from './firebase';

const VALID_PLAN_IDS: PlanId[] = ['direto-365', 'mix-365', 'nt-365', 'personalizado'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeCustomConfig(cfg: CustomPlanConfig): CustomPlanConfig {
  const safeBookIds = Array.isArray(cfg.bookIds)
    ? cfg.bookIds.filter((id): id is string => typeof id === 'string').slice(0, 66)
    : [];
  const safeMode = cfg.mode === 'duration' ? 'duration' : 'chaptersPerDay';
  const safeDuration = Math.max(1, Math.min(1095, Math.round(Number(cfg.durationDays) || 365)));
  const safeChapters = Math.max(1, Math.min(20, Math.round(Number(cfg.chaptersPerDay) || 3)));
  return {
    bookIds: safeBookIds,
    mode: safeMode,
    durationDays: safeDuration,
    chaptersPerDay: safeChapters,
  };
}

function sanitizePlanProgress(progress: PlanProgress): {
  startDate: string;
  completedDays: number[];
  checkedChapters: Record<string, string[]>;
} {
  const safeStartDate = DATE_PATTERN.test(progress.startDate)
    ? progress.startDate
    : getTodayLocalDate();

  const safeCompleted = Array.isArray(progress.completedDays)
    ? Array.from(
        new Set(
          progress.completedDays
            .map((d) => Math.round(Number(d)))
            .filter((d) => Number.isInteger(d) && d >= 1 && d <= 1095),
        ),
      )
        .sort((a, b) => a - b)
        .slice(0, 1095)
    : [];

  const safeChecked: Record<string, string[]> = {};
  if (progress.checkedChapters && typeof progress.checkedChapters === 'object') {
    const entries = Object.entries(progress.checkedChapters).slice(0, 1095);
    for (const [dayKey, chList] of entries) {
      if (Array.isArray(chList) && chList.length > 0) {
        safeChecked[String(dayKey)] = chList
          .filter((id): id is string => typeof id === 'string')
          .slice(0, 50);
      }
    }
  }

  return {
    startDate: safeStartDate,
    completedDays: safeCompleted,
    checkedChapters: safeChecked,
  };
}

export interface CloudUserBundle {
  hasSettingsDoc: boolean;
  existingPlanIds: Set<PlanId>;
  settings: {
    activePlanId: PlanId;
    customConfig: CustomPlanConfig;
    theme: 'light' | 'dark';
  } | null;
  progressByPlan: Partial<Record<PlanId, PlanProgress>>;
  notes: ReadingNote[];
}

export async function fetchCloudUserBundle(uid: string): Promise<CloudUserBundle> {
  const userPath = `users/${uid}`;
  const plansPath = `users/${uid}/plans`;
  const notesPath = `users/${uid}/notes`;

  let settings: CloudUserBundle['settings'] = null;
  let hasSettingsDoc = false;
  try {
    const userSnap = await getDoc(doc(db, 'users', uid));
    if (userSnap.exists()) {
      hasSettingsDoc = true;
      const data = userSnap.data();
      const activePlanId = VALID_PLAN_IDS.includes(data.activePlanId as PlanId)
        ? (data.activePlanId as PlanId)
        : 'direto-365';
      const theme = data.theme === 'dark' ? 'dark' : 'light';
      const customConfig = sanitizeCustomConfig(data.customConfig as CustomPlanConfig);
      settings = {activePlanId, customConfig, theme};
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const existingPlanIds = new Set<PlanId>();
  const progressByPlan: Partial<Record<PlanId, PlanProgress>> = {};
  try {
    const plansQuery = query(
      collection(db, 'users', uid, 'plans'),
      where('userId', '==', uid),
      limit(10),
    );
    const plansSnap = await getDocs(plansQuery);
    for (const d of plansSnap.docs) {
      const data = d.data();
      const pid = d.id as PlanId;
      if (!VALID_PLAN_IDS.includes(pid)) continue;
      existingPlanIds.add(pid);

      const checkedChapters: Record<number, string[]> = {};
      if (data.checkedChapters && typeof data.checkedChapters === 'object') {
        for (const [k, v] of Object.entries(data.checkedChapters as Record<string, unknown>)) {
          const dayNum = Number(k);
          if (Number.isInteger(dayNum) && Array.isArray(v)) {
            checkedChapters[dayNum] = v.filter((id): id is string => typeof id === 'string');
          }
        }
      }

      progressByPlan[pid] = {
        startDate:
          typeof data.startDate === 'string' && DATE_PATTERN.test(data.startDate)
            ? data.startDate
            : getTodayLocalDate(),
        completedDays: Array.isArray(data.completedDays)
          ? data.completedDays.filter((n): n is number => typeof n === 'number')
          : [],
        checkedChapters,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, plansPath);
  }

  const notes: ReadingNote[] = [];
  try {
    const notesQuery = query(
      collection(db, 'users', uid, 'notes'),
      where('userId', '==', uid),
      limit(200),
    );
    const notesSnap = await getDocs(notesQuery);
    for (const d of notesSnap.docs) {
      const data = d.data();
      const createdAtMs =
        data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      const updatedAtMs =
        data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : createdAtMs;
      notes.push({
        id: d.id,
        title: typeof data.title === 'string' ? data.title.slice(0, NOTE_TITLE_MAX) : '',
        content: typeof data.content === 'string' ? data.content.slice(0, NOTE_CONTENT_MAX) : '',
        dateKey:
          typeof data.dateKey === 'string' && NOTE_DATE_KEY_PATTERN.test(data.dateKey)
            ? data.dateKey
            : '',
        createdAtMs,
        updatedAtMs,
      });
    }
    notes.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, notesPath);
  }

  return {hasSettingsDoc, existingPlanIds, settings, progressByPlan, notes};
}

export async function saveCloudSettings(
  uid: string,
  state: AppState,
  isDark: boolean,
  exists: boolean,
): Promise<void> {
  const path = `users/${uid}`;
  const safeCfg = sanitizeCustomConfig(state.customConfig);
  const safePlanId = VALID_PLAN_IDS.includes(state.activePlanId)
    ? state.activePlanId
    : 'direto-365';
  const theme = isDark ? 'dark' : 'light';

  try {
    const ref = doc(db, 'users', uid);
    if (exists) {
      await updateDoc(ref, {
        activePlanId: safePlanId,
        customConfig: safeCfg,
        theme,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        activePlanId: safePlanId,
        customConfig: safeCfg,
        theme,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, exists ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveCloudPlanProgress(
  uid: string,
  planId: PlanId,
  progress: PlanProgress,
  exists: boolean,
): Promise<void> {
  const path = `users/${uid}/plans/${planId}`;
  const clean = sanitizePlanProgress(progress);

  try {
    const ref = doc(db, 'users', uid, 'plans', planId);
    if (exists) {
      await updateDoc(ref, {
        startDate: clean.startDate,
        completedDays: clean.completedDays,
        checkedChapters: clean.checkedChapters,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        planId,
        startDate: clean.startDate,
        completedDays: clean.completedDays,
        checkedChapters: clean.checkedChapters,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, exists ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function createCloudNote(uid: string, note: ReadingNote): Promise<void> {
  const path = `users/${uid}/notes/${note.id}`;
  const safeTitle = note.title.trim().slice(0, NOTE_TITLE_MAX);
  const safeContent = note.content.trim().slice(0, NOTE_CONTENT_MAX);
  const safeDateKey = NOTE_DATE_KEY_PATTERN.test(note.dateKey) ? note.dateKey : '';
  if (!safeContent) return;

  try {
    await setDoc(doc(db, 'users', uid, 'notes', note.id), {
      userId: uid,
      title: safeTitle,
      content: safeContent,
      dateKey: safeDateKey,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudNote(
  uid: string,
  noteId: string,
  title: string,
  content: string,
  dateKey: string,
): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  const safeTitle = title.trim().slice(0, NOTE_TITLE_MAX);
  const safeContent = content.trim().slice(0, NOTE_CONTENT_MAX);
  const safeDateKey = NOTE_DATE_KEY_PATTERN.test(dateKey) ? dateKey : '';
  if (!safeContent) return;

  try {
    await updateDoc(doc(db, 'users', uid, 'notes', noteId), {
      title: safeTitle,
      content: safeContent,
      dateKey: safeDateKey,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudNote(uid: string, noteId: string): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
