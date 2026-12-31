import { useState } from 'react';
import { Link } from 'react-router-dom';
import { friendProblem } from '../../friends';
import { Layout, nameSpots } from '../../mySpreads';
import { accountName } from '../../profile';
import { PublishedSpread, publishedPath, publishSpread } from '../../published';

type Props = {
  layout: Layout;
  // The published copy of this same spread.
  published?: PublishedSpread;
  onPublished: (spread: PublishedSpread) => void;
}

// Publishes a spread for every member to use, after saying what they'll see.
function PublishSpread({ layout, published, onPublished }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [showsName, setShowsName] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const myName = accountName();

  if (published) {
    return (
      <p className="publish-done" role="status">
        Published for every member. <Link className="text-link" to={publishedPath(published.id)}>See its page</Link>
      </p>
    );
  }

  if (!isOpen) {
    return (
      <button type="button" className="text-link" disabled={!layout.name} onClick={() => setIsOpen(true)}>
        Publish it for everyone
      </button>
    );
  }

  const publish = async () => {
    setBusy(true);
    setProblem('');
    try {
      const filled = { name: layout.name, positions: nameSpots(layout.positions) };
      const id = await publishSpread(filled, showsName);
      setIsOpen(false);
      onPublished({ ...filled, id, by: showsName ? myName : '', mine: true, canRemove: true });
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
    }
    setBusy(false);
  };

  return (
    <div className="publish-ask" role="group" aria-label="Publish this spread">
      <p>
        Every member will be able to find "{layout.name}", read what each card stands for and use it for their own readings.
        Your question and cards stay private. You can take it down any time.
      </p>
      {myName && (
        <label>
          <input type="checkbox" checked={showsName} onChange={(event) => setShowsName(event.target.checked)} />
          Show that it was made by {myName}
        </label>
      )}
      <div className="keep-actions">
        <button type="button" className="groovy-button" autoFocus disabled={busy} onClick={publish}>
          {busy ? 'Publishing...' : 'Publish it'}
        </button>
        <button type="button" className="text-link" disabled={busy} onClick={() => setIsOpen(false)}>Not now</button>
      </div>
      <p role="alert">{problem}</p>
    </div>
  );
}

export default PublishSpread;
