import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  QueryDocumentSnapshot,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
} from 'firebase/firestore/lite';
import { auth, db } from '../firebase';

// Readings are stored at users/{uid}/readings/{id}. backend/firestore.rules
// lists the allowed fields, so change both together.
export type FollowUp = { question: string; answer: string };

export type NewEntry = {
  spread: string;
  title: string;
  // The heading over each card, in the same order as `cards`.
  positions: string[];
  // Look up the rest of a card in cards.ts by its id.
  cards: { id: number; reversed: boolean }[];
  reading: string;
  // Both are missing on older readings. The question is left out when blank.
  question?: string;
  // A key of READERS in readers.ts.
  reader?: string;
  // What the person asked their reader afterwards. Left out when there is none.
  chat?: FollowUp[];
};

// A saved horoscope is an entry with this as its spread, and no cards.
export const HOROSCOPE = 'horoscope';

export type JournalEntry = NewEntry & {
  id: string;
  notes: string;
  createdAt: Date;
};

// backend/firestore.rules has the same limit.
export const MAX_NOTES_LENGTH = 10_000;

// How many follow-up questions a reading can have. backend/firestore.rules and
// backend/functions/src/followUp.ts have the same limit.
export const MAX_FOLLOW_UPS = 5;

const PAGE_SIZE = 24;

function readings() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not logged in');
  return collection(db, 'users', uid, 'readings');
}

function toEntry(snapshot: QueryDocumentSnapshot): JournalEntry {
  const data = snapshot.data();
  return {
    ...(data as NewEntry & { notes: string }),
    id: snapshot.id,
    createdAt: (data.createdAt as Timestamp).toDate(),
  };
}

export function newEntryId(): string {
  return doc(readings()).id;
}

// The same horoscope always gets the same id, so it can be in the journal only
// once. One written again after the birth details changed gets its own.
export function horoscopeId(date: string, text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return `horoscope-${date}-${hash.toString(36)}`;
}

// Splits off the suggestion that a horoscope ends with. It's missing when the
// horoscope puts it another way.
export function splitHoroscope(text: string): { sky: string; tryThis?: string } {
  const match = /\s*\btry this(?: today)?:\s*/i.exec(text);
  if (!match || match.index === 0) return { sky: text };
  const tryThis = text.slice(match.index + match[0].length).trim();
  if (!tryThis) return { sky: text };
  return { sky: text.slice(0, match.index), tryThis: tryThis[0].toUpperCase() + tryThis.slice(1) };
}

// The cards to picture an entry with. Horoscopes have none of their own, so
// they get the Sun, Moon and Star from the top of My Stars.
export function picturedCards({ spread, cards }: NewEntry): NewEntry['cards'] {
  return spread === HOROSCOPE ? [19, 18, 17].map((id) => ({ id, reversed: false })) : cards;
}

export async function saveEntry(id: string, entry: NewEntry): Promise<void> {
  await setDoc(doc(readings(), id), { ...entry, notes: '', createdAt: serverTimestamp() });
}

// Returns one page of entries, newest first, starting after `last`.
export async function listEntries(last?: QueryDocumentSnapshot, pageSize = PAGE_SIZE) {
  const { docs } = await getDocs(query(
    readings(),
    orderBy('createdAt', 'desc'),
    ...(last ? [startAfter(last)] : []),
    limit(pageSize + 1),
  ));
  const page = docs.slice(0, pageSize);
  return {
    entries: page.map(toEntry),
    // Pass this back in to get the next page. Undefined on the last page.
    next: docs.length > pageSize ? page[page.length - 1] : undefined,
  };
}

// Returns every entry, newest first.
export async function listAllEntries(): Promise<JournalEntry[]> {
  const { docs } = await getDocs(query(readings(), orderBy('createdAt', 'desc')));
  return docs.map(toEntry);
}

export async function getEntry(id: string): Promise<JournalEntry | null> {
  const snapshot = await getDoc(doc(readings(), id));
  return snapshot.exists() ? toEntry(snapshot) : null;
}

export async function saveNotes(id: string, notes: string): Promise<void> {
  await updateDoc(doc(readings(), id), { notes });
}

export async function saveChat(id: string, chat: FollowUp[]): Promise<void> {
  await updateDoc(doc(readings(), id), { chat });
}

export async function deleteEntry(id: string): Promise<void> {
  await deleteDoc(doc(readings(), id));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
