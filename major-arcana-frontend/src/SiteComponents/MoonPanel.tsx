import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { moonImage, moonOn, nextFullMoon, paintMoon, PHASES } from '../moon';
import './MoonPanel.css';

const LAST_NIGHT = 30;
const POKE_LINES = [
  'Mmf. Five more minutes.',
  'Oh, it’s you! I was just reflecting.',
  'That tickles. I have very sensitive craters.',
  'Awoooo! Sorry. I spend a lot of time around wolves.',
  'You know I pull the whole ocean around, right?',
  'I’ve seen your cards. I’m not telling.',
];

function nightsAhead(nights: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + nights);
  return date;
}

const shortDate = (date: Date) =>
  date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

function MoonPanel() {
  const navigate = useNavigate();
  const [night, setNight] = useState(0);
  const [pokes, setPokes] = useState(0);
  const [isAwake, setIsAwake] = useState(false);
  const sleepTimer = useRef(0);

  const date = nightsAhead(night);
  const moon = moonOn(date);
  const { name, message } = PHASES[moon.phase];
  const when = night === 0 ? 'Tonight' : shortDate(date);

  // Looking ahead changes the whole page, so put tonight back on the way out.
  useEffect(() => () => {
    clearTimeout(sleepTimer.current);
    paintMoon(moonOn(new Date()));
  }, []);

  const showNight = (nights: number) => {
    setNight(nights);
    paintMoon(moonOn(nightsAhead(nights)));
  };

  const poke = () => {
    setPokes(pokes + 1);
    setIsAwake(true);
    clearTimeout(sleepTimer.current);
    sleepTimer.current = window.setTimeout(() => setIsAwake(false), 4000);
  };

  return (
    <section className="moon-panel" aria-labelledby="moon-heading">
      <div className="moon-panel-inner">
        <div className="moon-stage">
          <button type="button" className={`moon ${isAwake ? 'awake' : ''}`} aria-label="Say hello to the moon" onClick={poke}>
            <img src={moonImage(moon.angle, isAwake)} alt="" />
          </button>
          <p className="moon-speech" role="status">
            {isAwake && <span>{POKE_LINES[(pokes - 1) % POKE_LINES.length]}</span>}
          </p>
        </div>
        <div className="moon-text">
          <p className="moon-when">{when}</p>
          <h2 id="moon-heading">{name} in {moon.sign}</h2>
          <p>{message}</p>
          <p className="moon-facts">
            {Math.round(moon.lit * 100)}% lit
            {moon.phase !== 'fullMoon' && <>. Next full moon: {shortDate(nextFullMoon(date))}</>}
          </p>
          <label className="moon-slider">
            <span>Slide through the next month</span>
            <input
              type="range"
              min={0}
              max={LAST_NIGHT}
              value={night}
              aria-valuetext={`${when}: ${name}`}
              onChange={(event) => showNight(Number(event.target.value))}
            />
          </label>
          <div className="moon-actions">
            <button type="button" className="groovy-button" onClick={() => navigate('/moonlight')}>
              Read by tonight’s moon
            </button>
            {night > 0 && (
              <button type="button" className="text-link" onClick={() => showNight(0)}>Back to tonight</button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default MoonPanel;
