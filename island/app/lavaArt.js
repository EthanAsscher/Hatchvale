import { rockX, vent, caldera, canRescue, landingRow } from './lava.js';
import {
  loop,
  ink,
  white,
  ice,
  gold,
  gradient,
  blend,
  coin,
  coinBank,
  light,
  path,
  pulse,
  sparks,
} from './alpineArt.js';
const { sin, cos, PI } = Math;
const layers = [
  ['#291541', '#802452', '#fe682e', '#421934', '#1a1330', '#f92e23', '#ffad29', '#84142f'],
  ['#101440', '#502080', '#e14570', '#36164f', '#150e30', '#fb2754', '#ff922e', '#740d58'],
  ['#43205d', '#ff6441', '#ffba58', '#862345', '#301436', '#ff3f0e', '#ffb82f', '#be2327'],
  ['#08194e', '#136691', '#16ffb3', '#123c71', '#122455', '#ff2355', '#ffce30', '#7e176b'],
  ['#392132', '#ad473d', '#ffc37b', '#633434', '#261332', '#ff461e', '#ffcd28', '#b22136'],
  ['#100829', '#37215b', '#a63094', '#231646', '#130932', '#ee1f6a', '#ffcc66', '#850d6e'],
];
layers.push(layers[0]);
export function lavaArt(c, b, fg, f, pilot, calm) {
  const { at, oval, box, poly, line, star } = b,
    events = [];
  const drawPath = (...args) => path(c, ...args);
  function crystal(x, y, z, ang, hot) {
    at(x, y, z, ang, () => {
      const a = hot ? '#f84a5d' : '#8457f9';
      poly(a, [-18, 1, -21, -56, 0, -89, 20, -57, 15, -9, 0, 6], '#291639', 3);
      poly(hot ? '#ff9c77' : '#61e6ff', [-21, -56, 0, -89, -5, -56, -1, -13], null);
      poly(hot ? '#f5224f' : '#4929a6', [-5, -56, 20, -57, 15, -9, 0, 6], null);
      line('#ffffff9a', 2, 2, -80, 16, -59);
    });
  }
  function backdrop(s, p, depth) {
    const { t, cam } = s;
    c.fillStyle = gradient(c, 0, 535, p[0], p[1], p[2]);
    c.fillRect(0, 0, 960, 540);
    light(c, 470, 398, 442, '#ff973786');
    if (depth > 1) {
      c.save();
      c.globalAlpha = Math.min(1, depth - 1);
      light(c, 479, 214, 244, '#ffda4dba');
      oval(479, 214, 103, 103, '#ffea9cb3', null);
      for (let j = 0; j < 7; j++) box(j * 153 - 30, 134 + sin(j * 41) * 63, 130, 12, '#ffdfaa40', 7, null);
      if (depth > 4) oval(479, 214, 98, 98, '#190e39', gold, 3);
      c.restore();
    }
    if (depth > 2.2 && depth < 3.85) {
      for (let i = 0; i < 84; i++) {
        const x = i * 12,
          y = 76 + 56 * sin(x / 145 + s.t * 0.68) + 45 * sin(x / 76 - s.t * 0.42);
        c.fillStyle = gradient(c, y - 64, y + 130, '#83fce900', '#68ecdd7f', '#38d5f100');
        c.fillRect(x, y - 64, 11, 193);
      }
    }
    for (let j = 0; j < 14; j++) {
      const x = j * 83 - 70,
        peak = 70 + loop(j * 191 + cam * 0.091, 310);
      const a = j % 2 ? 76 : 54;
      poly(
        p[3],
        [x - a, 558, x - a, peak + 49, x - a * 0.32, peak, x + a * 0.6, peak + 22, x + a, 555],
        null,
      );
      poly('#10094032', [x - a, peak + 49, x - a * 0.32, peak, x, 560, x - a, 560], null);
      if (j % 3 === 1) {
        c.save();
        c.globalAlpha = 0.68;
        c.fillStyle = gradient(c, peak, 529, '#ff7038', '#ff313b', p[1]);
        c.fillRect(x - 22, peak + 10, 24, 538 - peak);
        line('#ff9e48', 5, x - 34, peak + 10, x - 7, peak + 10, x, peak + 22, x, 536);
        for (let i = 0; i < 6; i++) {
          const y = peak + 12 + loop(105 * i + t * 260, 545 - peak);
          line('#ffe44a88', 4, x - 20 + i * 3, y, x - 19 + i * 3, y + 26);
        }
        c.restore();
      }
    }
    for (let x of [91, 811]) {
      for (let i = 0; i < 14; i++) {
        const y = loop(i * 58 + cam * 0.42, 812) - 140;
        box(x, y, 17, 47, null, 8, p[4], 7);
        line(p[4], 9, x + 8, y + 35, x + 8, y + 70);
      }
    }
    for (let side of [1, -1]) {
      c.save();
      if (side < 0) {
        c.translate(960, 0);
        c.scale(-1, 1);
      }
      for (let j = 0; j < 7; j++) {
        const x = 32 + 22 * cos(j * 55),
          y = loop(j * 142 + cam * 0.77, 994) - 260;
        if (j % 2 === 0) {
          crystal(46, y + 36, 1, 0.61, depth < 0.65);
          crystal(72, y + 41, 0.76, 1.14, depth < 0.65);
        }
        poly(p[4], [-3, y - 20, x, y, x + 22, y + 42, x - 3, y + 163, -3, y + 189], null);
        poly(p[3], [x - 16, y + 12, x + 19, y + 42, x, y + 78, x + 8, y + 43], null);
        line('#ff988149', 4, x + 21, y + 47, x + 16, y + 70, x + 1, y + 90);
      }
      c.restore();
    }
    if (!calm)
      for (let j = 0; j < 76; j++) {
        const x = loop(j * 137 + 15 * sin(t * 1.75 + j), 960),
          y = loop(j * 223 + cam * 0.87 - t * (46 + (j % 13) * 6), 540);
        oval(x, y, 1.2 + (j % 2), 2 + (j % 5), j % 2 ? '#ffe17b9f' : '#ff6131ad', null);
      }
  }
  function flame(x, y, z, t) {
    at(x, y, z, 0, () => {
      light(c, 0, -31, 70, '#ff4d0cce');
      c.scale(1, 1 + 0.15 * sin(t * 16 + x));
      drawPath(
        'M-2 -72 Q-26 -49 -20 -31 L-29 -39 C-34 2 -5 6 11 0 Q38 -11 21 -54 L13 -35 Q4 -39 -2 -72Z',
        '#ff5422',
        '#721f38',
        3,
      );
      drawPath('M0 -40Q-4 -24 -15 -16Q-15 0 0 -2Q19 -3 11 -28L5 -19Z', '#fff450', null);
    });
  }
  function shield(brush, ctx, x, y, size) {
    brush.at(x, y, size, 0, () => {
      light(ctx, 0, 0, 60, '#49f8fff0');
      path(ctx, 'M0 -27L23 -18L20 6Q13 21 0 28Q-18 17 -20 6L-23 -18Z', '#2fc2ff', '#103b80', 5);
      path(ctx, 'M0 -22L16 -14L14 5Q8 14 0 20Z', '#257df4', null);
      brush.star(0, -2, 16, white, 4, 0, null);
    });
  }
  function ledge(o, x, y, s, z = 1) {
    const heat = vent(o, s.n),
      hot = heat === 2,
      active = o.row === landingRow(s) && !o.alt,
      wide = o.w / 180;
    at(x, y, z, 0, () => {
      c.save();
      c.scale(wide, 1);
      drawPath('M-89 4L-74 -12L66 -12L89 2L77 27L52 30L33 50L-40 45L-73 31Z', '#261b40', '#150e29', 4);
      poly('#58335e', [-84, 8, -41, 14, -23, 41, -45, 38, -73, 26], null);
      poly('#46264c', [6, 16, 55, 9, 28, 43, 2, 46], null);
      line('#b96273', 3, -62, 17, -46, 20, -38, 30);
      if (o.swing) {
        line('#9d62ff', 3, -57, 28, -45, 40, -31, 40);
        poly('#deabff', [-10, 26, 0, 18, 10, 26, 0, 36], null);
      }
      const col = o.spring
        ? '#48fd91'
        : o.brittle
          ? '#ffa458'
          : hot
            ? '#ff3221'
            : heat
              ? '#ff8f25'
              : o.hot
                ? '#fc7085'
                : o.alt
                  ? '#e397ff'
                  : active
                    ? '#53ffe4'
                    : '#7eeaff';
      drawPath('M-89 -4L-62 -14H61L88 -4L89 5L70 13L-69 13L-88 6Z', col, ink, 4);
      drawPath('M-80 -3L-59 -11H59L78 -4L62 3H-67Z', hot ? '#ffcf42' : active ? '#eaffd2' : '#fff8fe', null);
      line(o.alt ? '#805197' : '#29758e', 3, -17, 0, 0, -5, 17, 0);
      c.restore();
      if (o.swing) for (let j of [-1, 1]) line('#c6c5ff', 5, 14 * j, 21, 24 * j, 27, 14 * j, 33);
      if (o.brittle) line('#461929', 4, -15, -11, -8, -1, -14, 4, 3, 15, 8, 29);
      if (o.spring) {
        for (const h of [-24, -40]) line('#8fff97', 7, -16, h, 0, h - 9, 16, h);
        light(c, 0, -25, 51, '#27ffa04a');
      } else if (o.prize && !o.taken && !(o.prize === 'coin' && s.loot >= 24)) {
        const h = -44 + sin(s.t * 4 + o.row) * 4;
        if (o.prize === 'coin') coin(c, b, 0, h, 1, s.t + o.row);
        else if (o.prize === 'sun') {
          light(c, 0, h, 50, '#ff9825c4');
          line(ink, 10, -o.w * 0.26, 0, o.w * 0.26, 0);
          line(gold, 6, -o.w * 0.26, 0, o.w * 0.26, 0);
          star(0, h, 31, '#ff8222', 8, calm ? 0 : s.t * 0.65, ink);
          poly('#fff079', [0, h - 21, 14, h, 0, h + 21, -14, h], ink, 3);
          poly(white, [0, h - 17, 0, h + 6, -10, h], null);
        } else shield(b, c, 0, h, 0.96);
      }
      if (o.hot && !heat) {
        b.label(0, -31, '+150', gold, 25);
      }
      if (hot) {
        flame(-30, -4, 0.78, s.t);
        flame(30, -5, 0.72, s.t);
        flame(0, -4, 1, s.t);
      } else if (heat) {
        light(c, 0, -10, 58, '#ff690099');
        b.label(0, -37, '!', '#ffdd3d', 41);
        for (let i = 0; i < 4; i++) oval(-34 + 23 * i, -14 - 4 * sin(s.t * 17 + i), 5, 5, '#ff6743', null);
      }
    });
  }
  function molten(y, t, p) {
    const brush = f;
    fg.fillStyle = gradient(fg, y - 55, y + 12, '#ff843800', '#ff6a15b7');
    fg.fillRect(0, y - 55, 960, 67);
    const wave = (x) => y + 5 * sin(x * 0.031 + t * 4.8) + 4 * sin(x * 0.054 - t * 3.7);
    const pts = [];
    for (let i = 0; i <= 960; i += 10) pts.push(i, wave(i));
    brush.poly(gradient(fg, y, y + 102, '#ffe84d', p[6], p[5], p[7]), [...pts, 960, 620, 0, 620], null);
    brush.line('#fff3a7', 7, ...pts);
    for (let j = 0; j < 24; j++) {
      const x = (59 * j + 24 * cos(j + t * 0.78)) % 970,
        h = wave(x) + 26 + 39 * sin(j * 125) * sin(j * 125);
      f.oval(x, h, 28, 7, p[5], null);
      f.line('#ffbe38', 4, x - 17, h - 3, x - 4, h - 6);
      const u = loop(t * 0.8 + j * 0.41, 1);
      if (j % 2 && !calm && u < 0.66) {
        const v = wave(x) - 50 * sin((PI * u) / 0.66);
        f.oval(x, v, 5 + (j % 4), 8 + (j % 4), '#ff7a14', '#ffe753', 2);
      }
    }
  }
  function draw(s, poster = false) {
    const { t, n, y, x, cam } = s;
    const sector = s.top % (12 * caldera.length);
    const depth = Math.floor(sector / 12) + Math.min(1, Math.max(0, ((sector % 12) - 8) / 4));
    const p = blend(layers, depth);
    c.clearRect(0, 0, 960, 540);
    fg.clearRect(0, 0, 960, 540);
    backdrop(s, p, depth);
    const target = landingRow(s);
    for (const o of s.objects) {
      if (o.row < s.top || o.z - cam > 422 || o.z - cam < -186) continue;
      const a = rockX(o, n),
        h = 343 + cam - o.z;
      if (o.row === s.top) {
        // Only one shelf supports the pet after landing. A launch breaks it.
        if (o.index !== s.landed) continue;
        if (o.spent) {
          const age = n - o.spent;
          if (!calm && age < 29) {
            const start = rockX(o, o.spent);
            c.save();
            c.globalAlpha = 1 - age / 29;
            for (let j = 0; j < 6; j++) {
              const dx = (j - 2.5) * (o.w / 6 + age * 0.95);
              at(
                start + dx,
                h + age * age * 0.19 - Math.sin(j * 3) * age,
                o.w / 180,
                (j - 2.5) * age * 0.045,
                () => {
                  poly('#623865', [-16, -5, 16, -5, 11, 24, -10, 33], ink, 3);
                  poly(j % 2 ? ice : '#dcfdff', [-16, -7, 16, -7, 13, 5, -15, 5], null);
                },
              );
            }
            c.restore();
          }
          continue;
        }
      }
      if (o.row === target && !o.alt) light(c, a, h, 107, '#82ffff49');
      if (o.swing) line('#d7adffa1', 3, o.x - o.swing - 65, h, o.x + o.swing + 65, h);
      ledge(o, a, h, s);
    }
    if (poster) {
      ledge({ w: 169, row: 1 }, 359, 405, s, 1.6);
      ledge({ w: 156, row: 2, prize: 'coin' }, 694, 261, s, 1.63);
      ledge({ w: 139, row: 3, alt: true, hot: true, period: 100, offset: 0 }, 127, 269, s, 1.12);
      coin(c, b, 557, 122, 1.32, 0.9);
    }
    // The landing shadow and target spark sit in world space so they never drift from the ledge.
    const aim = s.objects.find((q) => q.row === target && Math.abs(rockX(q, n) - x) < q.w / 2);
    if (aim) {
      oval(x, 342 + cam - aim.z, 21, 5, vent(aim, n) === 2 ? '#ff3916' : '#18103853', null);
    }
    const spin = s.burst && !calm ? 360 * (1 - s.burst / 20) * s.face : 0;
    const size = poster ? 282 : 104;
    const squash = s.bounce && n > 18 && !calm ? sin((s.bounce * PI) / 6) * 0.18 : 0;
    const h = y - size * 0.435 * (1 - squash);
    for (let j = 0; !calm && j < s.wake.length; j += 2) {
      const [u, z, a] = s.wake[j];
      oval(u, 327 + cam - z, 12 - j * 0.52, 9 - j * 0.34, a ? '#ffdb69b0' : '#ffb65d6e', null);
    }
    if (s.burst) light(c, x, h, 101, '#ffcb3982');
    if (s.shield) {
      f.oval(x, h, 61, 61, '#22eaff18', ice, 4);
      f.oval(x - 3, h - 5, 53, 52, null, '#e4ffff91', 2);
      for (let j = 0; j < 4; j++)
        f.star(x + 61 * cos(t * 3 + j * 1.57), h + 61 * sin(t * 3 + j * 1.57), 8, white, 4, t, null);
    }
    pilot.style.cssText =
      'width:' +
      size / 9.6 +
      '%;left:' +
      x / 9.6 +
      '%;top:' +
      h / 5.4 +
      '%;transform:translate(-50%,-50%) rotate(' +
      (s.angle + spin) +
      'deg) scale(' +
      s.face * (1 + squash) +
      ',' +
      (1 - squash) +
      ');opacity:' +
      (s.cooldown && !calm ? 0.74 + 0.22 * cos(n * 0.49) : 1);
    pilot.classList.toggle('springing', s.vz > 2);
    const level = poster ? 455 : 343 + cam - s.lava;
    molten(level, t, p);
    if (poster) return;
    if (s.nearLava && !s.ended) {
      const glow = fg.createLinearGradient(0, level - 130, 0, level);
      glow.addColorStop(0, '#ffa32100');
      glow.addColorStop(1, '#ff4e25aa');
      fg.fillStyle = glow;
      fg.fillRect(0, level - 130, 960, 140);
    }
    if (s.reason === 'Fell into lava!') {
      if (!calm) pilot.style.animation = 'lavaSink .45s ease-in both';
      for (let j = 0; j < 11; j++)
        f.oval(x + Math.cos(j * 4) * 82, level - 16 - ((j * 23) % 70), 6, 11, '#ffbd33', '#ff6732', 3);
    } else if (!s.bounce) {
      // Mark the actual steering target below the feet, away from moving rewards.
      f.line('#ffffff8c', 4, s.tx, level - 16, s.tx, level - 42);
      f.star(s.tx, level - 29, 10, ice, 4, 0, ink);
    }
    for (const e of events) {
      if (!e.label && !['flareJump', 'lavaHop'].includes(e.sound)) continue;
      const age = n - e.n,
        h = 343 + cam - e.z;
      const hit = e.sound === 'low',
        blue = e.sound === 'crystalOn' || e.sound === 'crystalBreak';
      fg.globalAlpha = Math.min(1, (40 - age) / 17);
      if (e.label)
        f.label(
          e.x > 680 ? e.x - 143 : e.x + 143,
          Math.max(95, Math.min(435, h - (blue ? 103 : 62) - age * 2)),
          e.label,
          blue ? ice : hit ? '#ff6756' : gold,
          31,
        );
      if (e.sound !== 'lavaHop') sparks(f, e.x, h - 23, age, blue ? ice : gold, calm);
    }
    fg.globalAlpha = 1;
    coinBank(fg, f, s);
    f.box(762, 16, 180, 53, '#231542e8', 22, white, 3);
    f.label(852, 44, '↑ ' + s.top, white, 31);
    f.star(203, 43, 17, gold, 8, 0, ink);
    f.label(247, 43, '×' + s.sunGems, gold, 27);
    if (s.rush) f.line(ice, 5, 190, 67, 190 + (82 * s.rush) / 60, 67);
    if (n - s.entered < 78 && !canRescue(s)) f.label(480, 44, caldera[s.zone % caldera.length], gold, 31);
    else if (s.shield) shield(f, fg, 717, 43, 0.84);
    if (!s.ended && canRescue(s))
      f.label(480, 46, s.nearLava ? 'Jump now!' : 'Jump!', s.nearLava ? '#ff8261' : gold, 39);
  }
  return {
    draw,
    event: (n, e) => pulse(events, n, e),
    poster() {
      draw(
        { n: 0, t: 0, top: 0, x: 376, y: 329, angle: 13, face: 1, vz: 5, cam: 0, objects: [], wake: [] },
        true,
      );
    },
  };
}
