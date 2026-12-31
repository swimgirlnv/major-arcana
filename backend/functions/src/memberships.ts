import { getFirestore } from "firebase-admin/firestore";
import type { PaidKey } from "./levels";

// What someone pays for, copied from Stripe by billing.ts. Only the backend can
// read or change it.
export type Membership = {
  // Their customer id in Stripe, and whether it's from live or test mode. The
  // two modes don't share customers.
  customer: string;
  live: boolean;
  // Null when they pay for nothing.
  level: PaidKey | null;
  // In milliseconds. Null without a level.
  renewsAt: number | null;
  // They cancelled, and keep the level until renewsAt.
  ending: boolean;
  // Stripe couldn't charge them, so they are on the free level until they pay.
  unpaid: boolean;
};

export const memberships = () => getFirestore().collection("memberships");

export const membershipRef = (uid: string) => memberships().doc(uid);
