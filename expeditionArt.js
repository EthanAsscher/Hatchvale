import {
  loop,
  ink,
  white,
  ice,
  gold,
  gradient,
  coin,
  coinBank,
  light,
  path,
  pulse,
  sparks,
} from './alpineArt.js';
import { buoy, routes } from './expeditions.js';
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const red = '#ff4168',
  mint = '#4fffd5',
  purple = '#af86ff';
const cap = (n, a, b) => Math.max(a, Math.min(b, n));
const worlds = [
  ['#66e9fb', '#2894e1', '#274aaf', '#bbfff8'],
  ['#ffbbe9', '#b368ed', '#5135ad', '#ffe6f4'],
  ['#ffdc6b', '#ff7846', '#bd305c', '#ffefaf'],
  ['#b2ff8b', '#35c790', '#127799', '#f2ffcc'],
];
export function expeditionArt(c, b, fg, f, pilot, calm, ghosts, k) {
  const { at, box, line, poly, oval, star } = b,
    events = [];
  const bg = (...colors) => {
    c.fillStyle = gradient(c, 0, 540, ...colors);
    c.fillRect(0, 0, 960, 540);
  };
  const pet = (s, x, y, size, angle, flip = 1) => {
    const hurt = !calm && s.cooldown;
    pilot.style.cssText =
      'width:' +
      size / 9.6 +
      '%;left:' +
      x / 9.6 +
      '%;top:' +
      y / 5.4 +
      '%;transform:translate(-50%,-50%) rotate(' +
      (angle + (hurt ? sin(s.n * 0.61) * 8 : 0)) +
      'deg) scaleX(' +
      flip +
      ');opacity:' +
      (hurt ? 0.73 + 0.24 * cos(s.n * 0.51) : 1);
  };
  function dots(s, count, drift, col) {
    for (let j = 0; j < count; j++) {
      const x = loop(19 + j * 193.14 + s.t * ((j % 7) - 3), 960),
        y = loop(j * 233.45 + drift * (1 + (j % 4) * 0.47), 540);
      if (j % 8) oval(x, y, 1 + (j % 3), 1 + (j % 3), col, null);
      else star(x, y, 5 + 2 * sin(j + s.t * 2), col, 4, 0, null);
    }
  }
  function cloud(x, y, z, col) {
    at(x, y, z, 0, () =>
      path(
        c,
        'M-113 4Q-111 -19 -89 -19Q-82 -45 -53 -37C-44 -98 39 -91 44 -37Q92 -53 98 -18Q123 -13 128 4Z',
        col,
        null,
      ),
    );
  }
  function world(x, y, z, i, ring = false) {
    at(x, y, z / 90, -0.25, () => {
      const p = worlds[i % 4];
      if (ring) oval(0, 2, 139, 28, null, p[0], 14);
      oval(0, 0, 90, 90, gradient(c, -92, 96, p[0], p[1], p[2]), ink, 5);
      c.save();
      c.beginPath();
      c.arc(0, 0, 88, 0, tau);
      c.clip();
      for (let a = 0; a < 6; a++) {
        if (i % 2)
          line(
            a % 2 ? '#ffffff30' : '#48165136',
            a % 2 ? 7 : 16,
            -96,
            -62 + 23 * a,
            5,
            -55 + a * 23,
            95,
            -65 + 23 * a,
          );
        else {
          const u = sin(a * 37 + 2) * 68,
            v = cos(a * 12 + 2) * 64;
          oval(u, v, 9 + a * 2, 7 + a, '#15186637', null);
          line('#fffee450', 3, u - 5, v + 8 + a, u + 7, v + 7 + a);
        }
      }
      path(c, 'M-97 0Q-7 117 94 -6L94 108H-99Z', '#130e523f', null);
      c.restore();
      path(c, 'M-64 -36Q-50 -62 -18 -70', null, p[3], 9);
      oval(-4, -72, 5, 4, p[3], null);
      if (ring) {
        path(c, 'M-139 0C-139 39 139 39 139 0', null, ink, 19);
        path(c, 'M-139 0C-139 39 139 39 139 0', null, p[3], 12);
      }
    });
  }
  function dome(x, y, z) {
    f.at(x, y, z, 0, () => {
      f.oval(0, 0, 57, 57, '#70ebff11', '#c5faff', 4);
      path(fg, 'M-41 -18Q-37 -34 -17 -42', null, '#ffffffdb', 7);
      f.oval(-5, -45, 4, 4, white, null);
      path(fg, 'M19 48Q50 36 51 -1', null, '#cffcff94', 4);
    });
  }
  function arc(x, y, r, a, v, col, w = 7) {
    c.beginPath();
    c.arc(x, y, r, a, v);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function wake(s, color) {
    if (calm) return;
    for (let j = 0; j < s.wake.length; j += 2) {
      const [x, y] = s.wake[j];
      c.globalAlpha = (23 - j) * 0.021;
      oval(x, y, 30 - j, 30 - j, color, null);
    }
    c.globalAlpha = 1;
  }
  function thunder(s, poster) {
    const { t, n, zone } = s;
    bg(
      ...[
        ['#312564', '#965cae', '#ffc165'],
        ['#221950', '#4e6dce', '#ed8be0'],
        ['#130c38', '#742875', '#ff5763'],
      ][zone],
    );
    light(c, 712, 169, 257, '#ffda7593');
    oval(712, 169, 88, 88, '#ffeda7', null);
    for (let j = 0; j < 7; j++)
      cloud(loop(j * 289 - t * 26, 1280) - 150, 131 + ((j * 79) % 147), 0.62 + (j % 4) * 0.15, '#c49de38c');
    for (let j = 0; j < 20; j++) {
      const x = loop(j * 78 - t * 17, 1560) - 106,
        y = 201 + sin(j * 52) * 84;
      box(x, y, 72, 288, '#332669', 9, null);
      if (j % 3 === 0) {
        line('#30215b', 6, x + 36, y, x + 36, y - 51);
        oval(x + 36, y - 54, 5, 7, '#ff678e', null);
      }
      for (let h = 0; h < 9; h++)
        if ((j + h) % 3 !== 1)
          box(
            x + 10 + (h % 3) * 19,
            y + 13 + Math.floor(h / 3) * 27,
            10,
            16,
            h % 4 ? '#9768bf' : '#ffcd73',
            2,
            null,
          );
    }
    for (let j = 0; j < 8; j++) {
      const x = loop(j * 173 - t * 38, 1384) - 144,
        y = 244 + sin(7 * j) * 49;
      box(x, y, 122, 212, '#211b48', 6, null);
      line('#644691', 5, x + 6, y + 4, x + 118, y + 4);
      const hue = [ice, '#ff85dd', '#fa8257'][zone];
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 4; b++)
          box(
            x + 10 + 26 * a,
            y + 15 + 19 * b,
            16,
            8,
            (j * 3 + a + 5 * b) % 7 < 2 ? hue : '#433873',
            2,
            null,
          );
      if (j % 2) {
        line(ink, 8, x + 44, y, x + 44, y - 36);
        box(x + 15, y - 55, 72, 32, '#2a194f', 8, hue, 3);
        for (let a = 0; a < 3; a++)
          line(hue, 4, x + 28 + a * 18, y - 46, x + 37 + a * 18, y - 39, x + 28 + a * 18, y - 32);
      }
    }
    for (const x of [44, 916]) {
      line(ink, 14, x, 374, x, 148);
      line('#6871af', 6, x - 3, 374, x - 3, 143);
      for (let j = 0; j < 4; j++) box(x - 18, 116 + j * 17, 36, 12, '#91c1ef', 4);
      oval(x, 104, 19, 19, '#92d5fd');
      oval(x - 5, 97, 7, 6, white, null);
      path(
        c,
        x < 480 ? 'M44 143Q103 265 193 167Q245 114 299 95' : 'M916 143Q826 307 690 167',
        null,
        '#292158',
        6,
      );
    }
    for (let j = 0; j < 8; j++)
      cloud(loop(j * 161 - t * 41, 1288) - 160, 39 + 0.63 * ((j * 31) % 60), 1.32, '#211845');
    if (!calm)
      for (let j = 0; j < 86; j++) {
        const x = loop(151 * j - 200 * t, 990),
          y = loop(213 * j + 550 * t, 540);
        line('#e5f5ff47', 2, x, y, x - 6, y + 16);
      }
    box(-5, 392, 974, 161, '#241e50', 2, null);
    for (let i = 0; i < 10; i++) {
      const x = i * 100 - 17;
      box(x, 405, 96, 150, '#423669', 7, ink, 3);
      box(x + 8, 412, 78, 92, '#221d42', 6, ink, 3);
      for (let j = 0; j < 4; j++) line('#4e457b', 7, x + 19, 427 + j * 20, x + 73, 427 + j * 20);
      line(i % 2 ? gold : '#f65f99', 6, x + 23, 519, x + 73, 519);
      poly('#8892ca', [x, 368, x + 95, 368, x + 104, 398, x - 7, 398]);
      line('#c7e7ff', 5, x + 5, 373, x + 90, 373);
    }
    line('#88effc', 5, 0, 399, 960, 399);
    for (let i = 0; i < 23; i++) {
      const x = loop(i * 137 - s.t * 13, 1000),
        y = 375 + (i % 6) * 3;
      line(i % 2 ? '#ff81d778' : '#82faff96', 2, x, y, x + 10 + 13 * sin(t + 2 * i), y);
      if (!calm) oval(x, y, 2 + loop(i * 3 + t * 22, 16), 2, null, '#dcfaff62', 1.6);
    }
    const flash = n - s.flashAt;
    if (!calm && flash < 10) {
      c.fillStyle = 'rgba(174,204,255,' + 0.18 * (1 - flash / 10) + ')';
      c.fillRect(0, 0, 960, 396);
    }
    for (const o of s.objects) {
      if (o.kind === 'wheel') {
        const r = poster ? 1.62 : 1,
          dir = Math.sign(o.v || 1),
          hue = o.fast ? '#fd57cb' : '#ff623f';
        if (!calm) {
          for (let i = 0; i < 9; i++) {
            const u = loop(t * 2.8 + i * 0.117, 1);
            line(
              i % 2 ? hue : gold,
              4 - u * 3,
              o.x - dir * (u * 92),
              376 - u * (i % 4) * 14,
              o.x - dir * (u * 92 + 6),
              374 - u * (i % 4) * 14,
            );
          }
        }
        if (!poster && (o.x < 48 || o.x > 912) && !o.passed)
          b.label(dir === 1 ? 72 : 888, 313, dir === 1 ? '»' : '«', hue, 54);
        at(o.x, 342, r, 0, () => {
          light(c, 0, 0, 64, '#ff365ac6');
          at(0, 0, 1, calm ? 0 : dir * t * (o.fast ? 15 : 10), () => {
            star(0, 0, 44, hue, 11, 0, ink);
            oval(0, 0, 33, 33, '#29174a', ink, 3);
            for (let j = 0; j < 6; j++) arc(0, 0, 27, (j * PI) / 3, (j * PI) / 3 + 0.7, hue, 6);
          });
          oval(0, 0, 19, 19, '#ea3652', gold, 3);
          poly(white, [0, -16, 10, -16, 2, -2, 12, -2, -5, 16, -2, 3, -11, 3], null);
        });
      } else {
        if (o.left < -14) {
          const w = cap(43 + 8 * zone + o.left, 1, 12) / 12;
          c.save();
          c.globalAlpha = w;
          oval(o.x, 380, 76, 12, '#542279', red, 3);
          for (let i = 0; i < 4; i++) {
            const x = o.x - 61 + i * 31;
            line(ice, 5, x, 375, x + 9, 351 + 9 * sin(n * 0.62 + i), x + 21, 368, x + 29, 375);
          }
          c.restore();
          continue;
        }
        const u = o.x;
        if (o.left > 0) {
          const q = 1 - o.left / o.wait;
          box(u - 75, 49, 150, 328, o.left < 14 ? '#ff2b5f85' : '#ff2b5f42', 2, null);
          for (const d of [-1, 1]) {
            line(red, 3, u + d * 74, 62, u + d * 74, 371);
            line('#fff0af', 5, u + d * 73 * (1 - q), 357, u + d * 73 * (1 - q), 378);
          }
          light(c, u, 85, 74, '#fb599dbb');
          arc(u, 124, 31, -PI / 2, tau * q - PI / 2, gold, 5);
          for (let i = 0; i < 5; i++) line('#ff8c83', 6, u - 68 + i * 30, 382, u - 51 + i * 30, 363);
          box(u - 73, 391, 146 * (1 - o.left / o.wait), 8, red, 4, null);
          oval(u, 124, 24, 24, red, white, 3);
          b.label(u, 126, '!', white, 34);
        } else {
          light(c, u, 260, 203, '#947cffb9');
          const a = [u + 18, 41, u - 26, 160, u + 8, 153, u - 12, 251, u + 27, 223, u, 381];
          line('#7561ff', 39, ...a);
          line(ice, 20, ...a);
          line(white, 9, ...a);
          for (const d of [-1, 1]) {
            const fork = [u, 178, u + d * 50, 215, u + d * 31, 218, u + d * 81, 266];
            line('#9c8afd', 10, ...fork);
            line(white, 4, ...fork);
          }
          oval(u, 380, 67, 16, '#ceccff', ice, 4);
          sparks(b, u, 366, -o.left, gold, calm);
        }
      }
    }
    const u = s.spark,
      v = poster ? 236 : 319 + sin(t * 5) * 7;
    if (n < s.nextSpark) {
      arc(u, v, 51, -PI / 2, -PI / 2 + tau * (1 - (s.nextSpark - n) / s.sparkTime), white, 5);
      c.globalAlpha = 0.46;
    }
    at(u, v, poster ? 2.4 : 1, 0.11 * sin(t * 6), () => {
      light(c, 0, 0, 73, '#ffcb29db');
      poly('#ffb31c', [-6, -43, 29, -43, 7, -6, 30, -6, -17, 44, -8, 8, -31, 8], ink, 5);
      line('#ffffa0', 6, -1, -35, 14, -35, -8, -1);
      star(34, -24, 10, white, 4, 0, null);
    });
    c.globalAlpha = 1;
    const x = poster ? 327 : s.x,
      y = poster ? 275 : s.y - 36;
    oval(x, 381, poster ? 130 : 53, 11, '#22164488', null);
    const landing = n - s.landAt;
    if (!calm && landing < 13)
      for (let i = 0; i < 10; i++) {
        const side = i % 2 ? 1 : -1;
        oval(
          x + side * (20 + landing * (3 + i * 0.5)),
          380 - ((i % 4) + 1) * 6 * sin((landing / 13) * PI),
          7 - landing * 0.45,
          4,
          ice,
          null,
        );
      }
    if (!calm && !s.jump && Math.abs(s.vx) > 2)
      for (let j = 0; j < 8; j++)
        oval(x - s.face * (40 + loop(t * 210 + 21 * j, 110)), 370 - j * 4, 10 - j, 6, '#e8faff89', null);
    pilot.classList.toggle('jog', !!(!s.jump && Math.abs(s.vx) > 2));
    pet(s, x, y, poster ? 286 : 119, poster ? 11 : s.angle + (s.jump ? sin(s.jump * 0.08) * -15 : 0), s.face);
    if (!poster && !calm && landing < 7)
      pilot.style.transform += ' scale(1.09,' + (1 - 0.17 * (1 - landing / 7)) + ')';
  }
  // A single world projection drives both canvas layers and the pet's SVG.
  function orbitCamera(s) {
    const frame = (a, b) => {
      const y1 = a[1] + a[2] + 91,
        y0 = b[1] - b[2] - 55;
      const zoom = Math.min(1.1, 450 / (y1 - y0), 870 / (Math.abs(b[0] - a[0]) + 335));
      return [(a[0] + b[0]) / 2, (y0 + y1) / 2, zoom];
    };
    const target = s.raw === 12 ? s.home : s.to;
    const here = frame(s.raw === 12 ? s.planets[11] : s.home, target);
    const next = s.planets[s.raw + 2];
    if (!next || !s.jump || !s.hit) return here;
    const there = frame(target, next);
    const f = 1 - s.jump / 30;
    const q = f * f * (3 - 2 * f);
    return here.map((a, j) => (a + (there[j] - a) * q) * (j === 2 && !calm ? 1 - 0.16 * sin(f * PI) : 1));
  }
  function planet(p, id, t) {
    const [x, y, r] = p;
    const ring = [1, 5, 8, 12].includes(id);
    light(c, x, y, r * 1.6, ['#54cfff69', '#9c73ff7a', '#ff583369', '#66eea369'][id % 4]);
    world(x, y, r, id, ring);
    at(x, y, r / 90, 0, () => {
      if (id === 12) {
        for (let j = 0; j < 12; j++) {
          const a = (j * PI) / 6 + t * 0.08;
          star(cos(a) * 111, sin(a) * 111, 11, gold, 4, a, ink);
        }
        star(0, 0, 57, gold, 5, 0, ink);
        star(-3, -3, 30, '#fffac5', 5, 0, null);
      } else if (id === 3 || id === 7) {
        for (let j of [-1, 0, 1])
          at(0, 0, 1, j * 0.57 + 0.3, () => {
            line(ink, 10, 0, -82, 0, -109);
            oval(0, -112, 15, 18, j === 0 ? '#ff83c1' : '#b6fb56', ink, 3);
            oval(-4, -118, 5, 5, white, null);
          });
      } else if (id === 2 || id === 9) {
        for (let i = 0; i < 8; i++)
          at(0, 0, 1, (i * PI) / 4, () => {
            poly(id === 2 ? gold : '#e6b9ff', [-13, -81, 5, -114 - (i % 2) * 12, 15, -83], ink, 3);
            line(white, 3, -5, -86, 4, -107);
          });
      } else if (id === 4 || id === 11) {
        oval(0, -29, 77, 17, '#d4faffb8', null);
        oval(-21, -41, 35, 13, white, null);
        oval(23, -18, 36, 13, '#bfefff', null);
      } else if (id === 6 || id === 10) {
        for (const j of [-1, 1])
          line('#ffd443', 7, j * 51, -62, j * 32, -20, j * 52, -25, j * 24, 24, j * 49, 19, j * 27, 69);
        oval(0, -43, 21, 10, '#7c284e', ink, 3);
      }
    });
  }
  function hopper(s, poster) {
    const { t, zone } = s;
    bg(
      ...[
        ['#17114b', '#504dab', '#6340a5'],
        ['#240d57', '#862e94', '#de697e'],
        ['#090e29', '#163874', '#526bd3'],
      ][zone],
    );
    light(c, 409, 350, 365, '#61beff63');
    c.save();
    c.translate(410, 350);
    c.rotate(-0.41);
    for (let j = 0; j < 7; j++) oval(-25, j * 23 - 132, 702, 63, '#ce98ff0e', null);
    c.restore();
    const [cx, cy, z] = poster ? [480, 270, 1] : orbitCamera(s);
    dots(s, 144, (270 - cy) * 0.17 + t * 4, '#fff6fad3');
    if (zone === 0) {
      world(814 - cx * 0.08, 369 - cy * 0.29, 144, 1, true);
    } else if (zone === 1) {
      light(c, 152, 199, 234, '#ffc45ba3');
      oval(152, 199, 68, 68, '#ffb558', null);
      for (let i = 0; i < 18; i++) {
        const a = loop(i * 147 - cx * 0.24 + t * 9, 1030),
          d = loop(i * i * 27 - cy * 0.49, 587) - 30;
        // Decorative debris fades out of the entire flight corridor.
        const ox = (a - 480) / z + cx - s.home[0],
          oy = (d - 279) / z + cy - s.home[1];
        const dx = s.to[0] - s.home[0],
          dy = s.to[1] - s.home[1];
        const u = Math.min(1, Math.max(0, (ox * dx + oy * dy) / (dx * dx + dy * dy || 1)));
        const gap = Math.hypot(ox - u * dx, oy - u * dy);
        if (gap < 232) continue;
        c.globalAlpha = Math.min(0.68, (gap - 232) / 75);
        oval(a, d, 9 + (i % 7), 7 + (i % 4), '#623464', '#a57094', 2);
        oval(a - 3, d - 3, 4, 3, '#b47b9d', null);
        c.globalAlpha = 1;
      }
    } else {
      light(c, 737, 206, 192, '#ff94cebf');
      oval(737, 206, 83, 83, '#ffc06c', null);
      oval(732, 202, 82, 82, '#0f1037', null);
      for (let i = 0; i < 5; i++) {
        const a = loop(t * 105 + 227 * i, 1320) - 190,
          d = loop(-cy * 0.39 + i * 179 + 37 * t, 560) - 22;
        line('#a0deff6d', 4, a - 101, d - 35, a, d);
        star(a, d, 10, white, 4, 0, null);
      }
    }
    if (poster) {
      world(255, 513, 150, 0);
      world(750, 206, 91, 2, true);
      for (let i = 0; i < 6; i++) star(433 + i * 43, 221 - sin(i * 0.49) * 33, 12, gold, 4, 0.1, null);
      pet(s, 305, 213, 236, -18);
      dome(305, 213, 2.24);
      return;
    }
    const [x, y, r] = s.home,
      [X, Y, R] = s.to;
    c.save();
    c.translate(480, 279);
    c.scale(z, z);
    c.translate(-cx, -cy);
    for (let i = Math.max(0, s.raw - 2); i < Math.min(s.planets.length, s.raw + 4); i++) {
      if (i === s.raw || i === s.raw + 1) continue;
      const p = s.planets[i];
      c.globalAlpha = i < s.raw ? 0.64 : 0.54;
      planet(p, i, t);
    }
    c.globalAlpha = 1;
    if (s.raw === 12) {
      planet(s.home, 12, t);
      c.restore();
      const u = 480 + (s.x - cx) * z,
        v = 279 + (s.y - cy) * z;
      pet(s, u, v, 92 * z, s.angle, s.face);
      dome(u, v, 0.88 * z);
      return;
    }
    const dest = Math.atan2(Y - y, X - x);
    const col = s.blocked ? red : s.perfectAim ? gold : s.aim ? mint : ice;
    line('#cbe6ff42', 3, x, y, X, Y);
    planet(s.home, s.raw, t);
    planet(s.to, s.raw + 1, t);
    for (let j = 0; j < 3; j++) {
      const d = loop(t * 0.88 + j / 3, 1);
      star(x + (X - x) * d, y + (Y - y) * d, 7, col, 4, t, null);
    }
    light(c, X, Y - R - 37, 60, '#ffb6298c');
    coin(c, b, X - 17, Y - R - 36, 0.89, t);
    coin(c, b, X + 17, Y - R - 38, 0.89, t + 0.12);
    if (s.guard) {
      const [rx, ry] = s.rock;
      if (!s.jump) {
        const length = 490 * (s.zone === 2 ? 0.315 : 0.19);
        const dx = sin(dest),
          dy = -cos(dest),
          offset = 490 * s.rockOffset;
        line(
          '#fff1e64d',
          3,
          rx + dx * (offset - length),
          ry + dy * (offset - length),
          rx + dx * (offset + length),
          ry + dy * (offset + length),
        );
        if (s.blocked)
          line(
            '#ff84668c',
            3,
            x + (r + 84) * cos(dest + s.rockOffset),
            y + (r + 84) * sin(dest + s.rockOffset),
            rx,
            ry,
          );
      }
      at(rx, ry, 1, calm ? 0 : t * 1.4, () => {
        light(c, 0, 0, 47, '#fa2147c2');
        poly('#8d4859', [-24, -2, -13, -20, 11, -24, 26, -4, 12, 24, -16, 18], ink, 4);
        oval(-6, -5, 7, 8, '#4c344e', null);
        oval(10, 8, 5, 4, '#542f51', null);
        line('#ff8855', 5, -18, -7, -10, -17, 9, -20);
      });
    }
    if (!s.jump) {
      oval(x, y, r + 40, r + 40, null, '#eeeaff57', 3);
      arc(x, y, r + 14, -PI * 0.5, -PI * 0.5 + (tau * s.life) / s.span, s.danger ? red : ice, 6);
      arc(x, y, r + 84, dest - s.window, dest + s.window, mint, 14);
      arc(x, y, r + 84, dest - 0.21 + 0.022 * zone, dest + 0.21 - 0.022 * zone, gold, 16);
      if (s.guard)
        arc(x, y, r + 84, dest + s.rockOffset - s.rockWidth, dest + s.rockOffset + s.rockWidth, red, 19);
      at(x, y, 1, s.phase, () => {
        const h = r + 109;
        line(col, 7, h - 21, 0, h + 18, 0);
        poly(col, [h + 12, -16, h + 40, 0, h + 12, 16], ink, 3);
      });
      if (s.aim) light(c, s.x, s.y, 81, s.perfectAim ? '#ffce4bd1' : '#15ffcbed');
    } else wake(s, gold);
    c.restore();
    const u = 480 + (s.x - cx) * z,
      v = 279 + (s.y - cy) * z;
    pet(s, u, v, 94 * z, s.angle, s.face);
    dome(u, v, 0.9 * z);
    f.label(842, 92, s.altitude + ' km', ice, 22);
  }
  function satellite(x, y, t) {
    at(x, y, 1, sin(t * 2) * 0.26, () => {
      line(ink, 9, -57, 0, 57, 0);
      for (const sign of [-1, 1]) {
        const x = sign * 42;
        box(x - 19, -18, 38, 36, '#6354c9', 3);
        for (let j = -1; j <= 1; j++) line('#a5ccff', 2, x + 9 * j, -17, x + 9 * j, 17);
        line(white, 2, x - 16, 0, x + 16, 0);
      }
      box(-18, -23, 36, 46, '#ebf3ff', 7);
      oval(0, -3, 10, 10, red);
      line(ink, 4, 0, -23, 0, -36);
      oval(0, -36, 6, 6, red);
    });
  }
  function laser(x, y, w) {
    line('#f32a6355', 30, x, y, x + w, y);
    line(red, 13, x, y, x + w, y);
    line('#ffcbbb', 5, x, y, x + w, y);
    for (const u of [x, x + w]) {
      box(u - 9, y - 27, 18, 54, '#91336c', 5);
      line('#ff8f93', 4, u - 5, y - 17, u - 5, y + 17);
    }
  }
  function rocket(s, poster) {
    const { t, zone, distance } = s;
    bg(
      ...[
        ['#1955aa', '#5ecafa', '#ffe5b0'],
        ['#0e1344', '#4d4eb6', '#549efa'],
        ['#1c0c47', '#65206e', '#fd8359'],
      ][zone],
    );
    if (zone === 0) {
      light(c, 800, 83, 174, '#fff3a19c');
      oval(800, 83, 49, 49, '#fffac2', null);
      for (let j = 0; j < 10; j++)
        cloud(j * 117 - 62, loop(184 * j + distance * 0.8, 790) - 48, 0.54 + (j % 4) * 0.29, '#ffffff79');
      for (let j = 0; j < 15; j++) {
        const x = j * 81 - 102,
          h = 425 + distance * 1.6 + sin(j * 31) * 71;
        poly('#346ba3', [x - 117, h + 183, x, h, x + 139, h + 171], null);
        poly(
          '#def6fd',
          [x - 52, h + 80, x, h, x + 54, h + 65, x + 9, h + 41, x - 21, h + 69, x - 23, h + 51],
          null,
        );
      }
    } else {
      world(821, 169 + sin(t * 0.31) * 51, zone === 2 ? 118 : 86, zone === 2 ? 2 : 0, true);
      world(64, 461, 88, zone === 2 ? 1 : 3);
      light(c, 250, 289, 230, '#a6faff29');
    }
    dots(s, 84, distance * 0.52, '#ffffffad');
    if (!calm)
      for (let j = 0; j < 17; j++) {
        const y = loop(j * 82 + distance * 6, 670) - 110;
        line('#eeffff69', 3, j * 78, y, j * 78, y + (s.boost ? 99 : 26));
      }
    for (const o of s.objects) {
      if (o.kind === 'laser') {
        laser(-15, o.y, o.x - 84);
        laser(o.x + 99, o.y, 885 - o.x);
        continue;
      }
      if (o.kind === 'sat') {
        satellite(o.x, o.y, t);
        continue;
      }
      at(o.x, o.y, poster ? 1.87 : 1, t * 0.9 + o.phase, () => {
        if (o.kind === 'fuel') {
          light(c, 0, 0, 67, '#ffce4fd4');
          star(0, 0, 35, '#ffad23', 5, 0, '#863b33');
          star(0, 0, 25, gold, 5, 0, null);
          oval(-6, -6, 6, 4, white, null);
        } else {
          poly('#715671', [-34, -12, -21, -31, 9, -34, 31, -21, 37, 11, 16, 34, -17, 29, -36, 6], ink, 4);
          poly('#af7880', [-31, -11, -19, -27, 9, -30, 27, -18, 7, -13, -10, 2], null);
          for (const [x, y, r] of [
            [-12, -12, 9],
            [10, 7, 13],
            [-16, 12, 5],
          ])
            oval(x, y, r, r * 0.83, '#513851', '#a6767a', 2);
        }
      });
    }
    const x = poster ? 312 : s.x,
      y = poster ? 245 : s.y,
      z = poster ? 2.14 : 1,
      ang = poster ? 0.24 : s.angle * 0.017;
    at(x, y, z, ang, () => {
      if (s.boost) light(c, 0, 31, 133, '#fff7a5bd');
      const h = 116 + sin(t * 36) * 15 + (s.boost ? 77 : 0);
      poly(s.boost ? ice : '#ff8043', [-24, 51, 24, 51, 16, 106, 0, h, -21, 94], '#ec373c', 3);
      poly('#fff99d', [-13, 55, 13, 55, 0, h - 14], null);
      poly(red, [-32, -18, -72, 37, -72, 67, 0, 35, 72, 67, 72, 37, 32, -18]);
      box(-31, 38, 62, 24, '#766688', 6);
      path(c, 'M-40 42Q-60 -49 0 -93Q60 -49 40 42Z', '#f4fbff', ink, 5);
      path(c, 'M-34 -54Q-24 -76 0 -93Q24 -76 34 -54Q0 -42 -34 -54Z', red);
      oval(0, -7, 46, 46, '#3298bf', ink, 5);
    });
    pet(s, x + 6 * z * ang, y - 8 * z, z * 83, ang * 57);
    f.at(x, y, z, ang, () => {
      f.oval(0, -7, 44, 44, '#30d7fa15', '#c5edff', 5);
      f.line(white, 4, -35, -25, -26, -36, -17, -40);
      f.box(-35, 38, 70, 11, red, 6, ink, 3);
    });
  }

  function sub(s, poster) {
    const { zone, t, distance } = s;
    bg(
      ...[
        ['#32cecf', '#0569ae', '#113678'],
        ['#28639d', '#282665', '#140e47'],
        ['#1d2051', '#0a1240', '#070e22'],
      ][zone],
    );
    for (let j = 0; j < 6; j++) {
      const x = j * 243 + sin(t * 0.51 + j) * 29;
      poly('#b0ffff0d', [x, -10, x + 61, -10, x - 102, 548, x - 284, 548], null);
    }
    for (const sign of [1, -1]) {
      c.save();
      if (sign < 0) {
        c.translate(960, 0);
        c.scale(-1, 1);
      }
      for (let j = 0; j < 7; j++) {
        const y = loop(163 * j - distance * 1.85 + sign * 264, 1141) - 260;
        const x = 37 + sin(87 * j + sign) * 24;
        poly('#0d214a', [-2, y - 20, x, y, x + 23, y + 65, x - 8, y + 236, -2, y + 221], null);
        poly('#153963', [x - 38, y, x, y, x + 21, y + 65, x + 4, y + 86], null);
        if (j % 2 === 1)
          for (let i = 0; i < 4; i++) {
            const len = 24 + i * 12;
            line(
              zone ? '#b451da' : '#31aebe',
              12,
              x - 10,
              y + 37,
              x + 8,
              y + 7,
              x + len * 0.57,
              y - 40 + i * 14,
            );
            oval(x + len * 0.57, y - 40 + i * 14, 6, 6, zone ? '#ffa0e6' : '#85fff3', null);
          }
      }
      c.restore();
    }
    for (let j = 0; j < 14; j++) {
      const x = loop(231 * j + t * 47, 1010) - 19,
        y = loop(108 * j - distance * 0.7, 610) - 45;
      at(x, y, 0.49 + (j % 4) * 0.18, 0.15 * cos(t * 3 + j), () => {
        poly('#0315415c', [-22, -9, -22, 9, -4, 0], null);
        oval(2, 0, 14, 6, '#08163a69', null);
        oval(9, -1, 1.4, 1.4, '#92faff', null);
      });
    }
    if (!calm)
      for (let i = 0; i < 62; i++) {
        const y = loop(57 * i - distance * 3.56 - (i % 4) * t * 19, 550);
        oval(
          loop(i * 173 + sin(i + t) * 17, 960),
          y,
          (i % 6) + 1,
          (i % 6) + 1,
          '#9affff0c',
          '#d8ffff53',
          1.5,
        );
      }
    for (const o of s.objects) {
      const { x, y, kind } = o;
      if (kind === 'air' || kind === 'jet') {
        light(c, x, y, 57, '#67ffedd3');
        oval(x, y, 32, 32, '#5bcfff78', white, 4);
        if (kind === 'jet')
          for (const i of [-8, 6]) line(white, 6, x - 13, y + i - 4, x, y + i + 5, x + 13, y + i - 4);
        else coin(c, b, x, y, 0.85, t);
        line(white, 4, x - 21, y - 11, x - 16, y - 17, x - 10, y - 20);
        continue;
      }
      at(x, y, poster ? 1.83 : 1, 0.15 * sin(t * 5 + x), () => {
        if (kind === 'urchin') {
          star(0, 0, 41, '#bd478e', 12, t, ink);
          oval(0, 0, 23, 23, '#723688');
        } else {
          for (let j = -2; j <= 2; j++) {
            const v = 6 * sin(t * 6 + j);
            line(kind === 'squid' ? '#a565ff' : '#ff779e', 7, j * 12, 2, j * 12 - v, 20, j * 12 + v, 36 + v);
          }
          const squid = kind === 'squid';
          if (squid) poly(purple, [-42, 7, -4, -52, 41, 7], ink);
          path(
            c,
            'M-35 8C-36 -48 32 -53 36 7Q20 18 13 7Q0 21 -11 8Q-24 21 -35 8Z',
            squid ? purple : '#ff5397',
          );
          oval(-12, -23, 9, 4, '#ffc9db', null);
        }
        for (let i of [-1, 1]) {
          oval(i * 11, -5, 7, 8, white, ink, 2.5);
          oval(i * 9, -3, 3, 5, ink, null);
        }
      });
    }
    const x = poster ? 321 : s.x,
      y = poster ? 238 : s.y,
      a = poster ? 0.1 : s.angle * 0.012,
      z = poster ? 2.05 : 1;
    at(x, y, z, a, () => {
      poly('#92ffff21', [-19, 26, -139, 327, 139, 327, 19, 26], null);
      for (const side of [1, -1]) {
        const u = side * 66;
        box(u - 13, -7, 26, 28, '#ec662d', 6);
        oval(u, 18, 12, 8, ice);
        line(white, 3, u - 11, -11, u + 11, -11);
        oval(u, -15, 13, 3 + Math.abs(sin(t * 39)) * 3, '#ffbc56', null);
      }
      box(-10, -78, 20, 37, '#ffa929', 5);
      box(-11, -81, 33, 14, red, 5);
      oval(0, 0, 68, 61, '#eb7426');
      oval(0, -5, 66, 57, '#ffcb35');
      oval(0, -3, 53, 53, '#16729a');
    });
    pet(s, x, y - 2, z * 98, a * 57, s.face);
    dome(x, y - 2, z * 0.91);
    f.at(x, y, z, a, () => {
      f.box(-19, 46, 38, 14, white, 7, ink, 3);
      f.oval(0, 53, 12, 6, '#bcfffb', null);
    });
    if (s.boost) {
      const r = 65 + (32 - s.boost) * 9;
      f.oval(x, y, r, r, '#1bfff611', ice, 5);
      f.oval(x, y, r - 30, r - 30, null, '#9cffff8f', 2);
    }
    if (s.surge) light(fg, x, y + 69, 61, '#37ffe5ba');
  }
  function coast(s, poster) {
    const { t, zone, distance } = s;
    const pal = [
      ['#43a6fc', '#d9fff6', '#009fc4', '#42e7de'],
      ['#3888de', '#ffeea5', '#0066ac', '#15c3da'],
      ['#8953bb', '#ffb77a', '#484fa5', '#ee7997'],
    ][zone];
    bg(pal[0], pal[1], pal[1]);
    light(c, 707, 112, 169, '#fff9b9cd');
    oval(707, 111, 56, 56, '#fff7c6', null);
    for (let i = 0; i < 6; i++)
      cloud(loop(269 * i - t * 20, 1170) - 103, 89 + ((i * 59) % 50), 0.36 + 0.17 * (i % 3), '#fffef8bd');
    for (const side of [-1, 1]) {
      at(480 + side * 382, 151, 1, 0, () => {
        poly('#1475a1', [-265, 10, -132, -52, -89, -37, 7, -94, 32, -85, 83, -36, 127, -52, 288, 7], null);
        oval(0, -2, 221, 18, '#006759', null);
        oval(0, 5, 242, 11, '#ffe297', null);
        for (let j = 0; j < 4; j++) {
          const x = -140 + j * 78;
          at(x, -3, 0.75 + (j % 2) * 0.32, 0.25 * sin(x), () => {
            line('#5a404b', 9, 0, 0, 0, -28, -12, -60);
            for (let r = 0; r < 6; r++)
              at(-12, -60, 1, r * 1.03 - 0.32, () =>
                path(c, 'M-4 0Q11 -25 45 -6Q19 -10 0 4Z', '#39bc75', '#0c695e', 2),
              );
          });
        }
      });
    }
    c.fillStyle = gradient(c, 150, 540, pal[2], pal[3]);
    c.fillRect(0, 150, 960, 398);
    for (let j = 0; j < 110; j++) {
      const v = loop(j * 739.51 + distance * 0.013, 1),
        w = 2 + 23 * v;
      const x = 480 + (loop(j * 433.7, 1430) - 715) * (0.22 + 1.54 * v),
        y = 151 + 396 * v * v;
      line(j % 2 ? '#09396b34' : '#e0ffff70', 1 + 3 * v, x - w, y, x, y - 2, x + w, y);
      if (j % 11 === 0) star(x, y, 5 + sin(t * 6 + j) * 3, white, 4, 0, null);
    }
    for (const side of [-1, 1]) {
      line('#ffefb085', 4, 480 + side * 90, 151, 480 + side * 610, 519);
      for (let j = 0; j < 11; j++) {
        const v = loop(j * 0.091 + distance * 0.008, 1);
        oval(
          480 + side * (86 + v * v * 554),
          152 + 338 * v * v,
          3 + 12 * v,
          2 + 8 * v,
          j % 2 ? red : white,
          ink,
          1,
        );
      }
    }
    for (let i = s.objects.length - 1; i >= 0; i--) {
      const o = s.objects[i];
      if (o.at - distance > 125 || o.at - distance < -24) continue;
      const { x, y, scale } = buoy(o, s);
      at(x, y, scale, 0, () => {
        if (!o.done) {
          if (o.index === s.next) oval(0, 0, o.w + 8, 22, '#82f9ff32', mint, 4);
          coin(c, b, 0, -49, 1, t);
        }
        for (let j of [-1, 1]) {
          at(o.w * j, 0, 1, 0.06 * sin(t * 5 + o.index), () => {
            oval(0, 3, 47, 10, '#acf9ff', null);
            const col = j === -1 ? '#ff4558' : '#21e282';
            box(-26, -25, 52, 29, col, 12);
            box(-16, -82, 32, 62, col, 12);
            line(white, 10, -13, -48, 13, -48);
            oval(0, -87, 10, 10, gold);
          });
        }
        if (o.bar) {
          box(-o.w, -29, o.w * 2, 27, '#ff4b46', 6);
          for (let x = -o.w + 10; x < o.w - 20; x += 38) line(white, 10, x, -7, x + 13, -23);
        }
      });
    }
    const x = poster ? 338 : s.x,
      y = poster ? 232 : s.y,
      z = poster ? 2.04 : 1,
      angle = poster ? -0.16 : s.angle * 0.014;
    oval(x, 447, z * 85, z * 19, '#18297574', null);
    for (let side of [-1, 1]) {
      poly(
        '#ffffffad',
        [
          x + side * 42 * z,
          y + 2,
          x + side * 64 * z,
          y + 43,
          x + side * 198 * z,
          569,
          x + side * 76 * z,
          569,
        ],
        null,
      );
      if (!calm)
        for (let j = 0; j < 28; j++) {
          const v = loop(t * 2 + j * 0.11, 1);
          oval(
            x + side * (56 + 67 * v + 14 * cos(j)),
            y + 28 + v * 122 - sin(v * PI) * 47 * sin(j * 31),
            4 + (j % 6),
            5,
            white,
            null,
          );
        }
    }
    at(x, y, z, angle, () => {
      path(c, 'M-74 44Q-79 -32 0 -67Q82 -28 74 44Z', white);
      oval(0, 1, 61, 33, '#23416b');
    });
    pet(s, x, y - 20 * z, 116 * z, angle * 57);
    f.at(x, y, z, angle, () => {
      path(fg, 'M-76 0L-63 62H63L76 0Q0 30 -76 0Z', '#ee364b');
      f.line('#ffda3d', 9, -66, 26, 0, 34, 66, 26);
      f.line(white, 8, -71, 5, 0, 18, 71, 5);
      f.box(-27, 14, 54, 56, '#273662', 12);
      f.box(-19, 23, 38, 13, '#7880a0', 6);
      f.star(0, 51, 12, gold, 5, 0.08, null);
      if (s.boost)
        for (let d of [-1, 1])
          f.poly(ice, [d * 42 - 10, 62, d * 42 + 10, 62, d * 42, 131 + 14 * sin(t * 43)], null);
    });
  }
  function dodge(s, poster) {
    const { t, zone } = s;
    const col = [mint, '#ff68f9', gold][zone];
    bg('#151138', ['#184267', '#472283', '#631747'][zone], '#130f36');
    light(c, 480, 277, 396, ['#37e7d62c', '#cd66ff3b', '#fc8c5b28'][zone]);
    for (let j = 0; j < 22; j++) {
      line('#a8e7ff17', 2, j * 52, 0, j * 52, 540);
      line('#a8e7ff17', 2, 0, j * 52, 960, j * 52);
    }
    for (let i = 0; i < 4; i++) {
      const r = 86 + i * 72;
      oval(480, 282, r, r, null, '#a9fbff21', 3);
      for (let j = 0; j < 4; j++) {
        const a = t * (i % 2 ? 1 : -1) * 0.43 + j * 1.57;
        arc(480, 282, r, a, a + 0.25, '#c3fbff69', 4);
      }
    }
    dots(s, 54, t * 6, '#d9ffff77');
    box(9, 10, 942, 519, null, 24, col, 5);
    for (const o of s.objects) {
      const { x, y } = o;
      if (o.kind === 'coin') {
        if (o.life < 36) oval(x, y, 26 + o.life * 0.4, 26 + o.life * 0.4, null, gold, 3);
        coin(c, b, x, y, 1.29, t);
        continue;
      }
      const wall = o.kind === 'wall';
      if (o.wait) {
        const u = cap(x, 36, 924),
          v = cap(y, 83, 504);
        if (wall) {
          const side = Math.sign(o.v);
          box(u - side * 26, y - 79, 33, 158, '#63ffa53d', 7, mint, 4);
          for (let j = 0; j < 3; j++)
            line(mint, 6, u + side * j * 28, y - 17, u + side * (j * 28 + 16), y, u + side * j * 28, y + 17);
        } else {
          line('#ff7a8478', 5, x, y, x + o.vx * 32, y + o.vy * 32);
          oval(u, v, 18, 18, red, white, 3);
          b.label(u, v, '!', white, 25);
        }
      } else if (wall) {
        for (let [lo, hi] of [
          [0, y - 79],
          [y + 79, 540],
        ]) {
          line('#ff006b40', 38, x, lo, x, hi);
          line(red, 16, x, lo, x, hi);
          line(white, 4, x, lo, x, hi);
        }
        line(mint, 4, x, y - 79, x, y + 79);
        for (let a of [-79, 79]) oval(x, y + a, 13, 13, mint, ink, 3);
      } else {
        at(x, y, poster ? 2.34 : 1, Math.atan2(o.vy, o.vx), () => {
          light(c, 0, 0, 51, '#f72f73b9');
          poly('#ff457875', [-122, -3, -13, -19, 1, 20], null);
          line('#ff8c68', 6, -66, 0, -12, 0);
          star(0, 0, 31, red, 5, t * 4, ink);
          star(0, 0, 19, '#ffadb1', 5, t * 4, null);
          line(ink, 4, -8, -5, -4, 0);
          line(ink, 4, 8, -5, 4, 0);
        });
      }
    }
    const x = poster ? 342 : s.x,
      y = poster ? 274 : s.y;
    wake(s, col);
    light(c, x, y, poster ? 190 : 86, '#78fff47d');
    const r = poster ? 146 : 46;
    oval(x, y, r, r, '#7bffff25', s.boost ? gold : col, s.boost ? 9 : 3);
    if (s.boost) oval(x, y, r + 15, r + 15, null, white, 3);
    pet(s, x, y, poster ? 257 : 81, s.angle);
  }
  function draw(s, poster = false) {
    c.clearRect(0, 0, 960, 540);
    fg.clearRect(0, 0, 960, 540);
    const { zone, n } = s;
    ({ 6: thunder, 7: hopper, 13: rocket, 14: sub, 15: coast, 17: dodge })[k](s, poster);
    if (poster) return;
    const lastLabel = events.findLast((e) => e.label);
    const camera = k === 7 ? orbitCamera(s) : null;
    for (const item of events) {
      const ev = camera
        ? { ...item, x: 480 + (item.x - camera[0]) * camera[2], y: 279 + (item.y - camera[1]) * camera[2] }
        : item;
      if (!ev.label && !['token', 'crush', 'bubblePop'].includes(ev.sound)) continue;
      const age = n - ev.n;
      fg.globalAlpha = Math.min(1, (40 - age) / 15);
      sparks(f, ev.x, ev.y, age, ev.sound === 'low' ? red : gold, calm);
      if (item === lastLabel)
        f.label(
          cap(ev.x + (ev.x > 660 ? -135 : 135), 120, 837),
          cap(ev.y - 42 - age * 1.3, 99, 449),
          ev.label,
          ev.sound === 'low' ? '#ff8c96' : gold,
          30,
        );
    }
    fg.globalAlpha = 1;
    if (s.cooldown && s.cooldown > 32) f.box(5, 5, 950, 530, null, 16, '#ff445e97', 12);
    coinBank(fg, f, s);
    if (k === 13 || k === 14) {
      f.box(680, 15, 264, 56, '#19173ad9', 19, white, 3);
      f.label(731, 45, k === 13 ? 'Fuel' : 'Air', white, 27);
      f.box(775, 31, 149, 25, '#11183f', 9, null);
      f.box(775, 31, Math.max(2, s.energy * 1.49), 25, s.danger ? red : mint, 9, null);
    } else {
      const text =
        k === 6
          ? '×' + s.chain + ' streak'
          : k === 7
            ? s.raw + ' / 12'
            : k === 15
              ? Math.round(s.speed) + ' m/s'
              : s.grazes + ' close';
      f.box(741, 16, 202, 53, '#20183bd9', 20, white, 3);
      f.label(842, 44, text, white, 30);
    }
    if (k === 15) {
      f.box(202, 27, 494, 25, '#101d4fbd', 11, white, 3);
      f.box(208, 33, Math.max(10, (482 * s.distance) / 1000), 13, ice, 6, null);
      f.star(211 + (476 * s.distance) / 1000, 39, 19, gold);
    }
    const alert =
      k === 6 && s.danger
        ? s.objects.some((o) => o.kind === 'bolt' && o.left > 0 && o.left < 27 && Math.abs(s.x - o.x) < 80)
          ? 'Move!'
          : 'Jump!'
        : k === 7 && !s.jump
          ? s.blocked
            ? 'Asteroid!'
            : s.perfectAim
              ? 'Bullseye!'
              : s.aim
                ? 'Launch!'
                : s.danger
                  ? 'Last orbit!'
                  : ''
          : k === 15 && s.danger
            ? 'Jump!'
            : '';
    if (alert || n - s.entered < 83)
      f.label(462, k === 15 ? 98 : 45, alert || routes[k][zone], alert ? gold : white, alert ? 40 : 31);
  }
  return {
    draw,
    event: (n, e) => pulse(events, n, e),
    poster() {
      const s = {
        n: 0,
        t: 1.1,
        zone: 0,
        x: 480,
        y: 270,
        angle: 0,
        face: 1,
        distance: 0,
        wake: [],
        spark: 622,
        nextSpark: 0,
        objects: {
          6: [
            { kind: 'bolt', x: 844, left: -4 },
            { kind: 'wheel', x: 765 },
          ],
          7: [],
          13: [
            { kind: 'fuel', x: 645, y: 186, phase: 0 },
            { kind: 'rock', x: 807, y: 392, phase: 0.5 },
            { kind: 'sat', x: 547, y: 410 },
          ],
          14: [
            { kind: 'jet', x: 582, y: 383 },
            { kind: 'jelly', x: 742, y: 238 },
            { kind: 'air', x: 657, y: 119 },
          ],
          15: [
            { at: 24, x: 716, w: 153, index: 0 },
            { at: 68, x: 391, w: 145, index: 1 },
          ],
          17: [
            { kind: 'meteor', x: 708, y: 224, vx: -4, vy: 2 },
            { kind: 'meteor', x: 535, y: 439, vx: 4, vy: -2 },
            { kind: 'coin', x: 602, y: 129 },
          ],
        }[k],
      };
      draw(s, true);
    },
  };
}
