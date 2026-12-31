import { randomBytes } from "node:crypto";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { SIGNS } from "./astrology";
import { MemberId, requireMember } from "./members";

// Friends are two members who both said yes: one made a link for the other,
// who opened it and agreed. Each side has a document at
// users/{uid}/friends/{friend uid}, as { since, sharesStars }. `sharesStars` is
// that person's own choice to let the friend compare signs with them. Only
// this backend can reach these, so nobody can add themself to someone's list.
const friendRef = (uid: string, friend: string) => getFirestore().doc(`users/${uid}/friends/${friend}`);

// A link that makes one friend, as { by, name, sharesStars, createdAt }. It's
// deleted once it's used.
const links = () => getFirestore().collection("friendLinks");

// The site has the same limit, in friends.ts.
const MAX_LABEL_LENGTH = 60;
const MAX_NAME_LENGTH = 40;
const MAX_FRIENDS = 100;
const MAX_LINKS = 20;
const LINK_LASTS_MS = 30 * 24 * 60 * 60 * 1000;
export const MAX_PICKED = 5;

const isOld = (createdAt: Timestamp) => Date.now() - createdAt.toMillis() > LINK_LASTS_MS;

// What each person calls themself, or "" when they haven't said. An account
// that's gone is left out.
export async function namesOf(uids: string[]): Promise<Map<string, string>> {
  if (uids.length === 0) return new Map();
  const db = getFirestore();
  const [{ users }, profiles] = await Promise.all([
    getAuth().getUsers(uids.map((uid) => ({ uid }))),
    db.getAll(...uids.map((uid) => db.doc(`users/${uid}/profile/astrology`))),
  ]);
  const saved = new Map(uids.map((uid, i) => [uid, profiles[i].get("name") as string | undefined]));
  return new Map(users.map(({ uid, displayName }) => [
    uid,
    (displayName || saved.get(uid) || "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH),
  ]));
}

async function requireName(uid: MemberId): Promise<string> {
  const name = (await namesOf([uid])).get(uid);
  if (!name) throw new HttpsError("failed-precondition", "Please say what your friends call you first.");
  return name;
}

function parseLinkCode(value: unknown): string {
  if (typeof value !== "string" || !/^[0-9a-f]{24}$/.test(value)) {
    throw new HttpsError("invalid-argument", "That isn't a friend link.");
  }
  return value;
}

// User ids go into document paths, so nothing with a slash gets through.
function parseUid(value: unknown): string {
  if (typeof value !== "string" || !/^[\w-]{1,128}$/.test(value)) {
    throw new HttpsError("invalid-argument", "That isn't one of your friends.");
  }
  return value;
}

export function parseFriends(value: unknown): string[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_PICKED || new Set(value).size !== value.length) {
    throw new HttpsError("invalid-argument", `Pick 1 to ${MAX_PICKED} friends.`);
  }
  return value.map(parseUid);
}

type Friends = {
  // By name.
  friends: { uid: string; name: string; iShare: boolean; theyShare: boolean }[];
  // Links that nobody has used yet, newest first.
  links: { code: string; name: string; sharesStars: boolean; createdAt: number }[];
};

async function listFriends(uid: MemberId): Promise<Friends> {
  const db = getFirestore();
  const [mine, waiting] = await Promise.all([
    db.collection(`users/${uid}/friends`).get(),
    links().where("by", "==", uid).get(),
  ]);
  const uids = mine.docs.map(({ id }) => id);
  const [names, theirs] = await Promise.all([
    namesOf(uids),
    uids.length ? db.getAll(...uids.map((friend) => friendRef(friend, uid))) : [],
  ]);
  return {
    friends: mine.docs
      .map((doc, i) => ({
        uid: doc.id,
        name: names.get(doc.id) || "A friend",
        iShare: doc.get("sharesStars") === true,
        theyShare: theirs[i].get("sharesStars") === true,
      }))
      .filter((friend) => names.has(friend.uid))
      .sort((a, b) => a.name.localeCompare(b.name)),
    links: waiting.docs
      .filter((doc) => !isOld(doc.get("createdAt")))
      .map((doc) => ({
        code: doc.id,
        name: doc.get("name") as string,
        sharesStars: doc.get("sharesStars") as boolean,
        createdAt: (doc.get("createdAt") as Timestamp).toMillis(),
      }))
      .sort((a, b) => b.createdAt - a.createdAt),
  };
}

