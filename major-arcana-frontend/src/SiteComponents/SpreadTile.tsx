import { Link } from 'react-router-dom';
import { CARD_BACK, smallPicture } from '../cards';
import { SpreadInfo, spreadPath } from '../spreads';
import './SpreadTile.css';

type Props = {
  spread: SpreadInfo;
  // The key of its category, which colors it.
  category: string;
  // A short row instead of a tall tile, for long lists.
  compact?: boolean;
  // Who made it, for one that a member published.
  madeBy?: string;
};

// How far apart the cards lean, so that twelve take no more room than five.
const lean = (count: number) => Math.min(15, 64 / Math.max(1, count - 1));

function SpreadTile({ spread, category, compact, madeBy }: Props) {
  const count = spread.positions.length;
  // One card for each in the spread, with the painted one in front.
  const angles = Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * lean(count));
  const front = Math.floor((count - 1) / 2);

  return (
    <Link className={`spread-tile ${category} ${compact ? 'compact' : ''}`} to={spreadPath(spread)}>
      <span className="spread-tile-art" aria-hidden="true">
        {angles.map((angle, i) => (
          <img
            key={i}
            className={i === front ? 'front' : undefined}
            src={i === front ? smallPicture(spread.card) : CARD_BACK}
            alt=""
            loading="lazy"
            style={{ rotate: `${i === front ? 0 : angle}deg` }}
          />
        ))}
      </span>
      <span className="spread-tile-text">
        <span className="spread-tile-title">{spread.title}</span>
        <span className="spread-tile-about">{spread.tile}</span>
        {madeBy && <span className="spread-tile-by">Made by {madeBy}</span>}
        <span className="spread-tile-count">{count} {count === 1 ? 'card' : 'cards'}</span>
      </span>
    </Link>
  );
}

export default SpreadTile;
