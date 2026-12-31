import { useState } from 'react';
import { Card, CardBody, CardHeader, Image } from '@chakra-ui/react';
import { CARD_BACK, DrawnCard } from '../cards';
import { playSound } from '../sounds';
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

  const cardTitle = card.reversed ? `${card.name}, reversed` : card.name;

  const onClick = () => {
    setIsFlipped(!isFlipped);
    setIsRevealed(true);
    playSound('flip');
    onReveal();
  }

  return (
    <Card alignItems="center">
      <CardHeader>{header}</CardHeader>
      <div className="card-stage">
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
      <CardBody className="card-meaning" aria-live="polite">
        {/* The card shows its own name, which is upside down when it's reversed. */}
        {isRevealed && card.reversed && <p><span className="reversed-label">{cardTitle}</span></p>}
        {isRevealed && <p>{card.reversed ? card.reverse : card.upright}</p>}
      </CardBody>
    </Card>
  );
}

export default TarotCard;
