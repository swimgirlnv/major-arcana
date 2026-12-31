// The keys must match backend/functions/src/readers.ts, which holds how each
// reader talks. Saved readings keep the key, so don't rename one.
export const READERS = {
  stargazer: { name: 'The Stargazer', about: 'Warm, dreamy and hopeful' },
  cosmicGrandma: { name: 'Cosmic Grandma', about: 'Cozy wisdom, and probably soup' },
  bluntBestie: { name: 'Blunt Best Friend', about: 'Tells it straight, always on your side' },
  discoOracle: { name: 'Disco Oracle', about: 'Fortunes from under the mirror ball' },
};

export type ReaderKey = keyof typeof READERS;

export const READER_KEYS = Object.keys(READERS) as ReaderKey[];
export const DEFAULT_READER: ReaderKey = 'stargazer';

// The same limit is in backend/functions/src/readers.ts and firestore.rules.
export const MAX_QUESTION_LENGTH = 300;

// Takes the reader of a saved reading, which older ones don't have.
export function readerName(key?: string): string | undefined {
  return READERS[key as ReaderKey]?.name;
}
