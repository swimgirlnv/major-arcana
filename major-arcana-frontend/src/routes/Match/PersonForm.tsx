import { FormEvent, useState } from 'react';
import { today } from '../../astrology';
import { Bond, BONDS, isRomantic } from '../../match';
import type { BirthDetails, BirthPlace } from '../../profile';
import PlaceField from '../Astrology/PlaceField';

export type Person = BirthDetails & { name: string; bond: Bond };

type Props = {
  // Filled in when the person is changing what they wrote.
  person?: Person;
  yourBirthDate: string;
  onMatch: (person: Person) => void;
};

function isMinor(birthDate: string): boolean {
  const [year, ...rest] = today().split('-');
  return birthDate > [String(Number(year) - 18), ...rest].join('-');
}

function PersonForm({ person, yourBirthDate, onMatch }: Props) {
  const [name, setName] = useState(person?.name ?? '');
  const [bond, setBond] = useState<Bond>(person?.bond ?? 'friends');
  const [birthDate, setBirthDate] = useState(person?.birthDate ?? '');
  const [birthTime, setBirthTime] = useState(person?.birthTime ?? '');
  const [birthPlace, setBirthPlace] = useState<BirthPlace | null>(person?.birthPlace ?? null);

  const tooYoung = isRomantic(bond) && Boolean(birthDate) && (isMinor(birthDate) || isMinor(yourBirthDate));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (tooYoung) return;
    onMatch({ name: name.trim(), bond, birthDate, birthTime: birthTime || null, birthPlace });
  };

  return (
    <form className="stars-form" onSubmit={handleSubmit}>
      <h2>Who are we matching you with?</h2>
      <div className="stars-field">
        <label htmlFor="their-name">What do you call them?</label>
        <input
          id="their-name"
          required
          pattern=".*\S.*"
          maxLength={40}
          autoComplete="off"
          placeholder="A nickname is fine"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <fieldset className="match-bonds">
        <legend>The two of you are</legend>
        {(Object.keys(BONDS) as Bond[]).map((key) => (
          <label key={key}>
            <input type="radio" name="bond" checked={bond === key} onChange={() => setBond(key)} />
            <span>{BONDS[key]}</span>
          </label>
        ))}
      </fieldset>
      <div className="stars-row">
        <div className="stars-field">
          <label htmlFor="their-date">Their birth date</label>
          <input id="their-date" type="date" required min="1900-01-01" max={today()} value={birthDate} onChange={(event) => setBirthDate(event.target.value)} />
        </div>
        <div className="stars-field">
          <label htmlFor="their-time">Birth time <span>(optional)</span></label>
          <input id="their-time" type="time" value={birthTime} onChange={(event) => setBirthTime(event.target.value)} />
        </div>
      </div>
      <PlaceField place={birthPlace} onChange={setBirthPlace} />
      <p>
        Only know the date? That's plenty. With the time and place we can place their Moon for sure.
      </p>
      <p>
        We don't keep their birth details. They stay on this page and are gone when you leave it.
        The AI that writes your reading never sees them, or their name.
      </p>
      <p role="alert" className="match-alert">
        {tooYoung && 'Love matches are for two adults. Pick friends or family for this one.'}
      </p>
      <button className="groovy-button" disabled={tooYoung}>Match us up</button>
    </form>
  );
}

export default PersonForm;
