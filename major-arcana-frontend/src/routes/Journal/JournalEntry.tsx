import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ALL_CARDS } from '../../minorCards';
import { readerName } from '../../readers';
import { formatDate, getEntry, JournalEntry as Entry } from '../../journal';
import { describeMoon, moonOn } from '../../moon';
import MakePoster from '../../SiteComponents/MakePoster';
import DeleteEntry from './DeleteEntry';
import DrawnCardImage from './DrawnCardImage';
import Notes from './Notes';
import '../../SiteComponents/TarotCard.css';
import './Journal.css';

function JournalEntry() {
  const { id = '' } = useParams();
  // undefined while loading, null when there is no such reading.
  const [entry, setEntry] = useState<Entry | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setEntry(undefined);
    setFailed(false);
    getEntry(id)
      .then((found) => current && setEntry(found))
      .catch((error) => {
        console.error(error);
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [id]);

  return (
    <div className="page">
      <div className="page-hero journal">
        <h1>{entry ? entry.title : 'Your Tarot Journal'}</h1>
        {entry && <p>{formatDate(entry.createdAt)}, under {describeMoon(moonOn(entry.createdAt))}</p>}
      </div>
      <div className="page-body">
        <Link className="text-link" to="/journal">Back to your journal</Link>
        {!entry && (
          <div className="journal-message" aria-live="polite">
            {failed && <p>This reading didn't load. Please refresh the page to try again.</p>}
            {!failed && entry === undefined && <p>Finding your reading...</p>}
            {!failed && entry === null && <p>This reading isn't in your journal. It may have been deleted.</p>}
          </div>
        )}
        {entry && (
          <>
            {entry.question && (
              <section className="journal-question">
                <h2>You asked</h2>
                <p>{entry.question}</p>
              </section>
            )}
            <ol className="journal-cards">
              {entry.cards.map((card, i) => {
                const { name, upright, reverse } = ALL_CARDS[card.id];
                return (
                  <li key={card.id}>
                    <h2>{entry.positions[i]}</h2>
                    <DrawnCardImage card={card} />
                    <h3>{name}</h3>
                    {card.reversed && <span className="reversed-label">Reversed</span>}
                    <p>{card.reversed ? reverse : upright}</p>
                  </li>
                );
              })}
            </ol>
            <div className="journal-columns">
              <section>
                <h2 className="section-title">{readerName(entry.reader) ? `${readerName(entry.reader)} says` : 'Your reading'}</h2>
                <p className="journal-panel">{entry.reading}</p>
                <div className="journal-actions">
                  <MakePoster reading={entry} date={entry.createdAt} />
                </div>
              </section>
              <Notes key={entry.id} entry={entry} />
            </div>
            <DeleteEntry id={entry.id} />
          </>
        )}
      </div>
    </div>
  );
}

export default JournalEntry;
