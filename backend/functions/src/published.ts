import { DocumentSnapshot, FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { namesOf } from "./friends";
import { isOwner, MemberId, requireMember } from "./members";
import { MAX_CUSTOM_POSITION_LENGTH, MAX_PHOTO_CARDS, MAX_SPREAD_NAME_LENGTH } from "./spreads";

// Spreads that members built and published for every member to use, as { by,
// name, positions, showsName, createdAt }. Only this backend can reach them, so
// nobody learns the user id of who made one, or a name they chose not to show.
const published = () => getFirestore().collection("publishedSpreads");

type Published = { by: string; name: string; positions: string[]; showsName: boolean; createdAt: Timestamp };

const MAX_EACH = 20;
const MAX_LISTED = 300;
// The most accounts that Firebase looks up at once.
const MAX_LOOKUP = 100;

type Listed = {
  id: string;
  name: string;
  positions: string[];
  // "" when they'd rather not say.
  by: string;
  mine: boolean;
  canRemove: boolean;
};

// One line, without characters that are invisible or turn the text around.
const clean = (text: string) => text
  .replace(/\s+/g, " ")
  .replace(/[\p{Cc}\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/gu, "")
  .trim();

function parseText(value: unknown, maxLength: number, problem: string): string {
  const text = typeof value === "string" && value.length <= maxLength ? clean(value) : "";
  if (!text) throw new HttpsError("invalid-argument", problem);
  return text;
}

function parseId(value: unknown): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9]{1,40}$/.test(value)) {
    throw new HttpsError("invalid-argument", "That isn't a published spread.");
  }
  return value;
}

async function describe(uid: MemberId, docs: DocumentSnapshot[]): Promise<Listed[]> {
  const spreads = docs.map((doc) => ({ id: doc.id, ...(doc.data() as Published) }));
  const makers = [...new Set(spreads.filter(({ showsName }) => showsName).map(({ by }) => by))];
  const names = new Map<string, string>();
  for (let i = 0; i < makers.length; i += MAX_LOOKUP) {
    (await namesOf(makers.slice(i, i + MAX_LOOKUP))).forEach((name, maker) => names.set(maker, name));
  }
  return spreads.map(({ id, name, positions, by, showsName }) => ({
    id,
    name,
    positions,
    by: (showsName && names.get(by)) || "",
    mine: by === uid,
    canRemove: by === uid || isOwner(uid),
  }));
}

// Newest first: all of them, the person's own with `mine`, or just the one with
// `id`, which gives an empty list if it was taken down.
export const listPublished = onCall({ maxInstances: 5 }, async (request): Promise<{ spreads: Listed[] }> => {
  const uid = requireMember(request);
  const { id, mine } = (request.data ?? {}) as Record<string, unknown>;
  if (id !== undefined) {
    const doc = await published().doc(parseId(id)).get();
    return { spreads: await describe(uid, doc.exists ? [doc] : []) };
  }
  if (mine === true) {
    const { docs } = await published().where("by", "==", uid).get();
    const time = (doc: DocumentSnapshot) => (doc.get("createdAt") as Timestamp).toMillis();
    return { spreads: await describe(uid, docs.sort((a, b) => time(b) - time(a))) };
  }
  const { docs } = await published().orderBy("createdAt", "desc").limit(MAX_LISTED).get();
  return { spreads: await describe(uid, docs) };
});

export const publishSpread = onCall({ maxInstances: 5 }, async (request): Promise<{ id: string }> => {
  const uid = requireMember(request);
  const { name: called, positions: spots, showsName } = (request.data ?? {}) as Record<string, unknown>;
  const name = parseText(called, MAX_SPREAD_NAME_LENGTH, "Please give your spread a name first.");
  if (!Array.isArray(spots) || spots.length < 1 || spots.length > MAX_PHOTO_CARDS) {
    throw new HttpsError("invalid-argument", `A spread has 1 to ${MAX_PHOTO_CARDS} cards.`);
  }
  const positions = spots.map((spot) => (
    parseText(spot, MAX_CUSTOM_POSITION_LENGTH, "Please say what each card stands for.")
  ));

  return getFirestore().runTransaction(async (tx) => {
    const { docs } = await tx.get(published().where("by", "==", uid));
    // Pressing the button twice doesn't publish it twice.
    const same = docs.find((doc) => (
      doc.get("name") === name && JSON.stringify(doc.get("positions")) === JSON.stringify(positions)
    ));
    if (same) {
      tx.update(same.ref, { showsName: showsName === true });
      return { id: same.id };
    }
    if (docs.length >= MAX_EACH) {
      throw new HttpsError("resource-exhausted", `You can publish up to ${MAX_EACH} spreads. Take one down to publish another.`);
    }
    const ref = published().doc();
    tx.create(ref, { by: uid, name, positions, showsName: showsName === true, createdAt: FieldValue.serverTimestamp() });
    return { id: ref.id };
  });
});

// For whoever published it, and for the owner of the site.
export const unpublishSpread = onCall({ maxInstances: 5 }, async (request): Promise<void> => {
  const uid = requireMember(request);
  const ref = published().doc(parseId((request.data as Record<string, unknown> | null)?.id));
  const spread = await ref.get();
  if (!spread.exists) return;
  if (spread.get("by") !== uid && !isOwner(uid)) {
    throw new HttpsError("permission-denied", "Only the person who published this spread can take it down.");
  }
  await ref.delete();
});

// For an account that's being deleted.
export async function forgetPublished(uid: MemberId): Promise<void> {
  const { docs } = await published().where("by", "==", uid).get();
  await Promise.all(docs.map(({ ref }) => ref.delete()));
}
