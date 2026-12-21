import {BIBLE_BOOKS, ChapterRef, expandBooksToChapters, formatChapterList} from './bible';

export type PlanId = 'direto-365' | 'mix-365' | 'nt-365' | 'personalizado';

export interface CustomPlanConfig {
  bookIds: string[];
  mode: 'duration' | 'chaptersPerDay';
  durationDays: number;
  chaptersPerDay: number;
}

export interface ReadingDay {
  day: number; // 1-based
  chapters: ChapterRef[];
  reference: string;
  isRestDay: boolean;
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  shortName: string;
  description: string;
  detail: string;
  totalDays: number;
  totalChapters: number;
}

export const DEFAULT_CUSTOM_CONFIG: CustomPlanConfig = {
  bookIds: ['mt', 'mc', 'lc', 'jo', 'at'],
  mode: 'chaptersPerDay',
  durationDays: 117,
  chaptersPerDay: 1,
};

/**
 * Generates an exact 365-day chapter quota summing to 1,189 chapters:
 * - Days 1–350: 241 days with 3 chapters and 109 days with 4 chapters (evenly interleaved, never consecutive 4s).
 * - Days 351–365 (last 15 days of December): 15 days with 2 chapters each (30 chapters).
 * Total: 241*3 + 109*4 + 15*2 = 723 + 436 + 30 = 1,189 chapters. Max per day = 4.
 */
function build365Quotas(): number[] {
  const quotas: number[] = new Array(365).fill(3);
  const firstDays = 350;
  const foursCount = 109;

  // Evenly interleave 109 four-chapter days across the first 350 days
  let prev = 0;
  for (let i = 0; i < firstDays; i++) {
    const next = Math.floor(((i + 1) * foursCount) / firstDays);
    if (next > prev) {
      quotas[i] = 4;
    }
    prev = next;
  }

  // Last 15 days (Days 351–365): strictly 2 chapters per day
  for (let i = 350; i < 365; i++) {
    quotas[i] = 2;
  }

  return quotas;
}

/**
 * Distributes items evenly across `numBuckets` buckets using integer Euclidean division.
 * Guarantees every item appears EXACTLY ONCE, in order, with zero repetition.
 */
function distributeEvenly<T>(items: T[], numBuckets: number): T[][] {
  const safeBuckets = Math.max(1, Math.floor(numBuckets));
  const buckets: T[][] = Array.from({length: safeBuckets}, () => []);
  const n = items.length;
  if (n === 0) return buckets;

  if (n === 1) {
    buckets[0].push(items[0]);
    return buckets;
  }

  if (n <= safeBuckets) {
    for (let k = 0; k < n; k++) {
      const idx = Math.round((k * (safeBuckets - 1)) / (n - 1));
      buckets[idx].push(items[k]);
    }
    return buckets;
  }

  let prevEnd = 0;
  for (let i = 0; i < safeBuckets; i++) {
    const end = Math.ceil(((i + 1) * n) / safeBuckets);
    for (let j = prevEnd; j < end; j++) {
      buckets[i].push(items[j]);
    }
    prevEnd = end;
  }
  return buckets;
}

const ALL_OT_BOOKS = BIBLE_BOOKS.filter((b) => b.testament === 'AT');
const ALL_NT_BOOKS = BIBLE_BOOKS.filter((b) => b.testament === 'NT');
const OT_WITHOUT_PSALMS = ALL_OT_BOOKS.filter((b) => b.id !== 'sl'); // 779 chapters (includes Provérbios)
const PSALMS_BOOKS = BIBLE_BOOKS.filter((b) => b.id === 'sl'); // 150 chapters

const DIRETO_CACHE: ReadingDay[] = (() => {
  const allChapters = expandBooksToChapters(BIBLE_BOOKS);
  const quotas = build365Quotas();
  const days: ReadingDay[] = [];
  let cursor = 0;

  for (let i = 0; i < 365; i++) {
    const count = quotas[i];
    const slice = allChapters.slice(cursor, cursor + count);
    cursor += count;
    days.push({
      day: i + 1,
      chapters: slice,
      reference: formatChapterList(slice),
      isRestDay: slice.length === 0,
    });
  }
  return days;
})();

/**
 * 365 Mix: AT (incl. Provérbios) + Salmos + NT.
 * Uses the exact same 365-day quota: 241 days with 3 chapters, 109 interleaved days with 4 chapters,
 * and last 15 days with strictly 2 chapters. Zero duplicates, all 1,189 chapters included.
 */
