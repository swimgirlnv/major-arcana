import { Link } from 'react-router-dom';
import { smallPicture } from '../cards';
import type { Stop } from '../onward';
import './Onward.css';

// Ways on from the bottom of a page.
function Onward({ title = 'Where to next?', stops }: { title?: string; stops: Stop[] }) {
  return (
    <nav className="onward" aria-label={title}>
      <h2 className="section-title">{title}</h2>
      <ul>
        {stops.map(({ to, title: name, text, card, color }) => (
          <li key={to}>
            <Link className={color} to={to}>
              <span>
                <span className="onward-name">{name}</span>
                <span className="onward-text">{text}</span>
              </span>
              <img src={smallPicture(card)} alt="" loading="lazy" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Onward;
