import { FormEvent, useEffect, useState } from 'react';
import { inviteLink, Invites as InviteList, manageInvite, MAX_INVITE_NAME_LENGTH, Member } from '../../access';
import { errorText } from '../../reading';
import PageHero from '../../SiteComponents/PageHero';
import InviteLink from './InviteLink';
import './Invites.css';

const day = (time: number) =>
  new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

const MESSAGE = 'Come join Major Arcana';

const HOW: Record<Member['via'], string> = {
  link: 'Joined',
  shared: 'Joined with your shared link',
  early: 'Here before invites, since',
};

// Where the owner of the site makes a link for each friend and sees who joined.
function Invites() {
  // undefined until it has loaded.
  const [list, setList] = useState<InviteList>();
  const [name, setName] = useState('');
  const [newCode, setNewCode] = useState<string>();
  const [busy, setBusy] = useState(true);
  const [problem, setProblem] = useState('');

  // Undefined when it didn't work.
  const run = async (request: Parameters<typeof manageInvite>[0]) => {
    setBusy(true);
    setProblem('');
    try {
      const { data } = await manageInvite(request);
      setList(data);
      return data;
    } catch (error) {
      console.error(error);
      setProblem(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    run({ action: 'get' });
  }, []);

  const handleNew = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    const made = await run({ action: 'new', name: name.trim() });
    if (!made) return;
    setName('');
    setNewCode(made.waiting[0]?.code);
  };

  const turnOff = async (code: string) => {
    await run({ action: 'off', code });
  };

  return (
    <div className="page">
      <PageHero className="fun" title="Invite your friends" cards={[0, 6, 19]}>
        <p>Make a link for each friend. It lets one person join, so you always know who came in.</p>
      </PageHero>
      <div className="page-body invites">
        {!list && busy && <p role="status">Finding your invites...</p>}
        {!list && !busy && (
          <button type="button" className="groovy-button" onClick={() => run({ action: 'get' })}>Try again</button>
        )}

        {list && (
          <form className="invite-panel invite-form" onSubmit={handleNew}>
            <label htmlFor="invite-name">Who's it for?</label>
            <div className="invite-new">
              <input
                id="invite-name"
                autoComplete="off"
                required
                maxLength={MAX_INVITE_NAME_LENGTH}
                aria-describedby="invite-name-note"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <button type="submit" className="groovy-button" disabled={busy}>Make their link</button>
            </div>
            <small id="invite-name-note">Only you see this name.</small>
          </form>
        )}
        <p role="alert">{problem}</p>

        {list && (list.waiting.length > 0 || list.shared) && (
          <section className="invite-panel">
            <h2>Waiting to join</h2>
            <ul>
              {list.waiting.map(({ code, name: friend, createdAt }) => (
                <InviteLink
                  key={code}
                  link={inviteLink(code)}
                  message={MESSAGE}
                  title={friend}
                  isNew={code === newCode}
                  warning={`${friend} won't be able to join with this link.`}
                  onOff={() => turnOff(code)}
                >
                  {code === newCode ? 'Ready to send!' : `Made ${day(createdAt)}`}
                </InviteLink>
              ))}
              {list.shared && (
                <InviteLink
                  link={inviteLink(list.shared.code)}
                  message={MESSAGE}
                  title="Your shared link"
                  warning="Nobody else will be able to join with this link, and you can't turn it back on. People who already joined keep their accounts."
                  onOff={() => turnOff(list.shared!.code)}
                >
                  Anyone who has this one can join, and you'll only see their email. {list.shared.joined} joined so far.
                </InviteLink>
              )}
            </ul>
          </section>
        )}

        {list && (
          <section className="invite-panel">
            <h2>Who's joined{list.people.length > 0 && ` (${list.people.length})`}</h2>
            {list.people.length === 0 ? (
              <p>Nobody yet. Friends show up here once they make an account.</p>
            ) : (
              <ul>
                {list.people.map(({ uid, name: friend, email, joinedAt, via }) => (
                  <li key={uid} className="invite-row">
                    <h3>{friend ?? email}</h3>
                    <p>{friend && <>{email}<br /></>}{HOW[via]} {day(joinedAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default Invites;
