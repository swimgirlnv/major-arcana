import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Layout, listSpreads, MAX_NAME_LENGTH, nameSpots, readShareLink, sameLayout, SavedSpread } from '../../mySpreads';
import { listMyPublished, PublishedSpread } from '../../published';
import { DEFAULT_READER, ReaderKey, READERS } from '../../readers';
import { errorText, getReading } from '../../reading';
import AskReader from '../../SiteComponents/AskReader';
import { JOURNAL, SPREADS, STARS } from '../../onward';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import ReadingActions from '../../SiteComponents/ReadingActions';
import ReadingsLeft from '../../SiteComponents/ReadingsLeft';
import CardSource, { Source } from './CardSource';
import CustomDeal from './CustomDeal';
import KeepSpread from './KeepSpread';
import SavedSpreads from './SavedSpreads';
import SpreadSpots, { Spot, spotName } from './SpreadSpots';
import '../Journal/Journal.css';
import '../Photo/PhotoSpread.css';
import './BuildSpread.css';

const BLANK: Layout = { name: '', positions: ['', '', ''] };

const toSpots = ({ positions }: Layout): Spot[] =>
  positions.map((position, key) => ({ key, position, reversed: false }));

// What this page or another can put in the browser's history: a spread to open
// here, or one to shuffle for. The second is a step of its own, so that going
// back returns to the builder.
type State = { open?: Layout; deal?: Layout };

// `shared` is the spread from a friend's link.
function Builder({ shared }: { shared?: Layout }) {
  const navigate = useNavigate();
  const { hash, search, state } = useLocation();
  const { open: opened, deal } = (state ?? {}) as State;
  const [params] = useSearchParams();
  const [source, setSource] = useState<Source>(params.get('cards') === 'mine' ? 'mine' : 'deal');
  const start = deal ?? opened ?? shared ?? BLANK;
  const form = useRef<HTMLDivElement>(null);
  const [name, setName] = useState(start.name);
  const [question, setQuestion] = useState('');
  const [reader, setReader] = useState<ReaderKey>(DEFAULT_READER);
  const [spots, setSpots] = useState(() => toSpots(start));
  const [reading, setReading] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [mySpreads, setMySpreads] = useState<SavedSpread[]>([]);
  const [listFailed, setListFailed] = useState(false);
  const [published, setPublished] = useState<PublishedSpread[]>([]);
  const [openId, setOpenId] = useState<string>();
  // Until it's saved or swapped for another spread.
  const [isFriends, setIsFriends] = useState(shared !== undefined);

  useEffect(() => {
    listSpreads()
      // Keeps any that were saved while the list was loading.
      .then((found) => setMySpreads((current) => [
        ...current,
        ...found.filter(({ id }) => !current.some((spread) => spread.id === id)),
      ]))
      .catch((error) => {
        console.error(error);
        setListFailed(true);
      });
    // Only marks which spreads are published, so the page works without it.
    listMyPublished().then((found) => setPublished((current) => [...current, ...found])).catch(console.error);
  }, []);

  // Puts a layout in the builder, with no cards chosen yet.
  const open = (layout: Layout, id?: string) => {
    setName(layout.name);
    setSpots(toSpots(layout));
    setOpenId(id);
    setIsFriends(false);
    setReading('');
    setProblem('');
    form.current?.focus({ preventScroll: true });
    form.current?.scrollIntoView();
  };

  const shuffleFor = ({ name, positions }: Layout) => {
    navigate({ search, hash }, { state: { deal: { name, positions } } satisfies State });
    window.scrollTo(0, 0);
  };

  const publishedAs = ({ name, positions }: Layout) =>
    published.find((spread) => sameLayout(spread, { name, positions: nameSpots(positions) }));

  const handleSaved = (saved: SavedSpread) => {
    setMySpreads((current) => current.some(({ id }) => id === saved.id)
      ? current.map((spread) => (spread.id === saved.id ? saved : spread))
      : [saved, ...current]);
    setOpenId(saved.id);
    setIsFriends(false);
  };

  const layout = { name: name.trim(), positions: spots.map(({ position }) => position.trim()) };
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

  if (deal) {
    return (
      <CustomDeal
        layout={deal}
        cards={[1, 3, 4]}
        before={<button type="button" className="hero-back" onClick={() => navigate(-1)}>Back to your spread</button>}
      />
    );
  }

  return (
    <div className="page">
      <PageHero className="build" title="Build Your Own Spread" cards={[1, 3, 4]}>
        <p>Decide what each card stands for, then shuffle and flip them here, or find out what the cards you already pulled mean together.</p>
      </PageHero>
      {isFriends && (
        <p className="shared-note" role="status">
          A friend shared this spread with you. Use it below, or save it to your own spreads.
        </p>
      )}
      {mySpreads.length > 0 && (
        <SavedSpreads
          spreads={mySpreads}
          openId={openId}
          publishedAs={publishedAs}
          onDeal={shuffleFor}
          onOpen={(spread) => open(spread, spread.id)}
          onDeleted={(id) => {
            setMySpreads((current) => current.filter((spread) => spread.id !== id));
            if (id === openId) setOpenId(undefined);
          }}
          disabled={busy}
        />
      )}
      {listFailed && <p className="shared-note">Your saved spreads didn't load. Refresh the page to try again.</p>}
      <div className="spread-name" ref={form} tabIndex={-1} role="group" aria-label="Your spread">
        {openId && (
          <button type="button" className="text-link start-fresh" disabled={busy} onClick={() => open(BLANK)}>
            Start a new spread instead
          </button>
        )}
        <CardSource source={source} onSource={setSource} disabled={locked} />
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
      {source === 'mine' && <AskReader question={question} onQuestion={setQuestion} reader={reader} onReader={setReader} disabled={locked} />}
      <div className="page-body photo-body">
        <section className="photo-section">
          <h2 className="section-title">Lay out your {source === 'mine' ? 'cards' : 'spread'}</h2>
          {source === 'mine' ? (
            <p>
              Write what each card stands for, then search for the card.
              Rather take a picture? <Link className="text-link" to="/photo">Read a photo of your spread</Link>
            </p>
          ) : (
            <p>Write what each card stands for. You'll ask your question and pick the cards next.</p>
          )}
          <SpreadSpots spots={spots} onChange={setSpots} choosesCards={source === 'mine'} disabled={locked} />
          {source === 'deal' && (
            <button type="button" className="groovy-button" onClick={() => shuffleFor(layout)}>Shuffle the cards</button>
          )}
          {source === 'mine' && !reading && (
            <button type="button" className="groovy-button" onClick={handleReading} disabled={busy || missing > 0}>
              {busy && `${READERS[reader].name} is looking at your cards...`}
              {!busy && (missing ? `Choose ${missing} more ${missing === 1 ? 'card' : 'cards'} to get your reading` : 'Get your reading!')}
            </button>
          )}
          {source === 'mine' && !reading && !busy && <ReadingsLeft />}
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
        <KeepSpread
          layout={layout}
          saved={mySpreads.find(({ id }) => id === openId)}
          onSaved={handleSaved}
          published={publishedAs(layout)}
          onPublished={(spread) => setPublished((current) => [spread, ...current])}
        />
        {reading && <Onward stops={[SPREADS, JOURNAL, STARS]} />}
      </div>
    </div>
  );
}

function BuildSpread() {
  const { hash } = useLocation();
  // Another shared link starts again with that spread.
  return <Builder key={hash} shared={readShareLink(hash)} />;
}

export default BuildSpread;
