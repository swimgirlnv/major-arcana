import { HttpsError } from "firebase-functions/v2/https";
import { SIGNS } from "./astrology";

// The site works out the moon and sends a phase from this list and a sign. The
// keys must match major-arcana-frontend/src/moon.ts.
const PHASES: Record<string, string> = {
  newMoon: "a new moon, a time for quiet beginnings and setting intentions",
  waxingCrescent: "a waxing crescent moon, a time for tending to something new",
  firstQuarter: "a first quarter moon, a time for making choices and acting on them",
  waxingGibbous: "a waxing gibbous moon, a time for refining and trusting the process",
  fullMoon: "a full moon, a time when feelings run high and things come to light",
  waningGibbous: "a waning gibbous moon, a time for gratitude and sharing",
  lastQuarter: "a last quarter moon, a time for releasing and forgiving",
  waningCrescent: "a waning crescent moon, a time for rest before a new start",
};

// One line about tonight's moon for a reading's prompt. Returns "" when the
// site didn't send the moon, as older copies of it don't. In the moonlight
// spread the moon is part of the reading, not just a touch of color.
export function moonLine(data: unknown, isMoonSpread: boolean): string {
  if (data === undefined) return "";
  const { phase, sign } = (data ?? {}) as Record<string, unknown>;
  if (
    typeof phase !== "string" ||
    !Object.hasOwn(PHASES, phase) ||
    typeof sign !== "string" ||
    !SIGNS.includes(sign)
  ) {
    throw new HttpsError("invalid-argument", "That isn't a valid moon.");
  }
  const use = isMoonSpread
    ? "Open with this moon and tie it to how the cards fit together."
    : "Let this color the reading lightly and mention it at most once; the cards come first.";
  return `Tonight there is ${PHASES[phase]}, and it is in ${sign}. ${use}`;
}
