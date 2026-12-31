import type { TarotCardInfo } from './cards';
import { ALL_CARDS } from './minorCards';

const NUMBERS = ['ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

// Other words that people and decks use for the names in our list.
const SYNONYMS: Record<string, string> = {
  ...Object.fromEntries(NUMBERS.map((name, i) => [String(i + 1), name])),
  one: 'ace',
  judgement: 'judgment',
  coin: 'pentacles', coins: 'pentacles',
  disk: 'pentacles', disks: 'pentacles', disc: 'pentacles', discs: 'pentacles',
  rod: 'wands', rods: 'wands', stave: 'wands', staves: 'wands',
};

const toWords = (text: string) => text.toLowerCase().match(/[a-z]+|\d+/g) ?? [];

const SEARCHABLE = ALL_CARDS.map((card) => {
  const name = toWords(card.name);
  return { card, name, all: [...name, ...toWords(`${card.upright} ${card.reverse}`)] };
});

// Finds cards by name, and also by meaning for the ones that the name misses.
// Every word must match the start of a word. A blank search returns every card.
export function searchCards(search: string): { byName: TarotCardInfo[]; byMeaning: TarotCardInfo[] } {
  const wanted = toWords(search)
    .map((word) => SYNONYMS[word] ?? word)
    .filter((word) => word !== 'of' && word !== 'the');
  const matches = (words: string[]) => wanted.every((want) => words.some((word) => word.startsWith(want)));
  const byName = SEARCHABLE.filter(({ name }) => matches(name));
  const byMeaning = SEARCHABLE.filter(({ name, all }) => !matches(name) && matches(all));
  return { byName: byName.map(({ card }) => card), byMeaning: byMeaning.map(({ card }) => card) };
}
