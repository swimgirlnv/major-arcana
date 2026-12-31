import './TopBar.css';
import { NavLink } from "react-router-dom";
import TarotSpreads from './TarotSpreads';
import { useAllowance, useAllowanceUpdates } from '../allowance';
import { useWaitingRequests, useWaitingUpdates } from '../friends';
import logo from '../assets/logo.webp';

type Props = {
  onLogout: () => void
}

// The wide-only links are also in the footer, the only place for them on a phone.
function TopBar({ onLogout }: Props) {
  useAllowanceUpdates();
  useWaitingUpdates();
  const waiting = useWaitingRequests();
  const left = useAllowance()?.left;

  return (
    <nav className="top-bar" aria-label="Main">
      <NavLink className="top-bar-logo" to="/">
        <img src={logo} alt="Home" />
      </NavLink>
      <TarotSpreads />
      <NavLink className="nav-link" to="/astrology">My Stars</NavLink>
      <NavLink className="nav-link" to="/journal">Journal</NavLink>
      <NavLink className="nav-link wide-only friends-link" to="/friends">
        Friends
        {waiting > 0 && <span className="left-badge" aria-label={`${waiting} friend ${waiting === 1 ? 'request' : 'requests'}`}>{waiting}</span>}
      </NavLink>
      <NavLink className="nav-link wide-only" to="/tips">Tips</NavLink>
      <NavLink className="nav-link wide-only" to="/about">About</NavLink>
      <NavLink
        className="nav-link profile-link"
        to="/profile"
        aria-label={left === undefined ? 'Profile' : `Profile, ${left} ${left === 1 ? 'reading' : 'readings'} left this month`}
      >
        <span className="profile-word">Profile</span>
        {left !== undefined && <span className="left-badge">{left}</span>}
      </NavLink>
      <button type="button" className="nav-link wide-only log-out" onClick={onLogout}>Log Out</button>
    </nav>
  );
}

export default TopBar;
