import { useEffect, useState } from 'react';
import type { HttpsCallableResult } from 'firebase/functions';
import { Allowance, dayText } from '../../allowance';
import { CARDS } from '../../cards';
import { FREE_LOOK, LOOKS, manageBilling, priceText, savings, startCheckout } from '../../levels';
import { errorText } from '../../reading';

// Where people choose how many readings they get, and pay for more.
function Levels({ allowance }: { allowance: Allowance }) {
  const { level: current, levels, freeReadings, renewsAt, ending, unpaid } = allowance;
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const isPaying = current !== null || unpaid;

  // The back button can bring this page back just as it was left.
  useEffect(() => {
    const handleShow = () => setBusy(false);
    window.addEventListener('pageshow', handleShow);
    return () => window.removeEventListener('pageshow', handleShow);
  }, []);

  const goToStripe = async (getPage: () => Promise<HttpsCallableResult<{ url: string }>>) => {
    setBusy(true);
    setProblem('');
    try {
      const { data } = await getPage();
      window.location.assign(data.url);
    } catch (error) {
      console.error(error);
      setProblem(errorText(error));
      setBusy(false);
    }
  };

  const tiles = [
    { key: null, look: FREE_LOOK, price: 'Free', readings: freeReadings, badge: undefined, detail: undefined },
    ...levels.map((level) => ({
      key: level.key, look: LOOKS[level.key], price: priceText(level), readings: level.readings, ...savings(level, levels),
    })),
  ];

  return (
    <section className="levels" aria-labelledby="levels-title">
      <h2 id="levels-title" className="section-title">{isPaying ? 'Your level' : 'Want more readings?'}</h2>
      <ul className="level-list">
        {tiles.map(({ key, look, price, readings, badge, detail }) => {
          const { name, smallImage } = CARDS[look.card];
          return (
            <li key={price} className={`level ${look.color}`} aria-current={key === current || undefined}>
              <img src={smallImage} alt={name} />
              <h3>{price}</h3>
              {badge && <p className="level-badge">{badge}</p>}
              <p><b>{readings} readings a month</b></p>
              {detail && <p>{detail}</p>}
              <p>{look.about}</p>
              {key === current && <p className="level-current">You're here</p>}
              {key && !isPaying && (
                <button
                  type="button"
                  className="groovy-button"
                  disabled={busy}
                  onClick={() => goToStripe(() => startCheckout({ level: key }))}
                >
                  Choose {name}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="level-notes">
        {unpaid && <p>Your last payment didn't go through, so you're on the free level for now.</p>}
        {current && renewsAt && (
          <p>
            {ending
              ? `Your level ends on ${dayText(renewsAt)}. After that you get ${freeReadings} free readings a month.`
              : `Your level renews on ${dayText(renewsAt)}.`}
          </p>
        )}
        {isPaying && (
          <button type="button" className="groovy-button" disabled={busy} onClick={() => goToStripe(manageBilling)}>
            {unpaid ? 'Fix my payment' : 'Change or cancel'}
          </button>
        )}
        <p role="alert">{problem}</p>
        <p>
          Stripe takes the payments, so we never see your card number.
          {' '}{isPaying
            ? 'If you cancel, you keep your level until the time you paid for is over.'
            : 'A paid level renews by itself until you cancel, and you can cancel here any time.'}
        </p>
      </div>
    </section>
  );
}

export default Levels;
