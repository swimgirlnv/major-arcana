import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteEntry } from '../../journal';

function DeleteEntry({ id }: { id: string }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'idle' | 'confirming' | 'deleting' | 'failed'>('idle');

  const handleDelete = async () => {
    setStatus('deleting');
    try {
      await deleteEntry(id);
      navigate('/journal', { replace: true });
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  if (status === 'idle') {
    return (
      <div className="journal-delete">
        <button type="button" className="text-link" onClick={() => setStatus('confirming')}>Delete this reading</button>
      </div>
    );
  }

  return (
    <div className="journal-delete">
      <p role="status">
        {status === 'failed'
          ? "That didn't delete. Please try again."
          : 'Delete this reading and its notes for good?'}
      </p>
      <div className="journal-actions">
        <button type="button" className="groovy-button danger" onClick={handleDelete} disabled={status === 'deleting'}>
          {status === 'deleting' ? 'Deleting...' : 'Yes, delete it'}
        </button>
        <button type="button" className="groovy-button" autoFocus onClick={() => setStatus('idle')} disabled={status === 'deleting'}>Keep it</button>
      </div>
    </div>
  );
}

export default DeleteEntry;
