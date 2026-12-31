import { FormEvent, useRef, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../../../firebase';
import { accountProblem } from '../../account';
import { MAX_NAME_LENGTH } from '../../profile';

const MISMATCH = "That email and password don't match. Please try again.";
const PROBLEMS = {
  'auth/invalid-credential': MISMATCH,
  'auth/wrong-password': MISMATCH,
  'auth/user-not-found': MISMATCH,
  'auth/email-already-in-use': 'You already have an account with that email. Log in below instead.',
};

// Logs in, or makes an account. App notices either one and moves on.
function AccountForm({ isNew = false }: { isNew?: boolean }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [note, setNote] = useState('');
  const emailField = useRef<HTMLInputElement>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setProblem('');
    setNote('');
    try {
      const { user } = await (isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password);
      // They can also say it later, so a failure here is no reason to stop.
      if (isNew && name.trim()) await updateProfile(user, { displayName: name.trim() }).catch(console.error);
    } catch (error) {
      console.error(error);
      setProblem(accountProblem(error, PROBLEMS));
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    setProblem('');
    setNote('');
    // Shows the browser's own hint if the email is missing or looks wrong.
    if (!emailField.current?.reportValidity()) return;
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error(error);
      // An unknown address gets the same note, so nobody can check who has an account.
      if (!(error instanceof FirebaseError && error.code === 'auth/user-not-found')) {
        setProblem(accountProblem(error, PROBLEMS));
        setBusy(false);
        return;
      }
    }
    setNote(`If ${email} has an account, a link to pick a new password is on its way. Check your spam folder too.`);
    setBusy(false);
  };

  return (
    <form className="account-form" onSubmit={handleSubmit}>
      {isNew && (
        <label>
          Your name
          <input autoComplete="name" maxLength={MAX_NAME_LENGTH} value={name} onChange={(event) => setName(event.target.value)} />
          <small>Optional. Friends on the site can find you by it.</small>
        </label>
      )}
      <label>
        Email
        <input ref={emailField} type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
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
      {!isNew && (
        <button type="button" className="text-link" disabled={busy} onClick={handleForgot}>Forgot your password?</button>
      )}
      <div role="status">{note && <p>{note}</p>}</div>
    </form>
  );
}

export default AccountForm;
