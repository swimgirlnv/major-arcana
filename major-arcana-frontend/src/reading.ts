import { FirebaseError } from 'firebase/app';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
import { withReading } from './allowance';
import type { FollowUp, NewEntry } from './journal';
import type { Match } from './match';
import type { Moon } from './moon';
import { getReadingSigns, ReadingSigns } from './profile';
import { DEFAULT_READER, ReaderKey } from './readers';

type ReadingRequest = {
  spread: string;
  cards: { id: number; reversed: boolean }[];
  // What each spot stands for. Only the "photo" and "custom" spreads send these.
  positions?: string[];
  // What the person called their "custom" spread.
  name?: string;
  // The two charts compared. Only the "cosmicMatch" spread sends this.
  match?: Match;
  question?: string;
  reader: ReaderKey;
};

type Sky = { astrology?: ReadingSigns; moon: Pick<Moon, 'phase' | 'sign'> };

const callGetReading = httpsCallable<ReadingRequest & Sky, { reading: string }>(
  functions,
  'getReading',
  { timeout: 120_000 },
);

// Adds tonight's moon, and the person's signs if their profile allows it.
export async function getReading(request: ReadingRequest) {
  const astrology = await getReadingSigns();
  const { moonOn } = await import('./moon');
  const { phase, sign } = moonOn(new Date());
  return withReading(callGetReading({ ...request, moon: { phase, sign }, ...(astrology && { astrology }) }));
}

type FollowUpRequest = Omit<ReadingRequest, 'reader'> & {
  reader: string;
  reading: string;
  // The questions and answers so far, oldest first.
  chat: FollowUp[];
  followUp: string;
};

const callAskFollowUp = httpsCallable<FollowUpRequest, { answer: string }>(
  functions,
  'askFollowUp',
  { timeout: 120_000 },
);

// Asks the reader something about a reading they gave.
export async function askFollowUp(entry: NewEntry, chat: FollowUp[], followUp: string): Promise<string> {
  const { spread, title, positions, cards, reading, question, reader = DEFAULT_READER } = entry;
  const { data } = await withReading(callAskFollowUp({
    spread,
    cards,
    positions,
    // Other titles stay here, since they can hold someone else's name.
    ...(spread === 'custom' && { name: title }),
    ...(question && { question }),
    reader,
    reading,
    chat,
    followUp,
  }));
  return data.answer;
}

export type PhotoCard = { id: number; reversed: boolean; position: string };

const callReadSpreadPhoto = httpsCallable<{ image: string }, { cards: PhotoCard[]; unreadable: number }>(
  functions,
  'readSpreadPhoto',
  { timeout: 120_000 },
);

// Names the cards in a JPEG, given as base64.
export const readSpreadPhoto = (image: string) => withReading(callReadSpreadPhoto({ image }));

// These errors carry a message that the backend wrote for the person.
const READER_ERRORS = ['functions/unauthenticated', 'functions/permission-denied', 'functions/resource-exhausted', 'functions/unavailable'];

export function errorText(error: unknown): string {
  return error instanceof FirebaseError && READER_ERRORS.includes(error.code)
    // Firebase adds the kind of error to the end, such as " [429]".
    ? error.message.replace(/ \[\d+\]$/, '')
    : 'Something went wrong. Please try again.';
}
