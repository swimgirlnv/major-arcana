import { C, SKIN, path, flat, ink, circle, ellipse, rect, at, mirror, clip, filled, bg, tubes, rays, swirl, rings, arches, waves, ribbon, sparkle, star, flower, leaf, cloud, crescent, face, card } from './kit.mjs';

const twin = (body) => `${body}<g transform="scale(-1 1)">${body}</g>`;
const range = (n) => Array.from({ length: n }, (_, i) => i);

const horseHead =
    mirror(path('M168 490C150 480 144 464 148 452C162 454 174 466 178 480Z', C.paper, 5))
    + path('M160 490C162 472 218 472 220 490C221 510 212 526 214 542C212 566 168 566 166 542C168 526 159 510 160 490Z', C.paper)
    + path('M172 474C170 492 180 506 192 516C196 504 210 492 206 472Q190 462 172 474Z', C.gold, 4) + mirror(circle(171, 507, 4.5, C.bark, 0)) + mirror(ellipse(181, 540, 3, 4.5, C.bark, 0));

const wheat = (x, y, deg = 0) => at(x, y, ink('M0 0V-62', 4) + [-56, -44, -32].map((h) => leaf(0, h, 17, -40, C.gold, 3) + leaf(0, h, 17, 220, C.gold, 3)).join('') + leaf(0, -58, 18, -90, C.gold, 3), { r: deg });

const infinity = (y) => {
  const d = `M190 ${y}C170 ${y - 26} 142 ${y - 16} 142 ${y}S170 ${y + 26} 190 ${y}S238 ${y - 16} 238 ${y}S210 ${y + 26} 190 ${y}Z`;
  return ink(d, 18) + ink(d, 9, C.gold);
};

// Long hair hanging behind a face at 190,208.
const longHair = (fill, stripes = []) => path('M190 144C142 144 138 200 142 236C144 264 130 286 134 326H246C250 286 236 264 238 236C242 200 238 144 190 144Z', fill)
  + mirror(stripes.map((c, i) => ink(`M${154 - i * 2} ${196 + i * 26}C${150 - i * 2} 240 ${146 + i * 5} 270 ${144 + i * 8} 318`, 6, c)).join(''));
const fringe = (fill) => path('M190 160C160 156 148 180 150 214C164 204 182 192 190 172C198 192 216 204 230 214C232 180 220 156 190 160Z', fill, 5);

const gown = (fill) => path('M148 278C108 296 96 370 74 500C130 540 250 540 306 500C284 370 272 296 232 278C214 296 166 296 148 278Z', fill);

// Feathers in colored bands. Drawn for the left side, joined at 0,0.
const wing = (colors = [C.orange, C.peach, C.gold, C.cream]) => {
  const d = 'M6 -6C-14 -62 -70 -104 -140 -112Q-152 -92 -138 -76Q-154 -58 -136 -42Q-148 -22 -126 -8Q-134 14 -110 24Q-112 46 -86 50Q-82 70 -56 68Q-24 74 6 40Z';
  return filled(d, colors[0], colors.slice(1).map((c, i) => ellipse(10, 14, 128 - i * 38, 108 - i * 32, c, 4)).join(''));
};

const heart = (x, y, s, fill, w = 5) => at(x, y, path('M0 38C-52 6 -44 -34 -20 -34C-8 -34 0 -24 0 -16C0 -24 8 -34 20 -34C44 -34 52 6 0 38Z', fill, w / s), { s });

// The four suits, as on the minor cards; each is about 100 tall around 0,0.
const cup = path('M-39 -46H39C39 -8 25 14 0 14S-39 -8 -39 -46Z', C.gold, 7) + path('M0 14V38M-25 50C-21 40 -11 38 0 38S21 40 25 50Z', C.gold, 7) + at(0, -18, path('M0 18C-26 2 -18 -14 -8 -14C-3 -14 0 -9 0 -6C0 -9 3 -14 8 -14C18 -14 26 2 0 18Z', C.orange, 4));
const sword = path('M0 -88L13 -66V22H-13V-66Z', C.paper, 6) + ink('M0 -62V8', 3) + path('M-34 22H34V34H-34Z', C.orange, 6) + path('M-7 34H7V58H-7Z', C.peach, 6) + circle(0, 65, 9, C.gold, 6);
const wand = ink('M0 50V-40', 18) + ink('M0 50V-40', 8, C.orange) + path('M0 -40C-14 -50 -12 -64 2 -78C16 -64 14 -48 0 -40Z', C.gold, 6) + leaf(4, 0, 26, -30, C.turq, 5) + leaf(-4, 20, 26, 210, C.turq, 5);
const pentacle = circle(0, 0, 46, C.gold, 7) + star(0, 0, 5, 34, 14, C.paper, 5);

const mane = (r, n, fill) => range(n).map((i) => at(0, 0, ellipse(0, -r, 15, 27, fill, 5), { r: (i * 360) / n })).join('');
const lion = (x, y, s) => at(x, y, mane(68, 16, C.orange) + mane(50, 14, C.peach) + twin(circle(-38, -36, 15, C.gold, 6) + circle(-38, -36, 6, C.orange, 0))
  + path('M-44 -14C-44 -54 44 -54 44 -14C48 18 26 50 0 50S-48 18 -44 -14Z', C.gold, 6)
  + twin(ink('M-30 -8Q-20 -18 -10 -8', 5) + path('M0 14C-6 6 -28 8 -28 24C-28 38 -8 38 0 28Z', C.cream, 4) + circle(-18, 22, 2, C.bark, 0) + circle(-13, 28, 2, C.bark, 0))
  + path('M-11 2H11Q8 14 0 16Q-8 14 -11 2Z', C.bark, 3) + ink('M0 14V28', 4), { s });
const bull = (x, y, s) => at(x, y, twin(path('M-14 -26C-40 -22 -52 -40 -42 -58C-34 -42 -20 -44 -6 -34Z', C.cream, 6) + ellipse(-36, -12, 15, 8, C.peach, 6))
  + path('M-26 -26C-32 14 -20 46 0 46S32 14 26 -26Q0 -42 -26 -26Z', '#a9673f', 6) + ellipse(0, 32, 22, 15, C.peach, 6) + twin(circle(-8, 31, 3, C.bark, 0) + circle(-13, -4, 4.5, C.bark, 0)) + star(0, -18, 4, 10, 4, C.cream, 0), { s });
const eagle = (x, y, s, flip = false) => at(x, y, path('M-34 46C-46 0 -34 -42 4 -44C28 -44 38 -28 36 -12L28 12C24 24 30 36 36 46Z', C.paper, 6)
  + path('M30 -18C50 -18 60 2 48 20C44 8 34 6 22 8Z', C.gold, 6) + circle(14, -16, 5, C.bark, 0) + ink('M0 -28L22 -26', 5) + ink('M-26 14Q-16 22 -8 14M-22 32Q-12 40 -2 32M-4 22Q4 30 14 22', 4, C.turq), { s, flip });
const angel = (x, y, s) => at(x, y, circle(0, -6, 52, C.gold, 6) + path('M-40 34C-50 -10 -44 -50 0 -52C44 -50 50 -10 40 34Z', C.orange, 6), { s }) + face(x, y, { s: s * 0.86, skin: SKIN.light, neck: false });

function fool() {
  const dog = path('M0 0C-4 -22 8 -34 26 -30L58 -34C64 -52 74 -58 88 -56L96 -68 102 -52C116 -48 120 -40 116 -34L98 -30C94 -14 90 -8 84 -4L86 26H74L68 2 30 2 24 26H12L10 4Z', C.paper, 5)
    + path('M2 -8C-18 -10 -22 -28 -12 -38C-10 -26 0 -24 8 -26Z', C.paper, 5) + circle(97, -45, 3, C.bark, 0) + ink('M62 -34Q70 -22 84 -26', 6, C.orange);
  return bg(C.gold) + swirl(306, 112, 14, [C.gold, C.peach], { bend: 40 })
    + rings(306, 112, 66, 13, [C.orange, C.cream, C.gold]) + circle(306, 112, 66)
    + path('M0 410L60 330 104 380 160 300 226 390 290 330 380 420V560H0Z', C.turq) + flat('M60 330L84 358 66 366 54 354 38 360ZM160 300L188 338 168 336 154 350 134 336ZM290 330L318 357 298 362 284 352 268 351Z', C.cream)
    + path('M-10 440C60 424 150 428 246 440C268 444 262 466 246 476C256 500 232 520 236 560H-10Z', C.orange)
    + ink('M0 466C70 452 160 456 238 468', 10, C.peach) + ink('M0 490C70 476 150 480 226 490', 10, C.gold) + ink('M0 514C70 502 150 504 222 514', 10, C.cream) + ink('M0 538C70 528 150 530 218 538', 10, C.turq)
    // bindle
    + ink('M58 258L212 160', 13) + ink('M58 258L212 160', 5, C.peach)
    + path('M52 226C20 236 14 282 44 292C76 300 90 268 70 240C80 230 78 220 68 222C62 212 50 214 52 226Z', C.turq) + circle(38, 262, 6, C.cream, 0) + circle(58, 274, 5, C.orange, 0) + circle(56, 250, 5, C.gold, 0)
    // back leg, front leg
    + path('M142 326C136 366 112 396 92 422L138 438C158 410 176 378 184 336Z', C.blue)
    + path('M92 422L138 438 134 446 98 446C84 446 80 436 92 422Z', C.bark)
    + path('M156 326C176 362 188 384 204 404L190 430 246 422C238 386 222 356 206 322Z', C.blue)
    + path('M192 430L246 422C262 424 266 430 262 440L200 444Z', C.bark)
    + ink('M118 414L150 372M218 410L200 372', 4, C.turq)
    // tunic
    + filled('M150 212C140 256 132 300 126 336Q168 356 220 334C212 296 208 254 204 214Q178 200 150 212Z', C.orange,
      [[150, 250], [186, 240], [166, 286], [200, 290], [142, 318], [180, 326], [210, 326]].map(([x, y]) => flower(x, y, 13, C.cream, C.gold, 6, 0)).join(''))
    + ink('M138 294Q172 306 212 292', 8, C.gold)
    // near arm to the pole, far arm out with the rose
    + tubes([['M198 226Q236 244 268 226', 20]], C.cream) + circle(274, 222, 10, SKIN.brown, 5)
    + ink('M280 214L292 176', 4) + leaf(286, 196, 18, -10, C.mint, 3) + flower(294, 168, 17, C.paper, C.gold, 6, 3.5)
    + tubes([['M156 226Q134 262 112 232', 22]], C.cream) + circle(108, 227, 10, SKIN.brown, 5)
    // head, chin lifted
    + path('M164 188L160 216Q178 226 194 214L190 188Z', SKIN.brown)
    + path('M136 176C122 190 116 214 128 230C140 224 146 210 160 204L176 150Z', C.bark, 4)
    + path('M154 140C166 122 200 124 208 142C210 150 220 156 220 162C218 166 212 164 212 168C214 176 208 176 208 180C206 194 192 198 176 194C156 190 146 164 154 140Z', SKIN.brown)
    + ink('M190 158Q197 164 204 157', 3.5) + ink('M192 180Q200 183 206 178', 3) + `<circle cx="184" cy="172" r="7" fill="${C.orange}" opacity="0.5"/>`
    + path('M142 156C136 110 178 92 206 108C216 114 222 124 220 134C196 132 164 140 142 156Z', C.turq) + ink('M147 146C166 130 194 124 218 126', 6, C.gold)
    + flower(166, 122, 17, C.cream, C.orange, 8, 4)
    + at(26, 418, dog, { s: 0.72 })
    + sparkle(52, 98, 20) + sparkle(94, 142, 10) + sparkle(238, 74, 10);
}

