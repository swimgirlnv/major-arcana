import { collection, doc, getDoc, getDocs, query, Timestamp, where } from 'firebase/firestore/lite';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../firebase';
import { withReading } from './allowance';
import type { ReaderKey } from './readers';

// Spreads for friends to do together: a card for each person, then a few for
// the group. The keys and the number of shared cards must match
// backend/functions/src/groups.ts.
export const GROUP_SPREADS = {
  theCircle: {
    title: 'The Circle',
    card: 21,
    tile: 'Who brings what, and what holds you all together.',
    own: (name: string) => `What ${name} brings`,
    shared: ['What Holds You Together', "What's Coming for You All"],
  },
  nextAdventure: {
    title: 'The Next Adventure',
    card: 7,
    tile: 'A trip, a party, a terrible idea. See how it goes.',
    own: (name: string) => `${name}'s part in it`,
    shared: ['Where It Leads', 'The Plot Twist', "The Story You'll Tell"],
  },
  showUp: {
    title: 'Show Up',
    card: 8,
    tile: 'What each of you could use, and how to be there.',
    own: (name: string) => `What ${name} could use`,
    shared: ['How to Show Up', 'Something to Celebrate'],
  },
};
export type GroupKey = keyof typeof GROUP_SPREADS;
export const GROUP_KEYS = Object.keys(GROUP_SPREADS) as GroupKey[];

export type GroupCard = { id: number; reversed: boolean };

// Stored at groupSpreads/{id}, which only the backend can change.
export type Group = {
  id: string;
  spread: GroupKey;
  // Who started it.
  by: string;
  people: { uid: string; name: string }[];
  question: string;
  reader: ReaderKey;
  // By position, for the cards that have been turned.
  cards: Record<string, GroupCard>;
  // Has [1], [2] and so on for people's names. See readingText.
  reading: string;
  createdAt: Date;
};

const toGroup = (id: string, data: Record<string, unknown>) =>
  ({ ...data, id, createdAt: (data.createdAt as Timestamp).toDate() }) as Group;

// Newest first.
export async function listGroups(): Promise<Group[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not logged in');
  const { docs } = await getDocs(query(collection(db, 'groupSpreads'), where('members', 'array-contains', uid)));
  return docs
    .map((found) => toGroup(found.id, found.data()))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// Null when it's gone or the person isn't in it, which look the same from here.
export async function getGroup(id: string): Promise<Group | null> {
  try {
    const found = await getDoc(doc(db, 'groupSpreads', id));
    const data = found.data();
    return data ? toGroup(id, data) : null;
  } catch (error) {
    if ((error as { code?: string }).code === 'permission-denied') return null;
    throw error;
  }
}

export function positionsOf({ spread, people }: Pick<Group, 'spread' | 'people'>): string[] {
  const { own, shared } = GROUP_SPREADS[spread];
  return [...people.map(({ name }) => own(name)), ...shared];
}

// Puts the names in here, because Claude writes the reading without them.
export const readingText = ({ reading, people }: Group) =>
  reading.replace(/\[(\d+)\]/g, (tag, number) => people[Number(number) - 1]?.name ?? tag);

const callStartGroup = httpsCallable<
  { spread: GroupKey; friends: string[]; question?: string; reader: ReaderKey },
  { id: string }
>(functions, 'startGroup');
const callTurnGroupCard = httpsCallable<{ id: string; position: number }, GroupCard>(functions, 'turnGroupCard');
const callReadGroup = httpsCallable<{ id: string }, void>(functions, 'readGroup', { timeout: 120_000 });
const callLeaveGroup = httpsCallable<{ id: string }, void>(functions, 'leaveGroup');

export const startGroup = async (request: { spread: GroupKey; friends: string[]; question?: string; reader: ReaderKey }) =>
  (await callStartGroup(request)).data.id;

export const turnGroupCard = async (id: string, position: number) => (await callTurnGroupCard({ id, position })).data;

export const readGroup = (id: string) => withReading(callReadGroup({ id }));

export const leaveGroup = async (id: string) => {
  await callLeaveGroup({ id });
};
