import { useState } from 'react';
import { describeMoon, moonOn } from '../../moon';
import Spread from '../../SiteComponents/Spread';

function Moonlight() {
  const [moon] = useState(() => describeMoon(moonOn(new Date())));
  return (
    <Spread
      spread="moonlight"
      title="By Moonlight"
      description={`Tonight you're reading under ${moon}. Let the cards show you what to set down, what is coming into view and what to grow.`}
      heroClassName="moon-hero"
      backTo="/"
      positions={[
        "What to let go of",
        "What the moonlight shows",
        "What to grow",
      ]}
    />
  );
}

export default Moonlight;
