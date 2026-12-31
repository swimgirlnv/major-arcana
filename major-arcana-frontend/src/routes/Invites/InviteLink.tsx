import { ReactNode, useState } from 'react';
import { inviteLink } from '../../access';

type Props = {
  code: string;
  title: string;
  // What to know about the link.
  children: ReactNode;
  // Asked before turning it off.
  warning: string;
  // Just made, so its buttons should be next.
  isNew?: boolean;
  onOff: () => Promise<void>;
};

// A link that still works, with ways to send it or turn it off.
function InviteLink({ code, title, children, warning, isNew, onOff }: Props) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  // Shown for copying by hand, where the browser won't do it.
  const [manual, setManual] = useState(false);
  const link = inviteLink(code);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setNote('Copied!');
    } catch (error) {
      console.error(error);
      setManual(true);
    }
  };

  // Closing the share menu is an error too, and needs no message.
  const share = () => navigator.share({ title: 'Come join Major Arcana', url: link }).catch(console.error);

  const turnOff = async () => {
    setBusy(true);
    await onOff();
    setBusy(false);
  };

  return (
    <li className={`invite-row ${isNew ? 'new' : ''}`}>
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
      {confirming ? (
        <div className="invite-confirm" role="group" aria-label="Are you sure?">
          <p>{warning}</p>
          <div className="invite-actions">
            <button type="button" className="groovy-button" disabled={busy} onClick={turnOff}>Yes, turn it off</button>
            <button type="button" className="text-link" autoFocus disabled={busy} onClick={() => setConfirming(false)}>Keep it</button>
          </div>
        </div>
      ) : (
        <div className="invite-actions">
          <button type="button" className="groovy-button" autoFocus={isNew} aria-label={`Copy link: ${title}`} onClick={copy}>Copy link</button>
          {'share' in navigator && (
            <button type="button" className="text-link" aria-label={`Share link: ${title}`} onClick={share}>Share</button>
          )}
          <button type="button" className="text-link" aria-label={`Turn off link: ${title}`} onClick={() => setConfirming(true)}>Turn off</button>
          <span role="status">{note}</span>
        </div>
      )}
      {manual && (
        <label>
          Copy this link to share it
          <input readOnly value={link} onFocus={(event) => event.target.select()} />
        </label>
      )}
    </li>
  );
}

export default InviteLink;
