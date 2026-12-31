import { Chart, Element, PLANETS, signIndex, SIGNS } from '../../astrology';
import { CARDS } from '../../cards';
import { CARD_REASONS, ChartPoint, ELEMENTS, MEANINGS } from '../../chartMeanings';

// The parts of My Stars that say what a birth chart means.

const signNames = (signs: number[]) => signs.map((sign) => SIGNS[sign].name).join(' or ');

// What a planet means in its sign, or in both when the birth details leave it open.
function InSign({ point, signs }: { point: ChartPoint; signs: number[] }) {
  return signs.map((sign) => (
    <p key={sign}><b>In {SIGNS[sign].name}:</b> {MEANINGS[point].inSign[sign]}</p>
  ));
}

export function ChartIntro() {
  return (
    <section className="chart-intro">
      <h2 className="section-title">What is a birth chart?</h2>
      <div className="journal-panel">
        <div>
          <h3>What it shows</h3>
          <p>
            It's a map of the sky at the moment you were born. Each <b>planet</b> stands for a part of you, such as
            how you love or how you think. The <b>sign</b> it was in describes the style that part of you has.
          </p>
        </div>
        <div>
          <h3>How it can help you know yourself</h3>
          <p>
            Think of your chart as a mirror, not a rulebook. It gives you words for things you may have felt but
            never named, and good questions to ask yourself. Notice what rings true and what doesn't, because
            both tell you something. The stars don't decide who you are. You do.
          </p>
        </div>
      </div>
    </section>
  );
}

export function BigThree({ chart }: { chart: Chart }) {
  const signsOf = (planet: string) => chart.placements.find((placement) => placement.planet === planet)!.signs;
  const [sunSign, otherSunSign] = signsOf('Sun');
  const parts: { point: ChartPoint; text: string; signs: number[] }[] = [
    { point: 'Sun', text: 'Who you are at heart', signs: signsOf('Sun') },
    { point: 'Moon', text: 'Your feelings and instincts', signs: signsOf('Moon') },
    ...(chart.rising === undefined
      ? []
      : [{ point: 'Rising' as const, text: 'How you come across', signs: [signIndex(chart.rising)] }]),
  ];

  return (
    <ul className="sign-cards card-row">
      {parts.map(({ point, text, signs }) => {
        const card = CARDS[SIGNS[signs[0]].card];
        return (
          <li key={point}>
            {/* Two possible signs would be two different elements. */}
            <h3 className={signs.length === 1 ? SIGNS[signs[0]].element : undefined}>{point}: {signNames(signs)}</h3>
            {signs.length === 1 && <img src={card.smallImage} alt={card.name} />}
            <div>
              <p className="sign-part">{text}</p>
              <InSign point={point} signs={signs} />
              <p>
                {signs.length > 1 && 'Add your birth time and place to find out which.'}
                {signs.length === 1 && (point === 'Rising' && signs[0] === sunSign && otherSunSign === undefined
                  ? "It's the same sign and card as your Sun, so what people see first is close to who you are."
                  : CARD_REASONS[signs[0]])}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Placements({ chart }: { chart: Chart }) {
  const rows = [
    ...chart.placements.map(({ planet, signs }) => {
      const { glyph, meaning } = PLANETS.find(({ name }) => name === planet)!;
      return { point: planet as ChartPoint, glyph: `${glyph}\uFE0E`, meaning, signs };
    }),
    ...(chart.rising === undefined
      ? []
      : [{ point: 'Rising' as const, glyph: '', meaning: 'how you come across', signs: [signIndex(chart.rising)] }]),
  ];

  return (
    <ul className="journal-panel placements">
      {rows.map(({ point, glyph, meaning, signs }) => (
        <li key={point}>
          <details>
            <summary>
              <span className="placement-glyph" aria-hidden="true">{glyph || <i className="rising-mark" />}</span>
              <span className="placement-name"><b>{point} in {signNames(signs)}</b> <span>{meaning}</span></span>
            </summary>
            <div className="placement-text">
              <p>{MEANINGS[point].about}</p>
              <InSign point={point} signs={signs} />
              <p><b>Ask yourself:</b> {MEANINGS[point].question}</p>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function ElementMix({ chart }: { chart: Chart }) {
  // Leaves out planets that could be in either of two signs.
  const signs = [
    ...chart.placements.filter((placement) => placement.signs.length === 1).map((placement) => placement.signs[0]),
    ...(chart.rising === undefined ? [] : [signIndex(chart.rising)]),
  ];
  const mix = (Object.keys(ELEMENTS) as Element[]).map((element) => ({
    ...ELEMENTS[element],
    element,
    count: signs.filter((sign) => SIGNS[sign].element === element).length,
  }));
  const highest = Math.max(...mix.map(({ count }) => count));
  const most = mix.filter(({ count }) => count === highest);
  // Without the full chart, a missing element may only be unknown.
  const missing = chart.rising === undefined ? [] : mix.filter(({ count }) => count === 0);

  return (
    <section className="element-mix">
      <h2 className="section-title">Your mix of elements</h2>
      <p>
        Every sign belongs to one of four elements, and those are the colors on your wheel. They match the
        tarot suits: Wands are fire, Cups are water, Swords are air and Pentacles are earth. Here is how many of
        your {signs.length} placements fall in each.
      </p>
      <ul className="element-counts">
        {mix.map(({ element, title, about, count }) => (
          <li key={element} className={element}>
            <b>{count}</b>
            <h3>{title}</h3>
            <p>{about}</p>
          </li>
        ))}
      </ul>
      {most.length > 2 && (
        <p><b>You're a real blend.</b> No single element leads, so you can meet different moments in different ways.</p>
      )}
      {most.length <= 2 && most.map(({ element, title, most: text }) => (
        <p key={element}><b>{most.length > 1 ? 'Tied for the most' : 'You have the most'} {title.toLowerCase()}.</b> {text}</p>
      ))}
      {missing.map(({ element, title, none }) => (
        <p key={element}><b>You have no {title.toLowerCase()}.</b> That doesn't mean something is wrong: {none}.</p>
      ))}
    </section>
  );
}
