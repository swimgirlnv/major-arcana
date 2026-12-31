import { Body, Ecliptic, EclipticGeoMoon, GeoVector, SiderealTime, SunPosition } from 'astronomy-engine';
import type { BirthDetails, ReadingSigns } from './profile';

// The names of signs, planets, aspects and focuses must match
// backend/functions/src/astrology.ts.
export type Element = 'fire' | 'earth' | 'air' | 'water';

// `card` is the id of the Major Arcana card that tarot tradition (the Golden
// Dawn) gives each sign.
export const SIGNS: { name: string; glyph: string; element: Element; card: number }[] = [
  { name: 'Aries', glyph: '♈', element: 'fire', card: 4 },
  { name: 'Taurus', glyph: '♉', element: 'earth', card: 5 },
  { name: 'Gemini', glyph: '♊', element: 'air', card: 6 },
  { name: 'Cancer', glyph: '♋', element: 'water', card: 7 },
  { name: 'Leo', glyph: '♌', element: 'fire', card: 8 },
  { name: 'Virgo', glyph: '♍', element: 'earth', card: 9 },
  { name: 'Libra', glyph: '♎', element: 'air', card: 11 },
  { name: 'Scorpio', glyph: '♏', element: 'water', card: 13 },
  { name: 'Sagittarius', glyph: '♐', element: 'fire', card: 14 },
  { name: 'Capricorn', glyph: '♑', element: 'earth', card: 15 },
  { name: 'Aquarius', glyph: '♒', element: 'air', card: 17 },
  { name: 'Pisces', glyph: '♓', element: 'water', card: 18 },
];

export const PLANETS = [
  { name: 'Sun', glyph: '☉', meaning: 'who you are at heart' },
  { name: 'Moon', glyph: '☽', meaning: 'your feelings and instincts' },
  { name: 'Mercury', glyph: '☿', meaning: 'how you think and talk' },
  { name: 'Venus', glyph: '♀', meaning: 'how you love' },
  { name: 'Mars', glyph: '♂', meaning: 'your drive' },
  { name: 'Jupiter', glyph: '♃', meaning: 'where you grow' },
  { name: 'Saturn', glyph: '♄', meaning: 'your lessons' },
  { name: 'Uranus', glyph: '♅', meaning: 'your rebel streak' },
  { name: 'Neptune', glyph: '♆', meaning: 'your dreams' },
  { name: 'Pluto', glyph: '♇', meaning: 'how you transform' },
] as const;

export type PlanetName = (typeof PLANETS)[number]['name'];

export const FOCUSES = {
  love: 'Love',
  career: 'Work',
  friends: 'Friends and family',
  creativity: 'Creativity',
  growth: 'Personal growth',
};
export type Focus = keyof typeof FOCUSES;

const ASPECTS = [
  { name: 'conjunct', angle: 0 },
  { name: 'sextile', angle: 60 },
  { name: 'square', angle: 90 },
  { name: 'trine', angle: 120 },
  { name: 'opposite', angle: 180 },
] as const;
export type AspectName = (typeof ASPECTS)[number]['name'];
const MAX_ORB = 3;
// backend/functions/src/astrology.ts has the same limit.
const MAX_ASPECTS = 6;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export type Placement = {
  planet: PlanetName;
  // Indexes into SIGNS. Two when the birth details leave the sign open.
  signs: number[];
  // Degrees along the zodiac from 0 Aries. Missing when the birth details
  // don't pin it down.
  longitude?: number;
};

export type Chart = {
  placements: Placement[];
  // Degrees along the zodiac. Missing without a birth time and place.
  rising?: number;
};

// What the backend needs to write a horoscope.
export type Sky = {
  rising?: string;
  natal: { body: string; sign: string }[];
  transits: { body: string; sign: string; retrograde: boolean }[];
  aspects: { transit: string; aspect: string; natal: string }[];
  focus?: Focus;
};

const wrap = (degrees: number) => ((degrees % 360) + 360) % 360;
// How far `to` is ahead of `from`, between -180 and 180.
const difference = (from: number, to: number) => wrap(to - from + 180) - 180;

export const signIndex = (longitude: number) => Math.floor(wrap(longitude) / 30);

// Where a planet stands in the zodiac, seen from Earth.
export function longitudeOf(planet: PlanetName, date: Date): number {
  if (planet === 'Sun') return SunPosition(date).elon;
  if (planet === 'Moon') return EclipticGeoMoon(date).lon;
  return Ecliptic(GeoVector(Body[planet], date, true)).elon;
}

// The point of the zodiac coming up over the eastern horizon.
export function risingLongitude(date: Date, lat: number, lng: number): number {
  const rad = Math.PI / 180;
  const centuries = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * DAY_MS);
  const tilt = (23.4393 - 0.013 * centuries) * rad;
  const sidereal = (SiderealTime(date) * 15 + lng) * rad;
  return wrap(
    Math.atan2(
      Math.cos(sidereal),
      -(Math.sin(sidereal) * Math.cos(tilt) + Math.tan(lat * rad) * Math.sin(tilt)),
    ) / rad,
  );
}

