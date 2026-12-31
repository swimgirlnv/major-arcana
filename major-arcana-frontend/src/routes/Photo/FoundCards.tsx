import { ALL_CARDS } from '../../minorCards';
import type { PhotoCard } from '../../reading';
import DrawnCardImage from '../Journal/DrawnCardImage';

// The backend has the same limits.
const MAX_CARDS = 22;
const MAX_POSITION_LENGTH = 60;

type Props = {
  cards: PhotoCard[];
  onChange: (cards: PhotoCard[]) => void;
  disabled: boolean;
}

// The cards from the photo, which the person can correct.
function FoundCards({ cards, onChange, disabled }: Props) {
  const used = new Set(cards.map((card) => card.id));

  const change = (index: number, changes: Partial<PhotoCard>) =>
    onChange(cards.map((card, i) => (i === index ? { ...card, ...changes } : card)));

  const add = () => {
    const unused = ALL_CARDS.find((card) => !used.has(card.id))!;
    onChange([...cards, { id: unused.id, reversed: false, position: `Card ${cards.length + 1}` }]);
  };

  return (
    <fieldset className="found-cards" disabled={disabled}>
      <ol className="card-row small">
        {cards.map((card, i) => {
          const { name } = ALL_CARDS[card.id];
          return (
            // A changed card stays in its place, so its place is its key.
            <li key={i}>
              <input
                className="found-position"
                aria-label={`What card ${i + 1} stands for`}
                value={card.position}
                maxLength={MAX_POSITION_LENGTH}
                onChange={(event) => change(i, { position: event.target.value })}
              />
              <DrawnCardImage card={card} />
              <select
                aria-label={`Card ${i + 1}`}
                value={card.id}
                onChange={(event) => change(i, { id: Number(event.target.value) })}
              >
                {ALL_CARDS.map(({ id, name }) => (
                  <option key={id} value={id} disabled={id !== card.id && used.has(id)}>{name}</option>
                ))}
              </select>
              <label className="found-reversed">
                <input
                  type="checkbox"
                  checked={card.reversed}
                  onChange={(event) => change(i, { reversed: event.target.checked })}
                />
                Reversed
              </label>
              <button
                type="button"
                className="text-link"
                aria-label={`Remove ${name}`}
                onClick={() => onChange(cards.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </li>
          );
        })}
      </ol>
      {cards.length < MAX_CARDS && (
        <button type="button" className="text-link found-add" onClick={add}>Add a card we missed</button>
      )}
    </fieldset>
  );
}

export default FoundCards;
