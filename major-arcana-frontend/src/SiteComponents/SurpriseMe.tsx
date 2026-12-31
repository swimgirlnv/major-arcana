import { useLocation, useNavigate } from 'react-router-dom';
import { randomSpread, spreadPath } from '../spreads';

// Opens a spread picked at random. Spread.tsx says that the cards chose it.
function SurpriseMe({ className = 'groovy-button' }: { className?: string }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <button type="button" className={className} onClick={() => navigate(spreadPath(randomSpread(pathname)), { state: { surprise: true } })}>
      {className === 'text-link' ? 'Pick again' : 'Surprise me'}
    </button>
  );
}

export default SurpriseMe;
