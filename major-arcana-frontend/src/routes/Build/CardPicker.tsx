import { FormEvent, useEffect, useRef, useState } from 'react';
import type { TarotCardInfo } from '../../cards';
import { searchCards } from '../../cardSearch';

type Props = {
  // What the card will stand for.
  position: string;
  // Ids of cards that are already elsewhere in the spread.
  used: Set<number>;
  onPick: (id: number) => void;
  onClose: () => void;
}

// A dialog for finding one card by its name or meaning.
function CardPicker({ position, used, onPick, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const { byName, byMeaning } = searchCards(search);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    // Opening a dialog focuses its first button instead.
    input.current?.focus();
  }, []);

  const pick = (id: number) => {
    onPick(id);
    // Closing puts the focus back on the spot, then calls onClose.
    dialog.current?.close();
  };

  // Enter picks the first free card. It goes by meaning only when no name fits.
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const first = (byName.length ? byName : byMeaning).find(({ id }) => !used.has(id));
    if (search.trim() && first) pick(first.id);
  };

  const results = (cards: TarotCardInfo[]) => (
    <ul className="picker-cards">
      {cards.map(({ id, name, smallImage }) => (
        <li key={id}>
          <button type="button" disabled={used.has(id)} onClick={() => pick(id)}>
            <img src={smallImage} alt="" loading="lazy" />
            <span>{name}</span>
            {used.has(id) && <small>Already in your spread</small>}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <dialog
      ref={dialog}
      className="card-picker"
      aria-label={`Choose a card for: ${position}`}
      onClose={onClose}
      // A click on the dialog itself is on the backdrop, outside its content.
      onClick={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="picker-content">
        <form className="picker-search" onSubmit={handleSubmit}>
          <h2>{position}</h2>
          <button type="button" className="text-link" onClick={() => dialog.current?.close()}>Close</button>
          <input
            ref={input}
            type="search"
            aria-label="Search the cards"
            placeholder="Try fool, 3 of cups or love"
            autoComplete="off"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </form>
        <div className="picker-results">
          <p role="status" className={byName.length + byMeaning.length ? 'picker-count' : undefined}>
            {byName.length + byMeaning.length
              ? `${byName.length + byMeaning.length} cards`
              : 'No cards match that. Try part of a name, a suit or a feeling.'}
          </p>
          {byName.length > 0 && results(byName)}
          {byMeaning.length > 0 && (
            <>
              <h3>Cards about "{search.trim()}"</h3>
              {results(byMeaning)}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default CardPicker;
