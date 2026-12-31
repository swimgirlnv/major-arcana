import { useEffect, useRef, useState } from 'react';
import { Invite, inviteLink, manageInvite } from '../../access';
import { errorText } from '../../reading';
import PageHero from '../../SiteComponents/PageHero';
import './Invites.css';

const joinedText = ({ joined }: Invite) =>
  joined === 0 ? 'Nobody has joined with it yet.' : `${joined} ${joined === 1 ? 'person has' : 'people have'} joined with it.`;

// Where the owner of the site gets the invite link, swaps it or turns it off.
function Invites() {
  const linkField = useRef<HTMLInputElement>(null);
  // undefined until it has loaded, and null when invites are off.
  const [invite, setInvite] = useState<Invite | null>();
  const [confirming, setConfirming] = useState<'new' | 'off'>();
  const [busy, setBusy] = useState(true);
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState('');

  const run = async (action: 'get' | 'new' | 'off') => {
    setBusy(true);
    setNote('');
    setProblem('');
    try {
      const { data } = await manageInvite({ action });
      setInvite(data.invite);
      setConfirming(undefined);
    } catch (error) {
      console.error(error);
      setProblem(errorText(error));
    }
    setBusy(false);
  };

  useEffect(() => {
    run('get');
  }, []);

  const link = invite ? inviteLink(invite.code) : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setNote('Link copied! Send it to a friend.');
    } catch (error) {
      console.error(error);
      linkField.current?.select();
      setNote('Press copy on your keyboard or phone to copy the link.');
    }
  };

  // Closing the share menu is an error too, and needs no message.
  const share = () => navigator.share({ title: 'Come join Major Arcana', url: link }).catch(console.error);

  return (
    <div className="page">
      <PageHero className="fun" title="Invite your friends" cards={[0, 6, 19]}>
        <p>Major Arcana is invite-only. Anyone who opens your link can make an account and start right away.</p>
      </PageHero>
      <div className="page-body invites">
        {invite === undefined && busy && <p role="status">Finding your link...</p>}
        {invite === undefined && !busy && (
          <button type="button" className="groovy-button" onClick={() => run('get')}>Try again</button>
        )}

        {invite === null && (
          <section className="invite-panel">
            <h2>Invites are off</h2>
            <p>Nobody new can join right now. Everyone who already has an account can still use the site.</p>
            <div className="invite-actions">
              <button type="button" className="groovy-button" disabled={busy} onClick={() => run('new')}>Make an invite link</button>
            </div>
          </section>
        )}

        {invite && (
          <section className="invite-panel">
            <h2>Your invite link</h2>
            <input ref={linkField} readOnly aria-label="Invite link" value={link} onFocus={(event) => event.target.select()} />
            <div className="invite-actions">
              <button type="button" className="groovy-button" onClick={copy}>Copy link</button>
              {'share' in navigator && <button type="button" className="text-link" onClick={share}>Share it another way</button>}
              <span role="status">{note}</span>
            </div>
            <p>{joinedText(invite)} It works for any number of friends until you replace it or turn it off.</p>
            {confirming ? (
              <div className="invite-confirm" role="group" aria-label="Are you sure?">
                <p>
                  <b>The link you have now will stop working.</b> People who already joined keep their accounts.
                </p>
                <div className="invite-actions">
                  <button type="button" className="groovy-button" disabled={busy} onClick={() => run(confirming)}>
                    {confirming === 'new' ? 'Yes, make a new link' : 'Yes, turn it off'}
                  </button>
                  <button type="button" className="text-link" autoFocus disabled={busy} onClick={() => setConfirming(undefined)}>
                    Keep this link
                  </button>
                </div>
              </div>
            ) : (
              <div className="invite-actions">
                <button type="button" className="text-link" onClick={() => setConfirming('new')}>Replace this link</button>
                <button type="button" className="text-link" onClick={() => setConfirming('off')}>Turn invites off</button>
              </div>
            )}
          </section>
        )}
        <p role="alert">{problem}</p>
      </div>
    </div>
  );
}

export default Invites;
