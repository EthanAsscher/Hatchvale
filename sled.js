// Distances are in metres, time in 50 Hz ticks. The same projection is used for
// painting, pointer steering and the snow kicked up by a turn.
export const finishLine = 1200,
  airTime = 37,
  hillTime = 49,
  spinTime = 17;
export const sledVersion = 3;
export const spinWindow = (s) =>
  s.air &&
  !s.double &&
  s.air + spinTime + Math.max(0, s.spin ? spinTime - s.spin + 1 : 0) < s.flight &&
  (!s.spin || s.kicker);
export const slopes = ['Pine Pass', 'Sunset Ridge', 'Aurora Run'];
export const slope = (d) => Math.min(2, Math.floor(d / 400));
export const sledSeed = (day) => (Math.imul(day, 2654435761) + 0x5eed) >>> 0;
export const raceTime = (ticks) => (ticks / 50).toFixed(2) + ' s';
export const medal = (ticks) => (ticks <= 1030 ? 'Gold' : ticks <= 1180 ? 'Silver' : 'Bronze');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const trail = (d, l) => [286 + d * 9 + l * 82, 263 + d * 3.15 - l * 85];
export const closestLane = (x, y) => clamp(Math.round((263 + (x - 286) * 0.35 - y) / 113.7), -1, 1);
export function startSled(s, run, rand) {
  Object.assign(s, {
    rng: run.snow ?? run.seed,
    lane: 0,
    desired: 0,
    stun: 0,
    boost: 0,
    thrust: 0,
    distance: 0,
    speed: 39,
    peak: 39,
    x: 286,
    y: 263,
    size: 114,
    air: 0,
    height: 0,
    spin: 0,
    lock: 0,
    lean: 0,
    chain: 0,
    longest: 0,
    loot: 0,
    ramps: 0,
    flight: airTime,
    kicker: false,
    double: false,
    doubles: 0,
    boostAt: -100,
    driftClears: 0,
    pads: 0,
    cleared: 0,
    tricks: 0,
    spinClears: 0,
    route: [],
    next: 0,
    zone: 0,
    entered: 0,
  });
  let lane = 0;
  // Every section offers a snow lip and a full-width log. Keep the next
  // obstacle reachable through both the normal arc and a boosted double.
  for (let j = 0; j < 30; j++) {
    const stage = Math.floor(j / 10),
      slot = j % 5,
      section = Math.floor(j / 5);
    const kind = ['ice', 'ramp', section % 2 === 0 ? 'drift' : 'pass', 'pass', 'log'][slot];
    const wide = kind === 'drift' || kind === 'log';
    if (!wide) {
      const cross = slot !== 2 && rand(s) < [0.22, 0.46, 0.64][stage];
      lane = lane === 0 ? (rand(s) < 0.5 ? -1 : 1) : cross ? -lane : 0;
    }
    const blocks = [];
    if (!wide) {
      const clearSide = stage === 0 && slot !== 2 && rand(s) < 0.7;
      for (const l of [-1, 0, 1]) {
        if (l === lane || (clearSide && l === (lane === 0 ? 1 : -lane))) continue;
        const pick = rand(s);
        blocks.push({ lane: l, kind: pick < 0.39 ? 'pine' : pick < 0.75 ? 'rock' : 'spires' });
      }
    }
    s.objects.push({
      kind,
      lane,
      blocks,
      coin: slot !== 2,
      at: 34 + section * 195 + [0, 37, 67, 111, 153][slot] + (j ? Math.round(rand(s) * 4 - 2) : 0),
      index: j,
    });
  }
}
// Only accepted ski movements are recorded for ghosts. No client positions or scores.
export function steerSled(s, action, x, y) {
  if (y !== 0 || !((action === 1 && x === 0) || (action === 2 && x <= 2)))
    throw Error('Invalid sled controls.');
  if (action === 1) s.tap = true;
  else s.target = x - 1;
}
export function sledCue(s) {
  const o = s.objects[s.next];
  if (!o || s.stun) return null;
  const lead = (o.at - s.distance) / s.speed;
  if (o.kind === 'log' || o.kind === 'drift') return { kind: 'jump', lead, now: !s.air && lead <= 0.59 };
  return { kind: 'lane', lead, lane: o.lane, now: lead < 1.05 && o.lane !== s.desired };
}
export function sledStep(s, bonk) {
  const fx = (sound, label = '', amount = 0) =>
    s.fx.push({ sound, label, amount, x: s.x, y: s.y - s.height });
  const boost = (ticks, amount) => {
    s.boost = Math.max(s.boost, ticks);
    s.thrust = amount;
    s.boostAt = s.n;
  };
  const launch = (kicker) => {
    s.air = 1;
    s.spin = 0;
    s.kicker = kicker;
    s.flight = kicker ? hillTime : airTime;
    s.double = s.overLog = false;
    fx(kicker ? 'hillLaunch' : 'sledJump');
  };
  const log = (code) => s.route.push((s.n - 1) * 4 + code);
  if (s.lock) s.lock--;
  if (s.stun) s.stun--;
  if (s.boost) s.boost--;
  if (s.target != null && !s.stun && !s.lock && s.target !== s.desired) {
    s.desired = s.target;
    log(s.desired + 1);
    s.lock = 4;
    if (!s.air) fx('carve');
  }
  if (!s.lock || s.target === s.desired || s.stun) s.target = null;
  const move = clamp(s.desired - s.lane, -0.142, 0.142);
  s.lane += move;
  s.lean += (-move * 100 - s.lean) * 0.3;
  if (s.tap && !s.stun) {
    if (!s.air) {
      launch(false);
      log(3);
    } else if (spinWindow(s)) {
      if (s.spin) s.double = true;
      else s.spin = 1;
      log(3);
      fx('sledSpin', '', s.double ? 2 : 1);
    }
  }
  if (s.air) {
    if (s.spin) s.spin++;
    if (++s.air >= s.flight) {
      if (s.spin) {
        s.tricks++;
        if (s.overLog) s.spinClears++;
        if (s.double) s.doubles++;
        const extra = s.double ? 20 : s.kicker ? 15 : s.overLog ? 13 : 6;
        boost(s.double ? 65 : s.kicker || s.overLog ? 52 : 31, extra);
        fx(
          'sledTrick',
          (s.double ? '720°' : s.kicker ? 'Big air' : s.overLog ? 'Log 360°' : '360°') +
            '  +' +
            extra +
            ' m/s',
          extra,
        );
      } else fx('snowLand');
      s.air = s.spin = 0;
      s.double = s.kicker = false;
    }
  }
  const rise = s.air / s.flight;
  s.height = 4 * rise * (1 - rise) * ((s.kicker ? 121 : 85) - Math.max(0, s.lane) * (s.kicker ? 58 : 31));
  // Steeper pitches build speed by distance, so a slow start doesn't skip any of the descent.
  const top = 39 + (26 * s.distance) / finishLine + (s.boost ? s.thrust : 0);
  s.speed += clamp((s.stun ? 16 : top) - s.speed, -1.15, 1.45);
  s.peak = Math.max(s.peak, s.speed);
  s.distance = Math.min(finishLine, s.distance + s.speed / 50);
  s.raw = Math.floor(s.distance);
  [s.x, s.y] = trail(0, s.lane);
  s.angle = s.lean + (s.air ? (rise - 0.5) * 33 : 0);
  const stage = slope(s.distance);
  if (stage !== s.zone) {
    s.zone = stage;
    s.entered = s.n;
    fx('snowZone', '', stage);
  }
  const o = s.objects[s.next];
  if (o) {
    const near = Math.abs(s.lane - o.lane) < 0.49;
    const hurdle = o.kind === 'log' || o.kind === 'drift';
    if (!o.warned && hurdle && !s.air && (o.at - s.distance) / s.speed <= 0.7) {
      o.warned = true;
      fx('logWarn');
    }
    if (s.distance >= o.at) {
      const logHit = hurdle && s.height < (o.kind === 'drift' ? 17 : 23);
      const crash = logHit || o.blocks.some((b) => Math.abs(b.lane - s.lane) <= 0.5);
      if (crash) {
        s.spin = s.air = s.height = 0;
        s.speed = 16;
        s.kicker = s.double = false;
        s.stun = 17;
        s.boost = 0;
        s.chain = 0;
        bonk(s, logHit ? (o.kind === 'drift' ? 'Jump the drift!' : 'Jump the log!') : 'Crash!');
      } else {
        if (o.kind === 'log') {
          s.overLog = true;
          s.cleared++;
          fx('snowClear', 'Clear!');
        }
        if (o.kind === 'drift') s.driftClears++;
        if (near && o.coin) {
          o.taken = true;
          s.loot++;
          s.chain++;
          s.longest = Math.max(s.chain, s.longest);
          fx('snowCoin', '', s.chain);
          if (o.kind === 'ramp' && !s.air) {
            s.ramps++;
            launch(true);
          } else if (o.kind === 'ice' && !s.air) {
            s.pads++;
            boost(42, 11);
            fx('iceRush', 'Boost!');
          }
        } else if (o.coin) s.chain = 0;
      }
      s.next++;
    }
  }
  if (s.distance >= finishLine) {
    s.ended = true;
    s.reason = 'Finish line';
    s.raw = finishLine + s.limit - s.n;
    fx('sledFinish');
  } else if (s.n === s.limit && s.lives) s.reason = 'Time’s up';
}
// A compact event is tick * 4 + lane index (0..2) or jump (3).
export function ghostStep(rider, step, control) {
  const s = rider.state;
  if (s.ended) return;
  while (Math.floor(rider.route[rider.cursor] / 4) === s.n) {
    const code = rider.route[rider.cursor++] % 4;
    control(s, [s.n, code === 3 ? 1 : 2, code === 3 ? 0 : code, 0]);
  }
  step(s);
}

