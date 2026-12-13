import {
  blend,
  loop,
  light,
  gradient,
  coin,
  coinBank,
  path,
  pulse,
  sparks,
  white,
  gold,
  ice,
} from './alpineArt.js';
import { pickupX, pierZones, deckY, coverTime, pierCue, jumpTime } from './nightPier.js';

const ink = '#11112f',
  red = '#ff3662',
  mint = '#48ffca',
  purple = '#bc89ff',
  amber = '#ffd660';
const { sin, cos, PI } = Math;
const alerts = { guard: 'Patrol', dog: 'Dog', low: 'Low', high: 'High', gap: 'Gap', beam: 'Drone' };
const sea = 274;
// The moon, port lights, distant boats, dock fittings and boards move at
// different speeds. Colours ease into the next district over two seconds.
const shades = [
  ['#0b1034', '#273f8a', '#75c7db', '#283a76', '#151c46', '#227ba3', '#132c65', '#bc825b'],
  ['#17143e', '#693e86', '#ff996b', '#6c426e', '#2a204e', '#9b537d', '#382756', '#d27459'],
  ['#080f29', '#1e3663', '#478f9f', '#1d4162', '#101b37', '#175783', '#132246', '#7184a7'],
  ['#180e38', '#51227d', '#e174a9', '#501c67', '#211647', '#643ba2', '#1a1a57', '#ac6694'],
];
export function pierArt(c, b, fg, f, pilot, calm) {
  const { at, box, oval, line, poly, star } = b,
    events = [];
  function lamp(x, y, hue, r = 28) {
    light(c, x, y, r, hue + '94');
    oval(x, y, 3.4, 3.4, white, null);
  }
  function crane(x, base, z, lit) {
    at(x, base, z, 0, () => {
      line('#141c41', 13, -35, 0, 0, -84, 38, 0);
      line('#222852', 6, -22, -21, 19, -49, -11, -49, 20, -21);
      line('#202348', 5, -48, -86, -4, -148, 94, -110);
      line('#172049', 13, -58, -83, -4, -83, 96, -110);
      line('#494779', 3, -58, -89, -3, -89, 96, -116);
      box(-14, -105, 28, 24, '#1b2347', 1, null);
      box(-8, -99, 14, 8, '#ffbc7a', 0, null);
      line('#202046', 2, 79, -106, 79, -49, 88, -49, 88, -107);
      line('#192045', 6, 83, -54, 83, -41, 88, -41);
      lamp(-4, -146, '#ff4966', 22);
      if (lit) lamp(95, -111, amber, 22);
    });
  }
  function skyline(s, p, time, poster) {
    const d = s.scroll;
    c.fillStyle = gradient(c, 0, sea, p[0], p[1], p[2]);
    c.fillRect(0, 0, 960, sea + 1);
    for (let i = 0; i < 68; i++) {
      const x = loop(173 * i + 43 - d * 0.008, 975),
        y = 14 + ((i * 119) % 194);
      const r = 1.3 + 0.55 * sin(i + time * 2.5);
      if (i % 12 === 0) star(x, y, 5, white, 4, 0.25, null);
      else oval(x, y, r, r, '#fff8d8ab', null);
    }
    const mx = poster ? 437 : 635 + 90 * sin(0.06 * time),
      my = poster ? 115 : 124;
    light(c, mx, my, 144, '#b8efff87');
    oval(mx, my, 59, 59, '#a4cfff35', null);
    oval(mx, my, 49, 49, '#d7f9ff', null);
    oval(mx - 4, my - 4, 45, 45, '#fffde1', null);
    for (const [x, y, r] of [
      [-15, 18, 8],
      [-2, 26, 5],
      [19, -18, 11],
      [7, -26, 4],
    ])
      oval(mx + x, my + y, r, r, '#bee1ed88', null);
    for (let j = 0; j < 8; j++) {
      at(
        loop(j * 377 - d * 0.018 - time * 3, 1340) - 190,
        86 + ((j * 39) % 117),
        0.64 + (j % 4) * 0.21,
        0,
        () => {
          path(
            c,
            'M-157 0 Q-140 -8 -86 -7 Q-77 -23 -43 -18 Q-9 -48 21 -19 Q52 -21 66 -10 Q127 -8 154 1Z',
            '#a1b4f034',
            null,
          );
          line('#c5d7ff3f', 3, -58, 10, 62, 10);
        },
      );
    }
    c.fillStyle = gradient(c, sea, 525, p[5], p[6], '#0c1230');
    c.fillRect(0, sea, 960, 540 - sea);
    for (let i = 0; i < 33; i++) {
      const x = loop(i * 36 - d * 0.055, 1188) - 70,
        h = 23 + ((i * 73) % 68);
      box(x, sea - h, 38, h, p[3], 2, null);
      if (i % 3 === 0) box(x + 7, sea - h - 10, 13, 14, p[3], 1, null);
    }
    for (let i = 0; i < 21; i++) {
      const x = loop(i * 58 - d * 0.091, 1218) - 116,
        h = 24 + ((i * 31) % 52);
      const hue = i % 3 ? '#ffbe7a' : '#77ddff';
      box(x, sea - h, 60, h, p[4], 2, null);
      if (i % 3 === 1) {
        poly(p[4], [x, sea - h + 3, x + 30, sea - h - 20, x + 60, sea - h + 3], null);
        lamp(x + 30, sea - h - 12, '#ff637b', 20);
      }
      if (i % 4 === 2) {
        line(p[4], 4, x + 9, sea - h, x + 9, sea - h - 24);
        lamp(x + 9, sea - h - 22, red, 14);
      }
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (j + i) % 4 !== 0 ? hue : '#555184';
        c.fillRect(x + 6 + j * 12, sea - h + 9, 6, 7);
        if (h > 48 && (i + j) % 2) c.fillRect(x + 6 + j * 12, sea - h + 25, 6, 6);
      }
      if (i % 2) continue;
      for (let j = 0; j < 8; j++) {
        const v = x + 12 + sin(j * 1.6 + i + time * 2) * 6;
        line(hue + '68', 2.6, v, sea + j * 6 + 4, v + 11 + ((j * 31) % 15), sea + j * 6 + 4);
      }
    }
    for (let i = 0; i < 20; i++) {
      const u = i * 4 + sea + 1,
        r = (55 - i * 1.9) * (0.7 + sin(i * 29 + time * 2) * 0.23);
      line('#ffeac277', 3, mx - r, u, mx + r, u);
    }
    for (let i = 0; i < 3; i++) {
      const x = loop(i * 628 + 255 - d * 0.141, 1884) - 214;
      if (x > 1140) continue;
      if (i === 0 && s.zone !== 1) {
        at(x, sea, 1, 0, () => {
          poly('#111d42', [-20, 0, -10, -92, 10, -92, 20, 0], null);
          box(-15, -112, 30, 21, '#ffc88b', 4, ink, 3);
          line(ink, 5, -24, -89, 24, -89);
          poly('#d45364', [-22, -111, 0, -131, 22, -111], ink, 3);
          line('#d0d8fa', 5, -8, -50, 8, -50);
          poly(
            '#fff1a730',
            [0, -108, 360, -157 + sin(time * 0.9) * 53, 360, -101 + sin(time * 0.9) * 58, 0, -99],
            null,
          );
          lamp(1, -101, '#ffda6c', 52);
        });
      } else crane(x, sea, 0.9 + (i % 2) * 0.21, true);
    }
    // Stack containers behind the waterline only at the loading yard.
    if (s.zone === 1) {
      for (let j = 0; j < 8; j++) {
        const x = loop(184 * j - d * 0.17, 1472) - 184;
        if (x > 960) continue;
        for (let row = 0; row < 1 + (j % 3); row++) {
          const y = sea - row * 27 - 23;
          box(x, y, 69, 26, ['#533257', '#90496a', '#49578b'][(row + j) % 3], 1, '#211f47', 2);
          for (let a = 1; a <= 6; a++) line('#16133755', 3, x + a * 10, y + 5, x + a * 10, y + 21);
          line('#ffbd7ea3', 2, x + 3, y, x + 66, y);
        }
      }
    }
    // A harbour patrol cutter runs parallel to the last leg.
    if (s.zone === 3) {
      const phase = time * 2.7;
      const x = 414 + 355 * sin(time * 0.47);
      at(x, 314 + 3 * sin(phase), 1, 0.035 * sin(phase), () => {
        if (!calm)
          for (let j = 0; j < 6; j++) {
            const u = loop(time * 1.35 + j * 0.17, 1);
            line('#c4dcff80', 3, -60 - u * 167, 3 + j * 3, -45 - u * 98, -1 + j * 3);
          }
        poly('#dadbf8', [-53, -25, -43, -60, 9, -60, 46, -22], ink, 3);
        box(-44, -53, 22, 18, '#2c3d71', 2, ink, 2);
        poly('#306f99', [-15, -53, 8, -53, 23, -35, -15, -35], ink, 2);
        line(ink, 3, -37, -60, -44, -96);
        line(ink, 6, -51, -61, 9, -61);
        const hue = sin(time * 6) > 0 ? red : '#40deff';
        box(-30, -73, 24, 11, hue, 5, ink, 2);
        lamp(-18, -68, hue, 56);
        poly('#252552', [-86, -28, 104, -37, 75, -1, -68, 0], ink, 3);
        line('#f8eeff', 5, -70, -20, 88, -27);
        poly('#cf4264', [31, -31, 53, -33, 30, -2, 8, -1], null);
        star(-22, -15, 9, gold, 5, 0, null);
        line(ice, 3, -81, 1, 75, 1);
      });
    }
    for (let q = 0; q < (s.zone === 3 ? 0 : 2); q++) {
      const x = loop(800 + q * 746 - d * 0.236 + time * 4, 1492) - 172;
      at(x, 303 + sin(time * 1.8 + q) * 3, 0.87, 0, () => {
        line(ink, 4, -34, -44, -34, -106);
        line(ink, 3, -53, -83, -9, -83);
        lamp(-34, -105, red, 17);
        box(-84, -56, 74, 35, '#475385', 4, ink, 3);
        box(-68, -73, 44, 21, '#c3ccef', 2, ink, 3);
        for (let j = 0; j < 3; j++) box(-63 + j * 12, -69, 9, 9, '#ffbb52', 1, null);
        for (let j = 0; j < 3; j++) {
          box(-4 + 35 * j, -52, 34, 27, ['#d1565a', '#397d99', '#be7a51'][j], 1, ink, 2);
          for (let k = 0; k < 3; k++) line(ink + '99', 2, 4 + 35 * j + 8 * k, -48, 4 + 35 * j + 8 * k, -30);
        }
        poly('#242549', [-121, -31, 80, -31, 128, -46, 98, -1, -93, 0]);
        line('#c95963', 5, -95, -8, 95, -8);
        for (let i = -3; i < 4; i++) oval(i * 26, -21, 4, 4, '#ffbd6e', null);
        line('#c0edff83', 3, -101, 4, 105, 4);
      });
    }
    for (let j = 0; j < 52; j++) {
      const x = loop(39 + j * 157 - d * 0.29 - time * 12, 1080) - 60,
        y = 302 + ((j * 37) % 73);
      line(j % 4 ? '#a6edff50' : '#ecfdff8c', 2, x, y, x + 12 + ((j * 7) % 31), y);
    }
    if (s.zone === 2 && !calm) {
      for (let j = 0; j < 67; j++) {
        const x = loop(181 * j - 1.6 * d, 1050) - 50,
          y = loop(91 * j + time * 720, 470);
        line('#a6d7ff66', 1.6, x, y, x - 11, y + 20);
      }
    }
  }
  function bollard(x, y, lightOn) {
    box(x - 13, y - 60, 26, 65, '#24213b', 4, ink);
    line('#a28581', 4, x - 6, y - 50, x - 6, y - 4);
    box(x - 17, y - 62, 34, 11, '#91746c', 3);
    for (let j = 0; j < 3; j++) line('#b89767', 4, x - 15, y - 30 - j * 5, x + 14, y - 27 - j * 5);
    if (lightOn) {
      box(x - 10, y - 90, 20, 28, '#ffc858', 5, ink);
      box(x - 14, y - 93, 28, 6, '#4d536c', 4);
      lamp(x, y - 77, '#ffb931', 50);
    }
  }
  function deck(s, p, t) {
    const offset = s.scroll;
    const gaps = s.objects.filter((o) => o.kind === 'gap' && o.x + o.radius > -75 && o.x - o.radius < 1060);
    const hole = (x) => gaps.some((o) => Math.abs(o.x - x) < o.radius + 32);
    for (let i = 0; i < 5; i++) {
      const x = i * 296 - loop(offset, 296);
      if (!hole(x) && !hole(x + 296) && !hole(x + 148)) {
        c.beginPath();
        c.moveTo(x, 343);
        c.quadraticCurveTo(x + 144, 393, x + 296, 343);
        c.lineWidth = 5;
        c.strokeStyle = '#222137';
        c.stroke();
      }
      if (!hole(x)) bollard(x, deckY - 12, (Math.floor(offset / 296) + i) % 3 === 1);
    }
    c.save();
    c.beginPath();
    let left = 0;
    for (const g of gaps) {
      const edge = Math.max(left, g.x - g.radius);
      c.rect(left, 365, edge - left, 134);
      left = Math.max(left, g.x + g.radius);
    }
    c.rect(left, 365, Math.max(0, 960 - left), 134);
    c.clip();
    for (let j = 0; j < 5; j++) {
      const x = j * 285 - loop(offset, 285);
      line(ink, 27, x - 105, 413, x, 490, x + 110, 406);
      box(x - 20, 402, 40, 109, '#382638', 3, ink);
      line('#916461', 5, x - 9, 415, x - 9, 483);
      for (let h = 0; h < 3; h++) line('#a0876c', 5, x - 21, 449 + h * 7, x + 21, 446 + h * 7);
    }
    box(-10, 383, 980, 46, '#472835', 0, ink, 4);
    for (let j = 0; j < 15; j++) {
      const x = j * 76 - loop(offset, 76);
      poly(p[7], [x + 11, 368, x + 79, 368, x + 76, 392, x - 1, 392], ink, 3);
      line('#ffdf9fb3', 3, x + 10, 387, x + 70, 387);
      line('#38233683', 2, x + 16, 376, x + 31, 376, x + 36, 380, x + 56, 380);
      box(x, 392, 76, 22, '#79504b', 2, ink, 3);
      line('#b16d55', 3, x + 3, 395, x + 71, 395);
      oval(x + 10, 402, 3, 3, '#201933', null);
      oval(x + 63, 402, 3, 3, '#201933', null);
    }
    c.restore();
    for (const g of gaps) {
      for (const d of [-1, 1]) {
        at(g.x + d * (g.radius + 20), 390, 1, 0, () => {
          box(-20, -21, 40, 46, '#efa938', 2, ink);
          for (const a of [-15, 5]) line(ink, 9, a, -16, a + 14, 19);
        });
      }
      light(c, g.x, 438, 80, '#38d5ef83');
      for (let j = -1; j <= 1; j++) oval(g.x + 24 * j, 433 + sin(t * 6 + j) * 6, 7, 4, ice, null);
    }
    for (let j = 0; j < 3; j++) {
      const base = 467 + j * 25;
      c.beginPath();
      c.moveTo(0, 540);
      for (let i = -1; i <= 26; i++) {
        const u = i * 40,
          v = base + sin(i * 1.4 + t * (1.6 + j) + offset * 0.012) * 6;
        c.lineTo(u, v);
      }
      c.lineTo(980, 540);
      c.fillStyle = ['#173563', '#11234b', '#0a1131'][j];
      c.fill();
      c.strokeStyle = ['#4686aa', '#275482', '#1d365e'][j];
      c.lineWidth = 3;
      c.stroke();
    }
    for (let i = 0; i < 22; i++) {
      const x = loop(319 * i - offset * 1.08, 1040) - 40;
      const v = 475 + ((i * 17) % 60) + sin(t * 3 + i) * 5;
      line('#5ed8ff68', 2.5, x, v, x + 9 + (i % 3) * 9, v);
    }
  }

  // The cone's footprint matches the contact test rather than the centre of the sentry.
  function beam(o, x, y, t) {
    const { x: target, radius: r, failed } = o;
    const hue = failed ? red : amber;
    poly(
      gradient(c, y, deckY, hue + 'ec', hue + '4a', hue + '8c'),
      [x - 9, y, x + 8, y, target + r, deckY, target - r, deckY],
      null,
    );
    for (const side of [-1, 1]) line(hue + 'c8', 3, x + 8 * side, y, target + side * r, deckY);
    oval(target, deckY, r, 10, hue + 'a6', hue, 3);
    light(c, target, deckY, 110, hue + '70');
    if (!calm)
      for (let j = 0; j < 12; j++) {
        const u = loop(j * 0.417 + t * 0.47, 1);
        oval(x + u * (target - x + r * sin(j * 13) * 0.8), y + u * (deckY - y), 1.8, 1.8, white, null);
      }
    lamp(x, y, hue, 66);
  }
  function drone(o, t, z = 1) {
    const x = o.x + 113 + sin(3 * t) * 61,
      y = 119 + 10 * sin(t * 4.4);
    beam(o, x, y + 22 * z, t);
    at(x, y, z, sin(t * 2.1) * 0.064, () => {
      for (const d of [-1, 1]) {
        line(ink, 9, d * 25, -4, d * 54, -7, d * 54, -18);
        oval(d * 54, -20, 20 + 10 * sin(t * 56), 4, '#aceaffb7', ink, 2);
        box(d * 54 - 10, -14, 20, 19, '#50659a', 6, ink, 3);
        line(ice, 3, d * 54 - 5, 1, d * 54 + 5, 1);
      }
      box(-16, 6, 32, 25, '#283c62', 12, ink);
      oval(-4, 24, 11, 7, amber, ink, 3);
      box(-37, -22, 74, 40, '#939dc7', 17, ink);
      box(-33, -18, 59, 31, '#e6f6fc', 14, null);
      box(-34, -15, 57, 25, '#162445', 13, ink, 3);
      oval(-12, -3, 9, 9, red, null);
      oval(-14, -5, 4, 4, white, null);
      lamp(-11, -3, red, 31);
      line('#ffba31', 4, 30, -9, 30, 2);
      box(-8, -33, 17, 11, red, 4, ink, 3);
    });
  }
  function guard(o, t) {
    const x = o.x + 152,
      y = deckY - 9,
      swing = sin(t * 8);
    oval(x, y, 45, 9, ink + '88', null);
    at(x, y, 1, 0, () => {
      for (const d of [1, -1]) {
        const v = Math.max(0, swing * d);
        line(ink, 19, d * 12, -35, d * 12 + 13 * swing, -9 - v * 6);
        box(d * 12 + 13 * swing - 18, -14 - v * 6, 29, 13, '#34406d', 6, ink, 4);
      }
    });
    const h = -Math.abs(swing) * 3;
    at(x, y + h, 1, 0, () => {
      line(ink, 14, 19, -58, 33, -39);
      oval(33, -37, 9, 9, '#342950', ink, 3);
      box(-26, -76, 52, 52, '#394783', 13);
      box(-25, -65, 11, 32, '#ef9c29', 3, null);
      box(7, -65, 11, 32, '#ef9c29', 3, null);
      line(amber, 7, -23, -42, 22, -42);
      line(ink, 7, -22, -29, 23, -29);
      box(13, -37, 13, 16, '#334875', 2, ink, 3);
      // A masked raccoon in a harbour patrol uniform.
      poly('#9292a9', [-26, -89, -37, -115, -11, -105, 17, -110, 32, -118, 28, -86]);
      oval(-4, -87, 38, 30, '#a1aed0', ink);
      path(c, 'M-40 -92 Q-33 -109 -15 -98 Q16 -109 29 -86 Q18 -63 -13 -77 Q-27 -66 -40 -84Z', ink, null);
      oval(-24, -87, 4.5, 7, white, null);
      oval(0, -87, 4.5, 7, white, null);
      oval(-31, -75, 17, 10, '#f8edd9', ink, 3);
      oval(-41, -80, 7, 5, ink, null);
      path(c, 'M-36 -103 Q-56 -124 -16 -132 Q31 -142 35 -115 L22 -101Z', '#344584', ink);
      path(c, 'M-52 -100 Q-44 -111 20 -107 Q10 -95 -52 -100Z', '#192145', ink, 3);
      line(amber, 3, -33, -110, 16, -110);
      star(-10, -120, 10, amber, 5, 0, ink);
      line('#172147', 16, -14, -56, -41, -58);
      box(-59, -68, 35, 15, '#7887a7', 4, ink, 3);
      poly('#3b446d', [-55, -70, -72, -72, -72, -46, -55, -52], ink, 3);
      oval(-39, -55, 10, 9, '#343958', ink, 3);
    });
    beam(o, x - 71, y - 58 + h, t);
  }
  function dog(x, t, z = 1, alarm = false) {
    const k = sin(t * 17),
      h = Math.abs(k) * 7,
      fur = '#c57232',
      tan = '#ffb355';
    at(x, deckY, z, 0, () => {
      oval(3, -4, 54 - h, 6, ink + '83', null);
      for (const d of [1, -1])
        for (const side of [-1, 1]) {
          const a = d * side * k * 15 + side * 22,
            y = -9 - h - Math.max(0, d * k * 4);
          line(ink, 15, side * 22, -24 - h, a, y);
          line(d === 1 ? fur : tan, 8, side * 22, -24 - h, a, y);
          oval(a - 1, y, 9, 6, d === 1 ? fur : '#ffdf95', ink, 3);
        }
      at(0, -h, 1, 0, () => {
        at(32, -33, 1, 0.25 * k, () => {
          path(c, 'M-2 -7 Q17 -5 25 -27 Q40 -3 5 6Z', fur, ink);
        });
        oval(8, -32, 35, 20, tan);
        box(-19, -52, 46, 36, '#2d477a', 9);
        line('#ffda42', 6, 18, -46, 18, -24);
        line('#d5f2ff', 2, 18, -46, 18, -24);
        star(3, -35, 8, amber, 5, 0, null);
        line(ink, 12, -27, -46, -18, -24);
        line('#ed364b', 6, -27, -46, -18, -24);
        oval(-22, -25, 6, 6, '#ffdd40', ink, 2);
        at(-27, -50, 1, -0.055 + 0.08 * k, () => {
          poly('#5d392c', [-19, -13, -21, -38, 0, -22, 22, -34, 17, 2]);
          oval(-4, -1, 28, 25, '#684038');
          path(c, 'M-28 8 Q-28 -17 -17 -16 Q-9 -15 -5 0 Q12 6 16 -6 Q20 26 -11 22Z', tan, null);
          oval(-14, -3, 6, 8, ink, null);
          oval(-16, -6, 2.5, 2.5, white, null);
          line(ink, 4, -21, -15, -10, -10);
          oval(-19, 15, 14, 10, ink, null);
          oval(-22, 19, 8, 6, '#ff6075', null);
          poly(white, [-14, 8, -9, 10, -14, 16], null);
          oval(-28, 7, 15, 10, '#ffe1a2', ink, 3);
          oval(-39, 3, 7, 6, ink, null);
          path(c, 'M3 -20 Q32 -28 23 -11 Q8 17 4 -9Z', '#422a30', ink, 3);
          line('#9b5f36', 3, 11, -14, 16, -15);
        });
      });
      if (alarm || k > 0.1)
        for (let j = -1; j <= 1; j++) line(amber, 4, -77, -40 - h + j * 7, -86, -40 - h + j * 14);
    });
  }
  function laser(o, t) {
    const high = o.kind === 'high',
      x = o.x,
      y = deckY - (high ? 83 : 39),
      w = o.radius;
    for (const d of [-1, 1]) {
      const v = x + w * d;
      box(v - 8, y, 16, deckY - y, '#374270', 3, ink);
      box(v - 17, deckY - 14, 34, 15, '#ffac33', 4, ink);
      line(ink, 5, v - 5, deckY - 12, v + 3, deckY - 2);
      box(v - 14, y - 18, 28, 35, '#8593ae', 6, ink);
      box(v - 9, y - 12, 18, 23, '#53173a', 4, ink, 2);
      lamp(v, y, red, 45);
    }
    line(red + '50', 26, x - w, y, x + w, y);
    line(red, 13, x - w, y, x + w, y);
    line('#fff7e9', 4.5, x - w, y, x + w, y);
    if (!calm)
      for (let j = 0; j < 3; j++) star(x - w + loop(29 * j + t * 125, 2 * w), y, 8, white, 4, t * 4, null);
  }
  function key(d, x, y, z, bright) {
    d.at(x, y, z, 0.65, () => {
      const color = bright ? '#5dfcff' : '#56639b';
      d.line(ink, 19, 0, -6, 0, 24);
      d.line(ink, 11, 0, 13, 11, 13, 11, 23, 0, 23);
      d.line(color, 10, 0, -6, 0, 24);
      d.line(color, 6, 0, 13, 11, 13, 11, 23, 0, 23);
      d.oval(0, -9, 17, 17, color, ink, 3);
      d.oval(0, -9, 7, 7, '#2357a2', ink, 2.5);
      if (bright) d.line(white, 3, -12, -11, -8, -17, -3, -20);
    });
  }

  function disguise(s, t) {
    const age = s.n - s.boxStart;
    f.at(s.x, deckY - 3, 1, calm ? 0 : 0.036 * sin(t * 21), () => {
      const run = sin(t * 21);
      for (const d of [-1, 1]) f.oval(d * (20 + run * 9), -5 - 5 * d * run, 13, 6, '#ffb63e', ink, 3);
      f.box(-49, -62, 98, 52, '#d28143', 4, ink, 5);
      f.box(-42, -51, 84, 33, '#ffbf68', 2, null);
      f.line('#834726', 6, -36, -20, 32, -53);
      f.box(-31, -49, 74, 23, ink, 10, ink, 2);
      for (const x of [5, 28]) f.oval(x, -37, 5, 7, white, null);
      f.at(
        0,
        -61 - (calm ? 0 : Math.max(0, 1 - age / 9) * 36),
        1,
        calm ? 0 : -Math.max(0, 1 - age / 9) * 0.28,
        () => {
          f.box(-55, -12, 110, 17, '#ffb650', 4, ink, 4);
          f.line('#ffe59a', 4, -48, -8, 47, -8);
          f.box(-21, -12, 18, 15, '#faedb5', 2, null);
        },
      );
      f.line(ink, 10, -37, 5, 37, 5);
      f.line(purple, 5, -36, 5, -36 + (72 * s.cover) / coverTime, 5);
    });
  }
  function hero(s, t, poster) {
    const hit = s.n - s.stumbled,
      landing = s.n - s.landed;
    const h = poster ? 0 : s.height || 0;
    const trip = !calm && hit >= 0 && hit < 23 ? sin((PI * hit) / 23) : 0;
    const stretch = calm || poster ? 0 : Math.max(0, 1 - landing / 8) * 0.18;
    const x = s.x - 23 * trip,
      y =
        s.y +
        trip * (s.splash ? 68 : -40) +
        stretch * 33 -
        (calm || poster || s.air ? 0 : Math.abs(sin(t * 20)) * 5);
    const deg = poster ? 10 : trip ? -31 * trip : s.air ? 26 * (s.air / jumpTime - 0.5) : 6 + sin(20 * t) * 2;
    const opacity = s.hidden
      ? 0
      : s.cooldown && hit >= 0 && hit < 50 && !calm
        ? 0.6 + 0.35 * cos(hit * 0.43)
        : 1;
    oval(s.x, deckY - 2, (poster ? 92 : 48) - h * 0.13, poster ? 14 : 8, ink + '82', null);
    if (!calm && !poster) {
      for (let j = 0; j < 6; j++) {
        const phase = loop(t * 3.6 + j * 0.68, 1);
        const v = s.feet - j * 8 - 8;
        line('#c7f5ff83', 2.5, x - 45 - phase * 42, v, x - 64 - phase * 62, v);
        if (!s.air)
          oval(
            x - 30 - phase * 90,
            deckY - phase * phase * 29,
            2 + (1 - phase) * 6,
            2 + (1 - phase) * 4,
            '#e4faff8a',
            null,
          );
      }
    }
    if (s.shield) {
      const r = 67 + 3 * sin(t * 5);
      light(c, x, y, 107, '#33efffb1');
      f.oval(x, y, r, r, '#4ddcff1a', '#78fff6', 4);
      f.line(white, 5, x + 22, y - r + 9, x + 36, y - r + 16, x + 45, y - r + 25);
    }
    pilot.style.cssText =
      'width:' +
      s.size / 9.6 +
      '%;left:' +
      x / 9.6 +
      '%;top:' +
      y / 5.4 +
      '%;transform:translate(-50%,-50%) rotate(' +
      deg +
      'deg) scale(' +
      (1 + stretch) +
      ',' +
      (1 - stretch) +
      ');opacity:' +
      opacity +
      ';--stride:' +
      (0.31 - 0.03 * s.zone) +
      's';
    pilot.classList.toggle('jog', !poster && !s.air && !s.hidden && !calm);
    if (s.hidden) disguise(s, t);
    if (!calm && s.splash && hit < 26) {
      for (let i = 0; i < 14; i++) {
        const u = hit / 26,
          d = i % 2 === 0 ? -1 : 1;
        f.oval(
          s.x + d * (10 + u * (i * 6 + 20)),
          deckY + 20 + 68 * u * u - sin(u * PI) * (39 + i * 6),
          6 - 4 * u,
          10 - 5 * u,
          i % 3 ? ice : white,
          null,
        );
      }
    }
  }
  function hint(s) {
    const cue = pierCue(s);
    if (!cue || cue.safe) return;
    const { o, progress, ready, action } = cue;
    const color = o.cover ? purple : mint;
    const x = Math.min(856, Math.max(373, o.x)),
      y = o.kind === 'beam' ? 196 : 117;

    f.at(x, y, ready && !calm ? 1.03 + 0.03 * sin(s.t * 19) : 1, 0, () => {
      if (ready) light(fg, 0, 0, 130, color + '80');
      f.box(-87, -29, 174, 58, ready ? color : '#191945eb', 22, ink, 5);
      f.box(-81, -23, 162, 46, null, 16, ready ? white : color, 2);
      const d = o.cover ? 1 : -1,
        col = ready ? ink : color;
      for (const j of [-1, 1]) f.line(col, 6, -65, j * 6 - d * 4, -53, j * 6 + d * 4, -41, j * 6 - d * 4);
      fg.fillStyle = col;
      fg.textAlign = 'center';
      fg.textBaseline = 'middle';
      fg.font = 'bold 29px "Lilita One", sans-serif';
      fg.fillText((ready ? action : alerts[o.kind]).toUpperCase(), 18, 2, 99);
      if (!ready) {
        f.line(ink, 10, -64, 29, 64, 29);
        f.line(color, 6, -63, 29, -63 + 126 * progress, 29);
      }
    });
  }
  function hud(s) {
    coinBank(fg, f, s);
    f.box(775, 16, 168, 53, '#131d45e8', 22, white, 3);
    for (let i = 0; i < 3; i++) key(f, 805 + i * 42, 42, 0.65, i < s.keys % 3);
    f.poly(
      s.shield ? ice : '#455581',
      [895, 32, 911, 27, 927, 32, 925, 48, 911, 59, 897, 48],
      s.shield ? white : ink,
      3,
    );
    f.line(ink, 4, 905, 42, 910, 47, 918, 37);
    const age = s.n - s.entered;
    f.box(329, 16, 302, 48, '#0f1234dd', 22, age < 85 ? amber : '#99cfff', 2);
    for (let i = 0; i < 4; i++)
      f.box(349 + 9 * i, 50 - 6 * (i + 1), 6, 6 * (i + 1), i <= s.zone ? amber : '#4e587f', 2, null);
    f.label(500, 42, pierZones[s.zone], age < 85 ? gold : white, 28);
    if (s.chain >= 2 && !events.some((e) => e.sound === 'pierRecord')) {
      const pulse = s.n - s.clearedAt;
      f.label(
        480,
        481,
        s.chain + ' clean',
        s.chain >= 5 ? gold : white,
        calm ? 32 : 32 + Math.max(0, 10 - pulse),
      );
    }
    hint(s);
    for (const e of events) {
      const u = s.n - e.n;
      if (e.sound === 'pierRecord') {
        sparks(f, e.x, e.y, u, gold, calm);
        f.label(480, 477, 'New best!', gold, 35);
        continue;
      }
      const hurt = e.sound === 'low',
        prize = ['dockKey', 'pierShield', 'repairArc', 'shieldPop'].includes(e.sound);
      if (prize || hurt || e.sound === 'token')
        sparks(f, e.x, e.y, u, hurt ? (s.splash ? ice : red) : prize ? ice : gold, calm);
      if (e.label && e.sound !== 'pierZone' && u < 35) {
        fg.save();
        fg.globalAlpha = Math.min(1, (35 - u) / 10);
        f.label(204, 126 - (calm ? 0 : u), e.label, hurt ? '#ff977a' : prize ? ice : gold, 33);
        fg.restore();
      }
    }
    const hit = s.n - s.stumbled;
    if (!calm && hit < 19) {
      fg.save();
      fg.globalAlpha = 0.5 * (1 - hit / 19);
      fg.fillStyle = gradient(fg, 0, 540, red, red + '00', red + '00', red);
      fg.fillRect(0, 0, 960, 540);
      fg.restore();
    }
  }
  // The old best is painted on the fascia below the running lane, so it
  // cannot be mistaken for another hazard even when it falls in a gap.
  function record(s, best) {
    if (!best) return;
    const x = s.x + best * 20 - s.scroll;
    if (x < -110 || x > 1070) return;
    at(x, 414, 1, 0, () => {
      poly(gold, [-10, -18, 0, -30, 10, -18], ink, 3);
      box(-95, -19, 190, 38, '#362754', 9, gold, 3);
      star(-71, 0, 13, gold, 5, 0, null);
      b.label(10, 2, 'Best ' + best + ' m', white, 24);
    });
  }
  function reaction(o, n) {
    if (!['dog', 'beam', 'guard'].includes(o.kind)) return;
    const passed = n - o.at;
    if (passed < 0 || passed > 31 || (!o.failed && !o.done)) return;
    const x = o.x + (o.kind === 'guard' ? 188 : o.kind === 'beam' ? 76 : 26);
    const y = (o.kind === 'guard' ? 200 : o.kind === 'beam' ? 196 : 270) - (calm ? 0 : passed * 0.7);
    f.at(x, y, 1, 0, () => {
      f.oval(0, 0, 19, 19, o.failed ? '#ff627c' : '#ffde76', ink, 3);
      f.label(0, 2, o.failed ? '!' : '?', white, 26);
    });
  }
  function draw(s, best = 0) {
    pulse(events, s.n);
    const t = calm ? 0 : s.t,
      p = blend(shades, s.zone ? s.zone - 1 + Math.min(1, (s.n - s.entered) / 95) : 0);
    fg.clearRect(0, 0, 960, 540);
    skyline(s, p, t, false);
    deck(s, p, t);
    record(s, best);
    for (const o of s.objects) {
      if (o.x > 1080) continue;
      reaction(o, s.n);
      if (o.kind === 'guard') guard(o, t);
      if (o.kind === 'beam') drone(o, t);
      if (o.kind === 'dog') dog(o.x, t, 1, Math.abs(o.x - s.x) < 135);
      if (o.kind === 'high' || o.kind === 'low') laser(o, t);
      if (o.failed || o.done) continue;
      for (const item of o.items) {
        if (item.taken || (item.kind === 'coin' && s.loot >= 24)) continue;
        const x = pickupX(s, o, item),
          y = deckY - item.height;
        if (item.kind === 'key') {
          light(c, x, y, 66, '#51fcffd4');
          key(b, x, y, 1, true);
          star(x + 21, y - 18, 8 + sin(t * 11) * 3, white, 4, 0, null);
        } else coin(c, b, x, y, 0.84, t + item.offset);
      }
    }
    hero(s, t, false);
    hud(s);
  }
  function poster() {
    const s = { n: 0, t: 1, zone: 0, scroll: 0, objects: [], x: 301, y: 279, size: 268, stumbled: -100 };
    const p = shades[0];
    skyline(s, p, 1, true);
    deck(s, p, 1);
    drone({ x: 300, radius: 157 }, 1.35, 1.38);
    dog(705, 1.16, 2.26, true);
    light(c, 516, 213, 73, '#50f6ffbe');
    key(b, 516, 213, 1.45, true);
    hero(s, 0, true);
  }
  return { draw, poster, event: (n, ev) => pulse(events, n, ev) };
}
