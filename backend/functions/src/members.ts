import { randomBytes } from "node:crypto";
import { getAuth, UserRecord } from "firebase-admin/auth";
import { DocumentSnapshot, FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";

// Anyone can make a Firebase account, but only members can use the site.
// Members have `member: true` in their login token, set here and checked by
// requireMember and firestore.rules.

// Accounts made before the site was invite-only are members without a link.
const INVITES_BEGAN = Date.parse("2026-12-31T06:50:00Z");

// A link for one person, as { name, createdAt } and, once it's used,
// { uid, joinedAt }. A used link lets nobody else in.
const invites = () => getFirestore().collection("invites");

// The first link was shared by everyone, as { code, joined, createdAt }. It
// works until the owner turns it off, and no more like it can be made.
const sharedRef = () => getFirestore().doc("settings/invite");

const MAX_NAME_LENGTH = 60;

// A user id that has passed requireMember. spendReading takes only these, so
// nothing can call Claude without the check.
export type MemberId = string & { readonly isMember: true };

export function requireMember(request: CallableRequest): MemberId {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Please log in first.");
  }
  if (request.auth.token.member !== true) {
    throw new HttpsError("permission-denied", "You need an invite to do that.");
  }
  return request.auth.uid as MemberId;
}

// Set in backend/functions/.env.<project id>. See the README.
export function isOwner(uid: string): boolean {
  return !!process.env.OWNER_UID && uid === process.env.OWNER_UID;
}

function parseCode(data: unknown): string {
  const { code } = (data ?? {}) as Record<string, unknown>;
  return typeof code === "string" && /^[0-9a-f]{24}$/.test(code) ? code : "";
}

// Lets the invite page say that a link is old or used before someone fills in
// the form.
export const checkInvite = onCall(
  { maxInstances: 5 },
  async (request): Promise<{ valid: boolean; used: boolean }> => {
    const code = parseCode(request.data);
    if (!code) return { valid: false, used: false };
    const [invite, shared] = await getFirestore().getAll(invites().doc(code), sharedRef());
    const used = invite.get("uid") !== undefined;
    return { valid: (invite.exists && !used) || shared.get("code") === code, used };
  },
);

// Uses up a link. False if it doesn't work.
async function useInvite(code: string, uid: string): Promise<boolean> {
  return getFirestore().runTransaction(async (tx) => {
    const ref = invites().doc(code);
    const [invite, shared] = await tx.getAll(ref, sharedRef());
    if (invite.exists) {
      const usedBy = invite.get("uid");
      if (usedBy === undefined) tx.update(ref, { uid, joinedAt: FieldValue.serverTimestamp() });
      // The same person can try again if something failed after this step.
      return usedBy === undefined || usedBy === uid;
    }
    if (shared.get("code") !== code) return false;
    tx.update(sharedRef(), { joined: FieldValue.increment(1) });
    return true;
  });
}

const isEarly = (user: UserRecord) => Date.parse(user.metadata.creationTime) < INVITES_BEGAN;

// Makes the logged-in person a member, if they have a working link, were here
// before invites or own the site. The site then refreshes their token.
export const join = onCall({ maxInstances: 5 }, async (request): Promise<{ joined: boolean }> => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Please log in first.");
  }
  const { uid } = request.auth;
  const user = await getAuth().getUser(uid);
  if (user.customClaims?.member === true) return { joined: true };

  const owner = isOwner(uid);
  if (!owner) {
    const code = parseCode(request.data);
    const invited = code !== "" && await useInvite(code, uid);
    if (!invited && !isEarly(user)) return { joined: false };
  }
  await getAuth().setCustomUserClaims(uid, { ...user.customClaims, member: true, ...(owner && { owner }) });
  return { joined: true };
});

type Invites = {
  // Links that nobody has used yet, newest first.
  waiting: { code: string; name: string; createdAt: number }[];
  shared: { code: string; joined: number } | null;
  // Every member but the owner, newest first. `name` is what the owner called
  // their link. The others used the shared link or were here before invites.
  people: { uid: string; name?: string; email: string; joinedAt: number; via: "link" | "shared" | "early" }[];
};

// Every member, with the owner.
export async function listMembers(): Promise<UserRecord[]> {
  const members: UserRecord[] = [];
  let pageToken: string | undefined;
  do {
    const page = await getAuth().listUsers(1000, pageToken);
    members.push(...page.users.filter(({ customClaims }) => customClaims?.member === true));
    pageToken = page.pageToken;
  } while (pageToken);
  return members;
}

async function listInvites(): Promise<Invites> {
  const [{ docs }, shared, members] = await Promise.all([invites().get(), sharedRef().get(), listMembers()]);
  const time = (doc: DocumentSnapshot, field: string) => (doc.get(field) as Timestamp).toMillis();
  const usedBy = new Map(docs.map((doc) => [doc.get("uid") as string | undefined, doc]));

  return {
    waiting: docs
      .filter((doc) => doc.get("uid") === undefined)
      .map((doc) => ({ code: doc.id, name: doc.get("name") as string, createdAt: time(doc, "createdAt") }))
      .sort((a, b) => b.createdAt - a.createdAt),
    shared: shared.exists ? { code: shared.get("code"), joined: shared.get("joined") } : null,
    people: members
      .filter(({ uid }) => !isOwner(uid))
      .map((user) => {
        const { uid, email = "", metadata } = user;
        const invite = usedBy.get(uid);
        return invite
          ? { uid, email, name: invite.get("name") as string, joinedAt: time(invite, "joinedAt"), via: "link" as const }
          : { uid, email, joinedAt: Date.parse(metadata.creationTime), via: isEarly(user) ? "early" as const : "shared" as const };
      })
      .sort((a, b) => b.joinedAt - a.joinedAt),
  };
}

function parseName(value: unknown): string {
  const name = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  if (!name || name.length > MAX_NAME_LENGTH) {
    throw new HttpsError("invalid-argument", "Please say who the link is for.");
  }
  return name;
}

// For the owner: "new" makes a link for the person called `name`, "off" stops
// the link with `code`, and both answer with the whole list, as "get" does.
export const manageInvite = onCall({ maxInstances: 5 }, async (request): Promise<Invites> => {
  const uid = requireMember(request);
  if (!isOwner(uid)) {
    throw new HttpsError("permission-denied", "Only the owner of the site can do that.");
  }
  // Shows the link to this page in the footer, for an owner who joined before
  // OWNER_UID was set.
  if (request.auth?.token.owner !== true) {
    await getAuth().setCustomUserClaims(uid, { member: true, owner: true });
  }

  const { action, name } = (request.data ?? {}) as Record<string, unknown>;
  if (action === "new") {
    await invites().doc(randomBytes(12).toString("hex")).create({
      name: parseName(name),
      createdAt: FieldValue.serverTimestamp(),
    });
  } else if (action === "off") {
    const code = parseCode(request.data);
    if (!code) throw new HttpsError("invalid-argument", "That isn't an invite.");
    await getFirestore().runTransaction(async (tx) => {
      const ref = invites().doc(code);
      const [invite, shared] = await tx.getAll(ref, sharedRef());
      // A used link stays, because it says who joined.
      if (invite.exists && invite.get("uid") === undefined) tx.delete(ref);
      if (shared.get("code") === code) tx.delete(sharedRef());
    });
  } else if (action !== "get") {
    throw new HttpsError("invalid-argument", "That isn't something you can do to an invite.");
  }
  return listInvites();
});
