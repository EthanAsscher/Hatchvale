// All six courses run in fixed 20ms steps, including the pickup windows and ability clocks.
export const routes = {
  6: ['Cloudworks', 'Forked Ridge', 'The Tempest'],
  7: ['Lunar Garden', 'Nova Belt', 'Eclipse'],
  13: ['Liftoff', 'Satellite Alley', 'Red Nebula'],
  14: ['Sunlit Reef', 'Blue Chasm', 'Midnight Trench'],
  15: ['Palm Cove', 'Tidal Pass', 'Sunset Strait'],
  17: ['Starlight', 'Prism Pulse', 'Supernova'],
};
export const powers = { 6: 'Jump', 7: 'Launch', 13: 'Boost', 14: 'Sonar', 15: 'Jump', 17: 'Dash' };
export const isExpedition = (k) => Object.hasOwn(routes, k);
export const powerTime = { 6: 42, 7: 30, 13: 210, 14: 230, 15: 48, 17: 150 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const choose = (s, rng, start, end) => start + Math.floor(rng(s) * (end - start + 1));
const fx = (s, sound, label = '', x = s.x, y = s.y, count = 0) =>
  s.fx.push({ sound, label, x, y, amount: count });
function pickup(s, x, y, n = 1) {
  if (s.loot >= 24) return;
  s.loot = Math.min(24, s.loot + n);
  fx(s, 'token', '', x, y, s.loot);
}
const chain = (s) => (s.longest = Math.max(s.longest, ++s.chain));
function hurt(s, bonk, msg) {
  if (s.cooldown) return;
  bonk(s, msg);
  s.chain = 0;
}
function stage(s, index) {
  const zone = clamp(index, 0, 2);
  if (zone === s.zone) return;
  s.zone = zone;
  s.entered = s.n;
  fx(s, 'newRegion', '', 480, 135, zone);
}
function steer(s, speed, accel = 0.46, left = 54, right = 906) {
  const v = clamp((s.tx - s.x) * 0.37, -speed, speed);
  s.vx += (v - s.vx) * accel;
  s.x = clamp(s.x + s.vx, left, right);
  if (Math.abs(s.vx) > 0.8) s.face = Math.sign(s.vx);
  s.angle += (s.vx * 1.04 - s.angle) * 0.2;
}
export function startExpedition(s, rand) {
  Object.assign(s, {
    size: 103,
    loot: 0,
    chain: 0,
    longest: 0,
    perfect: 0,
    blocks: 0,
    hits: 0,
    boost: 0,
    jump: 0,
    lock: 0,
    zone: 0,
    entered: 0,
    face: 1,
    wake: [],
    distance: 0,
    energy: 100,
    ability: 0,
    danger: false,
    charge: 0,
    drift: 0,
    stun: 0,
    clears: 0,
    next: 0,
    lastGood: -100,
  });
  switch (s.k) {
    case 6: {
      s.y = 374;
      s.spark = rand(s) > 0.5 ? 715 : 245;
      s.nextSpark = 0;
      s.next = 70;
      s.size = 117;
      s.floor = 374;
      s.height = 0;
      s.nextWheel = 145;
      s.wheels = s.buffer = s.highVaults = 0;
      s.landAt = s.skidAt = s.flashAt = -100;
      break;
    }
    case 7:
      // Store a continuous ascent in world space. The camera frames the current pair.
      s.planets = [[261, 393, 78]];
      for (const [i, x] of [673, 734, 354, 173, 711, 476, 531, 194, 786, 632, 204, 464].entries()) {
        const gap = [238, 356, 205, 298, 327, 232, 369, 279, 201, 363, 232, 310][i];
        const radius = [68, 49, 91, 54, 86, 44, 64, 85, 56, 75, 51, 94][i];
        const px = x + choose(s, rand, -38, 38);
        const [lastX, lastY, lastR] = s.planets[i];
        // Reserve a clear 320-unit channel between surfaces even at max target drift.
        const clearance = lastR + radius + 320;
        const rise =
          i < 3 ? gap : Math.max(gap, Math.sqrt(Math.max(0, clearance ** 2 - (px - lastX) ** 2)) + 84);
        s.planets.push([px, lastY - rise, radius]);
      }
      s.home = s.planets[0];
      s.to = s.planets[1].slice();
      s.asteroids = 0;
      s.altitude = 0;
      s.phase = -2.53;
      s.orbit = 2.2;
      s.size = 90;
      s.sign = 1;
      s.life = 210;
      s.span = s.life;
      s.perfectAim = false;
      s.drift = s.to[1];
      orbit(s);
      break;
    case 13:
      s.y = 387;
      s.size = 92;
      s.spawn = 1;
      s.lane = 2;
      s.wave = 0;
      break;
    case 14:
      s.y = 159;
      s.size = 102;
      s.spawn = 1;
      s.lane = 2;
      s.wave = 0;
      s.current = 0;
      break;
    case 15: {
      s.y = 385;
      s.size = 105;
      s.speed = 20;
      s.height = 0;
      let lane = 480;
      for (let i = 0; i < 24; i++) {
        const dir = lane < 310 ? 1 : lane > 650 ? -1 : rand(s) < 0.5 ? 1 : -1;
        lane = i === 0 ? 480 : clamp(lane + dir * choose(s, rand, 148, 260), 186, 774);
        s.objects.push({
          lane,
          at: 55 + i * 40,
          index: i,
          w: 137 - 18 * Math.floor(i / 8),
          bar: [3, 7, 10, 14, 17, 20, 22].includes(i),
          sway: i < 8 ? 0 : i < 16 ? 21 : 38,
          phase: rand(s) * 6,
          x: lane,
        });
      }
      break;
    }
    case 17:
      s.size = 89;
      s.next = 44;
      s.nextWall = 400;
      s.nextCoin = 60;
      s.oldX = s.x;
      s.oldY = s.y;
      s.grazes = 0;
  }
}
export function expeditionControl(s, action, x, y) {
  if (action === 1 && x === 0 && y === 0) {
    s.tap = true;
    return;
  }
  if (action !== 2 || s.k === 7 || (s.k !== 17 && y !== 0)) throw Error('Invalid course input.');
  s.tx = x;
  s.ty = y;
}
export function expeditionStep(s, rand, bonk) {
  if (s.lock) s.lock--;
  if (s.boost) s.boost--;
  if (s.stun) s.stun--;
  s.danger = false;
  switch (s.k) {
    case 6:
      storm(s, rand, bonk);
      break;
    case 7:
      hopper(s, rand, bonk);
      break;
    case 13:
      launch(s, rand, bonk);
      break;
    case 14:
      descend(s, rand, bonk);
      break;
    case 15:
      race(s, bonk);
      break;
    case 17:
      arena(s, rand, bonk);
      break;
  }
  s.wake.unshift([s.x, s.y, s.boost]);
  if (s.wake.length > 23) s.wake.pop();
}
function spring(s) {
  if (s.tap && !s.lock) {
    s.lock = powerTime[s.k];
    s.jump = 39;
    s.ability++;
    fx(s, 'vault');
  }
  if (s.jump) s.jump--;
  const u = s.jump / 39;
  s.height = u * (1 - u) * (s.k === 6 ? 469 : 350);
}
function storm(s, rng, bonk) {
  stage(s, Math.floor(s.n / 700));
  if (s.tap) s.buffer = 7;
  const wasAir = s.jump,
    old = s.face;
  s.tap = s.buffer > 0 && !s.lock;
  if (s.tap) s.buffer = 0;
  if (s.buffer) s.buffer--;
  spring(s);
  if (wasAir && !s.jump) {
    s.landAt = s.n;
    fx(s, 'roofLand');
  }
  steer(s, 13.8, s.jump ? 0.39 : 0.56);
  if (!s.jump && s.face !== old && s.n - s.skidAt > 13) {
    s.skidAt = s.n;
    fx(s, 'skid');
  }
  s.y = s.floor - s.height;
  if (s.n === s.next) {
    s.next += [103, 80, 66][s.zone];
    const wait = [55, 45, 38][s.zone];
    const add = (x) => {
      if (!s.objects.some((o) => o.kind === 'bolt' && Math.abs(o.x - x) < 157))
        s.objects.push({ kind: 'bolt', x, wait, left: wait, charged: s.zone > 0 && x === s.x });
    };
    add(s.x);
    if (s.zone && Math.abs(s.x - s.spark) > 222) add(clamp(s.spark + (s.spark > s.x ? 130 : -130), 55, 905));
    if (s.zone === 2) add(s.x > 480 ? 110 : 850);
    fx(s, 'chargeUp');
  }
  if (s.n === s.nextWheel) {
    const dir = s.x > 480 ? 1 : -1;
    const fast = ++s.wheels % 3 === 0;
    s.objects.push({
      kind: 'wheel',
      x: dir > 0 ? -42 : 1002,
      v: dir * (fast ? 11.6 : 8.9) * (1 + 0.115 * s.zone),
      fast,
    });
    s.nextWheel += [207, 169, 132][s.zone];
    fx(s, fast ? 'quickWheel' : 'rollIn');
  }
  for (const o of s.objects) {
    if (o.kind === 'bolt') {
      o.left--;
      if (o.left === 0) {
        if (s.flashAt !== s.n) fx(s, 'thunder', '', o.x, 365);
        s.flashAt = s.n;
        if (Math.abs(s.x - o.x) < 75) hurt(s, bonk, 'Lightning!');
      }
      if (o.left > 0 && o.left < 27 && Math.abs(s.x - o.x) < 80) s.danger = true;
      if (o.left === 14 && Math.abs(s.x - o.x) < 123) fx(s, 'boltTick');
      if (o.left < -14) {
        if (!o.charged || o.left < -(43 + 8 * s.zone)) o.done = true;
        else if (Math.abs(o.x - s.x) < 65 && s.height < 31) {
          hurt(s, bonk, 'Live roof!');
          o.done = true;
        }
      }
    } else {
      o.x += o.v;
      const d = (s.x - o.x) / o.v;
      if (!o.passed && d >= 0 && d < 25 && !s.jump) s.danger = true;
      if (!o.passed && Math.abs(s.x - o.x) < 54 && s.height < 57) {
        o.done = true;
        hurt(s, bonk, 'Shock wheel!');
      } else if (!o.passed && d < 0) {
        o.passed = true;
        s.clears++;
        if (s.height > 96) {
          s.highVaults++;
          pickup(s, s.x, s.y - 45);
          fx(s, 'peakVault', 'High vault!');
        } else fx(s, 'clean', 'Clear!');
      }
      if (o.x < -50 || o.x > 1010) o.done = true;
    }
  }
  s.objects = s.objects.filter((o) => !o.done);
  if (s.n >= s.nextSpark && Math.abs(s.x - s.spark) < 51 && s.height < 73) {
    const x = s.spark;
    s.raw++;
    chain(s);
    pickup(s, x, 333);
    s.lastGood = s.n;
    if (s.chain % 5 === 0 && s.lives < 3) {
      s.lives++;
      fx(s, 'repairArc', '+1 ♥');
    } else fx(s, 'sparkGet', '×' + s.chain, x, 331, s.chain);
    s.spark = x > 480 ? choose(s, rng, 105, 365) : choose(s, rng, 595, 855);
    s.sparkTime = [69, 59, 49][s.zone];
    s.nextSpark = s.n + s.sparkTime;
  }
}
function orbit(s) {
  const [x, y, r] = s.home;
  const bearing = Math.atan2(s.to[1] - y, s.to[0] - x);
  s.error = Math.abs(Math.atan2(Math.sin(s.phase - bearing), Math.cos(s.phase - bearing)));
  s.window = 0.52 - 0.07 * s.zone;
  // A passing rock blocks part of the launch window. Sample the same arc that the player sees.
  const offset = Math.atan2(Math.sin(s.phase - bearing), Math.cos(s.phase - bearing));
  s.guard = s.raw >= 3 && s.raw < 12;
  s.rockOffset = (s.zone === 2 ? 0.315 : 0.19) * Math.sin(s.t * (1.5 + s.zone * 0.64) + s.raw * 1.84);
  s.rockWidth = s.zone === 2 ? 0.135 : 0.11;
  // The coloured arc previews a crossing halfway between the two surfaces.
  // Lock it at launch so a rock cannot drift into an already green jump.
  if (s.guard) {
    const h = (Math.hypot(s.to[0] - x, s.to[1] - y) + r - s.to[2]) / 2;
    const crossing = (angle) => {
      const lateral = angle * 490;
      return [
        x + h * Math.cos(bearing) - lateral * Math.sin(bearing),
        y + h * Math.sin(bearing) + lateral * Math.cos(bearing),
      ];
    };
    s.rock = crossing(s.rockOffset);
    s.crossing = crossing(offset);
  }
  s.blocked = s.guard && s.error <= s.window && Math.abs(offset - s.rockOffset) < s.rockWidth;
  s.aim = s.error <= s.window && !s.blocked;
  s.perfectAim = s.aim && s.error <= 0.21 - 0.022 * s.zone;
  s.x = x + Math.cos(s.phase) * (r + 40);
  s.y = y + Math.sin(s.phase) * (r + 40);
  s.angle = (s.phase * 180) / Math.PI + 90;
  s.face = s.sign;
}
function resetOrbit(s, landed = false) {
  const direction = Math.atan2(s.to[1] - s.home[1], s.to[0] - s.home[0]);
  s.sign = s.zone && s.raw % 3 === 1 ? -1 : 1;
  s.phase = landed ? Math.atan2(s.y - s.home[1], s.x - s.home[0]) : direction - s.sign * 2.75;
  s.orbit = 2.25 + s.zone * 0.35 + s.raw * 0.018;
  s.span = s.life = Math.round((9.5 / s.orbit) * 50);
  orbit(s);
}
function hopper(s, rng, bonk) {
  if (s.jump) {
    const f = 1 - --s.jump / 30;
    if (s.guard && (s.hit || s.collision)) {
      const target = s.collision ? s.rock : s.crossing;
      if (f <= 0.4) {
        s.x = s.from[0] + ((target[0] - s.from[0]) * f) / 0.4;
        s.y = s.from[1] + ((target[1] - s.from[1]) * f) / 0.4;
      } else if (s.hit) {
        const u = (f - 0.4) / 0.6;
        const angle = Math.atan2(target[1] - s.to[1], target[0] - s.to[0]);
        const end = Math.atan2(s.dest[1] - s.to[1], s.dest[0] - s.to[0]);
        const delta = Math.atan2(Math.sin(end - angle), Math.cos(end - angle));
        const radius = s.to[2] + 40;
        const d = radius + (Math.hypot(target[0] - s.to[0], target[1] - s.to[1]) - radius) * (1 - u) ** 3;
        s.x = s.to[0] + Math.cos(angle + delta * u) * d;
        s.y = s.to[1] + Math.sin(angle + delta * u) * d;
      } else {
        const recoil = Math.sin((((f - 0.4) / 0.6) * Math.PI) / 2);
        s.x = target[0] + (s.from[0] - target[0]) * recoil;
        s.y = target[1] + (s.from[1] - target[1]) * recoil;
      }
    } else {
      const arc = Math.sin(Math.PI * f);
      s.x = s.from[0] + (s.dest[0] - s.from[0]) * f + (s.hit ? s.sign * arc * 69 : 0);
      s.y = s.from[1] + (s.dest[1] - s.from[1]) * f - (s.hit ? 55 : s.collision ? 0 : 89) * arc;
    }
    if (s.hit) s.altitude = Math.round(s.planets[0][1] - s.home[1] + (s.home[1] - s.to[1]) * f);
    s.angle += s.sign * 12;
    if (!s.jump) {
      if (s.hit) {
        s.home = s.to;
        s.planets[s.raw + 1] = s.to;
        if (s.guard) s.asteroids++;
        s.raw++;
        chain(s);
        if (s.direct) s.perfect++;
        pickup(s, s.x, s.y, s.direct ? 2 : 1);
        fx(s, 'orbitWin', s.direct ? 'Bullseye!' : 'Landed!', s.x, s.y, s.chain);
        if (s.raw === 12) {
          s.reason = 'Constellation complete';
          s.ended = true;
          fx(s, 'routeWin');
          return;
        }
        stage(s, Math.floor(s.raw / 4));
        s.to = s.planets[s.raw + 1].slice();
        s.drift = s.to[1];
      } else {
        hurt(s, bonk, s.collision ? 'Asteroid!' : 'Missed orbit');
        s.cooldown = 18;
      }
      resetOrbit(s, s.hit);
    }
    return;
  }
  // Evaluate a tap against the last visible aiming cone before advancing it.
  if (s.tap && !s.cooldown) {
    s.jump = 30;
    s.from = [s.x, s.y];
    s.hit = s.aim;
    s.collision = s.blocked;
    s.direct = s.perfectAim;
    const angle = Math.atan2(s.to[1] - s.home[1], s.to[0] - s.home[0]);
    // Follow the far arc onto the outside of the destination. Carry the arrival angle into the next orbit.
    s.dest = s.hit
      ? [s.to[0] + Math.cos(angle) * (s.to[2] + 40), s.to[1] + Math.sin(angle) * (s.to[2] + 40)]
      : s.collision
        ? s.rock
        : [s.x + 485 * Math.cos(s.phase), s.y + 485 * Math.sin(s.phase)];
    fx(s, 'launchArc');
    return;
  }
  s.to[1] = s.drift + s.zone * 21 * Math.sin(s.t * 1.8);
  const open = s.aim;
  s.phase += s.sign * s.orbit * 0.02;
  orbit(s);
  if (!open && s.aim && !s.cooldown) fx(s, 'arcReady');
  s.danger = --s.life < 49;
  if (!s.life) {
    hurt(s, bonk, 'Orbit lost');
    s.cooldown = 18;
    resetOrbit(s);
  }
}
const laneX = (i) => 146 + 167 * i;
function nextLane(s, rng) {
  const choices = [0, 1, 2, 3, 4].filter((j) => j !== s.lane && Math.abs(s.lane - j) <= (s.zone ? 2 : 1));
  s.lane = choices[choose(s, rng, 0, choices.length - 1)];
  s.wave++;
}
function resource(s, amount) {
  s.energy = Math.min(100, s.energy + amount);
  s.lastGood = s.n;
  s.hits++;
  chain(s);
  s.lock = Math.max(0, s.lock - 16);
  pickup(s, s.x, s.y);
}
function finishFuel(s) {
  s.raw = Math.floor(s.distance);
  if (s.energy <= 0 && s.lives) {
    s.ended = true;
    s.reason = s.k === 13 ? 'Out of fuel' : 'Out of air';
  }
  s.danger = s.energy < 24;
}
function launch(s, rng, bonk) {
  stage(s, Math.floor(s.n / 690));
  if (s.tap && !s.lock) {
    s.boost = 52;
    s.lock = powerTime[13];
    s.ability++;
    fx(s, 'burn');
  }
  steer(s, s.boost ? 18.5 : 14.3);
  s.speed = 29 + Math.min(44, s.t * 0.53) + (s.boost ? 25 : 0);
  s.distance += s.speed * 0.02;
  s.energy = Math.max(
    0,
    s.energy - (s.boost ? 0 : 0.118 + s.zone * 0.03 + Math.min(0.47, Math.max(0, s.t - 28) * 0.005)),
  );
  if (s.n === s.spawn) {
    nextLane(s, rng);
    const lane = laneX(s.lane),
      delay = Math.max(34, 69 - s.zone * 11 - Math.floor(s.t / 7));
    s.spawn += delay;
    const speed = 5.2 + 1.14 * s.zone + Math.min(3, s.t * 0.041);
    const add = (kind, x) => s.objects.push({ kind, x, y: -68, v: speed, phase: rng(s) * 6 });
    add('fuel', lane);
    if (s.zone && s.wave % 4 === 0) add('laser', lane);
    else
      for (let j = 0; j < 5; j++)
        if (j !== s.lane && (rng(s) < 0.45 + 0.18 * s.zone || j === 2))
          add((j + s.wave) % 4 === 1 ? 'sat' : 'rock', laneX(j));
  }
  for (const o of s.objects) {
    o.y += o.v;
    if (!o.crossed && o.y >= s.y - 29) {
      o.crossed = true;
      const d = Math.abs(s.x - o.x);
      if (o.kind === 'fuel') {
        if (d < 76) {
          resource(s, 11.5);
          fx(s, 'fuelGet', '+ Fuel', o.x, o.y, s.chain);
        } else s.chain = 0;
        o.done = true;
      } else if (o.kind === 'laser' ? d > 99 : d < (o.kind === 'sat' ? 69 : 55)) {
        if (s.boost) {
          s.blocks++;
          fx(s, 'crush', 'Smashed!', s.x, o.y);
        } else hurt(s, bonk, o.kind === 'laser' ? 'Laser!' : 'Impact!');
        o.done = true;
      }
    }
  }
  s.objects = s.objects.filter((o) => !o.done && o.y < 610);
  finishFuel(s);
}
function descend(s, rng, bonk) {
  stage(s, Math.floor(s.n / 810));
  if (s.tap && !s.lock) {
    s.boost = 32;
    s.lock = powerTime[14];
    s.ability++;
    fx(s, 'ping');
  }
  // A tide displaces the hull until the keeper counters it. Depth increases in slipstreams.
  s.current = s.zone * 1.7 * Math.sin(s.t * 1.35);
  steer(s, 12.5, 0.26, 59, 901);
  s.x += s.current;
  s.distance += (22 + Math.min(21, s.t * 0.39) + (s.surge ? 19 : 0)) * 0.02;
  if (s.surge) s.surge--;
  s.energy = Math.max(0, s.energy - (0.119 + s.zone * 0.022 + Math.min(0.36, Math.max(0, s.t - 30) * 0.004)));
  if (s.n === s.spawn) {
    nextLane(s, rng);
    s.spawn += Math.max(41, 73 - s.zone * 9 - Math.floor(s.t / 6));
    const speed = 4.45 + s.zone * 0.88 + Math.min(2.9, s.t * 0.045);
    const add = (kind, j) =>
      s.objects.push({ kind, base: laneX(j), x: laneX(j), y: 591, v: speed, phase: rng(s) * 6 });
    add(s.wave % 3 ? 'air' : 'jet', s.lane);
    for (let j = 0; j < 5; j++)
      if (j !== s.lane && (rng(s) < 0.44 + 0.16 * s.zone || j === 2))
        add((s.wave + j) % 3 === 0 ? 'urchin' : s.zone && (s.wave + j) % 4 === 0 ? 'squid' : 'jelly', j);
  }
  for (const o of s.objects) {
    o.y -= o.v;
    const good = o.kind === 'air' || o.kind === 'jet';
    o.x =
      o.base +
      Math.sin(s.t * (o.kind === 'squid' ? 3 : 1.85) + o.phase) *
        (good ? 19 : o.kind === 'urchin' ? 8 : o.kind === 'squid' ? 62 : 35);
    const d = Math.hypot(s.x - o.x, s.y - o.y);
    if (s.boost && d < 65 + 9 * (32 - s.boost)) {
      if (good) {
        o.drawn = true;
      } else {
        o.done = true;
        s.blocks++;
        fx(s, 'bubblePop', '', o.x, o.y);
        continue;
      }
    }
    if (o.drawn) {
      o.x = s.x;
      o.y -= 7;
    }
    if (
      o.drawn
        ? Math.abs(s.y - o.y) < 58
        : good
          ? Math.abs(o.y - s.y) < 17 && Math.abs(s.x - o.x) < 76
          : d < 50 && o.y >= s.y - 5
    ) {
      o.done = true;
      if (good) {
        resource(s, o.kind === 'jet' ? 10 : 17);
        if (o.kind === 'jet') s.surge = 54;
        fx(
          s,
          o.kind === 'jet' ? 'current' : 'breath',
          o.kind === 'jet' ? 'Dive boost!' : '+ Air',
          o.x,
          o.y,
          s.chain,
        );
      } else hurt(s, bonk, o.kind === 'urchin' ? 'Spikes!' : 'Stung!');
    }
  }
  s.objects = s.objects.filter((o) => !o.done && o.y > -70);
  finishFuel(s);
}
export function buoy(o, s) {
  const z = clamp(1 - (o.at - s.distance) / 125, 0, 1.42),
    scale = 0.12 + 0.88 * z;
  return { x: 480 + (o.x - 480) * scale, y: 146 + 285 * z * z, scale };
}
function race(s, bonk) {
  stage(s, Math.floor(s.distance / 330));
  spring(s);
  steer(s, 14.7, 0.37, 86, 874);
  s.y = 385 - s.height;
  const pace = s.stun ? 12 : 19 + s.zone * 3.25 + (s.boost ? 9.5 : 0);
  s.speed += clamp(pace - s.speed, -0.91, 0.84);
  s.distance = Math.min(1000, s.distance + s.speed * 0.02);
  s.raw = Math.floor(s.distance);
  const gate = s.objects[s.next];
  if (gate) {
    for (let j = s.next; j < Math.min(24, s.next + 5); j++) {
      const o = s.objects[j];
      o.x = o.lane + o.sway * Math.sin(s.t * 2.34 + o.phase);
    }
    const wait = (gate.at - s.distance) / s.speed;
    if (gate.bar && wait < 0.81 && !gate.warned) {
      gate.warned = true;
      fx(s, 'boomWarn');
    }
    s.danger = gate.bar && wait < 0.68 && !s.jump;
    if (s.distance >= gate.at) {
      const dx = Math.abs(s.x - gate.x);
      gate.done = true;
      s.next++;
      if (dx > gate.w || (gate.bar && s.height < 32)) {
        s.boost = 0;
        s.stun = 37;
        s.speed = 12;
        hurt(s, bonk, dx > gate.w ? 'Missed gate' : 'Jump the boom!');
      } else {
        gate.taken = true;
        s.hits++;
        chain(s);
        pickup(s, s.x, s.y);
        const centered = dx < gate.w * 0.42;
        if (centered) s.perfect++;
        s.boost = centered ? 61 : 36;
        if (gate.bar) s.clears++;
        fx(
          s,
          gate.bar ? 'wakeJump' : centered ? 'turbo' : 'buoy',
          gate.bar ? 'Clear!' : centered ? 'Turbo!' : 'Gate!',
          s.x,
          s.y,
          s.chain,
        );
      }
    }
  }
  if (s.distance >= 1000) {
    s.raw = 1000 + Math.round((s.limit - s.n) / 5);
    s.ended = true;
    s.reason = 'Finish line';
    fx(s, 'routeWin');
  }
}
function spawnStar(s, rng) {
  const side = choose(s, rng, 0, 3);
  const x = side === 0 ? -34 : side === 1 ? 994 : choose(s, rng, 80, 880);
  const y = side === 2 ? -34 : side === 3 ? 574 : choose(s, rng, 83, 461);
  const a = Math.atan2(s.y - y, s.x - x);
  const v = 4.65 + Math.min(8, s.t * 0.108);
  const fan = s.zone === 2 && s.wave % 3 === 0 ? [-0.39, 0, 0.39] : [0];
  for (const offset of fan)
    s.objects.push({
      kind: 'meteor',
      x,
      y,
      vx: Math.cos(a + offset) * v,
      vy: Math.sin(a + offset) * v,
      wait: 35 - s.zone * 5,
      r: 23,
    });
}
function arena(s, rng, bonk) {
  stage(s, Math.floor(s.n / 700));
  if (s.tap && !s.lock) {
    s.boost = 21;
    s.lock = powerTime[17];
    s.ability++;
    fx(s, 'blink');
  }
  const dx = s.tx - s.x,
    dy = s.ty - s.y;
  const f = Math.min(1, (s.boost ? 28 : 14) / Math.max(0.1, Math.hypot(dx, dy)));
  s.x = clamp(s.x + dx * f, 46, 914);
  s.y = clamp(s.y + dy * f, 87, 494);
  s.angle += (dx * f * 1.13 - s.angle) * 0.28;
  if (s.n === s.next) {
    s.wave = (s.wave || 0) + 1;
    spawnStar(s, rng);
    s.next += Math.max(18, 55 - Math.floor(s.t * 0.8));
  }
  if (s.n === s.nextWall) {
    const y = choose(s, rng, 145, 410);
    s.objects.push({ kind: 'wall', x: s.wave % 2 ? 995 : -35, y, v: s.wave % 2 ? -6 : 6, wait: 51 });
    s.nextWall += 295 - s.zone * 65;
    fx(s, 'laserWarn');
  }
  if (s.n === s.nextCoin && s.loot < 24) {
    let far = 0,
      x,
      y;
    do {
      x = choose(s, rng, 125, 805);
      y = choose(s, rng, 142, 433);
    } while (Math.hypot(s.x - x, s.y - y) < 141 && ++far < 9);
    s.objects.push({ kind: 'coin', x, y, life: 151 });
    s.nextCoin += 79;
  }
  for (const o of s.objects) {
    if (o.kind === 'coin') {
      if (Math.hypot(s.x - o.x, s.y - o.y) < 58) {
        o.done = true;
        pickup(s, o.x, o.y);
        chain(s);
        s.lock = Math.max(0, s.lock - 12);
      } else if (!--o.life) {
        o.done = true;
        s.chain = 0;
      }
      continue;
    }
    if (o.wait > 0) {
      o.wait--;
      continue;
    }
    const wall = o.kind === 'wall';
    o.x += wall ? o.v : o.vx;
    if (!wall) o.y += o.vy;
    const d = Math.hypot(s.x - o.x, s.y - o.y);
    if (!wall && d > 47 && d < 79 && !o.grazed && !s.cooldown && !s.boost) {
      o.grazed = true;
      s.grazes++;
      s.lock = Math.max(0, s.lock - 21);
      fx(s, 'graze', 'Close!', o.x, o.y);
    }
    if (wall ? Math.abs(s.x - o.x) < 27 && Math.abs(s.y - o.y) > 79 : d < 44) {
      if (s.boost) {
        s.blocks++;
        o.done = true;
        fx(s, 'crush', '', o.x, s.y);
      } else if (!s.cooldown) {
        hurt(s, bonk, wall ? 'Laser!' : 'Hit!');
        o.done = true;
      }
    }
  }
  s.objects = s.objects.filter((o) => !o.done && o.x > -65 && o.x < 1025 && o.y > -65 && o.y < 605);
  s.raw = Math.floor(s.n / 5);
}
