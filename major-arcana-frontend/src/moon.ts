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

// Hands the moon to the CSS, which raises the wavy stripes on every page like a
// tide as the moon fills.
export function paintMoon({ lit }: Moon) {
  document.documentElement.style.setProperty('--moon-lit', lit.toFixed(3));
}
