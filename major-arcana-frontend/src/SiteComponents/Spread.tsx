import { ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, Card, CardBody } from '@chakra-ui/react';
import { DrawnCard } from '../cards';
import { DEFAULT_READER, ReaderKey, READERS } from '../readers';
import type { Match } from '../match';
import { errorText, getReading } from '../reading';
import { CATEGORIES, SpreadInfo } from '../spreads';
import AskReader from './AskReader';
import FlipCardPrompt from './FlipCardPrompt';
import { JOURNAL, nextSpread, STARS } from '../onward';
import Onward from './Onward';
import PageHero from './PageHero';
import ReadingActions from './ReadingActions';
import ReadingsLeft from './ReadingsLeft';
import ShuffleRitual from './ShuffleRitual';
import SurpriseMe from './SurpriseMe';
import TarotCard from './TarotCard';
import '../routes/spread.css';

type Props = {
  spread: SpreadInfo;
  // The key of the category it belongs to, which colors the heading.
  category: string;
  // Goes between the heading and the cards.
  children?: ReactNode;
  // False hides the cards until the page has what it needs.
  isReady?: boolean;
  // The two charts, for a cosmic match.
  match?: Match;
  // What the journal calls the reading, if not the spread's title.
  savedTitle?: string;
}

function Spread({ spread, category, children, isReady = true, match, savedTitle }: Props) {
  const { key, title, description, positions } = spread;
  const { name: categoryName, card: categoryCard } = CATEGORIES.find((found) => found.key === category)!;
  // SurpriseMe sets this when it picked the spread.
  const isSurprise = Boolean(useLocation().state?.surprise);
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
      const result = await getReading({ spread: key, cards: cards.map(({ id, reversed }) => ({ id, reversed })), ...(match && { match }), ...asked });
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
    <div className="spread-page">
      <PageHero
        className={category}
        title={title}
        cards={[spread.card, categoryCard === spread.card ? 1 : categoryCard]}
        before={<Link className="hero-back" to={`/${category}`}>All {categoryName} spreads</Link>}
      >
        {isSurprise && <p className="surprise-pick">The deck picked this one for you. <SurpriseMe className="text-link" /></p>}
        <p>{description}</p>
        {isReady && <FlipCardPrompt />}
      </PageHero>
      {children}
      {isReady && <AskReader
        question={question}
        onQuestion={setQuestion}
        reader={reader}
        onReader={setReader}
        disabled={status !== 'ready'}
      />}
      {isReady && (!cards.length ? (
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
      ))}
      <div className="reading" hidden={!cards.length}>
        <Card maxW="lg" w="100%" boxShadow="none">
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
                spread: key,
                title: savedTitle ?? title,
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
          <Onward stops={[nextSpread(key), JOURNAL, STARS]} />
        </div>
      )}
    </div>
  );
}

export default Spread;
