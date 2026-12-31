// Puts the border, number, name and wavy stripes on the painted cards, and saves
// them in src/assets/cards. The Major Arcana are also saved in src/assets/cards/small,
// for the places where many of them show at once.
//
//   node scripts/frame-cards.mjs <folder of paintings>
//
// Paintings are 2:3, named 00-the-fool to 21-the-world, plus wands, cups, swords
// and pentacles, which each cover a whole suit. Missing ones are skipped. Needs
// Playwright, which isn't a dependency of the site.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));
const source = process.argv[2];
const out = join(root, 'src/assets/cards');

const MAJORS = [
  ['0', 'The Fool'], ['I', 'The Magician'], ['II', 'The High Priestess'], ['III', 'The Empress'],
  ['IV', 'The Emperor'], ['V', 'The Hierophant'], ['VI', 'The Lovers'], ['VII', 'The Chariot'],
  ['VIII', 'Strength'], ['IX', 'The Hermit'], ['X', 'Wheel of Fortune'], ['XI', 'Justice'],
  ['XII', 'The Hanged Man'], ['XIII', 'Death'], ['XIV', 'Temperance'], ['XV', 'The Devil'],
  ['XVI', 'The Tower'], ['XVII', 'The Star'], ['XVIII', 'The Moon'], ['XIX', 'The Sun'],
  ['XX', 'Judgment'], ['XXI', 'The World'],
];
const RANKS = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];
const SUITS = ['Wands', 'Cups', 'Swords', 'Pentacles'];
const slug = (name) => name.toLowerCase().replaceAll(' ', '-');

const cards = [
  ...MAJORS.map(([label, name], id) => {
    const file = `${String(id).padStart(2, '0')}-${slug(name)}`;
    return { painting: file, file, label, name, width: 760 };
  }),
  ...SUITS.flatMap((suit) => RANKS.map((rank, i) => ({
    painting: slug(suit),
    file: slug(`${rank} of ${suit}`),
    label: i > 0 && i < 10 ? String(i + 1) : rank,
    name: `${rank} of ${suit}`,
    width: 570,
  }))),
];

const read = (path) => readFileSync(path).toString('base64');
const font = read(join(root, 'node_modules/@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff2'));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:Shrikhand;src:url(data:font/woff2;base64,${font})}</style>`);

mkdirSync(join(out, 'small'), { recursive: true });
const paintings = new Map();
for (const card of cards) {
  const path = ['jpeg', 'jpg', 'png', 'webp'].map((type) => join(source, `${card.painting}.${type}`)).find(existsSync);
  if (!path) {
    console.log(`No painting for ${card.name}`);
    continue;
  }
  if (!paintings.has(path)) paintings.set(path, read(path));
  const type = path.endsWith('g') && !path.endsWith('png') ? 'jpeg' : path.split('.').pop();
  const urls = await page.evaluate(async ({ painting, label, name, width }) => {
    await document.fonts.load('40px Shrikhand');
    const image = new Image();
    image.src = painting;
    await image.decode();

    // Drawn on a 380 x 652 card, twice the size cards have on the site.
    const canvas = Object.assign(document.createElement('canvas'), { width, height: Math.round((width * 652) / 380) });
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.scale(canvas.width / 380, canvas.height / 652);
    const [bark, cream] = ['#4a3b3a', '#fbf3e1'];

    ctx.fillStyle = bark;
    ctx.fillRect(0, 0, 380, 652);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(12, 12, 356, 628, 16);
    ctx.clip();
    ctx.fillStyle = cream;
    ctx.fillRect(0, 0, 380, 652);
    const scale = Math.max(356 / image.width, 534 / image.height);
    const [w, h] = [image.width * scale, image.height * scale];
    ctx.drawImage(image, 12 + (356 - w) / 2, 12 + (534 - h) / 2, w, h);

    // The stripes from src/assets/stripes.svg, with the name below.
    const wave = (y) => {
      ctx.beginPath();
      ctx.moveTo(-5, y);
      ctx.bezierCurveTo(40, y - 18, 80, y - 18, 125, y);
      ctx.bezierCurveTo(170, y + 18, 210, y + 18, 255, y);
      ctx.bezierCurveTo(300, y - 18, 340, y - 18, 385, y);
    };
    wave(545);
    ctx.lineTo(385, 652);
    ctx.lineTo(-5, 652);
    ctx.fill();
    ctx.lineWidth = 7;
    [bark, '#f25c2a', '#ff9e5f', '#ffb52e', cream, '#7fcbc2'].forEach((color, i) => {
      wave(527 + i * 6.3);
      ctx.strokeStyle = color;
      ctx.stroke();
    });
    ctx.restore();

    const write = (text, y, size, room, color) => {
      ctx.font = `${size}px Shrikhand`;
      const fit = Math.min(1, room / ctx.measureText(text).width);
      ctx.font = `${size * fit}px Shrikhand`;
      ctx.fillStyle = color;
      const box = ctx.measureText(text);
      ctx.fillText(text, 190 - (box.actualBoundingBoxRight - box.actualBoundingBoxLeft) / 2, y - (size * (1 - fit)) / 3);
      return box.width;
    };
    write(name, 622, 44, 320, '#3f3130');

    ctx.font = '23px Shrikhand';
    const tab = ctx.measureText(label).width / 2 + 17;
    ctx.fillStyle = bark;
    ctx.beginPath();
    ctx.roundRect(190 - tab, -20, tab * 2, 62, 16);
    ctx.fill();
    write(label, 32, 23, 200, cream);
    const small = Object.assign(document.createElement('canvas'), { width: 360, height: 618 });
    const smallCtx = small.getContext('2d');
    smallCtx.imageSmoothingQuality = 'high';
    smallCtx.drawImage(canvas, 0, 0, 360, 618);
    return [canvas, small].map((size) => size.toDataURL('image/webp', 0.84));
  }, { ...card, painting: `data:image/${type};base64,${paintings.get(path)}` });
  const save = (path, url) => writeFileSync(join(out, path), Buffer.from(url.split(',')[1], 'base64'));
  save(`${card.file}.webp`, urls[0]);
  if (/^\d/.test(card.file)) save(`small/${card.file}.webp`, urls[1]);
}
await browser.close();
