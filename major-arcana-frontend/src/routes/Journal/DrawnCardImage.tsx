import { ALL_CARDS } from '../../minorCards';

function DrawnCardImage({ card }: { card: { id: number; reversed: boolean } }) {
  const { name, smallImage } = ALL_CARDS[card.id];

  return (
    <img
      className={card.reversed ? 'reversed' : undefined}
      src={smallImage}
      loading="lazy"
      alt={card.reversed ? `${name}, reversed` : name}
    />
  );
}

export default DrawnCardImage;
