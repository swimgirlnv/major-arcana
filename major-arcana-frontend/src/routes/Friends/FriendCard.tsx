import { useState } from 'react';
import type { Friend } from '../../friends';

type Props = {
  friend: Friend;
  isPicked: boolean;
  // There's no room to pick another.
  isFull: boolean;
  onPick: () => void;
  onShare: (sharesStars: boolean) => Promise<void>;
  onRemove: () => Promise<void>;
};

function FriendCard({ friend, isPicked, isFull, onPick, onShare, onRemove }: Props) {
  const { name, iShare, theyShare } = friend;
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (work: Promise<void>) => {
    setBusy(true);
    await work;
    setBusy(false);
  };

  return (
    <li className={`friend-card ${isPicked ? 'picked' : ''}`}>
      <label className="friend-pick">
        <input type="checkbox" checked={isPicked} disabled={!isPicked && isFull} onChange={onPick} />
        <span>{name}</span>
      </label>
      <p>{theyShare ? 'Lets you see how your stars match' : "Hasn't shared their signs with you"}</p>
      <label className="stars-check">
        <input type="checkbox" checked={iShare} disabled={busy} onChange={(event) => run(onShare(event.target.checked))} />
        Share my signs with {name}
      </label>
      {confirming ? (
        <div className="friend-confirm" role="group" aria-label="Are you sure?">
          <p>You'll come off each other's lists. Spreads you did together stay.</p>
          <button type="button" className="text-link" disabled={busy} onClick={() => run(onRemove())}>Yes, remove</button>
          <button type="button" className="text-link" autoFocus disabled={busy} onClick={() => setConfirming(false)}>Keep</button>
        </div>
      ) : (
        <button type="button" className="text-link" aria-label={`Remove ${name}`} onClick={() => setConfirming(true)}>Remove</button>
      )}
    </li>
  );
}

export default FriendCard;
