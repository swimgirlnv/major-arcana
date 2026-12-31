import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardBody } from '@chakra-ui/react';
import { ArrowBackIcon } from '@chakra-ui/icons';
import { DrawnCard } from '../cards';
import { DEFAULT_READER, ReaderKey, READERS } from '../readers';
import { errorText, getReading } from '../reading';
import type { SpreadInfo } from '../spreads';
import AskReader from './AskReader';
import FlipCardPrompt from './FlipCardPrompt';
import ReadingActions from './ReadingActions';
import ShuffleRitual from './ShuffleRitual';
import TarotCard from './TarotCard';
import '../routes/spread.css';

type Props = {
  spread: SpreadInfo;
  // The key of the category it belongs to, which colors the heading.
  category: string;
}

function Spread({ spread, category }: Props) {
  const { key, title, description, positions } = spread;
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
      const result = await getReading({ spread: key, cards: cards.map(({ id, reversed }) => ({ id, reversed })), ...asked });
      setReading(result.data.reading);
      setStatus('done');
    } catch (error) {
      console.error(error);
      setReading(errorText(error));
      setStatus('ready');
    }
  };

  return (
    <div className="spread-page">
      <div className={`hero-container ${category}`}>
        <div className="spread-hero">
          <h1>
            <Button aria-label="Back" onClick={() => navigate(`/${category}`)} background="transparent" size="m" _hover={{ backgroundColor: 'transparent' }}><ArrowBackIcon /></Button>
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
            <ReadingActions
              entry={{
                spread: key,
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
