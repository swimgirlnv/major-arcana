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

// Such as "$3 a month".
export function priceText({ price, interval }: Level): string {
  const dollars = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: price % 100 ? 2 : 0,
  }).format(price / 100);
  return `${dollars} a ${interval}`;
}

// Both give the address of a page at Stripe, which takes the payments.
export const startCheckout = httpsCallable<{ level: LevelKey }, { url: string }>(functions, 'startCheckout');
export const manageBilling = httpsCallable<void, { url: string }>(functions, 'manageBilling');
