import { useState } from 'react';
import { describeMoon, moonOn } from '../../moon';
import Spread from '../../SiteComponents/Spread';
import type { SpreadInfo } from '../../spreads';

function Moonlight({ spread, category }: { spread: SpreadInfo; category: string }) {
  const [moon] = useState(() => describeMoon(moonOn(new Date())));
  return (
    <Spread
      spread={{ ...spread, description: `Tonight you're reading under ${moon}. ${spread.description}` }}
      category={category}
    />
  );
}

export default Moonlight;
