import { randomBytes } from "node:crypto";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";

// Anyone can make a Firebase account, but only members can use the site.
// Members have `member: true` in their login token, set here and checked by
// requireMember and firestore.rules.

// Accounts made before the site was invite-only are members without a link.
const INVITES_BEGAN = Date.parse("2026-12-31T06:50:00Z");

// The one link that works now, as { code, joined, createdAt }. Missing when
// invites are off.
const inviteRef = () => getFirestore().doc("settings/invite");

// A user id that has passed requireMember. countReading takes only these, so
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
function isOwner(uid: string): boolean {
  return !!process.env.OWNER_UID && uid === process.env.OWNER_UID;
}

function parseCode(data: unknown): string {
  const { code } = (data ?? {}) as Record<string, unknown>;
  return typeof code === "string" ? code : "";
}

// Lets the invite page say that a link is old before someone fills in the form.
export const checkInvite = onCall({ maxInstances: 5 }, async (request): Promise<{ valid: boolean }> => {
  const code = parseCode(request.data);
  if (!code) return { valid: false };
  const invite = await inviteRef().get();
  return { valid: invite.get("code") === code };
});

// Makes the logged-in person a member, if they were here before invites, own
// the site or have the current code. The site then refreshes their token.
export const join = onCall({ maxInstances: 5 }, async (request): Promise<{ joined: boolean }> => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Please log in first.");
  }
  const { uid } = request.auth;
  const user = await getAuth().getUser(uid);
  if (user.customClaims?.member === true) return { joined: true };

  const owner = isOwner(uid);
  if (!owner && Date.parse(user.metadata.creationTime) >= INVITES_BEGAN) {
    const code = parseCode(request.data);
    const accepted = code !== "" && await getFirestore().runTransaction(async (tx) => {
      const invite = await tx.get(inviteRef());
      if (invite.get("code") !== code) return false;
      tx.update(inviteRef(), { joined: FieldValue.increment(1) });
      return true;
    });
    if (!accepted) return { joined: false };
  }
  await getAuth().setCustomUserClaims(uid, { ...user.customClaims, member: true, ...(owner && { owner }) });
  return { joined: true };
});

type Invite = { code: string; joined: number; createdAt: number };

// For the owner: "get" reads the current invite, "new" replaces it, which
// stops the old link, and "off" stops it without a replacement.
export const manageInvite = onCall({ maxInstances: 5 }, async (request): Promise<{ invite: Invite | null }> => {
  const uid = requireMember(request);
  if (!isOwner(uid)) {
    throw new HttpsError("permission-denied", "Only the owner of the site can do that.");
  }
  // Shows the link to this page in the footer, for an owner who joined before
  // OWNER_UID was set.
  if (request.auth?.token.owner !== true) {
    await getAuth().setCustomUserClaims(uid, { member: true, owner: true });
  }

  const { action } = (request.data ?? {}) as Record<string, unknown>;
  if (action === "new") {
    const code = randomBytes(12).toString("hex");
    await inviteRef().set({ code, joined: 0, createdAt: FieldValue.serverTimestamp() });
  } else if (action === "off") {
    await inviteRef().delete();
  } else if (action !== "get") {
    throw new HttpsError("invalid-argument", "That isn't something you can do to an invite.");
  }

  const invite = await inviteRef().get();
  if (!invite.exists) return { invite: null };
  return {
    invite: {
      code: invite.get("code"),
      joined: invite.get("joined"),
      createdAt: (invite.get("createdAt") as Timestamp).toMillis(),
    },
  };
});
