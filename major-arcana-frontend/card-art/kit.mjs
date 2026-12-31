// Shapes shared by all the cards. Every card is drawn on a 380 x 652 canvas;
// the picture sits above the name bar, which starts at y = 548.
export const C = {
  cream: '#fbf3e1', paper: '#fffaf0', bark: '#4a3b3a', orange: '#e2562a', peach: '#ff9e5f',
  gold: '#ffb52e', mint: '#b0e1cd', turq: '#7fcbc2', blue: '#275c7b', night: '#1d4560',
};
export const SKIN = { light: '#f7cfa6', tan: '#e0a070', brown: '#a9673f', deep: '#7d4a35' };

const JOIN = 'stroke-linejoin="round" stroke-linecap="round"';
const r2 = (n) => Math.round(n * 100) / 100;
const polar = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return `${r2(cx + r * Math.sin(a))} ${r2(cy - r * Math.cos(a))}`;
};

export const path = (d, fill = 'none', w = 6, stroke = C.bark) =>
  `<path d="${d}" fill="${fill}"${w ? ` stroke="${stroke}" stroke-width="${w}" ${JOIN}` : ''}/>`;
export const flat = (d, fill) => path(d, fill, 0);
export const ink = (d, w = 4, stroke = C.bark) => path(d, 'none', w, stroke);
export const circle = (x, y, r, fill = 'none', w = 6, stroke = C.bark) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${w ? ` stroke="${stroke}" stroke-width="${w}"` : ''}/>`;
export const ellipse = (x, y, rx, ry, fill, w = 6, stroke = C.bark) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${stroke}" stroke-width="${w}"` : ''}/>`;
export const rect = (x, y, w, h, fill, sw = 6, rx = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw ? ` stroke="${C.bark}" stroke-width="${sw}" stroke-linejoin="round"` : ''}/>`;
export const at = (x, y, body, { s = 1, r = 0, flip = false } = {}) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})">${body}</g>`;
export const mirror = (body) => `${body}<g transform="translate(380 0) scale(-1 1)">${body}</g>`;

