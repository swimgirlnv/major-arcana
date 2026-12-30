import { useState } from 'react';
import { Card, CardBody, CardHeader, Image } from '@chakra-ui/react';
import { CARD_BACK, TarotCardInfo } from '../cards';

type Props = {
  // The string that you want to show over the card.
  header: string;

  // The card you drew.
  card: TarotCardInfo;

  // Called each time the card is clicked.
  onReveal: () => void;
}

function TarotCard({ header, card, onReveal }: Props) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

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
          <Image className="clickable" alt={isRevealed ? card.name : ""} src={isRevealed ? card.image : CARD_BACK} />
        </div>
      </div>
      <CardBody>
        <p>Upright: {isRevealed ? card.upright : "?"}</p>
        <p>Reverse: {isRevealed ? card.reverse : "?"}</p>
      </CardBody>
    </Card>
  );
}

export default TarotCard;
