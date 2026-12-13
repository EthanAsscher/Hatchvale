import { fishingArt } from './fishingArt.js';
import { pierArt } from './pierArt.js';
import { sledArt } from './sledArt.js';
import { lavaArt } from './lavaArt.js';
import { reefArt } from './reefArt.js';
import { surfArt } from './surfArt.js';
import { expeditionArt } from './expeditionArt.js';
import { isExpedition } from './expeditions.js';
import { lagoon } from './splashArt.js';
import { mineArt } from './mineArt.js';
import { skyArt } from './skyArt.js';
import { grove } from './groveArt.js';
import { adventures } from './adventures.js';
const ink = '#342440',
  white = '#fffdfa',
  gold = '#ffdb35',
  mint = '#69ffd1',
  red = '#ff5f70',
  tau = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos;
export function backdrop(k) {
  if (k === 11 || k === 16) return 'background:#47cfff';
  if (k === 12) return 'background:#0b1034';
  if (k === 3) return 'background:#421432';
  if (k === 10) return 'background:#80beff';
  if (k === 0) return 'background:#292141';
  if (k === 2) return 'background:#166395';
  if (k === 9) return 'background:#30bdd8';
  const name = adventures[k].scene,
    i = +name.at(-1),
    one = name.startsWith('trails');
  return (
    'background-image:url(./' +
    name.slice(0, -1) +
    '.png);background-size:' +
    (one ? '101%' : '202%') +
    ' 202%;background-position:' +
    (one ? 50 : i % 2 ? 99.5 : 0.5) +
    '% ' +
    ((one ? i === 0 : i < 2) ? 0.5 : 99.5) +
    '%'
  );
}
export function brushes(c) {
  c.lineCap = c.lineJoin = 'round';
  function paint(f, stroke, w) {
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  function oval(x, y, rx, ry, f, stroke = ink, w = 4) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    paint(f, stroke, w);
  }
  function box(x, y, a, b, f, r = 8, stroke = ink, w = 4) {
    c.beginPath();
    c.roundRect(x, y, a, b, r);
    paint(f, stroke, w);
  }
  function poly(f, points, stroke = ink, w = 4) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let j = 2; j < points.length; j += 2) c.lineTo(points[j], points[j + 1]);
    if (f) c.closePath();
    paint(f, stroke, w);
  }
  const line = (f, w, ...pts) => poly(null, pts, f, w);
  function at(x, y, scale, rad, draw) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.rotate(rad);
    draw();
    c.restore();
  }
  function glow(col, blur, draw) {
    c.save();
    c.shadowColor = col;
    c.shadowBlur = blur;
    draw();
    c.restore();
  }
  function label(x, y, msg, col = white, size = 30) {
    c.font = size + 'px Lilita, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 7;
    c.strokeStyle = ink;
    c.strokeText(msg, x, y);
    c.fillStyle = col;
    c.fillText(msg, x, y);
  }
  function star(x, y, r, f, arms = 5, phase = 0, stroke = ink) {
    const pts = [];
    for (let i = 0; i < arms * 2; i++) {
      const angle = phase + (i * Math.PI) / arms,
        d = i % 2 ? r * 0.54 : r;
      pts.push(x + sin(angle) * d, y - cos(angle) * d);
    }
    poly(f, pts, stroke, 4);
  }
  function bubble(x, y, r) {
    oval(x, y, r, r, '#81eaff66', '#bcffff', 3);
    oval(x - r * 0.35, y - r * 0.38, r * 0.18, r * 0.11, white, null);
  }
  return {
    at,
    box,
    oval,
    line,
    poly,
    label,
    star,
    glow,
    bubble,
  };
}

function avatar(el, x, y, size, deg = 0, opacity = 1) {
  el.style.cssText =
    'left:' +
    x / 9.6 +
    '%;top:' +
    y / 5.4 +
    '%;width:' +
    size / 9.6 +
    '%;transform:translate(-50%,-50%) rotate(' +
    deg +
    'deg);opacity:' +
    opacity;
}
function depthScene(el, c, calm = false, game = 4, ghosts = []) {
  const layer = document.createElement('canvas');
  layer.className = 'nearRim';
  layer.width = c.canvas.width;
  layer.height = c.canvas.height;
  const front = layer.getContext('2d');
  front.scale(layer.width / 960, layer.height / 540);
  el.querySelector('.pilot').after(layer);
  if (isExpedition(game))
    return expeditionArt(
      c,
      brushes(c),
      front,
      brushes(front),
      el.querySelector('.pilot'),
      calm,
      ghosts,
      game,
    );
  const special = {
    0: mineArt,
    2: reefArt,
    3: lavaArt,
    9: surfArt,
    10: sledArt,
    11: fishingArt,
    12: pierArt,
  }[game];
  if (special) return special(c, brushes(c), front, brushes(front), el.querySelector('.pilot'), calm, ghosts);
  return skyArt(c, brushes(c), front, calm);
}
export function poster(el) {
  const c = el.querySelector('canvas').getContext('2d'),
    k = +el.dataset.poster;
  c.scale(c.canvas.width / 960, c.canvas.height / 540);

  if (isExpedition(k)) return depthScene(el, c, true, k).poster();
  let x = 360,
    y = 269,
    r = 301,
    ang = -8;
  switch (k) {
    case 0:
      return depthScene(el, c, true, 0).poster();
    case 2:
    case 3:
    case 10:
      return depthScene(el, c, true, k).poster();
    case 4:
      x = 364;
      y = 301;
      r = 272;
      ang = -11;
      depthScene(el, c, true).poster();
      break;
    case 5:
      x = 311;
      y = 369;
      r = 277;
      ang = 1;
      grove(c, brushes(c)).poster();
      break;
    case 9:
      return depthScene(el, c, true, 9).poster();
    case 11:
    case 12:
      return depthScene(el, c, true, k).poster();
    case 16:
      return lagoon(c, brushes, true).poster(el);
  }
  avatar(el.querySelector('.pilot'), x, y, r, ang);
}

