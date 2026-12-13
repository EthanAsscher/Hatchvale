// In wave coordinates y is the board's waterline. The same curve feeds
// steering, the foam collision boundary and both painted halves of the tube.
const clamp = (v, a, b) => Math.max(a, Math.min(v, b));
export const surfStage = (n) => Math.min(2, Math.floor(n / 750));
export const crest = (x, t) =>
  198 + 21 * Math.sin(x * 0.008 + t * 2.25) + 8 * Math.sin(x * 0.019 + t * 3.5) + 11 * Math.sin(t * 1.8);
export const curl = (n) =>
  158 + 0.077 * n + (82 + 0.025 * n) * Math.sin(n * 0.026) + 34 * Math.sin(n * 0.053 + 0.6);
export const foamEdge = (lip, y) => lip + 105 * ((y - 363) / 162) ** 2;
export const barrelWidth = (stage) => 202 - 19 * stage;
// The pocket breathes with each set. The board, camera and lip all use this width.
export const pocket = (n) => barrelWidth(surfStage(n)) + 24 * Math.sin(n * 0.039) + 9 * Math.sin(n * 0.015);
export const surfAir = 57,
  spinTicks = 21;
export function putIn(s, rand) {
  Object.assign(s, {
    x: 602,
    y: 355,
    tx: 602,
    ty: 355,
    size: 114,
    surfTaps: 0,
    air: 0,
    rot: null,
    rotations: 0,
    dist: 0,
    pace: 1,
    pump: 0,
    drops: 0,
    dropAt: -100,
    climbed: false,
    zoom: 1,
    lookX: 480,
    lookY: 270,
    flow: 0,
    bestSpeed: 0,
    stun: 0,
    lip: curl(0),
    barrel: false,
    tubeTricks: 0,
    tube: 0,
    maxTube: 0,
    deep: 0,
    foam: 0,
    armed: true,
    loot: 0,
    tricks: 0,
    doubles: 0,
    escapes: 0,
    sharkJumps: 0,
    landed: -100,
    wake: [],
    sharks: [],
    hitText: '',
    previous: '',
  });
  for (const [i, time] of [245, 528, 795, 1056, 1316, 1544, 1748, 1944, 2148].entries()) {
    const at = time + Math.round(rand(s) * 16 - 8);
    const stage = surfStage(at);
    s.sharks.push({ at, warn: at - [90, 72, 54][stage], range: 71 + stage * 12, dir: i % 2 ? 1 : -1 });
  }
  for (const [i, t] of [116, 382, 646, 919, 1183, 1420, 1638, 2050].entries()) {
    const y = [348, 263, 114, 379, 256, 114, 344, 257][i];
    const speed = 5.3 + surfStage(t) * 1.21;
    const sign = rand(s) < 0.5 ? -1 : 1;
    for (const j of [-1, 0, 1])
      s.objects.push({
        kind: 'doubloon',
        home: t + j * 13,
        high: y < 200,
        base: y + (y < 200 ? 27 * j * j : sign * j * 36),
        speed,
        x: 600 + (t + j * 13) * speed,
        y,
      });
  }
}
function reward(s, name, points, sound) {
  s.raw += points;
  s.fx.push({ sound, name, pts: points, x: s.x, y: s.y });
}
function fall(s, bonk, text) {
  if (s.cooldown) return;
  bonk(s, text);
  s.hitText = text;
  s.cooldown = 71;
  s.stun = 31;
  s.air = 0;
  s.pump = 0;
  s.climbed = false;
  s.rot = null;
  s.rotations = 0;
  s.vx = s.vy = 0;
  s.foam = s.tube = 0;
  s.barrel = false;
  s.wake = [];
  s.armed = true;
  s.angle = 0;
}
function spin(s) {
  if (s.rot || s.rotations >= 2) return;
  const dir = s.vx < -93 ? -1 : s.vx > 93 ? 1 : 0;
  s.rot = { at: s.n, dir, name: dir === 0 ? 'Shove-it' : dir === 1 ? 'Front flip' : 'Backflip' };
  s.fx.push({ sound: 'surfSpin', amount: s.rotations });
}
function jump(s) {
  s.air = 1;
  s.rotations = 0;
  s.rot = null;
  s.armed = false;
  s.take = s.y;
  s.apex = clamp(127 - (s.pace - 1) * 36 + (s.y - 327) * 0.085, 97, 148);
  s.climbed = false;
  s.fromTube = s.tube >= 50;
  s.tx = clamp(s.tx, 72, 886);
  if (s.ty < 245) s.ty = 296;
  s.fx.push({ sound: 'takeoff', x: s.x, y: s.y });
}
function flight(s, bonk) {
  if (s.air === surfAir) {
    if (s.rot) return fall(s, bonk, 'Late trick!');
    s.air = 0;
    s.y = crest(s.x, s.t) + 62;
    s.vy = 80;
    s.landed = s.n;
    if (s.rotations) {
      const dbl = s.rotations === 2;
      s.tricks += s.rotations;
      if (dbl) s.doubles++;
      if (s.fromTube) s.tubeTricks++;
      reward(
        s,
        s.fromTube ? 'Barrel trick!' : dbl ? 'Double!' : s.lastName,
        dbl ? 300 : s.previous === s.lastName ? 80 : 135,
        'rideOut',
      );
      s.previous = s.lastName;
    } else s.fx.push({ sound: 'spray', x: s.x, y: s.y });
    s.rotations = 0;
    return;
  }
  if (s.surfTaps) spin(s);
  const f = s.air / surfAir;
  const touch = crest(s.x, s.t) + 62;
  const apex = s.apex;
  const dy = (f < 0.5 ? s.take : touch) - apex;
  s.y = apex + dy * (2 * f - 1) ** 2;
  s.angle = 34 * (2 * f - 1);
}
function ride(s, bonk) {
  const n = s.n;
  // Falling down the face accelerates the board. Cutting back up scrubs speed.
  const rail = s.y - crest(s.x, s.t);
  const target =
    0.97 +
    0.39 * clamp(s.vy / 411, -1, 1) +
    (s.barrel ? 0.21 : 0) -
    (s.y > 410 ? 0.31 : 0) +
    (rail < 63 ? 0.1 : 0) +
    (s.pump ? 0.44 : 0);
  if (!s.air) s.pace += (target - s.pace) * 0.081;
  if (s.pump) s.pump--;
  const drive = s.air ? 1 : clamp(s.pace, 0.67, 1.55);
  const planing = (drive - 1) * 225;
  s.vx += (clamp((s.tx - s.x) * 9, -530, 542 * drive) + planing - s.vx) * (s.air ? 0.16 : 0.161);
  s.x = clamp(s.x + s.vx * 0.02, 73, 882);
  if (s.air) {
    s.air++;
    if (s.rot && n - s.rot.at >= spinTicks) {
      s.rotations++;
      s.lastName = s.rot.name;
      s.rot = null;
    }
    flight(s, bonk);
  } else {
    const top = crest(s.x, s.t);
    const gravity = rail < 80 ? 62 : rail > 186 ? -17 : 20;
    s.vy += (clamp((s.ty - s.y) * 9, -411 * drive, 510) + gravity - s.vy) * 0.157;
    s.y = clamp(s.y + s.vy * 0.02, top + 3, 451);
    if (s.ty > top + 45) s.armed = true;
    if (rail < 72 && s.vy < -104) s.climbed = true;
    if (s.climbed && rail > 172) {
      s.climbed = false;
      if (s.vy > 224 && n - s.dropAt > 63 && !s.foam) {
        s.drops++;
        s.pump = 39;
        s.dropAt = n;
        reward(s, 'Power drop!', 65, 'powerDrop');
      }
    }
    s.angle += (s.vy * 0.065 - s.vx * 0.012 - 4 - s.angle) * 0.21;
    const launch = s.armed && s.ty < top - 4 && s.y <= top + 14;
    if ((s.surfTaps || launch) && n - s.landed >= 7 && s.limit - n >= surfAir - 1) {
      jump(s);
      if (s.surfTaps > 1) spin(s);
    }
  }
  if (s.stun) return;
  const dx = s.x - foamEdge(s.lip, s.y);
  const tube = !s.air && dx > 0 && dx < pocket(n);
  if (!s.air && dx <= 0) {
    if (!s.foam) s.fx.push({ sound: 'undertow' });
    if (++s.foam >= 17 - surfStage(n) * 3) return fall(s, bonk, 'Wiped out!');
  } else s.foam = 0;
  s.barrel = tube;
  if (tube) {
    s.tube++;
    s.deep++;
    s.maxTube = Math.max(s.maxTube, s.tube);
    const mult = s.tube >= 100 ? 3 : s.tube >= 50 ? 2 : 1;
    if (s.tube % 12 === 0) s.raw += 18 * mult;
    if (s.tube === 1 || s.tube === 50 || s.tube === 100) s.fx.push({ sound: 'tube', amount: mult });
  } else s.tube = 0;
  if (!s.air) s.wake.unshift({ x: s.x, y: s.y, n, dist: s.dist });
  while (s.wake.length && n - s.wake.at(-1).n > 41) s.wake.pop();
}
export function surfStep(s, bonk) {
  const n = s.n;
  s.flow = (5.9 + surfStage(n) * 1.5) * s.pace;
  s.bestSpeed = Math.max(s.bestSpeed, s.flow);
  s.dist += s.flow;
  s.lip = curl(n);
  if (n === 750 || n === 1500) s.fx.push({ sound: 'swell', round: surfStage(n) });
  if (s.stun) {
    if (!--s.stun) {
      s.x = s.tx = Math.max(601, s.lip + 228);
      s.y = s.ty = 355;
      s.vx = s.vy = 0;
    }
  } else ride(s, bonk);
  // Follow the rider into the barrel and pull back for aerials. Keep the waterline in shot.
  const zoom = s.stun ? 1 : s.air ? 1.015 : s.barrel ? 1.46 : 1.08 + clamp((s.y - 220) / 190, 0, 1) * 0.126;
  s.zoom += (zoom - s.zoom) * 0.086;
  s.lookX += (clamp(s.x + 60 + s.vx * 0.105, 97, 883) - s.lookX) * 0.094;
  s.lookY += (clamp(s.y - 61, 95, 400) - s.lookY) * 0.09;
  s.surfTaps = 0;
  for (const o of s.objects) {
    o.x = 600 + (o.home - n) * o.speed;
    o.y = o.base + 8 * Math.sin(0.12 * n + o.home);
    if (!s.stun && !o.taken && Math.hypot((o.x - s.x) * 0.84, o.y - s.y + 24) < 61) {
      o.taken = true;
      s.loot++;
      s.raw += 30;
      s.fx.push({ sound: 'seaCoin', amount: (s.loot - 1) % 3, x: o.x, y: o.y });
    }
  }
  for (const shark of s.sharks) {
    if (shark.warn === n) {
      shark.x = s.x;
      s.fx.push({ sound: 'fin' });
    }
    if (n === shark.at - 10) s.fx.push({ sound: 'biteWave', x: shark.x, y: 405 });
    if (n < shark.at - 5 || n > shark.at + 6 || shark.hit) continue;
    if (Math.abs(s.x - shark.x) < shark.range) {
      if (s.air && s.y < 211) shark.over = true;
      else {
        shark.hit = true;
        fall(s, bonk, 'Shark bite!');
      }
    }
    if (n === shark.at + 6 && !shark.hit && !s.stun) {
      s.escapes++;
      if (shark.over) s.sharkJumps++;
      reward(
        s,
        shark.over ? 'Shark jump!' : 'Dodged!',
        shark.over ? 155 : 55,
        shark.over ? 'overFin' : 'surfSafe',
      );
    }
  }
  if (n === s.limit && s.lives) s.reason = 'Wave complete!';
}
