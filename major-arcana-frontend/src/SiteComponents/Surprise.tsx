import { useEffect, useState } from 'react';
import { onSurprise, SURPRISES } from '../surprises';
import './Surprise.css';

const SHOWN_MS = 6000;

// Says what a card was hiding, over whichever page it was turned on. With
// animations turned off, only the words appear.
function Surprise() {
  const [shown, setShown] = useState<{ cardId: number; time: number } | null>(null);

  useEffect(() => onSurprise((cardId) => setShown({ cardId, time: Date.now() })), []);

  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(null), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [shown]);

  const surprise = shown && SURPRISES[shown.cardId];

  return (
    <div className="surprise">
      {surprise?.tide && <div key={shown!.time} className="surprise-tide" />}
      <p role="status">{surprise && <span key={shown!.time}>{surprise.caption}</span>}</p>
    </div>
  );
}

export default Surprise;
