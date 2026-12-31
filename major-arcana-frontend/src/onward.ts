import { ALL_SPREADS, CATEGORIES, spreadPath } from './spreads';

// Where a page can send people next. See SiteComponents/Onward.tsx.
export type Stop = {
  to: string;
  title: string;
  text: string;
  // The Major Arcana card that peeks out, by id.
  card: number;
  // A category key or a page's color in Onward.css.
  color: string;
};

export function spreadStop(key: string): Stop {
  const spread = ALL_SPREADS.find((found) => found.key === key)!;
  return { to: spreadPath(spread), title: spread.title, text: spread.tile, card: spread.card, color: spread.category.key };
}

// The spread after this one in its category, going around at the end.
export function nextSpread(key: string): Stop {
  const { spreads } = CATEGORIES.find((category) => category.spreads.some((spread) => spread.key === key))!;
  const at = spreads.findIndex((spread) => spread.key === key);
  return spreadStop(spreads[(at + 1) % spreads.length].key);
}

export const JOURNAL: Stop = {
  to: '/journal', title: 'Your journal', text: 'Every reading you saved, with your notes.', card: 2, color: 'soul',
};
export const PATTERNS: Stop = {
  to: '/journal/patterns', title: 'Your patterns', text: 'See which cards keep following you around.', card: 10, color: 'daily',
};
export const STARS: Stop = {
  to: '/astrology', title: 'My Stars', text: "Your birth chart and today's horoscope.", card: 17, color: 'cosmic',
};
export const FRIENDS: Stop = {
  to: '/friends', title: 'Your friends', text: 'See how you match, and do a spread together.', card: 6, color: 'love',
};
export const SPREADS: Stop = {
  to: '/spreads', title: 'All the spreads', text: 'Find one for whatever is on your mind.', card: 1, color: 'love',
};
export const QUIZ: Stop = {
  to: '/quiz', title: 'The daily quiz', text: 'Five quick questions to help the cards stick.', card: 9, color: 'fun',
};
export const OWN_DECK: Stop = {
  to: '/build', title: 'Your own deck', text: 'Lay out your cards again and build another spread.', card: 0, color: 'fun',
};
