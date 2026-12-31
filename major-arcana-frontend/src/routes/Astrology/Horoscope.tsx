import { useEffect, useState } from 'react';
import { Chart, Focus, skyFor, today } from '../../astrology';
import { formatDate, getEntry, HOROSCOPE, horoscopeId } from '../../journal';
import { askForHoroscope, getSavedHoroscope } from '../../profile';
import { errorText } from '../../reading';
import SaveReading from '../../SiteComponents/SaveReading';
import '../spread.css';

function SaveHoroscope({ date, text }: { date: string; text: string }) {
  const id = horoscopeId(date, text);
  // undefined while checking.
  const [isSaved, setIsSaved] = useState<boolean>();

  useEffect(() => {
    getEntry(id)
      .then((entry) => setIsSaved(entry !== null))
      .catch((error) => {
        console.error(error);
        setIsSaved(false);
      });
  }, [id]);

  if (isSaved === undefined) return null;
  return (
    <SaveReading
      id={id}
      alreadySaved={isSaved}
      entry={{ spread: HOROSCOPE, title: 'Your horoscope', positions: [], cards: [], reading: text }}
    />
  );
}

function Horoscope({ chart, focus }: { chart: Chart; focus: Focus | null }) {
  const [date] = useState(today);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'checking' | 'ready' | 'loading' | 'done'>('checking');

  useEffect(() => {
    getSavedHoroscope(date)
      .then((saved) => {
        setText(saved ?? '');
        setStatus(saved ? 'done' : 'ready');
      })
      .catch((reason) => {
        // Asking for it also returns a saved one.
        console.error(reason);
        setStatus('ready');
      });
  }, [date]);

  const handleAsk = async () => {
    setStatus('loading');
    setError('');
    try {
      setText(await askForHoroscope(date, skyFor(chart, date, focus)));
      setStatus('done');
    } catch (reason) {
      console.error(reason);
      setError(errorText(reason));
      setStatus('ready');
    }
  };

  return (
    <section className="horoscope">
      <h2 className="section-title">Your horoscope for today</h2>
      <div className="journal-panel" aria-live="polite">
        <p className="horoscope-date">{formatDate(new Date(`${date}T12:00:00`))}</p>
        {status === 'done' && text}
        {status === 'loading' && 'Reading the sky...'}
        {status === 'ready' && (error || "See what today's sky means for your chart. You get a new one every day.")}
      </div>
      {(status === 'ready' || status === 'loading') && (
        <button type="button" className="groovy-button" onClick={handleAsk} disabled={status === 'loading'}>
          Read my horoscope
        </button>
      )}
      {status === 'done' && <SaveHoroscope date={date} text={text} />}
    </section>
  );
}

export default Horoscope;
