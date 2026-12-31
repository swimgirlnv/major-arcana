import logoUrl from './assets/logo.webp';
import { ALL_CARDS } from './minorCards';

export type Poster = {
  title: string;
  date: Date;
  cards: { id: number; reversed: boolean }[];
  // The heading for each card, in the same order as `cards`.
  positions: string[];
  // Left out unless the person chose to show it.
  question?: string;
  // One line of the reading, and who said it. Without it, the poster shows a
  // keyword from each card.
  line?: string;
  reader?: string;
  look: PosterLook;
};

const CREAM = '#fbf3e1';
const PAPER = '#fffaf0';
const INK = '#3f3130';
const BARK = '#4a3b3a';
const ORANGE = '#f25c2a';
const PEACH = '#ff9e5f';
const GOLD = '#ffb52e';
const MINT = '#b0e1cd';
const TURQUOISE = '#7fcbc2';
const BLUE = '#275c7b';

// The colors of the swirl behind the cards, in turn, and of its sparkles.
export const LOOKS = {
  sunshine: { name: 'Sunshine', swirl: [GOLD, PEACH, CREAM, ORANGE], sparkle: PAPER },
  lagoon: { name: 'Lagoon', swirl: [TURQUOISE, MINT, CREAM, GOLD], sparkle: PAPER },
  midnight: { name: 'Midnight', swirl: [BLUE, '#1f4a66', BARK, '#1f4a66'], sparkle: GOLD },
};

export type PosterLook = keyof typeof LOOKS;

export const LOOK_KEYS = Object.keys(LOOKS) as PosterLook[];

// The size that fits both a chat and an Instagram post.
export const POSTER_WIDTH = 1080;
export const POSTER_HEIGHT = 1350;

const MIDDLE = POSTER_WIDTH / 2;
const CARD_RATIO = 326 / 190;
const DISPLAY = "'Shrikhand', Georgia, serif";
const BODY = "'DM Sans Variable', sans-serif";

type Context = CanvasRenderingContext2D;

// The person's birth chart can color a reading, so a line that mentions it
// would give away when they were born.
const BIRTH_DETAILS =
  /\b(aries|taurus|taurean|gemini|cancer|cancerian|leo|virgo|libra|libran|scorpio|sagittarius|sagittarian|capricorn|aquarius|aquarian|pisces|piscean|ascendant|rising|zodiac|horoscope|natal|birth\w*|born|(sun|moon|star) signs?|your (sun|moon|chart))\b/i;

// The sentences of a reading that suit a poster.
export function posterLines(reading: string): string[] {
  // Ends a sentence at a full stop, along with any closing quote after it.
  const sentences = reading.match(/[^.!?\n]+(?:[.!?]+["”’)]*(?!\s|$)[^.!?\n]*)*[.!?]+["”’)]*/g) ?? [];
  return sentences
    .map((line) => line.trim())
    .filter((line) => line.length >= 30 && line.length <= 190 && !BIRTH_DETAILS.test(line));
}

const images = new Map<string, Promise<HTMLImageElement>>();

// Loads a picture that the canvas may be saved with. The host of a picture on
// another site has to allow that, which Imgur does.
function loadImage(src: string): Promise<HTMLImageElement> {
  let image = images.get(src);
  if (!image) {
    image = new Promise((resolve, reject) => {
      const element = new Image();
      element.crossOrigin = 'anonymous';
      element.onload = () => resolve(element);
      element.onerror = () => {
        images.delete(src);
        reject(new Error(`Could not load ${src.slice(0, 100)}`));
      };
      element.src = src;
    });
    images.set(src, image);
  }
  return image;
}

