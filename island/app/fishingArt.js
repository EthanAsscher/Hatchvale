import { fishList, highlight, shoals, reelPrompt, tiers } from './fishing.js';
const ink = '#202447',
  cream = '#fff8df',
  white = '#fff',
  lemon = '#ffdf52',
  aqua = '#78fff3',
  pi = Math.PI,
  { sin, cos, min, max } = Math;
function wash(c, y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((col, j) => g.addColorStop(j / (colors.length - 1), col));
  c.fillStyle = g;
  c.fillRect(0, y, 960, h);
}
function tint(from, to, t) {
  return 'rgb(' + from.map((v, j) => Math.round(v + (to[j] - v) * t)).join(',') + ')';
}
// The same little swimmers appear in the water, on the trophy card, and in the journal.
export function specimen(c, b, id, x, y, scale, t = 0, facing = 1, dim = false, angle = 0) {
  const { oval, line, poly, at, star } = b,
    { color, fin } = fishList[id];
  const h = [20, 14, 24, 29, 25, 18, 24, 22, 17, 16, 23, 22][id],
    tail = sin(t * 7 + id);
  at(x, y, scale, angle, () => {
    c.scale(facing, 1);
    if (dim) c.globalAlpha *= 0.73;
    const outline = dim ? '#0d4269' : ink;
    if (id === 9) {
      line(outline, 4, -14, 0, -46, 4, -63, 8 * tail, -74, 4 * tail);
      poly(color, [-27, 0, -30, -33 - tail * 4, 20, -13, 28, 2, -4, 12, -33, 33 + tail * 4], outline, 3);
      line(fin, 3, -19, -23, 3, -14, -6, -10);
      line(fin, 3, -23, 22, -6, 10);
    } else {
      const spread = id === 11 || id === 10 ? 34 : 21;
      at(-22, 0, 1, tail * 0.16, () => {
        poly(fin, [5, 0, -32, -spread, -27, 0, -32, spread], outline, 3);
        line(cream, 2, -21, -9, -8, 0, -21, 9);
        if (id === 11 || id === 5) {
          oval(-23, 15, 12, 6, fin, ink, 2);
          oval(-23, -15, 12, 6, fin, ink, 2);
        }
      });
      if (id === 7 || id === 3)
        for (let j = 0; j < 8; j++) {
          const a = ((j + 2) * pi) / 6;
          poly(
            fin,
            [
              24 * cos(a - 0.38),
              h * sin(a - 0.38),
              43 * cos(a),
              1.45 * h * sin(a),
              25 * cos(a + 0.38),
              h * sin(a + 0.38),
            ],
            outline,
            2.5,
          );
        }
      else if (id === 4 || id === 8 || id === 10) {
        poly(fin, [-25, -9, -18, -36, -9, -31, -5, -43, 14, -12], outline, 3);
        line(white, 2, -11, -17, -14, -26, -4, -20);
      } else oval(-5, -h * 0.86, 14, 8, fin, outline, 3);
      if (id === 6) {
        line(outline, 3, 9, -17, 13, -35, 32, -41, 39, -32);
        oval(39, -29, 7, 7, fin, outline, 2);
        oval(40, -31, 3, 3, white, null);
      }
    }
    oval(0, 0, 32, h, color, outline, 3);
    c.save();
    c.clip();
    oval(4, h * 0.91, 35, h * 0.52, id === 9 ? '#9e9aee' : cream, null);
    if ([0, 1, 4, 7].includes(id)) {
      for (let i = -19; i <= 3; i += 13)
        line(id === 4 ? '#255b9b' : cream, 6, i + 6, -h, i - 1, 0, i + 3, h * 0.72);
    } else if (id === 5 || id === 11) {
      oval(-13, -11, 12, 12, fin, null);
      oval(19, -h, 14, 10, fin, null);
      oval(0, 13, 8, 5, fin, null);
    } else
      for (let j = 0; j < 6; j++)
        oval(-22 + (j % 3) * 9, -h * 0.45 + Math.floor(j / 3) * 9, 2.3, 2.3, fin, null);
    oval(-5, -h * 0.72, 12, 2.6, '#ffffff91', null);
    c.restore();
    if ([8, 10].includes(id)) line(fin, 3, -19, -2, 4, -6, -2, 1, 4, 3);
    at(-8, 6, 1, 0.28 * sin(t * 5), () => oval(-3, 0, 10, 5, fin, outline, 2));
    if (id === 11)
      at(2, -h - 3, 1, -0.11, () => {
        poly(lemon, [-12, 5, -16, -12, -6, -6, 0, -17, 6, -6, 16, -12, 12, 5], ink, 2.6);
        oval(0, -3, 3, 3, '#ff526b', ink, 1.4);
      });
    if (id === 9 || id === 10) star(-7, -10, 6, lemon, 4, 0, null);
    oval(16, -4, 7, 8, white, outline, 2);
    oval(18, -4, 5, 6, ink, null);
    oval(17, -7, 2.5, 2.5, white, null);
    oval(12, 6, 5, 2.7, '#ff9393', null);
    line(ink, 2, 24, 3, 27, 5, 31, 4);
  });
}
function water(c, b, t, p) {
  const { oval, poly, box, line, star, at, bubble } = b;
  const dark = max(0, p * 2 - 1),
    dusk = min(p * 2, 1);

  wash(
    c,
    0,
    209,
    tint([67, 185, 249], [240, 126, 146], dusk * (1 - dark)),
    tint([255, 247, 180], [255, 162, 86], dusk),
  );
  c.globalAlpha = dark;
  wash(c, 0, 209, '#251f63', '#6446a7', '#fc99a5');
  c.globalAlpha = 1;
  for (let j = 0; j < 26; j++)
    star((j * 331) % 962, (j * 47) % 123, 1.5 + 1.2 * sin(t + j), `rgba(255,255,255,${dark})`, 4, 0, null);
  const sunY = 66 + 108 * p;
  for (let j = 4; j >= 0; j--) oval(527, sunY, 28 + j * 15, 28 + j * 15, j ? '#ffefa13b' : '#fffbc9', null);
  if (dark) {
    c.globalAlpha = dark;
    oval(342, 134 - 79 * dark, 25, 25, cream, null);
    oval(354, 124 - 79 * dark, 22, 22, '#453181', null);
    c.globalAlpha = 1;
  }
  c.globalAlpha = 0.84 - dark * 0.5;
  for (let j = 0; j < 6; j++) {
    const x = ((j * 459 + t * 3) % 1240) - 140,
      y = 32 + j * 17;
    for (let i = -1; i <= 1; i++) oval(x + 30 * i, y + 7 * i * i, 25, 19 - 6 * i * i, white, null);
    box(x - 65, y + 4, 133, 15, white, 9, null);
  }
  c.globalAlpha = 1;
  for (let j = 0; j < 3; j++) {
    const x = 382 + 155 * sin(t * 0.13 + j * 0.48),
      y = 45 + 10 * sin(t * 0.32 + j * 5),
      h = 4 + sin(t * 4 + j) * 5;
    line('#393465', 2.6, x - 9, y - h, x - 3, y - 2, x, y + 2, x + 3, y - 2, x + 9, y - h);
  }
  for (let j = 0; j < 17; j++) {
    const x = j * 60 + 15,
      h = 16 + 22 * (1 + sin(j * 2.21)) * (0.67 + 0.33 * cos(j * 2.1));
    oval(x, 164, 61, h, tint([120, 186, 214], [79, 57, 134], p), null);
  }
  const land = tint([43, 158, 155], [44, 45, 97], p);
  for (let j = 0; j < 7; j++) oval(705 + j * 45, 166, 45, 27 + 12 * cos(j), land, null);
  at(793, 137, 1, 0, () => {
    poly(cream, [-20, 0, -11, -63, 11, -63, 20, 0], ink, 3);
    poly('#ef5554', [-15, -39, 15, -39, 18, -21, -18, -21], null);
    box(-15, -80, 30, 19, lemon, 3, ink, 3);
    line(ink, 3, 0, -80, 0, -61);
    poly('#ff6363', [-21, -80, 0, -96, 21, -80], ink, 3);
    line(ink, 3, 0, -97, 0, -103);
    box(-5, -14, 10, 17, ink, 5, null);
    const dx = 335 * sin(t * 1.2);
    if (dark) poly('rgba(255,242,140,' + dark * 0.26 + ')', [0, -69, dx, -100, dx, -40], null);
  });
  for (let j = 0; j < 6; j++)
    oval(661 + j * 56, 163, 55, 16 + 7 * sin(j), tint([36, 117, 132], [51, 36, 95], p), null);
  wash(c, 164, 40, tint([40, 195, 216], [130, 105, 222], p), tint([93, 250, 234], [99, 213, 241], p));
  for (let j = 0; j < 34; j++) {
    const y = 168 + ((j * 19) % 32),
      x = ((j * 139 + t * 12) % 1050) - 50;
    line('#fffce5ad', 2, x, y, x + 11 + (j % 6) * 6, y);
  }
  for (let j = 0; j < 10; j++) {
    const x = 527 + cos(j * 11 + t * 2) * (4 + j * 2);
    line('#fff5b5ab', 3, x - j * 3, 166 + j * 4, x + j * 3, 166 + j * 4);
  }
  at(620 - t * 2, 166 + sin(t * 2) * 2, 0.74, sin(t) * 0.065, () => {
    poly('#aa553d', [-36, -4, 38, -4, 24, 8, -22, 8], ink, 3);
    line(ink, 3, 0, -4, 0, -59);
    poly(cream, [4, -51, 32, -10, 4, -10], ink, 2);
    poly('#ff795a', [-5, -42, -29, -10, -5, -10], ink, 2);
  });
  wash(
    c,
    201,
    339,
    tint([70, 236, 219], [65, 203, 244], p),
    tint([17, 157, 201], [47, 114, 205], p),
    tint([14, 63, 138], [39, 25, 86], p),
  );
  for (let j = 0; j < 11; j++) {
    const x = j * 115 - 40 + sin(t + j * 3) * 16;
    poly('#cbfff51a', [x, 202, x + 28 + (j % 3) * 11, 202, x - 105, 510, x - 198, 511], null);
  }
  for (let j = 0; j < 33; j++) {
    const x = j * 30,
      y = 201 + sin(t * 3 + x * 0.035) * 2;
    line(j % 3 ? '#b8ffef' : white, 5, x, y, x + 30, 201 + sin(t * 3 + (x + 30) * 0.035) * 2);
  }
  for (let j = 0; j < 18; j++) {
    const x = ((j * 93 + t * 25) % 1066) - 49,
      y = 273 + ((j * 73) % 186) + sin(j + t * 2) * 8;
    oval(x, y, 13, 6, '#104f852e', null);
    poly('#104f852e', [x - 8, y, x - 21, y - 6, x - 21, y + 6], null);
  }
  for (let j = 0; j < 22; j++) {
    const y = 528 - ((j * 43 + t * (19 + (j % 5) * 5)) % 320);
    bubble(((j * 331) % 947) + cos(t + j) * 6, y, 2 + (j % 4));
  }
  for (let j = 0; j < 12; j++) {
    const x = j * 89;
    oval(x, 520, 96, 36 + 27 * cos(j * 7), '#1f457a', null);
    for (let i = 0; i < 4; i++) {
      const h = 33 + 19 * (1 + sin(j + i * 7));
      line(
        j % 2 ? '#12647f' : '#207288',
        9,
        x + i * 14,
        500,
        x + 18 * i + 7,
        486 - h * 0.3,
        x + 12 * i + sin(t + i) * 7,
        485 - h,
      );
    }
  }
  for (let j = 0; j < 3; j++)
    at([37, 870, 924][j], 514, j === 1 ? 0.64 : 1, 0, () => {
      const pink = j === 1 ? '#ffb876' : '#f46882';
      for (const [col, w] of [
        [ink, 20],
        [pink, 14],
      ]) {
        line(col, w, 0, 0, 3, -41, -5, -67, 0, -86);
        line(col, w, 1, -38, -23, -49, -30, -71);
        line(col, w, 3, -19, 26, -39, 34, -59);
      }
      oval(0, -83, 5, 5, '#ffd3bb', null);
    });
  for (let j = 0; j < 23; j++) oval(j * 45, 538, 41, 24 + 12 * cos(j * 3), '#222966', null);
  for (const x of [47, 238]) {
    box(x - 16, 146, 32, 245, '#905443', 6, ink, 4);
    line('#ca8464', 5, x - 6, 178, x - 6, 380);
    for (let j = 0; j < 3; j++) box(x - 22, 177 + 9 * j, 44, 10, '#f7c58e', 5, ink, 2);
    box(x - 17, 205, 34, 185, '#0a5d88a3', 7, null);
    for (let j = 0; j < 5; j++) oval(x - 14 + 7 * j, 324 + sin(j * 3) * 13, 7, 10, '#b29eae', ink, 2);
  }
  box(-32, 151, 310, 25, '#cf7b51', 7, ink, 4);
  for (let j = 0; j < 5; j++) {
    box(-14 + j * 58, 143, 61, 14, '#ffcd83', 4, ink, 3);
    oval(j * 58 + 14, 164, 3, 3, ink, null);
  }
  box(64, 111, 56, 33, '#f85d4d', 7, ink, 4);
  box(61, 101, 62, 14, cream, 6, ink, 4);
  box(86, 109, 13, 12, lemon, 3, ink, 2);
  line(ink, 5, 17, 144, 17, 53, 57, 53, 57, 64);
  oval(57, 80, 42, 42, '#ffe77532', null);
  box(42, 63, 30, 35, '#ff8145', 7, ink, 3);
  box(46, 68, 22, 24, lemon, 4, null);
  line(ink, 3, 43, 74, 70, 74, 43, 90, 70, 90);
}

