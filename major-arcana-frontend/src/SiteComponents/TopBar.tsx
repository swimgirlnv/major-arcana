import './TopBar.css';
import { NavLink } from "react-router-dom";
import TarotSpreads from './TarotSpreads';
import logo from '../assets/logo.webp';

type Props = {
  onLogout: () => void
}

// About and Log Out are also in the footer, the only place for them on a phone.
function TopBar({ onLogout }: Props) {
  return (
    <nav className="top-bar" aria-label="Main">
      <NavLink className="top-bar-logo" to="/">
        <img src={logo} alt="Home" />
      </NavLink>
      <TarotSpreads />
      <NavLink className="nav-link" to="/astrology">My Stars</NavLink>
      <NavLink className="nav-link" to="/journal">Journal</NavLink>
      <NavLink className="nav-link" to="/tips">Tips</NavLink>
      <NavLink className="nav-link wide-only" to="/about">About</NavLink>
      <button type="button" className="nav-link wide-only log-out" onClick={onLogout}>Log Out</button>
    </nav>
  );
}

export default TopBar;
