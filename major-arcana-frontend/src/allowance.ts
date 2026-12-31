import { useEffect, useSyncExternalStore } from 'react';
import { httpsCallable } from 'firebase/functions';
import { auth, functions } from '../firebase';

// backend/functions/src/allowance.ts does the counting.
export type Allowance = {
  // Readings left today.
  left: number;
  limit: number;
  // When the count starts over, in milliseconds.
  resetsAt: number;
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
export async function refreshAllowance(): Promise<void> {
  const uid = auth.currentUser?.uid;
  const call = ++latestCall;
  if (uid !== owner) {
    owner = uid;
    setAllowance(undefined);
  }
  if (!uid) return;
  try {
    const { data } = await callGetAllowance();
    if (call === latestCall) setAllowance(data);
  } catch (error) {
    console.error(error);
    // An old number would be wrong, so show none.
    if (call === latestCall) setAllowance(undefined);
  }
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
    // Someone can come back to a tab from yesterday.
    const handleReturn = () => {
      if (document.visibilityState === 'visible' && (!allowance || Date.now() >= allowance.resetsAt)) {
        void refreshAllowance();
      }
    };
    document.addEventListener('visibilitychange', handleReturn);
    return () => document.removeEventListener('visibilitychange', handleReturn);
  }, []);
}

// When there will be more, such as "at 4:00 PM" or "tomorrow at 1:00 AM".
export function resetTime({ resetsAt }: Allowance): string {
  const resets = new Date(resetsAt);
  const time = resets.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return resets.toDateString() === new Date().toDateString() ? `at ${time}` : `tomorrow at ${time}`;
}
