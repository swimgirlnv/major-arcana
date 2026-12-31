import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CARDS } from '../../cards';
import { ALL_CARDS } from '../../minorCards';
import { readerName } from '../../readers';
import { FollowUp, formatDate, getEntry, HOROSCOPE, JournalEntry as Entry, picturedCards, saveChat, splitHoroscope } from '../../journal';
import { describeMoon, moonOn } from '../../moon';
import AskMore from '../../SiteComponents/AskMore';
import MakePoster from '../../SiteComponents/MakePoster';
import { JOURNAL, OWN_DECK, PATTERNS, spreadStop, STARS } from '../../onward';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import { findSpread } from '../../spreads';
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
  const [chatFailed, setChatFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setEntry(undefined);
    setFailed(false);
    setChatFailed(false);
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

  const keepChat = async (chat: FollowUp[]) => {
    setEntry((current) => current && { ...current, chat });
    try {
      await saveChat(id, chat);
      setChatFailed(false);
    } catch (error) {
      console.error(error);
      setChatFailed(true);
    }
  };

  const isHoroscope = entry?.spread === HOROSCOPE;
  const { sky, tryThis } = splitHoroscope(isHoroscope ? entry.reading : '');

  return (
    <div className="page">
      <PageHero
        className="journal"
        title={entry ? entry.title : 'Your Tarot Journal'}
        cards={entry ? picturedCards(entry).filter(({ id }) => id < CARDS.length).slice(0, 3).map(({ id }) => id) : []}
        before={<Link className="hero-back" to="/journal">Back to your journal</Link>}
      >
        {entry && <p>{formatDate(entry.createdAt)}, under {describeMoon(moonOn(entry.createdAt))}</p>}
      </PageHero>
      <div className="page-body">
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
            {!isHoroscope && (
              <ol className="journal-cards card-row small">
                {entry.cards.map((card, i) => {
                  const { name, upright, reverse } = ALL_CARDS[card.id];
                  return (
                    <li key={card.id}>
                      <h2>{entry.positions[i]}</h2>
                      <DrawnCardImage card={card} />
                      {/* The card shows its own name, which is upside down when it's reversed. */}
                      {card.reversed && <span className="reversed-label">{name}, reversed</span>}
                      <p>{card.reversed ? reverse : upright}</p>
                    </li>
                  );
                })}
              </ol>
            )}
            <div className="journal-columns">
              <section>
                <h2 className="section-title">
                  {isHoroscope ? 'What the sky said' : readerName(entry.reader) ? `${readerName(entry.reader)} says` : 'Your reading'}
                </h2>
                <p className="journal-panel">{isHoroscope ? sky : entry.reading}</p>
                {!isHoroscope && (
                  <div className="journal-actions">
                    <MakePoster reading={entry} date={entry.createdAt} />
                  </div>
                )}
              </section>
              <Notes key={entry.id} entry={entry} tryThis={tryThis} />
            </div>
            {!isHoroscope && <AskMore key={`chat-${entry.id}`} entry={entry} chat={entry.chat ?? []} onChat={keepChat} />}
            {chatFailed && (
              <p className="chat-problem" role="alert">
                Your latest question didn't save.{' '}
                <button type="button" className="text-link" onClick={() => keepChat(entry.chat ?? [])}>Try again</button>
              </p>
            )}
            <DeleteEntry id={entry.id} />
            <Onward stops={isHoroscope ? [STARS, spreadStop('sunMoonRising'), JOURNAL] : [findSpread(entry.spread) ? { ...spreadStop(entry.spread), title: 'Ask again', text: `Shuffle for a fresh ${findSpread(entry.spread)!.title} reading.` } : OWN_DECK, PATTERNS, STARS]} />
          </>
        )}
      </div>
    </div>
  );
}

export default JournalEntry;
