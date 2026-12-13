import { trail, finishLine, slopes, sledCue, spinTime, spinWindow } from './sled.js';
import {
  loop,
  ink,
  white,
  gold,
  ice,
  blend,
  gradient,
  path,
  light,
  coin,
  coinBank,
  sparks,
  pulse,
} from './alpineArt.js';
const { sin, cos, PI } = Math;
const snow = [
  [
    '#268dda',
    '#72e2ff',
    '#e5fbff',
    '#6da4de',
    '#427cc1',
    '#c2edff',
    '#fbffff',
    '#c4e8ff',
    '#5c9fd2',
    '#458cbb',
  ],
  [
    '#8468e0',
    '#ff92ac',
    '#ffeaa7',
    '#925198',
    '#684385',
    '#ffdae3',
    '#fff6ee',
    '#e2deff',
    '#9484c7',
    '#9867a0',
  ],
  [
    '#102467',
    '#3350bd',
    '#5cf1e8',
    '#3c4f9e',
    '#263376',
    '#798de1',
    '#e1f4ff',
    '#abbbee',
    '#5964ac',
    '#413475',
  ],
];
export function sledArt(c, b, fg, f, pilot, calm, ghosts = []) {
  const { at, oval, box, line, star, poly } = b,
    events = [];
  const drawPath = (...args) => path(c, ...args);
  function fir(x, y, size, far = false) {
    at(x, y, size, 0, () => {
      const outline = far ? '#2a517c' : ink;
      oval(0, 1, 49, 11, '#4950ad4a', null);
      box(-9, -41, 18, 44, '#834536', 4, outline);
      for (let j = 0; j < 3; j++) {
        at(0, -22 - j * 29, 1 - j * 0.18, 0, () => {
          drawPath(
            'M0 -70 Q13 -43 42 -9 Q53 8 18 7 Q0 18 -13 8 Q-58 10 -42 -10 Q-16 -39 0 -70Z',
            far ? '#2e839c' : '#078a8f',
            outline,
            4,
          );
          drawPath(
            'M0 -71 Q-4 -55 -17 -38 L-33 -19 Q-36 -9 -11 -14 Q-4 -2 14 -14 Q39 -8 31 -24 L17 -39Z',
            white,
            '#8cc3e2',
            2.5,
          );
          drawPath('M2 -62L10 -26L-1 -16Q8 -11 16 -20L27 -17L19 -30Z', '#b1def5', null);
        });
      }
    });
  }
  function scenery(s, p, depth) {
    const d = s.distance,
      t = s.t;
    c.fillStyle = gradient(c, 0, 231, p[0], p[1], p[2]);
    c.fillRect(0, 0, 960, 540);
    if (depth > 1) {
      c.save();
      c.globalAlpha = (depth - 1) * 0.55;
      for (let j = 0; j < 110; j++) {
        const x = 365 + 6 * j,
          v = 31 + 29 * sin(t * 0.85 + j * 0.062) + 10 * sin(j * 0.14);
        const g = gradient(c, v - 66, v + 26, '#76ecff00', '#3bffbc94', '#9afff503');
        c.fillStyle = g;
        c.fillRect(x, v - 66, 7, 94);
      }
      for (let j = 0; j < 25; j++)
        star(548 + loop(j * 181, 432), loop(j * 173, 106), 2 + (j % 4), white, 4, 0, null);
      c.restore();
    }
    const sun = 819 - sin(t * 0.12) * 37;
    light(c, sun, 103, 114, '#fff89bbd');
    oval(sun, 103, 37, 37, depth > 1.6 ? '#fffefa' : '#fff7ac', null);
    for (let j = 0; j < 7; j++) {
      const x = loop(173 * j - d * 0.14, 1110) - 70,
        y = 70 + ((j * 31) % 80);
      at(x, y, 0.8 + (j % 3) * 0.15, 0, () =>
        drawPath('M-70 0Q-57 -17 -39 -11Q-24 -53 15 -23Q36 -35 44 -12Q65 -12 73 0Z', '#ffffff82', null),
      );
    }
    for (let j = 0; j < 12; j++) {
      const x = loop(j * 135 - d * 0.35, 1620) - 240,
        y = 78 + ((j * 29) % 71);
      at(x, y, 0.78 + (j % 3) * 0.19, 0, () => {
        poly(p[3], [-189, 205, -62, 57, -44, 55, 0, 0, 28, 22, 42, 45, 61, 55, 170, 204], null);
        poly(p[4], [0, 0, 28, 22, 42, 45, 61, 55, 170, 204, 42, 169, 8, 80, 29, 98], null);
        poly(
          p[5],
          [
            -92, 94, -62, 57, -44, 55, 0, 0, 28, 22, 42, 45, 61, 55, 95, 98, 38, 65, 28, 75, 2, 45, -10, 82,
            -36, 65,
          ],
          null,
        );
        poly('#fffdf9', [-63, 62, -44, 54, 0, 0, 4, 34, -10, 28, -33, 55, -34, 46], null);
      });
    }
    line('#30386d', 3, 410, -6, 960, 184);
    for (let j = 0; j < 3; j++) {
      const x = 425 + loop(j * 235 + t * 29, 705),
        y = (x - 410) * 0.345 - 6;
      at(x, y, 0.86, sin(t * 2 + j) * 0.085, () => {
        line(ink, 5, 0, 0, 0, 21);
        oval(0, 0, 5, 5, '#dedcff');
        box(-24, 17, 48, 36, '#fb545c', 11);
        box(-20, 22, 40, 17, '#65dafa', 6, ink, 3);
        line(ink, 3, 0, 23, 0, 37);
        line('#fff6d2', 3, -16, 45, 13, 45);
      });
    }
    const edge = (x) => 263 + (x - 286) * 0.35 - 184;
    for (let j = 0; j < 13; j++) {
      const x = loop(j * 98 - d * 2.9, 1274) - 140;
      if (x > 338) fir(x, edge(x) + 18, 0.45 + (j % 3) * 0.1, true);
    }
    poly(p[9], [0, edge(0) - 14, 960, edge(960) - 14, 960, 552, 0, 552], null);
    poly(gradient(c, 0, 530, p[5], p[6], p[7]), [0, edge(0), 960, edge(960), 960, 555, 0, 555], null);
    line(white, 15, 0, edge(0) - 5, 960, edge(960) - 5);
    for (let l of [-1.53, -0.5, 0.5, 1.53]) {
      const y = 263 - 286 * 0.35 - l * 113.7,
        side = Math.abs(l) > 1;
      line(side ? p[8] : '#79a3d737', side ? 5 : 3, 0, y, 960, y + 336);
      line('#ffffffc4', 3, 0, y + 4, 960, y + 340);
      for (let j = 0; j < 16; j++) {
        const x = loop(j * 92 - d * 9, 1472) - 200;
        if (!side) line('#78b3da51', 5, x, y + x * 0.35, x + 40, y + (x + 40) * 0.35);
        if (side && j % 2 === 0) {
          const h = y + x * 0.35;
          if (l > 0) {
            line(p[9], 6, x, h, x, h - 46);
            line('#ff4e63', 7, x, h - 47, x, h - 32);
            line(white, 7, x, h - 32, x, h - 21);
          } else oval(x, h + 44, 92, 26, p[5], null);
        }
      }
    }
    for (let j = 0; j < 81; j++) {
      const x = loop(j * 271 - d * 9, 1112) - 71,
        y = edge(x) + 12 + loop(j * 57, 338);
      if (j % 6 === 0) star(x, y, 4 + sin(t * 3 + j) * 3, '#ffffffec', 4, 0.25, null);
      else
        line(
          j % 2 ? '#fcffffaf' : '#608bc323',
          2 + (j % 4),
          x,
          y,
          x + 13 + (j % 16),
          y + (13 + (j % 16)) * 0.35,
        );
    }
    for (let j = 0; j < 6; j++) {
      const x = loop(j * 245 - d * 10.4, 1470) - 214,
        y = edge(x) + 481;
      if (x < 565) fir(x, y, 1.33 + 0.15 * (j % 3), true);
    }
  }
  function ramp(x, y) {
    at(x, y, 1, 0.33, () => {
      oval(0, 5, 78, 29, '#3d67ad66', null);
      drawPath('M-78 4Q-19 -6 34 -68L63 -49L63 27L31 44L-76 34Z', '#48aada');
      drawPath('M-78 4Q-16 -16 34 -68L48 -5Q-12 27 -76 34Z', '#e7fcff');
      drawPath('M-53 6Q-20 -2 27 -50L33 -9Q-1 12 -51 23Z', '#f87221', null);
      for (const i of [-22, 3]) line(white, 6, i, -8 - i * 0.68, i + 11, -12 - i * 0.68, i + 7, 1 - i * 0.68);
      line('#7df5ff', 6, 52, -46, 55, 19, 34, 34);
      line(white, 6, 35, -65, 58, -47);
    });
  }
  function spires(x, y) {
    at(x, y, 1, 0, () => {
      oval(0, 2, 54, 17, '#543f8875', null);
      for (const j of [-1, 1, 0]) {
        at(j * 25, 0, j ? 0.8 : 1, -0.39 * j, () => {
          poly('#9566f3', [-19, -3, -24, -52, -5, -97, 13, -65, 25, -19, 16, 1], ink, 4);
          poly('#40ddff', [-18, -51, -5, -93, 7, -56, 5, -16, -10, -10], null);
          poly('#dbffff', [-18, -51, -5, -93, -8, -56, -10, -20], null);
        });
      }
      drawPath('M-55 1Q-45 -26 -24 -17Q-17 -43 11 -24Q34 -31 52 -2Q23 12 -55 1Z', white);
      star(8, -74, 10, white, 4, 0.1, null);
    });
  }
  function rock(x, y) {
    at(x, y, 1, 0, () => {
      oval(-5, 2, 61, 17, '#423b7778', null);
      drawPath('M-49 -17L-34 -53L-16 -62L17 -57L42 -29L48 -6L15 6L-35 2Z', '#555174');
      poly('#817da1', [-46, -21, -32, -51, -17, -57, 17, -53, 8, -32, -3, -25, -9, -4, -32, -8], null);
      drawPath(
        'M-44 -35Q-41 -68 -11 -68Q27 -72 38 -40Q41 -27 24 -30Q12 -19 -5 -31Q-23 -40 -32 -28Q-46 -23 -44 -35Z',
        white,
      );
      drawPath('M-37 -40L-27 -52Q-9 -43 6 -45L32 -40L20 -34L-4 -39L-22 -40L-34 -34Z', '#b2d8f9', null);
    });
  }
  function obstacle(q, s) {
    const dist = q.at - s.distance,
      l = q.lane,
      [x, y] = trail(dist, l),
      [u, v] = trail(dist, 0);
    if (u < -186 || u > 1160) return;
    if (q.kind === 'drift') {
      at(u, v - 9, 1, -0.804, () => {
        oval(0, 15, 179, 24, '#3c4a7e61', null);
        drawPath(
          'M-176 0Q-160 -29 -112 -26Q-51 -52 -3 -30Q80 -52 110 -24Q150 -29 174 1Q102 31 -15 23Q-131 32 -176 0Z',
          '#91c6fa',
        );
        drawPath(
          'M-176 0Q-160 -29 -112 -26Q-51 -52 -3 -30Q80 -52 110 -24Q150 -29 174 1Q100 -17 22 -7Q-27 6 -70 -9Q-122 9 -176 0Z',
          white,
        );
        for (let j = -110; j <= 110; j += 55) line('#ee465a', 7, j - 10, 5, j, -10, j + 10, 5);
      });
    } else if (q.kind === 'log') {
      at(u, v - 10, 1, -0.804, () => {
        oval(0, 10, 182, 25, '#3c4a7e61', null);
        box(-175, -23, 346, 44, '#b85835', 20);
        line('#e5843b', 10, -155, -12, 151, -12);
        line('#732d28', 7, -156, 11, 148, 11);
        for (let j = -151; j < 172; j += 60) {
          poly('#fa3549', [j - 8, -20, j + 7, -20, j, 20, j - 15, 20], null);
          line('#fffdec', 6, j + 11, -16, j + 5, 16);
        }
        oval(-166, 0, 13, 22, '#ffe19b');
        oval(-166, 1, 6, 12, null, '#a75230', 3);
      });
    } else {
      for (const o of q.blocks) {
        const [a, h] = trail(dist, o.lane);
        if (o.kind === 'pine') fir(a, h, 0.78);
        else if (o.kind === 'spires') spires(a, h);
        else rock(a, h);
      }
      if (q.kind === 'ramp') ramp(x, y);
      else if (q.kind === 'ice') {
        at(x, y, 1, 0.33, () => {
          poly('#229ae0', [-52, -44, 51, -44, 52, 42, -52, 42], ink, 4);
          box(-46, -39, 92, 72, '#24e6fa', 7, white, 3);
          for (let j of [-24, 6]) line('#095baf', 11, j, -24, j + 20, -2, j, 21);
          for (let j of [-24, 6]) line(white, 6, j - 4, -24, j + 16, -2, j - 4, 21);
        });
      }
    }
    if (q.coin && !q.taken) {
      const air = q.kind === 'log' ? 84 : q.kind === 'ramp' ? 96 : 47;
      oval(x, y, 20, 6, '#5e357d36', null);
      coin(c, b, x, y - air + sin(s.t * 5 + q.index) * 4, 1.13, s.t + q.index);
    }
  }
  function finish(d) {
    const [x, y] = trail(d, 0);
    if (x > 1150) return;
    at(x, y, 1, -0.804, () => {
      for (let j = 0; j < 16; j++)
        for (let a = 0; a < 2; a++)
          box(-184 + j * 23, a * 23 - 23, 23.6, 23.6, (j + a) % 2 ? white : ink, 0, null);
    });
  }
  function tube(p, scale, ang, front, ghost) {
    const brush = front ? f : b;
    const [x, y] = p;
    brush.at(x, y, scale, ang, () => {
      const red = ghost === 'Skip · CPU' ? '#00dac8' : ghost ? '#9977fc' : '#ff3848',
        shade = ghost === 'Skip · CPU' ? '#077da7' : ghost ? '#493fb5' : '#b11c4d';
      if (!front) {
        oval(0, 0, 67, 32, shade);
        oval(0, -9, 67, 29, red);
        oval(0, -9, 43, 17, '#471833');
      } else {
        path(fg, 'M-67 -9 Q-56 15 -5 15 Q50 15 67 -9 L67 4Q60 34 2 34Q-58 34 -67 4Z', shade);
        path(fg, 'M-66 -12Q-45 7 -6 4 Q41 4 66 -13 L66 -5 Q49 20 0 21 Q-54 20 -66 -7Z', red, ink, 3);
        for (const j of [-1, 1]) f.line('#ffffb8', 8, j * 43, 5, j * 40, 19);
        f.line('#ff9981', 4, -28, 10, -15, 12);
        f.star(8, 16, 15, gold, 5, 0.25, ink);
      }
    });
  }
  function rider(s, node, d = 0, ghost = '', scale = 1, poster = false) {
    const [x, y] = poster ? [307, 349] : trail(d, s.lane);
    const turn = s.spin ? Math.min(s.double ? 2 : 1, s.spin / spinTime) : 0;
    const kick = calm ? 0 : sin(turn * 2 * PI);
    const angle =
      (calm ? 0 : kick * 0.23) +
      0.16 +
      s.angle * 0.01745 +
      (calm ? 0 : s.stun ? sin(s.n) * 0.4 : sin(s.t * 19) * 0.026);
    const cpu = ghost.endsWith(' · CPU');
    const z = cpu ? 0.62 : ghost ? 0.82 : scale;
    const h = y - 24 * z - s.height;
    const alpha = ghost ? scale : 0.99;
    const fade = ghost ? alpha : s.cooldown && !calm ? 0.7 + cos(s.n * 0.4) * 0.26 : 1;
    c.save();
    fg.save();
    c.globalAlpha = fg.globalAlpha = fade;
    oval(x, y, 62 * z, 19 * z, '#3e509358', null);
    if (!ghost && !calm) {
      if (s.spin)
        for (let i = 0; i < 8; i++) {
          const rad = turn * PI * 2 - 0.24 * i;
          f.star(x + 89 * cos(rad), h - 19 + 37 * sin(rad), 11 - i, s.double ? gold : ice, 4, rad, null);
        }
      for (let j = 1; j < 23; j++) {
        const age = loop(s.t * 2.1 + j * 0.063, 1),
          dx = age * (60 + 2 * s.speed + (s.boost ? 62 : 0));
        const yy = h + sin(j * 12) * 32 * age - dx * 0.31 - 30 * sin(age * PI);
        oval(
          x - 36 - dx,
          yy,
          (1 - age) * 12 + 4,
          4 + 6 * (1 - age),
          s.boost && j % 2 ? ice : '#ffffffde',
          null,
        );
      }
      if (s.boost)
        for (let i = 0; i < 3; i++)
          line(
            i === 1 ? gold : '#14d8ef99',
            5 - i,
            x - 67,
            h - 20 + i * 14,
            x - 132 - i * 41,
            h - 39 - i * 3,
          );
    }
    tube([x, h], z, angle, false, ghost);
    const w = 122 * z,
      spin = calm ? 1 : cos(turn * PI * 2);
    node.style.cssText =
      'width:' +
      w / 9.6 +
      '%;left:' +
      (x + 9 * z + kick * 15) / 9.6 +
      '%;top:' +
      (h - 38 * z) / 5.4 +
      '%;transform:translate(-50%,-50%) rotate(' +
      (angle * 51 - 4) +
      'deg) scaleX(' +
      spin +
      ');opacity:' +
      fade;
    tube([x, h], z, angle, true, ghost);
    if (ghost) {
      fg.globalAlpha = 0.88;
      f.label(
        x,
        Math.max(83, h - (cpu ? 68 : 102)),
        cpu && scale < 0.72 ? 'CPU' : ghost.slice(0, 13),
        ice,
        cpu ? 18 : 24,
      );
    }
    if (s.stun && !calm)
      for (let j = 0; j < 3; j++)
        f.star(x + cos(s.t * 11 + 2.1 * j) * 46, h - 84 + sin(s.t * 11 + 2.1 * j) * 14, 11, gold);
    c.restore();
    fg.restore();
  }
  function draw(s, poster = false) {
    c.clearRect(0, 0, 960, 540);
    fg.clearRect(0, 0, 960, 540);
    const t = s.t,
      depth =
        Math.min(1, Math.max(0, (s.distance - 325) / 148)) +
        Math.min(1, Math.max(0, (s.distance - 730) / 140));
    const p = blend(snow, depth);
    scenery(s, p, depth);
    finish(finishLine - s.distance);
    for (const o of s.objects) obstacle(o, s);
    if (poster) {
      rider(s, pilot, 0, '', 2.28, true);
      coin(c, b, 489, 234, 1.54, 0);
      coin(c, b, 572, 264, 1.42, 0.2);
      return;
    }
    const drawn = [];
    for (const g of ghosts) {
      const d = g.state.distance - s.distance;
      if (g.cpu) {
        // Separate tied riders in the projection without affecting their race times.
        const offset = (g.slot ? 1 : -1) * 15;
        const close =
          Math.min(1, Math.max(0, (28 - Math.abs(d)) / 19)) *
          Math.min(1, Math.max(0, (1.35 - Math.abs(s.lane - g.state.lane)) * 1.25));
        const at = d + offset * close;
        const [gx, gy] = trail(at, g.state.lane);
        if (gx < 22 || gx > 960 || gy > 550) {
          g.node.style.opacity = 0;
          continue;
        }
        drawn.push([gx, gy]);
        rider(g.state, g.node, at, g.name, 0.91 - 0.36 * close);
        continue;
      }
      const [gx, gy] = trail(d, g.state.lane);
      const overlaps = ([x, y]) => Math.abs(gx - x) < 128 && Math.abs(gy - y) < 111;
      if (d < -51 || d > 86 || overlaps([s.x, s.y]) || drawn.some(overlaps)) {
        g.node.style.opacity = 0;
        continue;
      }
      drawn.push([gx, gy]);
      rider(g.state, g.node, d, g.name, 0.49);
    }
    rider(s, pilot);
    if (!calm)
      for (let j = 0; j < 70; j++) {
        const x = loop(j * 179 - t * (75 + (j % 7) * 24), 960),
          y = loop(j * 109 + t * (43 + (j % 6) * 11), 540);
        f.oval(x, y, 1 + (j % 3), 1 + (j % 3), '#ffffffa3', null);
      }
    if (!calm && s.boost) {
      const glint = Math.min(1, (s.n - s.boostAt) / 6, s.boost / 9);
      for (let j = 0; j < 15; j++) {
        const x = loop(103 * j - s.t * (900 + 14 * s.speed), 1290) - 100;
        const y = (j % 2 ? 352 : -90) + x * 0.35 + 71 * sin(j);
        f.line(s.thrust === 20 ? '#ffef7eb3' : '#ffffffb0', 3 * glint, x, y, x + 118 * glint, y + 41 * glint);
      }
    }
    for (const e of events) {
      const age = s.n - e.n;
      if (!e.label || (e.sound !== 'low' && events.some((later) => later.label && later.n > e.n))) continue;
      const hit = e.sound === 'low';
      const x = Math.max(161, e.x - 67),
        y = Math.min(463, Math.max(390, e.y + 96));
      fg.globalAlpha = Math.min(1, (40 - age) / 13);
      f.label(x, y - age * 0.9, e.label, hit ? '#ff8c84' : e.sound === 'iceRush' ? ice : gold, 32);
      sparks(f, e.x, e.y - 29, age, hit ? '#ff6978' : gold, calm);
    }
    fg.globalAlpha = 1;
    coinBank(fg, f, s);
    fg.save();
    // Slide the progress strip clear of a jump in the far lane.
    const dx = calm ? 1 : Math.max(0, Math.min(1, (224 - s.y + s.height) / 44));
    fg.translate(337 * dx, 0);
    fg.scale(1 - 0.46 * dx, 1);
    f.box(199, 23, 538, 34, '#1b2154cb', 18, white, 3);
    f.box(209, 32, Math.max(12, (s.distance / 1200) * 515), 16, s.boost ? gold : ice, 8, null);
    for (let j of [1, 2]) f.line(white, 3, 210 + j * 171, 28, 210 + j * 171, 52);
    for (const g of ghosts)
      f.oval(
        210 + (g.state.distance / 1200) * 514,
        g.cpu ? (g.slot ? 23 : 56) : 31,
        9,
        9,
        g.cpu && !g.slot ? '#19f3ca' : '#d6a3ff',
        ink,
        3,
      );
    f.star(210 + (s.distance / 1200) * 514, 40, 21, gold);
    fg.restore();
    f.box(765, 16, 176, 53, '#191d4bdb', 23, white, 3);
    f.label(
      854,
      45,
      (s.field?.length ? ['', '1st', '2nd', '3rd'][s.place] + ' · ' : '') + Math.round(s.speed) + ' m/s',
      s.boost || s.place === 1 ? gold : white,
      26,
    );
    const cue = sledCue(s);
    if (cue?.kind === 'jump' && cue.now) {
      f.label(488, 102, 'Jump!', gold, 42);
    } else if (spinWindow(s)) {
      f.label(566, 105, s.spin ? 'Spin again!' : 'Spin!', gold, 37);
    } else if (s.n - s.entered < 62) {
      f.label(618, 104, slopes[s.zone], white, 31);
    }
  }
  return {
    draw,
    event: (n, ev) => pulse(events, n, ev),
    poster() {
      draw(
        {
          n: 0,
          t: 1.1,
          x: 286,
          y: 263,
          angle: -7,
          lane: 0,
          height: 4,
          speed: 39,
          distance: 0,
          objects: [{ kind: 'ramp', at: 45, lane: 0, blocks: [{ lane: -1, kind: 'spires' }], index: 0 }],
        },
        true,
      );
    },
  };
}
