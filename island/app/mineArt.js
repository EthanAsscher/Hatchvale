import {
  boardCart,
  cartStage,
  cueFor,
  railDist,
  railLimit,
  railWarning,
  leanMin,
  linkTime,
  trickMult,
  spaceFor,
  JUMP,
  LEFT,
  DUCK,
} from './crystal.js';
const { sin, cos, PI, sqrt } = Math,
  tau = 2 * PI;
const cap = (x) => Math.max(0, Math.min(1, x)),
  ease = (x) => cap(x) ** 2 * (3 - 2 * cap(x));
const midnight = '#181233',
  outline = '#241837',
  sun = '#ffca37',
  cream = '#fff6bc',
  shine = '#fcffff',
  mint = '#5cffe0';
const chambers = [
  {
    sky: '#65e9ff',
    back: '#344ea2',
    stone: ['#222455', '#303776', '#454a96', '#485bb0', '#353d86'],
    ore: ['#00bfcf', '#165dc2', '#71fff2'],
    floor: '#504b83',
  },
  {
    sky: '#ff9bec',
    back: '#802a9a',
    stone: ['#30164b', '#502473', '#6c3895', '#9550aa', '#482364'],
    ore: ['#dc50f2', '#7f40e8', '#ffb4ff'],
    floor: '#664579',
  },
  {
    sky: '#ffcb66',
    back: '#b33e4f',
    stone: ['#251842', '#48204f', '#772f53', '#a13c50', '#582344'],
    ore: ['#ff812d', '#c12d4b', '#ffed69'],
    floor: '#703645',
  },
];
function skyGlow(c, x, y, r, colour) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, colour.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
// A smooth change in rail heading at each bend, measured from the moving camera's tangent.
function camera(s, calm) {
  const bends = s.events.filter((o) => o.dir && o.dist > s.dist - 2400 && o.dist < s.dist + 6700);
  const hinge = (x) => (x + sqrt(x * x + 129600)) * 0.5;
  const bank = bends.reduce((v, o) => v + o.dir * Math.exp(-(((o.dist - s.dist) / 660) ** 2)), 0);
  const cx = 480 - (calm ? 40 : 67) * bank;
  const hy = 118 + (calm ? 0 : sin(s.dist * 0.00084) * 6);
  function project(d) {
    const scale = 515 / (515 + d);
    let off = 0;
    for (const o of bends) {
      const g = s.dist - o.dist;
      off += o.dir * (hinge(g + d) - hinge(g) - d * 0.5 * (1 + g / sqrt(g * g + 129600)));
    }
    const x = cx + 309 * Math.tanh(off * 0.0032 * scale);
    return { x, y: hy + (492 - hy) * scale, r: scale };
  }
  return { project, bank, cx, hy };
}
export function mineArt(c, b, fg, f, pilot, calm) {
  const { poly, oval, at, box, star, label, line } = b;
  const two = (fn) => {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      fn();
      c.restore();
    }
  };
  function shard(x, y, r, angle, col) {
    at(x, y, r, angle, () => {
      poly(col[0], [-24, 0, -33, -86, -4, -135, 30, -92, 22, 0], midnight, 5);
      poly(col[1], [7, 0, 12, -78, 28, -90, 21, -2], null);
      poly(col[2], [-31, -84, -4, -131, 12, -78, -6, -79, -20, -4, -24, -6], null);
      poly(shine, [-22, -88, -5, -123, -13, -88], null);
      line(col[2], 3, -3, -129, 26, -91, 11, -79, -7, -80);
      line(shine, 4, -27, -76, -24, -55);
    });
  }
  function cluster(s, x, y, r, side, theme, index) {
    if (x < -r * 163 || x > 960 + r * 163 || r < 0.102) return;
    at(x, y, r, 0, () => {
      c.scale(side, 1);
      skyGlow(c, 0, -88, 172, theme.ore[0] + 'af');
      shard(22, -4, 1.14, 0.29, theme.ore);
      shard(32, 0, 0.73, 0.89, theme.ore);
      shard(0, 0, 1.38, -0.16, theme.ore);
      shard(-7, 0, 0.74, -0.88, theme.ore);
      shard(1, 0, 0.61, 0.38, theme.ore);
      poly(
        theme.stone[1],
        [-95, 12, -60, -28, -29, -19, -9, -37, 13, -36, 25, -17, 49, -18, 94, 10, 40, 21, -15, 23],
        midnight,
        4,
      );
      poly(theme.stone[3], [-95, 12, -60, -28, -37, -21, -64, -13], null);
      poly(theme.stone[2], [-44, 10, -9, -37, 13, -36, -7, -21], null);
      if (!calm) star(-17, -135, 9 + 6 * sin(s.t * 5 + index), shine, 4, 0.06, null);
    });
  }
  function lantern(t, d) {
    c.save();
    c.translate(292 * d, -505);
    c.rotate(calm ? 0 : sin(t * 2 + d) * 0.052);
    skyGlow(c, 0, 111, 165, '#ffb6389f');
    line(midnight, 9, 0, 0, 0, 64);
    box(-28, 70, 56, 72, '#e35a2f', 10, midnight, 6);
    box(-21, 76, 42, 59, '#ffb225', 8, null);
    box(-12, 77, 24, 54, '#fffa9e', 6, null);
    line(shine, 6, -4, 93, -4, 118);
    box(-34, 58, 68, 17, '#d78843', 5);
    box(-33, 138, 66, 14, '#8c473d', 5);
    c.restore();
  }
  function frame(s, o, alt) {
    if (o.r < 0.102 || o.r > 1.42) return;
    at(o.x, o.y, o.r, 0, () => {
      two(() => {
        poly('#613343', [328, 6, 340, -504, 406, -527, 405, 8], midnight, 9);
        poly('#bc6441', [338, 0, 349, -500, 371, -515, 369, 0], null);
        line('#faab55', 5, 342, -32, 351, -413);
        line('#863b32', 6, 356, -118, 361, -267);
        box(317, -74, 102, 74, '#433259', 8, midnight, 7);
        line('#9680a3', 9, 324, -64, 406, -64);
        oval(352, -38, 8, 9, '#ffbc4d');
        poly('#9f4e30', [348, -307, 159, -512, 238, -523, 362, -389], midnight, 8);
        line('#ffb958', 9, 345, -329, 195, -494);
        box(322, -456, 86, 72, '#65425b', 4);
        oval(363, -407, 11, 11, sun);
      });
      box(-437, -587, 874, 88, '#763444', 6, midnight, 10);
      box(-432, -569, 864, 41, '#bd5e36', 3, null);
      line('#ffb15b', 9, -426, -520, 426, -520);
      line('#873332', 6, -231, -556, -78, -556, 4, -546, 149, -546);
      for (const sign of [-1, 1]) {
        box(sign * 367 - 21, -592, 42, 99, '#514269', 4);
        oval(sign * 367, -537, 9, 9, '#f9b956');
        lantern(s.t + alt, sign);
      }
      box(-63, -580, 126, 114, '#312043', 22, midnight, 7);
      star(0, -522, 42, '#ffe563', 4, 0, '#a8612e');
      star(0, -522, 23, shine, 4, 0, null);
    });
  }
  function tunnel(s, cam, theme) {
    const { project } = cam;
    c.fillStyle = theme.back;
    c.fillRect(-50, -60, 1060, 670);
    const end = project(5100);
    const portal = cap((s.n - 2120) / 130);
    const center = portal > 0.01 ? '#fffac0' : theme.sky;
    skyGlow(c, end.x, end.y - 20, 360, center + 'ac');
    // Each cross section is an octagonal digging, with chipped recesses along the walls.
    const ring = (i, d) => {
      const o = project(d);
      return [
        [-558, 10],
        [-523, -249],
        [-443, -484],
        [-269, -672],
        [241, -672],
        [456, -479],
        [514, -256],
        [565, 13],
      ].map(([x, y], j) => {
        const h = sin(i * 53.13 + j * 24.54);
        return [o.x + o.r * (x + h * 42), o.y + o.r * (y + h * 34)];
      });
    };
    const base = Math.floor(s.dist / 395);
    let p = ring(base + 13, (base + 13) * 395 - s.dist);
    for (let i = base + 12; i >= base; i--) {
      const d = i * 395 - s.dist;
      const q = ring(i, d);
      for (let j = 0; j < 7; j++) {
        const a = p[j],
          b = p[j + 1],
          u = q[j + 1],
          v = q[j];
        const m = [(a[0] + b[0] + u[0] * 1.7 + v[0]) / 4.7, (a[1] + b[1] + u[1] * 1.7 + v[1]) / 4.7];
        const h = (i * 37 + 13 * j + i * j) % 3;
        const pal = theme.stone;
        poly(pal[1 + (h % 2)], [...a, ...b, ...u, ...v], pal[0], 1.5);
        poly(pal[j === 3 ? 0 : h === 1 ? 4 : 0], [...a, ...b, ...m, ...v], null);
        poly(pal[h === 1 ? 2 : 3], [...a, ...b, ...m], null);
        if (j !== 3 && i % 2 === 0) poly(pal[4], [...v, ...m, ...u], null);
      }
      poly(theme.floor, [...p[0], ...p[7], ...q[7], ...q[0]], theme.floor, 2);
      p = q;
    }
    const road = [];
    for (let d = -95; d < 5150; d += d < 550 ? 36 : d < 1600 ? 84 : 165) road.push(project(d));
    function stripe(left, right, color, stroke = null, w = 1) {
      const pts = [];
      for (const o of road) pts.push(o.x + left * o.r, o.y);
      for (let i = road.length - 1; i >= 0; i--) {
        const o = road[i];
        pts.push(o.x + right * o.r, o.y);
      }
      poly(color, pts, stroke, w);
    }
    stripe(-354, 354, theme.stone[0]);
    stripe(-318, 318, '#292041');
    for (let i = Math.floor((s.dist + 4980) / 111); i >= (s.dist - 111) / 111; i--) {
      const o = project(i * 111 - s.dist),
        a = project(i * 111 - s.dist + 43),
        r = o.r;
      if (r > 1.28) continue;
      const x = o.x,
        y = o.y;
      poly(
        i % 2 ? '#995040' : '#ad6044',
        [x - 160 * r, y, a.x - 160 * a.r, a.y, a.x + 160 * a.r, a.y, x + 160 * r, y],
        midnight,
        3 * r,
      );
      line('#e48d56', 3 * r, a.x - 155 * a.r, a.y + 2 * r, a.x + 155 * a.r, a.y + 2 * r);
      if (r > 0.24)
        for (const d of [-1, 1]) {
          oval(x + d * 135 * r, y - 6 * r, 7 * r, 3 * r, '#382039', null);
          const h = d * (192 + 54 * sin(i * 8 + d));
          poly(
            theme.stone[2],
            [x + (h - 19) * r, y, x + (h - 4) * r, y - 12 * r, x + (h + 24) * r, y, x + h * r, y + 6 * r],
            null,
          );
        }
    }
    for (const d of [-1, 1]) {
      stripe(63 * d, 100 * d, midnight);
      stripe(67 * d, 96 * d, '#746587');
      stripe(71 * d, 94 * d, '#bed6e9');
      stripe(76 * d, 85 * d, '#fff8ce');
      stripe(88 * d, 92 * d, theme.ore[2]);
      stripe(310 * d, 320 * d, theme.ore[0]);
    }
    for (let i = base + 12; i >= base; i--) {
      const o = project(i * 395 - s.dist);
      if (i % 3 === 0) frame(s, o, i);
      else if (o.r < 1.4) {
        const side = i % 2 ? 1 : -1;
        cluster(s, o.x + side * 353 * o.r, o.y, 1.47 * o.r, side, theme, i);
        cluster(s, o.x - side * 419 * o.r, o.y, 1.88 * o.r, -side, theme, i);
      }
    }
    skyGlow(c, end.x, end.y - 31, 155, center + 'a1');
    if (portal > 0.01) skyGlow(c, cam.cx, 161, 170 + portal ** 3 * 659, '#fff4c6e9');
    if (!calm)
      for (let j = 0; j < 33; j++) {
        const d = (s.dist * 0.00023 + j * 0.3187) % 1;
        const x = 480 + (j % 2 ? -1 : 1) * (65 + 420 * d) * (0.5 + 0.5 * Math.abs(sin(67 * j)));
        const y = 139 + cos(3 * j + 1.7) * 295 * d;
        if (d > 0.7) line('#ffffff5e', d * 3, x, y, 480 + (x - 480) * 1.07, y + (y - 139) * 0.07);
        else star(x, y, 1 + 3 * d, cream, 4, d * 2, null);
      }
  }

  function goldCoin(x, y, r, t) {
    at(x, y, r, 0, () => {
      skyGlow(c, 0, 0, 79, '#fff663b0');
      c.scale(0.49 + 0.51 * Math.abs(cos(t)), 1);
      oval(0, 3, 36, 36, '#dc661b', midnight, 5);
      oval(-3, 0, 34, 34, '#ffeb44', '#ff9a21', 4);
      oval(-3, 0, 25, 25, '#ffb81a', '#fff789', 4);
      star(-3, -1, 20, '#ffed67', 4, 0, '#dc7716');
      line(shine, 5, -27, -14, -20, -22, -13, -25);
    });
  }
  function chevron(x, y, dir, r, color = midnight) {
    at(x, y, r, dir === LEFT ? PI : dir === JUMP ? -PI / 2 : dir === DUCK ? PI / 2 : 0, () => {
      poly(color, [-27, -32, -1, -32, 29, 0, -1, 32, -27, 32, 0, 0], null);
    });
  }
  function warning(g, t) {
    const turn = !!g.dir,
      action = turn ? (g.dir < 0 ? LEFT : 2) : g.kind === 'duck' ? DUCK : JUMP;
    const col = g.tight ? '#ff669a' : turn ? sun : g.kind === 'duck' ? '#6ee9ff' : '#ff8055';
    two(() => {
      box(246, -227, 23, 230, '#975453', 3);
      box(235, -25, 48, 32, '#655384', 4);
    });
    if (turn) {
      line('#ffed8399', 20, -220, 1, 220, 1);
      line(cream, 4, -220, -1, 220, -1);
    } else {
      const low = g.kind === 'duck',
        y = low ? -241 : -86;
      if (low) two(() => box(194, -330, 44, 330, '#a2563a', 7));
      box(-217, y, 434, 76, '#ea3146', 8, midnight, 8);
      box(-212, y + 6, 424, 8, '#ff9067', 1, null);
      for (let x = -210; x < 175; x += 72)
        poly(cream, [x, y + 68, x + 34, y + 7, x + 68, y + 7, x + 34, y + 68], null);
      box(-62, y - 11, 124, 98, col, 17, midnight, 7);
      chevron(0, y + 39, action, 1.18);
      for (const x of [-183, 183]) oval(x, y + 36, 14, 14, sin(20 * t) > 0 ? cream : '#cd304d', midnight, 5);
    }
    for (const d of [-1, 1])
      at(259 * d, -209, 1, 0, () => {
        box(-69, -73, 138, 146, col, 25, midnight, 9);
        line(cream, 6, -51, -46, -45, -57, 36, -57);
        if (turn) {
          for (const x of [-23, 23]) chevron(x, 1, action, 1.05);
        } else chevron(0, 0, action, 1.49);
      });
  }
  function obstacles(s, cam) {
    for (let i = s.events.length - 1; i >= 0; i--) {
      const g = s.events[i],
        z = g.dist - s.dist;
      if (z > 2240 || z < -92) continue;
      const o = cam.project(z);
      c.globalAlpha = cap((2240 - z) / 470) * cap((z + 92) / 95);
      if (g.kind === 'duck' && z < 226) c.globalAlpha *= 0.22 + 0.78 * cap(z / 226);
      at(o.x, o.y, o.r, 0, () => warning(g, s.t));
      c.globalAlpha = 1;
    }
    for (const coin of s.gold.slice().reverse()) {
      const z = coin.dist - s.dist;
      if (z > 1990 || z < 0 || coin.taken) continue;
      const o = cam.project(z);
      c.globalAlpha = cap((1990 - z) / 320);
      const q = coin.high ? 237 + 26 * cos(coin.at * 0.33) : 105;
      goldCoin(
        o.x,
        o.y - o.r * (q + 9 * sin(s.t * 6 + coin.at)),
        Math.min(1, o.r * 1.6 + 0.13),
        s.t * 4 + coin.at * 0.09,
      );
      c.globalAlpha = 1;
    }
  }
  // Project each face of the cart into the same camera as the track. The lip,
  // axle and undercarriage move across the rider during a somersault.
  function cartBody(s, x, y, r, roll, flip, lean) {
    const C = cos(flip),
      S = sin(flip),
      tilt = sin(roll),
      flat = cos(roll);
    function pt(a, b, d) {
      const down = b * C + d * S;
      const depth = d * C - b * S;
      const scale = (r * 1000) / (1000 - depth);
      return [x + (a * flat - down * tilt) * scale, y + (down * flat + a * tilt) * scale];
    }
    const plane = (pts, color, stroke = midnight, w = 4) => f.poly(color, pts.flat(), stroke, r * w);
    const axle = (w, h, d) => [pt(-w, h, d), pt(w, h, d)];
    const beam = (w, h, d, col, high) => {
      plane([...axle(w, h, d), pt(w, h + high, d), pt(-w, h + high, d)], col);
    };
    const front = C < 0 ? -1 : 1;
    const bright = s.chain >= 8 ? mint : sun;
    const closer = (fn) => {
      for (const i of [-1, 1]) fn(i);
    };
    function wheels(sign) {
      const z = sign * 51;
      beam(90, 75, z, '#302352', 14);
      closer((i) => {
        const [a, b] = pt(i * 79, 83, z);
        f.at(a, b, r, roll, () => {
          const len = 15 + Math.abs(S) * 14;
          f.box(-15, -len, 30, len * 2, '#27223b', 8, midnight, 5);
          f.box(-9, -len + 2, 18, len * 2 - 4, '#51466a', 5, null);
          f.line('#a8a5c3', 4, -9, -len + 4, -9, len - 6);
          const h = (s.dist * 0.18) % (len * 2 - 6);
          f.line('#827695', 3, -4, -len + 4 + h, 8, -len + 4 + h);
        });
      });
    }
    function panel(sign) {
      const z = sign * 69;
      plane([...axle(105, 9, z), pt(86, 73, z), pt(-86, 73, z)], '#39274f', midnight, 6);
      plane([...axle(99, 15, z), pt(82, 64, z), pt(-82, 64, z)], '#3070a8', midnight, 3);
      plane([pt(-92, 23, z), pt(2, 23, z), pt(-30, 61, z), pt(-80, 61, z)], '#388bc4', null);
      beam(107, 4, z, '#be572b', 16);
      beam(108, 0, z, bright, 12);
      beam(89, 65, z, '#554273', 10);
      for (const i of [-1, 1]) {
        const [a, b] = pt(i * 71, 42, z);
        f.at(a, b, r, roll, () => {
          f.box(-10, -12, 20, 24, '#da483a', 5, midnight, 3);
          f.box(-7, C > 0 ? -9 : 0, 14, 9, '#ffdc7e', 3, null);
        });
        const [u, v] = pt(i * 97, 7, z);
        f.oval(u, v, 4 * r, 4 * r, cream, midnight, 2);
      }
      const [a, b] = pt(0, 37, z);
      f.at(a, b, r, roll, () => {
        fg.scale(1, (C < 0 ? -1 : 1) * Math.max(0.16, Math.abs(C)));
        f.poly('#ffac28', [-36, 0, -17, -27, 17, -27, 36, 0, 0, 32], midnight, 5);
        f.poly(mint, [-25, -2, -12, -19, 13, -19, 25, -2, 0, 21], midnight, 4);
        f.poly('#00a1de', [-23, 0, 23, 0, 0, 19], null);
        f.poly(shine, [-11, -2, 0, -17, 10, -2, 0, 15], null);
      });
    }
    const deep = S < -0.05;
    wheels(-front);
    if (deep) {
      panel(front);
      plane([...axle(85, 75, -69), pt(85, 75, 69), pt(-85, 75, 69)], '#352740');
      beam(30, 41, 0, '#584163', 42);
      wheels(front);
    } else {
      // The pet sits inside the bucket, between the far and near edges.
      const [a, b] = pt(-107, 4, -front * 69),
        [u, v] = pt(107, 4, -front * 69);
      line(midnight, 14 * r, a, b, u, v);
      line('#cf782f', 7 * r, a, b, u, v);
      for (const i of [-1, 1]) {
        const back = pt(i * 106, 6, -front * 69),
          near = pt(i * 106, 6, front * 69);
        f.line(midnight, 14 * r, ...back, ...near);
        f.line(sun, 7 * r, ...back, ...near);
      }
      wheels(front);
      panel(front);
    }
    const [px, py] = pt(lean * 11, -32 + s.crouch * 45, 0);
    const scale = r * (1 - 0.08 * s.crouch);
    pilot.style.cssText =
      'left:' +
      px / 9.6 +
      '%;top:' +
      py / 5.4 +
      '%;width:' +
      (168 * scale) / 9.6 +
      '%;transform:translate(-50%,-50%) rotate(' +
      (roll + (C < 0 ? PI : 0) + lean * 0.09) +
      'rad) scaleY(' +
      (0.69 + 0.31 * Math.abs(C) - s.crouch * 0.28) +
      ');opacity:' +
      (s.cooldown && !calm ? 0.84 + 0.16 * cos(s.n * 0.64) : 1);
    pilot.classList.toggle('turnFace', C < 0);
  }
  function vehicle(s, cam, poster) {
    const hit = s.n - s.hurtAt,
      land = s.n - s.landed;
    const bounce = calm ? 0 : sin(s.dist * 0.032) * 1.6 + sin(s.dist * 0.023) * 1.6;
    const rot = s.stunt && !calm ? ease((s.n - s.stunt.at) / s.stunt.ticks) : 0;
    const tilt = s.lean * (calm ? 0.24 : 0.38) + cam.bank * 0.07;
    const crash = hit < 19 && !calm ? sin((PI * hit) / 19) : 0;
    const r = poster ? 1.52 : 1 + s.loft * 0.055;
    const x = poster ? 384 : cam.cx + s.lean * 36 + s.crashDir * crash * 99;
    const y = poster
      ? 330
      : 381 - 137 * s.loft - Math.abs(s.lean) * 24 + bounce - 40 * crash + sin(PI * cap(land / 8)) * 6;
    const roll =
      tilt +
      (s.stunt?.dir || 0) * rot * tau +
      crash * (s.crashDir ? s.crashDir * 1.48 : sin(hit * 0.64) * 0.29);
    const flip = 0.22 + (s.stunt && !s.stunt.dir ? s.stunt.pitch * rot * tau : 0);
    oval(x, poster ? 482 : 493, 130 * r - s.loft * 33, 19, '#0e0b26a0', null);
    if (!calm) {
      for (let j = 0; j < 22; j++) {
        const d = j % 2 ? 1 : -1,
          h = (j * 0.237 + s.t * 2.7) % 1;
        const spark = s.danger || hit < 21 || land < 10 || s.grinding;
        if (!spark && (s.air || s.chain < 8)) continue;
        const u = x + d * (80 + 106 * h),
          v = 475 + h * 133 - 139 * sin(h * PI) * (0.2 + Math.abs(sin(j * 8)) * 0.6);
        f.line(spark ? (j % 3 ? cream : '#ff9224') : mint, 4 * (1 - h), u, v, u + d * h * 18, v + 7);
      }
    }
    if (s.air && !calm && (s.stunt || s.stack.length)) {
      const colour = [mint, sun, '#fe9cff'][Math.min(2, s.stack.length)];
      for (let i = 0; i < 7; i++) {
        const a = (s.stunt?.dir || s.stunt?.pitch || 1) * (s.n * 0.23 - i * 0.22);
        f.star(x + cos(a) * 142, y + sin(a) * 133, 12 - i, colour, 4, a, null);
      }
    }
    cartBody(s, x, y, r, roll, flip, s.lean);
    if (crash && s.crashDir) pilot.style.translate = s.crashDir * crash * 49 + '% ' + -79 * crash + '%';
  }

  function balance(s, cue) {
    const turn = !!cue?.gate.dir;
    const color = s.danger ? '#ff5966' : turn && cue.good ? mint : '#fff8c7';
    const len = 158,
      mid = 480,
      y = 506,
      dx = len / railLimit;
    f.box(307, y - 18, 346, 36, '#181332ed', 18, color, 3);
    if (s.air && !turn) {
      const free = spaceFor(s);
      const caption = s.queued ? 'Queued · ' + s.queued.name : free >= 13 ? 'Chain another!' : 'Land it';
      f.label(480, y + 1, caption, free >= 13 ? mint : cream, 25);
      const fill = (48 - s.air) / 48;
      f.line(sun, 4, 325, y + 15, 325 + 310 * fill, y + 15);
      return;
    }
    if (s.air) f.line(sun, 4, 325, y + 15, 325 + (310 * (48 - s.air)) / 48, y + 15);
    f.line('#62577c', 12, mid - len, y, mid + len, y);
    for (const d of [-1, 1]) {
      f.line('#ef4866', 13, mid + d * railWarning * dx, y, mid + d * len, y);
      if (turn && d === cue.gate.dir) {
        f.line(mint, 14, mid + d * leanMin(cue.gate) * dx, y, mid + d * railWarning * dx, y);
        f.star(mid + d * 0.86 * dx, y, 11, sun, 5, 0, midnight);
      }
    }
    f.line('#ddccf1', 3, mid, y - 6, mid, y + 6);
    const needle = mid + s.lean * dx;
    f.poly(
      color,
      [needle, y - 19, needle + 9, y - 6, needle + 5, y + 13, needle - 5, y + 13, needle - 9, y - 6],
      midnight,
      3,
    );
    if (s.danger) f.label(480, 460, 'Ease off!', '#ff8e80', 34);
  }
  // Two layers of ink, offset print colours and a jagged strip behind the score.
  // Leave the signal at the top and the landing gauge at the bottom unobstructed.
  function combo(s) {
    const receipt = !s.links && s.receipt;
    if (!s.links && (!receipt || s.n - receipt.at >= 44)) return;
    const age = receipt ? s.n - receipt.at : s.n - Math.max(s.linkedAt, s.landed);
    const failed = receipt?.failed;
    const pink = '#ff4187',
      cyan = '#33ebff',
      ink = '#140d29',
      yellow = '#ffed45';
    const accent = failed ? '#ff6257' : receipt ? mint : s.links >= 5 ? yellow : cyan;
    const lift = calm ? 1 : ease((age - 13) / 13);
    const impact = calm ? 0 : Math.max(0, 1 - age / 10);
    const scale = 1 - 0.32 * lift + 0.18 * impact * cos(age * 0.54);
    const y = s.air ? 380 : failed ? 259 : 211 - lift * 49;
    fg.save();
    if (receipt) fg.globalAlpha = cap((44 - age) / 12);
    fg.translate(480, y);
    fg.rotate(-0.053 + 0.055 * impact);
    fg.scale(scale, scale);
    fg.transform(1, 0, -0.16, 1, 0, 0);
    fg.lineJoin = 'round';
    fg.textAlign = 'center';
    fg.textBaseline = 'middle';
    const type = (msg, x, y, size, width, fill, outline) => {
      fg.font = size + 'px Lilita, sans-serif';
      fg.lineWidth = outline;
      fg.strokeStyle = ink;
      fg.strokeText(msg, x, y, width);
      fg.fillStyle = fill;
      fg.fillText(msg, x, y, width);
    };
    const score =
      (receipt ? (failed ? '−' : '+') : '') + (receipt ? receipt.value : s.linkScore).toLocaleString('en-US');
    fg.font = '80px Lilita, sans-serif';
    const digits = Math.min(fg.measureText(score).width, 258);
    const w = Math.max(115, (digits + 108) / 2);
    for (const d of [-1, 1]) {
      f.poly(
        d < 0 ? cyan : pink,
        [d * (w - 18), -28, d * (w + 61), -46, d * (w + 22), -16, d * (w + 47), -14, d * (w - 9), 15],
        ink,
        5,
      );
      for (let i = 0; i < 5; i++)
        f.oval(d * (w + 24 + 7 * i), 12 + 4 * i, 4 - i * 0.6, 4 - i * 0.6, accent, null);
      if (impact)
        for (let i = 0; i < 3; i++) {
          const x = d * (w + 35 + 57 * (1 - impact)),
            h = (i - 1) * 44;
          f.line(i === 1 ? pink : yellow, 6 * impact, x, h, x + d * 31, h * 1.4);
        }
    }
    f.poly(
      ink,
      [
        -w - 18,
        -30,
        w + 19,
        -35,
        w + 8,
        -16,
        w + 28,
        -7,
        w + 4,
        4,
        w + 16,
        29,
        -w - 17,
        34,
        -w - 6,
        11,
        -w - 27,
        6,
        -w - 9,
        -7,
      ],
      null,
    );
    const x = receipt ? 0 : -49;
    type(score, x + 3, 6, 80, 258, failed ? pink : '#fb503b', 13);
    type(score, x, 0, 80, 258, failed ? '#ffb69b' : receipt ? mint : yellow, 4);
    if (!receipt) {
      const m = digits / 2 + 10;
      f.poly(pink, [m - 48, -22, m + 51, -32, m + 42, 30, m - 54, 25], ink, 6);
      type('×' + trickMult(s.links), m, 0, 59, 93, '#fff', 8);
    }
    const trail = receipt
      ? (failed ? 'BAIL!' : 'BANKED!') + '  ·  ' + receipt.links + ' LINK' + (receipt.links === 1 ? '' : 'S')
      : (s.links > 3 ? s.links + ' LINK  /  ' : '') + s.comboMoves.join(' + ').toUpperCase();
    type(trail, 0, 48, 28, 440, accent, 9);
    if (!receipt) {
      const time = cap(1 - (s.n - s.linkedAt) / linkTime);
      f.line(ink, 11, -112, 70, 112, 70);
      if (time) f.line(time < 0.25 ? pink : yellow, 5, -112, 70, -112 + 224 * time, 70);
      if (s.links >= 3) f.star(w + 38, -37, 17, yellow, 5, 0.2, ink);
    }
    fg.restore();
  }
  function hud(s, fx) {
    const cue = cueFor(s);
    box(21, 22, 144, 59, '#15112bdd', 26, '#fad477', 3);
    goldCoin(52, 50, 0.53, 0);
    label(111, 52, s.loot + '/24', cream, 30);
    box(764, 21, 174, 60, '#16122ee8', 25, s.links ? mint : '#d6caff', 3);
    label(850, 52, s.raw.toLocaleString('en-US') + ' pts', cream, s.raw > 9999 ? 27 : 31);
    balance(s, cue);
    combo(s);
    if (cue) {
      const act = cue.action,
        turn = act !== JUMP && act !== DUCK;
      const col = turn && s.danger ? '#ff8d89' : cue.good ? mint : cue.now ? sun : shine;
      const word = act === JUMP ? 'Jump' : act === DUCK ? 'Duck' : act === LEFT ? 'Left' : 'Right';
      const caption =
        turn && s.danger
          ? 'Release!'
          : cue.good
            ? act === JUMP
              ? 'Clear!'
              : turn
                ? 'Balance'
                : 'Hold duck'
            : cue.gate.tight && !cue.now
              ? 'Hairpin!'
              : word + (cue.now ? ' now!' : ' soon');
      const scale = 1 + (!calm && cue.now && !cue.good ? 0.034 * sin(s.n * 0.36) : 0);
      at(480, 61, scale, 0, () => {
        box(-132, -37, 264, 74, '#20163ef2', 22, col, 4);
        chevron(-95, -3, act, 0.68, col);
        label(16, -5, caption, col, caption.length > 8 ? 31 : 36);
        line('#635882', 7, -109, 23, 109, 23);
        line(col, 7, -109, 23, -109 + 218 * cue.progress, 23);
        if (turn && cue.good && !s.danger) star(99, -5, 11, sun, 4, 0, null);
      });
    } else if (s.n < 43) label(480, 63, 'Crystal Hollow', cream, 38);
    else if (s.next === s.events.length) label(480, 68, 'Daylight!', cream, 42);
    if (s.n - s.hurtAt < 40) {
      f.label(480, 167, s.hitText, '#ffad92', 39);
      if (s.n - s.hurtAt < 16) {
        fg.strokeStyle = '#ff4045';
        fg.lineWidth = 21;
        fg.strokeRect(0, 0, 960, 540);
      }
    }
    const recent = fx.filter((e) => e.name && s.n - e.n < 37 && (!s.links || e.sound !== 'grind'));
    recent.slice(-2).forEach((e, j) => {
      const h = s.n - e.n;
      fg.globalAlpha = cap((37 - h) / 11);
      f.label(
        168,
        322 + 42 * j - (calm ? 0 : h * 0.86),
        e.name + ' +' + e.pts,
        e.sound === 'grind' ? mint : cream,
        29,
      );
      fg.globalAlpha = 1;
    });
    if (!calm)
      for (const e of fx)
        if (e.sound === 'pickupRail') {
          const t = (s.n - e.n) / 24;
          if (t >= 1) continue;
          const x = 480 - 428 * t,
            y = 280 - t * 230 - 107 * sin(PI * t);
          goldCoin(x, y, 1 - 0.5 * t, t * 6);
          for (let j = 0; j < 3; j++)
            star(x + sin(j * 2 + t * 5) * 39, y + cos(j * 2 + t * 5) * 32, 6, shine, 4, 0, null);
        }
  }
  const fx = [];
  function draw(s, poster = false) {
    fg.clearRect(0, 0, 960, 540);
    const cam = camera(s, calm),
      theme = chambers[cartStage(s.n)];
    const bank = calm ? 0 : cam.bank * 0.088;
    c.save();
    c.translate(480, 270);
    c.rotate(-bank);
    c.translate(-480, -270);
    tunnel(s, cam, theme);
    obstacles(s, cam);
    c.restore();
    vehicle(s, cam, poster);
    if (!poster) hud(s, fx);
    else {
      goldCoin(687, 229, 1.44, 0.2);
      goldCoin(783, 155, 1.1, 0.4);
      goldCoin(854, 85, 0.79, 0.67);
    }
  }
  return {
    draw,
    event(n, ev) {
      while (fx.length && fx[0].n < n - 40) fx.shift();
      if (ev?.name || ev?.sound === 'pickupRail') fx.push({ ...ev, n });
    },
    poster() {
      const s = { rng: 86, n: 83, t: 1.66, next: 0, hurtAt: -100 };
      boardCart(s);
      s.dist = railDist(s.n);
      s.lean = -1;
      s.grinding = 16;
      s.events[0].dir = -1;
      draw(s, true);
    },
  };
}
