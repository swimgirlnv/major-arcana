import { useEffect, useRef, useState } from 'react';
import { smallPicture } from '../../cards';
import { ALL_CARDS } from '../../minorCards';
import { keywords, Question } from '../../quiz';
import { CARD_NOTES } from '../Tips/cardNotes';
import { CLOSEUPS } from './closeups';

const CHEERS = ['Far out!', 'Groovy!', 'You dig it!', 'Right on!', 'Outta sight!'];

// How much of the card's width a close-up shows, and the same square as a share
// of its height.
const CLOSEUP_WIDTH = 0.4;
const CLOSEUP_HEIGHT = (CLOSEUP_WIDTH * 380) / 652;

function Closeup({ card }: { card: number }) {
  const { x, y, alt } = CLOSEUPS[card];
  const along = (middle: number, size: number) => `${((middle - size / 2) / (1 - size)) * 100}%`;
  return (
    <div
      className="quiz-closeup"
      role="img"
      aria-label={alt}
      style={{
        backgroundImage: `url(${ALL_CARDS[card].image})`,
        backgroundSize: `${100 / CLOSEUP_WIDTH}% auto`,
        backgroundPosition: `${along(x, CLOSEUP_WIDTH)} ${along(y, CLOSEUP_HEIGHT)}`,
      }}
    />
  );
}

// Such as "The Star", "Death" or "the Three of Cups".
function inSentence(card: number): string {
  const { name } = ALL_CARDS[card];
  return name.includes(' of ') ? `the ${name}` : name;
}

function prompt({ kind, card }: Question): string {
  const { name } = ALL_CARDS[card];
  if (kind === 'closeup') return 'Which card is this a little piece of?';
  if (kind === 'picture') return 'Which card goes with these words?';
  if (kind === 'reversed') return `${name} landed upside down. What does it mean now?`;
  return `What does ${inSentence(card)} stand for?`;
}

type Props = {
  question: Question;
  number: number;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  nextLabel: string;
};

function QuestionCard({ question, number, onAnswer, onNext, nextLabel }: Props) {
  const { kind, card, options } = question;
  const [picked, setPicked] = useState<number>();
  const heading = useRef<HTMLHeadingElement>(null);
  const verdict = useRef<HTMLHeadingElement>(null);
  const answered = picked !== undefined;
  const info = ALL_CARDS[card];

  // Moves on to each new question, but doesn't jump down the page for the first.
  useEffect(() => {
    if (number === 0) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest('.quiz-panel')?.scrollIntoView();
  }, [number]);

  useEffect(() => {
    if (!answered) return;
    verdict.current?.focus({ preventScroll: true });
    verdict.current?.closest('.quiz-reveal')?.scrollIntoView({ block: 'nearest' });
  }, [answered]);

  const pick = (option: number) => {
    setPicked(option);
    onAnswer(option === card);
  };

  const mark = (option: number) => {
    if (!answered) return undefined;
    if (option === card) return 'right';
    return option === picked ? 'wrong' : 'other';
  };

  return (
    <>
      <h2 ref={heading} tabIndex={-1}>{prompt(question)}</h2>
      <div className={`quiz-question ${kind}`}>
        {kind === 'closeup' && <Closeup card={card} />}
        {kind === 'picture' && <p className="quiz-words">{info.upright}</p>}
        {(kind === 'upright' || kind === 'reversed') && (
          <img className={`quiz-card ${kind}`} src={info.image} alt="" />
        )}
        <ul className={`quiz-options ${kind === 'picture' ? 'pictures' : ''}`}>
          {options.map((option) => (
            <li key={option}>
              <button type="button" className={mark(option)} disabled={answered} onClick={() => pick(option)}>
                {kind === 'picture'
                  ? <img src={smallPicture(option)} alt={ALL_CARDS[option].name} width={360} height={618} />
                  : <span>{kind === 'closeup' ? ALL_CARDS[option].name : keywords(option, kind)}</span>}
                {mark(option) === 'right' && <b className="quiz-mark">✓ This one</b>}
                {mark(option) === 'wrong' && <b className="quiz-mark">Your pick</b>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {answered && (
        <div className="quiz-reveal">
          <div className="quiz-answer">
            {kind === 'closeup' && <img src={smallPicture(card)} alt="" />}
            <div>
              <h3 ref={verdict} tabIndex={-1}>
                {picked === card ? CHEERS[number % CHEERS.length] : `Not quite. It's ${inSentence(card)}.`}
              </h3>
              {CARD_NOTES[card] && <p>{CARD_NOTES[card]}</p>}
              <p><b>Upright:</b> {info.upright}</p>
              <p><b>Reversed:</b> {info.reverse}</p>
            </div>
          </div>
          <button type="button" className="groovy-button" onClick={onNext}>{nextLabel}</button>
        </div>
      )}
    </>
  );
}

export default QuestionCard;
