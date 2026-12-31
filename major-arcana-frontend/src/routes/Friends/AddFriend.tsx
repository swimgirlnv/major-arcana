import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { acceptFriend, checkFriendLink, friendProblem, LinkState } from '../../friends';
import { getName, saveName } from '../../profile';
import PageHero from '../../SiteComponents/PageHero';
import NameField from './NameField';
import '../Invites/Invites.css';
import '../Astrology/Astrology.css';
import './Friends.css';

const TITLES: Record<LinkState['state'], string> = {
  new: 'You have a friend request',
  yours: 'This is your own link',
  friends: "You're already friends",
  gone: "This link doesn't work",
};

// Where a friend link leads.
function AddFriend() {
  const code = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const [link, setLink] = useState<LinkState>();
  // Undefined until we know whether they have one.
  const [savedName, setSavedName] = useState<string>();
  const [name, setName] = useState('');
  const [sharesStars, setSharesStars] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    let current = true;
    setLink(undefined);
    setProblem('');
    Promise.all([checkFriendLink({ code }), getName()])
      .then(([{ data }, found]) => {
        if (!current) return;
        setLink(data);
        setSavedName(found);
      })
      .catch((error) => {
        console.error(error);
        if (current) setProblem(friendProblem(error));
      });
    return () => {
      current = false;
    };
  }, [code]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      if (!savedName) await saveName(name.trim());
      await acceptFriend(code, sharesStars);
      navigate('/friends', { replace: true, state: { added: link?.name } });
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <PageHero className="love" title={link ? TITLES[link.state] : 'A friend is waiting'} cards={[6, 19, 3]} />
      <div className="page-body invites">
        {!link && !problem && <p role="status">Finding out who sent this...</p>}
        {link?.state === 'new' && (
          <form className="invite-panel" onSubmit={handleSubmit}>
            <h2>{link.name} wants to be friends</h2>
            <p>
              You'll see each other's names, and either of you can start a spread together. Everyone in a
              group spread sees the names of the others in it.
            </p>
            {!savedName && <NameField name={name} onChange={setName} />}
            <div>
              <label className="stars-check">
                <input type="checkbox" checked={sharesStars} onChange={(event) => setSharesStars(event.target.checked)} />
                Let {link.name} see how our stars match
              </label>
              <p className="friend-fine-print">
                They'd see the names of your signs, never your birth date, time or place. You can change this any time.
              </p>
            </div>
            <div className="invite-actions">
              <button className="groovy-button" disabled={busy}>{busy ? 'Adding...' : 'Be friends'}</button>
              <Link className="text-link" to="/friends">Not now</Link>
            </div>
          </form>
        )}
        {link && link.state !== 'new' && (
          <div className="invite-panel">
            {link.state === 'yours' && <p>Send it to the friend it's for. When they open it, they can say yes.</p>}
            {link.state === 'friends' && <p>{link.name} is on your list, so there's nothing left to do here.</p>}
            {link.state === 'gone' && <p>Each link adds one friend and lasts 30 days. Ask your friend for a new one.</p>}
            <div><Link className="groovy-button" to="/friends">See your friends</Link></div>
          </div>
        )}
        <p role="alert">{problem}</p>
      </div>
    </div>
  );
}

export default AddFriend;
