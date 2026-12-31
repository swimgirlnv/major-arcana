import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { moonOn, nextFullMoon, paintMoon, PHASES } from '../moon';
import './MoonPanel.css';

const LAST_NIGHT = 30;

// Painted pictures, once there are any: sky.webp goes behind the section, and
// one named after a phase in moon.ts, such as fullMoon.webp, shows on its nights.
// See assets/moon/README.md.
const ART = import.meta.glob<string>('../assets/moon/*.webp', { eager: true, import: 'default', query: '?url' });
const artFor = (name: string) => ART[`../assets/moon/${name}.webp`];
const sky = artFor('sky');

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

  const date = nightsAhead(night);
  const moon = moonOn(date);
  const { name, message } = PHASES[moon.phase];
  const when = night === 0 ? 'Tonight' : shortDate(date);
  const picture = artFor(moon.phase);

  // Looking ahead changes the whole page, so put tonight back on the way out.
  useEffect(() => () => paintMoon(moonOn(new Date())), []);

  const showNight = (nights: number) => {
    setNight(nights);
    paintMoon(moonOn(nightsAhead(nights)));
  };

  return (
    <section
      className={`moon-panel ${sky ? 'painted' : ''}`}
      style={sky ? { backgroundImage: `url(${sky})` } : undefined}
      aria-labelledby="moon-heading"
    >
      <div className="moon-panel-inner">
        <div className="moon-text">
          <p className="moon-when">{when}</p>
          <h2 id="moon-heading">{name}</h2>
          <p className="moon-sign">in {moon.sign}, {Math.round(moon.lit * 100)}% lit</p>
          <p>{message}</p>
          <label className="moon-slider">
            <span>Slide through the next month and watch the tide</span>
            <input
              type="range"
              min={0}
              max={LAST_NIGHT}
              value={night}
              aria-valuetext={`${when}: ${name}`}
              onChange={(event) => showNight(Number(event.target.value))}
            />
          </label>
          <p className="moon-next">
            {moon.phase === 'fullMoon' ? 'The moon is full!' : `Next full moon: ${shortDate(nextFullMoon(date))}`}
          </p>
          <div className="moon-actions">
            <button type="button" className="groovy-button" onClick={() => navigate('/moonlight')}>
              Read by tonight’s moon
            </button>
            {night > 0 && (
              <button type="button" className="text-link" onClick={() => showNight(0)}>Back to tonight</button>
            )}
          </div>
        </div>
        {/* Below the slider, so that it doesn't move the slider mid-drag. */}
        {picture && <img className="moon-picture" src={picture} alt="" />}
      </div>
    </section>
  );
}

export default MoonPanel;
