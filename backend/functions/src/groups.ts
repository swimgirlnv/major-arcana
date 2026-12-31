import { randomInt } from "node:crypto";
import { DocumentReference, DocumentSnapshot, FieldValue, getFirestore, Timestamp, Transaction } from "firebase-admin/firestore";
import { CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";
import { spendReading } from "./allowance";
import { CARDS } from "./cards";
import { anthropicApiKey, askClaude } from "./claude";
import { namesOf, parseFriends, requireFriends } from "./friends";
import { MemberId, requireMember } from "./members";
import { parseQuestion, parseReader, QUESTION_RULES, questionLine, Reader, readerVoice } from "./readers";

// Spreads that friends do together. Everyone gets a card of their own, then
// there are a few for the whole group. The keys and the number of group cards
// must match major-arcana-frontend/src/groups.ts.
const GROUP_SPREADS: Record<string, { request: string; own: string; shared: string[] }> = {
  theCircle: {
    request: "Do a tarot reading for a group of friends about what they are to each other.",
    own: "what they bring to the group",
    shared: ["what holds the group together", "what is coming for the group"],
  },
  nextAdventure: {
    request: "Do a playful tarot reading for a group of friends about their next adventure together.",
    own: "their part in the adventure",
    shared: ["where the adventure leads", "the plot twist", "the story they'll tell afterwards"],
  },
  showUp: {
    request: "Do a warm tarot reading for a group of friends about how to be there for each other.",
    own: "what they could use from their friends right now",
    shared: ["how to show up for each other", "something to celebrate"],
  },
};

// The site shows the 22 Major Arcana, which come first in CARDS.
const DECK_SIZE = 22;
// Longer than a reading can take, so a crash can't block the group for good.
const READING_LASTS_MS = 3 * 60 * 1000;

type Card = { id: number; reversed: boolean };

// Stored at groupSpreads/{id}. Its members can read it, by firestore.rules, and
// only this backend writes it.
type Group = {
  spread: string;
  // Who started it, and gives the reading from their own count.
  by: string;
  // Who can see it.
  members: string[];
  // Everyone who was ever in it, for when one of them deletes their account.
  involved: string[];
  // In the order of their cards.
  people: { uid: string; name: string }[];
  question: string;
  reader: Reader;
  // By position: one for each person, then the group's.
  cards: Record<string, Card>;
  // Holds [1], [2] and so on where the site puts people's names, because Claude
  // never gets them.
  reading: string;
  readingSince: Timestamp | null;
  createdAt: FieldValue | Timestamp;
};

const groups = () => getFirestore().collection("groupSpreads");
const cardCount = ({ spread, people }: Group) => people.length + GROUP_SPREADS[spread].shared.length;

function groupRef(value: unknown): DocumentReference {
  if (typeof value !== "string" || !/^\w{1,40}$/.test(value)) {
    throw new HttpsError("invalid-argument", "That isn't a group spread.");
  }
  return groups().doc(value);
}

// Someone outside the group gets the same answer as for one that isn't there.
function requireGroup(snapshot: DocumentSnapshot, uid: MemberId): Group {
  const group = snapshot.data() as Group | undefined;
  if (!group?.members.includes(uid)) {
    throw new HttpsError("not-found", "This spread isn't here. It may have been deleted.");
  }
  return group;
}

const change = <T>(request: CallableRequest, work: (tx: Transaction, ref: DocumentReference, group: Group, uid: MemberId) => T) => {
  const uid = requireMember(request);
  const ref = groupRef(request.data?.id);
  return getFirestore().runTransaction(async (tx) => work(tx, ref, requireGroup(await tx.get(ref), uid), uid));
};

export const startGroup = onCall({ maxInstances: 5 }, async (request): Promise<{ id: string }> => {
  const uid = requireMember(request);
  const { spread, friends: picked, question, reader } = (request.data ?? {}) as Record<string, unknown>;
  if (typeof spread !== "string" || !Object.hasOwn(GROUP_SPREADS, spread)) {
    throw new HttpsError("invalid-argument", "That isn't a group spread.");
  }
  const members = [uid, ...parseFriends(picked)];
  await requireFriends(uid, members.slice(1));
  const names = await namesOf(members);
  const group: Group = {
    spread,
    by: uid,
    members,
    involved: members,
    people: members.map((person) => ({ uid: person, name: names.get(person) || "A friend" })),
    question: parseQuestion(question),
    reader: parseReader(reader),
    cards: {},
    reading: "",
    readingSince: null,
    createdAt: FieldValue.serverTimestamp(),
  };
  return { id: (await groups().add(group)).id };
});

// Turns over the card at one position. People turn their own and any of the
// group's. Whoever started it can turn the rest, for friends who can't.
export const turnGroupCard = onCall({ maxInstances: 5 }, (request): Promise<Card> =>
  change(request, (tx, ref, group, uid) => {
    const position = request.data?.position as unknown;
    if (typeof position !== "number" || !Number.isInteger(position) || position < 0 || position >= cardCount(group)) {
      throw new HttpsError("invalid-argument", "That card isn't in this spread.");
    }
    const owner = group.people[position]?.uid;
    if (owner !== undefined && owner !== uid && group.by !== uid) {
      throw new HttpsError("permission-denied", "That card is for someone else to turn.");
    }
    // Someone else may have just turned it.
    if (group.cards[position]) return group.cards[position];
    const used = new Set(Object.values(group.cards).map(({ id }) => id));
    const deck = Array.from({ length: DECK_SIZE }, (_, id) => id).filter((id) => !used.has(id));
    const card = { id: deck[randomInt(deck.length)], reversed: randomInt(2) === 1 };
    tx.update(ref, { [`cards.${position}`]: card });
    return card;
  }));

function groupPrompt(group: Group): { system: string; prompt: string } {
  const { request, own, shared } = GROUP_SPREADS[group.spread];
  const tags = group.people.map((_, i) => `[${i + 1}]`);
  const positions = [...tags.map((tag) => `${tag}, ${own},`), ...shared];
  const lines = positions.map((position, i) => {
    const { id, reversed } = group.cards[i];
    const { name, upright, reverse } = CARDS[id];
    return `The card representing ${position} is ${name}, ${reversed ? `reversed (${reverse})` : `upright (${upright})`}.`;
  });
  return {
    system: `You give tarot readings on Major Arcana, a warm and playful tarot website.
${readerVoice(group.reader)}

This reading is for ${tags.length} friends, who will all read it. You don't know their names. Call them ${tags.join(", ")}, written exactly like that, brackets and all, and the site will put their names there. Never make up a name, and call each one "they".
Speak to the whole group as "you all" or "you two", and use a tag when you mean one of them.
Give every friend's own card a kind and useful sentence or two, then read the group's cards and close with how they all fit together.
A hard card is a mood or a habit to be kind about, never a verdict on someone, and never set one friend against another.
Each card is upright or reversed, and its keywords fit the way it landed. When a card is reversed, say so and read it by its reversed meaning, as a nudge rather than bad luck.
Write 180 to 350 words of plain text in short paragraphs, with no headings, lists or Markdown.
Offer reflection, not certainty, and don't give medical, legal or financial instructions.

${QUESTION_RULES}`,
    prompt: [request, ...lines, questionLine(group.question)].filter(Boolean).join("\n"),
  };
}

// Gives the group its reading. It comes out of the starter's readings, so only
// they can ask for it.
export const readGroup = onCall(
  { secrets: [anthropicApiKey], timeoutSeconds: 120, maxInstances: 5 },
  async (request): Promise<void> => {
    const uid = requireMember(request);
    const ref = groupRef(request.data?.id);
    const group = await change(request, (tx, _, found) => {
      if (found.by !== uid) {
        throw new HttpsError("permission-denied", "Whoever started this spread asks for the reading.");
      }
      if (Object.keys(found.cards).length < cardCount(found)) {
        throw new HttpsError("failed-precondition", "Turn over every card first.");
      }
      if (found.reading) return undefined;
      if (found.readingSince && Date.now() - found.readingSince.toMillis() < READING_LASTS_MS) {
        throw new HttpsError("unavailable", "Your reading is on its way.");
      }
      tx.update(ref, { readingSince: FieldValue.serverTimestamp() });
      return found;
    });
    if (!group) return;

    try {
      // Saved inside, so a reading that can't be kept isn't counted.
      await spendReading(uid, async () => {
        const reading = await askClaude(groupPrompt(group));
        await ref.update({ reading, readingSince: null });
      });
    } catch (error) {
      // It may have been deleted meanwhile.
      await ref.update({ readingSince: null }).catch(() => undefined);
      throw error;
    }
  },
);

// Takes a spread off the person's page. It's gone for everyone when they
// started it.
export const leaveGroup = onCall({ maxInstances: 5 }, (request): Promise<void> =>
  change(request, (tx, ref, group, uid) => {
    if (group.by === uid) tx.delete(ref);
    else tx.update(ref, { members: group.members.filter((member) => member !== uid) });
  }));

// For an account that's being deleted. The others keep the spreads they were
// invited to, without the person's name.
export async function forgetGroups(uid: MemberId): Promise<void> {
  const { docs } = await groups().where("involved", "array-contains", uid).get();
  await Promise.all(docs.map(({ ref }) => getFirestore().runTransaction(async (tx) => {
    const group = (await tx.get(ref)).data() as Group | undefined;
    if (!group) return;
    if (group.by === uid) {
      tx.delete(ref);
      return;
    }
    const others = (list: string[]) => list.filter((person) => person !== uid);
    tx.update(ref, {
      members: others(group.members),
      involved: others(group.involved),
      people: group.people.map((person) => (person.uid === uid ? { uid: "", name: "A friend" } : person)),
    });
  })));
}
