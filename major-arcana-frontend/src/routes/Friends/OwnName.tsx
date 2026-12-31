import { FormEvent, useState } from 'react';
import { saveName } from '../../profile';
import NameField from './NameField';

// Comes before everything else for someone who hasn't said their name.
function OwnName({ onSaved }: { onSaved: (name: string) => void }) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState<'ready' | 'saving' | 'failed'>('ready');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus('saving');
    try {
      await saveName(name.trim());
      onSaved(name.trim());
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  return (
    <form className="invite-panel friend-name" onSubmit={handleSubmit}>
      <h2>First, your name</h2>
      <p>Friends find you by it and see it on requests. Use one they'd recognize.</p>
      <NameField name={name} onChange={setName} />
      <div><button className="groovy-button" disabled={status === 'saving'}>{status === 'saving' ? 'Saving...' : "That's me"}</button></div>
      <p role="alert">{status === 'failed' && "That didn't save. Please try again."}</p>
    </form>
  );
}

export default OwnName;
