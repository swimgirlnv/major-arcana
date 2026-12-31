import { useEffect, useRef, useState } from 'react';
import { CARDS, drawCards } from './cards';
import { DAILY_MESSAGES } from './dailyMessages';
import { DailyPull, listDailyPulls, localDate, saveDailyPull } from './dailyPulls';
import { playSound } from './sounds';
import { showSurprise } from './surprises';
import cardBack from './assets/card-back.webp';
import './SiteComponents/TarotCard.css';
import './CardOfTheDay.css';

// The past week, ending today.
const WEEK = [-6, -5, -4, -3, -2, -1, 0];

const MILESTONES: Record<number, string> = {
  3: "Three in a row. You're finding your groove!",
  7: 'Lucky seven! A whole week of cards.',
  14: 'Two weeks strong. The deck knows your name now.',
  22: 'Twenty-two days, one for every Major Arcana card!',
  30: 'Thirty days. You are officially far out.',
  50: 'Fifty days of cosmic commitment!',
  100: 'One hundred days. The stars are applauding.',
  365: 'A full trip around the sun!',
};

function streakText(pull: DailyPull | undefined, yesterday: DailyPull | undefined): string {
  if (pull) {
    return MILESTONES[pull.streak]
      ?? (pull.streak === 1 ? 'Day one of a new streak. Come back tomorrow for another card.' : `${pull.streak} days in a row!`);
  }
  if (!yesterday) return 'Pull a card each day to build a streak.';
  return `Your streak is at ${yesterday.streak} ${yesterday.streak === 1 ? 'day' : 'days'}. Pull today's card to keep it going!`;
}

function weekday(date: string, style: 'narrow' | 'long'): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: style });
}

function CardOfTheDay() {
  const [today, setToday] = useState(localDate);
  const [pulls, setPulls] = useState<DailyPull[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'pulling' | 'failed'>('loading');
  // Counts up to load again after a failure.
  const [attempt, setAttempt] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  // A page left open overnight moves on to the new day when it's next seen.
  useEffect(() => {
    const refresh = () => setToday(localDate());
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  useEffect(() => {
    let current = true;
    setStatus('loading');
    listDailyPulls(localDate(WEEK[0]))
      .then((found) => {
        if (!current) return;
        setPulls(found);
        setStatus('ready');
      })
      .catch((error) => {
        console.error(error);
        if (current) setStatus('failed');
      });
    return () => {
      current = false;
    };
  }, [today, attempt]);

  const pullFor = (date: string) => pulls.find((pull) => pull.date === date);
  const pull = pullFor(today);
  const yesterday = pullFor(localDate(-1));
  const card = pull && CARDS[pull.card.id];

  const handlePull = async () => {
    // Midnight has passed since the page loaded, so load the new day first.
    if (localDate() !== today) {
      setToday(localDate());
      return;
    }
    setStatus('pulling');
    const [{ id, reversed }] = drawCards(1);
    const drawn = { date: today, card: { id, reversed }, streak: (yesterday?.streak ?? 0) + 1 };
    try {
      await saveDailyPull(drawn);
      setPulls((found) => [...found, drawn]);
      setStatus('ready');
      playSound('flip');
      showSurprise(id, stageRef.current);
    } catch (error) {
      console.error(error);
      // Another tab or device may have pulled today's card already.
      const found = await listDailyPulls(localDate(WEEK[0])).catch(() => []);
      if (found.some(({ date }) => date === today)) {
        setPulls(found);
        setStatus('ready');
      } else {
        setStatus('failed');
      }
    }
  };

  const waiting = status === 'loading' || status === 'pulling';

  return (
    <section className="daily-card" aria-labelledby="daily-card-title">
      <div className="daily-card-inner">
        <div ref={stageRef} className="daily-card-stage">
          <button
            type="button"
            className={`daily-card-flip ${card ? 'flipped' : ''}`}
            onClick={handlePull}
            disabled={waiting || status === 'failed' || !!card}
            aria-label={card ? `${card.name}${pull.card.reversed ? ', reversed' : ''}` : "Turn over today's card"}
          >
            <span className="daily-card-side"><img src={cardBack} alt="" /></span>
            <span className="daily-card-side daily-card-face">
              {card && <img className={pull.card.reversed ? 'reversed' : ''} src={card.image} alt="" />}
            </span>
          </button>
        </div>

        <div className="daily-card-text">
          <h2 id="daily-card-title">Your card of the day</h2>
          <div aria-live="polite">
            {card ? (
              <>
                {/* The card shows its own name, which is upside down when it's reversed. */}
                {pull.card.reversed
                  ? <p><span className="reversed-label">{card.name}, reversed</span></p>
                  : <p className="daily-card-hidden">{card.name}</p>}
                <p className="daily-card-keywords">{pull.card.reversed ? card.reverse : card.upright}</p>
                <p className="daily-card-message">{DAILY_MESSAGES[card.id][pull.card.reversed ? 'reversed' : 'upright']}</p>
              </>
            ) : status === 'failed' ? (
              <p>Your card didn't come through. Please try again.</p>
            ) : (
              <p>One card, one little nudge for today.</p>
            )}
          </div>
          {!card && (
            <button
              type="button"
              className="groovy-button"
              onClick={status === 'failed' ? () => setAttempt(attempt + 1) : handlePull}
              disabled={waiting}
            >
              {status === 'failed' ? 'Try again' : "Pull today's card"}
            </button>
          )}
          <div className="daily-card-streak">
            <ol>
              {WEEK.map((offset) => {
                const date = localDate(offset);
                const found = pullFor(date);
                return (
                  <li key={date} className={offset === 0 ? 'today' : undefined}>
                    <span aria-hidden="true">{weekday(date, 'narrow')}</span>
                    <span className="daily-card-day" title={found && CARDS[found.card.id].name}>
                      {found && <img className={found.card.reversed ? 'reversed' : ''} src={CARDS[found.card.id].smallImage} alt="" />}
                    </span>
                    <span className="daily-card-hidden">
                      {weekday(date, 'long')}: {found ? CARDS[found.card.id].name : 'no card'}
                    </span>
                  </li>
                );
              })}
            </ol>
            {status !== 'loading' && status !== 'failed' && <p>{streakText(pull, yesterday)}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CardOfTheDay;