let clips = 0;
export const clip = (d, body) => {
  const id = `clip${clips++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
};
// A shape filled with other drawing, then outlined.
export const filled = (d, fill, body, w = 6) => flat(d, fill) + clip(d, body) + ink(d, w);

export const bg = (fill) => rect(0, 0, 380, 560, fill, 0);

// Rounded tubes for arms, legs and fingers. Drawing every outline first makes
// overlapping tubes read as one shape.
export const tubes = (list, fill, edge = 5) =>
  list.map(([d, w]) => ink(d, w + edge * 2)).join('') + list.map(([d, w, c]) => ink(d, w, c ?? fill)).join('');

export const rays = (cx, cy, n, colors, { r = 700, turn = 0 } = {}) =>
  Array.from({ length: n }, (_, i) => {
    const step = 360 / n;
    return flat(`M${cx} ${cy}L${polar(cx, cy, r, turn + i * step)}L${polar(cx, cy, r, turn + (i + 1) * step + 0.2)}Z`, colors[i % colors.length]);
  }).join('');

// Rays that swirl like the logo's.
export const swirl = (cx, cy, n, colors, { r = 640, bend = 55, turn = 0, w = 0 } = {}) =>
  Array.from({ length: n }, (_, i) => {
    const step = 360 / n;
    const [a, b] = [turn + i * step, turn + (i + 1) * step];
    const d = `M${cx} ${cy}Q${polar(cx, cy, r * 0.5, a + bend)} ${polar(cx, cy, r, a)}L${polar(cx, cy, r * 1.3, a + step / 2)}L${polar(cx, cy, r, b)}Q${polar(cx, cy, r * 0.5, b + bend)} ${cx} ${cy}Z`;
    return path(d, colors[i % colors.length], w);
  }).join('');

export const rings = (cx, cy, r, step, colors) =>
  colors.map((c, i) => circle(cx, cy, r - i * step, c, 0)).join('');

export const arches = (cx, cy, r, step, colors, bottom = 560) =>
  colors.map((c, i) => {
    const q = r - i * step;
    return flat(`M${cx - q} ${bottom}V${cy}a${q} ${q} 0 0 1 ${q * 2} 0V${bottom}Z`, c);
  }).join('');

// Stacked wavy stripes, filling everything below y.
export const waves = (y, colors, { step = 22, amp = 26, len = 190, shift = 0, w = 0 } = {}) =>
  colors.map((c, i) => {
    let d = `M${-len + shift} ${y + i * step}`;
    for (let x = -len + shift, up = 1; x < 400 + len; x += len / 2, up = -up) {
      d += `q${len / 4} ${-amp * up} ${len / 2} 0`;
    }
    return path(`${d}V600H${-len + shift}Z`, c, w);
  }).join('');

// Parallel ribbons following one path; widest color first.
export const ribbon = (d, width, colors, edge = 5) =>
  (edge ? ink(d, width + edge * 2) : '') + colors.map((c, i) => ink(d, width * (1 - i / colors.length), c)).join('');

export const sparkle = (x, y, r, fill = C.cream, w = 0) =>
  path(`M${x} ${y - r}Q${x + r * 0.1} ${y - r * 0.1} ${x + r * 0.72} ${y}Q${x + r * 0.1} ${y + r * 0.1} ${x} ${y + r}Q${x - r * 0.1} ${y + r * 0.1} ${x - r * 0.72} ${y}Q${x - r * 0.1} ${y - r * 0.1} ${x} ${y - r}Z`, fill, w);

export const star = (x, y, n, R, r, fill, w = 6, turn = 0) =>
  path(`M${Array.from({ length: n * 2 }, (_, i) => polar(x, y, i % 2 ? r : R, turn + (i * 180) / n)).join('L')}Z`, fill, w);

export const flower = (x, y, r, petal = C.cream, middle = C.gold, n = 8, w = 4) => {
  const petals = Array.from({ length: n }, (_, i) =>
    `<ellipse cx="${x}" cy="${y - r * 0.62}" rx="${r2((r * 2.1) / n)}" ry="${r2(r * 0.42)}" fill="${petal}" stroke="${C.bark}" stroke-width="${w}" transform="rotate(${r2((i * 360) / n)} ${x} ${y})"/>`).join('');
  return petals + circle(x, y, r2(r * 0.34), middle, w);
};

export const leaf = (x, y, len, deg, fill = C.turq, w = 4) =>
  at(x, y, path(`M0 0C${len * 0.3} ${-len * 0.38} ${len * 0.75} ${-len * 0.3} ${len} 0C${len * 0.75} ${len * 0.3} ${len * 0.3} ${len * 0.38} 0 0Z`, fill, w) + ink(`M${len * 0.15} 0H${len * 0.7}`, w * 0.6), { r: deg });

export const cloud = (x, y, s, fill = C.cream) =>
  at(x, y, path('M-58 18a20 20 0 0 1 4-39a30 30 0 0 1 54-14a24 24 0 0 1 42 12a21 21 0 0 1 14 41Z', fill, 5), { s });

export const crescent = (x, y, r, fill = C.gold, deg = 0, w = 6) =>
  at(x, y, path(`M${r2(r * 0.35)} ${r2(-r * 0.94)}A${r} ${r} 0 1 0 ${r2(r * 0.35)} ${r2(r * 0.94)}A${r2(r * 0.98)} ${r2(r * 0.98)} 0 0 1 ${r2(r * 0.35)} ${r2(-r * 0.94)}Z`, fill, w), { r: deg });

// A face about 72 wide and 92 tall, looking straight out.
export const face = (x, y, { s = 1, r = 0, skin = SKIN.tan, eyes = 'closed', shadow = C.turq, lips = C.orange, cheeks = C.orange, smile = false, neck = true } = {}) => {
  const one = eyes === 'closed'
    ? flat('M-26 -4Q-15 -20 -5 -4Q-15 5 -26 -4Z', shadow) + ink('M-26 -4Q-15 7 -5 -4', 3.5) + ink('M-25 -1l-4 5M-19 2l-2 6M-12 2l1 6', 2.5)
    : path('M-27 -3Q-15 -17 -5 -3Q-15 8 -27 -3Z', C.paper, 3) + circle(-15.5, -4, 5.4, C.blue, 0) + circle(-15.5, -4, 2.6, C.bark, 0) + ink('M-28 -5Q-15 -20 -5 -5', 4);
  const side = one + ink('M-27 -19Q-17 -27 -6 -20', 3.5) + `<circle cx="-21" cy="15" r="7" fill="${cheeks}" opacity="0.45"/>`;
  return at(x, y,
    (neck ? path('M-13 28V72H13V28Z', skin, 6) + `<path d="M-10 40Q0 58 10 40V50Q0 66 -10 50Z" fill="${C.bark}" opacity="0.25"/>` : '')
    + path('M-35 -18C-35 -52 35 -52 35 -18C37 16 18 47 0 47C-18 47 -37 16 -35 -18Z', skin, 6)
    + side + `<g transform="scale(-1 1)">${side}</g>` + ink('M1 -6Q-7 11 2 13', 3)
    + (smile ? path('M-14 22Q0 26 14 22Q8 37 0 37Q-8 37 -14 22Z', C.paper, 3.5)
      : path('M-11 26Q-5 19 0 23Q5 19 11 26Q0 37 -11 26Z', lips, 2.5) + ink('M-11 26Q0 29 11 26', 2)), { s, r });
};

const speckles = (seed) => {
  let n = seed * 7919 + 13;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  let out = '';
  for (let i = 0; i < 90; i++) {
    const [x, y, k] = [next() * 380, next() * 548, 0.6 + next() * 1.5];
    out += `<path d="M${r2(x)} ${r2(y)}l${r2(k * 1.4)} ${r2(-k)} ${r2(k)} ${r2(k * 1.3)} ${r2(-k * 1.8)} ${r2(k * 0.8)}Z"/>`;
  }
  return `<g fill="${C.cream}" opacity="0.6">${out}</g>`;
};

// The frame, number and name around a picture.
export const card = (id, numeral, name, art) => {
  const size = Math.min(45, 322 / (name.length * 0.585));
  const text = 'text-anchor="middle" font-family="Shrikhand"';
  const tab = 34 + numeral.length * 7;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 652" width="760" height="1304">
${clip('M0 0H380V548H0Z', art + speckles(id + 1))}
<rect y="542" width="380" height="110" fill="${C.bark}"/>
<path d="M12 552H368" stroke="${C.orange}" stroke-width="5"/><path d="M12 560H368" stroke="${C.gold}" stroke-width="5"/><path d="M12 568H368" stroke="${C.turq}" stroke-width="5"/>
<text x="190" y="${r2(605 + size * 0.34)}" font-size="${r2(size)}" fill="${C.cream}" ${text}>${name}</text>
<path d="M${190 - tab} 0H${190 + tab}V24Q${190 + tab} 52 ${190 + tab - 28} 52H${190 - tab + 28}Q${190 - tab} 52 ${190 - tab} 24Z" fill="${C.bark}"/>
<text x="190" y="41" font-size="29" fill="${C.cream}" ${text}>${numeral}</text>
<path d="M0 0H380V652H0ZM28 12A16 16 0 0 0 12 28V624A16 16 0 0 0 28 640H352A16 16 0 0 0 368 624V28A16 16 0 0 0 352 12Z" fill="${C.bark}" fill-rule="evenodd"/>
</svg>`;
};
