import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewEntry, newEntryId, saveChat, saveEntry } from '../journal';

type Props = {
  entry: NewEntry;
  // For an entry that can be in the journal only once.
  id?: string;
  alreadySaved?: boolean;
};

function SaveReading({ entry, id: ownId, alreadySaved = false }: Props) {
  // Trying again after a failed save reuses the id, so it can't save twice.
  const [id] = useState(() => ownId ?? newEntryId());
  const [status, setStatus] = useState<'ready' | 'saving' | 'saved' | 'failed'>(alreadySaved ? 'saved' : 'ready');

  const [chatFailed, setChatFailed] = useState(false);
  // How much of the conversation is in the journal.
  const savedTurns = useRef(0);
  const { chat = [] } = entry;

  // Keeps a saved reading up to date with what is said afterwards.
  useEffect(() => {
    if (status !== 'saved' || chat.length <= savedTurns.current) return;
    savedTurns.current = chat.length;
    saveChat(id, chat).then(
      () => setChatFailed(false),
      (error) => {
        console.error(error);
        setChatFailed(true);
      },
    );
  }, [status, chat, id]);

  const handleSave = async () => {
    setStatus('saving');
    try {
      await saveEntry(id, entry);
      savedTurns.current = chat.length;
      setStatus('saved');
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  return (
    <div className="save-reading" aria-live="polite">
      {status === 'saved' ? (
        <p>
          Saved to your journal. <Link className="text-link" to={`/journal/${id}`}>Add your notes</Link>
        </p>
      ) : (
        <button type="button" className="groovy-button" onClick={handleSave} disabled={status === 'saving'}>
          {status === 'saving' ? 'Saving...' : 'Save to journal'}
        </button>
      )}
      {chatFailed && (
        <p>
          Your latest question didn't save.{' '}
          <button
            type="button"
            className="text-link"
            onClick={() => saveChat(id, chat).then(() => setChatFailed(false), console.error)}
          >
            Try again
          </button>
        </p>
      )}
      {status === 'failed' && <p>That didn't save. Please try again.</p>}
    </div>
  );
}

export default SaveReading;
