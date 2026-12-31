import { FieldValue, getFirestore } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { MemberId, requireMember } from "./members";

// Every call to Claude costs money, so both limits reset daily (UTC).
const DAILY_READINGS_PER_USER = 20;
const DAILY_READINGS_TOTAL = 200;

const DAY = 24 * 60 * 60 * 1000;

function countRefs(uid: MemberId) {
  const db = getFirestore();
  const day = new Date().toISOString().slice(0, 10);
  return [db.doc(`readingCounts/${day}/users/${uid}`), db.doc(`readingCounts/${day}`)] as const;
}

// Counts one reading against the daily limits and does the work. Throws without
// doing it when they are used up. If the work fails, the person gets the
// reading back. The total isn't given back, so failures can't cost without end.
export async function spendReading<T>(uid: MemberId, work: () => Promise<T>): Promise<T> {
  const db = getFirestore();
  const [userRef, totalRef] = countRefs(uid);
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

  try {
    return await work();
  } catch (error) {
    await userRef.update({ count: FieldValue.increment(-1) })
      .catch((reason) => logger.error("Couldn't give a reading back", reason));
    throw error;
  }
}

// resetsAt is in milliseconds, for the site to show in the person's own time.
type Allowance = { left: number; limit: number; resetsAt: number };

// How many readings the person has left today.
export const getAllowance = onCall({ maxInstances: 5 }, async (request): Promise<Allowance> => {
  const uid = requireMember(request);
  const [user, total] = await getFirestore().getAll(...countRefs(uid));
  const left = Math.min(
    DAILY_READINGS_PER_USER - (user.get("count") ?? 0),
    DAILY_READINGS_TOTAL - (total.get("count") ?? 0),
  );
  return {
    left: Math.max(0, left),
    limit: DAILY_READINGS_PER_USER,
    resetsAt: (Math.floor(Date.now() / DAY) + 1) * DAY,
  };
});
