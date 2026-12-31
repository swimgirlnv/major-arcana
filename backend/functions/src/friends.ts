import { randomBytes } from "node:crypto";
import { getAuth } from "firebase-admin/auth";
import { DocumentReference, FieldValue, getFirestore, Timestamp, Transaction } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { SIGNS } from "./astrology";
import { listMembers, MemberId, requireMember } from "./members";

// Friends are two members who both said yes: one sent a request or a link, and
// the other agreed to it. Each side has a document at
// users/{uid}/friends/{friend uid}, as { since, sharesStars }. `sharesStars` is
// that person's own choice to let the friend compare signs with them. Only
// this backend can reach these, so nobody can add themself to someone's list.
const friendRef = (uid: string, friend: string) => getFirestore().doc(`users/${uid}/friends/${friend}`);

// A link that makes one friend, as { by, name, sharesStars, createdAt }. It's
// deleted once it's used.
const links = () => getFirestore().collection("friendLinks");

// A request from one member to another, as { from, to, status, cancelled,
// createdAt }. A declined one stays, so the same person can't ask again and
// again. They aren't told, and keep seeing it as sent.
const requests = () => getFirestore().collection("friendRequests");
const requestRef = (from: string, to: string) => requests().doc(`${from}.${to}`);

// As { hidden } for someone who doesn't want to turn up in searches.
const settingsRef = (uid: string) => getFirestore().doc(`users/${uid}/settings/friends`);

// The site has the same limit, in friends.ts.
const MAX_LABEL_LENGTH = 60;
const MAX_NAME_LENGTH = 40;
const MAX_FRIENDS = 100;
const MAX_LINKS = 20;
const MAX_REQUESTS = 50;
const MAX_FOUND = 20;
// The most requests that one page lists. The rest move up as these are answered.
const MAX_SHOWN = 50;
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
  // Requests that wait for this person, and ones that they sent, newest first.
  received: { uid: string; name: string }[];
  sent: { uid: string; name: string }[];
  // Whether others can find them by name.
  findable: boolean;
};

