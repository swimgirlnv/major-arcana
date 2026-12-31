import { FormEvent, useState } from 'react';
import { Focus, FOCUSES, today } from '../../astrology';
import { accountName, BirthPlace, deleteHoroscope, MAX_NAME_LENGTH, Profile, saveProfile } from '../../profile';
import PlaceField from './PlaceField';

type Props = {
  profile: Profile | null;
  onSaved: (profile: Profile) => void;
  onCancel?: () => void;
};

// What a horoscope is written from. The rest can change without a new one.
const horoscopeInputs = ({ birthDate, birthTime, birthPlace, focus }: Profile) => (
  JSON.stringify([birthDate, birthTime, birthPlace?.name, focus])
);

function ProfileForm({ profile, onSaved, onCancel }: Props) {
  const [name, setName] = useState(profile?.name ?? accountName());
  const [birthDate, setBirthDate] = useState(profile?.birthDate ?? '');
  const [birthTime, setBirthTime] = useState(profile?.birthTime ?? '');
  const [birthPlace, setBirthPlace] = useState<BirthPlace | null>(profile?.birthPlace ?? null);
  const [focus, setFocus] = useState<Focus | ''>(profile?.focus ?? '');
  const [useInReadings, setUseInReadings] = useState(profile?.useInReadings ?? true);
  const [status, setStatus] = useState<'ready' | 'saving' | 'failed'>('ready');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus('saving');
    const updated: Profile = {
      name: name.trim(),
      birthDate,
      birthTime: birthTime || null,
      birthPlace,
      focus: focus || null,
      useInReadings,
    };
    try {
      // Deleted first, so a failed save can't leave an outdated horoscope.
      if (!profile || horoscopeInputs(profile) !== horoscopeInputs(updated)) {
        await deleteHoroscope(today());
      }
      await saveProfile(updated);
      onSaved(updated);
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  return (
    <form className="stars-form" onSubmit={handleSubmit}>
      <h2>{profile ? 'Edit your details' : 'When did you arrive on Earth?'}</h2>
      <div className="stars-field">
        <label htmlFor="name">What should we call you? <span>(optional)</span></label>
        <input id="name" value={name} maxLength={MAX_NAME_LENGTH} autoComplete="given-name" onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="stars-row">
        <div className="stars-field">
          <label htmlFor="birth-date">Birth date</label>
          <input id="birth-date" type="date" required min="1900-01-01" max={today()} value={birthDate} onChange={(event) => setBirthDate(event.target.value)} />
        </div>
        <div className="stars-field">
          <label htmlFor="birth-time">Birth time <span>(optional)</span></label>
          <input id="birth-time" type="time" value={birthTime} onChange={(event) => setBirthTime(event.target.value)} />
        </div>
      </div>
      <PlaceField place={birthPlace} onChange={setBirthPlace} />
      <p>
        {birthTime && !birthPlace
          ? 'Pick your birthplace too, so your birth time can be used.'
          : 'Your rising sign needs both the time and the place. Without them you still get the rest of your chart.'}
      </p>
      <div className="stars-field">
        <label htmlFor="focus">What's on your mind most? <span>(optional)</span></label>
        <select id="focus" value={focus} onChange={(event) => setFocus(event.target.value as Focus | '')}>
          <option value="">A bit of everything</option>
          {Object.entries(FOCUSES).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
        </select>
      </div>
      <label className="stars-check">
        <input type="checkbox" checked={useInReadings} onChange={(event) => setUseInReadings(event.target.checked)} />
        Let my signs color my tarot readings
      </label>
      <p>
        Only you can see these details. Friends can see the names of your signs, but only the friends you choose.
        Your readings and horoscope are written by an AI, which is
        told your signs and planets but never your name, birth date, time or place.
      </p>
      <div className="journal-actions">
        <button className="groovy-button" disabled={status === 'saving'}>
          {status === 'saving' ? 'Saving...' : profile ? 'Save' : 'Show me my stars'}
        </button>
        {onCancel && <button type="button" className="text-link" onClick={onCancel}>Cancel</button>}
        <span role="status">{status === 'failed' && "That didn't save. Please try again."}</span>
      </div>
    </form>
  );
}

export default ProfileForm;
