import { CARDS } from './cards';
import { ALL_CARDS } from './minorCards';

// 'closeup': name the card from a corner of its painting.
// 'picture': find the card that goes with some keywords.
// 'upright' and 'reversed': find the keywords that go with a card.
export type QuestionKind = 'closeup' | 'picture' | 'upright' | 'reversed';

export type Question = {
  kind: QuestionKind;
  // The card it's about, by id, which is also the right option.
  card: number;
  options: number[];
};

export type Answer = { card: number; correct: boolean };

// One day's finished quiz. `date` is YYYY-MM-DD in the person's time zone.
export type QuizResult = { date: string; answers: Answer[] };

export const QUIZ_LENGTH = 5;

const MAJOR_KINDS: QuestionKind[] = ['closeup', 'picture', 'upright', 'reversed'];
const OPTION_COUNT = 4;

// Gives the same numbers for the same seed, so reloading the page can't swap
// today's questions.
export function seededRandom(seed: string): () => number {
  let state = 0;
  for (const letter of seed) state = Math.imul(state ^ letter.charCodeAt(0), 0x9e3779b1) ^ (state >>> 15);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

const isMajor = (id: number) => id < CARDS.length;

export function keywords(id: number, kind: QuestionKind): string {
  return kind === 'reversed' ? ALL_CARDS[id].reverse : ALL_CARDS[id].upright;
}

// The start of each longer word in a card's name and keywords. Four letters are
// enough to match "Insecurity" with "insecurities".
function wordStarts(id: number, kind: QuestionKind): string[] {
  const words = `${ALL_CARDS[id].name} ${keywords(id, kind)}`.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  return words.map((word) => word.slice(0, 4)).filter((start) => !SUITS.includes(start));
}
const SUITS = ['wand', 'cups', 'swor', 'pent'];

// Cards that could pass for the right answer, such as two that both mean
// "clarity", are left out of the options.
export function wrongOptions(card: number, kind: QuestionKind): number[] {
  const taken = new Set(wordStarts(card, kind));
  return ALL_CARDS.map(({ id }) => id).filter((id) => id !== card
    && isMajor(id) === isMajor(card)
    && (kind === 'closeup' || !wordStarts(id, kind).some((start) => taken.has(start))));
}

function ask(card: number, kind: QuestionKind, random: () => number): Question {
  const wrong = shuffle(wrongOptions(card, kind), random).slice(0, OPTION_COUNT - 1);
  return { kind, card, options: shuffle([card, ...wrong], random) };
}

// The most recent answer for each card. `results` are oldest first.
function lastAnswers(results: QuizResult[]): Map<number, { date: string; correct: boolean }> {
  return new Map(results.flatMap(({ date, answers }) =>
    answers.map(({ card, correct }) => [card, { date, correct }] as const)));
}

// Four Major Arcana questions, one of each kind, and one about the Minor Arcana,
// which share four paintings, so that one is never about the picture. A card
// missed last time comes back first, then cards not asked about for longest.
export function makeQuiz(results: QuizResult[], random: () => number): Question[] {
  const last = lastAnswers(results);
  const byTurn = shuffle(ALL_CARDS.map(({ id }) => id), random)
    .sort((a, b) => (last.get(a)?.date ?? '').localeCompare(last.get(b)?.date ?? ''));

  const pick = (cards: number[], count: number) => {
    const missed = cards.find((id) => last.get(id)?.correct === false);
    const rest = cards.filter((id) => id !== missed);
    return (missed === undefined ? rest : [missed, ...rest]).slice(0, count);
  };

  const majors = pick(byTurn.filter(isMajor), MAJOR_KINDS.length);
  const [minor] = pick(byTurn.filter((id) => !isMajor(id)), 1);
  const kinds = shuffle(MAJOR_KINDS, random);
  return shuffle([
    ...majors.map((card, i) => ask(card, kinds[i], random)),
    ask(minor, 'upright', random),
  ], random);
}

// The Major Arcana cards answered right the last time they came up.
export function knownCards(results: QuizResult[]): Set<number> {
  return new Set([...lastAnswers(results)]
    .filter(([id, { correct }]) => correct && isMajor(id))
    .map(([id]) => id));
}

// How many days in a row have a quiz, up to today, or up to yesterday if
// today's isn't done. `dayBefore` gives the date that many days ago.
export function quizStreak(results: QuizResult[], dayBefore: (days: number) => string): number {
  const dates = new Set(results.map(({ date }) => date));
  const start = dates.has(dayBefore(0)) ? 0 : 1;
  let days = 0;
  while (dates.has(dayBefore(start + days))) days++;
  return days;
}
