import { useState } from 'react';
import { addSpread, Layout, sameLayout, SavedSpread, updateSpread } from '../../mySpreads';
import ShareSpread from './ShareSpread';

type Props = {
  layout: Layout;
  // The saved spread that this one came from.
  saved?: SavedSpread;
  onSaved: (spread: SavedSpread) => void;
}

// Saves or shares the spread that is being built.
function KeepSpread({ layout, saved, onSaved }: Props) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const save = async (work: () => Promise<SavedSpread>) => {
    setSaving(true);
    setFailed(false);
    try {
      onSaved(await work());
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
    setSaving(false);
  };

  const update = async (id: string) => {
    const changed = { id, ...layout };
    await updateSpread(changed);
    return changed;
  };

  const described = layout.positions.some(Boolean);
  const isSaved = saved !== undefined && sameLayout(saved, layout);

  return (
    <section className="keep-spread" aria-label="Keep this spread">
      <h2>Want to use this spread again?</h2>
      {described ? (
        <>
          <p>Save it for next time, or send a friend a link. Your question and cards are never included.</p>
          <div className="keep-actions">
            {isSaved && <span role="status">Saved to your spreads</span>}
            {!isSaved && saved && (
              <button type="button" className="groovy-button" disabled={saving || !layout.name} onClick={() => save(() => update(saved.id))}>
                Save changes
              </button>
            )}
            {!isSaved && (
              <button type="button" className={saved ? 'text-link' : 'groovy-button'} disabled={saving || !layout.name} onClick={() => save(() => addSpread(layout))}>
                {saved ? 'Save as a new spread' : 'Save this spread'}
              </button>
            )}
            <ShareSpread layout={layout} className="groovy-button keep-share" />
          </div>
          {!layout.name && <p>To save it, <label className="text-link" htmlFor="spread-name">give it a name</label> first.</p>}
        </>
      ) : (
        <p>Write what your cards stand for, and you can save the spread or share it with a friend.</p>
      )}
      <p role="alert">{failed && "That didn't save. Please try again."}</p>
    </section>
  );
}

export default KeepSpread;