// Returns null when there is no picture, so that the card gets drawn instead.
async function loadCard(id: number): Promise<HTMLImageElement | null> {
  try {
    const image = await loadImage(ALL_CARDS[id].image);
    // Imgur answers for a removed picture with a wide "not available" one.
    return image.naturalHeight > image.naturalWidth ? image : null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

function wrap(ctx: Context, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (let word of text.split(/[ \n\t]+/).filter(Boolean)) {
    if (line && ctx.measureText(`${line} ${word}`).width <= width) {
      line = `${line} ${word}`;
      continue;
    }
    if (line) lines.push(line);
    // Breaks up a word that is wider than the poster.
    while (ctx.measureText(word).width > width) {
      let end = word.length - 1;
      while (end > 1 && ctx.measureText(word.slice(0, end)).width > width) end--;
      lines.push(word.slice(0, end));
      word = word.slice(end);
    }
    line = word;
  }
  if (line) lines.push(line);
  // A no-break space has done its job by now, and is too wide in the display font.
  return lines.map((each) => each.replace(/\u00a0/g, ' '));
}

type FittedText = { lines: string[]; size: number; font: string; lineHeight: number; height: number };

// Finds the largest size at which the text fits, and leaves that font set.
function fit(
  ctx: Context,
  text: string,
  font: (size: number) => string,
  sizes: { max: number; min: number },
  box: { width: number; height: number },
  spacing = 1.25,
): FittedText {
  for (let size = sizes.max; ; size -= 2) {
    ctx.font = font(size);
    const lines = wrap(ctx, text, box.width);
    const height = lines.length * size * spacing;
    // Shrinks rather than break up a long word.
    const whole = text.split(' ').every((word) => ctx.measureText(word).width <= box.width);
    if ((whole && height <= box.height) || size <= sizes.min) {
      return { lines, size, font: ctx.font, lineHeight: size * spacing, height };
    }
  }
}

// Draws centered lines, with the top of the first one at `top`.
function drawLines(ctx: Context, text: FittedText, top: number, color: string) {
  ctx.font = text.font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  text.lines.forEach((line, i) => ctx.fillText(line, 0, top + (i + 0.5) * text.lineHeight));
}

function drawSwirl(ctx: Context, colors: string[], centerY: number) {
  const rays = 20;
  const reach = 1200;
  const bend = (r: number) => 0.55 * Math.sin(r / 190) + r / 1500;
  const edge = (ray: number, r: number) => {
    const angle = (ray / rays) * Math.PI * 2 + bend(r);
    return [MIDDLE + Math.cos(angle) * r, centerY + Math.sin(angle) * r] as const;
  };
  for (let ray = 0; ray < rays; ray++) {
    ctx.beginPath();
    for (let r = 0; r <= reach; r += 12) ctx.lineTo(...edge(ray, r));
    // Reaches a little under the next ray, so no gap shows between them.
    for (let r = reach; r >= 0; r -= 12) ctx.lineTo(...edge(ray + 1.05, r));
    ctx.fillStyle = colors[ray % colors.length];
    ctx.fill();
  }
}

// The worn-print flecks of the wave artwork, the same on every poster.
function drawFlecks(ctx: Context) {
  let seed = 22;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = 'rgb(255 250 240 / 0.55)';
  for (let i = 0; i < 260; i++) {
    ctx.beginPath();
    ctx.ellipse(random() * POSTER_WIDTH, random() * POSTER_HEIGHT, 1 + random() * 3, 1 + random() * 1.5, random() * 3, 0, 7);
    ctx.fill();
  }
}

function drawSparkle(ctx: Context, x: number, y: number, size: number, color: string) {
  const waist = size * 0.16;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  for (const [cx, cy, px, py] of [[1, -1, 1, 0], [1, 1, 0, 1], [-1, 1, -1, 0], [-1, -1, 0, -1]]) {
    ctx.quadraticCurveTo(x + cx * waist, y + cy * waist, x + px * size, y + py * size);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = BARK;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fill();
}

// The title in the logo's lettering: cream on a deep brown shadow. Returns the
// bottom of the title.
function drawTitle(ctx: Context, title: string): number {
  const font = (size: number) => `${size}px ${DISPLAY}`;
  // One line leaves the most room for the cards, unless it would be small.
  const oneLine = fit(ctx, title, font, { max: 136, min: 92 }, { width: 815, height: 140 }, 0.98);
  const text = oneLine.lines.length === 1
    ? oneLine
    : fit(ctx, title, font, { max: 128, min: 60 }, { width: 800, height: 250 }, 0.98);
  ctx.font = text.font;
  ctx.save();
  ctx.translate(MIDDLE, 62 + text.height / 2);
  ctx.rotate(-0.05);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  const each = (draw: (line: string, y: number) => void) =>
    text.lines.forEach((line, i) => draw(line, (i + 0.5) * text.lineHeight - text.height / 2));

  ctx.strokeStyle = BARK;
  ctx.lineWidth = 26;
  for (let depth = 16; depth >= 0; depth -= 2) each((line, y) => ctx.strokeText(line, depth, y + depth));
  ctx.fillStyle = ORANGE;
  each((line, y) => ctx.fillText(line, 6, y + 6));
  ctx.fillStyle = CREAM;
  each((line, y) => ctx.fillText(line, 0, y));
  ctx.restore();
  return 62 + text.height + 30;
}

// Stands in for a card whose picture is missing.
function drawCardFace(ctx: Context, name: string, width: number, height: number) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(-width / 2, 0, width, height);
  [ORANGE, PEACH, GOLD, TURQUOISE].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, height * 0.42, width * (0.44 - i * 0.075), Math.PI, 0);
    ctx.lineTo(width * (0.44 - i * 0.075), height);
    ctx.lineTo(-width * (0.44 - i * 0.075), height);
    ctx.fill();
  });
  drawSparkle(ctx, 0, height * 0.45, width * 0.17, PAPER);
  ctx.fillStyle = CREAM;
  ctx.fillRect(-width / 2, height * 0.72, width, height * 0.28);
  const box = { width: width * 0.88, height: height * 0.22 };
  const text = fit(ctx, name, (size) => `${size}px ${DISPLAY}`, { max: Math.round(width * 0.17), min: 8 }, box, 1.1);
  drawLines(ctx, text, height * 0.86 - text.height / 2, INK);
}

