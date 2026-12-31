import { useRef, useState } from 'react';
import { Card, CardBody, CardHeader, Image } from '@chakra-ui/react';
import { CARD_BACK, DrawnCard } from '../cards';
import { playSound } from '../sounds';
import { showSurprise } from '../surprises';
import './TarotCard.css';

type Props = {
  // The string that you want to show over the card.
  header: string;

  // The card you drew.
  card: DrawnCard;

  // Called each time the card is clicked.
  onReveal: () => void;
}

function TarotCard({ header, card, onReveal }: Props) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const cardTitle = card.reversed ? `${card.name}, reversed` : card.name;

  const onClick = () => {
    setIsFlipped(!isFlipped);
    setIsRevealed(true);
    playSound('flip');
    if (!isRevealed) showSurprise(card.id, stageRef.current);
    onReveal();
  }

  return (
    <Card maxW="sm" justifyContent='center' alignItems='center' maxWidth='301' minWidth="300">
      <CardHeader>{header}</CardHeader>
      <div ref={stageRef} className={`card-stage ${isRevealed ? "revealed" : ""}`}>
        <button
          type="button"
          className={`card ${isFlipped ? "flip" : ""}`}
          aria-label={isRevealed ? cardTitle : `Turn over the card for: ${header}`}
          onClick={onClick}
        >
          <span className="front">
            <Image alt="" src={CARD_BACK} />
          </span>
          <span className="back">
            <Image className={isRevealed && card.reversed ? "reversed" : ""} alt="" src={isRevealed ? card.image : CARD_BACK} />
          </span>
        </button>
      </div>
      <CardBody>
        {isRevealed && (
          <p className="card-title">
            {card.name}
            {card.reversed && <span className="reversed-label">Reversed</span>}
          </p>
        )}
        <p className={isRevealed && card.reversed ? "other-meaning" : ""}>Upright: {isRevealed ? card.upright : "?"}</p>
        <p className={isRevealed && !card.reversed ? "other-meaning" : ""}>Reverse: {isRevealed ? card.reverse : "?"}</p>
      </CardBody>
    </Card>
  );
}

export default TarotCard;
