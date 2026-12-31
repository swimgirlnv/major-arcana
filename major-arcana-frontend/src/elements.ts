export type Element = 'fire' | 'water' | 'air' | 'earth';

export const ELEMENTS: Record<Element, { name: string; about: string }> = {
  fire: { name: 'Fire', about: 'passion, drive and bold moves' },
  water: { name: 'Water', about: 'feelings, dreams and the people you love' },
  air: { name: 'Air', about: 'thoughts, words and big decisions' },
  earth: { name: 'Earth', about: 'home, work and slow, steady growth' },
};

// The element of each Major Arcana card, by id. It comes from the sign, planet
// or element that the Golden Dawn tradition gives the card.
const MAJOR_ELEMENTS: Element[] = [
  'air', // The Fool: air
  'air', // The Magician: Mercury
  'water', // The High Priestess: the Moon
  'earth', // The Empress: Venus
  'fire', // The Emperor: Aries
  'earth', // The Hierophant: Taurus
  'air', // The Lovers: Gemini
  'water', // The Chariot: Cancer
  'fire', // Strength: Leo
  'earth', // The Hermit: Virgo
  'fire', // Wheel of Fortune: Jupiter
  'air', // Justice: Libra
  'water', // The Hanged Man: water
  'water', // Death: Scorpio
  'fire', // Temperance: Sagittarius
  'earth', // The Devil: Capricorn
  'fire', // The Tower: Mars
  'air', // The Star: Aquarius
  'water', // The Moon: Pisces
  'fire', // The Sun: the Sun
  'fire', // Judgment: fire
  'earth', // The World: Saturn
];

// Wands, Cups, Swords and Pentacles: the order of the suits in minorCards.ts.
const SUIT_ELEMENTS: Element[] = ['fire', 'water', 'air', 'earth'];
const SUIT_SIZE = 14;

export function elementOf(cardId: number): Element {
  return MAJOR_ELEMENTS[cardId]
    ?? SUIT_ELEMENTS[Math.floor((cardId - MAJOR_ELEMENTS.length) / SUIT_SIZE)];
}
