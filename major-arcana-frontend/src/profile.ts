import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore/lite';
import { updateProfile } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../firebase';
import { withReading } from './allowance';
import type { Focus, Sky } from './astrology';

// Stored at users/{uid}/profile/astrology. backend/firestore.rules lists the
// allowed fields, so change both together.
export type Profile = BirthDetails & {
  name: string;
  focus: Focus | null;
  useInReadings: boolean;
};

export type BirthDetails = {
  birthDate: string; // YYYY-MM-DD
  birthTime: string | null; // HH:MM, in the birthplace's local time
  birthPlace: BirthPlace | null;
};

export type BirthPlace = { name: string; lat: number; lng: number; timeZone: string };

// The signs that a tarot reading can take into account.
export type ReadingSigns = { sun: string; moon?: string; rising?: string };

function userPath(): [string, string] {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not logged in');
  return ['users', uid];
}

function profileDoc() {
  return doc(db, ...userPath(), 'profile', 'astrology');
}

function signsDoc() {
  return doc(db, ...userPath(), 'profile', 'signs');
}

function horoscopeDoc(date: string) {
  return doc(db, ...userPath(), 'horoscopes', date);
}

export async function getProfile(): Promise<Profile | null> {
  const snapshot = await getDoc(profileDoc());
  if (!snapshot.exists()) return null;
  const profile = snapshot.data() as Profile;
  return { ...profile, name: accountName() || profile.name };
}

export async function saveProfile(profile: Profile): Promise<void> {
  const batch = writeBatch(db);
  batch.set(profileDoc(), profile);
  batch.set(signsDoc(), await findSigns(profile));
  await batch.commit();
  await saveAccountName(profile.name);
}

// The names of someone's signs, which friends see if they agree to it. Stored at
// users/{uid}/profile/signs, next to the birth details they come from.
export type SharedSigns = Partial<Record<'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Rising', string>>;

async function findSigns(details: BirthDetails): Promise<SharedSigns> {
  const [{ birthChart }, { signsOf }] = await Promise.all([import('./astrology'), import('./match')]);
  return signsOf(birthChart(details));
}

// For birth details saved before the site kept the signs too.
export async function keepSigns(): Promise<void> {
  const profile = await getProfile();
  if (profile) await setDoc(signsDoc(), await findSigns(profile));
}

// The name belongs to the account, so people can have one without birth
// details. The profile keeps a copy, the only one for people who chose their
// name before that.
export const MAX_NAME_LENGTH = 40;

export const accountName = () => auth.currentUser?.displayName ?? '';

async function saveAccountName(name: string): Promise<void> {
  if (auth.currentUser && name !== accountName()) {
    await updateProfile(auth.currentUser, { displayName: name });
  }
}

export async function getName(): Promise<string> {
  return accountName() || ((await getProfile())?.name ?? '');
}

export async function saveName(name: string): Promise<void> {
  if ((await getDoc(profileDoc())).exists()) await updateDoc(profileDoc(), { name });
  await saveAccountName(name);
}

// Removes the birth details and every horoscope written from them.
export async function deleteProfile(): Promise<void> {
  const { docs } = await getDocs(collection(db, ...userPath(), 'horoscopes'));
  // A batch holds at most 500 changes.
  for (let i = 0; i < docs.length; i += 500) {
    const batch = writeBatch(db);
    docs.slice(i, i + 500).forEach(({ ref }) => batch.delete(ref));
    await batch.commit();
  }
  await deleteDoc(signsDoc());
  await deleteDoc(profileDoc());
}

// The horoscope already written for this date, if there is one.
export async function getSavedHoroscope(date: string): Promise<string | null> {
  const snapshot = await getDoc(horoscopeDoc(date));
  return snapshot.exists() ? snapshot.data().text : null;
}

export async function deleteHoroscope(date: string): Promise<void> {
  await deleteDoc(horoscopeDoc(date));
}

const callGetHoroscope = httpsCallable<{ date: string; sky: Sky }, { text: string }>(
  functions,
  'getHoroscope',
  { timeout: 120_000 },
);

export async function askForHoroscope(date: string, sky: Sky): Promise<string> {
  return (await withReading(callGetHoroscope({ date, sky }))).data.text;
}

// Undefined when the person has no profile or keeps it out of their readings.
export async function getReadingSigns(): Promise<ReadingSigns | undefined> {
  try {
    const profile = await getProfile();
    if (!profile?.useInReadings) return undefined;
    const { birthChart, readingSigns } = await import('./astrology');
    return readingSigns(birthChart(profile));
  } catch (error) {
    // A reading still works without the signs.
    console.error(error);
    return undefined;
  }
}
