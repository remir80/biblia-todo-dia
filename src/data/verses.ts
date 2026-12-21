export interface DailyVerse {
  text: string;
  reference: string;
}

/**
 * Curated Portuguese Bible verses that specifically exalt and celebrate the Word of God.
 */
export const DAILY_VERSES: DailyVerse[] = [
  {
    text: 'Lâmpada para os meus pés é a tua palavra e luz para o meu caminho.',
    reference: 'Salmos 119:105',
  },
  {
    text: 'Toda Escritura divinamente inspirada é proveitosa para ensinar, para redarguir, para corrigir, para instruir em justiça.',
    reference: '2 Timóteo 3:16',
  },
  {
    text: 'A palavra de Deus é viva e eficaz, e mais penetrante do que espada alguma de dois gumes.',
    reference: 'Hebreus 4:12',
  },
  {
    text: 'A lei do Senhor é perfeita e refrigera a alma; o testemunho do Senhor é fiel e dá sabedoria aos símplices.',
    reference: 'Salmos 19:7',
  },
  {
    text: 'Seca-se a erva, e cai a flor, mas a palavra de nosso Deus subsiste eternamente.',
    reference: 'Isaías 40:8',
  },
  {
    text: 'Não se aparte da tua boca o livro desta Lei; antes, medita nele dia e noite.',
    reference: 'Josué 1:8',
  },
  {
    text: 'Escondi a tua palavra no meu coração, para eu não pecar contra ti.',
    reference: 'Salmos 119:11',
  },
  {
    text: 'A soma da tua palavra é a verdade, e cada uma das tuas justas ordenanças é eterna.',
    reference: 'Salmos 119:160',
  },
  {
    text: 'Nem só de pão viverá o homem, mas de toda a palavra que sai da boca de Deus.',
    reference: 'Mateus 4:4',
  },
  {
    text: 'Toda palavra de Deus é pura; escudo é para os que confiam nele.',
    reference: 'Provérbios 30:5',
  },
  {
    text: 'De sorte que a fé é pelo ouvir, e o ouvir pela palavra de Deus.',
    reference: 'Romanos 10:17',
  },
  {
    text: 'Antes tem o seu prazer na lei do Senhor, e na sua lei medita de dia e de noite.',
    reference: 'Salmos 1:2',
  },
  {
    text: 'A exposição das tuas palavras dá luz e dá entendimento aos símplices.',
    reference: 'Salmos 119:130',
  },
  {
    text: 'A palavra do Senhor permanece para sempre.',
    reference: '1 Pedro 1:25',
  },
  {
    text: 'Santifica-os na verdade; a tua palavra é a verdade.',
    reference: 'João 17:17',
  },
  {
    text: 'As palavras do Senhor são palavras puras, como prata refinada em fornalha de barro.',
    reference: 'Salmos 12:6',
  },
  {
    text: 'Oh! Quanto amo a tua lei! É a minha meditação em todo o dia.',
    reference: 'Salmos 119:97',
  },
  {
    text: 'O céu e a terra passarão, mas as minhas palavras não hão de passar.',
    reference: 'Mateus 24:35',
  },
  {
    text: 'Quão doces são as tuas palavras ao meu paladar! Mais doces do que o mel à minha boca.',
    reference: 'Salmos 119:103',
  },
  {
    text: 'A palavra de Cristo habite em vós abundantemente, em toda a sabedoria.',
    reference: 'Colossenses 3:16',
  },
];

export function getVerseForDay(dayOfPlan: number): DailyVerse {
  const safeIndex = Math.abs(Math.max(1, dayOfPlan) - 1) % DAILY_VERSES.length;
  return DAILY_VERSES[safeIndex];
}