function priestess() {
  const pillar = (x, fill, letter, tint) =>
    rect(x, 130, 62, 330, fill) + ink(`M${x + 14} 178V440M${x + 48} 178V440`, 4, tint)
    + path(`M${x - 8} 132C${x + 4} 116 ${x} 104 ${x - 2} 94H${x + 64}C${x + 62} 104 ${x + 58} 116 ${x + 70} 132Z`, C.gold) + ink(`M${x + 12} 98L${x + 10} 128M${x + 31} 98V128M${x + 50} 98L${x + 52} 128`, 4)
    + `<text x="${x + 31}" y="250" font-family="Shrikhand" font-size="44" text-anchor="middle" fill="${tint}">${letter}</text>`;
  const fruit = (x, y) => circle(x, y, 14, C.orange, 4) + path(`M${x - 5} ${y - 13}l-3 -9 8 4 8 -4 -3 9Z`, C.gold, 3) + [[-4, -2], [4, -2], [0, 5]].map(([a, b]) => circle(x + a, y + b, 2.4, C.cream, 0)).join('');
  return bg(C.blue) + arches(190, 210, 210, 20, [C.night, C.blue, C.turq, C.mint, C.cream, C.gold, C.peach])
    + rect(80, 200, 220, 300, C.peach, 0) + [[108, 214], [272, 214], [104, 270], [276, 270], [112, 326], [268, 326], [108, 382], [272, 382]].map(([x, y]) => fruit(x, y)).join('')
    + pillar(18, C.bark, 'B', C.cream) + pillar(300, C.cream, 'J', C.bark)
    + waves(462, [C.turq, C.cream, C.mint, C.turq], { step: 20, amp: 16, len: 150 })
    // veil and hair behind the face
    + path('M190 132C130 132 122 190 126 240C128 272 112 292 104 316H276C268 292 252 272 254 240C258 190 250 132 190 132Z', C.mint)
    + path('M190 146C144 146 144 200 146 236C146 260 140 280 136 300H244C240 280 234 260 234 236C236 200 236 146 190 146Z', C.bark, 0)
    // robe
    + path('M148 278C108 296 96 370 74 500C130 540 250 540 306 500C284 370 272 296 232 278C214 296 166 296 148 278Z', C.blue)
    + flat('M150 330C140 390 134 440 120 512Q140 520 160 522C164 450 166 400 168 340ZM230 330C240 390 246 440 260 512Q240 520 220 522C216 450 214 400 212 340Z', C.turq)
    + ink('M168 340C166 400 164 450 160 520M212 340C214 400 216 450 220 520M150 330C140 390 134 440 120 510M230 330C240 390 246 440 260 510', 4)
    // sleeves and scroll
    + face(190, 208, { skin: SKIN.brown })
    + path('M160 284Q190 312 220 284L228 292Q190 332 152 292Z', C.gold, 5)
    + rect(182, 326, 16, 46, C.cream, 4) + rect(168, 340, 44, 15, C.cream, 4) + flat('M184 336h12v24h-12Z', C.cream)
    + path('M122 396H258V438H122Z', C.cream) + ellipse(122, 417, 9, 24, C.gold) + ellipse(258, 417, 9, 24, C.gold)
    + `<text x="190" y="429" font-family="Shrikhand" font-size="26" letter-spacing="3" text-anchor="middle" fill="${C.bark}">TORA</text>`
    + mirror(path('M118 316C84 356 80 404 100 432C110 444 122 442 126 432L124 410C122 390 134 366 150 340Z', C.blue) + ink('M106 362Q96 392 106 418', 5, C.turq) + tubes([['M118 430L136 440', 10], ['M118 422L138 430', 9]], SKIN.brown, 4))
    // moon crown and the crescent at the feet
    + path('M150 156Q190 138 230 156L228 172Q190 156 152 172Z', C.gold, 5)
    + mirror(path('M160 146C140 130 138 106 152 90C150 110 160 124 176 132Z', C.cream, 5)) + circle(190, 122, 23, C.cream, 5) + `<circle cx="190" cy="122" r="13" fill="${C.gold}"/>`
    + crescent(190, 474, 46, C.gold, -90);
}

function theStar() {
  const small = [[62, 96, 21], [118, 62, 14], [318, 96, 21], [266, 62, 14], [48, 196, 17], [332, 196, 17], [92, 150, 12]];
  const jug = path('M-20 -8C-34 6 -30 40 -8 46H14C34 38 36 6 22 -8L16 -20 22 -32H-20L-14 -20Z', C.orange) + ink('M-27 14H29', 6, C.gold) + path('M24 -4C44 -2 42 28 28 28', 'none', 6);
  const stream = 'M52 352C28 384 78 412 50 444C32 464 56 484 42 512';
  const hair = 'M172 240C134 252 156 290 132 318C108 348 140 372 116 402C104 420 118 436 122 450';
  return bg(C.night) + rings(190, 140, 230, 26, [C.blue, C.night, C.blue, C.night, C.blue])
    + small.map(([x, y, r]) => star(x, y, 8, r, r * 0.42, C.cream, 0)).join('')
    + star(190, 142, 8, 88, 34, C.orange, 6, 22.5) + star(190, 142, 8, 88, 30, C.gold, 6) + circle(190, 142, 20, C.cream, 5)
    + path('M-10 366C60 322 110 352 190 344C270 352 320 322 390 366V560H-10Z', C.mint)
    // tree with the bird
    + ink('M330 372V290', 12) + ink('M330 372V292', 4, C.peach) + circle(330, 272, 24, C.turq) + at(-6, -24, path('M322 270C324 256 338 252 346 260L360 262 348 268C346 280 332 282 322 270L308 278Z', C.orange, 4) + circle(344, 262, 2.2, C.bark, 0))
    + waves(424, [C.turq, C.cream, C.turq, C.blue, C.turq, C.cream, C.blue], { step: 20, amp: 18, len: 180, w: 0 }) 
    // hair, body, arms
    + mirror(ribbon(hair, 44, [C.orange, C.peach, C.gold]))
    + path('M150 312C138 350 150 380 146 440C170 452 210 452 234 440C230 380 242 350 230 312Q190 290 150 312Z', SKIN.brown)
    + filled('M148 340C146 372 150 400 146 440C170 452 210 452 234 440C230 400 234 372 232 340Q212 356 190 340Q168 356 148 340Z', C.cream, ink('M130 384Q160 372 190 384T250 384', 9, C.orange) + ink('M130 402Q160 390 190 402T250 402', 9, C.gold) + ink('M130 420Q160 408 190 420T250 420', 9, C.turq))
    + mirror(ribbon(stream, 28, [C.turq, C.cream, C.blue], 5) + at(80, 322, jug, { r: -130, s: 0.9 }) + tubes([['M158 322Q128 350 104 328', 19]], SKIN.brown) + tubes([['M104 324L88 318', 9], ['M104 328L86 328', 9], ['M104 332L90 338', 8]], SKIN.brown, 4) + tubes([['M116 336L105 328', 13]], SKIN.brown, 0))
    + face(190, 258, { s: 0.92, skin: SKIN.brown })
    + path('M190 214C162 214 152 236 154 262C164 250 184 242 190 224C196 242 216 250 226 262C228 236 218 214 190 214Z', C.orange, 5) + ink('M160 246Q178 238 188 222M220 246Q202 238 192 222', 4, C.gold)
    + flower(160, 226, 13, C.cream, C.gold, 7, 3)
    + waves(438, [C.turq, C.cream, C.mint, C.turq, C.cream, C.blue, C.turq], { step: 18, amp: 18, len: 180, shift: 40 })
    + ink('M70 462Q84 454 98 462M282 462Q296 454 310 462', 4, C.cream)
    + flower(60, 522, 22, C.paper, C.gold, 8, 4) + flower(320, 522, 22, C.paper, C.gold, 8, 4);
}

