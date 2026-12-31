import './TopBar.css';
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronDownIcon } from '@chakra-ui/icons';
import { Menu, MenuButton, MenuList, MenuItem } from '@chakra-ui/react'

const CATEGORIES = ['Career', 'Daily', 'Love'];

function TarotSpreads() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isActive = ['/photo', '/build'].includes(pathname) || CATEGORIES.some((name) => pathname.toLowerCase() === `/${name.toLowerCase()}`);

  return (
    <Menu>
      <MenuButton className={`nav-link ${isActive ? 'active' : ''}`}>
        Tarot Spreads <ChevronDownIcon />
      </MenuButton>
      <MenuList className="spreads-menu">
        {CATEGORIES.map((name) => (
          <MenuItem key={name} className={name.toLowerCase()} onClick={() => navigate(`/${name.toLowerCase()}`)}>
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
