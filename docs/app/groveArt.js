import { capacity, perches, rim, pilePosition, dropOff } from './coconut.js';
const warm = '#462038',
  leafInk = '#105842',
  gold = '#ffdb53',
  red = '#ff3e57',
  cream = '#fffee9',
  sin = Math.sin,
  pi = Math.PI;
const ease = (t) => Math.min(1, Math.max(0, t));
const paths = new Map();
// Only constant artwork enters this cache. World positions are applied with canvas transforms.
function vector(c, d, fill, stroke = warm, width = 4) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  const p = paths.get(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke(p);
  }
}
export function grove(c, b, calm = false) {
  const { oval, at, star, label, line, box, poly } = b;
  const p = (...args) => vector(c, ...args);
  const dot = (x, y, w, h, f) => oval(x, y, w, h, f, null);
  const lineArt = (d, color = warm, w = 3) => p(d, null, color, w);
  function leaf(sun = true) {
    p(
      'M0 0 Q22 -51 82 -34 L61 -26 L72 -26 Q56 -6 33 -6 L40 -14 Q21 2 0 0Z',
      sun ? '#9fdf3e' : '#39ae64',
      leafInk,
      2.8,
    );
    p(
      'M2 -1Q38 -25 79 -34 L60 -25 L69 -25 Q55 -9 36 -8L46 -18Q22 -1 2 -1',
      sun ? '#4cb750' : '#128358',
      null,
    );
    lineArt('M4 -2Q24 -20 58 -28', '#dbff91', 2.2);
  }
  function flower(x, y, sc, color = '#ff6980') {
    at(x, y, sc, 0, () => {
      for (let i = 0; i < 5; i++) at(0, 0, 1, i * pi * 0.4, () => oval(0, -9, 7, 10, color, warm, 1.9));
      oval(0, 0, 6, 6, gold, warm, 2);
    });
  }
  function nut() {
    oval(0, 1, 25, 25, '#874131', warm, 4.4);
    dot(-3, -4, 21, 19, '#c26935');
    dot(-5, -9, 17, 13, '#df8b4a');
    lineArt('M-19 -8 Q-15 -19 -1 -20', '#ffd08c', 3.6);
    for (const [x, y] of [
      [-9, -6],
      [4, -10],
      [0, 3],
    ]) {
      dot(x, y + 2, 4.7, 4.8, '#f4a658');
      dot(x, y, 4.5, 4.4, '#572630');
    }
    lineArt('M17 -2 Q17 11 7 16 M-14 8L-9 13', '#a15333', 2.5);
    p('M0 -23 Q-4 -39 -21 -36 Q-19 -23 0 -23 Q10 -35 22 -30 Q18 -17 0 -23', '#83df4c', leafInk, 3);
  }
  function item(kind) {
    if (kind === 'nut') return nut();
    if (kind === 'anvil') {
      p(
        'M-38 -22L-10 -22L-10 -27L38 -27L38 -8 Q9 -1 27 13 L32 13 L32 25 L-19 25 L-19 13 L-12 13Q0 -2 -15 -5Q-32 -8 -38 -22Z',
        '#4c496b',
      );
      p('M-36 -20H-7V-25H35V-15H-30Z M-16 15H30V20H-16Z', '#989cc5', null);
      lineArt('M-4 -21L31 -21 M-26 -17L-16 -17', '#e9fbff', 3);
      star(15, 0, 9, '#ff824b', 4, 0, null);
    } else {
      p('M-31 8Q-5 17 14 -12L17 -23L25 -24L27 -17L24 -11Q28 20 -7 24Q-27 22 -34 12Z', '#ffbf10');
      p('M-26 11Q4 13 18 -12Q9 21 -26 11', '#fff77d', null);
      lineArt('M-21 16Q7 22 18 -5', '#ffec57', 4);
      lineArt('M18 -22L25 -22 M-32 12L-29 15', warm, 6);
    }
  }
  function monkey(i, x, y, tm, o, n, sc = 1) {
    const a = o ? n - o.launch : 99,
      laugh = o?.bad && a >= 0 && a < 38;
    const wind = o && a < 0 ? ease(1 + a / (o.launch - o.start)) : 0;
    const aim = o?.aim ?? (i === 2 ? -1 : 1);
    const fling = a >= 0 && a < 17 ? sin((pi * a) / 17) : 0,
      wiggle = calm ? 0 : laugh ? sin(a * 0.62) * 5 : sin(tm * 3 + i) * 1.8;
    at(x, y + wiggle, sc, calm ? 0 : aim * (fling * 0.22 - wind * 0.16), () => {
      const fur = ['#a8533a', '#874131', '#ad6133'][i],
        band = ['#ff4755', '#34cfd9', '#b47afe'][i];
      at(-26, 13, 1, calm ? 0 : sin(tm * 2 + i) * 0.35, () => {
        lineArt('M9 17Q-46 36 -41 -4C-37 -38 -8 -10 -24 -4', warm, 14);
        lineArt('M9 17Q-46 36 -41 -4C-37 -38 -8 -10 -24 -4', fur, 8);
      });
      oval(0, 20, 25, 24, fur);
      oval(1, 25, 15, 13, '#ffbe70', warm, 2);
      for (const side of [-1, 1]) {
        oval(side * 18, 40, 10, 8, '#ffc889', warm, 3);
        const hand = side === aim;
        const ax = side * (hand ? 36 + fling * 17 + wind * 12 : 30),
          ay = hand ? 19 - 45 * wind + fling * 10 : 22 - (laugh ? 18 : 0);
        line(warm, 14, side * 13, 17, ax, ay);
        line(fur, 8, side * 13, 17, ax, ay);
        if (hand && wind) at(ax, ay - 12, 0.78, -0.3 * side, () => item(o.kind));
        oval(ax, ay, 9, 8, '#ffcb87', warm, 3);
        oval(side * 37, -5, 15, 16, fur, warm, 4);
        dot(side * 38, -4, 9, 10, '#ffa47c');
      }
      p('M-19 20 L19 16L28 34L10 30L0 37Z', band, warm, 3);
      p('M-37 -6Q-36 -35 -11 -38L-14 -48L2 -42L17 -49L16 -37Q40 -32 38 1Q38 25 0 27 Q-40 27 -37 -6Z', fur);
      p(
        'M0 -18C-20 -37 -39 -13 -26 0C-42 26 24 35 30 10Q32 5 26 -2C36 -24 14 -34 0 -18Z',
        '#ffcb89',
        warm,
        2.5,
      );
      for (const side of [-1, 1]) {
        dot(side * 21, 6, 6, 3, '#ff9481');
        if (laugh || sin(tm * 2.6 + i * 11) > 0.993)
          at(side * 14, -4, 1, 0, () => lineArt('M-6 3Q0 -7 6 3', warm, 4));
        else {
          dot(side * 13 + aim * 2, -4, 5.4, 7, warm);
          dot(side * 13 + aim * 2 - 1, -7, 2, 2, cream);
        }
      }
      dot(0, 1, 3.3, 2.4, warm);
      if (laugh || fling > 0.35) {
        p('M-14 6 Q0 9 14 6 Q9 29 -9 18Z', warm, warm, 2);
        dot(0, 15, 7, 4, '#ff6574');
        lineArt('M-8 9L7 9', cream, 3);
      } else lineArt('M-10 8Q0 18 13 6', warm, 3);
      if (laugh) for (let j of [-1, 1]) at(j * 57, -22, 0.86, 0.26 * j, () => label(0, 0, 'HA', gold, 20));
      if (wind > 0.15 && o.bad) label(-aim * 57, -24, '!', '#ff755c', 31);
    });
  }
  function trees(tm, s) {
    // Each branch has a separate layer so that the monkeys' gestures stay clear.
    for (let i = 0; i < 3; i++) {
      const x = perches[i],
        y = i === 1 ? 59 : 67;
      at(x, y + 40, 1, 0, () => {
        if (i === 1) {
          for (const dx of [-76, 76]) {
            line(leafInk, 9, dx - 9, -117, dx, 4);
            line('#91cc4a', 4, dx - 9, -117, dx, 4);
          }
        }
        const branch = i === 1 ? 'M-98 -3Q0 17 98 -2' : 'M-309 29 Q-112 -8 84 0';
        if (i === 2) c.scale(-1, 1);
        lineArt(branch, '#4d2a32', 18);
        lineArt(branch, '#9d5736', 12);
        lineArt(branch, '#fba958', 4);
        for (const side of [-1, 1]) {
          at(side * 68, 3, 0.59, calm ? 0.4 : 0.5 + sin(tm * 2 + i) * 0.07, () => {
            leaf(false);
            c.rotate(0.65);
            leaf();
          });
        }
        if (i === 1) flower(-72, 3, 0.8);
      });
      monkey(i, x, y - 4, tm, s.wind[i], s.n);
    }
    for (let i = 0; i < 12; i++)
      at(30 + i * 88, -10, 0.85, 0.69 + (i % 4) * 0.31 + (calm ? 0 : sin(tm * 2 + i) * 0.065), () =>
        leaf(i % 2 === 0),
      );
  }
  function bear(tm, active, win) {
    const cheer = sin(ease(win / 34) * pi),
      bob = calm ? 0 : sin(tm * 3) * 2 - cheer * 14;
    at(72, 412, 1, 0, () => {
      dot(3, 79, 83, 16, '#95402a52');
      at(0, bob, 1, 0, () => {
        oval(0, 18, 40, 40, '#32c6c7');
        oval(-36, -48, 17, 17, '#ae6140');
        oval(34, -48, 17, 17, '#ae6140');
        oval(0, -20, 52, 44, '#d38b56');
        dot(-2, -26, 47, 36, '#e9a562');
        oval(0, -6, 20, 16, '#ffe2af', warm, 2);
        dot(1, -11, 7, 5, warm);
        lineArt('M1 -10L1 -3Q-5 4 -9 -3 M1 -3Q6 4 10 -3', warm, 2);
        for (const side of [-1, 1]) {
          if (cheer > 0.1) at(side * 24, -21, 1, 0, () => lineArt('M-6 2Q0 -7 6 2', warm, 4));
          else {
            dot(side * 23 + 3, -23, 5, 7, warm);
            dot(side * 23 + 4, -26, 1.6, 1.6, cream);
          }
          dot(side * 32, -11, 8, 4, '#fa8781');
          oval(side * 39, 18 - cheer * 33, 13, 13, '#edaa62');
        }
        at(0, -55, 1, -0.11, () => {
          oval(0, -10, 35, 22, '#ffda80');
          box(-36, -11, 72, 13, '#ee4d5a', 3, warm, 2);
          oval(0, 1, 60, 8, '#ffe599', warm, 3);
          flower(31, -8, 0.85);
        });
      });
      box(-65, 23, 132, 54, '#994925', 9, warm, 4);
      for (let i = -47; i < 60; i += 31) box(i - 14, 27, 29, 45, '#d27737', 3, warm, 2);
      box(-69, 17, 139, 14, '#ffbf64', 6, warm, 3);
      label(0, 53, 'DROP OFF', active ? gold : cream, 22);
      if (active) {
        const pulse = calm ? 0 : sin(tm * 6) * 5;
        at(1, -113 + pulse, 1, 0, () => {
          poly(gold, [-23, -14, 23, -14, 0, 9], warm, 4);
          label(0, -29, 'Here!', cream, 25);
        });
      }
    });
  }
  function hamper(x, y, angle, load, tick, pop, scale = 1) {
    at(x, y, scale, angle, () => {
      oval(0, 1, 65, 15, '#87412b');
      for (let i = 0; i < load; i++) {
        const [dx, dy] = pilePosition(i, load);
        const bounce = i === load - 1 ? sin(pi * ease(pop / 11)) * 9 : 0;
        at(dx, dy - 7 - bounce, 0.71, (i % 2 ? 1 : -1) * 0.24, nut);
      }
      p('M-62 0L-48 41Q0 51 48 41L62 0Z', '#ce7639');
      for (let i = -2; i <= 2; i++) line('#ffbd59', 8, i * 21, 6, i * 17, 40);
      lineArt('M-52 24Q-1 31 52 24', '#8f422c', 4);
      lineArt('M-52 20Q-1 26 52 20', '#ffce6f', 5);
      box(-68, -6, 136, 17, '#ffbc52', 7, warm, 4);
      lineArt('M-58 -1H58', '#fff098', 3);
      oval(0, 24, 21, 18, load === capacity ? gold : '#944432', warm, 3);
      label(0, 24, String(load), cream, 24);
    });
  }
  function miss(event, age) {
    if (age > 21 || calm) return;
    const f = Math.min(1, age / 10),
      fall = Math.min(1, (age - 10) / 11);
    const xx = event.x + event.spin * age,
      yy = rim + 96 * f + 32 * f * f;
    if (age < 11) {
      const turn = event.spin * (event.spinAtImpact + age) * 0.06;
      at(xx, yy, 1 - f * 0.14, event.kind === 'anvil' ? sin(turn) * 0.22 : turn, () => item(event.kind));
    }
    if (age >= 10) {
      for (let j = 0; j < 6; j++) {
        const offset = (j - 2.5) * 13 * fall;
        dot(
          xx + offset,
          487 - 17 * sin(pi * fall) * ((j % 2) + 1),
          13 * (1 - fall),
          10 * (1 - fall),
          '#fff2becc',
        );
      }
    }
  }
  function paintThrow(o, s) {
    if (s.n > o.land || s.n < o.start) return;
    const time = s.n - o.launch;
    const f = ease((s.n - o.start) / (o.land - o.start));
    const colour = o.bad ? red : '#fff355';
    const xx = o.target;
    at(xx, 497, 1, 0, () => {
      dot(0, 0, 55, 11, '#60232f44');
      oval(0, 0, 24 + 32 * f, 8 + 4 * f, null, warm, 6);
      oval(0, 0, 24 + 32 * f, 8 + 4 * f, null, colour, 4);
      if (o.bad) label(0, -27, '!', red, 34);
      else star(0, 0, 10, cream, 4, s.n * 0.05, null);
    });
    if (time < 0) return;
    const turn = (calm ? 0 : time * 0.06) * o.aim;
    at(o.x, o.y, 1, 0, () => {
      if (o.bad) {
        oval(0, 0, 38, 38, '#ff656431', '#fff7d4', 6);
        oval(0, 0, 38, 38, null, red, 4);
      } else dot(0, 0, 30, 30, '#ffffa570');
      at(0, 0, 1, o.kind === 'anvil' ? sin(turn) * 0.22 : turn, () => item(o.kind));
      if (!o.bad) star(26, -17, 9 + 3 * sin(time * 0.32), cream, 4, 0, null);
    });
  }
  function draw(s) {
    const { n, t, x, cargo } = s,
      win = n - s.lastDrop,
      age = n - s.lastCatch;
    if (!calm) {
      for (let j = 0; j < 10; j++)
        dot((j * 157 + t * 19) % 965, 134 + ((j * 39) % 195) + sin(t + j) * 14, 2.4, 2.4, '#ffffcebe');
      if (Math.abs(s.vx) > 70) {
        for (let i = 0; i < 5; i++) {
          const f = (t * 3 + i * 0.2) % 1;
          dot(x - (36 + 52 * f) * s.turn, 488 - 27 * f, 12 - 10 * f, 7 - 6 * f, '#fff6cd9c');
        }
      }
    }
    trees(t, s);
    dot(x, 487, 61, 11, '#99473953');
    if (cargo) {
      line('#fff6a774', 4, dropOff, 503, dropOff, 415);
      for (let j = 0; j < 3; j++) {
        const pos = 210 + j * 37;
        if (pos < x - 72)
          at(pos + (calm ? 0 : sin(6 * t) * 5), 465, 1, 0, () => {
            line(warm, 13, 8, -12, -5, 0, 8, 12);
            line(gold, 7, 8, -12, -5, 0, 8, 12);
          });
      }
    }
    bear(t, cargo > 0, win);
    // Paint danger last so the red warning remains visible when two throws overlap.
    for (const o of s.objects) if (!o.bad) paintThrow(o, s);
    for (const o of s.objects) if (o.bad) paintThrow(o, s);
    if (win < 40) {
      for (let i = 0; i < s.delivered; i++) {
        const f = ease((win - i * 2) / 21);
        if (f > 0 && f < 1) at(181 - 109 * f, 339 + 87 * f - 160 * sin(pi * f), 0.71, 4 * f, nut);
      }
      label(88, 255 - ease(win / 40) * 42, '+' + s.delivered + ' scored!', gold, 29);
      if (s.delivered === capacity) label(100, 185, 'Full basket!', cream, 26);
    }
    const bounce = calm
      ? 0
      : (Math.abs(s.vx) > 40 ? sin(n * 0.68) * 3 : sin(t * 3) * 1.6) + sin(pi * ease(age / 11)) * 6;
    hamper(x, rim + bounce, calm ? 0 : s.angle * 0.009, cargo, n, age);
    if ((cargo === capacity || (n > s.limit - 176 && cargo)) && x > 238)
      label(Math.min(841, x), 231, 'Deliver left!', gold, 30);
    if (n > 22 && !calm) {
      for (let j = 0; j < 2; j++)
        at(j ? 975 : -15, 559, j ? 1.05 : 0.74, -0.44 + sin(2 * t + j) * 0.03, () => {
          if (j) c.scale(-1, 1);
          leaf(false);
          c.rotate(-0.47);
          leaf();
        });
    }
  }
  function poster() {
    monkey(0, 731, 165, 2, null, 0, 2.18);
    at(668, 376, 1.78, 0.42, nut);
    at(866, 296, 1.52, -0.42, () => item('banana'));
    hamper(311, 153, 0.03, 5, 0, 99, 2.24);
    star(543, 177, 30, cream, 4, 0.04, null);
    star(571, 142, 15, gold, 4, 0, null);
  }
  return { draw, poster, nut, item, miss };
}
