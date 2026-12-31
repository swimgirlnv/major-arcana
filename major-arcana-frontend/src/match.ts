import { AspectName, aspectsBetween, certainSign, Chart, PlanetName, signIndex, SIGNS } from './astrology';
import type { SharedSigns } from './profile';

// Compares two birth charts, all in the browser. The bonds and MAX_LINKS must
// match backend/functions/src/match.ts.
export const BONDS = {
  friends: 'Friends',
  couple: 'A couple',
  crush: 'My crush',
  family: 'Family',
};
export type Bond = keyof typeof BONDS;
export const isRomantic = (bond: Bond) => bond === 'couple' || bond === 'crush';

const MAX_LINKS = 5;

// What the backend is told about the pair.
export type Match = {
  bond: Bond;
  theirs: { body: string; sign: string }[];
  rising?: string;
  links: Link[];
};

export type Link = { yours: PlanetName; aspect: AspectName; theirs: PlanetName };

// How two signs get along, by how far apart they are on the wheel.
type Tone = 'same' | 'easy' | 'spark' | 'mirror' | 'puzzle';
const TONES: Tone[] = ['same', 'puzzle', 'easy', 'spark', 'easy', 'puzzle', 'mirror'];

export const TONE_NAMES: Record<Tone, string> = {
  same: 'Two of a kind',
  easy: 'Easy groove',
  spark: 'Sparks fly',
  mirror: 'Opposites',
  puzzle: 'Fun puzzle',
};

// What each planet says about a pair, in the order the page shows them.
const AREAS: { planet: 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars'; title: string; lines: Record<Tone, string> }[] = [
  {
    planet: 'Sun',
    title: 'At heart',
    lines: {
      same: 'You run on the same fuel. You rarely have to explain yourselves, and you share the same blind spots.',
      easy: 'You cheer for the same kinds of things. Being yourself around each other takes no effort.',
      spark: 'You want different things at the same time. It keeps you both on your toes, and it keeps you growing.',
      mirror: 'You stand across the wheel from each other, so each of you has what the other is missing.',
      puzzle: "You're built differently, and that's the fun of it. Ask more questions than you think you need to.",
    },
  },
  {
    planet: 'Moon',
    title: 'Feelings',
    lines: {
      same: 'You feel things the same way, so a look across the room says plenty. Bad moods can be catching.',
      easy: 'You know how to comfort each other without being told. This is a soft place to land.',
      spark: 'What calms one of you can wind the other up. Ask "do you want help or a hug?" and mean it.',
      mirror: 'One of you leans in when the other needs air. Take turns and you both get looked after.',
      puzzle: "Your feelings speak different dialects. Say the quiet part out loud, because hints won't land.",
    },
  },
  {
    planet: 'Mercury',
    title: 'Talking',
    lines: {
      same: "You finish each other's sentences. Leave a gap now and then for a new idea to get in.",
      easy: 'Conversation just rolls. Set an alarm if either of you has somewhere to be.',
      spark: "Your debates are lively. You're both quick, so check that you heard before you answer.",
      mirror: "You see the same story from two ends. Put them together and you've got the whole thing.",
      puzzle: 'One of you says it sideways and the other wants it straight. Good thing funny works in both.',
    },
  },
  {
    planet: 'Venus',
    title: 'Showing you care',
    lines: {
      same: 'You love the same way and like the same things. Presents are easy.',
      easy: 'What one of you gives is what the other likes to get. Warmth comes naturally here.',
      spark: 'Your tastes clash and your ways of caring do too. Learn what counts as a gift to the other one.',
      mirror: "You give what the other wouldn't think to ask for. Say thank you, even when it's a surprise.",
      puzzle: "You may miss each other's sweet gestures. Look again, because they're there.",
    },
  },
  {
    planet: 'Mars',
    title: 'Getting going',
    lines: {
      same: 'Same speed, same drive. Point it at one plan and nobody can stop you.',
      easy: 'You make a good team. One starts, the other keeps it moving.',
      spark: "You both want the wheel. Pick who's driving before you leave the house.",
      mirror: 'One pushes while the other holds. Together you know when to go and when to wait.',
      puzzle: 'You go about things in odd, different ways. Split the list and meet at the end.',
    },
  },
];

