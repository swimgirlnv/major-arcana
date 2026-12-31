import Anthropic from "@anthropic-ai/sdk";
import * as logger from "firebase-functions/logger";
import { defineSecret } from "firebase-functions/params";
import { HttpsError } from "firebase-functions/v2/https";

export const anthropicApiKey = defineSecret("ANTHROPIC_API_KEY");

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

// Returns Claude's answer as text. Call it inside spendReading, which keeps the
// daily limits. The calling function must list `anthropicApiKey` in its secrets.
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
