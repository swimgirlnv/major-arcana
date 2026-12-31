import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CARD_BACK, CARDS } from '../../cards';
import { listDailyPulls } from '../../dailyPulls';
import { ELEMENTS } from '../../elements';
import { listAllEntries } from '../../journal';
import { ALL_CARDS } from '../../minorCards';
import { closestPair, countCards, countElements, Draw, joinNames, plural } from '../../patterns';
import PageHero from '../../SiteComponents/PageHero';
import DrawnCardImage from './DrawnCardImage';
import MonthPatterns from './MonthPatterns';
import './Journal.css';
import './Patterns.css';

const MOST_FOLLOWING = 5;
// With fewer cards than this, one element leading says nothing yet.
const ENOUGH_FOR_ELEMENTS = 6;

async function loadDraws(): Promise<Draw[]> {
  const [entries, pulls] = await Promise.all([listAllEntries(), listDailyPulls()]);
  return [
    // A horoscope has no cards.
    ...entries.filter(({ cards }) => cards.length > 0).map(({ id, title, createdAt, cards }) => ({
      link: `/journal/${id}`,
      title,
      date: createdAt,
      cards,
    })),
    ...pulls.map(({ date, card }) => ({
      title: 'Card of the Day',
      // Without a time zone, this is noon where the person is.
      date: new Date(`${date}T12:00:00`),
      cards: [card],
    })),
  ];
}

function shortDate(date: Date): string {
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function Following({ draws }: { draws: Draw[] }) {
  const following = countCards(draws).filter(({ count }) => count >= 2).slice(0, MOST_FOLLOWING);
  const pair = closestPair(draws);

  return (
    <section className="patterns-section">
      <h2 className="section-title">Cards that keep following you</h2>
      {following.length === 0 ? (
        <p className="patterns-lead">
          No card has come back to you yet. The first one to turn up twice will show itself here.
        </p>
      ) : (
        <ol className="patterns-following">
          {following.map(({ id, count, reversed, last }) => {
            const { name, upright, reverse } = ALL_CARDS[id];
            const mostlyReversed = reversed > count / 2;
            return (
              <li key={id}>
                <DrawnCardImage card={{ id, reversed: mostlyReversed }} />
                <div>
                  {/* The card shows its own name, which is upside down when it's reversed. */}
                  {mostlyReversed && <h3>{name}</h3>}
                  <p className="patterns-count">
                    {count} times{reversed > 0 && `, ${reversed === count ? 'always' : reversed} reversed`}
                  </p>
                  <p>{mostlyReversed ? reverse : upright}</p>
                  <p>
                    Last seen{' '}
                    {last.link ? <Link className="text-link" to={last.link}>{shortDate(last.date)}</Link> : shortDate(last.date)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {pair && (
        <p className="patterns-lead patterns-pair">
          {joinNames(pair.ids.map((id) => ALL_CARDS[id].name))} like to travel together.
          They've shared a spread {pair.count} times.
        </p>
      )}
    </section>
  );
}

function Elements({ draws }: { draws: Draw[] }) {
  const elements = countElements(draws);
  const total = elements.reduce((sum, { count }) => sum + count, 0);
  const most = Math.max(...elements.map(({ count }) => count));
  const strongest = elements.filter(({ count }) => count === most);

  let summary = 'A few more cards will show which element runs strongest for you.';
  if (total >= ENOUGH_FOR_ELEMENTS) {
    summary = strongest.length === 1
      ? `${ELEMENTS[strongest[0].element].name} runs strongest for you.`
      : `${joinNames(strongest.map(({ element }) => ELEMENTS[element].name))} are tied for your strongest element.`;
  }

  return (
    <section className="patterns-section">
      <h2 className="section-title">Your elements</h2>
      <p className="patterns-lead">
        Every tarot card belongs to fire, water, air or earth, just like the signs of the zodiac. The colors match the suits. {summary}
      </p>
      <ul className="patterns-elements">
        {elements.map(({ element, count }) => (
          <li key={element} className={element}>
            <h3>{ELEMENTS[element].name}</h3>
            <div className="patterns-bar">
              <span style={{ width: `${(count / most) * 100}%` }} />
              <strong>{count}<span className="patterns-hidden"> {count === 1 ? 'card' : 'cards'}</span></strong>
            </div>
            <p>{ELEMENTS[element].about}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MetCards({ draws }: { draws: Draw[] }) {
  const counts = new Map(countCards(draws).map((card) => [card.id, card.count]));
  const met = CARDS.filter(({ id }) => counts.has(id)).length;
  const minor = [...counts.keys()].filter((id) => id >= CARDS.length).length;

  return (
    <section className="patterns-section">
      <h2 className="section-title">
        {met === CARDS.length ? "You've met the whole Major Arcana" : `You've met ${met} of the ${CARDS.length} Major Arcana`}
      </h2>
      <p className="patterns-lead">
        {met < CARDS.length && `${met === CARDS.length - 1 ? 'The last one is' : 'The rest are'} still waiting, face down. `}
        {minor > 0 && `Your own spreads have also brought in ${plural(minor, 'Minor Arcana card')}.`}
      </p>
      <ul className="patterns-met">
        {CARDS.map(({ id, name, smallImage }) => (
          <li key={id} className={counts.has(id) ? undefined : 'unmet'}>
            <img src={counts.has(id) ? smallImage : CARD_BACK} alt="" loading="lazy" />
            <span>{name}</span>
            {!counts.has(id) && <span className="patterns-hidden">, not met yet</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Patterns() {
  const [draws, setDraws] = useState<Draw[]>();
  const [failed, setFailed] = useState(false);

  const load = () => {
    setFailed(false);
    loadDraws().then(setDraws).catch((error) => {
      console.error(error);
      setFailed(true);
    });
  };

  useEffect(load, []);

  return (
    <div className="page">
      <PageHero
        className="journal"
        title="Your Patterns"
        cards={[10, 21, 14]}
        before={<Link className="hero-back" to="/journal">Back to your journal</Link>}
      >
        <p>The cards that keep finding you, and how each month has looked, from your saved readings and cards of the day.</p>
      </PageHero>
      <div className="page-body">
        {!draws && (
          <div className="journal-message" aria-live="polite">
            {failed ? (
              <>
                <p>Your patterns didn't load. Please try again.</p>
                <button type="button" className="groovy-button" onClick={load}>Try again</button>
              </>
            ) : <p>Looking for patterns...</p>}
          </div>
        )}
        {draws?.length === 0 && (
          <div className="journal-message">
            <h2 className="section-title">Your patterns start with one card</h2>
            <p>Pull your card of the day, or get a reading and save it to your journal.</p>
            <Link className="groovy-button" to="/">Pull a card</Link>
          </div>
        )}
        {draws && draws.length > 0 && (
          <>
            <MonthPatterns draws={draws} />
            <Following draws={draws} />
            <Elements draws={draws} />
            <MetCards draws={draws} />
          </>
        )}
      </div>
    </div>
  );
}

export default Patterns;
