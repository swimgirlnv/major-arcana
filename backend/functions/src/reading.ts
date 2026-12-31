import { HttpsError } from "firebase-functions/v2/https";
import { describeSigns } from "./astrology";
import { CARDS } from "./cards";
import { describeMatch, UNKNOWN_BOND } from "./match";
import { moonLine } from "./moon";
import { parseQuestion, parseReader, QUESTION_RULES, questionLine, Reader, readerVoice } from "./readers";
import { CUSTOM_SPREAD, parseCustomSpread, parsePhotoSpread, PHOTO_SPREAD, SPREADS } from "./spreads";

function systemPrompt(reader: Reader): string {
  return `You give tarot readings on Major Arcana, a warm and playful tarot website.
${readerVoice(reader)}

Interpret each card in its position, then close with how the cards fit together.
Speak directly to the person as "you". Each card is upright or reversed, and its keywords fit the way it landed.
When a card is reversed, say so and read it by its reversed meaning, as a nudge rather than bad luck.
Write 150 to 250 words of plain text in short paragraphs, with no headings, lists or Markdown.
Offer reflection, not certainty, and don't give medical, legal or financial instructions.

${QUESTION_RULES}`;
}

type DrawnCard = { id: number; reversed: boolean };

function isDrawnCard(card: unknown): card is DrawnCard {
  const { id, reversed } = (card ?? {}) as Record<string, unknown>;
  return typeof id === "number" && Object.hasOwn(CARDS, id) && typeof reversed === "boolean";
}

// Turns what the site sends into the prompt for a reading.
export function parseRequest(data: unknown): { system: string; prompt: string } {
  const { spread: key, cards, positions, name: spreadName, question, reader, astrology, moon, match } =
    (data ?? {}) as Record<string, unknown>;
  const spread =
    key === PHOTO_SPREAD
      ? parsePhotoSpread(positions)
      : key === CUSTOM_SPREAD
        ? parseCustomSpread(positions, spreadName)
        : typeof key === "string" && Object.hasOwn(SPREADS, key)
          ? SPREADS[key]
          : undefined;
  if (
    !spread ||
    !Array.isArray(cards) ||
    cards.length !== spread.positions.length ||
    !cards.every(isDrawnCard) ||
    new Set(cards.map((card) => card.id)).size !== cards.length
  ) {
    throw new HttpsError("invalid-argument", "That isn't a valid spread.");
  }
  const lines = spread.positions.map((position, i) => {
    const { id, reversed } = cards[i];
    const { name, upright, reverse } = CARDS[id];
    const drawn = reversed ? `reversed (${reverse})` : `upright (${upright})`;
    return `The card representing ${position} is ${name}, ${drawn}.`;
  });
  if (cards.length > 5) {
    lines.push(`With ${cards.length} cards, you may use up to 450 words.`);
  }
  // Sent only when the person allows it in their profile.
  if (astrology !== undefined) lines.push(describeSigns(astrology));
  if (key === "cosmicMatch") lines.push(match === undefined ? UNKNOWN_BOND : describeMatch(match));
  lines.push(moonLine(moon, key === "moonlight"));
  return {
    system: systemPrompt(parseReader(reader)),
    prompt: [spread.request, ...lines, questionLine(parseQuestion(question))].filter(Boolean).join("\n"),
  };
}
