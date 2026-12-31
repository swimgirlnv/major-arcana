import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { describeSky } from "./astrology";
import { spendReading } from "./allowance";
import { anthropicApiKey, askClaude } from "./claude";
import { requireMember } from "./members";

const SYSTEM_PROMPT = `You are the astrologer for Major Arcana, a warm and playful tarot website.
Write a personal horoscope for today from the chart facts you are given, speaking directly to the person as "you".
Build it around the one or two strongest contacts between today's sky and their birth chart, and name the planets and signs involved in plain words.
Use only the placements you are given. Don't mention any that are missing.
End with a paragraph that starts with "Try this:" and gives one small, concrete thing to try today.
Write 120 to 180 words of plain text in short paragraphs, with no headings, lists or Markdown.
Offer reflection, not certainty, and don't give medical, legal or financial instructions.`;

const DAY_MS = 24 * 60 * 60 * 1000;

// The reader's own date, which can be a day either side of the server's.
function parseDate(value: unknown): string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !(Math.abs(Date.parse(`${value}T12:00:00Z`) - Date.now()) <= 1.5 * DAY_MS)
  ) {
    throw new HttpsError("invalid-argument", "That isn't today's date.");
  }
  return value;
}

export const getHoroscope = onCall(
  { secrets: [anthropicApiKey], timeoutSeconds: 120, maxInstances: 5 },
  async (request): Promise<{ text: string }> => {
    const uid = requireMember(request);
    const { date, sky } = (request.data ?? {}) as Record<string, unknown>;
    const ref = getFirestore().doc(`users/${uid}/horoscopes/${parseDate(date)}`);
    const prompt = describeSky(sky);

    // One horoscope a day. The site deletes it when the birth details change.
    const saved = await ref.get();
    if (saved.exists) return { text: saved.get("text") };

    const text = await spendReading(uid, () => askClaude({ system: SYSTEM_PROMPT, prompt }));
    await ref.set({ text, createdAt: FieldValue.serverTimestamp() });
    return { text };
  },
);
