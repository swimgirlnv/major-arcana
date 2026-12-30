import { useRef, useState } from 'react';
import { JournalEntry, MAX_NOTES_LENGTH, saveNotes } from '../../journal';

const STATUS_TEXT = {
  idle: '',
  saving: 'Saving...',
  saved: 'Notes saved.',
  failed: "Your notes didn't save. Please try again.",
};

function Notes({ entry }: { entry: JournalEntry }) {
  const [notes, setNotes] = useState(entry.notes);
  const [status, setStatus] = useState<keyof typeof STATUS_TEXT>('idle');
  // The last text sent. Saves run one at a time so the newest text wins.
  const sent = useRef(entry.notes);
  const queue = useRef(Promise.resolve());

  const handleSave = () => {
    if (notes === sent.current) {
      if (status === 'idle') setStatus('saved');
      return;
    }
    sent.current = notes;
    setStatus('saving');
    queue.current = queue.current.then(async () => {
      try {
        await saveNotes(entry.id, notes);
        if (sent.current === notes) setStatus('saved');
      } catch (error) {
        console.error(error);
        if (sent.current === notes) {
          // Lets the same text be sent again.
          sent.current = '\0';
          setStatus('failed');
        }
      }
    });
  };

  return (
    <section>
      <h2 className="section-title"><label htmlFor="notes">Your notes</label></h2>
      {/* Leaving the box saves too, so clicking away can't lose notes. */}
      <textarea
        id="notes"
        className="journal-panel"
        value={notes}
        maxLength={MAX_NOTES_LENGTH}
        placeholder="What stood out to you? How did it turn out?"
        onChange={(event) => {
          setNotes(event.target.value);
          setStatus('idle');
        }}
        onBlur={() => notes !== sent.current && handleSave()}
      />
      <div className="journal-actions">
        <button type="button" className="groovy-button" onClick={handleSave}>Save notes</button>
        <span role="status">{STATUS_TEXT[status]}</span>
      </div>
    </section>
  );
}

export default Notes;
