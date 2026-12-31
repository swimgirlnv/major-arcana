import { Link } from 'react-router-dom';
import { smallPicture } from '../cards';
import { CATEGORIES } from '../spreads';
import './CardFan.css';

// A hand of painted cards, one for each kind of spread.
function CardFan() {
  return (
    <nav className="card-fan" aria-label="Kinds of spreads">
      {CATEGORIES.map(({ key, name, card }) => (
        <Link key={key} className={key} to={`/${key}`}>
          <span className="card-fan-name">{name}</span>
          <img src={smallPicture(card)} alt="" width={360} height={618} />
        </Link>
      ))}
    </nav>
  );
}

export default CardFan;
