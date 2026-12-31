type SurpriseInfo = {
  caption: string;
  // What the card itself does, or the whole table when `movesTable` is set.
  moves?: Keyframe[];
  movesTable?: boolean;
  duration?: number;
  // Washes the wavy stripes over the page.
  tide?: boolean;
};

// Swings a card from its top edge.
const swing = (degrees: number[]): Keyframe[] =>
  [0, ...degrees, 0].map((angle) => ({ transformOrigin: '50% 0', transform: `rotate(${angle}deg)` }));

const scales = (sizes: number[]): Keyframe[] => sizes.map((size) => ({ transform: `scale(${size})` }));

// The cards that hide something, by card id. The rest turn over as usual.
export const SURPRISES: Record<number, SurpriseInfo> = {
  0: {
    caption: 'Whoops, mind the cliff! Oh well. Leap anyway.',
    moves: [
      {},
      { transform: 'translateY(-14px) rotate(-14deg)', offset: 0.15 },
      { transform: 'translate(10px, 0) rotate(16deg)', offset: 0.35 },
      { transform: 'translate(24px, 90px) rotate(75deg)', offset: 0.6 },
      { transform: 'translate(0, -20px) rotate(-6deg)', offset: 0.85 },
      {},
    ],
    duration: 1600,
  },
  6: {
    caption: 'Thump-thump. Somebody’s heart is showing.',
    moves: scales([1, 1.12, 1, 1.12, 1, 1, 1.12, 1, 1.12, 1]),
    duration: 2000,
  },
  10: {
    caption: 'Round and round it goes. No refunds.',
    moves: [{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }],
    duration: 2400,
  },
  12: {
    caption: 'Just hanging out. Everything looks different from down here.',
    moves: swing([24, -19, 13, -7]),
    duration: 3200,
  },
  13: {
    caption: 'Don’t panic! This one is about change.',
    moves: [
      {},
      { transform: 'translateY(50px) scale(0.6)', opacity: 0, offset: 0.4 },
      { transform: 'translateY(50px) scale(0.6)', opacity: 0, offset: 0.5 },
      { transform: 'translateY(-8px) scale(1.06)', opacity: 1, offset: 0.85 },
      {},
    ],
    duration: 2400,
  },
  16: {
    caption: 'Rumble, rumble. Everyone okay? Nothing you needed fell down.',
    moves: [-9, 8, -7, 6, -4, 3, 0].map((x) => ({ transform: `translate(${x}px, ${Math.abs(x) / 2}px) rotate(${x / 12}deg)` })),
    movesTable: true,
    duration: 800,
  },
  17: { caption: 'Quick, make a wish!', moves: scales([1, 0.94, 1.08, 0.96, 1.05, 1]), duration: 1400 },
  18: { caption: 'Awoooooo! The moon brought the tide in.', tide: true },
  19: {
    caption: 'Good morning, sunshine! Sunglasses recommended.',
    moves: [{ transform: 'translateY(110%)' }, { transform: 'translateY(-14px)', offset: 0.75 }, {}],
    duration: 2200,
  },
  21: {
    caption: 'You did it! The whole table is dancing.',
    moves: [0, -1.5, 1.5, -1.5, 1.5, -1.5, 1.5, 0].map((angle, i) => ({ transform: `translateY(${i % 2 ? -14 : 0}px) rotate(${angle}deg)` })),
    movesTable: true,
    duration: 2600,
  },
};

type Listener = (cardId: number) => void;
let listener: Listener | null = null;

// For the one <Surprise /> in App. Returns a function that stops listening.
export function onSurprise(next: Listener) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}

// Call when a card turns over for the first time. `element` is the card.
// Does nothing for a card without a surprise.
export function showSurprise(cardId: number, element: HTMLElement | null) {
  const surprise = SURPRISES[cardId];
  if (!surprise) return;
  const { moves, movesTable, duration } = surprise;
  if (moves && element && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const target = movesTable ? element.closest('.content-box') ?? element : element;
    // Lets the card finish turning over first.
    target.animate(moves, { duration, delay: 500, easing: 'ease-in-out' });
  }
  listener?.(cardId);
}
