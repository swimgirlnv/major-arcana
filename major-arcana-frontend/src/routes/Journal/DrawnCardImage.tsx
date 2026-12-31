import { ALL_CARDS } from '../../minorCards';

function DrawnCardImage({ card }: { card: { id: number; reversed: boolean } }) {
  const { name, image } = ALL_CARDS[card.id];

  return (
    <img
      className={card.reversed ? 'reversed' : undefined}
      src={image}
      alt={card.reversed ? `${name}, reversed` : name}
    />
  );
}

export default DrawnCardImage;
