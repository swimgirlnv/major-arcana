import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { birthChart } from '../../astrology';
import { compareSigns, findLinks, matchFor, signsOf } from '../../match';
import { getProfile, Profile } from '../../profile';
import Spread from '../../SiteComponents/Spread';
import type { SpreadInfo } from '../../spreads';
import ProfileForm from '../Astrology/ProfileForm';
import PairChart from './PairChart';
import PersonForm, { Person } from './PersonForm';
import '../Journal/Journal.css';
import '../Astrology/Astrology.css';
import './CosmicMatch.css';

// Works out everything about a pair that the page shows and the reading uses.
function matchUp(profile: Profile, person: Person) {
  const yours = birthChart(profile);
  const theirs = birthChart(person);
  const links = findLinks(yours, theirs);
  return {
    yours,
    theirs,
    links,
    comparison: compareSigns(signsOf(yours), signsOf(theirs)),
    match: matchFor(person.bond, signsOf(theirs), links, profile.useInReadings),
  };
}

function CosmicMatch({ spread, category }: { spread: SpreadInfo; category: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  // Kept only here, so their birth details are gone when the page closes.
  const [person, setPerson] = useState<Person>();
  const [isMatched, setIsMatched] = useState(false);
  // Changes with each new pair, to clear the last one's cards.
  const [round, setRound] = useState(0);

  const pair = useMemo(
    () => (profile && person && isMatched ? matchUp(profile, person) : undefined),
    [profile, person, isMatched],
  );

  const load = async () => {
    setStatus('loading');
    try {
      setProfile(await getProfile());
      setStatus('ready');
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!isMatched) return;
    document.querySelector('.match-pair')?.scrollIntoView({ block: 'start' });
    document.getElementById('match-vibe')?.focus({ preventScroll: true });
  }, [isMatched]);

  const change = (next: Person | undefined) => {
    setPerson(next);
    setIsMatched(false);
    setRound(round + 1);
    window.scrollTo(0, 0);
  };

  return (
    <Spread
      key={round}
      spread={spread}
      category={category}
      isReady={Boolean(pair)}
      match={pair?.match}
      savedTitle={person && `${spread.title} with ${person.name}`}
    >
      <div className="page-body match-body">
        <div className="journal-message" aria-live="polite">
          {status === 'loading' && <p>Looking up at the sky...</p>}
          {status === 'failed' && (
            <>
              <p>Your stars didn't load. Please try again.</p>
              <button type="button" className="groovy-button" onClick={load}>Try again</button>
            </>
          )}
        </div>
        {status === 'ready' && !profile && (
          <>
            <p className="match-note">First, your own stars. We'll keep these in My Stars, so you only do this once.</p>
            <ProfileForm profile={null} onSaved={(saved) => { setProfile(saved); window.scrollTo(0, 0); }} />
          </>
        )}
        {profile && !isMatched && (
          <p className="match-note">
            Is it someone on Major Arcana? <Link className="text-link" to="/friends">Match with a friend</Link>, no birthday needed.
          </p>
        )}
        {profile && !isMatched && (
          <PersonForm
            person={person}
            yourBirthDate={profile.birthDate}
            onMatch={(next) => { setPerson(next); setIsMatched(true); }}
          />
        )}
        {pair && person && (
          <>
            <PairChart name={person.name} {...pair} />
            <div className="match-change">
              <button type="button" className="text-link" onClick={() => change(person)}>Change {person.name}'s details</button>
              <button type="button" className="text-link" onClick={() => change(undefined)}>Match with someone else</button>
            </div>
            <h2 className="section-title match-cards-title">Now, pull cards for the two of you</h2>
            {!profile?.useInReadings && (
              <p className="match-note">
                You keep your signs out of your readings, so this one will go by the cards alone. You can change that in My Stars.
              </p>
            )}
          </>
        )}
      </div>
    </Spread>
  );
}

export default CosmicMatch;
