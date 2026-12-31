import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Allowance, dayText, refreshAllowance, useAllowance } from '../../allowance';
import { CARD_BACK, CARDS } from '../../cards';
import { LOOKS } from '../../levels';
import { JOURNAL, SPREADS, STARS } from '../../onward';
import { getName } from '../../profile';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import Account from './Account';
import Levels from './Levels';
import '../Join/Doorway.css';
import '../Journal/Journal.css';
import './Profile.css';

// How many cards the deck below shows.
const DECK = 22;

// A deck that shrinks as the month's readings are used.
function Readings({ allowance }: { allowance: Allowance }) {
  const { left, limit, resetsAt, resting } = allowance;
  const shown = Math.ceil((left / limit) * DECK);

  return (
    <>
      <p className="profile-count"><b>{left}</b> of {limit} left this month</p>
      <div className="profile-deck" aria-hidden="true">
        {Array.from({ length: DECK }, (_, i) => (
          <img key={i} src={CARD_BACK} alt="" className={i < shown ? undefined : 'used'} />
        ))}
      </div>
      {resting && left > 0 && (
        <p>Today's free readings, which everyone shares, are all used up. There are more tomorrow.</p>
      )}
      <p>{left === 0 && "That's all for this month. "}Your deck fills back up on {dayText(resetsAt)}.</p>
    </>
  );
}

const pause = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Says thank you to someone coming back from paying. Stripe tells the backend
// about it separately, so the new level can take a few seconds.
function Thanks() {
  const level = useAllowance()?.level;
  const [isLate, setIsLate] = useState(false);

  useEffect(() => {
    let current = true;
    (async () => {
      for (let i = 0; i < 10 && current; i++) {
        if ((await refreshAllowance())?.level) return;
        await pause(2000);
      }
      if (current) setIsLate(true);
    })();
    return () => {
      current = false;
    };
  }, []);

  return (
    <p className="profile-panel thanks" role="status">
      {level && `Thank you! ${CARDS[LOOKS[level].card].name} is yours, and your deck just got bigger.`}
      {!level && !isLate && 'Thank you! Getting your new deck ready...'}
      {!level && isLate && "Thank you! Your new deck is taking longer than usual. Refresh this page in a few minutes, and don't pay again."}
    </p>
  );
}

function ProfilePage({ onLogout, isOwner }: { onLogout: () => void; isOwner: boolean }) {
  const allowance = useAllowance();
  const [checking, setChecking] = useState(!allowance);
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Stripe sends people here after they pay.
  const [hasPaid] = useState(params.has('paid'));

  const check = async () => {
    setChecking(true);
    await refreshAllowance();
    setChecking(false);
  };

  useEffect(() => {
    if (hasPaid) navigate('/profile', { replace: true });
    void check();
    // The page works without a name.
    getName().then(setName).catch(console.error);
  }, [hasPaid, navigate]);

  return (
    <div className="page">
      <PageHero className="daily" title={name ? `Hi, ${name}` : 'Your Profile'} cards={[14, 21, 3]}>
        <p>Your readings for the month, and everything that's yours.</p>
      </PageHero>
      <div className="page-body profile">
        {hasPaid && <Thanks />}
        <div className="profile-top">
          <section className="profile-panel" aria-live="polite">
            <h2>Readings</h2>
            {allowance && <Readings allowance={allowance} />}
            {!allowance && checking && <p>Counting your cards...</p>}
            {!allowance && !checking && (
              <>
                <p>We couldn't count your readings just now. You can still ask for one.</p>
                <button type="button" className="groovy-button" onClick={check}>Try again</button>
              </>
            )}
          </section>

          <section className="profile-panel">
            <h2>What uses one up</h2>
            <ul>
              <li>A reading of any spread</li>
              <li>A follow-up question to your reader</li>
              <li>Finding the cards in a photo</li>
              <li>Your horoscope, once a day</li>
            </ul>
            <p>Your card of the day, the daily quiz and everything in your journal are always free.</p>
          </section>
        </div>

        {allowance && <Levels allowance={allowance} />}

        <Account name={name} onName={setName} isOwner={isOwner} onLogout={onLogout} />
        <Onward stops={[SPREADS, JOURNAL, STARS]} />
      </div>
    </div>
  );
}

export default ProfilePage;
