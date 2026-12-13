import { rockX } from './lava.js';

import { LEFT, RIGHT, DUCK, JUMP } from './crystal.js';

// The rival has a separate random stream. Its decisions must never change the course.
// All three difficulties play through the normal input handler and physics.
export function makeRival(seed, level = 1) {
  let rng = seed ^ 0x3cefa1,
    error = 0,
    hesitant = false,
    wait = 0;
  const rand = () => (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296;
  const delay = [8, 4, 2][level],
    miss = [0.28, 0.12, 0.035][level];
  function target(s, send) {
    const n = s.n;
    if (n % 35 === 0) {
      error = (rand() - 0.5) * [112, 55, 18][level];
      hesitant = rand() < miss;
    }
    const reactive = n % delay === 0,
      steer = (x, y = 0) => send(2, x, y),
      tap = (x = 0, y = 0) => send(1, x, y);
    switch (s.k) {
      case 0: {
        const g = s.events[s.next],
          d = g?.at - n;
        let m = 0;
        if (g && d === 49) wait = rand() < miss ? 14 : 0;
        if (d > 0) {
          if (g.kind === 'turn' && d <= 30 - wait) m = (g.dir < 0 ? LEFT : RIGHT) | (level ? DUCK : 0);
          if (g.kind === 'duck' && d <= 12 - wait) m = DUCK;
          if (g.kind === 'jump') {
            if (d === 24 - wait) m = JUMP;
            if (d === 15 && level && !wait) m = [LEFT, JUMP, RIGHT][s.tricks % 3];
          }
          if (level === 2 && d > 100 && !s.air && !s.cooldown && n % 119 === 0) m = JUMP;
          if (level === 2 && s.air === 10 && d > 52) m = RIGHT;
        }
        if (s.mask !== m) steer(m);
        break;
      }
      case 2: {
        if (!reactive) return;
        const target = s.objects.find((q) => !q.bad && q.at + 4 >= n);
        const up = s.y + 6.4 * s.vy > (target?.base ?? 280) + error;
        if (s.stroke < 0 !== up) steer(195, up ? 0 : 270);
        if (
          level &&
          s.objects.some((o) => o.bad && o.at >= n && o.at - n < 10 && Math.abs(o.base - s.y) < 85) &&
          !hesitant
        )
          tap();
        break;
      }
      case 3: {
        const ledge = s.objects.find((o) => o.row === s.top + 1 && !o.alt);
        if (ledge && reactive && (!hesitant || s.top < 2))
          steer(rockX(ledge, n + 6) + (s.top < 2 ? 0 : error));
        if (level && s.second && s.vz < 0 && s.z < (s.top + 1) * 112 && !hesitant) tap();
        break;
      }
      case 4: {
        if (!reactive || hesitant) break;
        const hoop = s.objects.find((o) => !o.done);
        const h = s.hazards.find((h) => h.cross + 4 >= n && h.cross < (hoop?.cross ?? Infinity));
        const up = s.y + s.vy * 0.113 > (h?.safe ?? hoop?.y ?? 270) + error * 0.6;
        if (s.down !== up) send(+up);
        break;
      }
      case 5: {
        if (!reactive || hesitant) break;
        const next = s.objects.find((o) => !o.done && !o.bad && o.y < 445);
        if (s.cargo >= 3 || (s.cargo && (n > 1980 || s.x < 210))) steer(130);
        else if (next) steer(next.target + error);
        break;
      }
      case 6:
        if (reactive && !hesitant) steer(s.spark + error);
        if (!s.lock && s.objects.some((o) => o.kind === 'wheel' && Math.abs(o.x - s.x) < 185) && !hesitant)
          tap();
        break;
      case 7:
        if (!s.jump && n >= wait && (level === 2 ? s.perfectAim : s.aim) && !s.cooldown) {
          if (rand() < miss) wait = n + 12;
          else {
            tap();
            wait = n + 35;
          }
        } else if (!s.jump && n === wait && n > 0 && level === 0) tap();
        break;
      case 9: {
        const group = s.objects.find((c) => c.home >= n - 2 && c.home < n + 64);
        if (group && !group.high && [50, 10].includes(group.home - n)) steer(600, group.base + 24 + error);
        if (
          !hesitant &&
          (s.sharks.some((c) => c.at - n === 28) ||
            (group?.high && group.home - n === 15) ||
            (level && s.air === 4) ||
            (level === 2 && s.air === 27))
        )
          tap(600, 300);
        break;
      }
      case 10: {
        const row = s.objects[s.next];
        if (row) {
          const lead = (row.at - s.distance) / s.speed;
          if (lead < [0.45, 0.74, 1.1][level] && !hesitant && s.desired !== row.lane) steer(row.lane + 1);
          if (!s.air && ['log', 'drift'].includes(row.kind) && lead < 0.38 && !hesitant) tap();
        }
        if ((s.air === 9 && level && !hesitant) || (s.kicker && s.air === 21 && level === 2 && s.spin)) tap();
        break;
      }
      case 11: {
        if (s.phase === 'aim' && n >= wait) {
          tap(level && s.shoal[2] === 11 ? 800 : 376, 270);
          send(0);
          wait = n + 22;
        } else if (s.phase === 'bite' && n - s.since >= delay + (hesitant ? 12 : 0)) tap();
        else if (s.phase === 'reel' && reactive) {
          if (s.down && (s.surge || s.tension > 72)) send(0);
          else if (!s.down && !s.surge && s.tension < 57) tap();
        } else if (s.phase !== 'reel' && s.down) send(0);
        break;
      }
      case 12:
        for (const q of s.objects)
          if (q.at - n === (q.cover ? 35 : 22) && !hesitant && rand() > miss * 0.65) tap(q.cover ? 2 : 1);
        break;
      case 13:
      case 14: {
        const o = s.objects.find((o) => ['fuel', 'air', 'jet'].includes(o.kind) && !o.done);
        if (o && reactive && !hesitant) steer(o.x + error);
        if (!s.lock && n % [146, 85, 55][level] === 0) tap();
        break;
      }
      case 15: {
        const o = s.objects.find((o) => !o.done);
        if (o && reactive && !hesitant) {
          steer(o.x + error);
          if (o.bar && !s.lock && o.at - s.distance < s.speed * 0.4) tap();
        }
        break;
      }
      case 17: {
        if (!reactive || hesitant) break;
        const wall = s.objects.find((o) => o.kind === 'wall' && Math.abs(o.x - s.x) < 230);
        const threat = s.objects.some(
          (o) => o.kind !== 'coin' && !o.wait && Math.hypot(o.x - s.x, o.y - s.y) < 100,
        );
        if (threat && level && !s.lock) tap();
        steer(480 + 330 * Math.cos(s.t * 1.74), wall && level ? wall.y : 270 + 204 * Math.sin(s.t * 1.74));
      }
    }
  }
  return target;
}
