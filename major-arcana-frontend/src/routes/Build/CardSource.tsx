// Where the cards for a built spread come from: the site's deck, or the
// person's own.
export type Source = 'deal' | 'mine';

const CHOICES: { key: Source; name: string; about: string }[] = [
  {
    key: 'deal',
    name: 'Shuffle and flip for me',
    about: "No deck needed. Lay out the spread, then shuffle, pick your cards and turn them over here.",
  },
  {
    key: 'mine',
    name: 'I pulled my own cards',
    about: 'Already did the reading with your own deck? Tell us which cards you got, and find out what they mean.',
  },
];

type Props = {
  source: Source;
  onSource: (source: Source) => void;
  disabled: boolean;
}

function CardSource({ source, onSource, disabled }: Props) {
  return (
    <fieldset className="card-source" disabled={disabled}>
      <legend>Where are your cards coming from?</legend>
      <div>
        {CHOICES.map(({ key, name, about }) => (
          <label key={key}>
            <input type="radio" name="card-source" value={key} checked={source === key} onChange={() => onSource(key)} />
            <span>
              <span className="source-name">{name}</span>
              <span>{about}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default CardSource;
