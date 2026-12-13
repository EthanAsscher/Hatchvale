import { reefZone, reefZones, dashTicks } from './reef.js';
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const ink = '#19244b',
  white = '#fffdeb',
  aqua = '#8dfff6',
  gold = '#ffec70',
  pink = '#ff97d0';
const palettes = [
  ['#60f9eb', '#21b7d4', '#1473bd', '#184689', '#ff9f79', '#fe5676', '#66368e', '#0c898d', '#51f1a2'],
  ['#77ecd4', '#179baf', '#125e86', '#153968', '#ffe565', '#ff874e', '#843378', '#1f9786', '#aff872'],
  ['#7864cb', '#3b4a9e', '#202370', '#101643', '#ff85ff', '#c440e8', '#5094fa', '#2572bc', '#65ffec'],
];
const loop = (x, n) => ((x % n) + n) % n;
function blend(a, b, t) {
  if (t === 0) return a;
  const mix = (i) =>
    Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t);
  return 'rgb(' + [1, 3, 5].map(mix).join(',') + ')';
}
function shape(c, d, col, stroke = ink, width = 4) {
  const path = new Path2D(d);
  if (col) {
    c.fillStyle = col;
    c.fill(path);
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke(path);
  }
}
function gradient(c, y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function reefArt(c, b, fg, f, pilot, calm) {
  const { at, star, oval, line, poly } = b,
    effects = [];
  const path = (...args) => shape(c, ...args);
  const bubble = (brush, x, y, r, light = '#dcffff87') => {
    brush.oval(x, y, r, r, '#99fff620', light, 1.7);
    brush.oval(x - r * 0.32, y - r * 0.41, r * 0.26, r * 0.17, '#f5ffff', null);
  };
  function seaweed(t, h, shade, light) {
    for (let i = -1; i <= 1; i++) {
      const sway = sin(t * 1.7 + i) * h * 0.16,
        tip = i * h * 0.33 + sway,
        y = -h * (1 - 0.29 * Math.abs(i));
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(-24 + i * 21, -h * 0.4, tip - 23, y * 0.63, tip, y);
      c.bezierCurveTo(tip + 9, y * 0.5, 22 + i * 13, -h * 0.44, 0, 0);
      c.fillStyle = shade;
      c.fill();
      line(light, 2, 0, -2, i * 14, -h * 0.36, tip, y * 0.84);
    }
  }
  function fan(shade, shine) {
    const stem =
      'M0 7Q-9 -25 -3 -59L-9 -85M-3 -51L16 -65L16 -91M16 -69L32 -77L35 -93M-6 -27L-32 -46L-35 -70M-33 -49L-48 -49L-53 -66M-7 -13L25 -32L30 -55M22 -31L43 -36L47 -51M-6 -72L-24 -83L-26 -100';
    path(stem, null, '#19407899', 15);
    path(stem, null, shade, 11);
    path(
      'M-52 -65L-50 -55M-35 -69L-34 -59M-26 -99L-25 -91M-9 -85L-7 -78M16 -90L16 -82M34 -93L32 -83M30 -54L29 -48M46 -50L44 -45',
      null,
      shine,
      8,
    );
  }
  function tubes(shade, shine) {
    for (const i of [-1, 1, 0])
      at(i * 18, 0, i === 0 ? 1 : 0.69, -i * -0.21, () => {
        path('M-15 1L-12 -59H12L16 2Z', shade, '#2d3162', 3);
        line(shine, 5, -7, -56, -9, -24);
        oval(0, -59, 14, 7, shine, '#302758', 2);
        oval(0, -59, 9, 4, '#4e2e69', null);
      });
  }
  function marine(s, p, depth) {
    const t = s.t,
      scroll = s.distance;
    c.fillStyle = gradient(c, 0, 530, ...p.slice(0, 4));
    c.fillRect(0, 0, 960, 540);
    // Long soft shafts under a rippling water surface.
    for (let i = 0; i < 10; i++) {
      const x = loop(167 * i - scroll * 0.06, 1590) - 210,
        w = 13 + ((i * 49) % 84);
      const offset = sin(i * 33 + t * 0.57) * 66;
      poly(
        gradient(c, 0, 440, '#cdffff42', '#7fffff00'),
        [x, 0, x + w, 0, x + w - 115 + offset, 468, x - 230 + offset, 468],
        null,
      );
    }
    for (let i = 0; i < 27; i++) {
      const x = loop(71 * i - scroll * 0.15, 1060) - 65,
        y = 20 + 13 * sin(i + t);
      oval(x, y * 0.65, 48 + (i % 4) * 12, 4 + 4 * (1 + sin(i + t)), i % 2 ? '#d2ffff66' : '#cefffe27', null);
    }
    for (let i = 0; i < 17; i++) {
      const x = loop(387 * i - scroll * 0.13, 1592) - 210,
        y = 245 + 130 * cos(i * 4.1);
      const h = 38 + (i % 5) * 15;
      c.globalAlpha = 0.23;
      poly(
        p[3],
        [x - h, 510, x - h * 0.6, y + 73, x - h * 0.34, y + 9, x + 13, y, x + h * 0.69, y + 32, x + h, 524],
        null,
      );
      poly(
        p[2],
        [x - h * 0.6, y + 73, x - h * 0.34, y + 9, x + 13, y, x - 5, y + 87, x, 510, x - h, 510],
        null,
      );
      c.globalAlpha = 1;
    }
    // Archways of the submerged city drift past in the far distance.
    const ruinX = loop(912 - scroll * 0.15, 1370) - 170;
    at(ruinX, 448, 1.25, -0.065, () => {
      c.globalAlpha = 0.32;
      path(
        'M-101 0L-108 -212L-81 -206L-76 -224L-56 -226Q0 -276 62 -228L72 -208L107 -210L99 0H58L57 -140C57 -228 -57 -228 -57 -140V0Z',
        p[3],
        null,
      );
      for (const i of [-1, 1]) {
        b.box(83 * i - 34, -161, 68, 17, p[3], 5, null);
        line(p[2], 5, 84 * i, -136, 84 * i, -31);
        line(p[7], 10, 83 * i, -209, 83 * i, -172);
      }
    });
    // Silhouettes remain faint and much smaller than live threats.
    for (let i = 0; i < 2; i++)
      at(
        loop(586 + i * 627 - scroll * 0.23 - t * 30, 1280) - 130,
        117 + i * 193 + sin(t * 1.3 + i) * 18,
        0.92,
        0,
        () => {
          c.globalAlpha = 0.27;
          for (let j = 0; j < 7; j++) {
            const x = j * 21,
              y = sin(t * 2 + j * 3) * 19 + j * 3;
            oval(x, y, 10, 5, p[3], null);
            poly(p[3], [x + 7, y, x + 17, y - 6, x + 17, y + 5], null);
          }
        },
      );
    // Three scales of parallax put the player between the two reef walls.
    for (let i = 0; i < 16; i++) {
      const x = loop(i * 111 - scroll * 0.34, 1776) - 140,
        h = 44 + 53 * (1 + cos(i * 6.68));
      at(x, 483 + 23 * cos(i * 16), 0.75 + sin(i * 9) * 0.26, 0, () => {
        c.globalAlpha = 0.48;
        if (i % 3 === 0) fan(p[6], p[7]);
        else seaweed(t + i, h + depth * 45, p[7], p[1]);
      });
    }
    for (let i = 0; i < 12; i++) {
      const x = loop(i * 150 - scroll * 0.48, 1800) - 160,
        y = 472 + 27 * sin(i * 77);
      oval(x, y + 53, 114, 77, p[3], null);
      oval(x - 8, y + 15, 88, 23, p[7], null);
    }
    c.fillStyle = gradient(c, 482, 540, p[1], p[3]);
    c.fillRect(0, 486, 960, 54);
    for (let i = 0; i < 56; i++) {
      const x = loop(i * 41 - scroll * 0.63, 1060) - 43,
        y = 492 + ((i * 47) % 46);
      oval(x, y, 3 + (i % 8) * 2, 2, '#aaffff55', null);
    }
    for (let i = 0; i < 13; i++) {
      const x = loop(129 * i - scroll * 0.59, 1677) - 138;
      at(x, 512 + 13 * sin(i), 0.64 + 0.17 * sin(i * 51), sin(i) * 0.18, () => {
        if (i % 3 === 0) fan(p[5], p[4]);
        else if (i % 3 === 1) tubes(p[6], pink);
        else seaweed(t + i, 98, p[7], p[8]);
        oval(0, 0, 56, 15, p[2], null);
      });
    }
    if (!calm)
      for (let i = 0; i < 60; i++) {
        const y = 540 - loop(i * 61 + t * (19 + (i % 13) * 2.6), 540);
        const x = loop(i * 191 - scroll * 0.41 + 12 * sin(i + y * 0.029), 1020) - 30;
        if (i % 8 === 1) bubble(b, x, y, 4 + (i % 7), '#abffff68');
        else oval(x, y, 1 + (i % 3), 1 + (i % 3), '#d7ffff80', null);
      }
    if (depth > 0.25)
      for (let i = 0; i < 14; i++) {
        const x = loop(135 * i - scroll * 0.16, 1400) - 176;
        at(x, 534, 0.64 + 0.16 * sin(i), sin(i) * 0.21, () => {
          c.globalAlpha = Math.min(1, (depth - 0.25) * 1.45) * 0.57;
          seaweed(i + t, 195 + 130 * sin(i * 82), p[7], p[8]);
        });
      }
  }
  function foreground(s, p, depth) {
    for (let i = 0; i < 10; i++) {
      const x = loop(i * 144 - s.distance * 0.86, 1440) - 164;
      f.at(x, 555, 0.66 + 0.25 * sin(i * 91), sin(s.t + i) * 0.06, () => {
        if (i % 3 === 2) {
          const col = depth > 1.5 ? aqua : p[4];
          for (let j = -3; j < 4; j++) {
            const x = j * 16,
              y = -47 - (3 - Math.abs(j)) * 10 - 5 * sin(s.t + j);
            f.line('#122456', 13, x * 0.45, 0, x, y);
            f.oval(x, y, 8, 11, col, ink, 3);
          }
        }
        if (i % 3 === 1) {
          for (let j = -2; j < 3; j++)
            f.at(0, 0, 1, j * 0.45 + 0.09 * sin(s.t * 2 + i + j), () => {
              shape(fg, 'M0 0Q-27 -29 -8 -88Q16 -55 0 0', j % 2 ? p[7] : p[8], ink, 3);
            });
        }
        f.oval(0, 0, 93, 37, ink, null);
        if (i % 3 === 0) f.star(0, -34, 24, p[5], 5, 0.31, ink);
      });
    }
  }

  function eyes(y, size = 1, angry = false) {
    for (const d of [-1, 1]) {
      const x = d * 15 * size;
      oval(x, y, 7 * size, 10 * size, ink, null);
      oval(x - 2 * size, y - 4 * size, 2.8 * size, 3 * size, white, null);
      if (angry) line(ink, 4, x - 6 * d, y - 8, x + 11 * d, y - 17);
      else oval(d * 28 * size, y + 9 * size, 6 * size, 3.5 * size, '#ff92a9', null);
    }
  }
  function shark(o, t) {
    const wave = sin(t * 10),
      chomp = 5 + Math.max(0, 1 - Math.abs(o.x - 248) / 153) * 11;
    at(45, 1, 1, wave * 0.3, () => path('M-7 -7Q15 -14 36 -40L34 -4L42 29L-5 15Z', '#2c84c2'));
    path('M-13 -24Q-4 -52 14 -59L23 -20Z', '#3985de');
    path(
      'M-84 9Q-78 -32 -26 -36Q25 -40 57 -7L55 13Q18 43 -34 39Q-81 36 -84 9Z',
      gradient(c, -39, 38, '#7ce2ff', '#3187d8', '#304b95'),
    );
    path('M-81 12Q-66 -1 -42 5Q5 21 46 15Q-4 46 -48 34Q-76 28 -81 12Z', '#d3f6ff', null);
    path('M-68 7Q-41 13 -19 7Q-43 ' + (13 + chomp * 2) + ' -68 7Z', '#6c2045', ink, 3);
    for (let j = 0; j < 4; j++)
      poly(white, [-62 + 9 * j, 10, -58 + 9 * j, 10 + chomp * 0.53, -54 + 9 * j, 10], null);
    oval(-42, -10, 10, 11, white, ink, 3);
    oval(-45, -10, 5, 7, ink, null);
    oval(-47, -13, 2, 2, white, null);
    line(ink, 5, -55, -16, -28, -25);
    oval(-70, -4, 3, 2, ink, null);
    for (let j = 0; j < 3; j++) line('#264c8d', 3, 4 + j * 7, -9, j * 7, 1);
    path('M-7 14Q19 16 32 41Q8 41 -8 24', '#3d93d4', ink, 3);
    path('M-12 -28L-5 -15L5 -29M9 -25L17 -14L23 -20', '#2984bb', null);
  }
  function squid(o, t) {
    const u = t * 6 + o.phase;
    for (let j = -3; j <= 3; j++) {
      const x = j * 11,
        y = 41 + 8 * cos(u + j),
        tip = j * 16 + sin(u + j) * 9;
      const curve =
        'M' + x + ' 0Q' + x * 1.6 + ' ' + (y + 22) + ' ' + tip + ' ' + y + 'L' + (tip + 4) + ' ' + (y - 9);
      path(curve, null, ink, 15);
      path(curve, null, j % 2 ? '#da4066' : '#ff7971', 9);
      oval(tip, y, 2.5, 2.5, '#ffebaa', null);
    }
    oval(0, -8, 43, 42, gradient(c, -48, 34, '#ffb967', '#ff6054', '#b82676'));
    oval(-17, -34, 10, 5, '#fff6c2', null);
    oval(-4, -38, 3, 3, white, null);
    eyes(-10, 0.99, true);
    oval(-4, 10, 12, 10, '#ff9585', ink, 3);
    oval(-6, 10, 6, 5, ink, null);
    if (o.stage && o.x > 600)
      for (let j = 0; j < 3; j++) oval(-35 - 15 * j, 17 + sin(u + j) * 6, 6 - j, 5 - j, '#4f2476', ink, 2);
  }
  function jelly(o, t) {
    const u = t * 5 + o.phase,
      pulse = sin(u);
    for (let i = -2; i < 3; i++) {
      const x = i * 15;
      const d =
        'M' +
        x +
        ' -7 C' +
        (x + 21 * sin(u + i)) +
        ' 11 ' +
        (x - 22 * cos(u + i)) +
        ' 23 ' +
        (x + 12 * sin(u + i)) +
        ' ' +
        (44 + 9 * sin(i + u));
      path(d, null, '#481e79', 11);
      path(d, null, i % 2 ? '#fca9ff' : '#8dfbff', 6);
    }
    c.scale(1 + 0.075 * pulse, 1 - 0.073 * pulse);
    path(
      'M-47 -2C-52 -67 43 -76 47 -5Q41 15 28 3Q15 19 0 5Q-18 19 -29 4Q-40 13 -47 -2Z',
      gradient(c, -54, 15, '#ffe6ff', '#dc74ff', '#8858df'),
    );
    path('M-35 -25Q-29 -37 -14 -39', null, white, 5);
    eyes(-16, 0.85);
    line(ink, 3, -5, -10, 0, -7, 5, -10);
    if (pulse > 0.18)
      for (const d of [-1, 1]) line('#d9ff97', 3, d * 52, -24, d * 44, -13, d * 55, -14, d * 48, -3);
  }
  function puffer(o, t) {
    const q = 0.6 + 0.45 * o.puff;
    at(0, 0, q, 0.08 * sin(t * 3), () => {
      path('M33 -3L63 -21L57 -2L61 16L33 5Z', '#ff862e');
      for (let j = 0; j < 12; j++)
        at(0, 0, 1, (tau * j) / 12 + 0.2, () => poly('#ffec70', [-9, -34, 0, -52, 9, -34], ink, 3));
      oval(0, 0, 41, 41, gradient(c, -34, 44, '#fff28e', '#ffb431', '#f56035'));
      path('M-38 10Q-8 -5 38 9Q32 37 0 39Q-27 38 -38 10', '#fff7cd', null);
      eyes(-6, 1, true);
      oval(0, 10, 7, 7, '#ff6165', ink, 3);
      oval(0, 11, 3, 3, ink, null);
      oval(-16, -29, 6, 4, white, null);
      oval(5, -33, 3, 3, white, null);
      for (const d of [-1, 1]) oval(d * 26, 8, 6, 3, '#ff9888', null);
    });
  }
  function coralShell(t) {
    for (let i = -2; i <= 2; i++)
      at(0, 9, 1, i * 0.48, () => oval(0, -19, 11, 23, i % 2 ? '#fc70bd' : '#ffb2da', '#792962', 3));
    oval(0, 13, 27, 10, '#f868aa', ink, 3);
    oval(0, 9, 21, 6, '#953179', null);
    const y = -1 + 4 * sin(t * 4);
    oval(0, y, 16, 16, gradient(c, -16, 16, white, '#fffff1', '#7cdfff'), '#66448f', 3);
    star(-6, y - 7, 6, white, 4, 0, null);
  }
  function coin(t, x, brush = b) {
    const w = 20 + 4 * cos(t * 5 + x);
    brush.oval(1, 2, w, 24, '#f3901e', '#732c37', 4);
    brush.oval(0, -1, w - 1, 23, '#ffe552', '#ffaf24', 2);
    brush.oval(0, -1, w - 5, 18, '#ffb01e', '#fffb9c', 2);
    brush.star(0, -1, 13, '#fff793', 5, 0, '#da730f');
    brush.line(white, 3, -w + 2, -7, -w + 9, -16);
  }
  function thing(o, t, n, r = 1) {
    const { x, y, kind } = o;
    if (o.done || x > 1074 || x < -90 || (kind === 'ink' && o.at - n > 40)) return;
    if (!o.bad) {
      const glow = c.createRadialGradient(x, y, 5, x, y, 55);
      glow.addColorStop(0, kind === 'pearl' ? '#ff9bfec9' : '#fffdb0d7');
      glow.addColorStop(1, '#fffef000');
      oval(x, y, 56, 56, glow, null);
      star(x + 26, y - 24, 7 + 3 * sin(t * 6), white, 4, 0, null);
    } else if (kind !== 'ink' && x > 220 && x < 480 && Math.abs(y - currentY) < (o.ry || 55) + 20) {
      const left = x - (o.rx || 60) - 12;
      if (left > 254) {
        line('#ff748f66', 15, 249, y, left, y);
        for (let j = left - 9; j > 250; j -= 35) line('#ffdad1', 5, j + 7, y - 6, j, y, j + 7, y + 6);
      }
    }
    at(x, y, r, 0.035 * sin(t * 6 + x * 0.001), () => {
      switch (kind) {
        case 'shark':
          shark(o, t);
          break;
        case 'jelly':
          jelly(o, t);
          break;
        case 'octo':
          squid(o, t);
          break;
        case 'puffer':
          puffer(o, t);
          break;
        case 'ink':
          for (let i = 1; i < 6; i++)
            oval(i * 12, sin(i + t * 8) * 8, 16 - 2 * i, 16 - 2 * i, '#291846', null);
          oval(0, 0, 22, 20, '#2a1650', '#f690fc', 3);
          oval(-8, -6, 6, 4, '#c989ff', null);
          break;
        case 'pearl':
          coralShell(t);
          break;
        default:
          coin(t, o.at || 0);
      }
    });
  }
  let currentY;

  function draw(s, poster = false) {
    const { x, y, t, n } = s;
    currentY = poster ? 0 : y;
    const stage = reefZone(n),
      depth = Math.min(1, Math.max(0, (n - 530) / 300)) + Math.min(1, Math.max(0, (n - 1280) / 300));
    const i = Math.min(1, Math.floor(depth)),
      p = palettes[i].map((a, j) => blend(a, palettes[i + 1][j], depth - i));
    c.clearRect(0, 0, 960, 540);
    fg.clearRect(0, 0, 960, 540);
    marine(s, p, depth);
    const light = c.createRadialGradient(x, y, 0, x, y, poster ? 230 : 146);
    light.addColorStop(0, s.dash ? '#ffffffeb' : '#a2fff9aa');
    light.addColorStop(1, '#93ffff00');
    oval(x, y, 230, 230, light, null);
    for (let j = 0; j < s.wake.length; j += 2) {
      const [a, h, charged, kick, atDistance, vy] = s.wake[j],
        v = a - 45 - (s.distance - atDistance) - (charged ? j * 4 : 0),
        u = h + sin(n * 0.12 + j) * 6 - j * 0.65 - vy * 1.1;
      if (kick && !calm) {
        oval(v, u, 12 - j * 0.32, 5 - j * 0.13, '#cbfff991', null);
        bubble(b, v - 5, u + 9 + j * 0.64, Math.max(1, 6 - j * 0.14));
      }
      if (charged) oval(v, u, 22 - j * 0.4, 11 - j * 0.2, '#a9fafa77', null);
      if (j % 4 === 0) bubble(b, v, u, Math.max(2, 10 - j * 0.25));
    }
    for (const o of s.objects) thing(o, t, n, o.scale || 1);
    const thrash = s.stun && !calm ? sin(s.stun) * 13 : 0;
    const angle = s.angle + thrash + (calm ? 0 : sin(t * 5) * 3);
    const width = s.size * (s.dash ? 1.07 : 1);
    pilot.style.cssText =
      'width:' +
      width / 9.6 +
      '%;left:' +
      x / 9.6 +
      '%;top:' +
      (y + (calm ? 0 : sin(t * 5) * 3)) / 5.4 +
      '%;transform:translate(-50%,-50%) rotate(' +
      angle +
      'deg);opacity:' +
      (s.cooldown && !calm ? 0.74 + 0.23 * cos(n * 0.54) : 1) +
      ';--kick:' +
      (s.dash ? 0.17 : s.stroke < 0 ? 0.22 : Math.abs(s.vy) > 5 ? 0.34 : 0.53) +
      's';
    if (!calm && n - s.kicked < 10) {
      const beat = Math.sin(((n - s.kicked) * Math.PI) / 10);
      pilot.style.scale = 1 + beat * 0.05 + ' ' + (1 - beat * 0.05);
    } else pilot.style.scale = '';
    if (s.dash) {
      const r = 62 + sin((PI * s.dash) / dashTicks) * 15;
      f.oval(x, y, r, r, '#4dffdb28', '#50fbff', 6);
      f.oval(x, y, r - 5, r - 5, null, white, 3);
      for (let j = 0; j < 6; j++)
        f.star(x + cos(t * 4 + j * 1.047) * r, y + sin(t * 4 + j * 1.047) * r, 8, aqua, 4, 0, null);
    }
    if (!calm)
      for (let j = 0; j < 4; j++) {
        const u = loop(t * 1.2 + j * 0.25, 1);
        bubble(f, x + width * 0.36 - u * u * 105, y - u * 88 + 7 * sin(j + t * 2), 3 + u * 4);
      }
    foreground(s, p, depth);
    if (poster) return;
    for (const event of effects) {
      const age = n - event.n,
        q = age / 37,
        hit = event.sound === 'low';
      fg.globalAlpha = Math.min(1, (1 - q) * 3);
      if (event.label)
        f.label(
          event.x + 85,
          Math.max(92, event.y - 65 - q * 37),
          event.label,
          hit ? '#ffad9c' : event.sound === 'reefCoin' ? gold : aqua,
          32,
        );
      if (!calm && age < 22)
        for (let h = 0; h < 10; h++) {
          const a = h * tau * 0.1,
            d = 34 + age * 2.8;
          f.star(
            event.x + cos(a) * d,
            event.y + sin(a) * d,
            9 - age * 0.32,
            hit ? '#ff9275' : gold,
            4,
            age * 0.1,
            null,
          );
        }
    }
    fg.globalAlpha = 1;
    f.box(17, 15, 152, 54, '#10274bde', 24, white, 3);
    f.at(49, 41, 0.78, 0, () => coin(0, 0, f));
    f.label(112, 44, s.loot + '/24', gold, 30);
    f.box(791, 15, 149, 54, '#10274bde', 24, white, 3);
    f.at(822, 42, 0.72, 0, () => {
      for (let j = -2; j <= 2; j++)
        f.at(0, 11, 1, j * 0.41, () => f.oval(0, -18, 10, 20, pink, '#732455', 2));
      f.oval(0, 1, 12, 12, white, '#703681', 2);
    });
    f.label(887, 44, s.pearls + '/8', '#ffbee5', 30);
    if (n % 750 < 100 || s.chain >= 5) {
      const zone = n % 750 < 100;
      f.label(
        480,
        47,
        zone ? reefZones[stage] : '×' + (s.chain >= 10 ? 3 : 2) + ' streak',
        zone ? white : gold,
        zone ? 34 : 31,
      );
    }
  }
  return {
    draw,
    event(n, e) {
      while (effects.length && n - effects[0].n > 36) effects.shift();
      if (e?.label) effects.push({ ...e, n });
    },
    poster() {
      draw(
        {
          t: 3,
          n: 140,
          y: 277,
          x: 312,
          size: 266,
          angle: -13,
          vy: 0,
          distance: 42,
          wake: [],
          objects: [
            { x: 698, y: 301, kind: 'shark', scale: 1.72 },
            { x: 817, y: 131, kind: 'jelly', phase: 0, scale: 1.26 },
            { x: 510, y: 210, kind: 'coin', scale: 1.45 },
            { x: 605, y: 138, kind: 'coin', scale: 1.34 },
            { x: 83, y: 395, kind: 'octo', phase: 0, scale: 1.32 },
          ].map((o) => ({ ...o, bad: o.kind !== 'coin' })),
        },
        true,
      );
    },
  };
}