const MIX_CACHE: ReadingDay[] = (() => {
  const quotas = build365Quotas();
  const otChapters = expandBooksToChapters(OT_WITHOUT_PSALMS); // 779
  const psBuckets = distributeEvenly(expandBooksToChapters(PSALMS_BOOKS), 365); // 150 (max 1/day)
  const ntBuckets = distributeEvenly(expandBooksToChapters(ALL_NT_BOOKS), 365); // 260 (max 1/day)

  let otCursor = 0;
  const days: ReadingDay[] = [];

  for (let i = 0; i < 365; i++) {
    const ps = psBuckets[i];
    const nt = ntBuckets[i];
    const target = quotas[i];
    const remainingSlots = Math.max(0, target - ps.length - nt.length);
    const ot = otChapters.slice(otCursor, otCursor + remainingSlots);
    otCursor += ot.length;

    const chapters = [...ot, ...ps, ...nt];
    days.push({
      day: i + 1,
      chapters,
      reference: formatChapterList(chapters),
      isRestDay: chapters.length === 0,
    });
  }

  return days;
})();

const NT_CACHE: ReadingDay[] = (() => {
  const ntChapters = expandBooksToChapters(ALL_NT_BOOKS);
  const buckets = distributeEvenly(ntChapters, 365);
  return buckets.map((chapters, idx) => ({
    day: idx + 1,
    chapters,
    reference: formatChapterList(chapters),
    isRestDay: chapters.length === 0,
  }));
})();

export function buildCustomSchedule(config: CustomPlanConfig): ReadingDay[] {
  const selectedSet = new Set(config.bookIds);
  const selectedBooks = BIBLE_BOOKS.filter((b) => selectedSet.has(b.id));
  const chapters = expandBooksToChapters(selectedBooks.length > 0 ? selectedBooks : [BIBLE_BOOKS[0]]);

  let totalDays: number;
  if (config.mode === 'chaptersPerDay') {
    const perDay = Math.max(1, Math.min(20, Math.floor(config.chaptersPerDay) || 1));
    totalDays = Math.max(1, Math.ceil(chapters.length / perDay));
  } else {
    totalDays = Math.max(1, Math.min(1095, Math.floor(config.durationDays) || 30));
  }

  if (config.mode === 'chaptersPerDay') {
    const perDay = Math.max(1, Math.min(20, Math.floor(config.chaptersPerDay) || 1));
    const days: ReadingDay[] = [];
    for (let i = 0; i < totalDays; i++) {
      const slice = chapters.slice(i * perDay, (i + 1) * perDay);
      days.push({
        day: i + 1,
        chapters: slice,
        reference: formatChapterList(slice),
        isRestDay: slice.length === 0,
      });
    }
    return days;
  }

  const buckets = distributeEvenly(chapters, totalDays);
  return buckets.map((bucket, idx) => ({
    day: idx + 1,
    chapters: bucket,
    reference: formatChapterList(bucket),
    isRestDay: bucket.length === 0,
  }));
}

export function getPlanSchedule(planId: PlanId, customConfig: CustomPlanConfig): ReadingDay[] {
  switch (planId) {
    case 'direto-365':
      return DIRETO_CACHE;
    case 'mix-365':
      return MIX_CACHE;
    case 'nt-365':
      return NT_CACHE;
    case 'personalizado':
      return buildCustomSchedule(customConfig);
  }
}

export function getPlanDefinitions(customConfig: CustomPlanConfig): PlanDefinition[] {
  const customSelected = BIBLE_BOOKS.filter((b) => customConfig.bookIds.includes(b.id));
  const customChapters = customSelected.reduce((sum, b) => sum + b.chapters, 0) || 50;
  const customSchedule = buildCustomSchedule(customConfig);

  return [
    {
      id: 'direto-365',
      name: '365 Direto',
      shortName: '365 Direto',
      description: 'Leitura sequencial de Gênesis até Apocalipse em 365 dias.',
      detail: 'Maioria com 3 capítulos, dias com 4 mesclados e 2 nos últimos 15 dias.',
      totalDays: 365,
      totalChapters: 1189,
    },
    {
      id: 'mix-365',
      name: '365 Mix',
      shortName: '365 Mix',
      description: 'Antigo Testamento, Salmos e Novo Testamento juntos no mesmo dia.',
      detail: 'Máximo de 4 capítulos por dia, maioria com 3 e 2 nos últimos 15 dias.',
      totalDays: 365,
      totalChapters: 1189,
    },
    {
      id: 'nt-365',
      name: '365 Novo Testamento',
      shortName: '365 NT',
      description: 'Mateus até Apocalipse distribuídos com calma em 365 dias.',
      detail: 'Os 260 capítulos do Novo Testamento com dias de revisão e meditação.',
      totalDays: 365,
      totalChapters: 260,
    },
    {
      id: 'personalizado',
      name: 'Plano Personalizado',
      shortName: 'Personalizado',
      description: 'Escolha os livros, a duração e o ritmo ideal para a sua rotina.',
      detail: `${customSelected.length || 1} ${customSelected.length === 1 ? 'livro' : 'livros'} · ${customChapters} capítulos · ${customSchedule.length} dias.`,
      totalDays: customSchedule.length,
      totalChapters: customChapters,
    },
  ];
}
