import { useEffect, useSyncExternalStore } from 'react';
import { httpsCallable } from 'firebase/functions';
import { auth, functions } from '../firebase';
import type { Level, LevelKey } from './levels';

// backend/functions/src/allowance.ts does the counting.
export type Allowance = {
  // Readings left this month.
  left: number;
  limit: number;
  // When the count starts over, in milliseconds.
  resetsAt: number;
  // The free readings that everyone shares are used up for today.
  resting: boolean;
  // What the person pays for, or null on the free level.
  level: LevelKey | null;
  // When they pay again, or when their level ends if they cancelled.
  renewsAt: number | null;
  ending: boolean;
  // Their last payment didn't go through.
  unpaid: boolean;
  // Everything they can choose from.
  freeReadings: number;
  levels: Level[];
};

const callGetAllowance = httpsCallable<void, Allowance>(functions, 'getAllowance');

let allowance: Allowance | undefined;
// Whose it is, since someone else can log in without reloading the page.
let owner: string | undefined;
let latestCall = 0;
const listeners = new Set<() => void>();

function setAllowance(next: Allowance | undefined) {
  allowance = next;
  listeners.forEach((listener) => listener());
}

// Call after anything that uses up a reading. Never throws, because the site
// works without the number.
export async function refreshAllowance(): Promise<Allowance | undefined> {
  const uid = auth.currentUser?.uid;
  const call = ++latestCall;
  if (uid !== owner) {
    owner = uid;
    setAllowance(undefined);
  }
  if (!uid) return undefined;
  try {
    const { data } = await callGetAllowance();
    if (call === latestCall) setAllowance(data);
  } catch (error) {
    console.error(error);
    // An old number would be wrong, so show none.
    if (call === latestCall) setAllowance(undefined);
  }
  return allowance;
}

// Does something that uses up a reading, then updates the number.
export async function withReading<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } finally {
    void refreshAllowance();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Undefined until it has loaded, or if it didn't.
export function useAllowance(): Allowance | undefined {
  return useSyncExternalStore(subscribe, () => allowance);
}

// Keeps the number right while the site is open. For one component only.
export function useAllowanceUpdates() {
  useEffect(() => {
    void refreshAllowance();
    // Someone can come back to a tab from last month.
    const handleReturn = () => {
      if (document.visibilityState === 'visible' && (!allowance || Date.now() >= allowance.resetsAt)) {
        void refreshAllowance();
      }
    };
    document.addEventListener('visibilitychange', handleReturn);
    return () => document.removeEventListener('visibilitychange', handleReturn);
  }, []);
}

// Such as "February 1".
export const dayText = (time: number) =>
  new Date(time).toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
