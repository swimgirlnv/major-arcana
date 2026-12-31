import { FieldValue, getFirestore } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { FREE_READINGS, PAID_KEYS, PAID_LEVELS, PaidKey } from "./levels";
import { MemberId, requireMember } from "./members";
import { Membership, membershipRef } from "./memberships";

// Every call to Claude costs money. Each person has a number of readings a
// month, from their level. People on the free level also share this many a day
// (UTC), so a crowd of new accounts can't run up a bill.
const DAILY_FREE_READINGS_TOTAL = 200;

// Months start at midnight here, wherever the person is.
const HOME = "America/Los_Angeles";

// Such as "2027-01".
const monthOf = (date: Date) => date.toLocaleDateString("en-CA", { timeZone: HOME }).slice(0, 7);

// When the next month starts, in milliseconds.
function nextMonth(now: Date): number {
  const [year, month] = monthOf(now).split("-").map(Number);
  // Midnight there is 7:00 or 8:00 UTC, depending on daylight saving time.
  const early = Date.UTC(year, month, 1, 7);
  return monthOf(new Date(early)) === monthOf(now) ? early + 60 * 60 * 1000 : early;
}

function countRefs(uid: MemberId) {
  const db = getFirestore();
  const now = new Date();
  return [
    membershipRef(uid),
    db.doc(`readingCounts/${monthOf(now)}/users/${uid}`),
    db.doc(`readingCounts/${now.toISOString().slice(0, 10)}`),
  ] as const;
}

const limitOf = (level: PaidKey | null) => (level ? PAID_LEVELS[level].readings : FREE_READINGS);

// Counts one reading against the limits and does the work. Throws without doing
// it when they are used up. If the work fails, the person gets the reading back.
// The free total isn't given back, so failures can't cost without end.
export async function spendReading<T>(uid: MemberId, work: () => Promise<T>): Promise<T> {
  const [memberRef, userRef, totalRef] = countRefs(uid);
  await getFirestore().runTransaction(async (tx) => {
    const [member, user, total] = await tx.getAll(memberRef, userRef, totalRef);
    const level = (member.data() as Membership | undefined)?.level ?? null;
    const userCount = user.get("count") ?? 0;
    const totalCount = total.get("count") ?? 0;
    if (userCount >= limitOf(level)) {
      throw new HttpsError("resource-exhausted", "You've used all your readings for this month.");
    }
    if (!level && totalCount >= DAILY_FREE_READINGS_TOTAL) {
      throw new HttpsError("resource-exhausted", "The spirits are resting. Please come back tomorrow.");
    }
    tx.set(userRef, { count: userCount + 1 });
    if (!level) tx.set(totalRef, { count: totalCount + 1 });
  });

  try {
    return await work();
  } catch (error) {
    await userRef.update({ count: FieldValue.increment(-1) })
      .catch((reason) => logger.error("Couldn't give a reading back", reason));
    throw error;
  }
}

type Allowance = {
  // Readings left this month.
  left: number;
  limit: number;
  // When the count starts over, in milliseconds.
  resetsAt: number;
  // The free readings that everyone shares are used up for today.
  resting: boolean;
  // What the person pays for, or null on the free level.
  level: PaidKey | null;
  // When they pay again, or when their level ends if they cancelled.
  renewsAt: number | null;
  ending: boolean;
  // Their last payment didn't go through.
  unpaid: boolean;
  // Everything they can choose from.
  freeReadings: number;
  levels: { key: PaidKey; price: number; interval: string; readings: number }[];
};

// What the person has, and what they could have.
export const getAllowance = onCall({ maxInstances: 5 }, async (request): Promise<Allowance> => {
  const uid = requireMember(request);
  const [member, user, total] = await getFirestore().getAll(...countRefs(uid));
  const { level = null, renewsAt = null, ending = false, unpaid = false } =
    (member.data() ?? {}) as Partial<Membership>;
  const limit = limitOf(level);
  return {
    left: Math.max(0, limit - (user.get("count") ?? 0)),
    limit,
    resetsAt: nextMonth(new Date()),
    resting: !level && (total.get("count") ?? 0) >= DAILY_FREE_READINGS_TOTAL,
    level,
    renewsAt,
    ending,
    unpaid,
    freeReadings: FREE_READINGS,
    levels: PAID_KEYS.map((key) => ({ key, ...PAID_LEVELS[key] })),
  };
});
