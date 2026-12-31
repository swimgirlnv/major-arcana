import { Chart, SIGNS } from '../../astrology';
import { Comparison, describeLink, Link } from '../../match';
import ChartWheel from '../Astrology/ChartWheel';
import PairSigns from './PairSigns';

const sunOf = (chart: Chart) =>
  chart.placements.find(({ planet }) => planet === 'Sun')!.signs.map((sign) => SIGNS[sign].name);

type Props = { name: string; yours: Chart; theirs: Chart; comparison: Comparison; links: Link[] };

// How two people's charts compare.
function PairChart({ name, yours, theirs, comparison, links }: Props) {
  return (
    <>
      <PairSigns name={name} yourSun={sunOf(yours)} theirSun={sunOf(theirs)} comparison={comparison} />
      {comparison.areas.length < 5 && (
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
