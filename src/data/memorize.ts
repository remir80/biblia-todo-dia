export interface MemorizeVerse {
  text: string;
  reference: string;
}

/**
 * Curated Portuguese Bible verses for memorization — one new verse every 15 days.
 * 25 entries cover all 365 days (15 * 25 = 375).
 */
export const MEMORIZE_VERSES: MemorizeVerse[] = [
  {
    text: 'No princípio criou Deus os céus e a terra.',
    reference: 'Gênesis 1:1',
  },
  {
    text: 'Escondi a tua palavra no meu coração, para eu não pecar contra ti.',
    reference: 'Salmos 119:11',
  },
  {
    text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.',
    reference: 'João 3:16',
  },
  {
    text: 'Eu sou o caminho, e a verdade, e a vida; ninguém vem ao Pai senão por mim.',
    reference: 'João 14:6',
  },
  {
    text: 'Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas.',
    reference: 'Provérbios 3:5–6',
  },
  {
    text: 'Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus.',
    reference: 'Romanos 8:1',
  },
  {
    text: 'O Senhor é o meu pastor; nada me faltará.',
    reference: 'Salmos 23:1',
  },
  {
    text: 'Em todo o tempo ama o amigo, e na angústia se faz o irmão.',
    reference: 'Provérbios 17:17',
  },
  {
    text: 'Não andeis cuidadosos por coisa alguma; antes, as vossas petições sejam em tudo conhecidas diante de Deus, pela oração e súplicas, com ação de graças.',
    reference: 'Filipenses 4:6',
  },
  {
    text: 'E a paz de Deus, que excede todo o entendimento, guardará os vossos corações e os vossos sentimentos em Cristo Jesus.',
    reference: 'Filipenses 4:7',
  },
  {
    text: 'Toda Escritura divinamente inspirada é proveitosa para ensinar, para redarguir, para corrigir, para instruir em justiça.',
    reference: '2 Timóteo 3:16',
  },
  {
    text: 'E conhecereis a verdade, e a verdade vos libertará.',
    reference: 'João 8:32',
  },
  {
    text: 'Alegrai-vos na esperança, sede pacientes na tribulação, perseverai na oração.',
    reference: 'Romanos 12:12',
  },
  {
    text: 'Mas o fruto do Espírito é: amor, gozo, paz, longanimidade, benignidade, bondade, fé, mansidão, temperança.',
    reference: 'Gálatas 5:22–23',
  },
  {
    text: 'Porque onde estiverem dois ou três reunidos em meu nome, aí estou eu no meio deles.',
    reference: 'Mateus 18:20',
  },
  {
    text: 'O meu mandamento é este: que vos ameis uns aos outros, assim como eu vos amei.',
    reference: 'João 15:12',
  },
  {
    text: 'Sede praticantes da palavra e não somente ouvintes, enganando-vos a vós mesmos.',
    reference: 'Tiago 1:22',
  },
  {
    text: 'Se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar os pecados e nos purificar de toda injustiça.',
    reference: '1 João 1:9',
  },
  {
    text: 'Porque pela graça sois salvos, por meio da fé; e isso não vem de vós; é dom de Deus.',
    reference: 'Efésios 2:8',
  },
  {
    text: 'A minha graça te basta, porque o meu poder se aperfeiçoa na fraqueza.',
    reference: '2 Coríntios 12:9',
  },
  {
    text: 'Humilhai-vos, pois, debaixo da potente mão de Deus, para que a seu tempo vos exalte.',
    reference: '1 Pedro 5:6',
  },
  {
    text: 'Ora, a fé é o firme fundamento das coisas que se esperam e a prova das coisas que se não veem.',
    reference: 'Hebreus 11:1',
  },
  {
    text: 'Mas ele foi ferido pelas nossas transgressões e moído pelas nossas iniquidades; o castigo que nos traz a paz estava sobre ele.',
    reference: 'Isaías 53:5',
  },
  {
    text: 'Buscai ao Senhor enquanto se pode achar, invocai-o enquanto está perto.',
    reference: 'Isaías 55:6',
  },
  {
    text: 'Eu sou o Alfa e o Ômega, o Princípio e o Fim, o Primeiro e o Derradeiro.',
    reference: 'Apocalipse 22:13',
  },
];

export function getMemorizeVerseForDay(dayOfPlan: number, totalDays: number): {
  verse: MemorizeVerse;
  startDay: number;
  endDay: number;
  cycleNumber: number;
} {
  const safeDay = Math.max(1, dayOfPlan);
  const cycleIndex = Math.floor((safeDay - 1) / 15);
  const startDay = cycleIndex * 15 + 1;
  const endDay = Math.min(totalDays, startDay + 14);
  const verse = MEMORIZE_VERSES[cycleIndex % MEMORIZE_VERSES.length];

  return {
    verse,
    startDay,
    endDay,
    cycleNumber: cycleIndex + 1,
  };
}
