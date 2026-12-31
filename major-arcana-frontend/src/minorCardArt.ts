export type Suit = 'Wands' | 'Cups' | 'Swords' | 'Pentacles';

const BARK = '#4a3b3a';
const LINE = `stroke="${BARK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

// Each suit's stripe colors, from the outside in, and its emblem, drawn around
// the middle of the card at 95,176.
const SUITS: Record<Suit, { stripes: string[]; emblem: string }> = {
  Wands: {
    stripes: ['#f25c2a', '#ff9e5f', '#ffb52e'],
    emblem: `<path d="M76 226 106 132" ${LINE} stroke-width="17"/><path d="M76 226 106 132" stroke="#f25c2a" stroke-width="8" stroke-linecap="round"/>
      <path d="M106 132c-14-8-14-22 2-36 14 12 16 28-2 36Z" fill="#ffb52e" ${LINE}/>
      <path d="M95 168c12-10 24-10 32 0-10 10-22 10-32 0ZM86 196c-10-12-22-14-32-6 8 12 20 14 32 6Z" fill="#7fcbc2" ${LINE}/>`,
  },
  Cups: {
    stripes: ['#275c7b', '#7fcbc2', '#b0e1cd'],
    emblem: `<path d="M56 126h78c0 38-14 60-39 60s-39-22-39-60Z" fill="#ffb52e" ${LINE}/>
      <path d="M95 186v26M70 224c4-10 14-12 25-12s21 2 25 12Z" fill="#ffb52e" ${LINE}/>
      <path d="M95 170c-26-16-18-32-8-32 5 0 8 5 8 8 0-3 3-8 8-8 10 0 18 16-8 32Z" fill="#f25c2a" ${LINE} stroke-width="4"/>`,
  },
  Swords: {
    stripes: ['#275c7b', '#7fcbc2', '#ffb52e'],
    emblem: `<path d="M95 108 108 128v66H82v-66Z" fill="#fffaf0" ${LINE}/><path d="M95 130v50" ${LINE} stroke-width="3"/>
      <path d="M62 194h66v12H62Z" fill="#f25c2a" ${LINE}/><path d="M88 206h14v24H88Z" fill="#ff9e5f" ${LINE}/>
      <circle cx="95" cy="237" r="9" fill="#ffb52e" ${LINE}/>`,
  },
  Pentacles: {
    stripes: ['#7fcbc2', '#b0e1cd', '#ffb52e'],
    emblem: `<circle cx="95" cy="176" r="46" fill="#ffb52e" ${LINE}/>
      <path d="M95 142 105 165 130 167 111 183 117 208 95 195 73 208 79 183 60 167 85 165Z" fill="#fffaf0" ${LINE} stroke-width="4"/>`,
  },
};

const NUMBERS = ['Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

// A picture of a card as a data URL, the same shape as the other card pictures.
export function drawMinorCard(rank: string, suit: Suit): string {
  const { stripes, emblem } = SUITS[suit];
  const number = NUMBERS.indexOf(rank);
  const label = number === -1 ? rank : String(number + 2);
  const text = 'text-anchor="middle" font-family="Cooper Black, Georgia, serif" font-weight="700"';
  const arches = stripes
    .map((color, i) => {
      const inset = 12 + i * 13;
      return `<path d="M${inset} 330V${176}a${95 - inset} ${95 - inset} 0 0 1 ${190 - inset * 2} 0V330Z" fill="${color}"/>`;
    })
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 326" width="380" height="652">
    <rect width="190" height="326" fill="#fbf3e1"/>
    <text x="95" y="66" font-size="${label.length > 2 ? 40 : 56}" fill="${BARK}" ${text}>${label}</text>
    ${arches}<path d="M51 330V176a44 44 0 0 1 88 0V330Z" fill="#fbf3e1"/>
    ${emblem}
    <rect y="274" width="190" height="52" fill="${BARK}"/>
    <text x="95" y="309" font-size="25" fill="#fbf3e1" ${text}>${suit}</text>
    <rect x="3" y="3" width="184" height="320" rx="10" fill="none" stroke="${BARK}" stroke-width="6"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