export function fishingArt(c, b, fg, f, pilot, calm) {
  const { box, line, oval, star, at, poly, label } = b;
  function rod(t, stage, tipX, tipY, bend, x, y, splash, tilt = 0) {
    const { line, oval, at } = f;
    const baseX = stage ? 303 : 216,
      baseY = stage ? 181 : 123;
    fg.beginPath();
    fg.moveTo(baseX, baseY);
    fg.quadraticCurveTo((baseX + tipX) / 2 - 14, tipY - 30 - bend, tipX, tipY);
    fg.strokeStyle = ink;
    fg.lineWidth = stage ? 16 : 9;
    fg.stroke();
    fg.strokeStyle = '#ffae58';
    fg.lineWidth = stage ? 9 : 4;
    fg.stroke();
    oval(baseX, baseY, stage ? 16 : 10, stage ? 16 : 10, lemon, ink, 3);
    oval(baseX, baseY, 4, 4, ink, null);
    fg.beginPath();
    fg.moveTo(tipX, tipY);
    fg.quadraticCurveTo((x + tipX) / 2, (y + tipY) / 2 + min(75, max(0, 50 - bend * 2)), x, y);
    fg.strokeStyle = '#144997';
    fg.lineWidth = stage ? 8 : 5;
    fg.stroke();
    fg.lineWidth = stage ? 4 : 2.6;
    fg.strokeStyle = white;
    fg.stroke();
    if (splash >= 0 && splash < 20) {
      const u = splash / 20;
      for (let i = -4; i <= 4; i++) {
        const xx = x + u * i * 16;
        oval(xx, 200 - 4 * u * (1 - u) * (29 + ((i * i) % 3) * 30), 4, 6, white, null);
      }
      oval(x, 201, 23 + u * 78, 5 + u * 8, null, '#fff', 3 * (1 - u));
    }
    at(x, y, stage ? 1.6 : 1, tilt, () => {
      line(ink, 5, 0, -18, 0, 18);
      oval(0, -11, 6, 10, '#ff7649', ink, 3);
      oval(0, 1, 12, 14, '#ff474e', ink, 3);
      oval(0, 6, 10, 7, cream, null);
      oval(-4, -5, 3, 3, white, null);
    });
  }
  function pet(x, y, r, a) {
    pilot.style.cssText = `left:${x / 9.6}%;top:${y / 5.4}%;width:${r / 9.6}%;transform:translate(-50%,-50%) rotate(${a}deg)`;
  }
  function swimming(id, i, t, highlighted, alpha = 1) {
    c.save();
    c.globalAlpha = alpha;
    const x = shoals[i],
      y = 286 + 36 * i,
      z = id === 11 ? 1.72 : 1.06 + i * 0.23,
      dx = sin(t * 0.94 + i * 2);
    const golden = id === 11,
      col = golden ? lemon : highlighted ? white : '#99fffa';
    if (highlighted || golden) {
      oval(x, y, 94, 68, golden ? '#ffcf382e' : '#85fffd31', col, 3);
      for (let j = 0; j < 4; j++)
        star(x + (j % 2 ? 85 : -85), y + (j < 2 ? -35 : 35), 6 + 3 * sin(t * 4 + j), col, 4, 0, null);
      if (highlighted)
        poly(
          col,
          [x - 15, 226 + sin(t * 4) * 4, x + 15, 226 + sin(t * 4) * 4, x, 242 + sin(t * 4) * 4],
          ink,
          3,
        );
    } else oval(x, y, 88, 58, '#063e792e', '#7cfff18c', 2);
    specimen(c, b, id, x + dx * 19, y + sin(t * 3 + i) * 7, z, t, cos(t * 0.94 + i * 2) > 0 ? 1 : -1, true);
    label(x, y + 59, golden ? 'Crown koi' : ['Shallows', 'Reef', 'Deep'][i], col, 24);
    c.restore();
  }
  function prompt(msg, color = white) {
    box(247, 453, 466, 63, '#192044eb', 30, '#80f4ff', 3);
    label(480, 486, msg, color, 31);
  }
  function meter(s, t) {
    const frac = min(1, s.landed / 100),
      hot = s.surge > 0,
      bad = s.tension >= 72,
      urgent = s.slack > 38;
    const col = urgent ? lemon : hot || bad ? '#ff8578' : aqua;
    box(162, 424, 636, 101, '#141944ed', 26, col, 3);
    label(320, 457, reelPrompt(s), col, 34);
    label(321, 497, urgent ? 'Line going slack' : hot ? 'Fish pulling!' : 'Tension', white, 23);
    box(490, 450, 257, 14, '#123d69', 7, ink, 2);
    box(490, 450, Math.max(1, 257 * frac), 14, lemon, 7, null);
    star(490 + 257 * frac, 456, 14, lemon, 5, t, ink);
    box(490, 485, 257, 19, '#3cd9ad', 6, ink, 2);
    box(668, 485, 79, 19, '#ff565b', 6, null);
    for (let j = 1; j < 6; j++) line('#17234750', 3, 490 + j * 43, 486, 490 + j * 43, 503);
    box(483 + min(257, 2.57 * s.tension), 478, 13, 33, white, 6, ink, 3);
  }
  function draw(s, book = {}) {
    const t = calm ? 0 : s.t,
      age = s.n - s.since,
      phase = s.phase;
    fg.clearRect(0, 0, 960, 540);
    water(c, b, t, s.n / s.limit);
    const reeling = phase === 'reel',
      struck = phase === 'bite',
      hooking = phase === 'cast',
      display = phase === 'caught',
      fail = phase === 'lost',
      aim = phase === 'aim';
    const pull = reeling ? (s.surge ? 10 : s.down ? -10 : 4) : 0;
    const backswing = hooking ? sin((min(age, 15) * pi) / 15) * 22 : 0;
    pet(
      173 + pull * 0.37,
      94 + 2 * sin(3 * t) - (display ? sin(min(1, age / 24) * pi) * 25 : 0),
      129,
      pull - backswing + 2 * sin(t * 3),
    );
    box(614, 12, 332, 54, '#20234fe8', 27, '#e4fffe', 3);
    specimen(c, b, 0, 653, 39, 0.56, t);
    label(705, 40, String(s.basket.length), white, 28);
    line('#ffffff56', 2, 746, 24, 746, 54);
    oval(786, 39, 17, 17, lemon, ink, 3);
    star(786, 39, 10, '#ff9a19', 5, 0, null);
    label(869, 40, s.loot + ' / 24', lemon, 27);
    for (let j = 0; j < 3; j++) star(682 + j * 32, 90, 13, s.chain > j ? lemon : '#2c3a71', 5, 0, ink);
    const royal = aim ? s.shoal[2] === 11 : s.target.id === 11;
    label(
      845,
      91,
      s.crowns ? 'Crown caught' : royal ? 'Crown koi!' : 'Koi streak',
      royal ? lemon : white,
      23,
    );
    const xTip = aim ? 320 : reeling ? 322 + pull * 2 : 346 - backswing * 1.9,
      yTip = aim ? 55 : reeling ? 56 + pull * 2 : 72 - backswing * 1.8;
    if (aim) {
      for (let i = 0; i < 3; i++) swimming(s.shoal[i], i, t, i === highlight(s));
      rod(t, false, xTip, yTip, 2, xTip, 155 + sin(4 * t) * 5, -1);
      prompt(
        s.down ? 'Release to cast' : s.shoal[2] === 11 ? 'Cast for the Crown koi!' : 'Tap a shoal to cast',
        s.shoal[2] === 11 ? lemon : white,
      );
      return;
    }
    const { lane, id, tier } = s.target,
      bx = shoals[lane],
      by = 284 + lane * 37,
      z = id === 11 ? 1.75 : 1 + lane * 0.22;
    const lunge = hooking && s.nibble ? max(0, 1 - (age - s.nibble) / 11) : 0;
    if (hooking || struck || reeling) {
      if (!reeling) for (let j = 0; j < 3; j++) if (j !== lane) swimming(s.shoal[j], j, t, false, 0.32);
      const v = hooking ? min(1, age / 21) : 1,
        frac = reeling ? s.landed / 100 : 0;
      const x = 320 + (bx - 320) * v - (bx - 305) * frac + (reeling ? sin(t * 8) * (s.surge ? 22 : 9) : 0);
      const y = hooking
        ? 155 + 46 * v - 340 * v * (1 - v) + lunge * 10 + sin(t * 5) * 2
        : struck
          ? 244 + sin(t * 10) * 5
          : 205 + sin(t * 8) * 3;
      const chase = hooking ? min(1, age / 40) : 1;
      const fx =
        (hooking ? bx : x) + z * 33 + (1 - chase) * (lane === 2 ? 10 : 44) + (1 - lunge) * (hooking ? 22 : 0);
      const fy = hooking
        ? by + sin(t * 5) * 3 - lunge * 10
        : reeling
          ? 224 + (by - 224) * (1 - frac) + sin(t * 12) * 5
          : by;
      const lineY = hooking ? y + (by - 201) * v : struck ? by : fy;
      const drop = hooking ? age - 21 : struck ? age : reeling && s.surge ? age % 20 : -1;

      line('#d8fff9', 2.5, x, y, x, lineY);
      oval(x, lineY, 6.5, 7, '#f58577', cream, 2.5);
      specimen(
        c,
        b,
        id,
        fx,
        fy,
        z,
        t * (reeling ? 2 : 1),
        -1,
        false,
        hooking ? 0.07 * sin(t * 5) : reeling ? 0.29 * sin(t * 10) : 0.12,
      );
      if (reeling && s.surge) {
        for (let j = 0; j < 5; j++)
          line('#f2fcffad', 3, fx + 52, fy - 26 + j * 13, fx + 63 + sin(j + t * 12) * 11, fy - 26 + j * 13);
      }
      rod(t, false, xTip, yTip, reeling ? 26 : 0, x, y, drop, lunge * 0.37);
      if (hooking) {
        prompt(lunge ? 'Nibble… wait!' : 'Wait for BITE', lunge ? lemon : white);
      } else if (struck) {
        const radius = 35 + (calm ? 0 : sin(t * 16) * 3);
        oval(bx, 143, radius, radius, '#ff5658', ink, 4);
        label(bx, 144, '!', white, 49);
        prompt('BITE!  Hold now', lemon);
        box(312, 510, 336 * (1 - age / s.window), 6, lemon, 3, null);
      } else {
        if (age < 31) label(486, 140, s.precise ? 'Perfect hook!' : 'Hooked!', lemon, 29);
        meter(s, t);
      }
    } else if (fail) {
      rod(t, false, xTip, yTip, 6, 342, 139, -1);
      specimen(c, b, id, bx + age * 9, by + age * 2, z, t * 3, 1);
      label(495, 302, s.loss, '#ffae8f', 49);
      prompt('One heart lost', '#ffae8f');
    } else if (display) {
      const u = calm ? 1 : min(1, age / 24);
      const x = 306 + 164 * u,
        y = 201 - 490 * u * (1 - u) + 74 * u;
      const item = s.basket.at(-1);
      rod(t, false, 305, 51, 9, 310, 131, age);
      if (u >= 0.91) {
        oval(480, 276, 169, 126, '#ffffef2e', null);
        for (let j = 0; j < 12; j++) {
          const a = (pi * j) / 6 + t * 0.3;
          star(
            480 + 181 * sin(a),
            269 + 110 * cos(a),
            7 + 5 * sin(t * 7 + j),
            j % 2 ? white : lemon,
            4,
            a,
            null,
          );
        }
        const prev = s.basket
          .slice(0, -1)
          .filter((o) => o.id === id)
          .map((o) => o.length);
        const best = max(book[id]?.best || 0, ...prev);
        const badge = !best ? 'New species' : item.length > best ? 'New record' : '';
        label(480, 110, tiers[tier] + (badge ? ' · ' + badge : ''), aqua, 25);
        label(480, 151, fishList[id].name, lemon, 40);
        label(480, 408, item.length + ' cm  ·  +' + item.pts + ' pts', white, 34);
        prompt('+' + item.coins + ' coins  ·  Streak ×' + s.chain, lemon);
      }
      specimen(c, b, id, x, y, z + (2.34 - z) * u, t, 1, false, (1 - u) * -1.7);
    }
  }
  function poster() {
    water(c, b, 0, 0.16);
    pet(214, 137, 278, -10);
    box(-10, 233, 374, 43, '#c87c46', 8, ink, 7);
    box(-10, 223, 390, 23, '#ffdd9c', 8, ink, 6);
    for (const x of [44, 294]) box(x - 23, 274, 46, 227, '#875347', 5, ink, 6);
    rod(0, true, 515, 71, 7, 544, 210, 9);
    line(white, 5, 544, 241, 555, 334);
    specimen(c, b, 11, 682, 338, 3.88, 0.22, -1, false, 0.26);
    star(821, 216, 24, lemon, 4, 0, null);
    star(479, 381, 15, white, 4, 0, null);
    for (let i = 0; i < 4; i++) b.bubble(486 + i * 19, 313 - i * 29, 8 + (i % 2) * 3);
  }
  return { draw, poster, event() {} };
}
