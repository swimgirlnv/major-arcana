import { FirebaseError } from 'firebase/app';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
import type { ReaderKey } from './readers';

type ReadingRequest = {
  spread: string;
  cards: { id: number; reversed: boolean }[];
  // What each spot stands for. Only the "photo" spread sends these.
  positions?: string[];
  question?: string;
  reader: ReaderKey;
};

export const getReading = httpsCallable<ReadingRequest, { reading: string }>(
  functions,
  'getReading',
  { timeout: 120_000 },
);

export type PhotoCard = { id: number; reversed: boolean; position: string };

// Names the cards in a JPEG, given as base64.
export const readSpreadPhoto = httpsCallable<{ image: string }, { cards: PhotoCard[]; unreadable: number }>(
  functions,
  'readSpreadPhoto',
  { timeout: 120_000 },
);

// These errors carry a message that the backend wrote for the person.
const READER_ERRORS = ['functions/unauthenticated', 'functions/resource-exhausted', 'functions/unavailable'];

export function errorText(error: unknown): string {
  return error instanceof FirebaseError && READER_ERRORS.includes(error.code)
    ? error.message
    : 'Something went wrong. Please try again.';
}
