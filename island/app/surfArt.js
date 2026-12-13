import { surfStage, pocket, crest, foamEdge, spinTicks, surfAir } from './surf.js';
const { sin, cos, PI } = Math,
  TAU = 2 * PI;
const cap = (v) => Math.max(0, Math.min(1, v)),
  loop = (x, m) => ((x % m) + m) % m;
const deep = '#112b59',
  white = '#fffeef',
  gold = '#ffd943',
  aqua = '#65fff4',
  blue = '#0b558e';
const skies = [
  ['#42bafa', '#c3faff', '#1587c5', '#4dfff5', '#038dcc', '#064d9b'],
  ['#7972e8', '#ffccad', '#3978ba', '#42f0ed', '#196dc0', '#353582'],
  ['#48247c', '#ff9d78', '#7855a1', '#80ddff', '#3a59c7', '#302067'],
];
const skyCoin = (x, y, r, spin, b) => {
  b.at(x, y, r, 0, () => {
    const w = 19 + 9 * Math.abs(cos(spin));
    b.oval(0, 2, w, 29, '#c76d11', deep, 4);
    b.oval(-1, -1, w - 1, 27, '#ffea36', '#ffaf17', 3);
    b.oval(-1, -1, w * 0.7, 20, '#ffa21d', '#fffaae', 3);
    b.star(-1, -1, 15, '#ffec75', 4, 0, '#da7c18');
    b.line(white, 4, 2 - w, -7, 7 - w, -17, 14 - w, -21);
  });
};
export function surfArt(c, b, fg, f, pilot, calm) {
  let zoom = 1,
    panX = 0,
    panY = 0;
  const X = (x) => x * zoom + panX,
    Y = (y) => y * zoom + panY;
  const { box, oval, poly, line, at, label, star } = b,
    fx = [];
  function gradient(y0, y1, ...cols) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
    return g;
  }
  function paint(ctx, d, fill, stroke, width = 2) {
    const shape = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(shape);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(shape);
    }
  }
  function cloud(x, y, r) {
    at(x, y, r, 0, () => {
      paint(c, 'M-106 21Q-94 -8 -65 5Q-40 -48 -7 -19Q32 -76 68 -3Q101 -11 122 19Q35 28 -106 21', '#ffffffa8');
      paint(c, 'M-99 22Q-78 11 -40 16Q-27 -7 1 6Q30 -24 54 13Q94 9 112 21Z', '#fff9d483');
    });
  }
  function island(t, l) {
    at(loop(1065 - t, 1490) - 260, 175, 0.81, 0, () => {
      paint(
        c,
        'M-240 0 Q-196 -14 -165 -8 Q-141 -50 -118 -42 Q-81 -74 -44 -40 Q-14 -56 17 -31 Q53 -50 94 -18 Q135 -25 175 3Z',
        '#306f87',
      );
      paint(c, 'M-160 -17 Q-99 -81 -34 -23 Q42 -52 109 -11 Q-2 7 -160 -17', '#4aba85');
      for (const [x, y, r] of [
        [-15, -23, 0.85],
        [-72, -21, 0.56],
        [75, -13, 0.4],
      ]) {
        at(x, y, r, 0.1, () => {
          paint(c, 'M-5 4 Q6 -65 -15 -85 Q-2 -95 8 4', '#784c5b');
          for (let i = 0; i < 7; i++)
            at(-11, -82, 1, i * 0.64 - 3.54, () =>
              paint(
                c,
                'M0 0Q38 -40 59 6Q39 -4 26 -1L24 -7L17 0Z',
                i % 2 ? '#54d195' : '#148778',
                '#186181',
                2,
              ),
            );
        });
      }
      oval(0, -3, 210, 8, l === 2 ? '#ffb483' : '#ffe3a4', null);
    });
  }
  function skyline(s, p, stage) {
    const t = s.t;
    c.fillStyle = gradient(0, 173, p[0], p[1]);
    c.fillRect(0, 0, 960, 205);
    const sunX = 700 + sin(s.t * 0.13) * 67,
      sy = 75 + stage * 30;
    for (let j = 3; j > 0; j--) oval(sunX, sy, 31 + j * 14, 31 + j * 14, '#fff2b632', null);
    oval(sunX, sy, 32, 32, stage === 0 ? '#fffbd1' : '#ffea85', null);
    if (stage === 2)
      for (let i = 0; i < 36; i++)
        star((i * 347) % 960, 9 + ((i * 43) % 81), 2 + sin(i + s.t * 3), white, 4, 0, null);
    for (let i = 0; i < 5; i++)
      cloud(loop(379 * i - 14 * t, 1220) - 129, 57 + ((i * 43) % 76), 0.5 + 0.3 * sin(i * 2) * sin(i * 2));
    for (let j = 0; j < 3; j++)
      at(loop(302 + 25 * t - j * 30, 1040) - 40, 65 + 15 * sin(j + t * 0.68), 0.79, 0, () => {
        const wing = sin(t * 4 + j * 0.7) * 5 - 6;
        paint(c, 'M-13 ' + wing + 'Q-7 -7 0 1Q5 -7 13 ' + wing, null, deep, 3);
        line(white, 2, -12, wing, -4, -4);
      });
    c.fillStyle = p[2];
    c.fillRect(0, 162, 960, 115);
    line(white, 2, 0, 162, 960, 162);
    island(s.dist * 0.105, stage);
    for (let i = 0; i < 37; i++) {
      const x = loop(i * 287 - t * 91, 1010) - 30,
        y = 164 + ((i * 7) % 39);
      line(i % 3 === 0 ? white : '#84e3ff', 2, x, y, x + 10 + (i % 5) * 7, y);
    }
  }
  function wave(s, stage, p) {
    const t = s.t,
      n = s.n,
      lip = s.lip,
      span = pocket(n);
    const points = [];
    for (let x = -10; x <= 980; x += 10) points.push(x, crest(x, t));
    poly(gradient(180, 525, p[3], p[4], p[5], p[4]), [...points, 980, 550, -10, 550], null);
    for (let i = 0; i < 28; i++) {
      const x = loop(i * 38 - s.dist * 0.44, 1120) - 80,
        y = crest(x, t);
      poly(
        i % 3 === 0 ? '#00298418' : '#89ffff33',
        [x, y + 9, x + 40, y + 15, x - 15, y + 97 + 30 * sin(i), x - 6, y + 58, x - 59, y + 103],
        null,
      );
    }
    // Draw the refracted light winding down the face and bending into the trough.
    c.save();
    for (let i = 0; i < 18; i++) {
      const u = loop(i * 79 - s.dist * 0.79, 1422) - 163,
        v = crest(u, t);
      c.translate(u, v);
      paint(
        c,
        'M0 12C-113 136 -209 236 63 286Q-139 223 -48 113L-73 128Q-46 79 0 12',
        i % 3 ? '#46f4ff31' : '#12348921',
      );
      paint(c, 'M-13 32Q-55 85 -78 144', null, '#b6fffd47', 3 + (i % 3));
      c.translate(-u, -v);
    }
    c.restore();
    poly(null, points, '#007dc1', 30);
    poly(null, points, p[3], 26);
    poly(null, points, white, 12);
    for (let i = 0; i < 72; i++) {
      const x = loop(i * 15 - s.dist * 0.62, 1030) - 20,
        y = crest(x, t);
      oval(
        x,
        y - 1,
        9 + 7 * Math.abs(cos(i)),
        5 + 5 * sin(t * 4 + i) ** 2,
        i % 6 ? '#fffef4' : '#d0fff8',
        null,
      );
      if (!calm && i % 6 === 0) oval(x + 12, y - 12 - sin(i * 4 + t * 3) * 8, 4, 3, white, null);
    }
    // Receding bands of light show the playable pocket behind the lip.
    at(lip, 0, 1, 0, () => {
      const w = span;
      const swirl = c.createRadialGradient(101, 343, 15, 137, 355, 286);
      swirl.addColorStop(0, '#112363ee');
      swirl.addColorStop(0.38, '#003f91aa');
      swirl.addColorStop(0.78, '#4bdbf32b');
      swirl.addColorStop(1, '#c0ffff00');
      oval(137, 355, 305, 190, swirl, null);
      paint(
        c,
        'M-185 482Q-135 263 11 164Q154 65 300 213Q87 310 143 424Q228 473 494 482Q266 502 -185 482Z',
        gradient(146, 482, p[3], p[4], p[5], p[4]),
      );
      for (let j = 0; j < 9; j++) {
        const x = w + 54 - loop(j * 27 + s.dist * 0.32, 243);
        paint(
          c,
          'M' +
            (x + 113) +
            ' 226 C' +
            (x - 112) +
            ' 224 ' +
            (x - 165) +
            ' 437 ' +
            (x + 71) +
            ' 462 Q' +
            (x - 93) +
            ' 409 ' +
            (x + 113) +
            ' 226',
          j % 2 ? '#0815671a' : '#b5fbff17',
        );
      }
      const a = foamEdge(span, 230);
      paint(c, 'M' + a + ' 230 Q' + (span - 39) + ' 356 ' + (span + 42) + ' 452', null, '#87fdff5f', 4);
      for (let j = 0; j < 11; j++) {
        const y = 234 + loop(17 * j + t * 56, 215),
          x = foamEdge(span, y);
        star(x, y, 4 + 2 * sin(n * 0.07 + j), aqua, 4, 0, null);
      }
    });
    for (let j = 0; j < 61; j++) {
      const x = loop(j * 153 - s.dist * (1 + (j % 4) * 0.2), 1160) - 110;
      const y = 264 + ((j * 13) % 251);
      line(
        j % 5 === 1 ? '#cdffffa6' : '#4bddff5a',
        1 + (j % 4),
        x,
        y,
        x + 14 + (j % 8) * 8,
        y + 4 * sin(j + t),
      );
    }
  }
  function foam(s, p, stage, fg, f) {
    const x = s.lip,
      h = pocket(s.n),
      t = s.t,
      tip = h + 70 + 23 * sin(t * 2.81);
    const swell = 1 + 0.115 * sin(t * 2.22) + 0.075 * cos(t * 4.178);
    f.at(x, 0, 1, 0, () => {
      // The breaking crest curves over the rider, while the thicker foam
      // edge below meets the same parabola used for a wipeout.
      fg.save();
      fg.translate(0, 282);
      fg.scale(1, swell);
      fg.translate(0, -282);
      const outer =
        'M-630 128 Q-395 171 -154 119 Q134 33 ' +
        tip +
        ' 182 C' +
        (tip + 29) +
        ' 208 ' +
        (tip - 8) +
        ' 245 ' +
        (tip - 52) +
        ' 235 C143 198 23 240 6 335 Q-27 437 126 493 L-630 493Z';
      paint(fg, outer, gradient(82, 494, p[3], p[4], p[2], p[3]), '#cefffe', 6);
      paint(fg, 'M-563 201Q-122 30 162 137Q-151 94 -253 278L-242 241Q-371 264 -563 431Z', '#bcfff73e');
      paint(fg, 'M-250 449Q-116 139 162 156Q-65 169 -146 337L-147 293Q-229 369 -250 449Z', '#83fff477');
      paint(
        fg,
        'M-77 357Q-48 168 ' + (tip - 14) + ' 175Q66 132 -33 247L-31 236Q-72 281 -77 357',
        '#b4fff6ae',
      );
      paint(fg, 'M-63 368Q-37 220 115 201Q-2 224 -63 368', '#70fff6');
      const edge =
        'M-530 136 Q-362 165 -144 114 Q143 31 ' +
        tip +
        ' 181 Q' +
        (tip + 28) +
        ' 219 ' +
        (tip - 37) +
        ' 229 C154 196 36 229 5 318 Q-30 411 100 486';
      paint(fg, edge, null, '#71dcf6', 34);
      paint(fg, edge, null, white, 19);
      const bubbles = (x, y, r, i) => {
        f.oval(x, y, r * 1.4, r, i % 5 === 0 ? '#c0f8ff' : white, null);
        if (!calm && i % 3 === 0) f.oval(x + 6 * cos(i), y - r * 2 - (i % 7), 3, 3, white, null);
      };
      for (let i = 0; i < 36; i++) {
        const q = loop(i * 0.0288 + t * 0.29, 1),
          v = 1 - q;
        bubbles(
          -144 * v * v + 286 * q * v + tip * q * q,
          114 * v * v + 62 * q * v + 181 * q * q,
          8 + 8 * sin(t * 5 + i) ** 2,
          i,
        );
      }
      for (let i = 0; i < 30; i++) {
        const q = loop(i / 30 + t * 0.6, 1),
          v = 1 - q;
        bubbles(
          (tip - 37) * v ** 3 + 462 * v * v * q + 108 * v * q * q + 5 * q ** 3,
          229 * v ** 3 + 588 * v * v * q + 687 * v * q * q + 318 * q ** 3,
          8 + 8 * sin(i + t * 4) ** 2,
          i,
        );
      }
      for (let i = 0; i < 13; i++) {
        const q = loop(i / 13 + t * 0.53, 1),
          a = 1 - q;
        const x = tip - 49 + q * 57 + i * 4,
          y = 174 + q * q * (98 + i * 3) - q * 29;
        f.oval(x, y, 6 * a + 1, 11 * a + 1, white, null);
      }
      fg.restore();
      for (let i = 0; i < 25; i++) {
        const y = 300 + loop(i * 7 + t * 148, 176),
          z = foamEdge(0, y);
        bubbles(z, y, 11 + sin(6 * t + i) * 4, i);
      }
      for (let j = 0; j < 24; j++) {
        const q = loop(t * 1.7 + j * 0.275, 1),
          x1 = tip - 64 + q * (61 + j * 4);
        f.oval(x1, 183 + q * q * 105 - q * (163 - j * 4), 3 + 2 * sin(j), 5, white, null);
      }
    });
    for (let i = 0; i < 47; i++) {
      const u = loop(i * 23 - s.dist * 0.78, 1060) - 51,
        y = 503 + 6 * sin(u * 0.021 + t * 4);
      f.oval(u, y, 36, 13 + 5 * sin(t * 3 + i), i % 3 ? '#64cef3' : '#96fff6', null);
      f.oval(u - 6, y + 9, 41, 14 + 6 * cos(t * 4 + i), white, null);
    }
    f.box(-5, 517, 978, 31, '#cbffff', 0, null);
    if (s.foam > 0) f.label(480, 150, 'Ride right!', gold, 35);
  }

  function shark(x, y, r, angle, open) {
    f.at(x, y, r, angle, () => {
      const shape = (d, col, w = 5) => paint(fg, d, col, deep, w);
      shape('M-51 81 Q-88 49 -133 125 Q-82 123 -34 108Z', '#348ec4');
      shape('M45 80 Q113 36 132 123 Q83 125 28 106Z', '#348ec4');
      shape('M-83 172 Q-116 43 -45 -33 Q-2 -87 42 -37 Q114 34 76 173 L24 198Z', '#4daed8');
      paint(fg, 'M-77 136 Q-68 5 -4 -12 Q74 7 69 140 Q9 246 -77 136Z', '#cbf7fb');
      paint(fg, 'M-53 -14 Q-26 -60 1 -48 Q-33 -43 -53 -14', white);
      f.at(0, 34, 1, 0, () => {
        fg.scale(1, 0.18 + 0.82 * open);
        shape('M-61 39 Q-59 -7 -1 -16 Q59 -6 61 39 Q55 111 0 115 Q-53 111 -61 39Z', '#542143');
        paint(fg, 'M-42 72Q-9 48 0 68Q32 58 45 76Q-3 128 -42 72', '#ff636a');
        for (let i = 0; i < 5; i++) {
          const u = (i - 2) * 21,
            y = 4 + (i - 2) ** 2 * 6;
          f.poly(white, [u - 10, y, u + 11, y, u, y + 19], deep, 2);
          f.poly(white, [u - 11, 98 - y, u + 10, 98 - y, u, 80 - y], deep, 2);
        }
      });
      for (const d of [-1, 1]) {
        f.oval(d * 49, 6, 14, 16, white, deep, 4);
        f.oval(d * 45, 7, 7, 10, deep, null);
        f.oval(d * 44, 4, 3, 3, white, null);
        f.line(deep, 7, d * 32, 0, d * 67, -22);
        f.oval(d * 11, -18, 4, 5, deep, null);
        f.oval(d * 66, 33, 9, 4, '#ff8aa7', null);
      }
    });
  }
  function threat(s, enemy) {
    const dt = enemy.at - s.n;
    if (s.n < enemy.warn || dt < -27) return;
    const x = enemy.x,
      r = enemy.range;
    if (dt > 7) {
      const p = (dt - 7) / (enemy.at - enemy.warn - 7);
      const a = x + enemy.dir * 165 * sin(p * PI * 0.5);
      b.oval(x, 411, r + 6, 24, '#e2386044', '#ffaf93', 4);
      b.oval(x, 411, (r + 4) * p, 21 * p, '#ff45565c', white, 2);
      at(a, 409, 1, 0, () => {
        c.scale(enemy.dir, 1);
        paint(c, 'M-51 2 Q-34 -48 28 -68 Q7 -42 46 3Z', '#276ea5', deep, 5);
        paint(c, 'M-44 0 Q-30 -43 22 -63 Q-18 -31 -18 0Z', '#77e1fe');
        oval(0, 2, 58, 5, white, null);
      });
      if (!calm)
        for (let j = 0; j < 9; j++)
          oval(a + sin(j * 4 + s.t * 6) * 54, 406 + cos(j + s.t * 14) * 8, 9, 4, white, null);
      const warnY = Math.abs(s.x - x) < 98 && !s.air ? Math.max(120, Math.min(292, s.y - 151)) : 292;
      if (!s.air || Math.abs(s.x - x) > 98 || s.y < 212)
        f.at(x, warnY, 1 + 0.07 * sin(s.t * 14), 0, () => {
          f.poly('#f63852', [-26, 21, 0, -27, 26, 21], white, 4);
          f.label(0, 4, '!', white, 31);
        });
    } else {
      const z = cap((7 - dt) / 34),
        rise = 1 - (2 * z - 1) ** 2;
      const y = 572 - rise * 311;
      const open = cap((dt + 13) / 9);
      shark(x + 12 * enemy.dir * sin(PI * z), y, 1 + (r - 71) * 0.006, enemy.dir * (z - 0.5) * 0.6, open);
      for (let j = 0; j < 19; j++) {
        const d = j % 2 ? -1 : 1;
        const x1 = x + d * (54 + z * (80 + j * 4));
        const y1 = 493 - 4 * z * (1 - z) * (45 + j * 6);
        f.line('#b8ffffba', 8, x + d * 44, 499, x1, y1);
        f.oval(x1, y1 - 12, 6, 9, white, null);
      }
    }
  }
  function wake(s) {
    if (!s.wake.length) return;
    for (const d of [-1, 1]) {
      const points = [];
      for (const p of s.wake) {
        const h = s.n - p.n;
        points.push(
          p.x - 23 - (p.dist != null ? (s.dist - p.dist) * 1.52 : h * 12),
          p.y + 6 + d * (2 + h * 0.62) + sin(h * 2) * 2,
        );
      }
      poly(null, points, '#b2f9ff73', 15);
      poly(null, points, white, 5);
    }
    if (!calm)
      for (const [i, p] of s.wake.entries()) {
        const h = s.n - p.n,
          u = p.x - 49 - h * (7 + (s.flow || 6) * 0.81 + sin(p.n * 25) * 3),
          v = p.y + 1 - h * (6 + sin(p.n * 3) * 4) + h * h * 0.24;
        if (i % 2 === 0) oval(u, v, 2 + sin(i) * 1.4, 3, white, null);
      }
  }
  function board(s) {
    // Swallow tail, twin fins, pinstripe rails and a kicked nose.
    for (const d of [0, 24]) paint(c, 'M' + (-79 + d) + ' 7 l 26 1 q-13 5 -25 21Z', '#2bd1ca', deep, 3);
    paint(c, 'M-94 -6 Q-3 -27 102 -16 Q82 18 -92 12 L-82 2Z', '#ff5267', deep, 5);
    paint(c, 'M-94 -6 Q-34 -22 99 -17 Q66 4 -86 6 L-79 0Z', '#ffdc40', deep, 2.8);
    paint(c, 'M-86 -5Q-19 -16 91 -15Q43 -2 -81 3L-73 -1Z', '#fff9d4');
    for (let i = 0; i < 3; i++)
      at(-56 + i * 14, -5, 1, 0, () =>
        poly(i === 1 ? '#ff535d' : '#11bbb8', [-7, 8, 1, -7, 11, -8, 3, 8], null),
      );
    paint(c, 'M10 -1Q59 -4 89 -14L42 -11Z', '#00bfb9');
    star(62, -12, 10, s.pump ? gold : '#ff6557', 5, 0.2, deep);
    line(white, 2, -67, 8, -21, 8, 22, 5);
  }
  function rider(s, poster) {
    const r = poster ? 1.73 : 1;
    const tumble = s.stun && !calm;
    const age = s.rot ? (s.n - s.rot.at) / spinTicks : 0;
    const rot = (s.rot?.dir || 0) * age * TAU;
    const rad = ((s.angle || 0) * PI) / 180 + rot + (tumble ? 0.33 * s.stun : 0);
    const dx = 42 * r * sin(rad),
      dy = 42 * r * cos(rad);
    const y = s.y + (tumble ? 105 * sin(s.stun * 0.1) : 0);
    const cy = y - 42 * r;
    if (!s.air && !s.stun) oval(s.x, y + 12, 84 * r, 10 * r, '#072f668c', null);
    at(s.x - dx, cy + dy, r, rad, () => {
      if (s.rot?.dir === 0) {
        c.translate(0, 12 * sin(age * PI));
        c.scale(cos(age * TAU), 1);
      }
      board(s);
    });
    const center = s.x + dx * 0.18;
    const riderY = cy - dy * 0.18 - (s.rot?.dir === 0 ? 15 * sin(age * PI) : 0);
    pilot.style.cssText =
      'left:' +
      X(center) / 9.6 +
      '%;top:' +
      Y(riderY) / 5.4 +
      '%;width:' +
      (s.size * r * zoom) / 9.6 +
      '%;transform:translate(-50%,-50%) rotate(' +
      rad +
      'rad);opacity:' +
      (s.cooldown && !calm ? 0.72 + 0.24 * cos(s.n * 0.41) : 1);
    pilot.classList.toggle('carving', !s.air && Math.abs(s.vy) > 180);
    if (!s.air && !s.stun) {
      for (let i = 0; i < 10; i++) {
        const d = loop(i * 0.12 + s.t * 2.5, 1);
        f.oval(
          s.x - (48 + d * 65) * r,
          y - (10 + (s.pump ? 55 : 27) * sin(19 * i) ** 2) * sin(d * PI) * r,
          6 * r * (1 - d),
          4 * r,
          white,
          null,
        );
      }
    }
  }
  function hud(s) {
    const threat = s.sharks.find((g) => g.warn <= s.n && s.n < g.at + 7);
    const mult = s.tube >= 100 ? 3 : s.tube >= 50 ? 2 : 1;
    const high = s.air && s.y < 205;
    if (high && s.x < 240) fg.globalAlpha = 0.24;
    f.box(22, 21, 150, 57, '#103461db', 24, white, 3);
    skyCoin(55, 49, 0.68, 0, f);
    f.label(116, 52, s.loot + '/24', gold, 30);
    fg.globalAlpha = high && s.x > 650 ? 0.24 : 1;
    f.box(726, 21, 215, 57, '#103461db', 24, s.barrel ? aqua : white, 3);
    f.label(
      832,
      50,
      s.barrel ? 'Barrel ×' + mult : (s.pump ? '⚡ ' : '') + Math.round(s.flow * 3.6) + ' km/h',
      s.barrel ? aqua : white,
      28,
    );
    fg.globalAlpha = 1;
    if (threat && !s.stun && !(high && s.x > 256 && s.x < 700)) {
      const hit = Math.abs(s.x - threat.x) < threat.range;
      const left = threat.at - s.n;
      const green = !hit || (s.air && s.y < 211 && s.air + left + 6 <= 49);
      const col = green ? aqua : gold;
      f.box(336, 18, 288, 68, green ? '#11496eec' : '#9b1c42ee', 27, white, 4);
      f.label(
        480,
        45,
        green ? 'Clear!' : s.air ? 'Steer away!' : left <= 41 ? 'Jump now!' : 'Shark!',
        col,
        33,
      );
      f.line('#4c2442', 7, 380, 70, 580, 70);
      f.line(col, 7, 380, 70, 380 + 200 * cap(1 - left / (threat.at - threat.warn)), 70);
    } else if (s.stun) f.label(480, 137, s.hitText, '#ff947a', 40);
    else if (s.barrel) f.label(X(s.x), Math.max(109, Y(s.y) - 139), '+' + 18 * mult, aqua, 29);
    else if (s.n < 150 && !s.air) f.label(480, 54, 'Ride the curl!', white, 32);
    if (s.air) {
      const w = 83,
        barX = X(s.x) > 480 ? X(s.x) - 135 : X(s.x) + 135,
        barY = Math.max(111, Y(s.y) - 84);
      f.box(barX - w / 2, barY, w, 10, deep, 5, null);
      f.box(
        barX - w / 2 + 2,
        barY + 2,
        Math.max(0, (w - 4) * (1 - s.air / surfAir)),
        6,
        surfAir - s.air > spinTicks ? aqua : '#ff796b',
        3,
        null,
      );
    }
    let index = 0;
    for (const event of fx.slice().reverse()) {
      const e = { ...event, x: X(event.x), y: Y(event.y) };
      const h = s.n - e.n,
        t = h / 38;
      if (e.name) {
        fg.globalAlpha = cap((38 - h) / 12);
        f.label(
          Math.min(785, Math.max(171, e.x)),
          Math.max(177, e.y - 128) - t * 33 - 35 * index++,
          e.name + ' +' + e.pts,
          gold,
          30,
        );
        fg.globalAlpha = 1;
      } else if (!calm && e.sound === 'seaCoin') {
        if (h >= 23) continue;
        const a = h / 23;
        skyCoin(e.x + (55 - e.x) * a, e.y + (49 - e.y) * a, 0.77 - a * 0.4, 6 * a, b);
      } else if (!calm && h < 22) {
        for (let j = 0; j < 14; j++) {
          const angle = j * 2.47;
          f.oval(
            e.x + sin(angle) * (49 + h * 6),
            e.y + cos(angle) * h * 3 - h * 6 + 0.27 * h * h,
            6 * (1 - t),
            8 * (1 - t),
            white,
            null,
          );
        }
      }
    }
  }
  function draw(s, poster = false) {
    const stage = surfStage(s.n),
      p = skies[stage];
    c.clearRect(0, 0, 960, 540);
    fg.clearRect(0, 0, 960, 540);
    zoom = poster || calm ? 1 : s.zoom;
    panX = poster ? 0 : (1 - zoom) * s.lookX;
    panY = poster ? 0 : (1 - zoom) * s.lookY;
    for (const ctx of [c, fg]) {
      ctx.save();
      ctx.translate(panX, panY);
      ctx.scale(zoom, zoom);
    }
    skyline(s, p, stage);
    wave(s, stage, p);
    wake(s);
    for (const o of s.objects) {
      if (o.x > 1002 || o.x < -37 || o.taken) continue;
      skyCoin(o.x, o.y, 1, s.t * 4 + o.home, b);
      if (!calm) star(o.x + 13, o.y - 23, 6 + 3 * sin(o.home + s.t * 6), white, 4, 0, null);
    }
    // Clear the lip in front of the curl, then land back inside the wave.
    if (s.air) foam(s, p, stage, c, b);
    rider(s, poster);
    if (!s.air) foam(s, p, stage, fg, f);
    for (const a of s.sharks) threat(s, a);
    c.restore();
    fg.restore();
    if (!poster) hud(s);
    else {
      shark(733, 316, 1.26, 0.15, 0.98);
      skyCoin(610, 186, 1.56, 0, f);
      skyCoin(500, 136, 1.23, 0, f);
    }
  }
  return {
    draw,
    event(n, e) {
      while (fx[0] && fx[0].n < n - 37) fx.shift();
      if (e?.name || ['seaCoin', 'spray', 'takeoff', 'low'].includes(e?.sound)) fx.push({ ...e, n });
    },
    poster() {
      const s = {
        t: 1,
        n: 50,
        x: 377,
        y: 402,
        size: 125,
        angle: -18,
        dist: 64,
        wake: [],
        objects: [],
        lip: 102,
        sharks: [],
      };
      for (let n = 49; n > 12; n--) s.wake.push({ x: 364, y: 405 - (49 - n) ** 1.3, n });
      draw(s, true);
    },
  };
}