function parseLabel(value: unknown): string {
  const name = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  if (!name || name.length > MAX_LABEL_LENGTH) {
    throw new HttpsError("invalid-argument", "Please say who the link is for.");
  }
  return name;
}

async function makeLink(uid: MemberId, name: string, sharesStars: boolean): Promise<void> {
  await requireName(uid);
  const { docs } = await links().where("by", "==", uid).get();
  const old = docs.filter((doc) => isOld(doc.get("createdAt")));
  await Promise.all(old.map(({ ref }) => ref.delete()));
  if (docs.length - old.length >= MAX_LINKS) {
    throw new HttpsError("resource-exhausted", "You have a lot of links waiting. Turn one off to make another.");
  }
  await links().doc(randomBytes(12).toString("hex")).create({
    by: uid,
    name,
    sharesStars,
    createdAt: FieldValue.serverTimestamp(),
  });
}

// Everything a person can do to their own list. Each answers with the whole list.
export const manageFriends = onCall({ maxInstances: 5 }, async (request): Promise<Friends> => {
  const uid = requireMember(request);
  const { action, name, code, friend, sharesStars } = (request.data ?? {}) as Record<string, unknown>;

  if (action === "link") {
    await makeLink(uid, parseLabel(name), sharesStars === true);
  } else if (action === "off") {
    const ref = links().doc(parseLinkCode(code));
    if ((await ref.get()).get("by") === uid) await ref.delete();
  } else if (action === "share") {
    const ref = friendRef(uid, parseUid(friend));
    await getFirestore().runTransaction(async (tx) => {
      if ((await tx.get(ref)).exists) tx.update(ref, { sharesStars: sharesStars === true });
    });
  } else if (action === "remove") {
    const other = parseUid(friend);
    await getFirestore().batch().delete(friendRef(uid, other)).delete(friendRef(other, uid)).commit();
  } else if (action !== "get") {
    throw new HttpsError("invalid-argument", "That isn't something you can do to your friends.");
  }
  return listFriends(uid);
});

type LinkState = { state: "new" | "yours" | "friends" | "gone"; uid?: string; name?: string };

// Says who a friend link is from, before the person agrees.
export const checkFriendLink = onCall({ maxInstances: 5 }, async (request): Promise<LinkState> => {
  const uid = requireMember(request);
  const link = await links().doc(parseLinkCode(request.data?.code)).get();
  if (!link.exists || isOld(link.get("createdAt"))) return { state: "gone" };
  const by = link.get("by") as string;
  if (by === uid) return { state: "yours" };
  const [names, mine] = await Promise.all([namesOf([by]), friendRef(uid, by).get()]);
  if (!names.has(by)) return { state: "gone" };
  return { state: mine.exists ? "friends" : "new", uid: by, name: names.get(by) || "A friend" };
});

// Agrees to a friend link, which uses it up.
export const acceptFriend = onCall({ maxInstances: 5 }, async (request): Promise<{ uid: string }> => {
  const uid = requireMember(request);
  const { code, sharesStars } = (request.data ?? {}) as Record<string, unknown>;
  const ref = links().doc(parseLinkCode(code));
  await requireName(uid);

  const db = getFirestore();
  return db.runTransaction(async (tx) => {
    const link = await tx.get(ref);
    if (!link.exists || isOld(link.get("createdAt"))) {
      throw new HttpsError("not-found", "This link has been used or has expired. Ask your friend for a new one.");
    }
    const by = link.get("by") as string;
    if (by === uid) throw new HttpsError("invalid-argument", "This is your own link. Send it to a friend.");
    const [mine, ...counts] = await Promise.all([
      tx.get(friendRef(uid, by)),
      ...[uid, by].map((person) => tx.get(db.collection(`users/${person}/friends`).count())),
    ]);
    if (mine.exists) return { uid: by };
    if (counts.some((count) => count.data().count >= MAX_FRIENDS)) {
      throw new HttpsError("resource-exhausted", `Friend lists stop at ${MAX_FRIENDS} people, and one of yours is full.`);
    }
    const since = FieldValue.serverTimestamp();
    tx.create(friendRef(uid, by), { since, sharesStars: sharesStars === true });
    tx.create(friendRef(by, uid), { since, sharesStars: link.get("sharesStars") === true });
    tx.delete(ref);
    return { uid: by };
  });
});

