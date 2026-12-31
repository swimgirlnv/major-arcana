import { useEffect, useRef, useState } from 'react';
import { CARD_BACK, smallPicture } from '../cards';
import './Tour.css';

const STEPS = [
  {
    color: 'love',
    pictures: [6, 7, 18].map(smallPicture),
    title: 'Pick a spread',
    text: 'Each one lays out the cards for something different, like love, work or the day ahead. Can\'t choose? Press "Surprise me".',
  },
  {
    color: 'stars',
    pictures: [CARD_BACK, CARD_BACK, CARD_BACK],
    title: 'Ask, then shuffle',
    text: "Type what's on your mind, choose one of our four readers, and swirl the deck until it feels right.",
  },
  {
    color: 'journal',
    pictures: [2, 9, 17].map(smallPicture),
    title: 'Keep the good ones',
    text: 'Save a reading to your journal and jot down what it meant. Over time, you\'ll see which cards keep following you.',
  },
  {
    color: 'daily',
    pictures: [CARD_BACK],
    title: 'Start with one card',
    text: 'Your card of the day is face down and waiting. Turn it over, and come back tomorrow for the next.',
  },
];

// A short look around for someone new. `onClose` gets true if they went all
// the way to the end.
function Tour({ onClose }: { onClose: (finished: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const { color, pictures, title, text } = STEPS[step];
  const isLast = step === STEPS.length - 1;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    // Reads out each step to someone using a screen reader.
    heading.current?.focus();
  }, [step]);

  return (
    // Escape also closes it.
    <dialog ref={dialog} className="tour" aria-label="A quick tour" onClose={() => onClose(false)}>
      <div className={`tour-cards ${color}`} aria-hidden="true">
        {pictures.map((picture, i) => <img key={`${step}-${i}`} src={picture} alt="" />)}
      </div>
      <div className="tour-words">
        <p className="tour-step">{step + 1} of {STEPS.length}</p>
        <h2 ref={heading} tabIndex={-1}>{title}</h2>
        <p>{text}</p>
        <div className="tour-actions">
          {!isLast && (
            <button type="button" className="text-link" onClick={() => onClose(false)}>Skip the tour</button>
          )}
          <button type="button" className="groovy-button" onClick={() => (isLast ? onClose(true) : setStep(step + 1))}>
            {isLast ? 'Show me my card' : 'Next'}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default Tour;
