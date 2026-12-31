import { LETTERING } from './cardLettering';

export type Suit = 'Wands' | 'Cups' | 'Swords' | 'Pentacles';

const SUIT_COLORS: Record<Suit, string> = {
  Wands: '#ff9e5f',
  Cups: '#7fcbc2',
  Swords: '#b0e1cd',
  Pentacles: '#ffb52e',
};

// The same wavy stripes as assets/stripes.svg, from the top down.
const STRIPES = ['#4a3b3a', '#f25c2a', '#ff9e5f', '#ffb52e', '#fbf3e1', '#7fcbc2'];
const STRIPE_WIDTH = 13;
const wave = (y: number) => `M-10 ${y}C22 ${y - 32} 63 ${y - 32} 95 ${y}S168 ${y + 32} 200 ${y}`;

const NUMBERS = ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

// Centers a word on the card, as large as `size` and the card's width allow.
function lettering(word: string, baseline: number, size: number): string {
  const { left, right, path } = LETTERING[word];
  const scale = Math.min(size / 100, 158 / (right - left));
  const x = 95 - ((left + right) / 2) * scale;
  return `<path transform="translate(${x} ${baseline}) scale(${scale})" d="${path}" fill="#3f3130"/>`;
}

// A stand-in for a painted minor arcana card: its name and the wavy stripes, as
// a data URL. A painting can replace it as the card's image in minorCards.ts.
export function drawMinorCard(rank: string, suit: Suit): string {
  const number = NUMBERS.indexOf(rank);
  const label = number === -1 ? rank : String(number + 2);
  const stripes = STRIPES
    .map((color, i) => `<path d="${wave(158 + i * 12)}" fill="none" stroke="${color}" stroke-width="${STRIPE_WIDTH}"/>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 326" width="380" height="652">
    <rect width="190" height="326" fill="${SUIT_COLORS[suit]}"/>
    <path d="${wave(210)}V330H-10Z" fill="#fbf3e1"/>
    ${stripes}
    ${lettering(label, number === -1 ? 98 : 110, number === -1 ? 60 : 110)}
    ${lettering(suit, 288, 42)}
    <rect x="3" y="3" width="184" height="320" rx="10" fill="none" stroke="#4a3b3a" stroke-width="6"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
