import { Link } from 'react-router-dom';

// Each key is also the suit's color in index.css. The signs are the ones that
// astrology.ts gives the same element.
const SUITS = [
  {
    key: 'wands',
    name: 'Wands',
    element: 'Fire',
    signs: 'Aries, Leo and Sagittarius',
    about: 'What lights you up: passion, energy, creativity and bold moves. Look to them for what you want to start or chase.',
  },
  {
    key: 'cups',
    name: 'Cups',
    element: 'Water',
    signs: 'Cancer, Scorpio and Pisces',
    about: 'Your heart: feelings, love, friendship, dreams and intuition. Look to them for how you feel and who you care about.',
  },
  {
    key: 'swords',
    name: 'Swords',
    element: 'Air',
    signs: 'Gemini, Libra and Aquarius',
    about: 'Your mind: thoughts, words, truth, conflict and hard choices. Look to them for what you need to say or decide.',
  },
  {
    key: 'pentacles',
    name: 'Pentacles',
    element: 'Earth',
    signs: 'Taurus, Virgo and Capricorn',
    about: 'Your everyday life: work, money, home, health and slow growth. Look to them for what you are building.',
  },
];

// What each suit stands for, and the element and signs that go with it.
function SuitGuide() {
  return (
    <section>
      <h2 className="section-title">The suits and their signs</h2>
      <p className="library-lead">
        Each suit belongs to one of the four elements, and so does every zodiac sign. They share a color here and on
        your birth chart in <Link className="text-link" to="/astrology">My Stars</Link>.
      </p>
      <ul className="suit-guide card-row">
        {SUITS.map(({ key, name, element, signs, about }) => (
          <li key={key} className={key}>
            <h3>{name}</h3>
            <p className="suit-signs">{element}: {signs}</p>
            <p>{about}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SuitGuide;
