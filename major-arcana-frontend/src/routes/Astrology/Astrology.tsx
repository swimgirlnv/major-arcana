import { useEffect, useMemo, useState } from 'react';
import { birthChart, Chart, PLANETS, signIndex, SIGNS } from '../../astrology';
import { CARDS } from '../../cards';
import { deleteProfile, getProfile, Profile } from '../../profile';
import ConfirmDelete from '../../SiteComponents/ConfirmDelete';
import { JOURNAL, spreadStop } from '../../onward';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';
import ChartWheel from './ChartWheel';
import Horoscope from './Horoscope';
import ProfileForm from './ProfileForm';
import '../Journal/Journal.css';
import './Astrology.css';

const signNames = (signs: number[]) => signs.map((sign) => SIGNS[sign].name).join(' or ');

function BigThree({ chart }: { chart: Chart }) {
  const signsOf = (planet: string) => chart.placements.find((placement) => placement.planet === planet)!.signs;
  const parts = [
    { title: 'Sun', text: 'Who you are at heart', signs: signsOf('Sun') },
    { title: 'Moon', text: 'Your feelings and instincts', signs: signsOf('Moon') },
    ...(chart.rising === undefined
      ? []
      : [{ title: 'Rising', text: 'How you come across', signs: [signIndex(chart.rising)] }]),
  ];

  return (
    <ul className="journal-cards">
      {parts.map(({ title, text, signs }) => {
        const card = CARDS[SIGNS[signs[0]].card];
        return (
          <li key={title}>
            <h2>{title}: {signNames(signs)}</h2>
            {signs.length === 1 && <img src={card.image} alt="" />}
            {signs.length === 1 && <h3>{card.name}</h3>}
            <p>{signs.length === 1 ? text : 'Add your birth time and place to find out which.'}</p>
          </li>
        );
      })}
    </ul>
  );
}

function Stars({ profile }: { profile: Profile }) {
  const chart = useMemo(() => birthChart(profile), [profile]);
  const isComplete = chart.rising !== undefined;

  return (
    <>
      <Horoscope chart={chart} focus={profile.focus} />
      <h2 className="section-title">Your signs and their tarot cards</h2>
      <BigThree chart={chart} />
      <div className="chart-columns">
        <ChartWheel chart={chart} />
        <section>
          <h2 className="section-title">Your birth chart</h2>
          <ul className="journal-panel placements">
            {chart.placements.map(({ planet, signs }) => {
              const { glyph, meaning } = PLANETS.find(({ name }) => name === planet)!;
              return (
                <li key={planet}>
                  <span><span aria-hidden="true">{glyph}{'\uFE0E'} </span><b>{planet} in {signNames(signs)}</b></span>
                  <span>{meaning}</span>
                </li>
              );
            })}
          </ul>
          {!isComplete && (
            <p className="chart-note">
              Add your birth time and place to get your rising sign and put your Moon on the wheel.
            </p>
          )}
        </section>
      </div>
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
                question="Delete your birth details and horoscopes for good?"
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
