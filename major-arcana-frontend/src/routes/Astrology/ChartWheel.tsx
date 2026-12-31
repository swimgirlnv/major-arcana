import { Chart, PlanetName, PLANETS, signIndex, SIGNS } from '../../astrology';

const CENTER = 200;
const OUTER = 192;
const INNER = 142;
const PLANET_RADIUS = 112;
// With two people, the other one's planets go around the outside.
const PAIR_RADIUS = { yours: 80, theirs: 118 };
// Planets closer together than this (in pixels) would overlap.
const MIN_GAP = 26;
// Asks for the plain symbol, not the emoji.
const TEXT_STYLE = '\uFE0E';

// Moves crowded planets apart, keeping their order around the wheel.
function spreadOut(angles: number[], radius: number): number[] {
  const minGap = ((MIN_GAP / radius) * 180) / Math.PI;
  const order = angles.map((angle, i) => ({ angle, i })).sort((a, b) => a.angle - b.angle);
  for (let pass = 0; pass < 60; pass++) {
    for (let k = 0; k < order.length; k++) {
      const next = order[(k + 1) % order.length];
      const wrapAround = k === order.length - 1 ? 360 : 0;
      const overlap = minGap - (next.angle + wrapAround - order[k].angle);
      if (order.length > 1 && overlap > 0) {
        order[k].angle -= overlap / 2;
        next.angle += overlap / 2;
      }
    }
  }
  const result: number[] = [];
  order.forEach(({ angle, i }) => { result[i] = angle; });
  return result;
}

type Props = {
  chart: Chart;
  // Someone else's chart to show around this one, with lines between planets.
  other?: { name: string; chart: Chart; links: { yours: PlanetName; theirs: PlanetName }[] };
};

function ChartWheel({ chart, other }: Props) {
  // The rising sign starts at the left and the signs run counterclockwise.
  const first = chart.rising === undefined ? 0 : signIndex(chart.rising) * 30;
  const point = (longitude: number, radius: number) => {
    const angle = ((180 + longitude - first) * Math.PI) / 180;
    return [CENTER + radius * Math.cos(angle), CENTER - radius * Math.sin(angle)];
  };
  // A sign's symbol sits in its middle, or beside the rising bar if that is in the way.
  const glyphSpot = (sign: number) => {
    const bar = chart.rising === undefined ? NaN : chart.rising - sign * 30;
    if (!(Math.abs(bar - 15) < 8)) return 15;
    return bar < 15 ? bar + 8 : bar - 8;
  };
  // Where each planet is drawn, and the point of the zodiac that it belongs to.
  const place = ({ placements }: Chart, radius: number) => {
    const placed = placements.flatMap(({ planet, longitude }) => (
      longitude === undefined ? [] : [{ planet, longitude }]
    ));
    const shown = spreadOut(placed.map(({ longitude }) => longitude), radius);
    return placed.map(({ planet, longitude }, i) => ({ planet, edge: point(longitude, INNER), at: point(shown[i], radius) }));
  };
  const yours = place(chart, other ? PAIR_RADIUS.yours : PLANET_RADIUS);
  const theirs = other ? place(other.chart, PAIR_RADIUS.theirs) : [];
  const label = other
    ? `Your birth chart inside ${other.name}'s. The rest of this page says how they compare.`
    : 'Your birth chart. The list on this page gives the same placements.';

  return (
    <svg className="chart-wheel" viewBox="0 0 400 400" role="img" aria-label={label}>
      {SIGNS.map(({ name, glyph, element }, i) => {
        const [x1, y1] = point(i * 30, OUTER);
        const [x2, y2] = point(i * 30 + 30, OUTER);
        const [x3, y3] = point(i * 30 + 30, INNER);
        const [x4, y4] = point(i * 30, INNER);
        const [x, y] = point(i * 30 + glyphSpot(i), (OUTER + INNER) / 2);
        return (
          <g key={name} className={element}>
            <path
              className="wheel-sign"
              d={`M${x1} ${y1}A${OUTER} ${OUTER} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${INNER} ${INNER} 0 0 1 ${x4} ${y4}Z`}
            />
            <text x={x} y={y} className="wheel-sign-glyph">{glyph + TEXT_STYLE}</text>
          </g>
        );
      })}
      {[...yours, ...theirs].map(({ edge, at }, i) => (
        <line key={i} x1={edge[0]} y1={edge[1]} x2={at[0]} y2={at[1]} className="wheel-line" />
      ))}
      {other?.links.map((link) => {
        const [x1, y1] = yours.find(({ planet }) => planet === link.yours)!.at;
        const [x2, y2] = theirs.find(({ planet }) => planet === link.theirs)!.at;
        return <line key={link.yours + link.theirs} x1={x1} y1={y1} x2={x2} y2={y2} className="wheel-link" />;
      })}
      {[...yours, ...theirs].map(({ planet, at: [x, y] }, i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="13" className={`wheel-planet ${i < yours.length ? '' : 'theirs'}`} />
          <text x={x} y={y} className="wheel-planet-glyph">
            {PLANETS.find(({ name }) => name === planet)!.glyph + TEXT_STYLE}
          </text>
        </g>
      ))}
      {chart.rising !== undefined && (() => {
        const [x1, y1] = point(chart.rising, OUTER + 6);
        const [x2, y2] = point(chart.rising, INNER - 6);
        return ['wheel-rising-edge', 'wheel-rising'].map((className) => (
          <line key={className} x1={x1} y1={y1} x2={x2} y2={y2} className={className} />
        ));
      })()}
    </svg>
  );
}

export default ChartWheel;
