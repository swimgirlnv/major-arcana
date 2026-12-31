export type Scene = 'dog' | 'hearts' | 'butterflies' | 'confetti' | 'shootingStars' | 'sunrise' | 'moonrise' | 'lightning';

type SurpriseInfo = {
  caption: string;
  // What crosses the screen.
  scene?: Scene;
  // What the card itself does, or the whole table when `movesTable` is set.
  moves?: Keyframe[];
  movesTable?: boolean;
  duration?: number;
};

// The cards that hide something, by card id. The rest turn over as usual.
export const SURPRISES: Record<number, SurpriseInfo> = {
  0: {
    caption: 'Whoops, mind the cliff! The little dog says leap anyway.',
    scene: 'dog',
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
  6: { caption: 'Ooh la la. Love is in the air, and possibly in your hair.', scene: 'hearts' },
  10: {
    caption: 'Round and round it goes. No refunds.',
    moves: [{ transform: 'rotate(0deg)' }, { transform: 'rotate(1080deg)' }],
    duration: 2400,
  },
  12: {
    caption: 'Just hanging out. Everything looks different from down here.',
    moves: [
      { transformOrigin: '50% 0' },
      { transformOrigin: '50% 0', transform: 'rotate(24deg)', offset: 0.15 },
      { transformOrigin: '50% 0', transform: 'rotate(-19deg)', offset: 0.35 },
      { transformOrigin: '50% 0', transform: 'rotate(13deg)', offset: 0.55 },
      { transformOrigin: '50% 0', transform: 'rotate(-7deg)', offset: 0.75 },
      { transformOrigin: '50% 0' },
    ],
    duration: 3200,
  },
  13: { caption: 'Don’t panic! This one is about change. See? Butterflies.', scene: 'butterflies' },
  16: {
    caption: 'Rumble, rumble. Everyone okay? Nothing you needed fell down.',
    scene: 'lightning',
    moves: [-9, 8, -7, 6, -4, 3, 0].map((x) => ({ transform: `translate(${x}px, ${Math.abs(x) / 2}px) rotate(${x / 12}deg)` })),
    movesTable: true,
    duration: 800,
  },
  17: { caption: 'Quick, make a wish!', scene: 'shootingStars' },
  18: { caption: 'Awoooooo! The moon heard you.', scene: 'moonrise' },
  19: { caption: 'Good morning, sunshine! Sunglasses recommended.', scene: 'sunrise' },
  21: { caption: 'You did it! The whole world is throwing you a party.', scene: 'confetti' },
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
