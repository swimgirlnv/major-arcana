import { useState } from 'react';
import { Card, CardBody, CardHeader, Image } from '@chakra-ui/react';
import { CARD_BACK, DrawnCard } from '../cards';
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
    onReveal();
  }

  return (
    <Card maxW="sm" justifyContent='center' alignItems='center' maxWidth='301' minWidth="300">
      <CardHeader>{header}</CardHeader>
      <div className={`card ${isFlipped ? "flip" : ""}`} onClick={onClick}>
        <div className="front">
          <Image className="clickable" alt="Face-down card" src={CARD_BACK} />
        </div>
        <div className="back">
          <Image className={`clickable ${isRevealed && card.reversed ? "reversed" : ""}`} alt={isRevealed ? cardTitle : ""} src={isRevealed ? card.image : CARD_BACK} />
        </div>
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
