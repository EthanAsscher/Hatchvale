import { gradient, path, light, loop } from './alpineArt.js';
import { launchPoint, barrier, balloon, flight, shells, team, seat, wind } from './splash.js';
import { travelPet } from './poses.js';

const ink = '#202048',
  white = '#fffdf3',
  yellow = '#ffde56';
const { sin, cos, PI } = Math;
const tones = [
  [
    '#32bff5',
    '#a6edff',
    '#fff4b9',
    '#388fbc',
    '#236da7',
    '#28e3da',
    '#049fca',
    '#145597',
    '#29bd85',
    '#168982',
  ],
  [
    '#7a52ce',
    '#ff8e88',
    '#ffce60',
    '#a65483',
    '#694784',
    '#ff9870',
    '#b54e8c',
    '#3c337d',
    '#553879',
    '#342c6b',
  ],
  [
    '#21265c',
    '#3366b8',
    '#61eadb',
    '#446cc2',
    '#364191',
    '#74f3ef',
    '#3294ee',
    '#373eab',
    '#b8f9ff',
    '#5f9edf',
  ],
];
export const teamColors = ['#1579ed', '#f44666'];
function offset(el, x, y, w, a, flip = false, squash = 0) {
  el.style.cssText =
    'left:' +
    x / 9.6 +
    '%;top:' +
    y / 5.4 +
    '%;width:' +
    w / 9.6 +
    '%;transform:translate(-50%,-50%) rotate(' +
    a +
    'deg) scale(' +
    (flip ? -1 : 1) * (1 + squash) +
    ',' +
    (1 - squash) +
    ')';
}
export function lagoon(c, brushes, calm) {
  const b = brushes(c);
  let { at, line, oval, box, poly, star, label } = b,
    fg;
  let t = 0;
  function palm(x, y, r, tilt) {
    at(x, y, r, tilt, () => {
      path(c, 'M-12 5 Q-3 -45 -28 -99 L-17 -105 Q17 -52 14 7Z', '#995643', '#453358', 4);
      for (let j = 0; j < 6; j++)
        line('#dc9261', 5, -4 - j * j * 0.69, -j * 15, 8 - j * j * 0.85, -1 - j * 15);
      at(-22, -99, 1, 0.04 * sin(2 * t + x), () => {
        for (const [a, z] of [
          [-0.84, 0.9],
          [-0.16, 1],
          [0.58, 1.1],
          [2.55, 1],
          [3.21, 0.9],
          [3.92, 0.92],
        ]) {
          at(0, 0, z, a, () => {
            path(
              c,
              'M0 0 Q38 -52 86 2 Q69 -7 58 -4 L52 -12 L52 -4 L33 -7 L29 -17 L26 -6Z',
              '#109875',
              '#1e5a68',
              3,
            );
            path(c, 'M0 0 Q38 -52 86 2 Q43 -21 0 0', '#9de14d', null);
          });
        }
        oval(-9, 7, 9, 10, '#784240', ink, 3);
        oval(8, 4, 10, 11, '#ac6846', ink, 3);
      });
    });
  }
  function pine(x, y, z) {
    at(x, y, z, 0, () => {
      for (let j = 0; j < 3; j++) {
        poly('#428dc4', [-29 + 6 * j, -20 * j, 0, -52 - 20 * j, 29 - 6 * j, -20 * j], null);
        poly(
          white,
          [
            -22 + 5 * j,
            -12 - 20 * j,
            0,
            -52 - 20 * j,
            20 - 5 * j,
            -12 - 20 * j,
            2,
            -19 - 20 * j,
            -5,
            -12 - 20 * j,
            -9,
            -20 - 20 * j,
          ],
          null,
        );
      }
    });
  }
  function island(x, y, z, p, ice) {
    at(x, y, z, 0, () => {
      path(
        c,
        'M-178 0 Q-148 -25 -111 -24 Q-90 -85 -52 -65 Q-1 -138 37 -67 Q103 -62 110 -30 Q154 -28 183 3Z',
        p[4],
        null,
      );
      path(c, 'M-175 0 Q-123 -61 -72 -34 Q-58 -83 8 -56 Q45 -87 103 -39 Q145 -48 180 0Z', p[9], null);
      for (let j = 0; j < 6; j++) oval(-105 + j * 40, -18 - (j % 3) * 5, 40, 25 + (j % 2) * 15, p[8], null);
      oval(0, 0, 173, 17, ice ? white : '#ffd977', null);
      line(ice ? '#b7fffc' : '#fff0bc', 5, -148, -2, -91, -9, -36, -7, -7, -10, 43, -6, 79, -9, 143, -3);
      if (ice) {
        pine(-67, -36, 1.22);
        pine(4, -24, 0.91);
        pine(67, -22, 0.71);
      } else {
        palm(22, -35, 0.81, 0.4);
        palm(-45, -23, 0.6, -0.4);
      }
    });
  }
  function sky(bay) {
    const p = tones[bay],
      ice = bay === 2;
    c.fillStyle = gradient(c, 0, 301, ...p.slice(0, 3));
    c.fillRect(0, 0, 960, 313);
    if (ice) {
      for (let j = 0; j < 70; j++) {
        const u = (j * 157) % 961,
          v = (j * 71) % 230;
        if (j % 8 === 0) star(u, v, 3 + sin(t + j), white, 4, 0.22, null);
        else oval(u, v, 1.4, 1.4, '#ffffffbb', null);
      }
      for (let j = 0; j < 48; j++) {
        const x = 21 * j,
          y = 99 + sin(j * 0.18 + t * 0.72) * 39;
        poly(
          gradient(c, 18, y + 41, '#57ffd700', '#4affec2f', '#b0ebff00'),
          [x + 53, 11, x + 87, 11, x + 30, y + 51, x - 15, y + 25],
          null,
        );
      }
    }
    const sx = bay === 1 ? 355 : 705,
      sy = bay === 1 ? 227 : 147;
    light(c, sx, sy, 141, ice ? '#94e6ffad' : '#fff9b9d9');
    oval(sx, sy, 58, 58, '#fffde93f', null);
    oval(sx, sy, 45, 45, ice ? '#edffff' : '#fffac3', null);
    if (ice) oval(sx + 15, sy - 12, 40, 40, '#3b739f', null);
    for (let j = 0; j < 5; j++) {
      const x = loop(j * 373 + 50 + t * 6, 1320) - 174;
      at(x, 132 + ((j * 79) % 125), 0.56 + 0.28 * (j % 3), 0, () => {
        path(
          c,
          'M-132 5 Q-135 -22 -91 -23 Q-78 -56 -48 -44 Q-21 -108 35 -68 Q58 -64 61 -28 Q94 -38 105 -11 Q156 -9 153 9Z',
          ice ? '#ccfff934' : bay ? '#ffdcac88' : '#ffffffcc',
          null,
        );
        line('#fff7ed81', 5, -78, 20, 20, 20);
        line('#fff7ed66', 5, 54, 20, 88, 20);
      });
    }
    for (let j = 0; j < 4; j++) {
      const u = loop(j * 33 + 182 + t * 17, 1130) - 49,
        v = 140 + ((j * 31) % 42) + sin(t * 2 + j) * 6;
      const dy = 6 + 4 * sin(j + t * 4);
      line('#23568095', 3, u - 10, v - dy, u - 4, v - dy + 2, u, v, u + 4, v - dy + 2, u + 11, v - dy);
    }
    // Each arena keeps the same playable geometry.
    for (let j = 0; j < 11; j++) {
      const x = 99 * j,
        top = bay === 2 ? 154 + ((j * 87) % 90) : 214 + ((j * 57) % 42);
      if (ice) {
        poly(p[3], [x - 109, 302, x, top, x + 79, 302], null);
        poly(
          '#bbf9ff',
          [
            x - 45,
            top + (300 - top) * 0.417,
            x,
            top,
            x + 44,
            top + (302 - top) * 0.56,
            x + 9,
            top + 26,
            x,
            top + 44,
            x - 11,
            top + 26,
          ],
          null,
        );
      } else {
        oval(x, 299, 75, 298 - top, p[3], null);
        oval(x + 39, 309, 87, 287 - top, p[4], null);
      }
    }
    if (bay === 1) {
      path(c, 'M476 300 Q591 270 654 141 L726 141 Q753 248 906 300Z', '#654274', null);
      path(c, 'M654 141 L726 141 762 212 717 176 710 203 697 157 651 213 668 158 618 197Z', '#ff7153', null);
      line('#ffdf6d', 6, 651, 143, 728, 143);
      for (let j = 0; j < 8; j++)
        oval(685 + sin(j + t * 0.53) * 18 + 4 * j, 125 - j * 11, 18 + 2 * j, 11 + j, '#ff989377', null);
    }
    c.fillStyle = gradient(c, 295, 540, p[5], p[6], p[7]);
    c.fillRect(0, 295, 960, 247);
    line('#ecffffba', 4, 0, 297, 960, 297);
    for (const [x, z] of [
      [60, 0.93],
      [910, 1.06],
    ]) {
      island(x, 297, z, p, ice);
      line('#dfffffee', 4, x - 177, 302, x - 75, 306, x + 58, 304, x + 170, 301);
    }
    for (let j = 0; j < 37; j++) {
      const x = loop(97 * j - t * 21, 1090) - 65,
        y = 311 + ((j * 37) % 80) + 3 * sin(j + 1.4 * t);
      line('#fffbeca6', 2, x, y, x + 12 + (j % 7) * 5, y);
      if (j % 6 === 0) star(x, y, 4 + 2 * sin(j + t * 4), white, 4, 0, null);
    }
    for (let j = 0; j < 15; j++) {
      const x = sx + sin(4 * j + t * 1.2) * (9 + 3 * j);
      line('#fffbc98f', 3, x - j - 9, 306 + j * 5, x + j + 16, 306 + j * 5);
    }
  }
  function waves(bay, near) {
    for (let j = near ? 1 : 0; j <= (near ? 3 : 0); j++) {
      const y = [380, 400, 430, 490][j];
      c.beginPath();
      c.moveTo(-5, 540);
      for (let i = -1; i <= 122; i++) {
        const x = 8 * i;
        c.lineTo(x, y + 4 * sin(x / 32 + t * 2.7 + j * 3) + 4 * sin(x / 54 - t * 1.5 + j * 2));
      }
      c.lineTo(970, 540);
      c.closePath();
      c.fillStyle = gradient(c, y, y + 100, tones[bay][5 + (j % 2)], tones[bay][7]);
      c.fill();
      c.strokeStyle = j === 1 ? '#e6ffff' : '#ffffff78';
      c.lineWidth = j === 1 ? 6 : 3;
      c.stroke();
      if (j === 1)
        for (let a = 0; a < 30; a++) {
          const x = loop(a * 109 + 12 * t, 1040) - 40,
            v = 414 + ((a * 47) % 21);
          line('#bcffff94', 3, x, v, x + 10 + (a % 7) * 4, v - 1);
        }
    }
  }
  function raft(x, y, side, z, roll, health, broken) {
    const color = teamColors[side];
    at(x, y, z, roll, () => {
      oval(0, 15, 118, 13, '#0a588878', null);
      line(ink, 7, -86, -5, -86, -112);
      poly(color, [-86, -111, -126, -107 + sin(t * 3) * 3, -112, -96, -127, -83, -86, -87], ink, 3);
      star(-102, -97, 7, white, 5, 0, null);
      oval(-86, -112, 6, 6, yellow, ink, 3);
      path(
        c,
        'M-101 -13 L93 -13 Q111 -13 99 7 L84 23 Q77 28 66 28 L-74 28 Q-93 28 -101 -13Z',
        '#a75d37',
        ink,
        5,
      );
      box(-104, -21, 210, 23, '#ffc56a', 11, ink, 4);
      line('#ffefa3', 4, -94, -15, 94, -15);
      line('#6c382c', 4, -81, 11, 78, 11);
      for (let j = 0; j < 3; j++) {
        const u = j * 65 - 65;
        box(u - 7, -22, 14, 47, color, 4, ink, 3);
        line(white, 3, u - 3, -17, u - 3, -9);
      }
      for (let i = -1; i <= 1; i += 2) {
        oval(i * 68, 5, 18, 18, white, ink, 3);
        for (let a = 0; a < 4; a++) {
          const alpha = (a * PI) / 2;
          oval(i * 68 + 12 * cos(alpha), 5 + 12 * sin(alpha), 5, 5, color, null);
        }
        oval(i * 68, 5, 8, 8, '#a55b41', ink, 2);
      }
      if (health <= 0.55 || broken) line(ink, 4, -46, -19, -34, -8, -42, -5, -26, 11);
      if (health <= 0.25 || broken) line(ink, 5, 48, -21, 32, -5, 41, -2, 26, 19);
    });
  }
  function egg(x, y, kind, r, angle) {
    at(x, y, r, angle, () => {
      const color = shells[kind].color;
      if (kind === 3) {
        path(c, 'M-8 -8 Q-32 -23 -10 -36 L-12 -24 Q1 -31 -2 -47 Q28 -29 13 -6Z', '#fc6040', ink, 3);
        light(c, 0, 0, 53, '#ffae40a6');
      }
      path(
        c,
        'M-16 4 C-16 -6 -8 -22 0 -22 C8 -22 16 -6 16 4 A16 16 0 1 1 -16 4Z',
        kind ? color : '#fffde6',
        ink,
        3.5,
      );
      oval(6, 8, 6, 7, kind ? white : '#13cdbe', null);
      oval(-9, 4, 3, 4, kind ? yellow : '#ffa040', null);
      oval(2, -9, 4, 3, kind ? '#ffffff9a' : '#f7726d', null);
      line(white, 3, -9, -6, -6, -12);
    });
  }
  function floatPrize(u, v) {
    at(u, v, 1, 0.08 * sin(t * 2), () => {
      line(ink, 3, -16, -9, -10, 17, 10, 17, 16, -9);
      oval(0, -7, 25, 28, '#ff5559', ink, 4);
      oval(0, -7, 10, 27, yellow, null);
      oval(-11, -23, 5, 7, white, null);
      box(-14, 13, 28, 23, '#ffc039', 5, ink, 3);
      line('#cb4639', 5, -2, 16, -2, 33);
      line(white, 3, 3, 16, 3, 33);
    });
  }
  function cover(n) {
    for (let j = 0; j < n; j++)
      at(480, 333 - 61 * j, 1, 0, () => {
        box(-42, -30, 84, 61, '#c47536', 4, ink);
        for (let k = -1; k < 2; k++) line('#8a422d', 3, 21 * k, -22, 21 * k, 23);
        for (let d of [-1, 1]) {
          line(ink, 12, -d * 30, -21, d * 30, 20);
          line('#f4a949', 7, -d * 30, -21, d * 30, 20);
        }
        box(-39, -27, 78, 55, null, 3, '#ffcf72', 5);
        for (let d of [-1, 1]) for (let e of [-1, 1]) oval(33 * d, e * 22, 2.4, 2.4, ink, null);
      });
    box(417, 364, 126, 31, '#376392', 13, ink, 4);
    for (let j = 0; j < 3; j++) line('#fbdf6d', 9, 438 + 35 * j, 372, 447 + 35 * j, 387);
  }
  function splat(e, age, hue, water = false) {
    if (calm || age < 0 || age > 35) return;
    c.save();
    c.globalAlpha = Math.min(1, (35 - age) / 17);
    for (let j = 0; j < 18; j++) {
      const r = 2 + (j % 4) * 1.45,
        a = j * 2.47;
      const x = e.x + r * age * cos(a),
        y = e.y - (water ? Math.abs(sin(a)) * r * 2.25 : 5 + r * sin(a)) * age + 0.28 * age * age;
      if (water || j % 2) oval(x, y, 3 + r * 0.65, r + 1, j % 3 ? hue : white, null);
      else star(x, y, 11 - age * 0.25, j % 3 ? hue : white, 5, a + age * 0.2, null);
    }
    c.restore();
  }
  function impactText(e, age, text, hue) {
    if (age < 0 || age > 48) return;
    const x = Math.min(807, Math.max(153, e.x)),
      y = Math.max(107, e.y - 85 - age * 0.87);
    c.save();
    c.globalAlpha = Math.min(1, (48 - age) / 12);
    at(x, y, calm ? 1 : 1 + Math.max(0, 1 - age / 11) * 0.48, -0.065, () => label(0, 0, text, hue, 34));
    c.restore();
  }

  function draw(state, nodes, time, aim, turn, age, foreground = c, golden = false) {
    t = calm ? 0 : time;
    const current = turn?.before || state,
      shot = turn?.shot,
      side = team(current),
      other = 1 - side,
      bay = current.bay;
    const passed = (e) => e && age >= e.i;
    const progress = turn ? Math.min(1, Math.max(0, (age - turn.duration + 35) / 35)) : 0;
    const ease = progress * progress * (3 - 2 * progress);
    sky(bay);
    waves(bay, false);
    cover(passed(shot?.wall) ? state.crates : current.crates);
    const prize = balloon(current);
    if (prize && !passed(shot?.reward)) floatPrize(prize.x, prize.y + sin(t * 4) * 3);
    for (let j = 0; j < 2; j++) {
      const impact = j === other && passed(shot?.impact);
      const delta = impact ? age - shot.impact.i : 0;
      const recoil = shot && j === side && !calm ? Math.max(0, 1 - age / 15) : 0;
      const bounce = impact && !calm ? Math.sin(Math.min(1, delta / 30) * PI) : 0;
      const fallen = impact && state.hp[j] === 0;
      const sink = fallen ? Math.min(1, delta / 33) : 0;
      const dir = j ? -1 : 1;
      const x = current.x[j] + (state.x[j] - current.x[j]) * ease - dir * (recoil * 10 + bounce * 18);
      const y = 387 + sin(t * 3 + j * 3) * 3;
      c.save();
      c.translate(x, y + sink * 57);
      c.scale(dir, 1);
      raft(
        0,
        0,
        j,
        1,
        0.022 * sin(t * 2 + j) - 0.084 * bounce - 0.38 * sink,
        (impact ? state : current).hp[j] / current.max,
        fallen,
      );
      c.restore();
      for (const [k, node] of nodes.entries()) {
        if (k % 2 !== j) continue;
        const partner = current.seats > 2;
        const u = x + dir * (partner ? (k > 1 ? -46 : 36) : 0) - dir * (bounce * 39 + sink * 53),
          v = y - (partner ? 61 : 73) - bounce * 50 + 127 * sink * sink;
        const active = k === seat(current);
        offset(
          node,
          u,
          v,
          partner ? 101 : 132,
          dir * ((active ? 19 * recoil : 0) - 24 * bounce - 148 * sink + 2 * sin(t * 2)),
          !!j,
          active ? 0.09 * recoil : 0,
        );
        node.style.opacity = 1 - Math.max(0, (sink - 0.71) / 0.29);
        if (active && !turn) {
          const top = v - (partner ? 67 : 82) + 4 * sin(t * 4);
          poly(yellow, [u - 14, top - 10, u + 14, top - 10, u, top + 6], ink, 4);
        }
      }
      const protection = impact || (j === side && turn) ? state.guard[j] : current.guard[j];
      if (protection) {
        const r = current.seats > 2 ? 102 : 74;
        oval(x, y - 71, r, 73, '#7dfdff70', white, 4);
        line('#92ffff', 6, x - 42, y - 122, x - 26, y - 133, x - 11, y - 136);
        oval(x + 48, y - 122, 18, 18, '#297fed', ink, 3);
        label(x + 48, y - 122, protection, white, 23);
      }
      if (fallen) splat({ x, y: 392 }, delta - 17, '#4ce3ff', true);
    }
    waves(bay, true);
    const old = c;
    c = foreground;
    if (c !== old) {
      fg ??= brushes(c);
      ({ at, line, oval, box, poly, star, label } = fg);
      c.clearRect(0, 0, 960, 540);
    }
    if (aim && !turn) {
      const origin = launchPoint(current),
        limit = aim.preview || 0.96;
      for (let i = 1; i <= 16; i++) {
        const a = (i * limit) / 16,
          pt = flight(current, aim, a);
        if (pt.y > 390) break;
        c.globalAlpha = 1 - (i / 17) ** 3;
        orb(pt.x, pt.y, 5.7 - i * 0.13, white);
        if (pt.y > barrier(current).y - 12 && Math.abs(pt.x - 480) < 55 && current.crates) break;
      }
      c.globalAlpha = 1;
      // The held egg sits just above the bow.
      egg(origin.x, origin.y, aim.egg, 1.08, 0.14 * sin(t * 4));
    }
    if (shot) {
      const { move } = turn;
      for (const tr of shot.tracks) {
        if (tr.lane && age < 28) continue;
        if (age < tr.i) {
          const pt = flight(current, move, age / 50, tr.lane);
          if (!calm)
            for (let j = 1; j <= 9; j++) {
              const time = age - 1.6 * j;
              if (time <= 0) continue;
              const a = flight(current, move, time / 50, tr.lane);
              if (golden && side === 0)
                star(a.x, a.y, 12 - j * 0.86, j % 2 ? yellow : '#fff4ad', 4, t * 5, null);
              else orb(a.x, a.y, 9 - j * 0.77, j % 2 ? white : shells[move.egg].color);
            }
          egg(
            pt.x,
            pt.y,
            move.egg,
            move.egg === 1 && age > 27 ? 0.83 : move.egg === 3 ? 1.49 : 1.17,
            age * 0.22,
          );
        } else if (tr.kind === 'splash') {
          splat(tr, age - tr.i, '#9ff5ff', true);
        }
      }
      if (shot.reward) {
        const e = shot.reward;
        splat(e, age - e.i, yellow);
        impactText(e, age - e.i, shot.prize, yellow);
      }
      if (shot.wall) {
        const e = shot.wall;
        splat(e, age - e.i, '#f29045');
        impactText(e, age - e.i, 'Crack!', yellow);
      }
      if (shot.impact) {
        const e = shot.impact;
        splat(e, age - e.i, shot.blocked ? '#6effff' : yellow);
        const txt = !shot.damage
          ? 'Blocked!'
          : state.hp[other] === 0
            ? 'Overboard!'
            : (shot.direct ? 'Direct! ' : 'Splash! ') + '−' + shot.damage;
        impactText(e, age - e.i, txt, shot.blocked ? '#89fcff' : yellow);
      } else if (!shot.wall) {
        const e = shot.tracks[0];
        impactText({ x: e.x, y: 352 }, age - e.i, 'Miss!', white);
      }
    }
    c = old;
    ({ at, line, oval, box, poly, star, label } = b);
  }
  // Use the foreground layer for the dotted guide where it crosses a pet.
  function orb(x, y, r, color) {
    c.fillStyle = color;
    c.strokeStyle = '#11345683';
    c.lineWidth = 1.7;
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fill();
    c.stroke();
  }
  function scene(bay, time) {
    t = calm ? 0 : time;
    sky(bay);
    waves(bay, false);
    waves(bay, true);
  }
  function poster(el) {
    t = 0.1;
    sky(0);
    waves(0, false);
    for (let j = 0; j < 2; j++) {
      const x = j ? 754 : 205;
      c.save();
      c.translate(x, 393);
      c.scale(j ? -1 : 1, 1);
      raft(0, 0, j, 1.65, -0.067, 1, false);
      c.restore();
      const node = j ? document.createElement('div') : el.querySelector('.pilot');
      if (j) {
        node.className = 'pilot';
        node.innerHTML = travelPet({ k: 25, l: 1 });
        el.querySelector('.pilot').after(node);
      }
      offset(node, x, 263, 256, j ? 9 : -10, !!j);
    }
    waves(0, true);
    for (let j = 1; j <= 7; j++)
      oval(304 + j * 24, 194 - 17 * j + j * j * 0.98, 6 + j, 8 + j, '#fffceeef', null);
    egg(542, 133, 0, 3.09, 0.62);
    for (const [x, y] of [
      [448, 197],
      [620, 86],
      [425, 59],
    ])
      star(x, y, 18, yellow, 4, 0.27, ink);
  }
  return { scene, draw, poster };
}
