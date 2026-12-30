import cardBack from '../assets/card-back.webp';

type Props = {
  title: string;
  text: string;
  // Colors the tile to match its category page.
  className?: string;
  // Leave out for a spread that isn't built yet. The tile then says so.
  onClick?: () => void;
}

function Tile({ title, text, className = '', onClick }: Props) {
  const content = (
    <>
      <div className="tile-art">
        <img src={cardBack} alt="" />
        <img src={cardBack} alt="" />
        <img src={cardBack} alt="" />
      </div>
      <div className="tile-text">
        <h2>{title}</h2>
        <p>{text}</p>
        {!onClick && <span className="soon-label">Coming soon</span>}
      </div>
    </>
  );

  return onClick
    ? <button type="button" className={`tile ${className}`} onClick={onClick}>{content}</button>
    : <div className={`tile soon ${className}`}>{content}</div>;
}

export default Tile;
