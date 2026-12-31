import { Link } from 'react-router-dom';
import { deleteSpread, SavedSpread } from '../../mySpreads';
import { PublishedSpread, publishedPath } from '../../published';
import ConfirmDelete from '../../SiteComponents/ConfirmDelete';
import ShareSpread from './ShareSpread';

const SHOWN = 4;

type Props = {
  spreads: SavedSpread[];
  // The one being used now.
  openId?: string;
  publishedAs: (spread: SavedSpread) => PublishedSpread | undefined;
  onDeal: (spread: SavedSpread) => void;
  // Puts it in the builder.
  onOpen: (spread: SavedSpread) => void;
  onDeleted: (id: string) => void;
  disabled: boolean;
}

function SavedSpreads({ spreads, openId, publishedAs, onDeal, onOpen, onDeleted, disabled }: Props) {
  return (
    <section className="saved-spreads">
      <h2 className="section-title">Your spreads</h2>
      <ul className="card-row">
        {spreads.map((spread) => {
          const { id, name, positions } = spread;
          const published = publishedAs(spread);
          const more = positions.length - SHOWN;
          return (
            <li key={id} className={id === openId ? 'open' : undefined}>
              <h3>{name}</h3>
              <ol>
                {positions.slice(0, SHOWN).map((position, i) => <li key={i}>{position || `Card ${i + 1}`}</li>)}
              </ol>
              {more > 0 && <p>and {more} more {more === 1 ? 'card' : 'cards'}</p>}
              <div className="saved-actions">
                <button type="button" className="groovy-button" aria-label={`Shuffle for ${name}`} disabled={disabled} onClick={() => onDeal(spread)}>
                  Shuffle and flip
                </button>
                <button type="button" className="text-link" aria-label={`Open ${name}`} disabled={disabled} onClick={() => onOpen(spread)}>
                  Open
                </button>
                <ShareSpread layout={spread} className="text-link" />
              </div>
              {published && <p className="saved-published"><Link className="text-link" to={publishedPath(published.id)}>Published for everyone</Link></p>}
              <ConfirmDelete
                label="Delete"
                question={`Delete "${name}"? Readings in your journal will stay.${published ? ' So will the published one, until you take it down on its page.' : ''}`}
                onDelete={async () => {
                  await deleteSpread(id);
                  onDeleted(id);
                }}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default SavedSpreads;
