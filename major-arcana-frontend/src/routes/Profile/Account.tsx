import { FormEvent, ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../../../firebase';
import { accountProblem, changeEmail, changePassword, deleteAccount } from '../../account';
import { MAX_NAME_LENGTH, saveName } from '../../profile';
import { errorText } from '../../reading';

const PASSWORD_PROBLEMS = {
  'auth/invalid-credential': "That isn't your current password.",
  'auth/wrong-password': "That isn't your current password.",
};

function problemText(error: unknown): string {
  // Ours come from the backend, and the rest from Firebase's login.
  const isOurs = error instanceof Error && 'code' in error && String(error.code).startsWith('functions/');
  return isOurs ? errorText(error) : accountProblem(error, PASSWORD_PROBLEMS);
}

type RowProps = {
  title: string;
  value: ReactNode;
  // The link that opens the form, and the button that sends it.
  action: string;
  submit: string;
  isDanger?: boolean;
  // Returns what to say afterwards.
  onSubmit: (form: FormData) => Promise<string>;
  // The fields.
  children: ReactNode;
};

// One thing about the account, with a form that opens to change it.
function Row({ title, value, action, submit, isDanger, onSubmit, children }: RowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [note, setNote] = useState('');

  const toggle = () => {
    setIsOpen(!isOpen);
    setProblem('');
    setNote('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setProblem('');
    try {
      setNote(await onSubmit(form));
      setIsOpen(false);
    } catch (error) {
      console.error(error);
      setProblem(problemText(error));
    }
    setBusy(false);
  };

  return (
    <li className="account-row">
      <div className="account-row-top">
        <div>
          <h3>{title}</h3>
          <div className="account-value">{value}</div>
        </div>
        <button type="button" className="text-link" aria-expanded={isOpen} disabled={busy} onClick={toggle}>
          {isOpen ? 'Never mind' : action}
        </button>
      </div>
      {isOpen && (
        <form className="account-form" onSubmit={handleSubmit}>
          {children}
          <div role="alert">{problem && <p className="account-problem">{problem}</p>}</div>
          <button type="submit" className={isDanger ? 'groovy-button danger' : 'groovy-button'} disabled={busy}>
            {busy ? 'One moment...' : submit}
          </button>
        </form>
      )}
      <div role="status">{note && <p>{note}</p>}</div>
    </li>
  );
}

const CurrentPassword = () => (
  <label>
    Your current password
    <input name="password" type="password" autoComplete="current-password" required />
  </label>
);

type Props = {
  name: string;
  onName: (name: string) => void;
  isOwner: boolean;
  onLogout: () => void;
};

function Account({ name, onName, isOwner, onLogout }: Props) {
  const email = auth.currentUser?.email ?? '';
  const text = (form: FormData, field: string) => String(form.get(field) ?? '');

  return (
    <section className="profile-panel">
      <h2>About you</h2>
      <ul className="account-rows">
        <Row
          title="Name"
          value={name || 'What should we call you?'}
          action={name ? 'Change' : 'Add'}
          submit="Save"
          onSubmit={async (form) => {
            const updated = text(form, 'name').trim();
            await saveName(updated);
            onName(updated);
            return updated ? `Nice to meet you, ${updated}!` : "We won't call you anything.";
          }}
        >
          <label>
            Your name
            <input name="name" defaultValue={name} maxLength={MAX_NAME_LENGTH} autoComplete="given-name" autoFocus />
          </label>
        </Row>

        <Row
          title="Email"
          value={email}
          action="Change"
          submit="Send me the link"
          onSubmit={async (form) => {
            const updated = text(form, 'email').trim();
            await changeEmail(text(form, 'password'), updated);
            return `Almost done! Open the link we sent to ${updated}, then log in with your new email. Until then, nothing changes.`;
          }}
        >
          <label>
            Your new email
            <input name="email" type="email" autoComplete="email" required autoFocus />
          </label>
          <CurrentPassword />
        </Row>

        <Row
          title="Password"
          value="Only you know it"
          action="Change"
          submit="Save my new password"
          onSubmit={async (form) => {
            await changePassword(text(form, 'password'), text(form, 'new-password'));
            return 'Your new password is saved.';
          }}
        >
          <CurrentPassword />
          <label>
            Your new password
            {/* Six is Firebase's own minimum. */}
            <input name="new-password" type="password" autoComplete="new-password" minLength={6} required />
            <small>At least 6 characters</small>
          </label>
        </Row>

        <li className="account-row">
          <div className="account-row-top">
            <div>
              <h3>Birth details</h3>
              <div className="account-value">For your chart and horoscope</div>
            </div>
            <Link className="text-link" to="/astrology">My Stars</Link>
          </div>
        </li>

        {!isOwner && (
          <Row
            title="Delete my account"
            value="Your journal, spreads and stars go with it"
            action="Delete"
            submit="Delete everything for good"
            isDanger
            onSubmit={async (form) => {
              await deleteAccount(text(form, 'password'));
              return '';
            }}
          >
            <p>
              This deletes your account and everything you saved. It can't be undone,
              and you'd need a new invite to come back. A paid level ends right away, without a refund.
            </p>
            <CurrentPassword />
          </Row>
        )}
      </ul>
      <button type="button" className="groovy-button" onClick={onLogout}>Log out</button>
    </section>
  );
}

export default Account;
