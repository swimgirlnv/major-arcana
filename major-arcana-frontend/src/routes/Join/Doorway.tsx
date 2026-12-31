import { ReactNode } from 'react';
import { smallPicture } from '../../cards';
import logo from '../../assets/logo.webp';
import './Doorway.css';

type Props = {
  title: string;
  // Three Major Arcana cards, by id, that peek out from behind the panel.
  cards: number[];
  children: ReactNode;
};

// The page someone sees before they are let in.
function Doorway({ title, cards, children }: Props) {
  return (
    <main className="doorway">
      <div className="doorway-inner">
        <div className="doorway-cards" aria-hidden="true">
          {cards.map((id) => <img key={id} src={smallPicture(id)} alt="" width={360} height={618} />)}
        </div>
        <div className="doorway-panel">
          <img className="doorway-logo" src={logo} alt="Major Arcana" />
          <h1>{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}

export default Doorway;
