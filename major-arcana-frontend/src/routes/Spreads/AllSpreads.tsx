import { useState } from 'react';
import { Link } from 'react-router-dom';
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

function matches(spread: SpreadInfo, category: Category, words: string[]): boolean {
  const text = [category.name, spread.title, spread.tile, spread.description, ...spread.positions].join(' ').toLowerCase();
  return words.every((word) => text.includes(word));
}

function AllSpreads() {
  const [search, setSearch] = useState('');
  const [size, setSize] = useState(SIZES[0]);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = CATEGORIES.map((category) => ({
    category,
    spreads: category.spreads.filter((spread) => (
      spread.positions.length >= size.min && spread.positions.length <= size.max && matches(spread, category, words)
    )),
  })).filter(({ spreads }) => spreads.length > 0);
  const found = groups.reduce((sum, { spreads }) => sum + spreads.length, 0);

  return (
    <div className="page">
      <PageHero className="spreads" title="Every Spread in the Deck" cards={[1, 21, 0]}>
        <p>{ALL_SPREADS.length} ways to ask the cards something. Look for a word, pick a size, or let the deck decide.</p>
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
          {(words.length > 0 || size !== SIZES[0]) && (found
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
        <section className="own-deck">
          <h2>Got your own deck?</h2>
          <p>
            <Link className="text-link" to="/photo">Take a picture of your cards</Link> or{' '}
            <Link className="text-link" to="/build">build your spread card by card</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}

export default AllSpreads;
