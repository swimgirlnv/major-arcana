import './Tips.css';
import { useRef, useState } from 'react';
import { VisuallyHidden } from '@chakra-ui/react';
import { CARDS, smallPicture } from '../../cards';
import { CARD_NOTES } from './cardNotes';

// The painted cards laid out on a table. Picking one up opens it.
function CardLibrary() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);
  const card = CARDS[open];

  const pick = (id: number) => {
    setOpen(id);
    dialog.current?.showModal();
    // Opening puts the focus on a button, which can scroll the card out of sight.
    dialog.current?.scrollTo(0, 0);
  };

  const step = (by: number) => setOpen((open + by + CARDS.length) % CARDS.length);

  return (
    <>
      <ul className="library">
        {CARDS.map(({ id, name }) => (
          <li key={id}>
            <button type="button" onClick={() => pick(id)}>
              <img src={smallPicture(id)} alt={name} width={360} height={618} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="library-dialog"
        aria-labelledby="library-name"
        // Only the backdrop is the dialog itself. Everything else is inside it.
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      >
        <div className="library-open">
          <img key={card.id} src={card.image} alt="" />
          <div aria-live="polite">
            {/* For screen readers. Everyone else can read it on the card. */}
            <VisuallyHidden as="h3" id="library-name">{card.name}</VisuallyHidden>
            <p className="library-note">{CARD_NOTES[card.id]}</p>
            <p><b>Upright:</b> {card.upright}</p>
            <p><b>Reversed:</b> {card.reverse}</p>
            <div className="library-buttons">
              <button type="button" className="groovy-button" onClick={() => step(-1)}>Previous</button>
              <button type="button" className="groovy-button" onClick={() => step(1)}>Next</button>
              <button type="button" className="text-link" onClick={() => dialog.current?.close()}>Put it back</button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}

export default CardLibrary;