// Turns a wall clock time in a time zone into a moment. The browser knows each
// zone's past rules, such as old daylight saving dates.
export function zonedTime(date: string, time: string, timeZone: string): Date {
  const wallClock = Date.parse(`${date}T${time}:00Z`);
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
  const offsetAt = (moment: number) => {
    const part = Object.fromEntries(
      format.formatToParts(moment).map(({ type, value }) => [type, Number(value)]),
    );
    return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second) - moment;
  };
  // The second pass corrects a guess on the wrong side of a clock change.
  const guess = wallClock - offsetAt(wallClock);
  return new Date(wallClock - offsetAt(guess));
}

// The earliest and latest moment that the birth details allow.
function birthWindow({ birthDate, birthTime, birthPlace }: BirthDetails): [Date, Date] {
  if (!birthPlace) {
    // The date runs from 14 hours ahead of UTC to 12 hours behind it.
    const midnight = Date.parse(`${birthDate}T00:00:00Z`);
    return [new Date(midnight - 14 * HOUR_MS), new Date(midnight + 36 * HOUR_MS)];
  }
  if (!birthTime) {
    const start = zonedTime(birthDate, '00:00', birthPlace.timeZone);
    return [start, new Date(start.getTime() + DAY_MS)];
  }
  const moment = zonedTime(birthDate, birthTime, birthPlace.timeZone);
  return [moment, moment];
}

export function birthChart(details: BirthDetails): Chart {
  const [start, end] = birthWindow(details);
  const placements = PLANETS.map(({ name }) => {
    const from = longitudeOf(name, start);
    const moved = difference(from, longitudeOf(name, end));
    const signs = [...new Set([signIndex(from), signIndex(from + moved)])];
    return {
      planet: name,
      signs,
      ...(signs.length === 1 && Math.abs(moved) < 3 && { longitude: wrap(from + moved / 2) }),
    };
  });
  const { birthTime, birthPlace } = details;
  return {
    placements,
    ...(birthTime && birthPlace && { rising: risingLongitude(start, birthPlace.lat, birthPlace.lng) }),
  };
}

// The sign's name, or undefined when it could be either of two.
export function certainSign(chart: Chart, planet: PlanetName): string | undefined {
  const { signs } = chart.placements.find((placement) => placement.planet === planet)!;
  return signs.length === 1 ? SIGNS[signs[0]].name : undefined;
}

export function readingSigns(chart: Chart): ReadingSigns | undefined {
  const sun = certainSign(chart, 'Sun');
  const moon = certainSign(chart, 'Moon');
  return sun === undefined ? undefined : {
    sun,
    ...(moon && { moon }),
    ...(chart.rising !== undefined && { rising: SIGNS[signIndex(chart.rising)].name }),
  };
}

type Point = { planet: PlanetName; longitude?: number };
export type Aspect = { from: PlanetName; aspect: AspectName; to: PlanetName };

// The angles that planets in one list make with those in another, closest first.
export function aspectsBetween(from: Point[], to: Point[]): Aspect[] {
  return from
    .flatMap((a) => to.flatMap((b) => {
      if (a.longitude === undefined || b.longitude === undefined) return [];
      const apart = Math.abs(difference(a.longitude, b.longitude));
      return ASPECTS
        .map(({ name, angle }) => ({ from: a.planet, aspect: name, to: b.planet, orb: Math.abs(apart - angle) }))
        .filter(({ orb }) => orb <= MAX_ORB);
    }))
    .sort((a, b) => a.orb - b.orb)
    .map(({ from, aspect, to }) => ({ from, aspect, to }));
}

// Compares the sky at noon on `date` (local time) with the birth chart.
export function skyFor(chart: Chart, date: string, focus: Focus | null): Sky {
  const noon = new Date(`${date}T12:00:00`);
  const transits = PLANETS.map(({ name }) => {
    const longitude = longitudeOf(name, noon);
    const tomorrow = longitudeOf(name, new Date(noon.getTime() + DAY_MS));
    return { planet: name, longitude, retrograde: difference(longitude, tomorrow) < 0 };
  });
  return {
    ...(chart.rising !== undefined && { rising: SIGNS[signIndex(chart.rising)].name }),
    natal: chart.placements
      .filter(({ signs }) => signs.length === 1)
      .map(({ planet, signs }) => ({ body: planet, sign: SIGNS[signs[0]].name })),
    transits: transits.map(({ planet, longitude, retrograde }) => (
      { body: planet, sign: SIGNS[signIndex(longitude)].name, retrograde }
    )),
    aspects: aspectsBetween(transits, chart.placements)
      .slice(0, MAX_ASPECTS)
      .map(({ from, aspect, to }) => ({ transit: from, aspect, natal: to })),
    ...(focus && { focus }),
  };
}

// Today as YYYY-MM-DD on the person's own calendar.
export function today(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
