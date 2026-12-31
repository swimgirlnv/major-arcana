import cardBack from '../assets/card-back.webp';

type Props = {
  title: string;
  text: string;
  // Colors the tile to match its category page.
  className?: string;
  // A few words under the text, such as how many cards a spread has.
  note?: string;
  onClick: () => void;
}

function Tile({ title, text, className = '', note, onClick }: Props) {
  return (
    <button type="button" className={`tile ${className}`} onClick={onClick}>
      <div className="tile-art">
        <img src={cardBack} alt="" />
        <img src={cardBack} alt="" />
        <img src={cardBack} alt="" />
      </div>
      <div className="tile-text">
        <h2>{title}</h2>
        <p>{text}</p>
        {note && <span className="tile-note">{note}</span>}
      </div>
    </button>
  );
}

export default Tile;