// Throws unless all of them are friends of the person.
export async function requireFriends(uid: MemberId, friends: string[]): Promise<void> {
  const mine = await getFirestore().getAll(...friends.map((friend) => friendRef(uid, friend)));
  if (!mine.every(({ exists }) => exists)) {
    throw new HttpsError("permission-denied", "You can only do that with your friends.");
  }
}

// The planets whose signs friends compare. The site has the same list, in match.ts.
const SHARED_PLANETS = ["Sun", "Moon", "Mercury", "Venus", "Mars"];

type FriendStars = {
  uid: string;
  name: string;
  // "private" until the friend agrees, "none" when they have no birth details.
  state: "ready" | "private" | "none";
  // Only the names of signs. A birth date, time or place never leaves here, and
  // neither does a planet's exact spot, which would give the date away.
  signs?: Record<string, string>;
  rising?: string;
  // Whether the friend lets their signs color readings by Claude.
  inReadings?: boolean;
};

function isAdult(birthDate: unknown): boolean {
  if (typeof birthDate !== "string") return false;
  const [year, ...rest] = new Date().toISOString().slice(0, 10).split("-");
  return birthDate <= [String(Number(year) - 18), ...rest].join("-");
}

// The signs of friends who agreed to compare. `romantic` asks for a love match,
// which is only for two adults.
export const getFriendStars = onCall({ maxInstances: 5 }, async (request): Promise<{ friends: FriendStars[] }> => {
  const uid = requireMember(request);
  const { friends: picked, romantic } = (request.data ?? {}) as Record<string, unknown>;
  const friends = parseFriends(picked);
  await requireFriends(uid, friends);

  const db = getFirestore();
  const profileOf = (person: string) => db.doc(`users/${person}/profile/astrology`);
  const [names, own, theirs, profiles, signs] = await Promise.all([
    namesOf(friends),
    profileOf(uid).get(),
    db.getAll(...friends.map((friend) => friendRef(friend, uid))),
    db.getAll(...friends.map(profileOf)),
    db.getAll(...friends.map((friend) => db.doc(`users/${friend}/profile/signs`))),
  ]);

  return {
    friends: friends.map((friend, i): FriendStars => {
      const who = { uid: friend, name: names.get(friend) || "A friend" };
      if (theirs[i].get("sharesStars") !== true) return { ...who, state: "private" };
      if (!profiles[i].exists || !signs[i].exists) return { ...who, state: "none" };
      if (romantic === true && !(isAdult(own.get("birthDate")) && isAdult(profiles[i].get("birthDate")))) {
        throw new HttpsError("failed-precondition", "Love matches are for two adults. Pick friends or family for this one.");
      }
      const rising = signs[i].get("Rising");
      return {
        ...who,
        state: "ready",
        signs: Object.fromEntries(SHARED_PLANETS
          .map((planet) => [planet, signs[i].get(planet)])
          .filter(([, sign]) => SIGNS.includes(sign))),
        ...(SIGNS.includes(rising) && { rising }),
        inReadings: profiles[i].get("useInReadings") === true,
      };
    }),
  };
});

// Takes someone whose account is being deleted off everyone's lists. Their own
// list goes with the rest of users/{uid}.
export async function forgetFriend(uid: MemberId): Promise<void> {
  const db = getFirestore();
  // First, so nobody can become their friend while this runs.
  const { docs: waiting } = await links().where("by", "==", uid).get();
  await Promise.all(waiting.map(({ ref }) => ref.delete()));
  const mine = await db.collection(`users/${uid}/friends`).listDocuments();
  await Promise.all(mine.map(({ id }) => friendRef(id, uid).delete()));
}
