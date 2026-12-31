import '../../SiteComponents/CategoryPills.css';
import './Tips.css';
import { useRef, useState } from 'react';
import { VisuallyHidden } from '@chakra-ui/react';
import { CARDS } from '../../cards';
import { ALL_CARDS } from '../../minorCards';
import { ELEMENTS, elementOf } from '../../elements';
import { CARD_NOTES } from './cardNotes';

// The minor suits, in the order of ALL_CARDS. Each key is also its color in index.css.
const SUITS = ['Wands', 'Cups', 'Swords', 'Pentacles'].map((name, i) => {
  const start = CARDS.length + i * 14;
  const { name: element, about } = ELEMENTS[elementOf(start)];
  return { key: name.toLowerCase(), name, about: `${element}: ${about}.`, cards: ALL_CARDS.slice(start, start + 14) };
});

const SECTIONS = [
  { key: 'majors', name: 'Major Arcana', about: 'The big moments and turning points in life.', cards: CARDS },
  ...SUITS,
];

const sectionOf = (id: number) => SECTIONS.find(({ cards }) => cards.some((card) => card.id === id))!;

// The painted cards laid out on a table. Picking one up opens it.
function CardLibrary() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);
  const card = ALL_CARDS[open];

  const pick = (id: number) => {
    setOpen(id);
    dialog.current?.showModal();
    // Opening puts the focus on a button, which can scroll the card out of sight.
    dialog.current?.scrollTo(0, 0);
  };

  const step = (by: number) => setOpen((open + by + ALL_CARDS.length) % ALL_CARDS.length);

  return (
    <>
      <nav className="library-jumps" aria-label="Parts of the library">
        {SECTIONS.map(({ key, name }) => <a key={key} className={`pill ${key}`} href={`#${key}`}>{name}</a>)}
      </nav>
      {SECTIONS.map(({ key, name, about, cards }) => (
        <section key={key} id={key} className={`library-suit ${key}`} aria-labelledby={`${key}-title`}>
          <h3 id={`${key}-title`}>{name}</h3>
          <p>{about}</p>
          <ul className="library">
            {cards.map((card) => (
              <li key={card.id}>
                <button type="button" onClick={() => pick(card.id)}>
                  <img src={card.smallImage} alt={card.name} width={360} height={618} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <dialog
        ref={dialog}
        className={`library-dialog ${sectionOf(open).key}`}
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
