import { FirebaseError } from 'firebase/app';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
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

export type FriendList = {
  friends: Friend[];
  // Links that nobody has used yet, newest first.
  links: { code: string; name: string; sharesStars: boolean; createdAt: number }[];
};

type Change =
  | { action: 'get' }
  | { action: 'link'; name: string; sharesStars: boolean }
  | { action: 'off'; code: string }
  | { action: 'share'; friend: string; sharesStars: boolean }
  | { action: 'remove'; friend: string };

const callManageFriends = httpsCallable<Change, FriendList>(functions, 'manageFriends');

export async function manageFriends(change: Change): Promise<FriendList> {
  if ('sharesStars' in change && change.sharesStars) await keepSigns();
  return (await callManageFriends(change)).data;
}

// The code goes after the #, which browsers don't send to the web server.
export const friendLink = (code: string) => `${window.location.origin}/friends/add#${code}`;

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
