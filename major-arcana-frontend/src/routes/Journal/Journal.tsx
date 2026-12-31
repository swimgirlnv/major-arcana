import { CSSProperties, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { QueryDocumentSnapshot } from 'firebase/firestore/lite';
import { formatDate, HOROSCOPE, JournalEntry, listEntries, picturedCards, splitHoroscope } from '../../journal';
import PageHero from '../../SiteComponents/PageHero';
import DrawnCardImage from './DrawnCardImage';
import './Journal.css';

function Journal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [next, setNext] = useState<QueryDocumentSnapshot>();
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const load = async (last?: QueryDocumentSnapshot) => {
    setStatus('loading');
    try {
      const page = await listEntries(last);
      setEntries((current) => (last ? [...current, ...page.entries] : page.entries));
      setNext(page.next);
      setStatus('ready');
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="page">
      <PageHero className="journal" title="Your Tarot Journal" cards={[2, 9, 17]}>
        <p>Look back at the readings you've saved, and write down what they meant to you.</p>
      </PageHero>
      <div className="page-body">
        {status === 'ready' && entries.length === 0 && (
          <div className="journal-message">
            <h2 className="section-title">No saved readings yet</h2>
            <p>Get a reading, then choose "Save to journal" underneath it. You can save your horoscope too.</p>
            <Link className="groovy-button" to="/spreads">Find a spread</Link>
            <p>
              Been pulling a card of the day? <Link className="text-link" to="/journal/patterns">See your patterns</Link>
            </p>
          </div>
        )}
        {entries.length > 0 && (
          <div className="journal-patterns-link">
            <Link className="groovy-button" to="/journal/patterns">See your patterns</Link>
          </div>
        )}
        <div className="journal-grid">
          {entries.map((entry) => {
            const cards = picturedCards(entry);
            const tryThis = entry.spread === HOROSCOPE && splitHoroscope(entry.reading).tryThis;
            return (
              <Link key={entry.id} className="tile journal-tile" to={`/journal/${entry.id}`}>
                <div className="tile-art" style={{ '--cards': cards.length } as CSSProperties}>
                  {cards.map((card) => <DrawnCardImage key={card.id} card={card} />)}
                </div>
                <div className="tile-text">
                  <h2>{entry.title}</h2>
                  <time dateTime={entry.createdAt.toISOString()}>{formatDate(entry.createdAt)}</time>
                  {entry.question && <p className="journal-asked">"{entry.question}"</p>}
                  <p className="journal-preview">{entry.notes || (tryThis ? `Try this: ${tryThis}` : entry.reading)}</p>
                </div>
              </Link>
            );
          })}
        </div>
        <div className="journal-message" aria-live="polite">
          {status === 'loading' && <p>Opening your journal...</p>}
          {status === 'failed' && (
            <>
              <p>Your journal didn't load. Please try again.</p>
              <button type="button" className="groovy-button" onClick={() => load(next)}>Try again</button>
            </>
          )}
          {status === 'ready' && next && (
            <button type="button" className="groovy-button" onClick={() => load(next)}>Show older readings</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Journal;
