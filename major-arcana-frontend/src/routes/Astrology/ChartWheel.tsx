import { Chart, PLANETS, signIndex, SIGNS } from '../../astrology';

const CENTER = 200;
const OUTER = 192;
const INNER = 142;
const PLANET_RADIUS = 112;
// Planets closer together than this (in degrees) would overlap.
const MIN_GAP = 13;
// Asks for the plain symbol, not the emoji.
const TEXT_STYLE = '\uFE0E';

// Moves crowded planets apart, keeping their order around the wheel.
function spreadOut(angles: number[]): number[] {
  const order = angles.map((angle, i) => ({ angle, i })).sort((a, b) => a.angle - b.angle);
  for (let pass = 0; pass < 60; pass++) {
    for (let k = 0; k < order.length; k++) {
      const next = order[(k + 1) % order.length];
      const wrapAround = k === order.length - 1 ? 360 : 0;
      const overlap = MIN_GAP - (next.angle + wrapAround - order[k].angle);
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

function ChartWheel({ chart }: { chart: Chart }) {
  // The rising sign starts at the left and the signs run counterclockwise.
  const first = chart.rising === undefined ? 0 : signIndex(chart.rising) * 30;
  const point = (longitude: number, radius: number) => {
    const angle = ((180 + longitude - first) * Math.PI) / 180;
    return [CENTER + radius * Math.cos(angle), CENTER - radius * Math.sin(angle)];
  };
  const placed = chart.placements.flatMap(({ planet, longitude }) => (
    longitude === undefined ? [] : [{ planet, longitude }]
  ));
  const shown = spreadOut(placed.map(({ longitude }) => longitude));

  return (
    <svg className="chart-wheel" viewBox="0 0 400 400" role="img" aria-label="Your birth chart. The list on this page gives the same placements.">
      {SIGNS.map(({ name, glyph, element }, i) => {
        const [x1, y1] = point(i * 30, OUTER);
        const [x2, y2] = point(i * 30 + 30, OUTER);
        const [x3, y3] = point(i * 30 + 30, INNER);
        const [x4, y4] = point(i * 30, INNER);
        const [x, y] = point(i * 30 + 15, (OUTER + INNER) / 2);
        return (
          <g key={name}>
            <path
              className={`wheel-sign ${element}`}
              d={`M${x1} ${y1}A${OUTER} ${OUTER} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${INNER} ${INNER} 0 0 1 ${x4} ${y4}Z`}
            />
            <text x={x} y={y} className="wheel-sign-glyph">{glyph + TEXT_STYLE}</text>
          </g>
        );
      })}
      {placed.map(({ planet, longitude }, i) => {
        const [x1, y1] = point(longitude, INNER);
        const [x, y] = point(shown[i], PLANET_RADIUS);
        return (
          <g key={planet}>
            <line x1={x1} y1={y1} x2={x} y2={y} className="wheel-line" />
            <circle cx={x} cy={y} r="13" className="wheel-planet" />
            <text x={x} y={y} className="wheel-planet-glyph">
              {PLANETS.find(({ name }) => name === planet)!.glyph + TEXT_STYLE}
            </text>
          </g>
        );
      })}
      <circle cx={CENTER} cy={CENTER} r="64" className="wheel-sun" />
      <circle cx={CENTER} cy={CENTER} r="46" className="wheel-sun middle" />
      <circle cx={CENTER} cy={CENTER} r="28" className="wheel-sun inner" />
      {chart.rising !== undefined && (() => {
        const [x1, y1] = point(chart.rising, OUTER + 6);
        const [x2, y2] = point(chart.rising, INNER - 6);
        return <line x1={x1} y1={y1} x2={x2} y2={y2} className="wheel-rising" />;
      })()}
    </svg>
  );
}

export default ChartWheel;
