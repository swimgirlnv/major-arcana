import { Link } from 'react-router-dom';
import { resetTime, useAllowance } from '../allowance';
import './ReadingsLeft.css';

// Goes next to a button that uses up a reading.
function ReadingsLeft() {
  const allowance = useAllowance();
  if (!allowance) return null;
  const { left } = allowance;

  return (
    <p className="readings-left">
      {left > 0
        ? `${left} ${left === 1 ? 'reading' : 'readings'} left today. `
        : `You're out of readings for now. You get more ${resetTime(allowance)}. `}
      <Link className="text-link" to="/profile">How it works</Link>
    </p>
  );
}

export default ReadingsLeft;
