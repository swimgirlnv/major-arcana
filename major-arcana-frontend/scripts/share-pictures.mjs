// Draws the pictures that chat apps show under a link to the site, and saves
// them in public. vite.config.ts says which page uses which.
//
//   node scripts/share-pictures.mjs
//
// They have no words but the logo, because Messages shows the title underneath and
// Apple advises against text in the picture. Needs Playwright, which isn't a dependency of the site.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('..', import.meta.url));

const url = (file, type) =>
  `data:image/${type};base64,${readFileSync(join(root, 'src/assets', file)).toString('base64')}`;
const waves = url('waves.webp', 'webp');
const logo = url('logo.webp', 'webp');
const stripes = url('stripes.svg', 'svg+xml');
const back = url('card-back.webp', 'webp');
const card = (name) => url(`cards/${name}.webp`, 'webp');

// x is the middle of the card and y its top, on a 1200 x 630 picture.
const drawCard = ({ image, x, y, turn = 0, width = 300 }) =>
  `<img class="card" src="${image}" style="left:${x - width / 2}px;top:${y}px;width:${width}px;rotate:${turn}deg">`;

const PICTURES = {
  'share-home.jpg': {
    ground: `url(${waves}) center / cover`,
    cards: [
      { image: card('18-the-moon'), x: 190, y: 58, turn: -8, width: 290 },
      { image: card('19-the-sun'), x: 1010, y: 58, turn: 8, width: 290 },
    ],
    logo: true,
  },
  'share-invite.jpg': {
    ground: `url(${waves}) center / cover`,
    cards: [
      { image: card('06-the-lovers'), x: 290, y: 90, turn: -10, width: 320 },
      { image: card('19-the-sun'), x: 910, y: 90, turn: 10, width: 320 },
      { image: card('00-the-fool'), x: 600, y: 52, width: 340 },
    ],
  },
  'share-spread.jpg': {
    ground: '#ffb52e',
    cards: [
      { image: back, x: 110, y: 150, turn: -5, width: 280 },
      { image: card('17-the-star'), x: 355, y: 118, turn: 3, width: 280 },
      { image: back, x: 600, y: 150, turn: -2, width: 280 },
      { image: card('18-the-moon'), x: 845, y: 118, turn: 4, width: 280 },
      { image: back, x: 1090, y: 150, turn: -4, width: 280 },
    ],
  },
  'share-friend.jpg': {
    ground: '#7fcbc2',
    cards: [
      { image: card('19-the-sun'), x: 415, y: 76, turn: 7, width: 350 },
      { image: card('18-the-moon'), x: 785, y: 76, turn: -7, width: 350 },
    ],
  },
  'share-group.jpg': {
    ground: '#ff9e5f',
    cards: [
      { image: card('07-the-chariot'), x: 180, y: 130, turn: -9, width: 300 },
      { image: card('08-strength'), x: 1020, y: 130, turn: 9, width: 300 },
      { image: card('21-the-world'), x: 455, y: 112, turn: -3, width: 300 },
      { image: back, x: 750, y: 112, turn: 4, width: 300 },
    ],
  },
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [file, { ground, cards, logo: hasLogo }] of Object.entries(PICTURES)) {
  await page.setContent(`
    <style>
      body { position: relative; height: 630px; margin: 0; overflow: hidden; background: ${ground}; }
      .card { position: absolute; border-radius: 18px; box-shadow: 9px 9px 0 #4a3b3a; }
      .stripes { position: absolute; inset: auto 0 0; height: 168px; background: url("${stripes}") center bottom / 360px 168px repeat-x; }
      .logo { position: absolute; inset: 85px 0 auto; width: 460px; margin: auto; padding: 18px; background: #fbf3e1;
              border: 6px solid #4a3b3a; border-radius: 60px; box-shadow: 14px 14px 0 #4a3b3a; box-sizing: border-box; }
    </style>
    ${cards.map(drawCard).join('')}
    ${hasLogo ? '' : '<div class="stripes"></div>'}
    ${hasLogo ? `<img class="logo" src="${logo}">` : ''}`);
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await page.screenshot({ path: join(root, 'public', file), type: 'jpeg', quality: 86 });
}
await browser.close();
