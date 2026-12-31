import { FirebaseError } from 'firebase/app';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
  User,
  verifyBeforeUpdateEmail,
} from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { auth, functions } from '../firebase';

const PROBLEMS: Record<string, string> = {
  'auth/user-disabled': 'This account has been turned off.',
  'auth/invalid-email': "That doesn't look like an email address.",
  'auth/invalid-new-email': "That doesn't look like an email address.",
  'auth/email-already-in-use': 'That email already has an account.',
  'auth/weak-password': 'That password is too easy to guess. Try a longer one.',
  'auth/too-many-requests': 'Too many tries. Take a breath and try again in a few minutes.',
  'auth/network-request-failed': "We couldn't connect. Check your internet and try again.",
};

// What to tell someone when Firebase refuses something about their account.
// `own` has better words for some codes.
export function accountProblem(error: unknown, own: Record<string, string> = {}): string {
  const code = error instanceof FirebaseError ? error.code : '';
  return own[code] ?? PROBLEMS[code] ?? 'Something went wrong. Please try again.';
}

function currentUser(): User {
  if (!auth.currentUser) throw new Error('Not logged in');
  return auth.currentUser;
}

// Checks the password again, so nobody can take over an account that was left
// open on a shared computer.
async function confirmPassword(password: string): Promise<User> {
  const user = currentUser();
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email ?? '', password));
  return user;
}

// Sends a link to the new address. The email changes when they open it, and
// then they have to log in again.
export async function changeEmail(password: string, email: string): Promise<void> {
  await verifyBeforeUpdateEmail(await confirmPassword(password), email);
}

export async function changePassword(password: string, newPassword: string): Promise<void> {
  await updatePassword(await confirmPassword(password), newPassword);
}

const callDeleteAccount = httpsCallable<void, void>(functions, 'deleteAccount');

export async function deleteAccount(password: string): Promise<void> {
  const user = await confirmPassword(password);
  // The backend only does this for a login from the last few minutes.
  await user.getIdToken(true);
  await callDeleteAccount();
  await signOut(auth);
}
