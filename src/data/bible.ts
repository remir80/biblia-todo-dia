export type Testament = 'AT' | 'NT';

export type BookCategory =
  | 'Pentateuco'
  | 'Históricos'
  | 'Poéticos'
  | 'Profetas Maiores'
  | 'Profetas Menores'
  | 'Evangelhos'
  | 'Atos'
  | 'Cartas Paulinas'
  | 'Cartas Gerais'
  | 'Apocalipse';

export interface BibleBook {
  id: string;
  name: string;
  abbr: string;
  testament: Testament;
  category: BookCategory;
  chapters: number;
}

export interface ChapterRef {
  id: string; // e.g. "gn-1"
  bookId: string;
  bookName: string;
  chapter: number;
  testament: Testament;
}

export const BIBLE_BOOKS: BibleBook[] = [
  // Antigo Testamento — 39 livros, 929 capítulos
  {id: 'gn', name: 'Gênesis', abbr: 'Gn', testament: 'AT', category: 'Pentateuco', chapters: 50},
  {id: 'ex', name: 'Êxodo', abbr: 'Êx', testament: 'AT', category: 'Pentateuco', chapters: 40},
  {id: 'lv', name: 'Levítico', abbr: 'Lv', testament: 'AT', category: 'Pentateuco', chapters: 27},
  {id: 'nm', name: 'Números', abbr: 'Nm', testament: 'AT', category: 'Pentateuco', chapters: 36},
  {id: 'dt', name: 'Deuteronômio', abbr: 'Dt', testament: 'AT', category: 'Pentateuco', chapters: 34},
  {id: 'js', name: 'Josué', abbr: 'Js', testament: 'AT', category: 'Históricos', chapters: 24},
  {id: 'jz', name: 'Juízes', abbr: 'Jz', testament: 'AT', category: 'Históricos', chapters: 21},
  {id: 'rt', name: 'Rute', abbr: 'Rt', testament: 'AT', category: 'Históricos', chapters: 4},
  {id: '1sm', name: '1 Samuel', abbr: '1Sm', testament: 'AT', category: 'Históricos', chapters: 31},
  {id: '2sm', name: '2 Samuel', abbr: '2Sm', testament: 'AT', category: 'Históricos', chapters: 24},
  {id: '1rs', name: '1 Reis', abbr: '1Rs', testament: 'AT', category: 'Históricos', chapters: 22},
  {id: '2rs', name: '2 Reis', abbr: '2Rs', testament: 'AT', category: 'Históricos', chapters: 25},
  {id: '1cr', name: '1 Crônicas', abbr: '1Cr', testament: 'AT', category: 'Históricos', chapters: 29},
  {id: '2cr', name: '2 Crônicas', abbr: '2Cr', testament: 'AT', category: 'Históricos', chapters: 36},
  {id: 'ed', name: 'Esdras', abbr: 'Ed', testament: 'AT', category: 'Históricos', chapters: 10},
  {id: 'ne', name: 'Neemias', abbr: 'Ne', testament: 'AT', category: 'Históricos', chapters: 13},
  {id: 'et', name: 'Ester', abbr: 'Et', testament: 'AT', category: 'Históricos', chapters: 10},
  {id: 'jo_ot', name: 'Jó', abbr: 'Jó', testament: 'AT', category: 'Poéticos', chapters: 42},
  {id: 'sl', name: 'Salmos', abbr: 'Sl', testament: 'AT', category: 'Poéticos', chapters: 150},
  {id: 'pv', name: 'Provérbios', abbr: 'Pv', testament: 'AT', category: 'Poéticos', chapters: 31},
  {id: 'ec', name: 'Eclesiastes', abbr: 'Ec', testament: 'AT', category: 'Poéticos', chapters: 12},
  {id: 'ct', name: 'Cantares', abbr: 'Ct', testament: 'AT', category: 'Poéticos', chapters: 8},
  {id: 'is', name: 'Isaías', abbr: 'Is', testament: 'AT', category: 'Profetas Maiores', chapters: 66},
  {id: 'jr', name: 'Jeremias', abbr: 'Jr', testament: 'AT', category: 'Profetas Maiores', chapters: 52},
  {id: 'lm', name: 'Lamentações', abbr: 'Lm', testament: 'AT', category: 'Profetas Maiores', chapters: 5},
  {id: 'ez', name: 'Ezequiel', abbr: 'Ez', testament: 'AT', category: 'Profetas Maiores', chapters: 48},
  {id: 'dn', name: 'Daniel', abbr: 'Dn', testament: 'AT', category: 'Profetas Maiores', chapters: 12},
  {id: 'os', name: 'Oséias', abbr: 'Os', testament: 'AT', category: 'Profetas Menores', chapters: 14},
  {id: 'jl', name: 'Joel', abbr: 'Jl', testament: 'AT', category: 'Profetas Menores', chapters: 3},
  {id: 'am', name: 'Amós', abbr: 'Am', testament: 'AT', category: 'Profetas Menores', chapters: 9},
  {id: 'ob', name: 'Obadias', abbr: 'Ob', testament: 'AT', category: 'Profetas Menores', chapters: 1},
  {id: 'jn', name: 'Jonas', abbr: 'Jn', testament: 'AT', category: 'Profetas Menores', chapters: 4},
  {id: 'mq', name: 'Miquéias', abbr: 'Mq', testament: 'AT', category: 'Profetas Menores', chapters: 7},
  {id: 'na', name: 'Naum', abbr: 'Na', testament: 'AT', category: 'Profetas Menores', chapters: 3},
  {id: 'hc', name: 'Habacuque', abbr: 'Hc', testament: 'AT', category: 'Profetas Menores', chapters: 3},
  {id: 'sf', name: 'Sofonias', abbr: 'Sf', testament: 'AT', category: 'Profetas Menores', chapters: 3},
  {id: 'ag', name: 'Ageu', abbr: 'Ag', testament: 'AT', category: 'Profetas Menores', chapters: 2},
  {id: 'zc', name: 'Zacarias', abbr: 'Zc', testament: 'AT', category: 'Profetas Menores', chapters: 14},
  {id: 'ml', name: 'Malaquias', abbr: 'Ml', testament: 'AT', category: 'Profetas Menores', chapters: 4},

  // Novo Testamento — 27 livros, 260 capítulos
  {id: 'mt', name: 'Mateus', abbr: 'Mt', testament: 'NT', category: 'Evangelhos', chapters: 28},
  {id: 'mc', name: 'Marcos', abbr: 'Mc', testament: 'NT', category: 'Evangelhos', chapters: 16},
  {id: 'lc', name: 'Lucas', abbr: 'Lc', testament: 'NT', category: 'Evangelhos', chapters: 24},
  {id: 'jo', name: 'João', abbr: 'Jo', testament: 'NT', category: 'Evangelhos', chapters: 21},
  {id: 'at', name: 'Atos', abbr: 'At', testament: 'NT', category: 'Atos', chapters: 28},
  {id: 'rm', name: 'Romanos', abbr: 'Rm', testament: 'NT', category: 'Cartas Paulinas', chapters: 16},
  {id: '1co', name: '1 Coríntios', abbr: '1Co', testament: 'NT', category: 'Cartas Paulinas', chapters: 16},
  {id: '2co', name: '2 Coríntios', abbr: '2Co', testament: 'NT', category: 'Cartas Paulinas', chapters: 13},
  {id: 'gl', name: 'Gálatas', abbr: 'Gl', testament: 'NT', category: 'Cartas Paulinas', chapters: 6},
  {id: 'ef', name: 'Efésios', abbr: 'Ef', testament: 'NT', category: 'Cartas Paulinas', chapters: 6},
  {id: 'fp', name: 'Filipenses', abbr: 'Fp', testament: 'NT', category: 'Cartas Paulinas', chapters: 4},
  {id: 'cl', name: 'Colossenses', abbr: 'Cl', testament: 'NT', category: 'Cartas Paulinas', chapters: 4},
  {id: '1ts', name: '1 Tessalonicenses', abbr: '1Ts', testament: 'NT', category: 'Cartas Paulinas', chapters: 5},
  {id: '2ts', name: '2 Tessalonicenses', abbr: '2Ts', testament: 'NT', category: 'Cartas Paulinas', chapters: 3},
  {id: '1tm', name: '1 Timóteo', abbr: '1Tm', testament: 'NT', category: 'Cartas Paulinas', chapters: 6},
  {id: '2tm', name: '2 Timóteo', abbr: '2Tm', testament: 'NT', category: 'Cartas Paulinas', chapters: 4},
  {id: 'tt', name: 'Tito', abbr: 'Tt', testament: 'NT', category: 'Cartas Paulinas', chapters: 3},
  {id: 'fm', name: 'Filemom', abbr: 'Fm', testament: 'NT', category: 'Cartas Paulinas', chapters: 1},
  {id: 'hb', name: 'Hebreus', abbr: 'Hb', testament: 'NT', category: 'Cartas Gerais', chapters: 13},
  {id: 'tg', name: 'Tiago', abbr: 'Tg', testament: 'NT', category: 'Cartas Gerais', chapters: 5},
  {id: '1pe', name: '1 Pedro', abbr: '1Pe', testament: 'NT', category: 'Cartas Gerais', chapters: 5},
  {id: '2pe', name: '2 Pedro', abbr: '2Pe', testament: 'NT', category: 'Cartas Gerais', chapters: 3},
  {id: '1jo', name: '1 João', abbr: '1Jo', testament: 'NT', category: 'Cartas Gerais', chapters: 5},
  {id: '2jo', name: '2 João', abbr: '2Jo', testament: 'NT', category: 'Cartas Gerais', chapters: 1},
  {id: '3jo', name: '3 João', abbr: '3Jo', testament: 'NT', category: 'Cartas Gerais', chapters: 1},
  {id: 'jd', name: 'Judas', abbr: 'Jd', testament: 'NT', category: 'Cartas Gerais', chapters: 1},
  {id: 'ap', name: 'Apocalipse', abbr: 'Ap', testament: 'NT', category: 'Apocalipse', chapters: 22},
];

