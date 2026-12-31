import { CSSProperties, PointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import cardBack from '../assets/card-back.webp';
import { CARDS, DrawnCard, drawCards } from '../cards';
import { playSound } from '../sounds';
import './ShuffleRitual.css';

type Props = {
  // What each card stands for, in the order they are picked.
  positions: string[];

  // Called once with the picked cards, in the same order as positions.
  onDeal: (cards: DrawnCard[]) => void;
}

type Phase = 'shuffle' | 'cut' | 'stack' | 'pick' | 'dealt';
type Place = { x: number; y: number; r: number; scale?: number; z: number };
type LooseCard = { x: number; y: number; r: number; vx: number; vy: number; vr: number };

const DECK_SIZE = CARDS.length;
const TABLE_HEIGHT = 420;
const SLOT = { width: 46, height: 79, gap: 10, y: 152 };
// Used when the slots don't fit in one row, as on a phone.
const SMALL_SLOT = { width: 38, height: 65, gap: 8 };

// Where the three piles of the cut start in the deck.
const PILE_STARTS = [0, 8, 15];

// How far the pointer has to swirl, in pixels, before the deck counts as mixed.
const MIXED_DISTANCE = 1100;
const AUTO_SWIRL_MS = 1900;

// A swirl makes one sliding sound for each stretch this long, in pixels.
const SLIDE_SOUND_DISTANCE = 260;
const SLIDE_SOUND_GAP_MS = 140;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Positions are measured from the middle of the table.
const toTransform = ({ x, y, r, scale = 1 }: Omit<Place, 'z'>) =>
  `translate(${x}px, ${y}px) rotate(${r}deg) scale(${scale})`;

const cardSize = (tableWidth: number) => (tableWidth >= 700 ? { width: 84, height: 144 } : { width: 62, height: 106 });

const pileOf = (i: number) => PILE_STARTS.filter((start) => start <= i).length - 1;
const pileGap = (tableWidth: number) => Math.min(tableWidth / 3.3, 180);

// Card 0 is on top.
const stacked = (i: number): Place => ({ x: -i * 0.4, y: i * 0.6 - 6, r: ((i * 7) % 5) - 2, z: DECK_SIZE - i });

function fanned(i: number, tableWidth: number): Place {
  const { width, height } = cardSize(tableWidth);
  const top = -TABLE_HEIGHT / 2 + height / 2 + 18;

  if (tableWidth >= 700) {
    const angle = ((i / (DECK_SIZE - 1)) * 2 - 1) * 22;
    const radians = (angle * Math.PI) / 180;
    const radius = (tableWidth - width - 70) / 2 / Math.sin((22 * Math.PI) / 180);
    return { x: Math.sin(radians) * radius, y: top + radius * (1 - Math.cos(radians)), r: angle, z: i };
  }

  // Three rows on a phone, so that each card shows enough to tap.
  const row = pileOf(i);
  const column = i - PILE_STARTS[row];
  const inRow = (PILE_STARTS[row + 1] ?? DECK_SIZE) - PILE_STARTS[row];
  const step = (tableWidth - width - 24) / 7;
  const offset = column - (inRow - 1) / 2;
  return { x: offset * step, y: top + row * 58 + Math.abs(offset) * 1.5, r: offset * 1.5, z: i };
}

// Where each picked card goes, in one row or two.
function slotPlace(slot: number, slots: number, tableWidth: number) {
  if (slots * (SLOT.width + SLOT.gap) <= tableWidth) {
    return { ...SLOT, x: (slot - (slots - 1) / 2) * (SLOT.width + SLOT.gap) };
  }
  const columns = Math.ceil(slots / 2);
  // Smaller still for a lot of cards on a phone.
  const fit = Math.min(1, (tableWidth - 16) / (columns * (SMALL_SLOT.width + SMALL_SLOT.gap)));
  const width = SMALL_SLOT.width * fit;
  const height = SMALL_SLOT.height * fit;
  const gap = SMALL_SLOT.gap * fit;
  const row = Math.floor(slot / columns);
  const inRow = row ? slots - columns : columns;
  return { width, height, x: ((slot % columns) - (inRow - 1) / 2) * (width + gap), y: row ? 169 : 97 };
}

function ShuffleRitual({ positions, onDeal }: Props) {
  const [phase, setPhase] = useState<Phase>('shuffle');
  const [deck, setDeck] = useState(() => drawCards(DECK_SIZE));
  const [picked, setPicked] = useState<number[]>([]);
  const [topPile, setTopPile] = useState(0);
  const [isMixed, setIsMixed] = useState(false);
  const [tableWidth, setTableWidth] = useState(340);

  const tableRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // The swirl moves cards on every frame, so it writes to the page directly
  // instead of going through state.
  const loose = useRef<LooseCard[]>([]);
  const frame = useRef(0);
  const lastTime = useRef(0);
  const swirled = useRef(0);
  const lastSlide = useRef({ swirled: 0, time: 0 });
  const autoSwirl = useRef<{ elapsed: number; x: number; y: number } | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const table = tableRef.current!;
    const observer = new ResizeObserver(() => setTableWidth(table.clientWidth));
    observer.observe(table);
    setTableWidth(table.clientWidth);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  useEffect(() => {
    if (phase === 'stack') {
      const timer = setTimeout(() => setPhase('pick'), 750);
      return () => clearTimeout(timer);
    }
    if (phase === 'dealt') {
      const timer = setTimeout(() => onDeal(picked.map((i) => deck[i])), 1000);
      return () => clearTimeout(timer);
    }
  }, [phase, picked, deck, onDeal]);

  // The button that led to these steps is gone, so keep the keyboard's place.
  useEffect(() => {
    if (phase === 'cut' || phase === 'pick') headingRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const looseCards = () => {
    if (!loose.current.length) {
      loose.current = deck.map((_, i) => ({ ...stacked(i), vx: 0, vy: 0, vr: 0 }));
    }
    return loose.current;
  };

  const showLooseCards = () => looseCards().forEach((card, i) => {
    const element = cardRefs.current[i];
    if (element) element.style.transform = toTransform(card);
  });

  // Drags the cards near a point along with it.
  const stir = (x: number, y: number, dx: number, dy: number) => {
    const reach = 150;
    const distance = Math.hypot(dx, dy);
    for (const card of looseCards()) {
      const fromX = card.x - x;
      const fromY = card.y - y;
      const pull = Math.max(0, 1 - Math.hypot(fromX, fromY) / reach);
      const push = pull * (0.1 + Math.random() * 0.3);
      card.vx += dx * push + (Math.random() - 0.5) * distance * pull * 0.35;
      card.vy += dy * push + (Math.random() - 0.5) * distance * pull * 0.35;
      card.vr += ((fromX * dy - fromY * dx) / reach) * pull * 0.12 + (Math.random() - 0.5) * distance * pull * 0.1;
    }
    swirled.current += distance;
    if (swirled.current > MIXED_DISTANCE) setIsMixed(true);

    const now = performance.now();
    if (swirled.current - lastSlide.current.swirled > SLIDE_SOUND_DISTANCE && now - lastSlide.current.time > SLIDE_SOUND_GAP_MS) {
      lastSlide.current = { swirled: swirled.current, time: now };
      playSound('slide', 0.5);
    }
  };

  const tick = (time: number) => {
    // Counted in 60ths of a second, so it feels the same on faster screens.
    const step = Math.min((time - lastTime.current) / (1000 / 60), 3);
    lastTime.current = time;

    const auto = autoSwirl.current;
    if (auto) {
      auto.elapsed += step * (1000 / 60);
      const turn = (auto.elapsed / AUTO_SWIRL_MS) * Math.PI * 6;
      const x = Math.cos(turn) * Math.min(tableWidth * 0.26, 170);
      const y = Math.sin(turn) * 95;
      stir(x, y, x - auto.x, y - auto.y);
      autoSwirl.current = auto.elapsed < AUTO_SWIRL_MS ? { ...auto, x, y } : null;
      if (!autoSwirl.current) setIsMixed(true);
    }

    const size = cardSize(tableWidth);
    const maxX = tableWidth / 2 - size.width / 2 - 8;
    const maxY = TABLE_HEIGHT / 2 - size.height / 2 - 8;
    const friction = Math.pow(0.9, step);
    let isMoving = Boolean(autoSwirl.current);
    for (const card of looseCards()) {
      card.x += card.vx * step;
      card.y += card.vy * step;
      card.r += card.vr * step;
      card.vx *= friction;
      card.vy *= friction;
      card.vr *= friction;
      if (Math.abs(card.x) > maxX) {
        card.x = Math.sign(card.x) * maxX;
        card.vx *= -0.5;
      }
      if (Math.abs(card.y) > maxY) {
        card.y = Math.sign(card.y) * maxY;
        card.vy *= -0.5;
      }
      if (Math.abs(card.vx) + Math.abs(card.vy) + Math.abs(card.vr) > 0.05) isMoving = true;
    }
    showLooseCards();
    frame.current = isMoving ? requestAnimationFrame(tick) : 0;
  };

  const startMoving = () => {
    if (frame.current) return;
    lastTime.current = performance.now();
    frame.current = requestAnimationFrame(tick);
  };

  // With animations turned off, one swirl changes the pile once, without motion.
  const scatter = () => {
    const size = cardSize(tableWidth);
    for (const card of looseCards()) {
      card.x = (Math.random() - 0.5) * (tableWidth - size.height - 16);
      card.y = (Math.random() - 0.5) * (TABLE_HEIGHT - size.height - 30);
      card.r = Math.random() * 360;
    }
    showLooseCards();
    setIsMixed(true);
    playSound('slide');
  };

  const pointerPosition = (event: PointerEvent) => {
    const box = tableRef.current!.getBoundingClientRect();
    return { x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2 };
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (phase !== 'shuffle' || pointer.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { id: event.pointerId, ...pointerPosition(event) };
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (phase !== 'shuffle' || pointer.current?.id !== event.pointerId || prefersReducedMotion()) return;
    const { x, y } = pointerPosition(event);
    stir(x, y, x - pointer.current.x, y - pointer.current.y);
    pointer.current = { id: event.pointerId, x, y };
    startMoving();
  };

  const handlePointerEnd = (event: PointerEvent) => {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    if (phase === 'shuffle' && prefersReducedMotion()) scatter();
  };

  const swirlForMe = () => {
    if (prefersReducedMotion()) {
      scatter();
    } else if (!autoSwirl.current) {
      autoSwirl.current = { elapsed: 0, x: Math.min(tableWidth * 0.26, 170), y: 0 };
      startMoving();
    }
  };

  const stopMoving = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    autoSwirl.current = null;
    pointer.current = null;
  };

  const stackDeck = () => {
    stopMoving();
    setDeck(drawCards(DECK_SIZE));
    setPhase('cut');
    playSound('place');
  };

  const cutDeck = (pile: number) => {
    const start = PILE_STARTS[pile];
    setDeck([...deck.slice(start), ...deck.slice(0, start)]);
    setTopPile(pile);
    setPhase('stack');
    playSound('shuffle');
  };

  const pick = (i: number) => {
    if (phase !== 'pick' || picked.includes(i)) return;
    navigator.vibrate?.(12);
    playSound('place');
    const next = [...picked, i];
    setPicked(next);
    if (next.length === positions.length) setPhase('dealt');
  };

  // Deals whatever is still missing from the top of the deck.
  const dealForMe = () => {
    stopMoving();
    const rest = deck.map((_, i) => i).filter((i) => !picked.includes(i));
    setPicked([...picked, ...rest].slice(0, positions.length));
    playSound('shuffle');
    setPhase('dealt');
  };

  const place = (i: number): Place => {
    if (phase === 'shuffle') return stacked(i);
    if (phase === 'cut') {
      const pile = pileOf(i);
      return { ...stacked(i), x: (pile - 1) * pileGap(tableWidth) - (i - PILE_STARTS[pile]) * 0.6 };
    }
    // Card i is still drawn in its old pile here, so lift the chosen pile on top.
    if (phase === 'stack') return { ...stacked(i), z: DECK_SIZE - i + (pileOf(i) === topPile ? DECK_SIZE : 0) };

    const slot = picked.indexOf(i);
    if (slot === -1) return fanned(i, tableWidth);
    const { x, y, width } = slotPlace(slot, positions.length, tableWidth);
    return {
      x,
      y,
      r: 0,
      scale: width / cardSize(tableWidth).width,
      z: DECK_SIZE + slot,
    };
  };

  const isPicking = phase === 'pick' || phase === 'dealt';
  const size = cardSize(tableWidth);

  const [heading, hint] = {
    shuffle: isMixed
      ? ['Nicely mixed', 'Keep swirling as long as you like, then stack the deck.']
      : ['Swirl the deck', 'Drag around the table to mix the cards.'],
    cut: ['Cut the deck', 'Choose the pile that goes on top.'],
    stack: ['Cut the deck', 'Putting the deck back together.'],
    pick: [`Pick card ${picked.length + 1} of ${positions.length}`, positions[picked.length]],
    dealt: ['Those are your cards', 'Now let’s turn them over.'],
  }[phase];

  return (
    <section className="ritual" aria-label="Shuffle and pick your cards">
      <div className="ritual-prompt" aria-live="polite">
        <h2 ref={headingRef} tabIndex={-1}>{heading}</h2>
        <p>{hint}</p>
      </div>

      <div
        ref={tableRef}
        className={`ritual-table ${phase}`}
        style={{ '--card-width': `${size.width}px`, '--card-height': `${size.height}px`, height: TABLE_HEIGHT } as CSSProperties}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        {isPicking && positions.map((_, slot) => {
          const { x, y, width, height } = slotPlace(slot, positions.length, tableWidth);
          return (
            <span
              key={slot}
              className={`ritual-slot ${slot === picked.length ? 'next' : ''}`}
              style={{
                top: `calc(50% - ${height / 2}px)`,
                left: `calc(50% - ${width / 2}px)`,
                width,
                height,
                fontSize: Math.min(20.8, width * 0.55),
                transform: toTransform({ x, y, r: 0 }),
              }}
              aria-hidden="true"
            >
              {slot + 1}
            </span>
          );
        })}

        {deck.map((_, i) => {
          const { z, ...rest } = place(i);
          const slot = picked.indexOf(i);
          return (
            <button
              key={i}
              ref={(element) => { cardRefs.current[i] = element; }}
              type="button"
              className={`ritual-card ${slot === -1 ? '' : 'picked'}`}
              style={{
                transform: toTransform(rest),
                zIndex: z,
                transitionDelay: phase === 'pick' && !picked.length ? `${i * 18}ms` : undefined,
              }}
              disabled={!isPicking}
              aria-hidden={!isPicking}
              aria-disabled={slot !== -1}
              aria-label={slot === -1 ? `Face-down card ${i + 1} of ${DECK_SIZE}` : `Picked for: ${positions[slot]}`}
              onClick={() => pick(i)}
            >
              <img src={cardBack} alt="" draggable={false} />
            </button>
          );
        })}

        {phase === 'cut' && PILE_STARTS.map((_, pile) => (
          <button
            key={pile}
            type="button"
            className="ritual-pile"
            style={{ transform: toTransform({ x: (pile - 1) * pileGap(tableWidth), y: 0, r: 0 }) }}
            aria-label={`${['Left', 'Middle', 'Right'][pile]} pile`}
            onClick={() => cutDeck(pile)}
          />
        ))}
      </div>

      <div className="ritual-actions">
        {phase === 'shuffle' && (
          <button type="button" className="groovy-button" onClick={isMixed ? stackDeck : swirlForMe}>
            {isMixed ? 'Stack the deck' : 'Swirl it for me'}
          </button>
        )}
        {phase !== 'dealt' && (
          <button type="button" className="text-link" onClick={dealForMe}>
            {picked.length ? 'Pick the rest for me' : 'Skip this and deal my cards'}
          </button>
        )}
      </div>
    </section>
  );
}

export default ShuffleRitual;
