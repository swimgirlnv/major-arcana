import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore/lite';
import { auth, db } from '../firebase';
import { LINK_ORIGIN } from './links';

// A spread without its question or cards. Saved ones are stored at
// users/{uid}/spreads/{id}. backend/firestore.rules lists the allowed fields,
// so change both together.
export type Layout = {
  // Blank when a shared spread has no name. Saved ones always have one.
  name: string;
  // What each spot stands for. Blank for a spot that wasn't described.
  positions: string[];
};

// What to call each spot, counting the ones that weren't described.
export const nameSpots = (positions: string[]) => positions.map((position, i) => position.trim() || `Card ${i + 1}`);

export type SavedSpread = Layout & { id: string };

// The backend has the same limits, in spreads.ts and firestore.rules.
export const MAX_NAME_LENGTH = 40;
export const MAX_SPOTS = 22;
export const MAX_POSITION_LENGTH = 100;

const MAX_LISTED = 100;

function mySpreads() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not logged in');
  return collection(db, 'users', uid, 'spreads');
}

// Returns the newest first.
export async function listSpreads(): Promise<SavedSpread[]> {
  const { docs } = await getDocs(query(mySpreads(), orderBy('createdAt', 'desc'), limit(MAX_LISTED)));
  return docs.map((snapshot) => {
    const { name, positions } = snapshot.data() as Layout;
    return { id: snapshot.id, name, positions };
  });
}

export async function addSpread({ name, positions }: Layout): Promise<SavedSpread> {
  const ref = doc(mySpreads());
  await setDoc(ref, { name, positions, createdAt: serverTimestamp() });
  return { id: ref.id, name, positions };
}

export async function updateSpread({ id, name, positions }: SavedSpread): Promise<void> {
  await updateDoc(doc(mySpreads(), id), { name, positions });
}

export async function deleteSpread(id: string): Promise<void> {
  await deleteDoc(doc(mySpreads(), id));
}

export const sameLayout = (a: Layout, b: Layout) =>
  a.name === b.name && a.positions.length === b.positions.length && a.positions.every((p, i) => p === b.positions[i]);

// A shared spread travels in the link itself, after the #, so nothing about it
// or the person is stored for others to read.
export function shareLink({ name, positions }: Layout): string {
  const params = new URLSearchParams(positions.map((position) => ['card', position]));
  if (name) params.set('name', name);
  // Last, because chat apps can drop a full stop from the end of a link.
  params.set('shared', '1');
  return `${LINK_ORIGIN}/build#${params}`;
}

// Anyone can write a link, so this keeps only what fits the limits.
export function readShareLink(hash: string): Layout | undefined {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  if (!params.has('shared')) return undefined;
  const clean = (text: string, max: number) => text.replace(/\s+/g, ' ').trim().slice(0, max);
  const positions = params.getAll('card').slice(0, MAX_SPOTS).map((position) => clean(position, MAX_POSITION_LENGTH));
  if (!positions.some(Boolean)) return undefined;
  return { name: clean(params.get('name') ?? '', MAX_NAME_LENGTH), positions };
}