export const TOTAL_BIBLE_CHAPTERS = BIBLE_BOOKS.reduce((sum, b) => sum + b.chapters, 0); // 1189

export function expandBooksToChapters(books: BibleBook[]): ChapterRef[] {
  const result: ChapterRef[] = [];
  for (const book of books) {
    for (let ch = 1; ch <= book.chapters; ch++) {
      result.push({
        id: `${book.id}-${ch}`,
        bookId: book.id,
        bookName: book.name,
        chapter: ch,
        testament: book.testament,
      });
    }
  }
  return result;
}

export function formatChapterList(chapters: ChapterRef[]): string {
  if (chapters.length === 0) {
    return 'Dia de reflexão e revisão';
  }

  // Group contiguous entries by bookId preserving order
  const groups: {bookName: string; bookId: string; nums: number[]}[] = [];
  for (const ch of chapters) {
    const last = groups[groups.length - 1];
    if (last && last.bookId === ch.bookId) {
      last.nums.push(ch.chapter);
    } else {
      groups.push({bookName: ch.bookName, bookId: ch.bookId, nums: [ch.chapter]});
    }
  }

  return groups
    .map((group) => {
      const sorted = [...group.nums].sort((a, b) => a - b);
      const ranges: string[] = [];
      let start = sorted[0];
      let end = sorted[0];

      for (let i = 1; i < sorted.length; i++) {
        if (sorted[i] === end + 1) {
          end = sorted[i];
        } else {
          ranges.push(start === end ? `${start}` : `${start}–${end}`);
          start = sorted[i];
          end = sorted[i];
        }
      }
      ranges.push(start === end ? `${start}` : `${start}–${end}`);

      return `${group.bookName} ${ranges.join(', ')}`;
    })
    .join(' · ');
}

export function formatChapterLabel(ch: ChapterRef): string {
  return `${ch.bookName} ${ch.chapter}`;
}
