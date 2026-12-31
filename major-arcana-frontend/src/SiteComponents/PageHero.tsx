import { ReactNode } from 'react';
import { smallPicture } from '../cards';
import { usePageTitle } from '../pageTitle';
import './PageHero.css';

type Props = {
  // Colors the band. See .page-hero in index.css.
  className: string;
  title: string;
  // Up to three Major Arcana cards, by id, that rise out of the waves.
  cards: number[];
  // Goes above the title, such as a way back.
  before?: ReactNode;
  children?: ReactNode;
};

function PageHero({ className, title, cards, before, children }: Props) {
  usePageTitle(title);

  return (
    <header className={`page-hero ${className}`}>
      {before}
      <h1>{title}</h1>
      {children}
      <div className="hero-cards" aria-hidden="true">
        {cards.map((id) => <img key={id} src={smallPicture(id)} alt="" width={360} height={618} />)}
      </div>
    </header>
  );
}

export default PageHero;
