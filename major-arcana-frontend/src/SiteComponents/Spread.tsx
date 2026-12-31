import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Match } from '../match';
import { CATEGORIES, SpreadInfo } from '../spreads';
import DealSpread from './DealSpread';
import FlipCardPrompt from './FlipCardPrompt';
import { JOURNAL, nextSpread, STARS } from '../onward';
import PageHero from './PageHero';
import SurpriseMe from './SurpriseMe';
import '../routes/spread.css';

type Props = {
  spread: SpreadInfo;
  // The key of the category it belongs to, which colors the heading.
  category: string;
  // Goes between the heading and the cards.
  children?: ReactNode;
  // False hides the cards until the page has what it needs.
  isReady?: boolean;
  // The two charts, for a cosmic match.
  match?: Match;
  // What the journal calls the reading, if not the spread's title.
  savedTitle?: string;
}

function Spread({ spread, category, children, isReady = true, match, savedTitle }: Props) {
  const { key, title, description, positions } = spread;
  const { name: categoryName, card: categoryCard } = CATEGORIES.find((found) => found.key === category)!;
  // SurpriseMe sets this when it picked the spread.
  const isSurprise = Boolean(useLocation().state?.surprise);

  return (
    <div className="spread-page">
      <PageHero
        className={category}
        title={title}
        cards={[spread.card, categoryCard === spread.card ? 1 : categoryCard]}
        before={<Link className="hero-back" to={`/${category}`}>All {categoryName} spreads</Link>}
      >
        {isSurprise && <p className="surprise-pick">The deck picked this one for you. <SurpriseMe className="text-link" /></p>}
        <p>{description}</p>
        {isReady && <FlipCardPrompt />}
      </PageHero>
      {children}
      {isReady && (
        <DealSpread
          spread={key}
          title={savedTitle ?? title}
          positions={positions}
          match={match}
          stops={[nextSpread(key), JOURNAL, STARS]}
        />
      )}
    </div>
  );
}

export default Spread;
