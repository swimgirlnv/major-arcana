import './TopBar.css';
import { NavLink } from "react-router-dom";
import TarotSpreads from './TarotSpreads';
import logo from '../assets/logo.webp';

type Props = {
  userName?: string,
  pictureURL?: string,
  onLogout: () => void
}

function TopBar({ onLogout }: Props) {
  return (
    <nav className="top-bar" aria-label="Main">
      <NavLink className="top-bar-logo" to="/">
        <img src={logo} alt="Home" />
      </NavLink>
      <TarotSpreads />
      <NavLink className="nav-link" to="/tips">Tarot Tips</NavLink>
      <NavLink className="nav-link" to="/astrology">My Stars</NavLink>
      <NavLink className="nav-link" to="/journal">Journal</NavLink>
      <NavLink className="nav-link" to="/about">About</NavLink>
      <button type="button" className="nav-link log-out" onClick={onLogout}>Log Out</button>
    </nav>
  );
}

export default TopBar;
