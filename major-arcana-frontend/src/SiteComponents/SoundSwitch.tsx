import { useEffect, useRef, useState } from 'react';
import { setSound, showSwitch, useSoundSettings } from '../sounds';
import './SoundSwitch.css';

function SoundSwitch() {
  const [isOpen, setIsOpen] = useState(false);
  const { cards, music } = useSoundSettings();
  const boxRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Logging out takes the switch away, so the music stops too.
  useEffect(() => {
    showSwitch(true);
    return () => showSwitch(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const isOn = cards || music;

  return (
    <aside className="sound-switch" ref={boxRef} aria-label="Sound settings">
      <button
        ref={buttonRef}
        type="button"
        className={`sound-button ${isOn ? 'on' : ''}`}
        aria-expanded={isOpen}
        aria-label={`Sounds, ${isOn ? 'on' : 'off'}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path className="speaker" d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
          <path d={isOn ? 'M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11' : 'M16 9.5l5 5M21 9.5l-5 5'} />
        </svg>
      </button>
      {isOpen && (
        <div className="sound-panel" role="group" aria-label="Sounds">
          <label>
            Card sounds
            <input type="checkbox" role="switch" checked={cards} onChange={(event) => setSound('cards', event.target.checked)} />
          </label>
          <label>
            Music
            <input type="checkbox" role="switch" checked={music} onChange={(event) => setSound('music', event.target.checked)} />
          </label>
        </div>
      )}
    </aside>
  );
}

export default SoundSwitch;
