import { ASPECTS, BODIES, fields, listOf, oneOf, SIGNS } from "./astrology";

// Two charts compared by the site, which sends only names from fixed lists.
// Nothing here says who the other person is or when they were born. The bonds
// and the limit must match major-arcana-frontend/src/match.ts.
const BONDS: Record<string, string> = {
  friends: "The two are friends. Keep it about friendship, not romance.",
  couple: "The two are a couple.",
  crush: "The other one is the person's crush, who may not know it. Don't claim to know the other one's feelings.",
  family: "The two are family. Keep it about family, never romance.",
};
const MAX_LINKS = 5;
const NEVER_JUDGE = "Never say whether they should stay together or part.";

// Used for follow-up questions, because the journal doesn't keep the bond.
export const UNKNOWN_BOND = `Go by the kind of bond that the reading describes, and never treat friends or family as a romance.
${NEVER_JUDGE}`;

// Lines about the pair for a cosmic match reading's prompt. The charts are left
// out when the person keeps their stars out of their readings.
export function describeMatch(data: unknown): string {
  const { bond, theirs, rising, links } = fields(data);
  const placements = listOf(theirs, BODIES.length).map(
    ({ body, sign }) => `${oneOf(BODIES, body)} in ${oneOf(SIGNS, sign)}`,
  );
  if (rising !== undefined) placements.push(`${oneOf(SIGNS, rising)} rising`);
  const contacts = listOf(links, MAX_LINKS).map(
    ({ yours, aspect, theirs: other }) =>
      `the person's ${oneOf(BODIES, yours)} ${oneOf(ASPECTS, aspect)} the other's ${oneOf(BODIES, other)}`,
  );
  const hasStars = placements.length + contacts.length > 0;
  return [
    BONDS[oneOf(Object.keys(BONDS), bond)],
    ...(placements.length > 0 ? [`The other one's birth chart: ${placements.join("; ")}.`] : []),
    ...(contacts.length > 0
      ? [`Closest contacts between their two charts, strongest first: ${contacts.join("; ")}.`]
      : []),
    ...(hasStars ? ["Tie one or two of these to the cards in plain words."] : []),
    NEVER_JUDGE,
  ].join("\n");
}