// Draws a card around x = 0, with its top at y = 0.
function drawCard(ctx: Context, image: HTMLImageElement | null, card: Poster['cards'][number], width: number) {
  const height = width * CARD_RATIO;
  const outline = Math.max(3, width * 0.026);
  const shape = () => {
    ctx.beginPath();
    ctx.roundRect(-width / 2, 0, width, height, width * 0.065);
  };
  ctx.save();
  ctx.translate(width * 0.04, width * 0.04);
  shape();
  ctx.fillStyle = BARK;
  ctx.fill();
  ctx.lineWidth = outline;
  ctx.strokeStyle = BARK;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  shape();
  ctx.clip();
  if (card.reversed) {
    ctx.translate(0, height);
    ctx.rotate(Math.PI);
  }
  if (image) ctx.drawImage(image, -width / 2, 0, width, height);
  else drawCardFace(ctx, ALL_CARDS[card.id].name, width, height);
  ctx.restore();

  shape();
  ctx.lineWidth = outline;
  ctx.strokeStyle = BARK;
  ctx.stroke();
}

// The card's name on a small plate, with its top at y = 0.
function drawPlate(ctx: Context, position: string, name: string, reversed: boolean, width: number) {
  const small = [position, reversed ? 'reversed' : ''];
  const text = fit(ctx, name, (size) => `${size}px ${DISPLAY}`, { max: 30, min: 18 }, { width: width - 24, height: 64 }, 1.08);
  const above = small[0] ? 26 : 0;
  const below = small[1] ? 26 : 0;
  const height = text.height + above + below + 18;
  ctx.beginPath();
  ctx.roundRect(-width / 2, 0, width, height, 18);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = BARK;
  ctx.stroke();
  drawLines(ctx, text, 9 + above, INK);
  ctx.font = `700 21px ${BODY}`;
  if (above) ctx.fillText(small[0], 0, 9 + above / 2 + 2);
  if (below) ctx.fillText(small[1], 0, 9 + above + text.height + below / 2 - 1);
}

const PLATE_HEIGHT = 124;

// Up to five cards fan out in one row, with their names. More go in plain rows.
function drawCards(
  ctx: Context,
  { cards, positions }: Poster,
  pictures: (HTMLImageElement | null)[],
  top: number,
  bottom: number,
) {
  const count = cards.length;
  if (count <= 5) {
    const spacing = Math.min(330, 1010 / count);
    const drop = (offset: number) => offset * offset * 9;
    const tallest = bottom - top - PLATE_HEIGHT - drop((count - 1) / 2);
    const width = Math.min(count === 1 ? 330 : 300, spacing - 10, tallest / CARD_RATIO);
    const free = tallest - width * CARD_RATIO;
    const showPositions = positions.every((position) => position.length <= 16);
    cards.forEach((card, i) => {
      const offset = i - (count - 1) / 2;
      ctx.save();
      ctx.translate(MIDDLE + offset * Math.min(spacing, width + 40), top + free / 2 + drop(offset));
      ctx.rotate(offset * 0.045);
      drawCard(ctx, pictures[i], card, width);
      ctx.translate(0, width * CARD_RATIO - 14);
      drawPlate(ctx, showPositions ? positions[i] : '', ALL_CARDS[card.id].name, card.reversed, Math.max(width - 12, 184));
      ctx.restore();
    });
    return;
  }

  // The number of rows that gives the biggest cards.
  const gap = 18;
  const layouts = [2, 3, 4].map((rows) => {
    const columns = Math.ceil(count / rows);
    const width = Math.min(
      (980 - gap * (columns - 1)) / columns,
      (bottom - top - gap * (rows - 1)) / rows / CARD_RATIO,
    );
    return { rows, columns, width };
  });
  const { rows, columns, width } = layouts.reduce((best, layout) => (layout.width > best.width ? layout : best));
  const height = width * CARD_RATIO;
  const start = top + (bottom - top - rows * height - (rows - 1) * gap) / 2;
  cards.forEach((card, i) => {
    const row = Math.floor(i / columns);
    const inRow = Math.min(columns, count - row * columns);
    ctx.save();
    ctx.translate(MIDDLE + ((i % columns) - (inRow - 1) / 2) * (width + gap), start + row * (height + gap));
    drawCard(ctx, pictures[i], card, width);
    ctx.restore();
  });
}

