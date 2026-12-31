import { useState } from 'react';
import { Link } from 'react-router-dom';
import { NewEntry, newEntryId, saveEntry } from '../journal';

function SaveReading({ entry }: { entry: NewEntry }) {
  // Trying again after a failed save reuses the id, so it can't save twice.
  const [id] = useState(newEntryId);
  const [status, setStatus] = useState<'ready' | 'saving' | 'saved' | 'failed'>('ready');

  const handleSave = async () => {
    setStatus('saving');
    try {
      await saveEntry(id, entry);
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
      {status === 'failed' && <p>That didn't save. Please try again.</p>}
    </div>
  );
}

export default SaveReading;
