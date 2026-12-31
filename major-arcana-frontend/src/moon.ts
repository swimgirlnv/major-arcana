import { MoonPhase, SearchMoonPhase } from 'astronomy-engine';
import { longitudeOf, signIndex, SIGNS } from './astrology';

// In the order of the moon's month. The keys must match
// backend/functions/src/moon.ts.
export const PHASES = {
  newMoon: { name: 'New moon', message: 'A blank page in the sky. Name one thing you want, and keep it small enough to start.' },
  waxingCrescent: { name: 'Waxing crescent', message: 'A sliver of light is all it takes. Tend to what you just started.' },
  firstQuarter: { name: 'First quarter', message: 'Half lit and halfway in. Make the choice you have been circling.' },
  waxingGibbous: { name: 'Waxing gibbous', message: 'Nearly there. Fix the details and trust that it is coming together.' },
  fullMoon: { name: 'Full moon', message: 'Everything is lit up, feelings included. Look at what you can finally see.' },
  waningGibbous: { name: 'Waning gibbous', message: 'The party is winding down. Say thank you, and share what you learned.' },
  lastQuarter: { name: 'Last quarter', message: 'Time to put something down. Which bag were you never meant to carry?' },
  waningCrescent: { name: 'Waning crescent', message: 'The quiet before the next beginning. Rest counts as doing something.' },
};
export type PhaseKey = keyof typeof PHASES;

const PHASE_KEYS = Object.keys(PHASES) as PhaseKey[];

export type Moon = {
  // Degrees past the new moon: 90 is the first quarter, 180 is full.
  angle: number;
  // How much of the face is lit, from 0 to 1.
  lit: number;
  phase: PhaseKey;
  // The zodiac sign that the moon is in.
  sign: string;
};

// The new, quarter and full moon last one moment each, so they name the whole
// day (local time) that the moment falls on.
function phaseOn(date: Date): PhaseKey {
  const start = MoonPhase(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
  const end = MoonPhase(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1));
  const quarter = Math.floor(end / 90);
  const isExactToday = quarter !== Math.floor(start / 90);
  return PHASE_KEYS[quarter * 2 + (isExactToday ? 0 : 1)];
}

export function moonOn(date: Date): Moon {
  const angle = MoonPhase(date);
  return {
    angle,
    lit: (1 - Math.cos((angle * Math.PI) / 180)) / 2,
    phase: phaseOn(date),
    sign: SIGNS[signIndex(longitudeOf('Moon', date))].name,
  };
}

export function nextFullMoon(date: Date): Date {
  const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return SearchMoonPhase(180, startOfDay, 40)!.date;
}

// Such as "a waxing crescent moon in Leo".
export function describeMoon({ phase, sign }: Moon): string {
  const name = PHASES[phase].name.toLowerCase();
  return `a ${name.endsWith('moon') ? name : `${name} moon`} in ${sign}`;
}

const SLEEPING = '<path d="M29 45q6 6 12 0M59 45q6 6 12 0M42 65q8 6 16 0"/>';
const AWAKE = '<circle cx="35" cy="45" r="3.5" fill="#4a3b3a"/><path d="M59 46q6-7 12 0M37 62q13 14 26 0Z" fill="#f25c2a"/>';

// A drawing of the moon as an image address, lit from the right while it grows
// and from the left while it shrinks, as seen from the northern hemisphere.
export function moonImage(angle: number, isAwake = false): string {
  const cos = Math.cos((angle * Math.PI) / 180);
  const lit = `M50 6A44 44 0 0 1 50 94A${(Math.abs(cos) * 44).toFixed(2)} 44 0 0 ${cos < 0 ? 1 : 0} 50 6Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round">
<circle cx="50" cy="50" r="44" fill="#4d6a87"/>
<path d="${lit}" fill="#ffe6a3"${angle > 180 ? ' transform="matrix(-1 0 0 1 100 0)"' : ''}/>
<g fill="#4a3b3a" opacity=".14"><circle cx="66" cy="24" r="7"/><circle cx="22" cy="60" r="5"/><circle cx="76" cy="68" r="8"/><circle cx="36" cy="20" r="4"/><circle cx="38" cy="82" r="4"/></g>
<g stroke="#4a3b3a" stroke-width="3">${isAwake ? AWAKE : SLEEPING}<circle cx="50" cy="50" r="44" stroke-width="4"/></g>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

// Hands the moon to the CSS, which draws it behind the waves on every page and
// darkens the backgrounds as it fades.
export function paintMoon({ angle, lit }: Moon) {
  const { style } = document.documentElement;
  style.setProperty('--moon-image', `url("${moonImage(angle)}")`);
  style.setProperty('--moon-lit', lit.toFixed(3));
  style.setProperty('--moon-age', (angle / 360).toFixed(3));
}
