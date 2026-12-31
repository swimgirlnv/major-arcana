// Draws the cards into src/assets/cards. Run `node card-art/render.mjs` from
// major-arcana-frontend, with Playwright available; add file names to redraw only those.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DECK } from './cards.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('..', import.meta.url).pathname;
const out = process.env.OUT ?? `${root}src/assets/cards`;
const font = readFileSync(`${root}node_modules/@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff2`, 'base64');
const only = process.argv.slice(2);

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:Shrikhand;src:url(data:font/woff2;base64,${font})}</style><p style="font-family:Shrikhand">x</p>`);
await page.evaluate(() => document.fonts.ready);
for (const { file, svg } of DECK) {
  if (only.length && !only.some((name) => file.includes(name))) continue;
  // The font goes inside the picture, because pictures can't use the page's fonts.
  const source = svg().replace(/(<svg[^>]*>)/, `$1<style>@font-face{font-family:Shrikhand;src:url(data:font/woff2;base64,${font})}</style>`);
  const url = await page.evaluate(async (text) => {
    const img = new Image();
    img.src = `data:image/svg+xml,${encodeURIComponent(text)}`;
    await img.decode();
    await new Promise((done) => setTimeout(done, 60));
    const canvas = Object.assign(document.createElement('canvas'), { width: 760, height: 1304 });
    canvas.getContext('2d').drawImage(img, 0, 0, 760, 1304);
    return canvas.toDataURL('image/webp', 0.86);
  }, source);
  writeFileSync(`${out}/${file}.webp`, Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
