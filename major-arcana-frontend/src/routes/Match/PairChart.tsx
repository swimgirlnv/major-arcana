import { Chart, PLANETS, SIGNS } from '../../astrology';
import { CARD_BACK, CARDS } from '../../cards';
import { Comparison, describeLink, TONE_NAMES } from '../../match';
import ChartWheel from '../Astrology/ChartWheel';

function SunCard({ name, chart }: { name: string; chart: Chart }) {
  const { signs } = chart.placements.find(({ planet }) => planet === 'Sun')!;
  // Someone born as the Sun changed signs could be either.
  const card = signs.length === 1 ? CARDS[SIGNS[signs[0]].card] : undefined;
  return (
    <figure>
      <img src={card?.smallImage ?? CARD_BACK} alt={card?.name ?? ''} width={190} height={326} />
      <figcaption>
        <b>{name}</b>
        {signs.map((sign) => SIGNS[sign].name).join(' or ')} Sun
      </figcaption>
    </figure>
  );
}

type Props = { name: string; yours: Chart; theirs: Chart; comparison: Comparison };

// How two people's charts compare.
function PairChart({ name, yours, theirs, comparison }: Props) {
  const { vibe, areas, links } = comparison;
  const glyph = (planet: string) => `${PLANETS.find((found) => found.name === planet)!.glyph}\uFE0E`;

  return (
    <>
      <section className="match-pair">
        <SunCard name="You" chart={yours} />
        <div className="match-vibe">
          <p>You and {name} are</p>
          <h2 id="match-vibe" tabIndex={-1}>{vibe.title}</h2>
          <p>{vibe.text}</p>
        </div>
        <SunCard name={name} chart={theirs} />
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
      {areas.length < 5 && (
        <p className="match-note">
          Some of your planets were changing signs that day. Birth times and places, yours in My Stars
          and {name}'s here, will fill in the rest.
        </p>
      )}

      <div className="chart-columns">
        <div>
          <ChartWheel chart={yours} other={{ name, chart: theirs, links }} />
          <p className="match-key">
            <span className="yours">You, inside</span> <span className="theirs">{name}, outside</span>
          </p>
        </div>
        {links.length > 0 && (
          <section>
            <h2 className="section-title">Where your stars meet</h2>
            <ul className="journal-panel placements">
              {links.map((link) => {
                const { title, text } = describeLink(link, name);
                return (
                  <li key={title}>
                    <b>{title}</b>
                    <span>{text}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

export default PairChart;