function sun() {
  const ray = (i) => i % 2
    ? path('M-15 -92C-26 -116 6 -130 -8 -158C16 -144 26 -116 15 -92Z', C.orange, 5)
    : path('M-17 -92L0 -168 17 -92Z', C.gold, 5);
  const sunflower = (x, y, r) => flower(x, y, r, C.gold, C.bark, 12, 4) + circle(x, y, r * 0.2, C.orange, 0);
  return bg(C.turq) + swirl(190, 206, 20, [C.turq, C.cream], { bend: 30 })
    + range(16).map((i) => at(190, 206, ray(i), { r: i * 22.5, s: 0.86 })).join('')
    + circle(190, 206, 88, C.orange) + circle(190, 206, 76, C.gold, 0)
    + face(190, 202, { s: 1.32, skin: C.gold, eyes: 'open', smile: true, neck: false }).replace(/<path d="M-35 -18[^>]*>/, '')
    + waves(404, [C.peach, C.orange, C.gold, C.mint], { step: 20, amp: 22, len: 380, w: 5 })
    + rect(-10, 462, 400, 100, C.cream) + ink('M0 494H380M0 526H380M50 464V492M140 464V492M240 464V492M330 464V492M95 496V524M285 496V524M190 496V524M50 528V560M140 528V560M240 528V560M330 528V560', 4)
    + [[58, 408, 38], [322, 408, 38]].map(([x, y, r]) => ink(`M${x} ${y}V474`, 14) + ink(`M${x} ${y}V474`, 5, C.turq) + leaf(x, y + 54, 26, -20) + leaf(x, y + 60, 26, 200) + sunflower(x, y, r)).join('')
    // the child, arms up on a white horse
    + path('M112 560C108 500 130 462 190 462C250 462 272 500 268 560Z', C.paper)
    + tubes([['M172 412Q146 396 140 362', 16], ['M208 412Q234 396 240 362', 16]], SKIN.brown)
    + path('M168 402Q190 392 212 402L222 470Q190 482 158 470Z', C.orange) + flower(190, 434, 14, C.cream, C.gold, 7, 0)
    + circle(190, 366, 35, C.bark, 6) + face(190, 374, { s: 0.6, skin: SKIN.brown, smile: true, neck: false })
    + flower(170, 340, 12, C.cream, C.gold, 7, 3) + flower(190, 334, 12, C.gold, C.orange, 7, 3) + flower(210, 340, 12, C.cream, C.gold, 7, 3)
    + horseHead;
}

function magician() {
  return bg(C.peach) + swirl(190, 200, 18, [C.gold, C.peach], { bend: 25 }) + rings(190, 204, 106, 15, [C.orange, C.cream, C.turq])
    + longHair(C.bark) + gown(C.cream) + path('M160 290Q190 316 220 290L214 440H166Z', C.paper, 5) + ink('M160 372Q190 384 220 372', 12) + ink('M160 372Q190 384 220 372', 5, C.turq)
    + path('M148 278C108 296 96 370 74 500L152 520C164 440 166 350 164 288Z', C.orange) + path('M232 278C272 296 284 370 306 500L228 520C216 440 214 350 216 288Z', C.orange)
    + face(190, 208, { skin: SKIN.light, eyes: 'open' }) + fringe(C.bark) + ink('M154 186Q190 164 226 186', 14) + ink('M154 186Q190 164 226 186', 6, C.cream)
    + infinity(118)
    + tubes([['M142 310Q86 284 88 208', 34]], C.orange) + tubes([['M88 206V190', 20]], SKIN.light) + ink('M88 98V222', 17) + ink('M88 98V222', 8, C.cream) + circle(88, 98, 9, C.gold, 5) + circle(88, 224, 9, C.gold, 5)
    + tubes([['M76 192H100', 8], ['M76 202H100', 8]], SKIN.light, 3) + sparkle(88, 66, 22)
    + tubes([['M238 310Q302 330 312 382', 34]], C.orange) + tubes([['M313 396V404', 18], ['M313 404V428', 8]], SKIN.light)
    + mirror(leaf(24, 34, 34, 60) + leaf(56, 24, 30, 30) + leaf(20, 66, 30, 80) + flower(30, 34, 24, C.orange, C.gold, 8, 4) + flower(24, 84, 16, C.cream, C.gold, 8, 4))
    + at(84, 430, cup, { s: 0.68 }) + at(146, 430, pentacle, { s: 0.66 }) + at(222, 428, sword, { s: 0.62 }) + at(278, 456, wand, { s: 0.6, r: 82 })
    + rect(30, 464, 320, 18, C.gold) + filled('M44 482H336V570H44Z', C.turq, waves(494, [C.cream, C.orange, C.gold, C.turq], { step: 16, amp: 16, len: 98 }));
}

function empress() {
  return bg(C.mint) + arches(190, 200, 200, 22, [C.turq, C.mint, C.cream, C.gold, C.peach])
    + mirror(ink('M26 420V300', 14) + ink('M26 420V300', 5, C.peach) + [[26, 300, 34], [10, 262, 28], [44, 264, 28], [26, 232, 24]].map(([x, y, r]) => circle(x, y, r, C.turq, 5)).join('') + [[18, 270], [40, 292], [28, 238]].map(([x, y]) => circle(x, y, 5, C.orange, 0)).join(''))
    + waves(392, [C.gold, C.peach, C.orange], { step: 22, amp: 22, len: 260, w: 5 })
    + path('M104 300C84 300 78 330 82 470H298C302 330 296 300 276 300Z', C.orange) + mirror(circle(96, 306, 18, C.gold))
    + longHair(C.gold, [C.peach, C.orange])
    + filled('M148 278C108 296 96 370 74 500C130 540 250 540 306 500C284 370 272 296 232 278C214 296 166 296 148 278Z', C.cream,
      [[130, 330], [190, 336], [250, 330], [112, 384], [164, 392], [222, 392], [272, 384], [100, 440], [150, 456], [240, 456], [284, 440], [110, 496], [196, 500], [272, 496]].map(([x, y], i) => flower(x, y, 15, i % 2 ? C.orange : C.turq, C.gold, 6, 0)).join(''))
    + face(190, 208, { skin: SKIN.light, shadow: C.turq }) + fringe(C.gold)
    + path('M160 284Q190 312 220 284L228 292Q190 332 152 292Z', C.orange, 5) + circle(190, 312, 7, C.gold, 4)
    + path('M146 170Q190 146 234 170L230 186Q190 164 150 186Z', C.orange, 5)
    + range(7).map((i) => { const a = ((i - 3) * 26 * Math.PI) / 180; return star(Math.round(190 + 66 * Math.sin(a)), Math.round(196 - 82 * Math.cos(a)), 5, 14, 6, C.cream, 4); }).join('')
    // scepter arm and heart shield
    + ink('M84 250V420', 14) + ink('M84 250V420', 5, C.gold) + circle(84, 238, 19, C.orange) + ink('M66 238H102', 4, C.gold)
    + tubes([['M136 322Q88 374 88 366', 30]], C.cream) + tubes([['M78 352H92', 10], ['M78 364H92', 10]], SKIN.light, 4)
    + tubes([['M244 322Q296 362 268 396', 30]], C.cream) + heart(238, 424, 1.25, C.orange, 6) + circle(238, 412, 13, 'none', 7, C.cream) + ink('M238 426V450M227 438H249', 7, C.cream) + tubes([['M268 400L258 396', 10], ['M272 410L262 408', 10]], SKIN.light, 4)
    + [[22, -8], [52, 4], [84, -4], [114, 6], [266, -6], [296, 4], [328, -4], [358, 8]].map(([x, d]) => wheat(x, 560, d)).join('');
}

const ram = (x, y) => at(x, y, path('M-17 -14C-18 12 -10 32 0 32S18 12 17 -14Q0 -28 -17 -14Z', C.cream, 5) + twin(ink('M-8 -16C-36 -28 -46 2 -28 10C-16 14 -12 0 -22 -2', 14) + ink('M-8 -16C-36 -28 -46 2 -28 10C-16 14 -12 0 -22 -2', 6, C.gold) + circle(-7, 0, 2.8, C.bark, 0)) + ink('M-4 22Q0 26 4 22', 3));

function emperor() {
  return bg(C.gold) + rays(190, 200, 28, [C.gold, C.cream]) + path('M-10 400L52 250 96 320 136 230 190 330 250 226 296 318 334 246 390 380V570H-10Z', C.orange)
    + ink('M30 330L52 276 74 314M116 296L136 256 156 296M230 288L250 252 270 296M318 300L334 272 354 312', 5, C.gold)
    + path('M84 214H296V520H84Z', C.blue) + ink('M100 232V500M280 232V500', 6, C.turq) + mirror(ram(92, 202)) + path('M46 412H110V540H46ZM270 412H334V540H270Z', C.blue) + ink('M60 460V526M320 460V526', 6, C.turq) + mirror(ram(76, 412))
    + gown(C.orange) + path('M166 300H214L222 524H158Z', C.turq, 5) + ink('M176 330H206M174 356H208M172 382H210M171 408H211', 5, C.cream)
    + longHair(C.paper, [C.turq]) + face(190, 208, { skin: SKIN.tan, eyes: 'open', shadow: C.gold })
    + path('M152 218C150 270 166 320 190 344C214 320 230 270 228 218C218 226 208 228 190 224C172 228 162 226 152 218Z', C.paper) + path('M176 240Q190 233 204 240Q190 249 176 240Z', C.orange, 3) + ink('M170 254C174 280 180 296 186 312M210 254C206 280 200 296 194 312', 4, C.turq)
    + path('M146 176L140 128 164 148 190 112 216 148 240 128 234 176Q190 158 146 176Z', C.gold) + circle(190, 146, 7, C.orange, 4) + circle(165, 156, 5, C.turq, 4) + circle(215, 156, 5, C.turq, 4)
    + ink('M80 352V476M60 374H100', 20) + ellipse(80, 328, 15, 21, 'none', 20) + ink('M80 352V476M60 374H100', 9, C.gold) + ellipse(80, 328, 15, 21, 'none', 9, C.gold)
    + tubes([['M142 320Q134 378 98 416', 30]], C.orange) + tubes([['M71 414H90', 10], ['M71 426H90', 10]], SKIN.tan, 4)
    + tubes([['M242 316Q296 376 268 418', 32]], C.orange) + circle(262, 398, 25, C.gold) + ink('M238 398H286', 5) + ink('M262 372V352M253 361H271', 7) + tubes([['M250 424H274', 12]], SKIN.tan, 5);
}

function hierophant() {
  const acolyte = (x, fill, hair) => path(`M${x - 62} 570C${x - 60} 510 ${x - 34} 494 ${x} 494S${x + 60} 510 ${x + 62} 570Z`, fill) + flower(x - 32, 540, 13, C.cream, C.gold, 6, 0) + flower(x + 32, 540, 13, C.cream, C.gold, 6, 0) + ink(`M${x - 14} 494L${x} 560L${x + 14} 494`, 9, C.gold)
    + circle(x, 466, 32, hair) + ellipse(x, 454, 15, 10, SKIN.tan, 5);
  const crown = [[150, 230, 176, 156], [156, 224, 150, 128], [164, 216, 122, 100]].map(([a, b, y, t], i) => path(`M${a} ${y}L${a - 4} ${t}Q190 ${t - 16} ${b + 4} ${t}L${b} ${y}Q190 ${y - 16} ${a} ${y}Z`, [C.gold, C.cream, C.gold][i], 5)).join('');
  return bg(C.turq) + arches(190, 190, 190, 20, [C.mint, C.turq, C.cream, C.peach, C.gold])
    + mirror(rect(22, 120, 54, 440, C.cream) + ink('M38 160V480M60 160V480', 5, C.turq) + path('M12 122C20 108 18 98 16 88H84C82 98 80 108 88 122Z', C.gold))
    + longHair(C.bark) + gown(C.orange) + path('M168 292H212L220 524H160Z', C.cream, 5) + [334, 378, 422].map((y) => ink(`M190 ${y - 14}V${y + 14}M178 ${y - 4}H202`, 8, C.orange)).join('')
    + face(190, 214, { skin: SKIN.brown }) + path('M160 288Q190 316 220 288L230 298Q190 338 150 298Z', C.gold, 5)
    + crown + ink('M190 96V74M180 84H200', 7)
    + mirror(path('M150 172L138 250 152 250 158 190Z', C.gold, 4))
    + tubes([['M140 318Q96 340 98 296', 32]], C.orange) + tubes([['M92 264V218', 10], ['M106 264V216', 10], ['M92 272H108', 24]], SKIN.brown, 4) + tubes([['M112 262Q120 256 114 250', 9]], SKIN.brown, 3)
    + ink('M290 180V480', 15) + ink('M290 180V480', 6, C.gold) + [[196, 14], [218, 22], [242, 30]].map(([y, w]) => ink(`M${290 - w} ${y}H${290 + w}`, 15) + ink(`M${290 - w} ${y}H${290 + w}`, 6, C.gold)).join('')
    + tubes([['M240 318Q284 350 284 338', 32]], C.orange) + tubes([['M280 322H298', 10], ['M280 334H298', 10]], SKIN.brown, 4)
    + acolyte(78, C.blue, C.bark) + acolyte(302, C.blue, C.peach)
    + [-40, 40].map((r, i) => at(190, 496, ink('M0 -14V46M0 30H14M0 44H14', 15) + circle(0, -28, 14, 'none', 15) + ink('M0 -14V46M0 30H14M0 44H14', 6, i ? C.gold : C.cream) + circle(0, -28, 14, 'none', 6, i ? C.gold : C.cream), { r })).join('');
}

function lovers() {
  const person = (x, skin, hair, stripe, top, dots) => at(x - 190, 122, `<g transform="translate(190 208) scale(0.86) translate(-190 -208)">${longHair(hair, stripe)}${filled('M146 280C104 294 90 350 84 480H296C290 350 276 294 234 280C214 300 166 300 146 280Z', top, dots)}${face(190, 208, { skin })}${fringe(hair)}</g>`);
  return bg(C.cream) + swirl(190, 150, 20, [C.gold, C.cream], { bend: 35 }) + rings(190, 150, 100, 16, [C.orange, C.peach, C.gold])
    + path('M96 420L190 268 284 420Z', C.turq) + path('M190 268L166 308 180 302 192 314 204 302 214 308Z', C.cream, 5)
    + mirror(at(172, 176, wing([C.orange, C.gold, C.cream]), { s: 0.98 }))
    + path('M150 228C158 190 222 190 230 228Z', C.turq) + path('M190 92C156 92 152 130 148 172Q190 200 232 172C228 130 224 92 190 92Z', C.orange) + face(190, 146, { s: 0.74, skin: SKIN.deep })
    + cloud(150, 236, 0.9) + cloud(236, 236, 0.9)
    // tree of fruit with the snake; tree of flames
    + ink('M26 560V300', 26) + ink('M26 560V300', 14, '#a9673f') + [[20, 292, 38], [52, 312, 28]].map(([x, y, r]) => circle(x, y, r, C.turq)).join('') + [[24, 276], [52, 306], [30, 312]].map(([x, y]) => circle(x, y, 8, C.orange, 4)).join('')
    + ink('M20 474Q56 458 32 436Q4 416 34 396Q58 380 40 364', 14) + ink('M20 474Q56 458 32 436Q4 416 34 396Q58 380 40 364', 7, C.gold) + circle(41, 362, 2.5, C.bark, 0)
    + ink('M354 560V320', 26) + ink('M354 560V320', 14, '#a9673f') + [[356, 316, 1.3], [326, 330, 0.95], [350, 262, 1]].map(([x, y, s]) => at(x, y, path('M0 22C-22 12 -18 -10 -4 -34C2 -20 22 -8 16 10C12 20 6 22 0 22Z', C.orange, 5) + path('M0 18C-9 10 -5 0 0 -8C6 0 9 12 0 18Z', C.gold, 0), { s })).join('')
    + person(118, SKIN.light, C.orange, [C.peach, C.gold], C.turq, range(24).map((i) => flower(96 + (i % 6) * 40, 316 + Math.floor(i / 6) * 42, 14, C.cream, C.gold, 6, 0)).join(''))
    + person(262, SKIN.brown, C.bark, [], C.gold, range(9).map((i) => ink(`M70 ${320 + i * 24}Q130 ${300 + i * 24} 190 ${320 + i * 24}T310 ${320 + i * 24}`, 9, [C.orange, C.cream, C.peach][i % 3])).join(''))
    + tubes([['M104 548Q140 532 178 494', 24]], C.turq) + tubes([['M276 548Q240 532 202 494', 24]], C.gold) + tubes([['M180 490L200 476', 16]], SKIN.brown) + tubes([['M182 482L198 492', 9], ['M180 492L194 500', 9]], SKIN.light, 4)
    + heart(190, 436, 0.62, C.orange, 5);
}

function chariot() {
  const sphinx = (x, fill, skin, trim, stripe) => path(`M${x - 56} 570C${x - 56} 520 ${x - 36} 492 ${x} 492S${x + 56} 520 ${x + 56} 570Z`, fill) + path(`M${x - 32} 570V540a13 13 0 0 1 26 0V570M${x + 6} 570V540a13 13 0 0 1 26 0V570`, fill, 5, trim)
    + filled(`M${x} 422C${x - 34} 422 ${x - 36} 456 ${x - 44} 510H${x + 44}C${x + 36} 456 ${x + 34} 422 ${x} 422Z`, stripe[0], range(5).map((i) => ink(`M${x - 50} ${444 + i * 16}H${x + 50}`, 7, stripe[1])).join(''))
    + face(x, 466, { s: 0.64, skin, eyes: 'open', neck: false }) + path(`M${x - 24} 446Q${x} 430 ${x + 24} 446V436Q${x} 418 ${x - 24} 436Z`, C.gold, 4);
  const wheel = (x) => circle(x, 424, 56, C.gold) + circle(x, 424, 40, C.cream, 5) + range(8).map((i) => at(x, 424, ink('M0 0V-40', 6), { r: i * 45 })).join('') + circle(x, 424, 12, C.orange);
  return bg(C.peach) + rings(190, 230, 330, 34, [C.peach, C.gold, C.cream, C.peach, C.gold, C.cream])
    + mirror(rect(16, 262, 34, 130, C.turq, 5) + path('M10 262L33 224 56 262Z', C.orange, 5) + rect(56, 296, 40, 100, C.mint, 5) + rect(28, 288, 10, 22, C.bark, 0, 5) + rect(70, 318, 12, 24, C.bark, 0, 6))
    + waves(380, [C.turq, C.mint], { step: 30, amp: 14, len: 260, w: 5 })
    + mirror(ink('M92 340V130', 15) + ink('M92 340V130', 6, C.gold))
    + filled('M64 146C70 88 130 64 190 64S310 88 316 146Q300 164 284 146Q268 164 252 146Q236 164 221 146Q206 164 190 146Q174 164 159 146Q144 164 128 146Q112 164 96 146Q80 164 64 146Z', C.blue, [[100, 122], [140, 98], [190, 116], [240, 98], [280, 122], [164, 130], [216, 132]].map(([x, y], i) => star(x, y, 5, i % 2 ? 13 : 9, i % 2 ? 5.5 : 4, C.cream, 0)).join(''))
    + mirror(wheel(58))
    + at(0, 26, longHair(C.gold, [C.orange])) + path('M144 300C112 312 108 360 110 400H270C272 360 268 312 236 300Q190 326 144 300Z', C.blue) + path('M160 330H220V400H160Z', C.cream, 5) + sparkle(190, 364, 26, C.orange)
    + mirror(crescent(130, 316, 18, C.cream, 90, 5))
    + face(190, 230, { s: 0.94, skin: SKIN.tan, eyes: 'open' }) + at(0, 24, fringe(C.gold)) + path('M148 206Q190 184 232 206L230 192Q190 168 150 192Z', C.gold, 5) + star(190, 178, 8, 21, 9, C.cream, 4)
    + ink('M268 258V384', 13) + ink('M268 258V384', 5, C.orange) + circle(268, 252, 10, C.gold, 5) + tubes([['M240 322Q262 334 266 356', 24]], C.turq) + tubes([['M259 362H277', 10], ['M259 373H277', 10]], SKIN.tan, 4)
    + path('M96 384H284L270 500H110Z', C.orange) + ink('M102 398H278', 6, C.gold)
    + mirror(at(178, 434, wing([C.cream, C.turq, C.gold]), { s: 0.4 })) + circle(190, 436, 17, C.gold, 5) + circle(190, 436, 7, C.orange, 0)
    + sphinx(102, C.bark, SKIN.deep, C.cream, [C.bark, C.gold]) + sphinx(278, C.paper, SKIN.light, C.bark, [C.paper, C.turq]);
}

function strength() {
  return bg(C.gold) + rays(190, 220, 26, [C.gold, C.peach]) + path('M-10 420C40 350 90 340 130 400C200 330 300 330 390 420V570H-10Z', C.mint)
    + longHair(C.bark) + gown(C.cream) + face(190, 208, { skin: SKIN.deep }) + fringe(C.bark)
    + infinity(112)
    + [[150, 180, 13], [170, 164, 15], [194, 158, 16], [217, 165, 15], [234, 181, 13]].map(([x, y, r], i) => flower(x, y, r, i % 2 ? C.cream : C.orange, C.gold, 7, 3)).join('')
    + [[126, 330], [252, 330], [190, 312]].map(([x, y]) => sparkle(x, y, 13, C.orange)).join('')
    + mirror(tubes([['M140 316Q66 350 92 404', 34]], C.cream))
    + lion(190, 444, 1.12)
    + mirror(tubes([['M94 404L118 414', 11], ['M90 414L116 426', 11], ['M90 425L110 436', 10]], SKIN.deep, 4))
    + mirror([[30, 480, 24, C.cream], [70, 516, 28, C.orange], [28, 536, 22, C.turq], [112, 544, 20, C.cream]].map(([x, y, r, c]) => flower(x, y, r, c, C.gold, 8, 4)).join(''));
}

function hermit() {
  return bg(C.night) + rings(108, 236, 330, 34, [C.night, C.blue, C.night, C.blue, '#3a7b8f', C.turq, C.mint, C.cream, C.gold])
    + [[44, 74, 14], [120, 88, 10], [300, 86, 16], [340, 170, 11], [262, 130, 9], [346, 260, 13]].map(([x, y, r]) => sparkle(x, y, r)).join('')
    + path('M-10 470L70 380 120 430 210 350 290 440 340 396 400 450V570H-10Z', C.turq) + path('M-10 500C70 440 170 470 220 464C300 456 340 480 400 500V570H-10Z', C.paper) + ink('M40 512Q100 480 150 500M250 500Q310 484 346 510M60 540Q120 520 170 536', 5, C.mint)
    // cloak, seen from the side of the lantern
    + path('M206 172C160 182 146 226 156 262C124 330 116 430 112 516C170 542 268 542 318 516C312 420 300 330 262 268C272 214 252 170 206 172Z', C.blue)
    + ink('M176 330C162 400 156 460 152 522M244 330C262 400 270 460 274 522M210 350V528', 5, C.turq)
    + path('M206 196C178 196 168 224 174 252C180 280 232 280 240 252C246 224 234 196 206 196Z', C.bark) + face(206, 236, { s: 0.72, skin: SKIN.light, neck: false })
    + path('M182 250C178 296 190 340 208 362C226 340 236 296 230 250C222 260 214 258 206 256C198 258 190 260 182 250Z', C.paper, 5) + ink('M196 282C198 306 202 322 206 338M218 282C216 306 212 322 210 338', 4, C.turq) + path('M194 256Q206 250 218 256Q206 264 194 256Z', C.orange, 3)
    // staff
    + ink('M296 190V536', 17) + ink('M296 190V536', 7, C.gold) + tubes([['M250 312Q296 372 292 356', 34]], C.blue) + tubes([['M286 338H306', 10], ['M286 350H306', 10], ['M286 362H306', 10]], SKIN.light, 4)
    // lantern with the six-pointed star
    + tubes([['M168 312Q116 326 114 210', 34]], C.blue) + ink('M108 176V198', 8) + tubes([['M100 180H118', 10], ['M100 191H118', 10]], SKIN.light, 4)
    + at(108, 254, path('M-30 -26L-16 -52H16L30 -26Z', C.orange) + path('M-30 -26H30L24 34H-24Z', C.cream) + star(0, 4, 6, 21, 11, C.gold, 4) + path('M-32 34H32V44H-32Z', C.orange) + ink('M0 -52V-66', 6));
}

function wheel() {
  const letters = ['T', 'A', 'R', 'O'];
  const [x, y] = [190, 290];
  const corner = (cx, cy, body) => cloud(cx, cy + 26, 1.02) + body;
  return bg(C.turq) + swirl(x, y, 20, [C.turq, C.mint], { bend: -35 })
    + corner(64, 92, angel(64, 86, 0.62)) + corner(316, 92, eagle(314, 82, 0.72, true)) + corner(64, 486, bull(64, 478, 0.74)) + corner(316, 486, lion(316, 478, 0.46))
    + at(-12, 0, path('M338 440C300 420 320 360 330 330C338 300 320 280 312 250L306 208 322 226 336 206 340 236C352 240 372 262 374 274C360 278 350 272 344 276C352 320 356 380 350 440Z', C.orange) + circle(340, 250, 3, C.bark, 0) + ink('M318 296H344M322 312H346M324 328H348', 6, C.gold))
    + circle(x, y, 134, C.orange) + circle(x, y, 118, C.gold) + circle(x, y, 80, C.cream)
    + range(8).map((i) => at(x, y, path('M0 0L-13 -44 0 -78 13 -44Z', i % 2 ? C.turq : C.orange, 5), { r: i * 45 })).join('')
    + circle(x, y, 24, C.gold) + circle(x, y, 9, C.bark, 0)
    + letters.map((l, i) => `<text x="${x}" y="${y - 86}" font-family="Shrikhand" font-size="36" text-anchor="middle" fill="${C.bark}" transform="rotate(${i * 90} ${x} ${y})">${l}</text>`).join('')
    + range(4).map((i) => at(x, y, sparkle(0, -99, 17, C.cream, 4), { r: 45 + i * 90 })).join('')
    // sphinx on top, snake going down, jackal coming up
    + path('M150 158C150 134 164 122 190 122S230 134 230 158Z', C.blue) + filled('M190 72C164 72 160 98 154 136H226C220 98 216 72 190 72Z', C.gold, range(4).map((i) => ink(`M150 ${92 + i * 14}H230`, 6, C.blue)).join('')) + face(190, 106, { s: 0.5, skin: SKIN.brown, eyes: 'open', neck: false })
    + ribbon('M44 190Q82 206 52 238T44 296T66 344T62 398', 13, [C.gold, C.orange]) + path('M44 400C44 420 56 432 62 432S80 420 78 400C72 390 52 390 44 400Z', C.gold, 5) + circle(55, 408, 2.8, C.bark, 0) + circle(68, 408, 2.8, C.bark, 0);
}

function justice() {
  const pan = (x, y) => ink(`M${x} ${y - 52}L${x - 26} ${y}M${x} ${y - 52}L${x + 26} ${y}`, 4) + path(`M${x - 32} ${y}H${x + 32}C${x + 28} ${y + 26} ${x - 28} ${y + 26} ${x - 32} ${y}Z`, C.gold, 5);
  return bg(C.orange) + rays(190, 210, 24, [C.orange, C.peach]) + mirror(rect(18, 104, 44, 460, C.mint) + ink('M33 140V540M48 140V540', 5, C.turq) + path('M10 106L16 78H64L70 106Z', C.gold))
    + filled('M62 116H318V420H62Z', C.blue, range(9).map((i) => ink(`M${70 + i * 30} 100V430`, 7, i % 2 ? C.turq : C.night)).join('')) + path('M62 116Q94 148 126 116Q158 148 190 116Q222 148 254 116Q286 148 318 116V96H62Z', C.gold, 5)
    + path('M100 230H280V540H100Z', C.cream)
    + longHair(C.orange, [C.gold]) + gown(C.gold) + path('M148 278C108 296 96 370 74 500L140 520C160 440 166 360 166 290ZM232 278C272 296 284 370 306 500L240 520C220 440 214 360 214 290Z', C.turq)
    + ink('M190 340V520', 7, C.orange) + [356, 396, 436, 476].map((y) => sparkle(190, y, 15, C.cream, 3)).join('')
    + face(190, 208, { skin: SKIN.tan, eyes: 'open' }) + fringe(C.orange) + path('M160 284Q190 312 220 284L228 292Q190 332 152 292Z', C.orange, 5)
    + path('M148 182L146 140 168 156 190 134 212 156 234 140 232 182Q190 162 148 182Z', C.gold) + rect(181, 152, 18, 18, C.turq, 4)
    // sword up, scales level
    + at(88, 274, sword, { s: 1.5 }) + tubes([['M140 320Q92 384 90 356', 32]], C.turq) + tubes([['M78 338H98', 11], ['M78 350H98', 11]], SKIN.tan, 4)
    + ink('M246 372H340', 13) + ink('M246 372H340', 5, C.gold) + pan(256, 430) + pan(328, 430)
    + tubes([['M240 320Q300 372 296 338', 32]], C.turq) + ink('M293 346V372', 7) + tubes([['M284 330H304', 11], ['M284 342H304', 11]], SKIN.tan, 4);
}

function hangedMan() {
  return bg(C.mint) + swirl(190, 430, 22, [C.mint, C.cream], { bend: 30 }) + rings(190, 428, 92, 15, [C.orange, C.peach, C.gold, C.cream])
    // the living tree
    + ink('M44 560V96M336 560V96M20 100H360', 32) + ink('M44 560V96M336 560V96M20 100H360', 20, '#a9673f') + ink('M40 540V130M340 540V130M60 97H150M230 97H320', 4, C.peach)
    + mirror(leaf(56, 150, 40, 40) + leaf(56, 240, 34, 30, C.gold) + leaf(56, 330, 38, 45) + leaf(32, 200, 30, 150, C.gold) + leaf(30, 390, 30, 145) + leaf(56, 460, 34, -30, C.orange) + leaf(96, 114, 36, 70) + leaf(132, 114, 28, 100, C.gold))
    + ink('M190 104V138', 12) + ink('M190 104V138', 5, C.gold)
    // figure, upside down with one knee crossed
    + path('M196 150L214 262H172L178 150Z', C.orange) + path('M210 268L246 208 176 192 180 168 262 188C276 194 278 208 270 220L228 290Z', C.orange) + path('M176 192L152 184C148 172 154 164 162 164L180 168Z', C.bark, 5) + path('M176 128H200L198 156H178Z', C.bark, 5) + ink('M172 142H204', 6, C.gold)
    + tubes([['M226 340Q282 330 238 296', 26], ['M154 340Q98 330 142 296', 26]], C.turq)
    + filled('M154 262H226L232 346Q190 366 148 346Z', C.turq, ink('M130 282Q160 270 190 282T250 282', 9, C.cream) + ink('M130 304Q160 292 190 304T250 304', 9, C.gold) + ink('M130 326Q160 314 190 326T250 326', 9, C.orange)) + ink('M152 266H228', 12) + ink('M152 266H228', 5, C.gold)
    + path('M178 340H202V382H178Z', SKIN.brown)
    + path('M150 396C140 440 150 490 158 522C168 508 172 516 178 532C184 514 190 522 195 536C202 518 207 514 215 526C222 506 240 440 230 396Z', C.bark, 5)
    + face(190, 420, { s: 1, r: 180, skin: SKIN.brown, neck: false }) + path('M155 442C166 464 182 464 190 448C198 464 214 464 225 442C234 474 226 494 190 494S146 474 155 442Z', C.bark, 4)
    + range(10).map((i) => at(190, 428, ink('M0 -104V-118', 7, C.orange), { r: i * 30 + 45 })).join('');
}

function death() {
  const tower = rect(20, 260, 38, 180, C.blue, 5) + path('M14 262V240H24V250H34V240H44V250H54V240H64V262Z', C.blue, 5) + rect(34, 284, 10, 20, C.gold, 4, 5);
  const skull = path('M0 -46C-40 -46 -46 -14 -42 6C-40 18 -30 20 -26 26L-24 46H24L26 26C30 20 40 18 42 6C46 -14 40 -46 0 -46Z', C.paper) + twin(circle(-17, 0, 11.5, C.bark, 0) + circle(-17, 0, 4.5, C.orange, 0)) + path('M0 10L-6 22H6Z', C.bark, 2) + ink('M-10 32V46M0 32V46M10 32V46M-24 32H24', 4);
  return bg(C.orange) + arches(190, 330, 300, 34, [C.orange, C.peach, C.orange, C.peach, C.gold, C.peach, C.gold, C.cream])
    + mirror(tower) + waves(384, [C.turq, C.cream, C.turq, C.mint, C.turq, C.blue], { step: 24, amp: 18, len: 190 })
    // black flag with the white rose
    + ink('M302 92V452', 15) + ink('M302 92V452', 6, C.gold)
    + path('M298 98C330 82 344 104 374 92V212C344 224 330 202 298 218Z', C.bark) + flower(336, 154, 30, C.cream, C.gold, 8, 0) + circle(302, 88, 8, C.gold, 5)
    // horse, then rider
    + path('M96 570C90 480 126 420 190 420S290 480 284 570Z', C.paper)
    + path('M130 270C100 300 104 390 96 470C120 500 150 474 160 452H220C230 474 260 500 284 470C276 390 280 300 250 270Q190 250 130 270Z', C.bark) + ink('M126 320C120 370 120 420 114 464M254 320C260 370 260 420 266 464', 5, C.turq)
    + [306, 328, 350, 372].map((y, i) => ink(`M${156 + i * 4} ${y}Q190 ${y + 13} ${224 - i * 4} ${y}`, 10, C.paper)).join('') + ink('M190 290V404', 9, C.paper)
    + tubes([['M240 304Q292 350 298 304', 30]], C.bark, 0) + ink('M250 322Q286 340 292 312', 4, C.turq) + tubes([['M292 288H312', 9], ['M292 299H312', 9], ['M292 310H312', 9]], C.paper, 4)
    + path('M190 150C130 150 120 214 132 288Q190 316 248 288C260 214 250 150 190 150Z', C.bark) + at(190, 226, skull)
    + [[136, 192, 15], [156, 168, 18], [190, 156, 21], [224, 168, 18], [244, 192, 15]].map(([x, y, r], i) => flower(x, y, r, i % 2 ? C.cream : C.orange, C.gold, 8, 3.5)).join('')
    + at(-28, -92, `<g transform="scale(1.147)">${horseHead}</g>`)
    + mirror(flower(40, 512, 26, C.cream, C.gold, 8, 4) + leaf(62, 536, 34, 30) + flower(84, 540, 15, C.gold, C.orange, 7, 4));
}

function temperance() {
  const iris = (x, y, deg) => at(x, y, ink('M0 0V-70', 5, C.bark) + leaf(0, 0, 44, -70, C.turq, 4) + leaf(0, 0, 40, -115, C.turq, 4) + path('M0 -66C-26 -60 -28 -84 -14 -86C-16 -104 16 -104 14 -86C28 -84 26 -60 0 -66Z', C.blue, 4) + circle(0, -74, 5, C.gold, 3), { r: deg });
  return bg(C.peach) + rays(190, 190, 30, [C.peach, C.cream]) + rings(190, 200, 96, 16, [C.orange, C.gold, C.cream])
    + mirror(path('M-10 410L40 350 90 400 130 372V470H-10Z', C.turq)) + path('M58 470C100 440 40 420 62 372L70 372C62 420 128 440 106 470Z', C.gold, 0)
    + mirror(at(154, 294, wing([C.orange, C.peach, C.gold, C.cream]), { s: 1.12, r: 6 }))
    + path('M-10 440C60 420 130 430 190 460V570H-10Z', C.mint) + waves(456, [C.turq, C.cream, C.blue, C.turq, C.cream, C.turq], { step: 20, amp: 16, len: 170 }) + path('M-10 440C70 424 170 440 176 480C180 510 120 520 120 570H-10Z', C.mint)
    + longHair(C.gold, [C.peach]) + gown(C.paper) + ink('M150 350C140 410 136 460 126 510M230 350C240 410 244 460 254 510', 5, C.turq)
    + path('M164 306H216V352H164Z', C.cream, 4) + path('M190 312L210 346H170Z', C.orange, 4)
    + face(190, 208, { skin: SKIN.tan }) + fringe(C.gold) + circle(190, 172, 12, C.gold, 5) + circle(190, 172, 4, C.orange, 0)
    // water passing between the cups
    + ribbon('M262 360C236 372 216 398 190 408S142 428 128 444', 22, [C.turq, C.cream, C.blue])
    + tubes([['M240 316Q306 330 290 350', 32]], C.paper) + at(272, 356, cup, { s: 0.62, r: -62 }) + tubes([['M280 344L294 354', 11], ['M274 356L288 366', 11]], SKIN.tan, 4)
    + tubes([['M140 316Q72 380 84 440', 32]], C.paper) + at(118, 462, cup, { s: 0.64, r: 8 }) + tubes([['M84 452L104 456', 11], ['M82 464L104 468', 11]], SKIN.tan, 4)
    + iris(326, 560, 4) + iris(354, 566, 14) + iris(296, 570, -8) + flower(36, 520, 22, C.cream, C.gold, 8, 4) + flower(82, 540, 15, C.orange, C.gold, 7, 4);
}

function devil() {
  const batWing = path('M10 10C-20 -60 -70 -100 -132 -104C-120 -84 -122 -66 -138 -48C-112 -46 -106 -30 -112 -4C-88 -14 -72 -4 -68 22C-48 8 -26 14 -14 40Z', C.blue) + ink('M0 0L-124 -98M0 8L-128 -46M0 14L-104 -8M-2 22L-66 14', 4, C.turq);
  const captive = (x, skin, hair, dress, flip) => at(x, 0, twin(path('M-20 432C-30 422 -30 408 -22 402C-22 414 -14 420 -8 422Z', C.orange, 4)) + path('M0 420C-32 420 -34 460 -40 506H40C34 460 32 420 0 420Z', hair, 5) + path('M-22 494C-42 502 -46 530 -48 570H48C46 530 42 502 22 494Z', dress, 5) + ink('M-40 528Q-20 520 0 528T40 528M-42 546Q-20 538 0 546T42 546', 6, C.cream)
    + face(0, 456, { s: 0.6, skin }) + path('M0 428C-18 426 -24 440 -23 458C-14 452 -4 446 0 436C4 446 14 452 23 458C24 440 18 426 0 428Z', hair, 4) + ink('M-14 496Q0 506 14 496', 12) + ink('M-14 496Q0 506 14 496', 5, C.gold), { flip });
  const chain = (list) => list.map(([x, y, r]) => at(x, y, ellipse(0, 0, 11, 7, 'none', 9) + ellipse(0, 0, 11, 7, 'none', 4, C.gold), { r })).join('');
  return bg(C.bark) + rings(190, 210, 260, 30, ['#5c4240', C.bark, '#6b3a2c', '#a03f22', C.orange, C.peach])
    + mirror(at(150, 306, batWing, { s: 1.08 })) + mirror(flat('M0 560C6 520 26 516 22 480C50 500 40 530 56 560Z', C.orange) + flat('M4 560C10 536 22 534 22 510C36 526 34 544 40 560Z', C.gold))
    // curling horns, ears, face and beard
    + mirror(ink('M156 178C120 160 104 116 134 92C152 80 166 98 154 110', 32) + ink('M156 178C120 160 104 116 134 92C152 80 166 98 154 110', 20, C.gold) + ink('M130 144l-14 6M124 120l-15 -3M134 100l-9 -12', 4) + path('M152 212C128 196 112 204 104 214C120 230 138 234 154 230Z', '#c2452a', 5))
    + path('M148 278C104 292 96 350 88 424H292C284 350 276 292 232 278C214 296 166 296 148 278Z', '#c2452a')
    + path('M190 152C140 152 146 206 150 232C156 262 176 286 190 286S224 262 230 232C234 206 240 152 190 152Z', C.orange)
    + face(190, 212, { skin: C.orange, eyes: 'open', shadow: C.gold, cheeks: C.gold, neck: false, smile: true, s: 0.98 }) + path('M172 252C176 280 184 300 190 312C196 300 204 280 208 252C200 262 180 262 172 252Z', C.bark, 4) + mirror(ink('M164 188L182 198', 6))
    + star(190, 142, 5, 24, 10, C.cream, 4, 36)
    // raised hand and lowered torch
    + tubes([['M138 316Q70 330 66 268', 34]], '#c2452a') + tubes([['M52 234V210', 9], ['M64 232V204', 9], ['M76 234V210', 9], ['M54 244H74', 24], ['M84 246L92 236', 9]], C.orange, 4)
    + at(302, 382, ink('M0 -34V30', 19) + ink('M0 -34V30', 8, C.gold) + path('M0 78C-30 66 -24 38 -13 26H13C24 38 30 66 0 78Z', C.gold, 5) + path('M0 66C-12 58 -10 44 0 34C10 44 12 58 0 66Z', C.orange, 0))
    + tubes([['M242 316Q302 316 304 350', 34]], '#c2452a') + tubes([['M294 358H312', 11], ['M294 370H312', 11]], C.orange, 4)
    // pedestal, loose chains, captives
    + rect(136, 424, 108, 150, C.cream) + ink('M148 440H232', 5, C.turq) + circle(190, 468, 15, 'none', 12) + circle(190, 468, 15, 'none', 5, C.gold)
    + mirror(chain([[170, 480, 30], [156, 490, 40], [142, 502, 40], [126, 510, 10]]))
    + captive(88, SKIN.tan, C.gold, C.turq) + captive(292, SKIN.deep, C.bark, C.peach, true);
}

function tower() {
  const faller = (x, y, r, skin, hair, shirt) => at(x, y, tubes([['M-12 -18L-34 -40', 12], ['M12 -18L36 -36', 12]], shirt, 4) + tubes([['M-8 20L-20 54', 13], ['M8 20L26 48', 13]], C.blue, 4) + path('M-17 -24H17L15 24H-15Z', shirt, 5) + circle(-37, -43, 6, skin, 4) + circle(39, -39, 6, skin, 4) + ink('M-15 0H15', 6, C.cream)
    + path('M0 -72C-28 -74 -26 -44 -28 -30L-14 -36H14L28 -30C26 -44 28 -74 0 -72Z', hair, 4) + face(0, -46, { s: 0.42, skin, neck: false }), { r });
  const flame = (x, y, s, r = 0) => at(x, y, path('M0 24C-26 14 -20 -10 -4 -38C2 -22 26 -8 18 12C14 22 6 24 0 24Z', C.orange, 5) + path('M0 20C-10 12 -6 0 0 -10C8 0 10 12 0 20Z', C.gold, 0), { s, r });
  return bg(C.blue) + swirl(190, 190, 18, [C.night, C.blue], { bend: 45 })
    + range(18).map((i) => { const x = i % 2 ? 336 - (i % 3) * 22 : 38 + (i % 3) * 22; return path(`M${x} ${132 + i * 14}c-7 10 -7 16 0 17c7 -1 7 -7 0 -17Z`, C.gold, 3); }).join('')
    + cloud(56, 480, 1.2, C.turq) + cloud(332, 470, 1.2, C.turq) + path('M-10 560C60 500 120 520 140 480H240C260 520 320 500 390 560V570H-10Z', C.orange) + ink('M30 552Q90 512 140 520M350 552Q290 512 240 520', 6, C.gold)
    + filled('M136 216L124 540H256L244 216Z', C.cream, range(12).map((i) => ink(`M110 ${240 + i * 28}H270`, 4) + ink([0, 1, 2, 3].map((k) => `M${128 + k * 40 + (i % 2) * 20} ${240 + i * 28}v28`).join(''), 4)).join('') + rect(222, 200, 60, 360, 'rgba(127,203,194,0.55)', 0))
    + path('M118 176H146V192H162V176H218V192H234V176H262V222H118Z', C.peach)
    + flame(140, 160, 1) + flame(190, 156, 1.35) + flame(240, 160, 1)
    + [[190, 280], [164, 372], [216, 372]].map(([x, y]) => path(`M${x - 17} ${y + 30}V${y}a17 17 0 0 1 34 0V${y + 30}Z`, C.bark, 5) + flame(x, y + 8, 0.72)).join('')
    // lightning and the crown it knocks off
    + path('M340 30L250 92 284 100 218 158 302 116 270 106 372 60V30Z', C.gold)
    + at(118, 108, path('M-46 26L-54 -22 -26 0 0 -34 26 0 54 -22 46 26Z', C.gold) + path('M-46 26H46V40H-46Z', C.orange, 5) + circle(-22, 14, 4, C.orange, 0) + circle(0, 10, 5, C.turq, 0) + circle(22, 14, 4, C.orange, 0), { r: -28 })
    + faller(66, 344, 152, SKIN.light, C.orange, C.turq) + faller(314, 330, 205, SKIN.brown, C.bark, C.gold);
}

function moon() {
  // A dog sitting with its nose to the sky.
  const howler = (x, fill, mark, flip) => at(x, 494, path('M-32 -14C-56 -20 -60 -44 -48 -58C-46 -42 -38 -36 -28 -34Z', fill, 5) + path('M-36 0C-46 -36 -36 -62 -20 -80C-14 -96 -16 -108 -8 -120L-30 -124L-4 -136L22 -164L31 -158L26 -146L34 -140C32 -126 24 -112 20 -98C24 -76 26 -40 28 -8L40 -6V0Z', fill, 5) + ink('M25 -146L10 -132', 3.5) + ink('M-9 -129l8 -3', 3.5) + path('M10 -88C16 -66 18 -44 16 -26C6 -40 2 -64 10 -88Z', mark, 0) + ink('M-6 0C-24 -8 -22 -34 -4 -36', 4) + circle(28, -161, 4, C.bark, 0), { flip });
  const keep = rect(20, 250, 56, 210, C.peach) + path('M12 252V222H26V234H40V222H56V234H70V222H84V252Z', C.orange) + rect(38, 284, 20, 34, C.gold, 5, 10) + ink('M34 350H46M52 374H64M34 398H46', 5);
  return bg(C.night) + rings(190, 176, 300, 30, [C.night, C.blue, C.night, C.blue, C.night, C.blue])
    + range(16).map((i) => at(190, 176, i % 2 ? path('M-10 -100L0 -134 10 -100Z', C.cream, 4) : path('M-13 -98L0 -158 13 -98Z', C.gold, 5), { r: i * 22.5, s: 0.9 })).join('')
    + circle(190, 176, 90, C.blue) + clip('M100 176a90 90 0 1 0 180 0a90 90 0 1 0 -180 0Z', rings(190, 176, 87, 14, ['#3a7b8f', C.blue, '#3a7b8f', C.blue]))
    // crescent with a sleeping face in profile
    + path('M206 88C140 78 100 130 102 180C104 232 146 272 206 264C184 254 180 244 186 236C196 238 206 236 204 226L199 220L206 214C204 208 200 206 198 202C206 200 214 198 212 192C206 180 196 170 194 156C192 128 194 104 206 88Z', C.gold) + ink('M168 164Q179 175 190 166M170 168l-5 6M177 172l-2 7M185 171l1 7', 4) + ink('M164 146Q176 138 188 144', 4) + `<circle cx="162" cy="204" r="12" fill="${C.orange}" opacity="0.5"/>` + ink('M200 214Q192 218 186 213', 3.5)
    + [[70, 292], [150, 306], [190, 324], [230, 306], [310, 292], [120, 336], [260, 336]].map(([x, y]) => path(`M${x} ${y - 14}c-9 12 -8 20 0 21c8 -1 9 -9 0 -21Z`, C.gold, 4)).join('')
    + sparkle(48, 96, 15) + sparkle(332, 96, 15) + sparkle(40, 180, 10) + sparkle(342, 188, 10)
    + path('M-10 440C40 390 120 390 190 420C260 390 340 390 390 440V570H-10Z', C.turq) + mirror(keep) + path('M-10 460C60 436 130 450 190 452C250 450 320 436 390 460V570H-10Z', C.mint)
    + path('M168 500C196 470 164 452 186 424H194C184 452 226 470 212 500Z', C.gold, 5)
    + howler(108, C.orange, C.peach) + howler(272, C.cream, C.turq, true)
    + path('M20 560C40 490 130 488 190 488S340 490 360 560Z', C.blue) + ink('M70 536Q90 526 110 536M270 536Q290 526 310 536M100 516Q112 510 124 516M256 516Q268 510 280 516', 4, C.turq)
    + at(190, 524, twin(ink('M-14 -2C-34 -6 -38 -20 -32 -28', 11) + ink('M-14 -2C-34 -6 -38 -20 -32 -28', 5, C.orange) + path('M-32 -26C-46 -34 -42 -50 -30 -52L-31 -42 -22 -48C-16 -36 -22 -26 -32 -26Z', C.orange, 4) + ink('M-14 10L-30 14M-14 18L-28 26M-5 -16L-10 -30', 4)) + path('M0 -18C-20 -18 -20 14 -12 40H12C20 14 20 -18 0 -18Z', C.orange, 5) + ink('M-15 4H15M-14 16H14M-12 28H12', 3.5) + circle(-6, -8, 2.6, C.bark, 0) + circle(6, -8, 2.6, C.bark, 0));
}

function judgment() {
  const riser = (x, skin, hair, shirt, s) => at(x, 480, tubes([['M-18 18Q-46 -4 -44 -46', 15], ['M18 18Q46 -4 44 -46', 15]], skin, 5) + path('M0 -52C-34 -52 -32 -12 -34 8H34C32 -12 34 -52 0 -52Z', hair, 5) + path('M-28 10C-36 20 -36 50 -36 80H36C36 50 36 20 28 10Q0 24 -28 10Z', shirt, 5) + face(0, -16, { s: 0.6, skin, neck: false, smile: true }) + path('M0 -45C-18 -46 -24 -32 -23 -16C-12 -22 -3 -28 0 -36C3 -28 12 -22 23 -16C24 -32 18 -46 0 -45Z', hair, 4), { s });
  const tomb = (x, w, c) => path(`M${x - w} 518H${x + w}L${x + w - 10} 570H${x - w + 10}Z`, c) + rect(x - w - 6, 508, w * 2 + 12, 16, C.gold, 5);
  return bg(C.turq) + rays(190, 176, 28, [C.turq, C.mint]) + rings(190, 176, 112, 16, [C.orange, C.peach, C.gold, C.cream])
    + mirror(at(158, 236, wing([C.orange, C.peach, C.gold, C.cream]), { s: 1.12, r: 4 }))
    + path('M190 118C148 118 150 170 144 214H236C230 170 232 118 190 118Z', C.gold) + path('M154 224C126 234 120 270 116 300H264C260 270 254 234 226 224Q190 244 154 224Z', C.blue)
    + face(190, 168, { s: 0.86, skin: SKIN.brown }) + path('M190 126C164 122 154 144 156 174C168 166 184 156 190 140C196 156 212 166 224 174C226 144 216 122 190 126Z', C.gold, 5)
    + cloud(96, 306, 1.1) + cloud(284, 306, 1.1) + cloud(190, 314, 1.25)
    // trumpet with its banner
    + path('M204 214L238 330C236 352 292 336 278 318L216 208Z', C.gold) + ink('M202 210L214 208', 8) + ellipse(258, 332, 24, 10, C.orange, 5) + at(232, 262, `<g transform="rotate(-24)">${rect(-54, 4, 50, 50, C.paper, 5) + ink('M-29 12V46M-46 29H-12', 9, C.orange)}</g>`)
    + tubes([['M232 244Q262 262 238 270', 20]], C.blue) + tubes([['M226 266L240 262', 9], ['M229 276L243 272', 9]], SKIN.brown, 4)
    + path('M-10 440L50 380 110 430 170 392 230 436 300 380 390 440V570H-10Z', C.paper) + waves(436, [C.blue, C.turq, C.blue, C.turq, C.blue, C.turq, C.blue], { step: 20, amp: 14, len: 150 })
    + riser(76, SKIN.light, C.bark, C.orange, 0.94) + riser(304, SKIN.deep, C.bark, C.gold, 0.94) + riser(190, SKIN.tan, C.orange, C.mint, 1.06)
    + tomb(76, 52, C.peach) + tomb(304, 52, C.peach) + tomb(190, 56, C.cream);
}

function world() {
  const [x, y] = [190, 296];
  const garland = range(34).map((i) => {
    const a = (i / 34) * Math.PI * 2;
    return at(Math.round(x + 116 * Math.sin(a)), Math.round(y - 172 * Math.cos(a)), leaf(0, 0, 42, -40, i % 2 ? C.turq : C.mint, 4) + leaf(0, 0, 42, 40, i % 2 ? C.mint : C.turq, 4), { r: (a * 180) / Math.PI });
  }).join('');
  const baton = (bx, by) => ink(`M${bx} ${by - 38}V${by + 38}`, 14) + ink(`M${bx} ${by - 38}V${by + 38}`, 6, C.cream) + circle(bx, by - 40, 8, C.gold, 4) + circle(bx, by + 40, 8, C.gold, 4);
  return bg(C.blue) + rays(x, y, 28, [C.blue, C.night])
    + ellipse(x, y, 116, 172, C.gold) + clip(`M${x - 116} ${y}a116 172 0 1 0 232 0a116 172 0 1 0 -232 0Z`, swirl(x, y, 18, [C.gold, C.cream], { bend: 30 }) + rings(x, 226, 62, 14, [C.orange, C.peach])) + ellipse(x, y, 116, 172, 'none', 20)
    + garland + [[190, 122], [190, 470]].map(([a, b]) => path(`M${a - 24} ${b - 15}L${a + 24} ${b + 15}V${b - 15}L${a - 24} ${b + 15}Z`, C.orange, 5) + circle(a, b, 9, C.gold, 4)).join('')
    // dancer: crossed legs, sash, batons
    + path('M178 226C150 240 154 270 138 292C158 296 168 288 176 278H204C212 288 222 296 242 292C226 270 230 240 202 226Z', C.bark)
    + path('M160 330C150 368 160 398 182 436L202 432C192 404 196 372 210 340Z', C.turq) + path('M172 336C184 376 206 392 238 396L240 412 162 420C156 410 160 402 172 400L196 396Z', C.turq, 0) 
    + baton(116, 268) + baton(264, 268) + tubes([['M166 282Q140 296 120 272', 15], ['M214 282Q240 296 260 272', 15]], SKIN.brown) + mirror(tubes([['M112 264H124', 8], ['M112 273H124', 8]], SKIN.brown, 3))
    + path('M164 270Q190 284 216 270C214 296 208 306 210 318C222 340 226 366 222 386Q190 398 158 386C154 366 158 340 170 318C172 306 166 296 164 270Z', C.orange) + flower(190, 344, 14, C.cream, C.gold, 7, 0) + flower(172, 372, 11, C.cream, C.gold, 7, 0) + flower(208, 372, 11, C.cream, C.gold, 7, 0) + ink('M171 314H209', 7, C.gold)
    + ink('M104 330C130 356 150 318 178 322S236 356 278 318', 19) + ink('M104 330C130 356 150 318 178 322S236 356 278 318', 9, C.turq)
    + face(190, 234, { s: 0.74, skin: SKIN.brown, smile: true }) + [[164, 208, 11], [176, 200, 12], [190, 196, 13], [204, 200, 12], [216, 208, 11]].map(([a, b, r], i) => flower(a, b, r, i % 2 ? C.cream : C.orange, C.gold, 7, 3)).join('')
    + cloud(62, 122, 1) + angel(62, 96, 0.62) + cloud(318, 122, 1) + eagle(316, 90, 0.72, true) + cloud(62, 516, 1) + bull(62, 488, 0.74) + cloud(318, 516, 1) + lion(318, 488, 0.46);
}

const CARDS = [
  [0, '0', 'The Fool', fool],
  [1, 'I', 'The Magician', magician],
  [2, 'II', 'The High Priestess', priestess],
  [3, 'III', 'The Empress', empress],
  [4, 'IV', 'The Emperor', emperor],
  [5, 'V', 'The Hierophant', hierophant],
  [6, 'VI', 'The Lovers', lovers],
  [7, 'VII', 'The Chariot', chariot],
  [8, 'VIII', 'Strength', strength],
  [9, 'IX', 'The Hermit', hermit],
  [10, 'X', 'Wheel of Fortune', wheel],
  [11, 'XI', 'Justice', justice],
  [12, 'XII', 'The Hanged Man', hangedMan],
  [13, 'XIII', 'Death', death],
  [14, 'XIV', 'Temperance', temperance],
  [15, 'XV', 'The Devil', devil],
  [16, 'XVI', 'The Tower', tower],
  [17, 'XVII', 'The Star', theStar],
  [18, 'XVIII', 'The Moon', moon],
  [19, 'XIX', 'The Sun', sun],
  [20, 'XX', 'Judgment', judgment],
  [21, 'XXI', 'The World', world],
];
export const DECK = CARDS.map(([id, numeral, name, draw]) => ({
  file: `${String(id).padStart(2, '0')}-${name.toLowerCase().replace(/ /g, '-')}`,
  svg: () => card(id, numeral, name, draw()),
}));
