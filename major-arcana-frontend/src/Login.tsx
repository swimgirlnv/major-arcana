import { useLocation } from 'react-router-dom';
import { readShareLink } from './mySpreads';
import AccountForm from './routes/Join/AccountForm';
import Doorway from './routes/Join/Doorway';

function Login() {
  const { pathname, hash } = useLocation();
  // The link carries the spread, so a friend without an account can read it.
  const shared = pathname === '/build' ? readShareLink(hash) : undefined;

  // Logging in goes on to the friend link or the group's spread.
  const isFriendLink = pathname.startsWith('/friends/');

  return (
    <Doorway title={shared ? 'A friend shared a spread' : isFriendLink ? 'A friend is waiting' : 'Welcome to Major Arcana!'} cards={[18, 17, 19]}>
      {shared && (
        <section className="shared-spread">
          <h2>{shared.name || 'A tarot spread'}</h2>
          <ol>
            {shared.positions.map((position, i) => <li key={i}>{position || `Card ${i + 1}`}</li>)}
          </ol>
        </section>
      )}
      <p>
        {shared
          ? 'Try it with your own deck, or log in to have your cards read here. '
          : isFriendLink ? 'Log in and you\'ll go right to them. ' : ''}
        Major Arcana is invite-only for now. If you're new, ask a friend for the invite link.
      </p>
      <AccountForm />
    </Doorway>
  );
}

export default Login;
