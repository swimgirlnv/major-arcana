import { useEffect, useRef, useState } from 'react';
import { ALL_CARDS } from '../minorCards';
import { drawPoster, LOOK_KEYS, LOOKS, Poster, POSTER_HEIGHT, POSTER_WIDTH, posterLines, PosterLook } from '../poster';
import { readerName } from '../readers';
import { findSpread } from '../spreads';
import './MakePoster.css';

type Props = {
  reading: {
    spread: string;
    title: string;
    positions: string[];
    cards: { id: number; reversed: boolean }[];
    reading: string;
    question?: string;
    reader?: string;
  };
  // When the reading was done. Today if left out.
  date?: Date;
};

type Picture = { url: string; file: File };

function PosterMaker({ reading, date }: Props) {
  const [day] = useState(() => date ?? new Date());
  const [lines] = useState(() => posterLines(reading.reading));
  const [look, setLook] = useState<PosterLook>('sunshine');
  const [showQuestion, setShowQuestion] = useState(false);
  // An answer can give the question away, so then its lines start out hidden.
  const [showLine, setShowLine] = useState(lines.length > 0 && !reading.question);
  // Readings tend to end on their most quotable line.
  const [line, setLine] = useState(lines.length - 1);
  const [picture, setPicture] = useState<Picture>();
  const [problem, setProblem] = useState('');
  const { cards, positions, question } = reading;
  // A saved cosmic match is titled with the other person's name, which a shared
  // poster shouldn't show.
  const title = findSpread(reading.spread)?.title ?? reading.title;

  useEffect(() => {
    let current = true;
    let url = '';
    const poster: Poster = {
      title,
      date: day,
      cards,
      positions,
      look,
      question: showQuestion ? question : undefined,
      line: showLine ? lines[line] : undefined,
      reader: readerName(reading.reader),
    };
    drawPoster(poster)
      .then((blob) => {
        if (!current) return;
        url = URL.createObjectURL(blob);
        const name = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-poster.png`;
        setPicture({ url, file: new File([blob], name, { type: blob.type }) });
        setProblem('');
      })
      .catch((error) => {
        console.error(error);
        if (current) setProblem("The poster didn't draw. Please close this and try again.");
      });
    return () => {
      current = false;
      // Leaves the old picture up until the next one takes its place.
      if (url) setTimeout(() => URL.revokeObjectURL(url), 10_000);
    };
    // The reading is finished, so only the choices can change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look, showQuestion, showLine, line]);

  const canShare = picture && navigator.canShare?.({ files: [picture.file] });

  const share = async () => {
    if (!picture) return;
    try {
      await navigator.share({ files: [picture.file] });
    } catch (error) {
      // Closing the share menu also lands here.
      if ((error as Error).name === 'AbortError') return;
      console.error(error);
      setProblem("That didn't share. You can save the picture and send it yourself.");
    }
  };

  const names = cards.map(({ id, reversed }) => ALL_CARDS[id].name + (reversed ? ' reversed' : '')).join(', ');

  return (
    <div className="poster-maker">
      <div className="poster-preview" aria-busy={!picture}>
        {picture ? (
          <img
            src={picture.url}
            width={POSTER_WIDTH}
            height={POSTER_HEIGHT}
            alt={`Poster of your ${title} reading: ${names}.${showLine ? ` ${lines[line]}` : ''}`}
          />
        ) : (
          <p>{problem ? '' : 'Drawing your poster...'}</p>
        )}
      </div>
      <div className="poster-choices">
        <h2 id="poster-heading">Your reading, as a poster</h2>
        <fieldset>
          <legend>Colors</legend>
          <div className="poster-looks">
            {LOOK_KEYS.map((key) => (
              <label key={key}>
                <input type="radio" name="poster-look" checked={look === key} onChange={() => setLook(key)} />
                <span className="poster-swatch" style={{ background: LOOKS[key].ground }} />
                {LOOKS[key].name}
              </label>
            ))}
          </div>
        </fieldset>
        {(question || lines.length > 0) && (
          <fieldset>
            <legend>Words</legend>
            {question && (
              <label className="poster-check">
                <input type="checkbox" checked={showQuestion} onChange={(event) => setShowQuestion(event.target.checked)} />
                Show my question
              </label>
            )}
            {lines.length > 0 && (
              <label className="poster-check">
                <input type="checkbox" checked={showLine} onChange={(event) => setShowLine(event.target.checked)} />
                Show a line from my reading
              </label>
            )}
            {question && showLine && !showQuestion && (
              <p>Check that this line doesn't give your question away.</p>
            )}
            {showLine && lines.length > 1 && (
              <button type="button" className="text-link" onClick={() => setLine((line + lines.length - 1) % lines.length)}>
                Try a different line
              </button>
            )}
          </fieldset>
        )}
        <div className="poster-actions">
          {canShare && (
            <button type="button" className="groovy-button poster-main" onClick={share}>Share</button>
          )}
          {picture && (
            <a className={`groovy-button ${canShare ? '' : 'poster-main'}`} href={picture.url} download={picture.file.name}>
              Save picture
            </a>
          )}
        </div>
        <p role="alert">{problem}</p>
      </div>
    </div>
  );
}

// A button that opens the poster of a finished reading.
function MakePoster(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className="groovy-button poster-button" onClick={() => setOpen(true)}>Make a poster</button>
      {open && (
        <dialog
          ref={dialog}
          className="poster-dialog"
          aria-labelledby="poster-heading"
          onClose={() => setOpen(false)}
          // Only the backdrop is the dialog itself. Everything else is inside it.
          onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        >
          <button type="button" className="poster-close" aria-label="Close" onClick={() => dialog.current?.close()}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16" /></svg>
          </button>
          <PosterMaker {...props} />
        </dialog>
      )}
    </>
  );
}

export default MakePoster;
