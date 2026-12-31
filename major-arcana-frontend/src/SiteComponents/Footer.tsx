import { Link } from 'react-router-dom';
import './TopBar.css'

type Props = {
  // Left out when the person hasn't been let in.
  onLogout?: () => void;
  // Can manage the invite link.
  isOwner?: boolean;
};

export default function Footer({ onLogout, isOwner }: Props) {
  return (
    <footer className="footer">
      {onLogout && (
        <nav aria-label="More">
          <Link to="/spreads">All spreads</Link>
          <Link to="/profile">Your profile</Link>
          <Link to="/astrology">My Stars</Link>
          <Link to="/journal">Journal</Link>
          <Link to="/friends">Friends</Link>
          <Link to="/quiz">Daily quiz</Link>
          <Link to="/tips">Tarot tips</Link>
          <Link to="/about">About</Link>
          <Link to="/" state={{ welcome: true }}>Take the tour</Link>
          {isOwner && <Link to="/invites">Invite friends</Link>}
          <button type="button" onClick={onLogout}>Log out</button>
        </nav>
      )}
      <p>made with love in Incline Village</p>
    </footer>
  )
}
