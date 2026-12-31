import { useEffect, useSyncExternalStore } from 'react';
import { FirebaseError } from 'firebase/app';
import { collection, getDocs, query, where } from 'firebase/firestore/lite';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../firebase';
import { LINK_ORIGIN } from './links';
import { keepSigns, SharedSigns } from './profile';

// backend/functions/src/friends.ts keeps the lists and has the same limits.
export const MAX_PICKED = 5;
export const MAX_LINK_NAME_LENGTH = 60;

export type Friend = {
  uid: string;
  name: string;
  // Whether each of you lets the other compare signs.
  iShare: boolean;
  theyShare: boolean;
};

type Asker = { uid: string; name: string };

export type FriendList = {
  friends: Friend[];
  // Links that nobody has used yet, newest first.
  links: { code: string; name: string; sharesStars: boolean; createdAt: number }[];
  // Requests that wait for this person, and ones that they sent, newest first.
  received: Asker[];
  sent: Asker[];
  // Whether others can find them by name.
  findable: boolean;
};

type Change =
  | { action: 'get' }
  | { action: 'link'; name: string; sharesStars: boolean }
  | { action: 'off'; code: string }
  | { action: 'share'; friend: string; sharesStars: boolean }
  | { action: 'remove' | 'request' | 'accept' | 'decline' | 'cancel'; friend: string }
  | { action: 'findable'; findable: boolean };

const callManageFriends = httpsCallable<Change, FriendList>(functions, 'manageFriends');

export async function manageFriends(change: Change): Promise<FriendList> {
  if ('sharesStars' in change && change.sharesStars) await keepSigns();
  const { data } = await callManageFriends(change);
  setWaiting(data.received.length);
  return data;
}

export type Person = {
  uid: string;
  name: string;
  // When they joined, in milliseconds.
  since: number;
  state: 'none' | 'friends' | 'sent' | 'received';
};

const callFindPeople = httpsCallable<{ name: string }, { people: Person[] }>(functions, 'findPeople');

export const findPeople = async (name: string) => (await callFindPeople({ name })).data.people;

// How many requests wait for the person, for the menu and the home page.
let waiting = 0;
const listeners = new Set<() => void>();

function setWaiting(count: number) {
  waiting = count;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useWaitingRequests = () => useSyncExternalStore(subscribe, () => waiting);

async function countWaiting() {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  try {
    const { docs } = await getDocs(query(
      collection(db, 'friendRequests'),
      where('to', '==', uid),
      where('status', '==', 'waiting'),
      where('cancelled', '==', false),
    ));
    if (auth.currentUser?.uid === uid) setWaiting(docs.length);
  } catch (error) {
    // The site works without the number.
    console.error(error);
  }
}

// Keeps the count right while the site is open. For one component only.
export function useWaitingUpdates() {
  useEffect(() => {
    void countWaiting();
    const handleReturn = () => {
      if (document.visibilityState === 'visible') void countWaiting();
    };
    document.addEventListener('visibilitychange', handleReturn);
    return () => {
      document.removeEventListener('visibilitychange', handleReturn);
      // Someone else may log in next.
      setWaiting(0);
    };
  }, []);
}

// The code goes after the #, which browsers don't send to the web server.
export const friendLink = (code: string) => `${LINK_ORIGIN}/friends/add#${code}`;

export type LinkState = { state: 'new' | 'yours' | 'friends' | 'gone'; uid?: string; name?: string };

export const checkFriendLink = httpsCallable<{ code: string }, LinkState>(functions, 'checkFriendLink');

const callAcceptFriend = httpsCallable<{ code: string; sharesStars: boolean }, { uid: string }>(functions, 'acceptFriend');

export async function acceptFriend(code: string, sharesStars: boolean): Promise<void> {
  if (sharesStars) await keepSigns();
  await callAcceptFriend({ code, sharesStars });
}

export type FriendStars = {
  uid: string;
  name: string;
  state: 'ready' | 'private' | 'none';
  signs?: SharedSigns;
  rising?: string;
  inReadings?: boolean;
};

const callGetFriendStars = httpsCallable<{ friends: string[]; romantic: boolean }, { friends: FriendStars[] }>(
  functions,
  'getFriendStars',
);

export const getFriendStars = async (friends: string[], romantic = false) =>
  (await callGetFriendStars({ friends, romantic })).data.friends;

// The backend writes its messages for the person, except when it breaks.
export function friendProblem(error: unknown): string {
  return error instanceof FirebaseError && error.code.startsWith('functions/') && error.code !== 'functions/internal'
    // Firebase adds the kind of error to the end, such as " [429]".
    ? error.message.replace(/ \[\d+\]$/, '')
    : 'Something went wrong. Please try again.';
}

// Such as "Ana, Ben and Cy".
export function listNames(names: string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}
