import CardOfTheDay from '../../CardOfTheDay';
import CategoryPills from '../../SiteComponents/CategoryPills';
import PageHero from '../../SiteComponents/PageHero';
import SpreadTile from '../../SiteComponents/SpreadTile';
import { Category } from '../../spreads';
import './Spreads.css';

function CategoryPage({ category }: { category: Category }) {
  const { key, heading, tile, intro, card, spreads } = category;
  // Its own card, with two others from its spreads.
  const cards = [card, ...spreads.map((spread) => spread.card)].filter((id, i, all) => all.indexOf(id) === i).slice(0, 3);

  return (
    <div className="page">
      <PageHero key={key} className={key} title={heading} cards={cards}>
        <p>{tile}</p>
      </PageHero>
      {key === 'daily' && <CardOfTheDay />}
      <div className="page-body">
        <CategoryPills />
        <div className="spread-grid">
          {spreads.map((spread) => <SpreadTile key={spread.key} spread={spread} category={key} />)}
        </div>
        <p className="category-intro">{intro}</p>
      </div>
    </div>
  );
}

export default CategoryPage;
