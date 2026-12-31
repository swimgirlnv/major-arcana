import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_CARDS } from '../../minorCards';
import { countCards, Draw, joinNames, leaders, monthOf, plural } from '../../patterns';
import DrawnCardImage from './DrawnCardImage';

// Any Sunday will do: only the names of the days are used.
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => (
  new Date(2023, 0, 1 + i).toLocaleDateString(undefined, { weekday: 'short' })
));
// With more cards than this tied for the lead, none of them stands out.
const MOST_LEADERS = 3;

function describeCards(draws: Draw[]): string {
  const counts = countCards(draws);
  const top = leaders(counts);
  if (top.length === 0) {
    return counts.length > 1 ? 'Every card was a different one.' : '';
  }
  if (top.length > MOST_LEADERS) return 'Several cards came back, and none took over.';
  const names = joinNames(top.map(({ id }) => ALL_CARDS[id].name));
  return top.length === 1
    ? `${names} led the month, turning up ${top[0].count} times.`
    : `${names} led the month, turning up ${top[0].count} times each.`;
}

function describeReversed(cards: Draw['cards']): string {
  const reversed = cards.filter((card) => card.reversed).length;
  if (cards.length === 1) return reversed ? ', reversed' : '';
  if (reversed === 0) return ', none of them reversed';
  return `, ${reversed === cards.length ? 'all' : reversed} of them reversed`;
}

function describeMonth(draws: Draw[]): string {
  if (draws.length === 0) return 'No cards this month.';
  const cards = draws.flatMap((draw) => draw.cards);
  const readings = draws.filter(({ link }) => link).length;
  const daily = draws.length - readings;
  const sources = [
    ...(readings ? [plural(readings, 'reading')] : []),
    ...(daily ? [plural(daily, 'daily card')] : []),
  ];
  const drawn = readings ? `, with ${plural(cards.length, 'card')} in all` : '';
  return `${joinNames(sources)}${drawn}${describeReversed(cards)}. ${describeCards(draws)}`;
}

function MonthPatterns({ draws }: { draws: Draw[] }) {
  const months = draws.map(({ date }) => monthOf(date));
  const first = Math.min(...months);
  const newest = Math.max(...months);
  const last = Math.max(newest, monthOf(new Date()));
  const [month, setMonth] = useState(newest);
  const [day, setDay] = useState<number>();

  const start = new Date(Math.floor(month / 12), month % 12, 1);
  const monthName = start.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const dayCount = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const monthDraws = draws.filter(({ date }) => monthOf(date) === month);
  const drawsOn = (n: number) => monthDraws.filter(({ date }) => date.getDate() === n);
  const longDate = (n: number) => new Date(start.getFullYear(), start.getMonth(), n)
    .toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  const step = (by: number) => {
    setMonth(month + by);
    setDay(undefined);
  };

  return (
    <section className="patterns-section patterns-month">
      <div className="patterns-month-title">
        <button type="button" className="groovy-button" onClick={() => step(-1)} disabled={month <= first} aria-label="Earlier month">‹</button>
        <h2 className="section-title" aria-live="polite">{monthName}</h2>
        <button type="button" className="groovy-button" onClick={() => step(1)} disabled={month >= last} aria-label="Later month">›</button>
      </div>
      <p className="patterns-lead">
        {describeMonth(monthDraws)}
      </p>
      <div className="patterns-calendar">
        {WEEKDAYS.map((name) => <span key={name} className="patterns-weekday" aria-hidden="true">{name}</span>)}
        {Array.from({ length: dayCount }, (_, i) => i + 1).map((n) => {
          const found = drawsOn(n);
          const style = n === 1 ? { gridColumnStart: start.getDay() + 1 } : undefined;
          if (found.length === 0) return <span key={n} className="patterns-day" style={style}>{n}</span>;
          return (
            <button
              key={n}
              type="button"
              className="patterns-day"
              style={style}
              aria-pressed={day === n}
              aria-label={`${longDate(n)}, see what you drew`}
              onClick={() => setDay(day === n ? undefined : n)}
            >
              {n}
              <DrawnCardImage card={found[0].cards[0]} />
              {found.length > 1 && <span className="patterns-more">{found.length}</span>}
            </button>
          );
        })}
      </div>
      <div className="patterns-day-draws" aria-live="polite">
        {day === undefined
          ? monthDraws.length > 0 && <p>Pick a day with a card on it to see what you drew.</p>
          : (
            <>
              <h3>{longDate(day)}</h3>
              <ul>
                {drawsOn(day).map((draw) => (
                  <li key={draw.link ?? 'daily'}>
                    {draw.link ? <Link className="text-link" to={draw.link}>{draw.title}</Link> : <strong>{draw.title}</strong>}
                    <span>{joinNames(draw.cards.map(({ id }) => ALL_CARDS[id].name))}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
      </div>
    </section>
  );
}

export default MonthPatterns;
