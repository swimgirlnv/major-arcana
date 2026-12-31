import { useState } from 'react';
import { ALL_CARDS } from '../../minorCards';
import { MAX_POSITION_LENGTH, MAX_SPOTS } from '../../mySpreads';
import DrawnCardImage from '../Journal/DrawnCardImage';
import CardPicker from './CardPicker';

export type Spot = {
  // Stays with the spot when it moves.
  key: number;
  position: string;
  // Missing until the person chooses a card.
  id?: number;
  reversed: boolean;
};

const EXAMPLES = ['Where I am now', "What's in my way", 'What to do next'];

export const spotName = (spot: Spot, index: number) => spot.position.trim() || `Card ${index + 1}`;

type Props = {
  spots: Spot[];
  onChange: (spots: Spot[]) => void;
  // False when the site deals the cards, so there are none to choose.
  choosesCards: boolean;
  disabled: boolean;
}

// The spots of a spread, where the person writes what each one stands for and
// chooses its card.
function SpreadSpots({ spots, onChange, choosesCards, disabled }: Props) {
  const [picking, setPicking] = useState<number>();
  const pickingIndex = spots.findIndex(({ key }) => key === picking);

  const change = (key: number, changes: Partial<Spot>) =>
    onChange(spots.map((spot) => (spot.key === key ? { ...spot, ...changes } : spot)));

  const move = (index: number, to: number) => {
    const moved = [...spots];
    moved.splice(to, 0, ...moved.splice(index, 1));
    onChange(moved);
  };

  const add = () =>
    onChange([...spots, { key: Math.max(...spots.map(({ key }) => key)) + 1, position: '', reversed: false }]);

  return (
    <fieldset className="spread-spots" disabled={disabled}>
      <ol className="card-row small">
        {spots.map((spot, i) => {
          const name = spotName(spot, i);
          const card = spot.id === undefined ? undefined : ALL_CARDS[spot.id];
          return (
            <li key={spot.key}>
              <textarea
                rows={2}
                aria-label={`What card ${i + 1} stands for`}
                placeholder={EXAMPLES[i] ? `Such as "${EXAMPLES[i]}"` : 'What does this card stand for?'}
                value={spot.position}
                maxLength={MAX_POSITION_LENGTH}
                // A position is one line, however long it wraps.
                onChange={(event) => change(spot.key, { position: event.target.value.replace(/\n/g, ' ') })}
              />
              {choosesCards && <button
                type="button"
                className="spot-card"
                aria-label={card ? `Change ${card.name}, the card for: ${name}` : `Choose a card for: ${name}`}
                onClick={() => setPicking(spot.key)}
              >
                {spot.id !== undefined
                  ? <DrawnCardImage card={{ id: spot.id, reversed: spot.reversed }} />
                  : <span className="spot-empty">Choose a card</span>}
              </button>}
              {/* The card shows its own name, which is upside down when it's reversed. */}
              {choosesCards && card && spot.reversed && <p className="spot-name">{card.name}</p>}
              {choosesCards && <label className="spot-reversed">
                <input
                  type="checkbox"
                  checked={spot.reversed}
                  onChange={(event) => change(spot.key, { reversed: event.target.checked })}
                />
                Reversed
              </label>}
              <div className="spot-actions">
                <button type="button" aria-label={`Move ${name} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)}>←</button>
                <button
                  type="button"
                  className="text-link"
                  aria-label={`Remove ${name}`}
                  disabled={spots.length === 1}
                  onClick={() => onChange(spots.filter(({ key }) => key !== spot.key))}
                >
                  Remove
                </button>
                <button type="button" aria-label={`Move ${name} later`} disabled={i === spots.length - 1} onClick={() => move(i, i + 1)}>→</button>
              </div>
            </li>
          );
        })}
      </ol>
      {spots.length < MAX_SPOTS && (
        <button type="button" className="groovy-button spot-add" onClick={add}>Add another card</button>
      )}
      {pickingIndex !== -1 && (
        <CardPicker
          position={spotName(spots[pickingIndex], pickingIndex)}
          used={new Set(spots.flatMap(({ key, id }) => (key !== picking && id !== undefined ? [id] : [])))}
          onPick={(id) => change(spots[pickingIndex].key, { id })}
          onClose={() => setPicking(undefined)}
        />
      )}
    </fieldset>
  );
}

export default SpreadSpots;
