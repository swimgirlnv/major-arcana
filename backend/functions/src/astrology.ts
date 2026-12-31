import { HttpsError } from "firebase-functions/v2/https";

// The site works out the star chart itself and sends only names from these
// lists, so birth dates, times and places never reach this backend or Claude.
// They must match major-arcana-frontend/src/astrology.ts.
export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];
export const BODIES = [
  "Sun", "Moon", "Mercury", "Venus", "Mars",
  "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto",
];
export const ASPECTS = ["conjunct", "sextile", "square", "trine", "opposite"];
const FOCUSES: Record<string, string> = {
  love: "love and relationships",
  career: "work and career",
  friends: "friends and family",
  creativity: "creativity",
  growth: "personal growth",
};
const MAX_ASPECTS = 6;

type Fields = Record<string, unknown>;

export function fields(value: unknown): Fields {
  return (value ?? {}) as Fields;
}

export function oneOf(list: string[], value: unknown): string {
  if (typeof value !== "string" || !list.includes(value)) {
    throw new HttpsError("invalid-argument", "That isn't a valid star chart.");
  }
  return value;
}

export function listOf(value: unknown, max: number): Fields[] {
  if (!Array.isArray(value) || value.length > max) {
    throw new HttpsError("invalid-argument", "That isn't a valid star chart.");
  }
  return value.map(fields);
}

// One line about the person's signs for a tarot reading's prompt.
export function describeSigns(data: unknown): string {
  const { sun, moon, rising } = fields(data);
  const signs = [
    `sun sign is ${oneOf(SIGNS, sun)}`,
    ...(moon === undefined ? [] : [`moon sign is ${oneOf(SIGNS, moon)}`]),
    ...(rising === undefined ? [] : [`rising sign is ${oneOf(SIGNS, rising)}`]),
  ];
  return `The person's ${signs.join(", their ")}. Let this color the reading lightly; the cards come first.`;
}

// The facts that a horoscope is written from.
export function describeSky(data: unknown): string {
  const { rising, natal, transits, aspects, focus } = fields(data);
  const risingSign = rising === undefined ? undefined : oneOf(SIGNS, rising);

  const natalLines = listOf(natal, BODIES.length).map(
    ({ body, sign }) => `${oneOf(BODIES, body)} in ${oneOf(SIGNS, sign)}`,
  );
  const transitLines = listOf(transits, BODIES.length).map(({ body, sign, retrograde }) => {
    const signName = oneOf(SIGNS, sign);
    // Whole-sign houses: the rising sign is the first house.
    const house = risingSign
      ? `, in their house ${((SIGNS.indexOf(signName) - SIGNS.indexOf(risingSign) + 12) % 12) + 1}`
      : "";
    return `${oneOf(BODIES, body)} in ${signName}${retrograde === true ? ", retrograde" : ""}${house}`;
  });
  const aspectLines = listOf(aspects, MAX_ASPECTS).map(
    ({ transit, aspect, natal: birth }) =>
      `today's ${oneOf(BODIES, transit)} ${oneOf(ASPECTS, aspect)} their birth ${oneOf(BODIES, birth)}`,
  );
  if (natalLines.length === 0 || transitLines.length === 0) {
    throw new HttpsError("invalid-argument", "That isn't a valid star chart.");
  }

  return [
    "Write today's horoscope for this person.",
    `Their birth chart: ${natalLines.join("; ")}.`,
    ...(risingSign ? [`Their rising sign: ${risingSign}.`] : []),
    `The sky today: ${transitLines.join("; ")}.`,
    aspectLines.length > 0
      ? `Closest contacts, strongest first: ${aspectLines.join("; ")}.`
      : "There are no close contacts between today's sky and their chart.",
    ...(focus === undefined
      ? []
      : [`They most want to hear about ${FOCUSES[oneOf(Object.keys(FOCUSES), focus)]}.`]),
  ].join("\n");
}
