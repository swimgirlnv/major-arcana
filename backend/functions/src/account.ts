import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { endMembership, stripeKey } from "./billing";
import { forgetFriend } from "./friends";
import { forgetGroups } from "./groups";
import { isOwner, requireMember } from "./members";
import { forgetPublished } from "./published";

// Deletes the person's account and everything they saved, for good. The site
// asks for their password first, which makes the login recent.
export const deleteAccount = onCall({ secrets: [stripeKey], maxInstances: 5, timeoutSeconds: 120 }, async (request): Promise<void> => {
  const uid = requireMember(request);
  const loggedInAt = (request.auth?.token.auth_time ?? 0) * 1000;
  if (Date.now() - loggedInAt > 5 * 60 * 1000) {
    throw new HttpsError("unauthenticated", "Please enter your password again.");
  }
  if (isOwner(uid)) {
    throw new HttpsError("permission-denied", "The owner's account keeps the site running, so it can't be deleted here.");
  }
  // First, so nobody is left paying for an account that's gone.
  await endMembership(uid);
  await forgetFriend(uid);
  await forgetGroups(uid);
  await forgetPublished(uid);
  const db = getFirestore();
  await db.recursiveDelete(db.doc(`users/${uid}`));
  // Last, so the person can try again if something above fails.
  await getAuth().deleteUser(uid);
});
