import { useEffect, useMemo, useState } from 'react';
import { birthChart } from '../../astrology';
import { deleteProfile, getProfile, Profile } from '../../profile';
import ConfirmDelete from '../../SiteComponents/ConfirmDelete';
import { JOURNAL, spreadStop } from '../../onward';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import { BigThree, ChartIntro, ElementMix, Placements } from './ChartGuide';
import ChartWheel from './ChartWheel';
import Horoscope from './Horoscope';
import ProfileForm from './ProfileForm';
import '../Journal/Journal.css';
import './Astrology.css';

function Stars({ profile }: { profile: Profile }) {
  const chart = useMemo(() => birthChart(profile), [profile]);
  const isComplete = chart.rising !== undefined;

  return (
    <>
      <Horoscope chart={chart} focus={profile.focus} />
      <ChartIntro />
      <h2 className="section-title">Your signs and their tarot cards</h2>
      <BigThree chart={chart} />
      <div className="chart-columns">
        <figure className="chart-figure">
          <ChartWheel chart={chart} />
          <figcaption>
            The outer ring is the twelve signs. Each small circle is a planet, with a line to the spot where it
            was when you were born.
            {isComplete && ' The cream bar is your rising sign, on the eastern horizon. The signs always run in the same order from there.'}
          </figcaption>
        </figure>
        <section>
          <h2 className="section-title">Your birth chart</h2>
          <p className="chart-hint">Tap a line to see what it means for you.</p>
          <Placements chart={chart} />
          {!isComplete && (
            <p className="chart-note">
              Add your birth time and place to get your rising sign and put your Moon on the wheel.
            </p>
          )}
        </section>
      </div>
      <ElementMix chart={chart} />
    </>
  );
}

function Astrology() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'editing' | 'failed'>('loading');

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

  const handleSaved = (saved: Profile) => {
    setProfile(saved);
    setStatus('ready');
    window.scrollTo(0, 0);
  };

  const showForm = status === 'editing' || (status === 'ready' && !profile);

  return (
    <div className="page">
      <PageHero className="stars" title={profile?.name ? `${profile.name}'s Stars` : 'Your Stars'} cards={[19, 18, 17]}>
        <p>Your birth chart, the tarot cards that go with it, and a horoscope written just for you.</p>
      </PageHero>
      <div className="page-body">
        <div className="journal-message" aria-live="polite">
          {status === 'loading' && <p>Looking up at the sky...</p>}
          {status === 'failed' && (
            <>
              <p>Your stars didn't load. Please try again.</p>
              <button type="button" className="groovy-button" onClick={load}>Try again</button>
            </>
          )}
        </div>
        {showForm && (
          <ProfileForm
            profile={profile}
            onSaved={handleSaved}
            onCancel={profile ? () => setStatus('ready') : undefined}
          />
        )}
        {status === 'ready' && profile && (
          <>
            <Stars profile={profile} />
            <div className="stars-manage">
              <button type="button" className="groovy-button" onClick={() => { setStatus('editing'); window.scrollTo(0, 0); }}>
                Edit my details
              </button>
              <ConfirmDelete
                label="Delete my birth details"
                question="Delete your birth details and horoscopes for good? Horoscopes you saved to your journal will stay."
                onDelete={async () => {
                  await deleteProfile();
                  setProfile(null);
                }}
              />
            </div>
            <Onward title="Take it to the cards" stops={[spreadStop('cosmicMatch'), spreadStop('sunMoonRising'), JOURNAL]} />
          </>
        )}
      </div>
    </div>
  );
}

export default Astrology;
