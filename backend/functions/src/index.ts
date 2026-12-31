import { initializeApp } from "firebase-admin/app";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { anthropicApiKey, askClaude, countReading } from "./claude";
import { parseRequest } from "./reading";

export { askFollowUp } from "./followUp";
export { getHoroscope } from "./horoscope";
export { readSpreadPhoto } from "./photo";

initializeApp();

export const getReading = onCall(
  { secrets: [anthropicApiKey], timeoutSeconds: 120, maxInstances: 5 },
  async (request): Promise<{ reading: string }> => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Please log in to get a reading.");
    }
    const ask = parseRequest(request.data);
    await countReading(request.auth.uid);
    return { reading: await askClaude(ask) };
  },
);