// The site's wave stripes, with the cream panel under them.
function drawPanel(ctx: Context, top: number) {
  const wave = (y: number) => {
    ctx.beginPath();
    for (let x = -20; x <= POSTER_WIDTH + 20; x += 10) ctx.lineTo(x, y + 24 * Math.sin((x / POSTER_WIDTH) * Math.PI * 4));
  };
  wave(top + 60);
  ctx.lineTo(POSTER_WIDTH + 20, POSTER_HEIGHT);
  ctx.lineTo(-20, POSTER_HEIGHT);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.lineWidth = 15;
  [BARK, ORANGE, PEACH, GOLD, CREAM, TURQUOISE].forEach((color, i) => {
    wave(top + i * 13);
    ctx.strokeStyle = color;
    ctx.stroke();
  });
}

function drawWords(ctx: Context, { cards, question, line, reader }: Poster, top: number, bottom: number) {
  const width = 880;
  const blocks: { text: FittedText; color: string; gap: number }[] = [];
  const add = (text: FittedText, color: string, gap = 0) => blocks.push({ text, color, gap });
  const display = (size: number) => `${size}px ${DISPLAY}`;
  const label = (text: string) => fit(ctx, text, (size) => `700 ${size}px ${BODY}`, { max: 25, min: 25 }, { width, height: 40 });
  let room = bottom - top;

  if (question) {
    add(label('I asked'), INK);
    const box = { width, height: 124 };
    const asked = fit(ctx, question, (size) => `500 ${size}px ${BODY}`, { max: 36, min: 20 }, box);
    add(asked, INK, 26);
    room -= asked.height + 60;
  }
  if (line) {
    const said = fit(ctx, `“${line.replace(/^["“]|["”]$/g, '')}”`, display, { max: 52, min: 26 }, { width, height: room - 42 });
    add(said, INK, 8);
    if (reader) add(label(reader), '#b03a10');
  } else {
    add(label(cards.length === 1 ? 'My card says' : 'My cards say'), INK);
    const words = cards.map(({ id, reversed }) => {
      const card = ALL_CARDS[id];
      const [word] = (reversed ? card.reverse : card.upright).split(',');
      return word[0].toUpperCase() + word.slice(1);
    });
    add(fit(ctx, words.map((word) => word.replace(/ /g, '\u00a0')).join('\u00a0✦ '), display, { max: 52, min: 22 }, { width, height: room - 34 }), INK);
  }

  let y = top + (bottom - top - blocks.reduce((sum, { text, gap }) => sum + text.height + gap, 0)) / 2;
  ctx.save();
  ctx.translate(MIDDLE, 0);
  for (const { text, color, gap } of blocks) {
    drawLines(ctx, text, y, color);
    y += text.height + gap;
  }
  ctx.restore();
}

function drawFooter(ctx: Context, logo: HTMLImageElement, date: Date) {
  const top = POSTER_HEIGHT - 74;
  ctx.fillStyle = BARK;
  ctx.fillRect(0, top, POSTER_WIDTH, 74);
  const height = 128;
  ctx.drawImage(logo, 34, POSTER_HEIGHT - height - 10, (height * logo.naturalWidth) / logo.naturalHeight, height);
  ctx.fillStyle = CREAM;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `32px ${DISPLAY}`;
  ctx.fillText('majorarcana.net', 190, top + 38);
  ctx.textAlign = 'right';
  ctx.font = `500 25px ${BODY}`;
  const day = date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  ctx.fillText(day, POSTER_WIDTH - 44, top + 38);
}

export async function drawPoster(poster: Poster): Promise<Blob> {
  const [logo, pictures] = await Promise.all([
    loadImage(logoUrl),
    Promise.all(poster.cards.map(({ id }) => loadCard(id))),
    // A canvas doesn't wait for fonts, so an unloaded one would be missing.
    document.fonts.load(`40px ${DISPLAY}`),
    document.fonts.load(`700 25px ${BODY}`),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot draw the poster');

  const look = LOOKS[poster.look];
  const panelTop = poster.question ? 820 : 890;
  drawSwirl(ctx, look.swirl, 540);
  drawFlecks(ctx);
  const titleBottom = drawTitle(ctx, poster.title);
  for (const [x, y, size] of [[84, 92, 40], [1000, 80, 30], [1016, 260, 44], [54, 270, 24]]) {
    drawSparkle(ctx, x, y, size, look.sparkle);
  }
  drawPanel(ctx, panelTop);
  drawCards(ctx, poster, pictures, titleBottom + 14, panelTop - 6);
  drawWords(ctx, poster, panelTop + 100, POSTER_HEIGHT - 112);
  drawFooter(ctx, logo, poster.date);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not save the poster'))), 'image/png'),
  );
}
