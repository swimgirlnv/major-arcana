import { useEffect, useRef, useState } from 'react';
import { Button, Card, CardBody } from '@chakra-ui/react';
import { DrawnCard } from '../cards';
import type { Match } from '../match';
import { DEFAULT_READER, ReaderKey, READERS } from '../readers';
import { errorText, getReading } from '../reading';
import type { Stop } from '../onward';
import AskReader from './AskReader';
import Onward from './Onward';
import ReadingActions from './ReadingActions';
import ReadingsLeft from './ReadingsLeft';
import ShuffleRitual from './ShuffleRitual';
import TarotCard from './TarotCard';
import '../routes/spread.css';

type Props = {
  // The spread's key in the backend, or "custom" for one that a member built.
  spread: string;
  // What the journal calls the reading.
  title: string;
  // What each card stands for. The backend knows this, except for "custom".
  positions: string[];
  // The two charts, for a cosmic match.
  match?: Match;
  // Where to go after the reading.
  stops: Stop[];
}

// Asks the question, shuffles, turns the cards over and gets the reading.
function DealSpread({ spread, title, positions, match, stops }: Props) {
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
      const result = await getReading({
        spread,
        cards: cards.map(({ id, reversed }) => ({ id, reversed })),
        ...(spread === 'custom' && { positions, name: title }),
        ...(match && { match }),
        ...asked,
      });
      setReading(result.data.reading);
      setStatus('done');
    } catch (error) {
      console.error(error);
      setReading(errorText(error));
      setStatus('ready');
    }
  };

  const startOver = () => {
    setCards([]);
    setRevealed([]);
    setReading('');
    setStatus('ready');
    window.scrollTo(0, 0);
  };

  return (
    <>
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
        <div className="content-box card-row dealt" ref={cardsRef} tabIndex={-1} aria-label="Your cards" role="group">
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
        <Card w="100%" boxShadow="none">
          <Button
            className="CotD"
            onClick={handleReading}
            isDisabled={!allRevealed || status !== 'ready'}
          >
            {allRevealed ? 'Get your reading!' : 'Flip every card to get your reading'}
          </Button>
          {status === 'ready' && <ReadingsLeft />}
          <CardBody whiteSpace="pre-wrap" aria-live="polite">{reading}</CardBody>
          {status === 'done' && (
            <ReadingActions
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
          {status === 'done' && (
            <button type="button" className="text-link shuffle-again" onClick={startOver}>Shuffle and ask again</button>
          )}
        </Card>
      </div>
      {status === 'done' && (
        <div className="spread-onward">
          <Onward stops={stops} />
        </div>
      )}
    </>
  );
}

export default DealSpread;
