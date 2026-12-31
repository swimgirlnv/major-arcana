import { initializeApp } from "firebase-admin/app";
import { onCall } from "firebase-functions/v2/https";
import { spendReading } from "./allowance";
import { anthropicApiKey, askClaude } from "./claude";
import { requireMember } from "./members";
import { parseRequest } from "./reading";

export { deleteAccount } from "./account";
export { getAllowance } from "./allowance";
export { manageBilling, startCheckout, stripeWebhook } from "./billing";
export { askFollowUp } from "./followUp";
export { acceptFriend, checkFriendLink, findPeople, getFriendStars, manageFriends } from "./friends";
export { leaveGroup, readGroup, startGroup, turnGroupCard } from "./groups";
export { getHoroscope } from "./horoscope";
export { checkInvite, join, manageInvite } from "./members";
export { readSpreadPhoto } from "./photo";
export { listPublished, publishSpread, unpublishSpread } from "./published";

initializeApp();

export const getReading = onCall(
  { secrets: [anthropicApiKey], timeoutSeconds: 120, maxInstances: 5 },
  async (request): Promise<{ reading: string }> => {
    const uid = requireMember(request);
    const ask = parseRequest(request.data);
    return { reading: await spendReading(uid, () => askClaude(ask)) };
  },
);
