import { useNavigate } from 'react-router-dom';
import CardOfTheDay from '../../CardOfTheDay';
import Tile from '../../SiteComponents/Tile';
import { Category, spreadPath } from '../../spreads';

function CategoryPage({ category }: { category: Category }) {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className={`page-hero ${category.key}`}>
        <h1>{category.heading}</h1>
        <p>{category.intro}</p>
      </div>
      {category.key === 'daily' && <CardOfTheDay />}
      <div className="page-body">
        <div className="tile-grid">
          {category.spreads.map((spread) => (
            <Tile
              key={spread.key}
              title={spread.title}
              text={spread.tile}
              note={`${spread.positions.length} cards`}
              onClick={() => navigate(spreadPath(spread))}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default CategoryPage;
