import { deleteSpread, SavedSpread } from '../../mySpreads';
import ConfirmDelete from '../../SiteComponents/ConfirmDelete';
import ShareSpread from './ShareSpread';

const SHOWN = 4;

type Props = {
  spreads: SavedSpread[];
  // The one being used now.
  openId?: string;
  onUse: (spread: SavedSpread) => void;
  onDeleted: (id: string) => void;
  disabled: boolean;
}

function SavedSpreads({ spreads, openId, onUse, onDeleted, disabled }: Props) {
  return (
    <section className="saved-spreads">
      <h2 className="section-title">Your spreads</h2>
      <ul className="card-row">
        {spreads.map((spread) => {
          const { id, name, positions } = spread;
          const more = positions.length - SHOWN;
          return (
            <li key={id} className={id === openId ? 'open' : undefined}>
              <h3>{name}</h3>
              <ol>
                {positions.slice(0, SHOWN).map((position, i) => <li key={i}>{position || `Card ${i + 1}`}</li>)}
              </ol>
              {more > 0 && <p>and {more} more {more === 1 ? 'card' : 'cards'}</p>}
              <div className="saved-actions">
                <button type="button" className="groovy-button" aria-label={`Use ${name}`} disabled={disabled} onClick={() => onUse(spread)}>
                  Use this
                </button>
                <ShareSpread layout={spread} className="text-link" />
              </div>
              <ConfirmDelete
                label="Delete"
                question={`Delete "${name}"? Readings in your journal will stay.`}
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
