import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FirebaseError } from 'firebase/app';
import { httpsCallable } from 'firebase/functions';
import { Button, Card, CardBody } from '@chakra-ui/react';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { functions } from '../../firebase';
import { DrawnCard } from '../cards';
import { DEFAULT_READER, ReaderKey, READERS } from '../readers';
import AskReader from './AskReader';
import FlipCardPrompt from './FlipCardPrompt';
import SaveReading from './SaveReading';
import ShuffleRitual from './ShuffleRitual';
import TarotCard from './TarotCard';
import '../routes/spread.css';

type Props = {
  // The spread's key in backend/functions/src/spreads.ts.
  spread: string;
  title: string;
  description: string;
  heroClassName: string;
  backTo: string;
  // The heading over each card, in the order the backend expects.
  positions: string[];
}

type ReadingRequest = {
  spread: string;
  cards: { id: number; reversed: boolean }[];
  question?: string;
  reader: ReaderKey;
};

const getReading = httpsCallable<ReadingRequest, { reading: string }>(
  functions,
  'getReading',
  { timeout: 120_000 },
);

// These errors carry a message that the backend wrote for the reader.
const READER_ERRORS = ['functions/unauthenticated', 'functions/resource-exhausted', 'functions/unavailable'];

function Spread({ spread, title, description, heroClassName, backTo, positions }: Props) {
  const navigate = useNavigate();
  // Empty until the person has shuffled and picked.
  const [cards, setCards] = useState<DrawnCard[]>([]);
  const cardsRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [question, setQuestion] = useState('');
  const [reader, setReader] = useState<ReaderKey>(DEFAULT_READER);
  const [reading, setReading] = useState('');
  const [status, setStatus] = useState<'ready' | 'loading' | 'done'>('ready');

  const asked = { reader, ...(question.trim() && { question: question.trim() }) };
  const allRevealed = revealed.length === positions.length;

  // The cards take the shuffle table's place, so bring them into view.
  useEffect(() => {
    if (!cards.length) return;
    cardsRef.current?.focus({ preventScroll: true });
    cardsRef.current?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [cards]);

  const handleReading = async () => {
    setStatus('loading');
    setReading(`${READERS[reader].name} is looking at your cards...`);
    try {
      const result = await getReading({ spread, cards: cards.map(({ id, reversed }) => ({ id, reversed })), ...asked });
      setReading(result.data.reading);
      setStatus('done');
    } catch (error) {
      console.error(error);
      setReading(
        error instanceof FirebaseError && READER_ERRORS.includes(error.code)
          ? error.message
          : 'Something went wrong. Please try again.',
      );
      setStatus('ready');
    }
  };

  return (
    <div className="spread-page">
      <div className="hero-container">
        <div className={heroClassName}>
          <h1>
            <Button aria-label="Back" onClick={() => navigate(backTo)} background="transparent" size="m" _hover={{ backgroundColor: 'transparent' }}><ArrowBackIcon /></Button>
            {title}
          </h1>
          <p>{description}</p>
          <FlipCardPrompt />
        </div>
      </div>
      <AskReader
        question={question}
        onQuestion={setQuestion}
        reader={reader}
        onReader={setReader}
        disabled={status !== 'ready'}
      />
      {!cards.length ? (
        <ShuffleRitual positions={positions} onDeal={setCards} />
      ) : (
        <div className="content-box dealt" ref={cardsRef} tabIndex={-1} aria-label="Your cards" role="group">
          {cards.map((card, i) => (
            <TarotCard
              key={card.id}
              header={positions[i]}
              card={card}
              onReveal={() => setRevealed((ids) => (ids.includes(card.id) ? ids : [...ids, card.id]))}
            />
          ))}
        </div>
      )}
      <div className="reading" hidden={!cards.length}>
        <Card maxW="lg" w="100%" boxShadow="none">
          <Button
            className="CotD"
            onClick={handleReading}
            isDisabled={!allRevealed || status !== 'ready'}
          >
            {allRevealed ? 'Get your reading!' : 'Flip every card to get your reading'}
          </Button>
          <CardBody whiteSpace="pre-wrap" aria-live="polite">{reading}</CardBody>
          {status === 'done' && (
            <SaveReading
              entry={{
                spread,
                title,
                positions,
                cards: cards.map(({ id, reversed }) => ({ id, reversed })),
                reading,
                ...asked,
              }}
            />
          )}
        </Card>
      </div>
    </div>
  );
}

export default Spread;
