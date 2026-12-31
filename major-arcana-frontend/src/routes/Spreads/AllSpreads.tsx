import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { listPublished, PublishedSpread, toSpreadInfo } from '../../published';
import PageHero from '../../SiteComponents/PageHero';
import SpreadTile from '../../SiteComponents/SpreadTile';
import SurpriseMe from '../../SiteComponents/SurpriseMe';
import { ALL_SPREADS, CATEGORIES, Category, SpreadInfo } from '../../spreads';
import '../../SiteComponents/CategoryPills.css';
import './Spreads.css';

const SIZES = [
  { name: 'Any size', min: 0, max: Infinity },
  { name: 'Quick, 3 cards', min: 0, max: 3 },
  { name: 'Roomy, 4 to 6', min: 4, max: 6 },
  { name: 'The deep end, 7 or more', min: 7, max: Infinity },
];

function matches(spread: SpreadInfo, category: Pick<Category, 'name'>, words: string[]): boolean {
  const text = [category.name, spread.title, spread.tile, spread.description, ...spread.positions].join(' ').toLowerCase();
  return words.every((word) => text.includes(word));
}

const MADE = 'Made by members';

function AllSpreads() {
  const [search, setSearch] = useState('');
  const [size, setSize] = useState(SIZES[0]);
  // undefined while loading, null when they didn't load.
  const [made, setMade] = useState<PublishedSpread[] | null>();
  const { hash } = useLocation();

  useEffect(() => {
    let current = true;
    listPublished()
      .then((found) => current && setMade(found))
      .catch((error) => {
        console.error(error);
        if (current) setMade(null);
      });
    return () => {
      current = false;
    };
  }, []);

  // The rest of the page moves down once these are in.
  useEffect(() => {
    if (made && hash === '#made') document.getElementById('made')?.scrollIntoView();
  }, [made, hash]);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = ({ positions }: SpreadInfo) => positions.length >= size.min && positions.length <= size.max;
  const isFiltered = words.length > 0 || size !== SIZES[0];
  const groups = CATEGORIES.map((category) => ({
    category,
    spreads: category.spreads.filter((spread) => fits(spread) && matches(spread, category, words)),
  })).filter(({ spreads }) => spreads.length > 0);
  const madeShown = (made ?? [])
    .map((spread) => ({ spread, info: toSpreadInfo(spread) }))
    .filter(({ info }) => fits(info) && matches(info, { name: MADE }, words));
  const found = groups.reduce((sum, { spreads }) => sum + spreads.length, madeShown.length);

  return (
    <div className="page">
      <PageHero className="spreads" title="Every Spread in the Deck" cards={[1, 21, 0]}>
        <p>{ALL_SPREADS.length} ways to ask the cards something. Look for a word, pick a size, or let the deck decide.</p>
        <p><Link className="text-link" to="#made">See the ones made by members</Link></p>
      </PageHero>
      <div className="page-body">
        <div className="spread-finder">
          <input
            type="search"
            aria-label="Look for a spread"
            placeholder="Try love, money, dreams or pet"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <SurpriseMe />
        </div>
        <div className="spread-sizes" role="group" aria-label="Number of cards">
          {SIZES.map((option) => (
            <button key={option.name} type="button" className="pill" aria-pressed={option === size} onClick={() => setSize(option)}>
              {option.name}
            </button>
          ))}
        </div>
        <p className="spread-found" role="status">
          {isFiltered && (found
            ? `${found} ${found === 1 ? 'spread' : 'spreads'} for you`
            : 'Nothing by that name. Try another word, or press "Surprise me".')}
        </p>
        {groups.map(({ category, spreads }) => (
          <section key={category.key} className="spread-group" aria-labelledby={`group-${category.key}`}>
            <h2 id={`group-${category.key}`}>
              <Link className={category.key} to={`/${category.key}`}>{category.name}</Link>
              <span>{category.tile}</span>
            </h2>
            <div className="spread-grid compact">
              {spreads.map((spread) => <SpreadTile key={spread.key} spread={spread} category={category.key} compact />)}
            </div>
          </section>
        ))}
        {(!isFiltered || madeShown.length > 0) && (
          <section id="made" className="spread-group made-group" aria-labelledby="group-made">
            <h2 id="group-made">
              <strong>{MADE}</strong>
              <span>Homemade spreads that people published for everyone.</span>
            </h2>
            {madeShown.length > 0 && (
              <div className="spread-grid compact">
                {madeShown.map(({ spread, info }) => (
                  <SpreadTile key={info.key} spread={info} category="made" compact madeBy={spread.mine ? 'you' : spread.by || 'a member'} />
                ))}
              </div>
            )}
            {!isFiltered && (
              <div className="made-note">
                {made === null && <p>These didn't load. Refresh the page to try again.</p>}
                {made?.length === 0 && <p>Nobody has published one yet. Yours could be the first.</p>}
                <Link className="groovy-button" to="/build">Build your own spread</Link>
              </div>
            )}
          </section>
        )}
        <section className="own-deck">
          <h2>Got your own deck?</h2>
          <p>
            <Link className="text-link" to="/photo">Take a picture of your cards</Link> or{' '}
            <Link className="text-link" to="/build?cards=mine">build your spread card by card</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}

export default AllSpreads;
