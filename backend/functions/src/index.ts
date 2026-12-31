import { initializeApp } from "firebase-admin/app";
import { onCall } from "firebase-functions/v2/https";
import { anthropicApiKey, askClaude, countReading } from "./claude";
import { requireMember } from "./members";
import { parseRequest } from "./reading";

export { askFollowUp } from "./followUp";
export { getHoroscope } from "./horoscope";
export { checkInvite, join, manageInvite } from "./members";
export { readSpreadPhoto } from "./photo";

initializeApp();

export const getReading = onCall(
  { secrets: [anthropicApiKey], timeoutSeconds: 120, maxInstances: 5 },
  async (request): Promise<{ reading: string }> => {
    const uid = requireMember(request);
    const ask = parseRequest(request.data);
    await countReading(uid);
    return { reading: await askClaude(ask) };
  },
);