export function renderer(el, ghosts = []) {
  const c = el.querySelector('canvas').getContext('2d'),
    pilot = el.querySelector('.pilot');
  const { at, label, star } = brushes(c);
  if (+el.dataset.game === 16) {
    const art = lagoon(c, brushes, true);
    return {
      event() {},
      draw(s) {
        art.draw(s.duel, [pilot], s.t, null, s.turnLog, s.turnLog ? s.n - s.at + s.turnLog.duration : 0);
      },
    };
  }
  const fx = [],
    calm = document.body.classList.contains('calm'),
    glider = +el.dataset.game === 4 ? depthScene(el, c, calm) : null,
    tropic = +el.dataset.game === 5 ? grove(c, brushes(c), calm) : null;
  // Give the pet a seat behind the front of the vehicle or basket.
  if ([0, 2, 3, 9, 10, 11, 12].includes(+el.dataset.game))
    return depthScene(el, c, calm, +el.dataset.game, ghosts);
  if (isExpedition(+el.dataset.game)) return depthScene(el, c, calm, +el.dataset.game);
  function draw(s) {
    const { k, x, y, t, size, objects, n } = s;
    c.clearRect(0, 0, 960, 540);
    const running = k === 5 && Math.abs(s.vx) > 40;
    const bounce = calm
      ? 0
      : k === 5
        ? (running ? sin(n * 0.68) * 3 : sin(t * 3) * 1.6) +
          sin(Math.PI * Math.min(1, (n - s.lastCatch) / 11)) * 6
        : k === 4 || k === 2
          ? sin(t * 7) * 3
          : 0;
    const hurt = n - s.hurtAt;
    avatar(
      pilot,
      x,
      y + bounce,
      size,
      s.angle + (hurt < 17 && !calm ? sin(hurt * 0.72) * 12 : 0),
      s.hidden ? 0.36 : s.cooldown && !calm ? 0.72 + 0.23 * cos(hurt * 0.39) : 1,
    );
    pilot.classList.toggle('backwards', k === 5 && s.turn < 0);
    pilot.classList.toggle('jog', running);
    pilot.classList.toggle('effort', k === 4 && s.down);
    pilot.classList.toggle('stagger', hurt < 17);
    if (k === 5) pilot.style.setProperty('--stride', 0.22 + s.cargo * 0.035 + 's');
    switch (k) {
      case 4: {
        const passage = objects.find((o) => Math.abs(o.x - x) < 146 && Math.abs(o.y - y) < o.radius);
        pilot.classList.toggle('through', !!passage);
        pilot.classList.toggle('streak', s.chain >= 5);
        glider.draw(s);
        break;
      }
      case 5:
        tropic.draw(s);
        break;
    }
    if (hurt < 20) {
      c.save();
      c.globalAlpha = calm ? 0.45 : (20 - hurt) / 22;
      c.lineWidth = 18;
      c.strokeStyle = red;
      c.strokeRect(0, 0, 960, 540);
      c.restore();
    }
    for (const p of fx) {
      if (tropic && !p.label) {
        const h = n - p.n,
          f = h / 39;
        if (p.sound === 'missedThrow') tropic.miss(p, h);
        else if (p.sound === 'spill') {
          for (let i = 0; i < p.amount; i++) {
            const a = (i % 2 ? 1 : -1) * (1 + (i % 3) * 0.4);
            at(p.x + f * 116 * a, 343 - 421 * f * (1 - f) + 210 * f * f - i * 5, 0.72, a * f * 6, tropic.nut);
          }
          for (let j = 0; j < 5; j++)
            star(p.x + sin(f * 7 + j * 1.26) * 73, 372 + cos(f * 7 + j * 1.26) * 21, 11 * (1 - f), gold);
        } else if (p.sound === 'catch' && h < 17) {
          for (let i = 0; i < 6; i++)
            star(
              p.x + cos(i * (tau / 6)) * (59 + h * 2),
              312 + sin(i * (tau / 6)) * 28 - h * 3,
              9 - h * 0.5,
              white,
              4,
              f,
              null,
            );
        } else if (p.sound === 'wave' && h < 37) {
          c.globalAlpha = Math.min(1, (38 - h) / 10);
          label(480, 172, p.round === 1 ? 'Faster throws!' : 'Final rush!', gold, 35);
          c.globalAlpha = 1;
        } else if (p.sound === 'full') label(p.x, 281 - h, 'Full!', white, 24);
        continue;
      }
      const f = (n - p.n) / 40;
      c.globalAlpha = 1 - f;
      const u = k === 4 ? 345 : Math.max(106, Math.min(854, p.x)),
        v = k === 5 ? 264 : Math.max(88, p.y - 58);
      label(u, v - 53 * f, p.label, p.sound === 'low' ? '#ff998c' : gold, 30);
      if (p.sound === 'coin')
        for (let j = 0; j < 5; j++)
          star(
            u + cos(j * 1.26) * (40 + f * 56),
            v - 20 * f + sin(j * 1.26) * (15 + f * 44),
            7 * (1 - f),
            gold,
            4,
            t,
            null,
          );
      c.globalAlpha = 1;
    }
  }
  return {
    draw,
    event(n, ev) {
      while (fx.length && fx[0].n < n - 38) fx.shift();
      if (ev?.label || (tropic && ['catch', 'spill', 'wave', 'full', 'missedThrow'].includes(ev?.sound)))
        fx.push({ ...ev, n });
    },
  };
}
