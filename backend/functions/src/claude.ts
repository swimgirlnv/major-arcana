import Anthropic from "@anthropic-ai/sdk";
import { getFirestore } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { defineSecret } from "firebase-functions/params";
import { HttpsError } from "firebase-functions/v2/https";
import type { MemberId } from "./members";

export const anthropicApiKey = defineSecret("ANTHROPIC_API_KEY");

// Every call to Claude costs money, so both limits reset daily (UTC).
const DAILY_READINGS_PER_USER = 20;
const DAILY_READINGS_TOTAL = 200;

// Counts one call against the daily limits, or throws when they are used up.
export async function countReading(uid: MemberId): Promise<void> {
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

type Ask = {
  system: string;
  // What was said before the prompt, oldest first.
  history?: Anthropic.Beta.BetaMessageParam[];
  // Text, or a list of blocks when there is a picture to look at.
  prompt: string | Anthropic.Beta.BetaContentBlockParam[];
  effort?: "low" | "medium" | "high";
  // Makes Claude answer in JSON that fits this schema.
  schema?: Record<string, unknown>;
};

// Returns Claude's answer as text. The calling function must list
// `anthropicApiKey` in its secrets.
export async function askClaude({ system, history = [], prompt, effort = "low", schema }: Ask): Promise<string> {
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
      output_config: {
        effort,
        ...(schema && { format: { type: "json_schema" as const, schema } }),
      },
      // If a safety check declines the request, another model answers it.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages: [...history, { role: "user", content: prompt }],
    });
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      logger.error("Claude request failed", { status: error.status, message: error.message });
    } else {
      logger.error("Claude request failed", error);
    }
    throw new HttpsError("unavailable", "The spirits are quiet. Please try again.");
  }

  const answer = response.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("")
    .trim();
  if (response.stop_reason !== "end_turn" || !answer) {
    logger.error("No usable answer", { stopReason: response.stop_reason });
    throw new HttpsError("unavailable", "The spirits are quiet. Please try again.");
  }
  return answer;
}
