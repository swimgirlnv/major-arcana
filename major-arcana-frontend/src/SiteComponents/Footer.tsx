import { Link } from 'react-router-dom';
import './TopBar.css'

// `onLogout` is left out when nobody is logged in.
export default function Footer({ onLogout }: { onLogout?: () => void }) {
  return (
    <footer className="footer">
      {onLogout && (
        <nav aria-label="More">
          <Link to="/spreads">All spreads</Link>
          <Link to="/astrology">My Stars</Link>
          <Link to="/journal">Journal</Link>
          <Link to="/quiz">Daily quiz</Link>
          <Link to="/tips">Tarot tips</Link>
          <Link to="/about">About</Link>
          <button type="button" onClick={onLogout}>Log out</button>
        </nav>
      )}
      <p>made with love in Incline Village</p>
    </footer>
  )
}
