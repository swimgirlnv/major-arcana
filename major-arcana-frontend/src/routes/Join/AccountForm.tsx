import { FormEvent, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../firebase';

const PROBLEMS: Record<string, string> = {
  'auth/invalid-credential': "That email and password don't match. Please try again.",
  'auth/wrong-password': "That email and password don't match. Please try again.",
  'auth/user-not-found': "That email and password don't match. Please try again.",
  'auth/user-disabled': 'This account has been turned off.',
  'auth/invalid-email': "That doesn't look like an email address.",
  'auth/email-already-in-use': 'You already have an account with that email. Log in below instead.',
  'auth/weak-password': 'That password is too easy to guess. Try a longer one.',
  'auth/too-many-requests': 'Too many tries. Take a breath and try again in a few minutes.',
  'auth/network-request-failed': "We couldn't connect. Check your internet and try again.",
};

// Logs in, or makes an account. App notices either one and moves on.
function AccountForm({ isNew = false }: { isNew?: boolean }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      await (isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password);
    } catch (error) {
      console.error(error);
      setProblem((error instanceof FirebaseError && PROBLEMS[error.code]) || 'Something went wrong. Please try again.');
      setBusy(false);
    }
  };

  return (
    <form className="account-form" onSubmit={handleSubmit}>
      <label>
        Email
        <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label>
        Password
        <input
          type="password"
          autoComplete={isNew ? 'new-password' : 'current-password'}
          required
          // Firebase's own minimum.
          minLength={isNew ? 6 : undefined}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {isNew && <small>At least 6 characters</small>}
      </label>
      <div role="alert">{problem && <p className="account-problem">{problem}</p>}</div>
      <button type="submit" className="groovy-button" disabled={busy}>
        {isNew ? (busy ? 'Making your account...' : 'Join Major Arcana') : (busy ? 'Logging in...' : 'Log in')}
      </button>
    </form>
  );
}

export default AccountForm;