async function listFriends(uid: MemberId): Promise<Friends> {
  const db = getFirestore();
  const [mine, waiting, toMe, fromMe, settings] = await Promise.all([
    db.collection(`users/${uid}/friends`).get(),
    links().where("by", "==", uid).get(),
    requests().where("to", "==", uid).get(),
    requests().where("from", "==", uid).get(),
    settingsRef(uid).get(),
  ]);
  const uids = mine.docs.map(({ id }) => id);
  const newestFirst = (docs: typeof toMe.docs, side: "from" | "to") => docs
    .sort((a, b) => (b.get("createdAt") as Timestamp).toMillis() - (a.get("createdAt") as Timestamp).toMillis())
    .map((doc) => doc.get(side) as string);
  const received = newestFirst(toMe.docs.filter((doc) => doc.get("status") === "waiting" && !doc.get("cancelled")), "from")
    .slice(0, MAX_SHOWN);
  const sent = newestFirst(fromMe.docs.filter((doc) => !doc.get("cancelled")), "to");
  const [names, asked, theirs] = await Promise.all([
    namesOf(uids),
    namesOf([...new Set([...received, ...sent])]),
    uids.length ? db.getAll(...uids.map((friend) => friendRef(friend, uid))) : [],
  ]);
  const named = (people: string[]) => people
    .filter((person) => asked.has(person))
    .map((person) => ({ uid: person, name: asked.get(person) || "A friend" }));
  return {
    received: named(received),
    sent: named(sent),
    findable: settings.get("hidden") !== true,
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

// Makes two people friends, unless one of their lists is full. Reads before it
// writes, as a transaction must, so call it before writing anything else.
async function befriend(tx: Transaction, one: string, other: string, shares: { one: boolean; other: boolean }): Promise<void> {
  const db = getFirestore();
  const counts = await Promise.all(
    [one, other].map((person) => tx.get(db.collection(`users/${person}/friends`).count())),
  );
  if (counts.some((count) => count.data().count >= MAX_FRIENDS)) {
    throw new HttpsError("resource-exhausted", `Friend lists stop at ${MAX_FRIENDS} people, and one of yours is full.`);
  }
  const since = FieldValue.serverTimestamp();
  tx.set(friendRef(one, other), { since, sharesStars: shares.one });
  tx.set(friendRef(other, one), { since, sharesStars: shares.other });
  tx.delete(requestRef(one, other));
  tx.delete(requestRef(other, one));
}

async function sendRequest(uid: MemberId, to: string): Promise<void> {
  await requireName(uid);
  const [{ users }, settings, sent] = await Promise.all([
    getAuth().getUsers([{ uid: to }]),
    settingsRef(to).get(),
    requests().where("from", "==", uid).get(),
  ]);
  const [person] = users;
  if (to === uid || !person || person.disabled || person.customClaims?.member !== true) {
    throw new HttpsError("not-found", "We couldn't find that person.");
  }
  const isFull = sent.docs.filter((doc) => !doc.get("cancelled")).length >= MAX_REQUESTS;

  await getFirestore().runTransaction(async (tx) => {
    const ref = requestRef(uid, to);
    const [friend, mine, theirs] = await tx.getAll(friendRef(uid, to), ref, requestRef(to, uid));
    if (friend.exists) return;
    // They asked first, so both have said yes.
    if (theirs.exists && !theirs.get("cancelled")) {
      await befriend(tx, uid, to, { one: false, other: false });
      return;
    }
    if (mine.exists && !mine.get("cancelled")) return;
    if (isFull) {
      throw new HttpsError("resource-exhausted", "You have a lot of requests waiting. Cancel one to send another.");
    }
    if (mine.exists) {
      // Still declined, if it was.
      tx.update(ref, { cancelled: false });
      return;
    }
    if (settings.get("hidden") === true) throw new HttpsError("not-found", "We couldn't find that person.");
    tx.create(ref, { from: uid, to, status: "waiting", cancelled: false, createdAt: FieldValue.serverTimestamp() });
  });
}

// Changes a request if it's there.
const updateRequest = (ref: DocumentReference, change: Record<string, unknown>) =>
  getFirestore().runTransaction(async (tx) => {
    if ((await tx.get(ref)).exists) tx.update(ref, change);
  });

async function acceptRequest(uid: MemberId, from: string): Promise<void> {
  await requireName(uid);
  await getFirestore().runTransaction(async (tx) => {
    const request = await tx.get(requestRef(from, uid));
    if (!request.exists || request.get("cancelled")) {
      throw new HttpsError("not-found", "That request isn't there any more.");
    }
    await befriend(tx, uid, from, { one: false, other: false });
  });
}

// Everything a person can do to their own list. Each answers with the whole list.
export const manageFriends = onCall({ maxInstances: 5 }, async (request): Promise<Friends> => {
  const uid = requireMember(request);
  const { action, name, code, friend, sharesStars, findable } = (request.data ?? {}) as Record<string, unknown>;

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
  } else if (action === "request") {
    await sendRequest(uid, parseUid(friend));
  } else if (action === "accept") {
    await acceptRequest(uid, parseUid(friend));
  } else if (action === "decline") {
    await updateRequest(requestRef(parseUid(friend), uid), { status: "declined" });
  } else if (action === "cancel") {
    await updateRequest(requestRef(uid, parseUid(friend)), { cancelled: true });
  } else if (action === "findable") {
    await settingsRef(uid).set({ hidden: findable !== true });
  } else if (action !== "get") {
    throw new HttpsError("invalid-argument", "That isn't something you can do to your friends.");
  }
  return listFriends(uid);
});

// Lower case words without accents, so "jose" finds "José".
const wordsOf = (name: string) =>
  name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

type Person = {
  uid: string;
  name: string;
  // When they joined, to tell two people with the same name apart.
  since: number;
  state: "none" | "friends" | "sent" | "received";
};

// Finds members by name. Shows nothing else about them, and leaves out people
// who are hidden or haven't said their name. It looks through every account
// each time, which is fine while there are a few thousand.
export const findPeople = onCall({ maxInstances: 5 }, async (request): Promise<{ people: Person[] }> => {
  const uid = requireMember(request);
  const { name } = (request.data ?? {}) as Record<string, unknown>;
  const wanted = typeof name === "string" && name.length <= MAX_NAME_LENGTH ? wordsOf(name) : [];
  if (wanted.join("").length < 2) {
    throw new HttpsError("invalid-argument", "Type at least two letters of their name.");
  }

  const db = getFirestore();
  const members = (await listMembers()).filter((member) => member.uid !== uid && !member.disabled);
  // People from before accounts had names may have one in their birth details.
  const unnamed = members.filter(({ displayName }) => !displayName).map((member) => member.uid);
  const saved = unnamed.length
    ? await db.getAll(...unnamed.map((person) => db.doc(`users/${person}/profile/astrology`)), { fieldMask: ["name"] })
    : [];
  const savedNames = new Map(unnamed.map((person, i) => [person, saved[i].get("name") as string | undefined]));

  const matches = members
    .map((member) => ({
      uid: member.uid,
      name: (member.displayName || savedNames.get(member.uid) || "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH),
      since: Date.parse(member.metadata.creationTime),
    }))
    .filter((person) => {
      const words = wordsOf(person.name);
      return wanted.every((part) => words.some((word) => word.startsWith(part)));
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  if (matches.length === 0) return { people: [] };

  const settings = await db.getAll(...matches.map((person) => settingsRef(person.uid)));
  const found = matches.filter((_, i) => settings[i].get("hidden") !== true).slice(0, MAX_FOUND);
  return {
    people: await Promise.all(found.map(async (person): Promise<Person> => {
      const [friend, sent, received] = await db.getAll(
        friendRef(uid, person.uid), requestRef(uid, person.uid), requestRef(person.uid, uid),
      );
      const isWaiting = received.get("status") === "waiting" && !received.get("cancelled");
      const isSent = sent.exists && !sent.get("cancelled");
      return { ...person, state: friend.exists ? "friends" : isWaiting ? "received" : isSent ? "sent" : "none" };
    })),
  };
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

  return getFirestore().runTransaction(async (tx) => {
    const link = await tx.get(ref);
    if (!link.exists || isOld(link.get("createdAt"))) {
      throw new HttpsError("not-found", "This link has been used or has expired. Ask your friend for a new one.");
    }
    const by = link.get("by") as string;
    if (by === uid) throw new HttpsError("invalid-argument", "This is your own link. Send it to a friend.");
    if ((await tx.get(friendRef(uid, by))).exists) return { uid: by };
    await befriend(tx, uid, by, { one: sharesStars === true, other: link.get("sharesStars") === true });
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
  const asked = await Promise.all(["from", "to"].map((side) => requests().where(side, "==", uid).get()));
  await Promise.all([...waiting, ...asked.flatMap(({ docs }) => docs)].map(({ ref }) => ref.delete()));
  const mine = await db.collection(`users/${uid}/friends`).listDocuments();
  await Promise.all(mine.map(({ id }) => friendRef(id, uid).delete()));
}
