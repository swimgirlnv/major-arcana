import type { User } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
import { LINK_ORIGIN } from './links';

// The site is invite-only. backend/functions/src/members.ts decides who gets in
// and marks them as a member in their login token.

export type Access = {
  member: boolean;
  // Can manage the invite link.
  owner: boolean;
  // Became a member just now.
  isNew: boolean;
};

const callJoin = httpsCallable<{ code: string }, { joined: boolean }>(functions, 'join');

export const checkInvite = httpsCallable<{ code: string }, { valid: boolean; used: boolean }>(functions, 'checkInvite');

export type Invites = {
  // Links that nobody has used yet, newest first.
  waiting: { code: string; name: string; createdAt: number }[];
  // The first link, which any number of people can use. Null once it's off.
  shared: { code: string; joined: number } | null;
  // Everyone else on the site, newest first.
  people: Member[];
};

export type Member = { uid: string; name?: string; email: string; joinedAt: number; via: 'link' | 'shared' | 'early' };

// The backend has the same limit, in members.ts.
export const MAX_INVITE_NAME_LENGTH = 60;

type InviteRequest = { action: 'get' } | { action: 'new'; name: string } | { action: 'off'; code: string };

export const manageInvite = httpsCallable<InviteRequest, Invites>(
  functions,
  'manageInvite',
);

// The code goes after the #, which browsers don't send to the web server.
export const inviteLink = (code: string) => `${LINK_ORIGIN}/join#${code}`;

// Reads the person's login token. If it doesn't make them a member, asks the
// backend to let them in, with the code if they have one.
export async function getAccess(user: User, code: string): Promise<Access> {
  let { claims } = await user.getIdTokenResult();
  const isNew = claims.member !== true;
  if (isNew) {
    const { data } = await callJoin({ code });
    if (!data.joined) return { member: false, owner: false, isNew: false };
    ({ claims } = await user.getIdTokenResult(true));
  }
  return { member: claims.member === true, owner: claims.owner === true, isNew };
}
