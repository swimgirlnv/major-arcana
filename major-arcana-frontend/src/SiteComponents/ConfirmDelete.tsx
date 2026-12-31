import { useState } from 'react';

type Props = {
  // The link that starts it, such as "Delete this reading".
  label: string;
  question: string;
  // What the button that does it says.
  confirm?: string;
  // Runs after the person confirms. Should move away from what was deleted.
  onDelete: () => Promise<void>;
};

function ConfirmDelete({ label, question, confirm = 'Yes, delete it', onDelete }: Props) {
  const [status, setStatus] = useState<'idle' | 'confirming' | 'deleting' | 'failed'>('idle');

  const handleDelete = async () => {
    setStatus('deleting');
    try {
      await onDelete();
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  if (status === 'idle') {
    return (
      <div className="journal-delete">
        <button type="button" className="text-link" onClick={() => setStatus('confirming')}>{label}</button>
      </div>
    );
  }

  return (
    <div className="journal-delete">
      <p role="status">{status === 'failed' ? "That didn't work. Please try again." : question}</p>
      <div className="journal-actions">
        <button type="button" className="groovy-button danger" onClick={handleDelete} disabled={status === 'deleting'}>
          {status === 'deleting' ? 'One moment...' : confirm}
        </button>
        <button type="button" className="groovy-button" autoFocus onClick={() => setStatus('idle')} disabled={status === 'deleting'}>Keep it</button>
      </div>
    </div>
  );
}

export default ConfirmDelete;
