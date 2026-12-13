import { gliderPhase, heartChain } from './glider.js';
const { PI: pi, sin, cos } = Math;
const ink = '#352249',
  white = '#fffef4',
  butter = '#ffe989',
  mint = '#62ffe3';
const clamp = (x) => Math.max(0, Math.min(1, x));
const wrap = (x, w) => ((x % w) + w) % w;
const badges = ['Clear skies', 'Sunset climb', 'Starlight rush'];
// The rear rim, hazards and wake are below the SVG. The near rim crosses the pilot on a
// separate transparent plane. Both halves use the same projection and scoring radius.
export function skyArt(c, b, near, calm = false) {
  const { oval, at, line, poly, box, star, label } = b;
  function arc(ctx, x, y, w, h, a, z, col, size) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, a, z);
    ctx.strokeStyle = col;
    ctx.lineWidth = size;
    ctx.stroke();
  }
  function half(ctx, o, front, t) {
    const { radius: h, x, y } = o,
      w = h * 0.4;
    const a = front ? -pi / 2 : pi / 2,
      cleared = o.won,
      miss = o.done && !cleared;
    const shadow = cleared ? '#114974' : miss ? '#52304e' : '#74342a';
    const band = cleared ? '#1adcab' : miss ? '#d26978' : '#ff9f16';
    const light = cleared ? '#85ffdb' : miss ? '#fab597' : '#ffed59';
    ctx.save();
    ctx.lineCap = 'round';
    if (miss) ctx.globalAlpha = 0.58;
    const width = front ? 20 : 16;
    arc(ctx, x, y, w, h, a, a + pi, shadow, width);
    arc(ctx, x, y, w, h, a, a + pi, band, width - 6);
    arc(ctx, x, y - 1, w - 1, h - 1, a, a + pi, light, width - 10);
    for (let i = 0; i < 5; i++) {
      const start = a + wrap(0.12 + i * 0.625 + (calm ? 0 : t * 0.83), pi);
      arc(ctx, x, y - 1, w, h - 1, start, Math.min(a + pi, start + 0.2), white, 3.6);
    }
    for (const u of [0.15, 0.85]) {
      const v = a + pi * u;
      arc(ctx, x, y, w, h, v - 0.033, v + 0.033, shadow, width + 1);
      arc(ctx, x, y, w, h, v - 0.022, v + 0.022, butter, width - 5);
    }
    ctx.restore();
  }
  function crown(o, t) {
    const { x, y, radius: h } = o;
    // Tiny wings and a faceted jewel mark the top of the gate.
    at(x, y - h, 1, 0, () => {
      for (const side of [-1, 1]) {
        at(0, 0, 1, 0, () => {
          c.scale(side, 1);
          c.rotate(calm ? 0 : sin(t * 3 + o.i) * 0.06);
          poly('#fff8e7', [5, 1, 40, -14, 35, -1, 29, 3, 32, 5, 23, 13, 13, 13], ink, 3);
          line('#efb054', 3, 13, 7, 24, 3);
        });
      }
      poly(o.won ? mint : '#16ccf7', [0, -16, 15, -2, 0, 15, -15, -2], ink, 3.6);
      poly('#ecffff', [0, -13, 1, -2, -12, -2], null);
    });
    if (!o.done) {
      star(x + o.radius * 0.36, y - 47, 9 + 3 * cos(t * 5 + o.i), white, 4, t * 0.25, null);
      star(x - o.radius * 0.32, y + 63, 7, butter, 4, 0, null);
    }
  }
  function menace(kind, t, close) {
    const spark = kind === 'spark';
    if (spark) {
      at(0, 0, 1, calm ? 0 : t * 2.4, () => {
        star(0, 0, 51, '#ff4975', 9, 0, ink);
        oval(0, 0, 33, 33, '#813780', ink, 4);
        oval(-6, -5, 25, 24, '#ec4f78', null);
        oval(-16, -16, 6, 4, '#ffc4a9', null);
      });
    } else {
      const puffs = [
        [-36, 3, 23],
        [-13, -10, 27],
        [16, -12, 32],
        [39, 4, 23],
        [0, 14, 29],
      ];
      for (const [x, y, r] of puffs) oval(x, y, r, r, '#6f58ae', ink, 8);
      for (const [x, y, r] of puffs) oval(x, y, r, r, '#7660ab', null);
      oval(17, -25, 20, 14, '#9582d4', null);
      oval(24, -31, 9, 4, '#d9c7ff', null);
      oval(3, 10, 47, 25, '#514584', null);
      poly('#ffba26', [-6, 19, 10, 19, 3, 35, 17, 35, -9, 67, -4, 44, -19, 44], ink, 3);
      poly('#fff99f', [-4, 21, 8, 21, -1, 35, 11, 36, -6, 56, 0, 41, -14, 41], null);
    }
    for (const j of [-1, 1]) {
      at(j * 14, -1, 1, -j * 0.35, () => {
        oval(0, 0, 8, 10, close ? '#ff5e71' : '#ffdc73', ink, 3.5);
        oval(-2, -1, 3, 6, ink, null);
      });
      line(ink, 6, 5 * j, -6, j * 25, -14);
      if (close && !calm)
        at(j * (spark ? 55 : 69), sin(t * 16 + j) * 6, 1, j * 0.25, () => {
          line(butter, 5, -5, -13, 3, -5, -4, 4, 6, 12);
        });
    }
    line(ink, 4, -6, 14, 0, 11, 6, 14);
  }
  function backdrop(s) {
    const t = calm ? 0 : s.t,
      d = calm ? 0 : s.drift;
    const dusk = clamp((s.n - 480) / 315),
      night = clamp((s.n - 1175) / 310);
    if (dusk) {
      c.save();
      c.globalAlpha = dusk * (1 - night * 0.8);
      const grad = c.createLinearGradient(0, 0, 0, 540);
      grad.addColorStop(0, '#6e44baaf');
      grad.addColorStop(0.65, '#ff8a8499');
      grad.addColorStop(1, '#ffbb67dd');
      c.fillStyle = grad;
      c.fillRect(0, 0, 960, 540);
      c.globalAlpha = night * 0.82;
      const dark = c.createLinearGradient(0, 0, 0, 540);
      dark.addColorStop(0, '#101452');
      dark.addColorStop(0.56, '#5927aa');
      dark.addColorStop(1, '#7346cc');
      c.fillStyle = dark;
      c.fillRect(0, 0, 960, 540);
      for (let i = 0; i < 50; i++) {
        const x = wrap(157 * i - d * 0.08, 1080) - 60,
          y = 10 + ((i * 211) % 452);
        star(x, y, 3 + sin(t * 3 + i) * 2.3, white, 4, 0, null);
      }
      c.restore();
    }
    // Distant sun gives way to a rising crescent.
    const sunY = 107 + 212 * dusk + 278 * night;
    const sx = 791 - d * 0.019;
    for (const r of [78, 62, 49]) oval(sx, sunY, r, r, '#fff0ba39', null);
    oval(sx, sunY, 42, 42, '#fff5bd', null);
    if (night) {
      const y = 605 - 503 * night;
      oval(760, y, 55, 55, '#e2ddff26', null);
      oval(760, y, 40, 40, '#fff6c4', null);
      oval(775, y - 13, 33, 33, '#43378e', null);
    }
    // Airships and three layers of cloud move more slowly than the course.
    for (let j = 0; j < 3; j++) {
      const x = wrap(80 + j * 471 - d * 0.14, 1420) - 104;
      const y = 116 + (((j + 1) * 77) % 266) + sin(t * 0.75 + j) * 16;
      at(x, y, j === 1 ? 0.52 : 0.34, sin(t + j) * 0.08, () => {
        c.globalAlpha = 0.69;
        line(ink, 4, -18, 19, -11, 53, 10, 53, 18, 19);
        box(-13, 48, 26, 17, '#975342', 3);
        oval(0, -8, 46, 52, j === 1 ? '#ff9469' : '#25baa8');
        oval(0, -8, 29, 52, '#ffefae', null);
        oval(0, -8, 12, 52, j === 1 ? '#ff8e59' : '#39b9aa', null);
        box(-14, 35, 28, 8, '#96634f', 4);
      });
    }
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 8; i++) {
        const x = wrap(i * 172 + 73 * j - d * (0.22 + 0.23 * j), 1376) - 215;
        const y = 519 + j * 36 + 18 * sin(i * 14.9 + t * 0.36);
        at(x, y, 0.9 + j * 0.14, 0, () => {
          c.globalAlpha = 0.66 + j * 0.21;
          for (const [dx, dy, r] of [
            [-84, 12, 43],
            [-26, 0, 60],
            [35, -19, 52],
            [91, 3, 44],
          ]) {
            oval(dx, dy, r, r, j ? (night > 0.65 ? '#b5a6ef' : '#bbdeff') : '#fff3ed', null);
            oval(dx - 3, dy - 6, r - 3, r - 3, j ? (night > 0.65 ? '#e2d6ff' : '#eefbff') : '#fffffc', null);
          }
        });
      }
    }
    if (!calm)
      for (let j = 0; j < 16; j++) {
        const x = wrap(j * 233 - d * (0.6 + (j % 3) * 0.34), 1140) - 97,
          y = 18 + ((j * 139) % 475);
        line('#ffffffe0', 1 + (j % 2), x, y, x + 14 + (j % 7) * 4, y);
      }
  }
  function wake(s) {
    if (calm) return;
    const bonus = s.chain >= heartChain;
    for (let i = s.tail.length - 1; i >= 1; i--) {
      const h = s.tail[i],
        w = 1 - i / 30;
      const x = s.x - 31 - (s.drift - h.d);
      const y = h.y + 13 + 4 * sin(0.21 * (s.n - i));
      c.globalAlpha = w * 0.76;
      if (bonus)
        for (let j = 0; j < 3; j++)
          oval(x, y + (j - 1) * 9, 10 * w, 6 * w, ['#ff7c86', '#ffe76a', '#66fff6'][j], null);
      else oval(x, y, 8 * w, 6 * w, white, null);
      if (i % 6 === s.n % 6) star(x, y + (i % 2 ? -1 : 1) * (17 - i * 0.2), 7 * w, butter, 4, s.t, null);
      c.globalAlpha = 1;
    }
  }
  function hazard(h, s) {
    const { x, y, kind, margin } = h,
      lead = h.cross - s.n;
    if (x < -115 || x > 1160) return;
    const bright = lead < 32 && lead > 0 && !calm;
    const hot = bright ? '#ff435c' : '#fc7752',
      dark = '#48225b';
    const spike = (a, b, z) => {
      oval(a, b, z, z, dark, ink, 3);
      oval(a, b, z * 0.73, z * 0.73, hot, white, 2);
      poly(
        butter,
        [
          a + 5,
          b - z * 0.7,
          a - z * 0.47,
          b + 2,
          a,
          b + 2,
          a - 3,
          b + z * 0.72,
          a + z * 0.48,
          b - 3,
          a,
          b - 3,
        ],
        ink,
        2,
      );
    };
    if (kind === 'coil') {
      for (const dir of [-1, 1]) {
        const end = y + dir * (margin + 34);
        const limit = dir < 0 ? -20 : 560;
        line('#56154d4a', 35, x, end, x, limit);
        let last = x;
        for (let j = end; dir * (limit - j) > 0; j += dir * 19) {
          const next = x + 9 * sin(j * 6 + (calm ? 0 : s.n * 0.72));
          line(dark, 15, last, j, next, j + dir * 19);
          line(hot, 10, last, j, next, j + dir * 19);
          line('#fff1b1', 4, last, j, next, j + dir * 19);
          last = next;
        }
        box(x - 26, end - 11, 52, 22, '#4c4789', 7, ink, 4);
        spike(x, end, 20);
        line(ink, 7, x - 12, end - dir * 28, x + 12, end - dir * 28);
        line(mint, 4, x - 12, end - dir * 28, x + 12, end - dir * 28);
      }
      for (const i of [-1, 1]) line(mint, 4, x - 10, y + i * 11, x + 2, y);
    } else if (kind === 'spinner') {
      at(x, y, 1, h.angle, () => {
        line(ink, 23, -75, 0, 75, 0);
        line('#d45170', 16, -75, 0, 75, 0);
        for (const j of [-1, 1]) {
          for (let i = 1; i < 4; i++) line(butter, 5, j * 17 * i, -6, j * (17 * i + 6), 6);
          spike(j * 75, 0, 17);
        }
        spike(0, 0, 22);
      });
    } else {
      if (lead > 0 && lead < 61) {
        c.save();
        c.setLineDash([10, 10]);
        line('#561049a1', 4, s.x, h.mid, x, y);
        c.restore();
        arc(c, s.x, h.mid, 26 + lead * 0.25, 26 + lead * 0.25, 0, pi * 2, hot, 4);
        label(s.x, h.mid, '!', butter, 29);
      }
      at(x, y, 1, h.dir * 0.26, () => {
        for (const i of [-1, 1]) {
          poly('#633384', [0, 0, 29, -i * 37, 21, -i * 18, 67, -i * 29, 37, -i * 6, 8, 0], ink, 4);
          line(hot, 4, 26, -i * 9, 49, -i * 20);
          line('#fffffea8', 3, 50, i * 9, 87, i * 8);
        }
        oval(-6, 0, 37, 23, '#494275', ink, 4);
        for (const i of [-1, 1]) line('#ff5664', 6, -23 + i * 10, -5, -23 + i * 6, 1);
        poly(butter, [-35, -2, -48, 2, -34, 6], ink, 2);
      });
    }
    if (h.close && !h.hit && lead < -15 && lead > -37)
      label(x + 75, Math.max(74, h.safe - 44), 'Close!', butter, 23);
  }
  function draw(s) {
    const { t, n, x, y } = s;
    near.clearRect(0, 0, 960, 540);
    backdrop(s);
    wake(s);
    for (const h of s.hazards) hazard(h, s);
    const next = s.objects.find((o) => !o.done);
    for (const o of s.objects) {
      if (o.x > 1051) break;
      for (const a of o.threats) {
        const yy = o.y + a.dir * a.offset;
        at(o.x, yy, 1, 0, () => menace(a.kind, t, o.x - x < 225 && o.x > x - 38));
      }
      half(c, o, false, t);
      if (o === next) {
        for (let j = -1; j <= 1; j += 2) {
          line(ink, 8, o.x - 4, o.y + j * o.clear, o.x + 5, o.y + j * o.clear);
          line(mint, 4, o.x - 4, o.y + j * o.clear, o.x + 5, o.y + j * o.clear);
        }
        star(o.x, o.y, 15 + sin(t * 4) * 1.5, butter, 4, 0, '#995220');
      }
      half(near, o, true, t);
      crown(o, t);
      if (o.done && o.won) {
        const f = (n - o.cross) / 32;
        if (f < 1) {
          c.globalAlpha = clamp((1 - f) * 2.3);
          if (!calm)
            for (let j = 0; j < 9; j++) {
              const a = (j * 2 * pi) / 9;
              star(
                o.x + cos(a) * (51 + 69 * f),
                o.y + sin(a) * (78 + 58 * f),
                13 - 10 * f,
                j % 2 ? mint : butter,
                4,
                a,
                null,
              );
            }
          label(
            259,
            Math.max(48, o.y - 124) - f * 21,
            o.repair ? '+1 heart!' : o.perfect ? 'Perfect!' : '+1',
            o.repair ? '#ffabb5' : o.perfect ? butter : mint,
            29,
          );
          c.globalAlpha = 1;
        }
      }
    }
    if (s.edgeTime > 7) {
      const top = y < 270;
      const edge = top ? 16 : 519;
      line(ink, 14, 77, edge, 341, edge);
      line('#ff5371', 8, 77, edge, 77 + (264 * s.edgeTime) / 41, edge);
      label(223, top ? 203 : 328, top ? 'Release!' : 'Hold to climb!', butter, 29);
    }
    if (s.misses && s.lives > 0) label(480, 500, 'Miss! Get the next hoop', white, 25);
    const phase = gliderPhase(n),
      age = n - phase * 700;
    if (phase > 0 && age < 71) {
      c.globalAlpha = clamp((71 - age) / 12);
      label(480, 52, badges[phase], butter, 32);
      c.globalAlpha = 1;
    }
  }
  function poster() {
    const o = { i: 0, x: 292, y: 276, radius: 192 };
    half(c, o, false, 1);
    half(near, o, true, 1);
    crown(o, 0);
    at(746, 185, 1.69, -0.08, () => menace('storm', 0.45, true));
    for (let i = 0; i < 5; i++)
      star(496 + i * 90, 331 + 56 * sin(-i * 1.44), 18 - i, butter, 4, i * 0.14, '#a36228');
  }
  return { draw, poster };
}
