import { NavLink } from 'react-router-dom';
import { CATEGORIES } from '../spreads';
import './CategoryPills.css';

// Hops between the kinds of spreads.
function CategoryPills() {
  return (
    <nav className="category-pills" aria-label="Kinds of spreads">
      <NavLink to="/spreads">All</NavLink>
      {CATEGORIES.map(({ key, name }) => <NavLink key={key} className={key} to={`/${key}`}>{name}</NavLink>)}
    </nav>
  );
}

export default CategoryPills;