// Rivals steer on the same course with the same boosts and recovery as the player.
// They vary their line with the seed and sometimes skip a spin or settle for a single.
export function soloRivals(run, createGame) {
  if (run.ghost || run.multiplayer) return [];
  return ['Skip', 'Frost'].map((name, slot) => {
    const state = createGame({ ...run, ghost: true });
    state.lane = state.desired = slot ? 1 : -1;
    [state.x, state.y] = trail(0, state.lane);
    return { name: name + ' · CPU', slot, cpu: true, k: slot ? 25 : 19, l: 15, hat: 0, state };
  });
}
export function raceRivals(s, advance) {
  let place = 1;
  for (const r of s.field) {
    const q = r.state;
    if (!q.ended) {
      const row = q.objects[q.next];
      if (row) {
        const lead = (row.at - q.distance) / q.speed;
        const choice = (row.index * 13 + (q.rng >>> 6)) % 17;
        if (lead < (r.slot ? 0.68 : 0.48) + choice * 0.006 && q.desired !== row.lane)
          steerSled(q, 2, row.lane + 1, 0);
        if (!q.air && (row.kind === 'log' || row.kind === 'drift') && lead < 0.31 + choice * 0.009)
          steerSled(q, 1, 0, 0);
        if (q.air === 8 && choice < (r.slot ? 14 : 9)) steerSled(q, 1, 0, 0);
        if (q.kicker && q.air === 21 && q.spin && choice < (r.slot ? 7 : 3)) steerSled(q, 1, 0, 0);
      }
      advance(q);
    }
    if (q.distance > s.distance || (q.distance === finishLine && q.n < s.n)) place++;
  }
  if (place < s.place && s.n - s.lastPass > 75) {
    s.lastPass = s.n;
    s.fx.push({ sound: 'overtake', x: s.x, y: s.y });
  }
  s.place = place;
}
