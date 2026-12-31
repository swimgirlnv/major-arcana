import {
  collection,
  doc,
  documentId,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore/lite';
import { auth, db } from '../firebase';

// The card of the day. Each pull is stored at users/{uid}/dailyPulls/{date},
// so there can be only one a day. backend/firestore.rules lists the allowed
// fields, so change both together.
export type DailyPull = {
  // YYYY-MM-DD, in the person's own time zone when they pulled the card.
  date: string;
  // Look up the rest of the card in cards.ts by its id.
  card: { id: number; reversed: boolean };
  // How many days in a row they had pulled a card, counting this one.
  streak: number;
};

function pulls() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not logged in');
  return collection(db, 'users', uid, 'dailyPulls');
}

// The date in the person's time zone, `offset` days from today.
export function localDate(offset = 0): string {
  const now = new Date();
  // Noon, so that a clock change can't move it to another day.
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}

// Returns the pulls from `since` on, or every pull, oldest first.
export async function listDailyPulls(since?: string): Promise<DailyPull[]> {
  const { docs } = await getDocs(query(
    pulls(),
    ...(since ? [where(documentId(), '>=', since)] : []),
    orderBy(documentId()),
  ));
  return docs.map((snapshot) => {
    const { card, streak } = snapshot.data() as Omit<DailyPull, 'date'>;
    return { date: snapshot.id, card, streak };
  });
}

// Fails if that day already has a card.
export async function saveDailyPull({ date, card, streak }: DailyPull): Promise<void> {
  await setDoc(doc(pulls(), date), { card, streak, createdAt: serverTimestamp() });
}
