import { Element, elementOf, ELEMENTS } from './elements';

// One time cards were drawn: a saved reading or a card of the day.
export type Draw = {
  // The saved reading's page. Missing for a card of the day, which has none.
  link?: string;
  title: string;
  date: Date;
  cards: { id: number; reversed: boolean }[];
};

export type CardCount = {
  id: number;
  count: number;
  reversed: number;
  // The newest draw that had the card.
  last: Draw;
};

// Counts each card, most frequent first. Ties go to the card seen most recently.
export function countCards(draws: Draw[]): CardCount[] {
  const counts = new Map<number, CardCount>();
  for (const draw of draws) {
    for (const { id, reversed } of draw.cards) {
      const seen = counts.get(id) ?? { id, count: 0, reversed: 0, last: draw };
      seen.count += 1;
      if (reversed) seen.reversed += 1;
      if (draw.date > seen.last.date) seen.last = draw;
      counts.set(id, seen);
    }
  }
  return [...counts.values()].sort(
    (a, b) => b.count - a.count || b.last.date.getTime() - a.last.date.getTime(),
  );
}

// The cards that turned up most, or none if no card turned up twice.
export function leaders(counts: CardCount[]): CardCount[] {
  const most = counts[0]?.count ?? 0;
  return most < 2 ? [] : counts.filter(({ count }) => count === most);
}

export function countElements(draws: Draw[]): { element: Element; count: number }[] {
  const ids = draws.flatMap(({ cards }) => cards.map(({ id }) => id));
  return (Object.keys(ELEMENTS) as Element[]).map((element) => ({
    element,
    count: ids.filter((id) => elementOf(id) === element).length,
  }));
}

// The two cards that shared a spread most often, if any did so twice.
export function closestPair(draws: Draw[]): { ids: [number, number]; count: number } | undefined {
  const pairs = new Map<string, { ids: [number, number]; count: number }>();
  for (const { cards } of draws) {
    const ids = [...new Set(cards.map(({ id }) => id))].sort((a, b) => a - b);
    ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
      const pair = pairs.get(`${a}-${b}`) ?? { ids: [a, b], count: 0 };
      pair.count += 1;
      pairs.set(`${a}-${b}`, pair);
    }));
  }
  const best = [...pairs.values()].sort((a, b) => b.count - a.count)[0];
  return best?.count >= 2 ? best : undefined;
}

// Whole months since year 0, so that months can be compared and stepped through.
export function monthOf(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

// "Fire", "Fire and Water" or "Fire, Water and Air".
export function joinNames(names: string[]): string {
  return names.length < 2
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
