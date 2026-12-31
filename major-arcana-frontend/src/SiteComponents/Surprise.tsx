import { CSSProperties, ReactNode, useEffect, useState } from 'react';
import { onSurprise, Scene, SURPRISES } from '../surprises';
import './Surprise.css';

const SHOWN_MS = 6000;
const COLORS = ['var(--orange)', 'var(--peach)', 'var(--gold)', 'var(--mint)', 'var(--turquoise)', 'var(--blue)'];

const HEART = <path d="M50 88C10 58 8 34 20 22s25-6 30 8c5-14 18-20 30-8s10 36-30 66Z" />;
const BUTTERFLY = (
  <>
    <path d="M48 50C36 18 8 12 8 32s18 26 38 22C22 60 20 86 34 86s16-20 16-32c0 12 2 32 16 32s12-26-12-32c20 4 38-2 38-22S64 18 52 50Z" />
    <path d="M50 44v28M49 42 40 28M51 42l9-14" fill="none" />
  </>
);
const CONFETTI = <path d="M20 30 76 18l8 52-56 12Z" />;
const STAR = <path d="m50 8 12 30 30 12-30 12-12 30-12-30L8 50l30-12Z" />;

const PIECES: Partial<Record<Scene, { shape: ReactNode; count: number }>> = {
  hearts: { shape: HEART, count: 18 },
  butterflies: { shape: BUTTERFLY, count: 14 },
  confetti: { shape: CONFETTI, count: 36 },
  shootingStars: { shape: STAR, count: 9 },
};

// Spreads the pieces out evenly, and staggers them enough to look random.
function pieceStyle(i: number, count: number) {
  const wobble = (i * 0.618) % 1;
  return {
    '--x': `${((i + 0.5) / count) * 100}%`,
    '--size': `${22 + ((i * 0.37) % 1) * 26}px`,
    '--delay': `${wobble * 1.6}s`,
    '--drift': `${(((i * 0.77) % 1) - 0.5) * 160}px`,
    fill: COLORS[i % COLORS.length],
  } as CSSProperties;
}

const DOG = (
  <svg className="surprise-dog" viewBox="0 0 200 130">
    <path d="M44 62Q22 58 20 34" fill="none" />
    <path className="back-legs" d="M56 80 46 116M70 84l4 32" fill="none" />
    <path className="front-legs" d="M116 84l-4 32M128 78l14 36" fill="none" />
    <path d="M42 70q0-20 24-20h48l18-26q8-10 22-4l22 12q6 6-2 12l-22 6-12 24q-8 18-28 18H64q-22 0-22-22Z" fill="var(--paper)" />
    <path d="M138 22q-16-4-18 22 12 4 20-10Z" fill="var(--orange)" />
    <path d="M118 52q12 10 26 6" fill="none" stroke="var(--turquoise)" />
    <circle cx="152" cy="30" r="2" />
    <circle cx="177" cy="36" r="3" />
  </svg>
);

function SceneArt({ scene }: { scene: Scene }) {
  if (scene === 'dog') return DOG;
  if (scene === 'moonrise') return <><span className="surprise-night" /><span className="surprise-moon" /></>;
  if (scene === 'sunrise') return <span className="surprise-sun" />;
  if (scene === 'lightning') {
    return (
      <svg className="surprise-bolt" viewBox="0 0 100 200">
        <path d="M62 6 14 108h30L30 194l56-112H54Z" fill="var(--gold)" />
      </svg>
    );
  }
  const { shape, count } = PIECES[scene]!;
  return Array.from({ length: count }, (_, i) => (
    <svg key={i} className="surprise-piece" viewBox="0 0 100 100" style={pieceStyle(i, count)}>{shape}</svg>
  ));
}

// Shows what a card was hiding, over whichever page it was turned on. With
// animations turned off, only the caption appears.
function Surprise() {
  const [shown, setShown] = useState<{ cardId: number; time: number } | null>(null);

  useEffect(() => onSurprise((cardId) => setShown({ cardId, time: Date.now() })), []);

  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(null), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [shown]);

  const surprise = shown && SURPRISES[shown.cardId];

  return (
    <div className="surprise">
      {surprise?.scene && (
        <div key={shown!.time} className={`surprise-scene ${surprise.scene}`} aria-hidden="true">
          <SceneArt scene={surprise.scene} />
        </div>
      )}
      <p role="status">{surprise && <span key={shown!.time}>{surprise.caption}</span>}</p>
    </div>
  );
}

export default Surprise;
