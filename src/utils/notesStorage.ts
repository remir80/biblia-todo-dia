export const NOTES_STORAGE_KEY = 'a_biblia_todo_dia_notes_v1';

// Exact validation constants mirrored from firebase-blueprint.json
export const NOTE_TITLE_MAX = 120;
export const NOTE_CONTENT_MAX = 10000;
export const NOTE_DATE_KEY_PATTERN = /^(\d{4}-\d{2}-\d{2})?$/;

export interface ReadingNote {
  id: string;
  title: string;
  content: string;
  dateKey: string; // 'YYYY-MM-DD' or '' for general note
  createdAtMs: number;
  updatedAtMs: number;
}

export function sanitizeNoteInput(title: string, content: string, dateKey: string) {
  const safeTitle = title.trim().slice(0, NOTE_TITLE_MAX);
  const safeContent = content.trim().slice(0, NOTE_CONTENT_MAX);
  const safeDateKey = NOTE_DATE_KEY_PATTERN.test(dateKey) ? dateKey : '';
  return {title: safeTitle, content: safeContent, dateKey: safeDateKey};
}

export function generateNoteId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `n_${Date.now()}_${rand}`;
}

export function loadLocalNotes(): ReadingNote[] {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ReadingNote =>
          item &&
          typeof item.id === 'string' &&
          typeof item.content === 'string' &&
          item.content.trim().length > 0,
      )
      .map((item) => ({
        id: item.id,
        title: typeof item.title === 'string' ? item.title.slice(0, NOTE_TITLE_MAX) : '',
        content: item.content.slice(0, NOTE_CONTENT_MAX),
        dateKey:
          typeof item.dateKey === 'string' && NOTE_DATE_KEY_PATTERN.test(item.dateKey)
            ? item.dateKey
            : '',
        createdAtMs: typeof item.createdAtMs === 'number' ? item.createdAtMs : Date.now(),
        updatedAtMs: typeof item.updatedAtMs === 'number' ? item.updatedAtMs : Date.now(),
      }))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch {
    return [];
  }
}

export function saveLocalNotes(notes: ReadingNote[]): void {
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // ignore storage quota errors
  }
}
