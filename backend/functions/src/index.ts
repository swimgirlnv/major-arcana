import Anthropic from "@anthropic-ai/sdk";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { defineSecret } from "firebase-functions/params";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { CARDS } from "./cards";
import { SPREADS } from "./spreads";

initializeApp();

const anthropicApiKey = defineSecret("ANTHROPIC_API_KEY");

// Every reading costs money, so both limits reset daily (UTC).
const DAILY_READINGS_PER_USER = 20;
const DAILY_READINGS_TOTAL = 200;

const SYSTEM_PROMPT = `You are the tarot reader for Major Arcana, a warm and playful tarot website.
Interpret each card in its position, then close with how the cards fit together.
Speak directly to the reader as "you". Each card is upright or reversed, and its keywords fit the way it landed.
When a card is reversed, say so and read it by its reversed meaning, as a nudge rather than bad luck.
Write 150 to 250 words of plain text in short paragraphs, with no headings, lists or Markdown.
Offer reflection, not certainty, and don't give medical, legal or financial instructions.`;

type DrawnCard = { id: number; reversed: boolean };

function isDrawnCard(card: unknown): card is DrawnCard {
  const { id, reversed } = (card ?? {}) as Record<string, unknown>;
  return typeof id === "number" && Object.hasOwn(CARDS, id) && typeof reversed === "boolean";
}

function parseRequest(data: unknown): string {
  const { spread: key, cards } = (data ?? {}) as Record<string, unknown>;
  const spread =
    typeof key === "string" && Object.hasOwn(SPREADS, key)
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
  return [spread.request, ...lines].join("\n");
}

async function countReading(uid: string): Promise<void> {
  const db = getFirestore();
  const day = new Date().toISOString().slice(0, 10);
  const userRef = db.doc(`readingCounts/${day}/users/${uid}`);
  const totalRef = db.doc(`readingCounts/${day}`);
  await db.runTransaction(async (tx) => {
    const [user, total] = await tx.getAll(userRef, totalRef);
    const userCount = user.get("count") ?? 0;
    const totalCount = total.get("count") ?? 0;
    if (userCount >= DAILY_READINGS_PER_USER || totalCount >= DAILY_READINGS_TOTAL) {
      throw new HttpsError(
        "resource-exhausted",
        "The spirits are resting. Please come back tomorrow.",
      );
    }
    tx.set(userRef, { count: userCount + 1 });
    tx.set(totalRef, { count: totalCount + 1 });
  });
}

export const getReading = onCall(
  { secrets: [anthropicApiKey], timeoutSeconds: 120, maxInstances: 5 },
  async (request): Promise<{ reading: string }> => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Please log in to get a reading.");
    }
    const prompt = parseRequest(request.data);
    await countReading(request.auth.uid);

    let response;
    try {
      const client = new Anthropic({
        apiKey: anthropicApiKey.value(),
        timeout: 50_000,
        maxRetries: 1,
      });
      response = await client.beta.messages.create({
        model: "claude-opus-5-6",
        max_tokens: 4000,
        output_config: { effort: "low" },
        // If a safety check declines the request, another model answers it.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
      });
    } catch (error) {
      if (error instanceof Anthropic.APIError) {
        logger.error("Claude request failed", { status: error.status, message: error.message });
      } else {
        logger.error("Claude request failed", error);
      }
      throw new HttpsError("unavailable", "The spirits are quiet. Please try again.");
    }

    const reading = response.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("")
      .trim();
    if (response.stop_reason !== "end_turn" || !reading) {
      logger.error("No usable reading", { stopReason: response.stop_reason });
      throw new HttpsError("unavailable", "The spirits are quiet. Please try again.");
    }
    return { reading };
  },
);
