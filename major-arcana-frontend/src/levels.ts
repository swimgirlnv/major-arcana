import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';

// The keys, prices and amounts come from backend/functions/src/levels.ts.
export type LevelKey = 'empress' | 'chariot' | 'world';

export type Level = { key: LevelKey; price: number; interval: 'month' | 'year'; readings: number };

type Look = {
  // The Major Arcana card it's named after, by id.
  card: number;
  color: string;
  about: string;
};

export const FREE_LOOK: Look = { card: 0, color: 'classics', about: 'Zero is where every journey starts.' };

export const LOOKS: Record<LevelKey, Look> = {
  empress: { card: 3, color: 'fun', about: 'Three is the number of creativity and growth.' },
  chariot: { card: 7, color: 'love', about: "Seven is the mystic's number, always looking deeper." },
  world: { card: 21, color: 'soul', about: 'A full cycle, at one dollar for each card in the deck.' },
};

const dollars = (cents: number) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: cents % 100 ? 2 : 0,
}).format(cents / 100);

// Such as "$3 a month".
export const priceText = ({ price, interval }: Level) => `${dollars(price)} a ${interval}`;

const yearlyPrice = ({ price, interval }: Level) => (interval === 'month' ? price * 12 : price);
const readingPrice = (level: Level) => yearlyPrice(level) / (level.readings * 12);
const readingCents = (level: Level) => `${Number(readingPrice(level).toFixed(1))}¢ a reading`;

// What a level saves next to the others: `badge` is the short version, and
// `detail` says how. A level that saves nothing has only `detail`.
export function savings(level: Level, levels: Level[]): { badge?: string; detail: string } {
  // The same readings for more money, paid another way.
  const twin = levels.find((other) => other.readings === level.readings && yearlyPrice(other) > yearlyPrice(level));
  if (twin) {
    return {
      badge: `Save ${dollars(yearlyPrice(twin) - yearlyPrice(level))} a year`,
      detail: `${dollars(yearlyPrice(level) / 12)} a month instead of ${dollars(yearlyPrice(twin) / 12)}`,
    };
  }
  const dearest = levels.reduce((a, b) => (readingPrice(b) > readingPrice(a) ? b : a));
  const percent = Math.floor((1 - readingPrice(level) / readingPrice(dearest)) * 100);
  if (percent < 1) return { detail: readingCents(level) };
  return {
    badge: `Save ${percent}% a reading`,
    detail: `${readingCents(level)} instead of ${readingCents(dearest).split(' ')[0]}`,
  };
}

// Both give the address of a page at Stripe, which takes the payments.
export const startCheckout = httpsCallable<{ level: LevelKey }, { url: string }>(functions, 'startCheckout');
export const manageBilling = httpsCallable<void, { url: string }>(functions, 'manageBilling');
