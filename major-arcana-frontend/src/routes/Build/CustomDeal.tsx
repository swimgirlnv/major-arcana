import { ReactNode } from 'react';
import type { Layout } from '../../mySpreads';
import { nameSpots } from '../../mySpreads';
import { JOURNAL, SPREADS, STARS } from '../../onward';
import DealSpread from '../../SiteComponents/DealSpread';
import FlipCardPrompt from '../../SiteComponents/FlipCardPrompt';
import PageHero from '../../SiteComponents/PageHero';

type Props = {
  layout: Layout;
  // Up to three Major Arcana cards for the heading, by id.
  cards: number[];
  // The way back.
  before: ReactNode;
  // Goes under the title.
  about?: ReactNode;
  children?: ReactNode;
}

// Shuffles and flips the cards for a spread that a member built.
function CustomDeal({ layout, cards, before, about, children }: Props) {
  const title = layout.name || 'Your Own Spread';

  return (
    <div className="spread-page made-spread">
      <PageHero className="build" title={title} cards={cards} before={before}>
        {about}
        <FlipCardPrompt />
      </PageHero>
      {children}
      <DealSpread spread="custom" title={title} positions={nameSpots(layout.positions)} stops={[SPREADS, JOURNAL, STARS]} />
    </div>
  );
}

export default CustomDeal;
