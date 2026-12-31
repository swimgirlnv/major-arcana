import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_READER, ReaderKey, READERS } from '../../readers';
import { errorText, getReading } from '../../reading';
import AskReader from '../../SiteComponents/AskReader';
import { JOURNAL, SPREADS, STARS } from '../../onward';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import ReadingActions from '../../SiteComponents/ReadingActions';
import SpreadSpots, { Spot, spotName } from './SpreadSpots';
import '../Journal/Journal.css';
import '../Photo/PhotoSpread.css';
import './BuildSpread.css';

// The backend has the same limit, in spreads.ts.
const MAX_NAME_LENGTH = 40;

const FIRST_SPOTS: Spot[] = [0, 1, 2].map((key) => ({ key, position: '', reversed: false }));

function BuildSpread() {
  const [name, setName] = useState('');
  const [question, setQuestion] = useState('');
  const [reader, setReader] = useState<ReaderKey>(DEFAULT_READER);
  const [spots, setSpots] = useState(FIRST_SPOTS);
  const [reading, setReading] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const locked = busy || reading !== '';
  const missing = spots.filter(({ id }) => id === undefined).length;

  const spread = {
    spread: 'custom',
    positions: spots.map(spotName),
    cards: spots.flatMap(({ id, reversed }) => (id === undefined ? [] : [{ id, reversed }])),
    reader,
    ...(question.trim() && { question: question.trim() }),
  };

  const handleReading = async () => {
    setBusy(true);
    setProblem('');
    try {
      const { data } = await getReading({ ...spread, ...(name.trim() && { name: name.trim() }) });
      setReading(data.reading);
    } catch (error) {
      console.error(error);
      setProblem(errorText(error));
    }
    setBusy(false);
  };

  return (
    <div className="page">
      <PageHero className="build" title="Build Your Own Spread" cards={[1, 3, 4]}>
        <p>Ask your question, decide what each card stands for, then choose the cards you pulled and find out what they mean together.</p>
      </PageHero>
      <div className="spread-name">
        <label htmlFor="spread-name">Name your spread</label>
        <input
          id="spread-name"
          placeholder="My Big Move (or leave this blank)"
          autoComplete="off"
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={locked}
        />
      </div>
      <AskReader question={question} onQuestion={setQuestion} reader={reader} onReader={setReader} disabled={locked} />
      <div className="page-body photo-body">
        <section className="photo-section">
          <h2 className="section-title">Lay out your cards</h2>
          <p>
            Write what each card stands for, then search for the card.
            Rather take a picture? <Link className="text-link" to="/photo">Read a photo of your spread</Link>
          </p>
          <SpreadSpots spots={spots} onChange={setSpots} disabled={locked} />
          {!reading && (
            <button type="button" className="groovy-button" onClick={handleReading} disabled={busy || missing > 0}>
              {busy && `${READERS[reader].name} is looking at your cards...`}
              {!busy && (missing ? `Choose ${missing} more ${missing === 1 ? 'card' : 'cards'} to get your reading` : 'Get your reading!')}
            </button>
          )}
        </section>

        <p role="alert">{problem}</p>

        <div className="photo-section" aria-live="polite">
          {reading && (
            <>
              <h2 className="section-title">{READERS[reader].name} says</h2>
              <p className="journal-panel">{reading}</p>
              <ReadingActions entry={{ ...spread, title: name.trim() || 'Your Own Spread', reading }} />
              <button type="button" className="text-link build-again" onClick={() => setReading('')}>
                Change your spread and ask again
              </button>
            </>
          )}
        </div>
        {reading && <Onward stops={[SPREADS, JOURNAL, STARS]} />}
      </div>
    </div>
  );
}

export default BuildSpread;
