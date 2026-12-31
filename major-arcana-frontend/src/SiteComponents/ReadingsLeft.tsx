import { Link } from 'react-router-dom';
import { dayText, useAllowance } from '../allowance';
import './ReadingsLeft.css';

// Goes next to a button that uses up a reading.
function ReadingsLeft() {
  const allowance = useAllowance();
  if (!allowance) return null;
  const { left, level, resting, resetsAt } = allowance;
  const isOut = left === 0 || resting;

  return (
    <p className="readings-left">
      {left === 0 && `You're out of readings until ${dayText(resetsAt)}. `}
      {left > 0 && (resting
        ? "Today's free readings are all used up. Come back tomorrow, or pick a level to keep going. "
        : `${left} ${left === 1 ? 'reading' : 'readings'} left this month. `)}
      <Link className="text-link" to="/profile">{isOut && !level ? 'Get more readings' : 'How it works'}</Link>
    </p>
  );
}

export default ReadingsLeft;
