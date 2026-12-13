import { livesPerRun } from './adventures.js';

// Positions are relative to the pilot's scoring plane. Every ring has a known
// crossing tick so acceleration, art and server scoring agree at any display rate.
export const gliderPhase = (n) => Math.min(2, Math.floor(n / 700));
export const flightDistance = (n) => n * (5.25 + n * 0.00108);
export const skyAnchor = 215;
export const ringCount = 30;
export const heartChain = 5;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export function launchGlider(s, rand) {
  Object.assign(s, {
    size: 111,
    x: skyAnchor,
    y: 270,
    chain: 0,
    longest: 0,
    perfect: 0,
    centerChain: 0,
    bullseyes: 0,
    misses: 0,
    repairs: 0,
    lastRing: -150,
    lastLift: -100,
    stun: 0,
    edgeTime: 0,
    drift: 0,
    missed: 0,
    tail: [],
    hazards: [],
    dodges: 0,
    nearMisses: 0,
  });
  let last = 270;
  for (let i = 0; i < ringCount; i++) {
    const cross = i < 8 ? 100 + i * 78 : i < 18 ? 720 + (i - 8) * 66 : 1436 + (i - 18) * 56;
    const phase = gliderPhase(cross);
    const side = last < 207 ? 1 : last > 333 ? -1 : rand(s) < 0.5 ? 1 : -1;
    const excursion = (i % 4 === 3 ? 22 : 51) + rand(s) * (40 + phase * 13);
    const base = i === 0 ? 248 : i === 1 ? 181 : Math.round(clamp(last + side * excursion, 150, 390));
    last = base;
    const drift = !phase ? 0 : phase === 1 ? 13 : 23;
    const radius = 119 - 12 * phase;
    // Keep some storm banks as visual boundaries. The moving obstacles have independent crossings.
    const sides = i > 1 && i % 3 === 2 ? [base >= 270 ? -1 : 1] : [];
    const threats = sides.map((dir, j) => ({
      kind: phase && (i + j) % 3 ? 'spark' : 'storm',
      dir,
      offset: radius + 60,
    }));
    s.objects.push({
      kind: 'ring',
      i,
      cross,
      phase,
      base,
      drift,
      shift: rand(s) * Math.PI * 2,
      radius,
      clear: radius - 51,
      threats,
      y: base,
      x: skyAnchor + flightDistance(cross),
    });
  }
  // Zig-zag through clearances placed between the actual moving ring centres.
  // Projecting both endpoints keeps even the last two changes of height reachable.
  const centre = (o) => o.base + o.drift * Math.sin(o.cross * 0.046 + o.shift);
  for (let i = 0; i < ringCount - 1; i++) {
    if (i < 8 ? ![0, 2, 5, 7].includes(i) : i < 18 ? i % 3 === 1 : i % 4 === 0) continue;
    const a = s.objects[i],
      b = s.objects[i + 1],
      cross = (a.cross + b.cross) / 2;
    const mid = (centre(a) + centre(b)) / 2,
      phase = gliderPhase(cross);
    const dir = mid < 234 ? 1 : mid > 326 ? -1 : rand(s) < 0.5 ? -1 : 1;
    const safe = clamp(mid + dir * (75 + phase * 5), 161, 406);
    const kind = ['coil', 'kite', 'spinner', 'coil', 'spinner', 'kite'][s.hazards.length % 6];
    const h = {
      kind,
      cross,
      safe,
      dir,
      phase,
      margin: 64 - 8 * phase,
      mid,
      x: skyAnchor + flightDistance(cross),
    };
    position(h, 0);
    s.hazards.push(h);
  }
}
function position(h, tick) {
  const left = h.cross - tick,
    { dir, phase } = h;
  const dist = flightDistance(h.cross) - flightDistance(tick);
  if (h.kind === 'kite') {
    // A warning path appears before the electric kite sweeps diagonally through it.
    h.x = skyAnchor + dist * 1.29;
    h.y = h.mid + dir * clamp(left, -34, 34) * (2 + phase * 0.42);
  } else {
    h.x = skyAnchor + dist;
    h.y = h.kind === 'coil' ? h.safe + dir * Math.sin(left * 0.057) * (23 + phase * 6) : h.mid - dir * 25;
    h.angle = dir * left * (0.051 + phase * 0.007);
  }
}
function gauntlet(s, bonk) {
  for (const h of s.hazards) {
    const lead = h.cross - s.n;
    position(h, s.n);
    if (lead === 45) s.fx.push({ sound: h.kind === 'kite' ? 'skyDive' : 'skyWarn' });
    if (lead > 14 || lead < -15 || h.hit) continue;
    const dx = s.x - h.x,
      dy = s.y - h.y;
    let remaining;
    if (h.kind === 'coil') remaining = Math.max(Math.abs(dx) - 27, h.margin - Math.abs(dy));
    else if (h.kind === 'kite') remaining = Math.hypot(dx * 0.83, dy) - 57;
    else {
      const along = clamp(dx * Math.cos(h.angle) + dy * Math.sin(h.angle), -75, 75);
      remaining = Math.hypot(dx - along * Math.cos(h.angle), dy - along * Math.sin(h.angle)) - 39;
    }
    if (remaining < 0 && !s.cooldown) {
      h.hit = true;
      hit(s, bonk, { coil: 'Static gate!', kite: 'Storm kite!', spinner: 'Rotor!' }[h.kind], h.dir);
    }
    if (remaining < 15) h.close = true;
    if (lead === -15 && !h.hit && !s.cooldown) {
      s.dodges++;
      if (h.close) {
        s.nearMisses++;
        s.fx.push({ sound: 'skySkim' });
      }
    }
  }
}
function hit(s, bonk, label, dir) {
  if (s.cooldown) return;
  bonk(s, label);
  s.cooldown = 51;
  s.stun = 10;
  s.centerChain = 0;
  s.chain = s.misses = 0;
  s.vy = dir * 180;
}
export function glide(s, bonk) {
  const tick = s.n;
  const phase = gliderPhase(tick);
  if (tick === 700 || tick === 1400) s.fx.push({ sound: 'windShift', round: phase });
  if (s.tap && tick - s.lastLift > 9 && !s.stun) {
    s.lastLift = tick;
    s.fx.push({ sound: 'flap' });
  }
  s.drift = flightDistance(tick);
  if (s.stun) s.stun--;
  else {
    const target = s.down ? -412 : tick < 20 && s.lastLift < 0 ? 0 : 361;
    s.vy += (target - s.vy) * (s.down ? 0.158 : 0.137);
  }
  s.y = clamp(s.y + 0.02 * s.vy, 101, 475);
  if (s.y === 101 || s.y === 475) {
    s.vy = 0;
    s.edgeTime++;
    if (s.edgeTime === 9) s.fx.push({ sound: 'edge' });
    if (s.edgeTime >= 41) {
      hit(s, bonk, 'Turbulence!', s.y === 101 ? 1 : -1);
      s.edgeTime = 0;
    }
  } else s.edgeTime = 0;
  const h = tick - s.hurtAt;
  s.angle += (s.vy * 0.064 - s.angle) * 0.29;
  s.tail.unshift({ x: s.x, y: s.y, d: s.drift });
  if (s.tail.length > 29) s.tail.pop();
  s.x = skyAnchor - (h < 26 ? Math.sin((h / 26) * Math.PI) * 39 : 0);
  gauntlet(s, bonk);
  for (const o of s.objects) {
    o.x = skyAnchor + (flightDistance(o.cross) - s.drift);
    if (o.x > 1120) break;
    o.y = o.base + o.drift * Math.sin(tick * 0.046 + o.shift);
    if (tick !== o.cross) continue;
    const dy = s.y - o.y;
    o.done = true;
    if (Math.abs(dy) <= o.clear) {
      o.won = true;
      s.raw++;
      s.chain++;
      s.misses = 0;
      s.lastRing = tick;
      s.longest = Math.max(s.longest, s.chain);
      o.perfect = Math.abs(dy) <= 22;
      if (o.perfect) {
        s.perfect++;
        s.bullseyes = Math.max(s.bullseyes, ++s.centerChain);
      } else s.centerChain = 0;
      if (s.chain % heartChain === 0 && s.lives < livesPerRun) {
        s.lives++;
        s.repairs++;
        o.repair = true;
      }
      s.fx.push({ sound: 'chime', amount: s.chain, perfect: o.perfect, repair: o.repair });
    } else {
      s.missed++;
      s.centerChain = 0;
      s.chain = 0;
      const impact = o.threats.find((a) => Math.abs(dy - a.dir * a.offset) < (a.kind === 'storm' ? 75 : 67));
      if (impact) hit(s, bonk, impact.kind === 'storm' ? 'Zapped!' : 'Spiked!', -impact.dir);
      else if (++s.misses === 2) hit(s, bonk, 'Two misses!', -Math.sign(dy));
      else s.fx.push({ sound: 'missHoop' });
    }
  }
  s.objects = s.objects.filter((o) => o.x > -140);
}
