import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { smallPicture } from '../../cards';
import { friendProblem, listNames, manageFriends } from '../../friends';
import { GROUP_KEYS, GROUP_SPREADS, GroupKey, startGroup } from '../../groups';
import { DEFAULT_READER, ReaderKey } from '../../readers';
import AskReader from '../../SiteComponents/AskReader';
import PageHero from '../../SiteComponents/PageHero';
import './Friends.css';

// Where a person chooses a spread to do with the friends they picked.
function NewGroup() {
  const { uids = '' } = useParams();
  const navigate = useNavigate();
  const [names, setNames] = useState<string[]>();
  const [spread, setSpread] = useState<GroupKey>('theCircle');
  const [question, setQuestion] = useState('');
  const [reader, setReader] = useState<ReaderKey>(DEFAULT_READER);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    let current = true;
    manageFriends({ action: 'get' })
      .then(({ friends }) => {
        if (current) setNames(friends.filter(({ uid }) => uids.split(',').includes(uid)).map(({ name }) => name));
      })
      .catch((error) => {
        console.error(error);
        if (current) setProblem(friendProblem(error));
      });
    return () => {
      current = false;
    };
  }, [uids]);

  const start = async () => {
    setBusy(true);
    setProblem('');
    try {
      const id = await startGroup({
        spread,
        friends: uids.split(','),
        reader,
        ...(question.trim() && { question: question.trim() }),
      });
      navigate(`/friends/spread/${id}`, { replace: true });
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <PageHero
        className="fun"
        title="A Spread Together"
        cards={[21, 7, 8]}
        before={<Link className="hero-back" to="/friends">Your friends</Link>}
      >
        <p>{names?.length ? `For ${listNames(['you', ...names])}. ` : ''}Everyone turns a card of their own, then there are a few for the group.</p>
      </PageHero>
      <div className="page-body group-new">
        <fieldset className="group-options" disabled={busy}>
          <legend className="section-title">Pick a spread</legend>
          {GROUP_KEYS.map((key) => (
            <label key={key}>
              <input type="radio" name="spread" checked={spread === key} onChange={() => setSpread(key)} />
              <img src={smallPicture(GROUP_SPREADS[key].card)} alt="" />
              <span>
                <b>{GROUP_SPREADS[key].title}</b>
                {GROUP_SPREADS[key].tile}
              </span>
            </label>
          ))}
        </fieldset>
        <AskReader question={question} onQuestion={setQuestion} reader={reader} onReader={setReader} disabled={busy} />
        <div className="friend-choices">
          <p>Everyone in the group can see the question, the cards and the reading.</p>
          <button type="button" className="groovy-button" disabled={busy} onClick={start}>
            {busy ? 'Setting the table...' : 'Set the table'}
          </button>
          <p role="alert">{problem}</p>
        </div>
      </div>
    </div>
  );
}

export default NewGroup;
