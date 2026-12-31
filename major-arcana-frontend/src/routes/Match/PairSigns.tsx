import { PLANETS, SIGNS } from '../../astrology';
import { CARD_BACK, CARDS } from '../../cards';
import { Comparison, TONE_NAMES } from '../../match';

// The card for someone's Sun sign. `signs` has two when they were born as the
// Sun changed signs, and none when a friend's could be either.
export function SunCard({ name, signs }: { name: string; signs: string[] }) {
  const card = signs.length === 1 ? CARDS[SIGNS.find((sign) => sign.name === signs[0])!.card] : undefined;
  return (
    <figure>
      <img src={card?.smallImage ?? CARD_BACK} alt={card?.name ?? ''} width={190} height={326} />
      <figcaption>
        <b>{name}</b>
        {signs.length > 0 ? `${signs.join(' or ')} Sun` : 'Between two Suns'}
      </figcaption>
    </figure>
  );
}

type Props = { name: string; yourSun: string[]; theirSun: string[]; comparison: Comparison };

// What two people's signs say about them.
function PairSigns({ name, yourSun, theirSun, comparison }: Props) {
  const { vibe, areas } = comparison;
  const glyph = (planet: string) => `${PLANETS.find((found) => found.name === planet)!.glyph}\uFE0E`;

  return (
    <>
      <section className="match-pair">
        <SunCard name="You" signs={yourSun} />
        <div className="match-vibe">
          <p>You and {name} are</p>
          <h2 id="match-vibe" tabIndex={-1}>{vibe.title}</h2>
          <p>{vibe.text}</p>
        </div>
        <SunCard name={name} signs={theirSun} />
      </section>

      {areas.length > 0 && (
        <>
          <h2 className="section-title">How you two click</h2>
          <ul className="match-areas">
            {areas.map((area) => (
              <li key={area.planet}>
                <h3>{area.title}</h3>
                <span className={`match-tone ${area.tone}`}>{TONE_NAMES[area.tone]}</span>
                <p className="match-signs">
                  <span aria-hidden="true">{glyph(area.planet)} </span>
                  {area.yours === area.theirs
                    ? `Both ${area.planet} in ${area.yours}`
                    : `${area.planet} in ${area.yours} and ${area.theirs}`}
                </p>
                <p>{area.text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export default PairSigns;
