import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CARD_BACK, CARDS, smallPicture } from '../../cards';
import { localDate } from '../../dailyPulls';
import { ALL_CARDS, anySmallPicture } from '../../minorCards';
import { JOURNAL, SPREADS, spreadStop } from '../../onward';
import { Answer, knownCards, makeQuiz, QUIZ_LENGTH, QuizResult, quizStreak, seededRandom } from '../../quiz';
import { listQuizResults, saveQuizResult } from '../../quizResults';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import QuestionCard from './QuestionCard';
import './Quiz.css';

const VERDICTS = [
  "The cards are being mysterious. Don't worry, they'll warm up to you.",
  'One down! Every reader starts somewhere.',
  "You're tuning in. Keep listening.",
  'Nice groove! More than half.',
  'So close to perfect. The deck is impressed.',
  'Five for five! Are you sure you\'re not the High Priestess?',
];

function streakText(days: number): string {
  if (days === 1) return 'Day one of a new quiz streak. Come back tomorrow for five more.';
  return `${days} days in a row! Five new questions tomorrow.`;
}

function Quiz() {
  const [today, setToday] = useState(localDate);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  // Counts up to load again after a failure.
  const [attempt, setAttempt] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);

  // 0 is the daily quiz. Each practice round after it has its own number.
  const [round, setRound] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [at, setAt] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const scoreHeading = useRef<HTMLHeadingElement>(null);

  const startRound = (next: number) => {
    setRound(next);
    setAnswers([]);
    setAt(0);
    setShowScore(false);
  };

  // A page left open overnight moves on to the new day when it's next seen,
  // unless that would interrupt a round.
  const midRound = answers.length > 0 && !showScore;
  useEffect(() => {
    if (midRound) return;
    const refresh = () => setToday(localDate());
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [midRound]);

  useEffect(() => {
    let current = true;
    setStatus('loading');
    setSaveFailed(false);
    startRound(0);
    listQuizResults()
      .then((found) => {
        if (!current) return;
        setResults(found);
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

  // Today's own result must not change today's questions.
  const questions = useMemo(() => (round === 0
    ? makeQuiz(results.filter(({ date }) => date < today), seededRandom(today))
    : makeQuiz([], Math.random)), [results, today, round]);

  const saved = results.find(({ date }) => date === today);
  const finished = showScore || (round === 0 && !!saved && answers.length === 0);
  const score = round === 0 && saved && answers.length === 0 ? saved.answers : answers;
  const right = score.filter(({ correct }) => correct).length;
  const known = knownCards(results);

  useEffect(() => {
    if (!showScore) return;
    scoreHeading.current?.focus({ preventScroll: true });
    scoreHeading.current?.closest('.quiz-panel')?.scrollIntoView();
  }, [showScore]);

  const save = async (result: QuizResult) => {
    setSaveFailed(false);
    try {
      await saveQuizResult(result);
      setResults((found) => [...found, result]);
    } catch (error) {
      console.error(error);
      // Another tab or device may have finished today's quiz already.
      const found = await listQuizResults().catch(() => []);
      if (found.some(({ date }) => date === result.date)) setResults(found);
      else setSaveFailed(true);
    }
  };

  const handleAnswer = (correct: boolean) => {
    const next = [...answers, { card: questions[at].card, correct }];
    setAnswers(next);
    if (round === 0 && next.length === QUIZ_LENGTH) save({ date: today, answers: next });
  };

  const handleNext = () => {
    if (at + 1 === QUIZ_LENGTH) setShowScore(true);
    else setAt(at + 1);
  };

  return (
    <div className="page">
      <PageHero className="fun" title="Learn the Cards" cards={[9, 2, 1]}>
        <p>Five quick questions a day. Get to know the whole deck, one wink at a time.</p>
      </PageHero>
      <div className="page-body">
        <section className="quiz-panel" aria-label={round === 0 ? "Today's quiz" : 'Practice round'}>
          {status === 'loading' && <p className="quiz-wait" role="status">Shuffling today's questions...</p>}
          {status === 'failed' && (
            <div className="quiz-wait">
              <p role="alert">Today's quiz didn't come through. Please try again.</p>
              <button type="button" className="groovy-button" onClick={() => setAttempt(attempt + 1)}>Try again</button>
            </div>
          )}
          {status === 'ready' && !finished && (
            <>
              <div className="quiz-top">
                <p>{round === 0 ? "Today's quiz" : 'Just for practice'}</p>
                <ol aria-label={`Question ${at + 1} of ${QUIZ_LENGTH}`}>
                  {questions.map(({ card }, i) => (
                    <li key={card} className={i === at ? 'now' : undefined}>
                      <img
                        className={answers[i] && (answers[i].correct ? 'right' : 'wrong')}
                        src={answers[i] ? anySmallPicture(card) : CARD_BACK}
                        alt=""
                      />
                    </li>
                  ))}
                </ol>
              </div>
              <QuestionCard
                key={`${round}-${at}`}
                question={questions[at]}
                number={at}
                onAnswer={handleAnswer}
                onNext={handleNext}
                nextLabel={at + 1 === QUIZ_LENGTH ? 'See how you did' : 'Next question'}
              />
            </>
          )}
          {status === 'ready' && finished && (
            <div className="quiz-score">
              <h2 ref={scoreHeading} tabIndex={-1}>{right} out of {QUIZ_LENGTH}</h2>
              <p>{VERDICTS[right]}</p>
              <ul>
                {score.map(({ card, correct }) => (
                  <li key={card} className={correct ? 'right' : 'wrong'}>
                    <img src={anySmallPicture(card)} alt={ALL_CARDS[card].name} />
                    <span>{correct ? '✓ Got it' : 'Next time'}</span>
                  </li>
                ))}
              </ul>
              {round === 0 && saved && <p><b>{streakText(quizStreak(results, (days) => localDate(-days)))}</b></p>}
              {round > 0 && <p>Practice rounds are just for fun, so they don't change your deck or your streak.</p>}
              {saveFailed && (
                <p role="alert">
                  Your score didn't save.{' '}
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => save({ date: today, answers })}
                  >
                    Try again
                  </button>
                </p>
              )}
              {!saveFailed && (
                <button type="button" className="groovy-button" onClick={() => startRound(round + 1)}>
                  {round === 0 ? 'Play a practice round' : 'Practice again'}
                </button>
              )}
            </div>
          )}
        </section>

        {status === 'ready' && (
          <section className="quiz-deck">
            <h2 className="section-title">
              {known.size === CARDS.length ? 'You know them all!' : `You know ${known.size} of ${CARDS.length}`}
            </h2>
            <p>
              Get a Major Arcana card right in the daily quiz and it turns face up. Miss it later and it hides again.{' '}
              <Link className="text-link" to="/tips#library">Study the cards</Link>
            </p>
            <ul>
              {CARDS.map(({ id, name }) => (
                <li key={id}>
                  <img
                    src={known.has(id) ? smallPicture(id) : CARD_BACK}
                    alt={known.has(id) ? name : `${name}, still face down`}
                    width={360}
                    height={618}
                    loading="lazy"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        <Onward title="Put it to use" stops={[spreadStop('pastPresentFuture'), SPREADS, JOURNAL]} />
      </div>
    </div>
  );
}

export default Quiz;
