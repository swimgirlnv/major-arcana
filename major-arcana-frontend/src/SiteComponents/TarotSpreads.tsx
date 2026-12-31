import './TopBar.css';
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDownIcon } from '@chakra-ui/icons';
import { Menu, MenuButton, MenuList, MenuItem } from '@chakra-ui/react'
import { ALL_SPREADS, CATEGORIES, randomSpread, spreadPath } from '../spreads';

const PAGES = ['/spreads', '/photo', '/build', ...CATEGORIES.map(({ key }) => `/${key}`), ...ALL_SPREADS.map(spreadPath)]
  .map((path) => path.toLowerCase());

function TarotSpreads() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isActive = PAGES.includes(pathname.toLowerCase()) || pathname.startsWith('/spreads/');

  return (
    <Menu>
      <MenuButton className={`nav-link ${isActive ? 'active' : ''}`}>
        Spreads <ChevronDownIcon />
      </MenuButton>
      <MenuList className="spreads-menu">
        <MenuItem className="wide" onClick={() => navigate('/spreads')}>See all {ALL_SPREADS.length} spreads</MenuItem>
        {CATEGORIES.map(({ key, name }) => (
          <MenuItem key={key} className={`kind ${key}`} onClick={() => navigate(`/${key}`)}>{name}</MenuItem>
        ))}
        <MenuItem className="kind surprise-item" onClick={() => navigate(spreadPath(randomSpread(pathname)), { state: { surprise: true } })}>
          Surprise me
        </MenuItem>
        <MenuItem className="wide" onClick={() => navigate('/photo')}>Read a photo of my cards</MenuItem>
        <MenuItem className="wide" onClick={() => navigate('/build')}>Build my own spread</MenuItem>
      </MenuList>
    </Menu>
  );
}

export default TarotSpreads;
