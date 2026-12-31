import { useEffect, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import { Chart, Focus, skyFor, today } from '../../astrology';
import { formatDate } from '../../journal';
import { askForHoroscope, getSavedHoroscope } from '../../profile';

// These errors carry a message that the backend wrote for the reader.
const READER_ERRORS = ['functions/unauthenticated', 'functions/resource-exhausted', 'functions/unavailable'];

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
      setError(
        reason instanceof FirebaseError && READER_ERRORS.includes(reason.code)
          ? reason.message
          : 'Something went wrong. Please try again.',
      );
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
    </section>
  );
}

export default Horoscope;
