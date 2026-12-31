import { useEffect, useState } from 'react';
import { Allowance, refreshAllowance, resetTime, useAllowance } from '../../allowance';
import { CARD_BACK } from '../../cards';
import { JOURNAL, SPREADS, STARS } from '../../onward';
import { getName } from '../../profile';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import Account from './Account';
import '../Join/Doorway.css';
import '../Journal/Journal.css';
import './Profile.css';

// A card for each reading of the day, faded once it's used.
function Readings({ allowance }: { allowance: Allowance }) {
  const { left, limit } = allowance;

  return (
    <>
      <p className="profile-count"><b>{left}</b> of {limit} left today</p>
      <div className="profile-deck" aria-hidden="true">
        {Array.from({ length: limit }, (_, i) => (
          <img key={i} src={CARD_BACK} alt="" className={i < left ? undefined : 'used'} />
        ))}
      </div>
      <p>
        {left > 0 ? 'Your deck fills back up' : "That's all for now. Your deck fills back up"} {resetTime(allowance)}.
      </p>
    </>
  );
}

function ProfilePage({ onLogout, isOwner }: { onLogout: () => void; isOwner: boolean }) {
  const allowance = useAllowance();
  const [checking, setChecking] = useState(!allowance);
  const [name, setName] = useState('');

  const check = async () => {
    setChecking(true);
    await refreshAllowance();
    setChecking(false);
  };

  useEffect(() => {
    void check();
    // The page works without a name.
    getName().then(setName).catch(console.error);
  }, []);

  return (
    <div className="page">
      <PageHero className="daily" title={name ? `Hi, ${name}` : 'Your Profile'} cards={[14, 21, 3]}>
        <p>Your readings for today, and everything that's yours.</p>
      </PageHero>
      <div className="page-body profile">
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

        <Account name={name} onName={setName} isOwner={isOwner} onLogout={onLogout} />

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
        <Onward stops={[SPREADS, JOURNAL, STARS]} />
      </div>
    </div>
  );
}

export default ProfilePage;
