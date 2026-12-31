import { ChangeEvent, useRef, useState } from 'react';
import { DEFAULT_READER, ReaderKey, READERS } from '../../readers';
import { errorText, getReading, PhotoCard, readSpreadPhoto } from '../../reading';
import AskReader from '../../SiteComponents/AskReader';
import { JOURNAL, SPREADS, STARS } from '../../onward';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import ReadingActions from '../../SiteComponents/ReadingActions';
import ReadingsLeft from '../../SiteComponents/ReadingsLeft';
import FoundCards from './FoundCards';
import { shrinkPhoto } from './shrinkPhoto';
import '../Journal/Journal.css';
import './PhotoSpread.css';

const TITLE = 'Your Own Spread';

function PhotoSpread() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState('');
  // undefined until the photo has been read.
  const [cards, setCards] = useState<PhotoCard[]>();
  const [unreadable, setUnreadable] = useState(0);
  const [question, setQuestion] = useState('');
  const [reader, setReader] = useState<ReaderKey>(DEFAULT_READER);
  const [reading, setReading] = useState('');
  const [busy, setBusy] = useState<'cards' | 'reading' | null>(null);
  const [problem, setProblem] = useState('');

  const choosePhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be chosen again.
    event.target.value = '';
    if (!file) return;
    setProblem('');
    try {
      const shrunk = await shrinkPhoto(file);
      setPhoto(shrunk);
      setCards(undefined);
      setReading('');
    } catch (error) {
      console.error(error);
      setProblem("We couldn't open that picture. Please try a JPEG or PNG.");
    }
  };

  const findCards = async () => {
    setBusy('cards');
    setProblem('');
    try {
      const { data } = await readSpreadPhoto(photo.slice(photo.indexOf(',') + 1));
      setCards(data.cards);
      setUnreadable(data.unreadable);
    } catch (error) {
      console.error(error);
      setProblem(errorText(error));
    }
    setBusy(null);
  };

  const found = (cards ?? []).map((card, i) => ({ ...card, position: card.position.trim() || `Card ${i + 1}` }));
  const spread = {
    spread: 'photo',
    positions: found.map((card) => card.position),
    cards: found.map(({ id, reversed }) => ({ id, reversed })),
    reader,
    ...(question.trim() && { question: question.trim() }),
  };

  const handleReading = async () => {
    setBusy('reading');
    setProblem('');
    try {
      const { data } = await getReading(spread);
      setReading(data.reading);
    } catch (error) {
      console.error(error);
      setProblem(errorText(error));
    }
    setBusy(null);
  };

  return (
    <div className="page">
      <PageHero className="journal" title={TITLE} cards={[0, 21, 7]}>
        <p>Lay out your own cards, take a picture from above, and find out what they say about your question.</p>
      </PageHero>
      <AskReader
        question={question}
        onQuestion={setQuestion}
        reader={reader}
        onReader={setReader}
        disabled={busy !== null || reading !== ''}
      />
      <div className="page-body photo-body">
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={choosePhoto} />
        {photo ? (
          <div className="photo-chosen">
            <img src={photo} alt="Your spread" />
            <button type="button" className="text-link" disabled={busy !== null} onClick={() => fileInput.current?.click()}>
              Use a different picture
            </button>
          </div>
        ) : (
          <button type="button" className="photo-pick" onClick={() => fileInput.current?.click()}>
            <span className="groovy-button">Add a picture of your spread</span>
            <span>Get every card in the frame, with the titles easy to read.</span>
          </button>
        )}
        <p className="photo-privacy">Claude, the AI behind our readers, looks at your picture. We don't keep a copy.</p>

        {photo && !cards && (
          <button type="button" className="groovy-button" onClick={findCards} disabled={busy !== null}>
            {busy === 'cards' ? 'Looking at your cards...' : 'Find my cards'}
          </button>
        )}

        {cards && (
          <section className="photo-section">
            <h2 className="section-title">{cards.length ? 'Are these your cards?' : 'No cards found'}</h2>
            <p>
              {cards.length
                ? 'Fix anything that looks wrong. You can also rename what each spot stands for.'
                : 'Try a brighter picture taken from straight above, or add your cards yourself.'}
              {cards.length > 0 && unreadable > 0 &&
                ` We couldn't make out ${unreadable === 1 ? 'one other card' : `${unreadable} other cards`}.`}
            </p>
            <FoundCards cards={cards} onChange={setCards} disabled={busy !== null || reading !== ''} />
            {cards.length > 0 && !reading && (
              <button type="button" className="groovy-button" onClick={handleReading} disabled={busy !== null}>
                {busy === 'reading' ? `${READERS[reader].name} is looking at your cards...` : 'Get your reading!'}
              </button>
            )}
          </section>
        )}

        {photo && !reading && !busy && <ReadingsLeft />}
        <p role="alert">{problem}</p>

        <div className="photo-section" aria-live="polite">
          {reading && (
            <>
              <h2 className="section-title">{READERS[reader].name} says</h2>
              <p className="journal-panel">{reading}</p>
              <ReadingActions entry={{ ...spread, title: TITLE, reading }} />
            </>
          )}
        </div>
        {reading && <Onward stops={[SPREADS, JOURNAL, STARS]} />}
      </div>
    </div>
  );
}

export default PhotoSpread;
