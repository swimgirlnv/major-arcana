import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import { birthChart } from '../../astrology';
import { FriendStars, friendProblem, getFriendStars } from '../../friends';
import { Bond, BONDS, compareSigns, isRomantic, matchFor, signsOf } from '../../match';
import { getProfile, Profile } from '../../profile';
import PageHero from '../../SiteComponents/PageHero';
import Spread from '../../SiteComponents/Spread';
import { findSpread } from '../../spreads';
import ProfileForm from '../Astrology/ProfileForm';
import PairSigns, { SunCard } from '../Match/PairSigns';
import '../Journal/Journal.css';
import '../Astrology/Astrology.css';
import '../Match/CosmicMatch.css';
import './Friends.css';

const COSMIC_MATCH = findSpread('cosmicMatch')!;

type Signs = ReturnType<typeof signsOf>;
const sunOf = ({ Sun }: Signs) => (Sun ? [Sun] : []);

function NotShared({ friend }: { friend: FriendStars }) {
  return (
    <p>
      {friend.state === 'private'
        ? `${friend.name} hasn't shared their signs with you. They can turn that on from their Friends page.`
        : `${friend.name} is happy to share, but hasn't filled in My Stars yet.`}
    </p>
  );
}

// One friend, with the whole comparison and cards for the pair.
function OneFriend({ friend, yours, useInReadings }: { friend: FriendStars; yours: Signs; useInReadings: boolean }) {
  const [bond, setBond] = useState<Bond>('friends');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const signs = useMemo<Signs>(() => ({ ...friend.signs, ...(friend.rising && { Rising: friend.rising }) }), [friend]);
  const comparison = compareSigns(yours, signs);
  const useStars = useInReadings && friend.inReadings === true;

  const chooseBond = async (next: Bond) => {
    setProblem('');
    if (isRomantic(next) && !isRomantic(bond)) {
      setBusy(true);
      try {
        // The backend knows whether both are adults, without saying when they were born.
        await getFriendStars([friend.uid], true);
      } catch (error) {
        console.error(error);
        setProblem(friendProblem(error));
        setBusy(false);
        return;
      }
    }
    // Choosing one starts the cards over, which loses the keyboard's place.
    flushSync(() => {
      setBusy(false);
      setBond(next);
    });
    document.querySelector<HTMLElement>('.friend-bonds :checked')?.focus({ preventScroll: true });
  };

  return (
    <Spread
      // A new bond clears the last one's cards.
      key={bond}
      spread={COSMIC_MATCH}
      category="cosmic"
      match={matchFor(bond, signs, [], useStars)}
      savedTitle={`${COSMIC_MATCH.title} with ${friend.name}`}
    >
      <div className="page-body match-body">
        <p className="match-note"><Link className="text-link" to="/friends">Back to your friends</Link></p>
        <PairSigns name={friend.name} yourSun={sunOf(yours)} theirSun={sunOf(signs)} comparison={comparison} />
        {comparison.areas.length < 5 && (
          <p className="match-note">
            Some planets were changing signs on one of your birthdays, so they're left out. Birth times and places in My Stars fill in the rest.
          </p>
        )}
        <h2 className="section-title match-cards-title friends-section">Now, pull cards for the two of you</h2>
        <fieldset className="match-bonds friend-bonds" disabled={busy}>
          <legend>The two of you are</legend>
          {(Object.keys(BONDS) as Bond[]).map((key) => (
            <label key={key}>
              <input type="radio" name="bond" checked={bond === key} onChange={() => chooseBond(key)} />
              <span>{BONDS[key]}</span>
            </label>
          ))}
        </fieldset>
        <p role="alert" className="match-alert match-note">{problem}</p>
        {!useStars && (
          <p className="match-note">One of you keeps your signs out of readings, so this one will go by the cards alone.</p>
        )}
      </div>
    </Spread>
  );
}

// A few friends at once, each next to the person.
function SeveralFriends({ friends, yours }: { friends: FriendStars[]; yours: Signs }) {
  return (
    <>
      <ul className="friend-matches">
        {friends.map((friend) => {
          const signs = friend.signs ?? {};
          const { vibe } = compareSigns(yours, signs);
          return (
            <li key={friend.uid}>
              {friend.state === 'ready' && <SunCard name={friend.name} signs={sunOf(signs)} />}
              <div>
                {friend.state === 'ready' ? (
                  <>
                    <p>You and {friend.name} are</p>
                    <h2>{vibe.title}</h2>
                    <p>{vibe.text}</p>
                    <Link className="text-link" to={`/friends/match/${friend.uid}`}>See more about you two</Link>
                  </>
                ) : <NotShared friend={friend} />}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="friend-choices">
        <p>Want cards for the whole group?</p>
        <Link className="groovy-button" to={`/friends/new/${friends.map(({ uid }) => uid).join(',')}`}>Do a spread together</Link>
      </div>
    </>
  );
}

function FriendMatch() {
  const { uids = '' } = useParams();
  const [profile, setProfile] = useState<Profile | null>();
  const [friends, setFriends] = useState<FriendStars[]>();
  const [problem, setProblem] = useState('');
  const yours = useMemo(() => profile && signsOf(birthChart(profile)), [profile]);

  useEffect(() => {
    let current = true;
    setFriends(undefined);
    setProblem('');
    Promise.all([getProfile(), getFriendStars(uids.split(','))])
      .then(([own, found]) => {
        if (!current) return;
        setProfile(own);
        setFriends(found);
      })
      .catch((error) => {
        console.error(error);
        if (current) setProblem(friendProblem(error));
      });
    return () => {
      current = false;
    };
  }, [uids]);

  if (friends?.length === 1 && friends[0].state === 'ready' && profile && yours) {
    return <OneFriend key={uids} friend={friends[0]} yours={yours} useInReadings={profile.useInReadings} />;
  }

  return (
    <div className="page">
      <PageHero
        className="cosmic"
        title="How You Match"
        cards={[14, 6, 19]}
        before={<Link className="hero-back" to="/friends">Your friends</Link>}
      >
        <p>Your signs next to theirs, and what they say about you.</p>
      </PageHero>
      <div className="page-body match-body friends-end">
        <div className="journal-message friends-message" aria-live="polite">
          {!friends && !problem && <p>Looking up at the sky...</p>}
          {problem && <p>{problem}</p>}
        </div>
        {friends && !profile && (
          <>
            <p className="match-note">First, your own stars. We'll keep these in My Stars, so you only do this once.</p>
            <ProfileForm profile={null} onSaved={(saved) => { setProfile(saved); window.scrollTo(0, 0); }} />
          </>
        )}
        {friends && yours && (friends.length === 1
          ? <div className="journal-message"><NotShared friend={friends[0]} /></div>
          : <SeveralFriends friends={friends} yours={yours} />)}
      </div>
    </div>
  );
}

export default FriendMatch;
