import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FirebaseError } from 'firebase/app';
import { httpsCallable } from 'firebase/functions';
import { Button, Card, CardBody } from '@chakra-ui/react';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { functions } from '../../firebase';
import { drawCards } from '../cards';
import { getReadingSigns, ReadingSigns } from '../profile';
import FlipCardPrompt from './FlipCardPrompt';
import SaveReading from './SaveReading';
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

const getReading = httpsCallable<
  { spread: string; cards: { id: number; reversed: boolean }[]; astrology?: ReadingSigns },
  { reading: string }
>(
  functions,
  'getReading',
  { timeout: 120_000 },
);

// These errors carry a message that the backend wrote for the reader.
const READER_ERRORS = ['functions/unauthenticated', 'functions/resource-exhausted', 'functions/unavailable'];

function Spread({ spread, title, description, heroClassName, backTo, positions }: Props) {
  const navigate = useNavigate();
  const [cards] = useState(() => drawCards(positions.length));
  const [revealed, setRevealed] = useState<number[]>([]);
  const [reading, setReading] = useState('');
  const [status, setStatus] = useState<'ready' | 'loading' | 'done'>('ready');

  const allRevealed = revealed.length === positions.length;

  const handleReading = async () => {
    setStatus('loading');
    setReading('Waiting on the spirits...');
    try {
      const astrology = await getReadingSigns();
      const result = await getReading({
        spread,
        cards: cards.map(({ id, reversed }) => ({ id, reversed })),
        ...(astrology && { astrology }),
      });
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
      <div className="content-box">
        {cards.map((card, i) => (
          <TarotCard
            key={card.id}
            header={positions[i]}
            card={card}
            onReveal={() => setRevealed((ids) => (ids.includes(card.id) ? ids : [...ids, card.id]))}
          />
        ))}
      </div>
      <div className="reading">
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
              }}
            />
          )}
        </Card>
      </div>
    </div>
  );
}

export default Spread;
