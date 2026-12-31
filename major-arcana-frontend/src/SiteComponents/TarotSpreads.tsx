import './TopBar.css';
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDownIcon } from '@chakra-ui/icons';
import { Menu, MenuButton, MenuList, MenuItem } from '@chakra-ui/react'
import { CATEGORIES } from '../spreads';

function TarotSpreads() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isActive = ['/photo', '/build'].includes(pathname) || CATEGORIES.some(({ key }) => pathname.toLowerCase() === `/${key}`);

  return (
    <Menu>
      <MenuButton className={`nav-link ${isActive ? 'active' : ''}`}>
        Tarot Spreads <ChevronDownIcon />
      </MenuButton>
      <MenuList className="spreads-menu">
        {CATEGORIES.map(({ key, name }) => (
          <MenuItem key={key} className={key} onClick={() => navigate(`/${key}`)}>
            {name}
          </MenuItem>
        ))}
        <MenuItem className="photo" onClick={() => navigate('/photo')}>Your Own Cards</MenuItem>
        <MenuItem className="build" onClick={() => navigate('/build')}>Build Your Own</MenuItem>
      </MenuList>
    </Menu>
  );
}

export default TarotSpreads;