const VIBES: Record<Tone, { title: string; text: string }> = {
  same: { title: 'Two Peas, One Cosmic Pod', text: 'You recognized each other right away, and your charts can see why.' },
  easy: { title: 'A Smooth Groove', text: 'Your charts fall into step. This one feels like a song you both already know.' },
  spark: { title: 'Fireworks', text: 'Lots of heat and lots of light. You push each other, and neither of you gets bored.' },
  mirror: { title: 'Day and Night', text: 'You face each other across the sky. What one of you lacks, the other brings.' },
  puzzle: { title: 'A Delightful Mystery', text: "On paper you're an unlikely pair. The best stories usually start that way." },
};

export type Comparison = {
  vibe: { title: string; text: string };
  // Left out when the birth details can't settle one of the two signs.
  areas: { title: string; planet: PlanetName; yours: string; theirs: string; tone: Tone; text: string }[];
};

const toneOf = (yours: string, theirs: string): Tone => {
  const index = (sign: string) => SIGNS.findIndex(({ name }) => name === sign);
  const apart = Math.abs(index(yours) - index(theirs));
  return TONES[Math.min(apart, 12 - apart)];
};

// The outer planets move so slowly that everyone of the same age shares their
// links, so a link counts only when one of these is in it. Friends share the
// signs of these, and backend/functions/src/friends.ts has the same list.
const PERSONAL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars'] as const;
const isPersonal = (planet: PlanetName) => PERSONAL.some((personal) => personal === planet);

// The signs that are certain, and nothing that would give away a birth date.
export function signsOf(chart: Chart): SharedSigns {
  return {
    ...Object.fromEntries(PERSONAL.flatMap((planet) => {
      const sign = certainSign(chart, planet);
      return sign ? [[planet, sign]] : [];
    })),
    ...(chart.rising !== undefined && { Rising: SIGNS[signIndex(chart.rising)].name }),
  };
}

export function compareSigns(yours: SharedSigns, theirs: SharedSigns): Comparison {
  const areas = AREAS.flatMap(({ planet, title, lines }) => {
    const mine = yours[planet];
    const other = theirs[planet];
    if (!mine || !other) return [];
    const tone = toneOf(mine, other);
    return [{ title, planet, yours: mine, theirs: other, tone, text: lines[tone] }];
  });

  // The Sun and Moon count twice. A tie goes to whichever comes first.
  const votes = new Map<Tone, number>();
  areas.forEach(({ planet, tone }) => {
    votes.set(tone, (votes.get(tone) ?? 0) + (planet === 'Sun' || planet === 'Moon' ? 2 : 1));
  });
  const [winner] = [...votes].sort(([, a], [, b]) => b - a);

  return {
    vibe: VIBES[winner ? winner[0] : 'puzzle'],
    areas,
  };
}

export function findLinks(yours: Chart, theirs: Chart): Link[] {
  return aspectsBetween(yours.placements, theirs.placements)
    .filter(({ from, to }) => isPersonal(from) || isPersonal(to))
    .slice(0, MAX_LINKS)
    .map(({ from, aspect, to }) => ({ yours: from, aspect, theirs: to }));
}

// `useStars` is the person's choice in My Stars about their readings.
export function matchFor(bond: Bond, { Rising, ...theirs }: SharedSigns, links: Link[], useStars: boolean): Match {
  if (!useStars) return { bond, theirs: [], links: [] };
  return {
    bond,
    theirs: Object.entries(theirs).map(([body, sign]) => ({ body, sign })),
    ...(Rising && { rising: Rising }),
    links,
  };
}

const ASPECT_WORDS: Record<AspectName, string> = {
  conjunct: 'joins up with',
  sextile: 'gets along with',
  square: 'bumps into',
  trine: 'flows with',
  opposite: 'faces',
};
const PLANET_WORDS: Record<PlanetName, string> = {
  Sun: 'heart',
  Moon: 'feelings',
  Mercury: 'words',
  Venus: 'affection',
  Mars: 'drive',
  Jupiter: 'big dreams',
  Saturn: 'staying power',
  Uranus: 'wild side',
  Neptune: 'imagination',
  Pluto: 'deep changes',
};

export function describeLink({ yours, aspect, theirs }: Link, name: string) {
  return {
    title: `Your ${yours} ${ASPECT_WORDS[aspect]} ${name}'s ${theirs}`,
    text: `your ${PLANET_WORDS[yours]}, their ${PLANET_WORDS[theirs]}`,
  };
}
