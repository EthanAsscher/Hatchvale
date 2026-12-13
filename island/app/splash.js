// Egg Splash uses the same deterministic turns for CPU runs, shared screens
// and online rooms. Animation is derived from the accepted throw, never scored by the renderer.
export const bays = ['Paradise Pier', 'Mango Sunset', 'Aurora Bay'];
export const rivals = ['Rookie', 'Skipper', 'Captain'];
export const shells = [
  { name: 'Classic', tip: 'Direct hit deals 2', color: '#ffef96' },
  { name: 'Trio', tip: 'Splits into three eggs', color: '#a791ff' },
  { name: 'Bubble', tip: 'Block 2 · Deal up to 1', color: '#71f2ff' },
  { name: 'Comet', tip: 'Direct hit deals 3', color: '#ff895c' },
];
export const turnTicks = 1250,
  waterLine = 392;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function sample(b, salt) {
  let n = (b.seed + Math.imul(1 + b.turn, 0x85ebca6b) + Math.imul(salt, 0x9e3779b9)) | 0;
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function fleet(seed, bay = 0, seats = 2) {
  const max = seats === 2 ? 6 : 8;
  return {
    seed,
    bay,
    seats,
    max,
    limit: seats === 2 ? 12 : 16,
    turn: 0,
    x: [146, 814],
    hp: [max, max],
    guard: [0, 0],
    stock: [
      [null, 1, 1, 1],
      [null, 1, 1, 1],
    ],
    crates: 2,
    damage: [0, 0],
    direct: [0, 0],
    prizes: [0, 0],
    wins: null,
    reason: '',
    misses: [0, 0],
    spent: [0, 0],
  };
}
export const team = (b) => b.turn % 2;
export const seat = (b) => b.turn % b.seats;
export const round = (b) => 1 + Math.floor(b.turn / 2);
export const wind = (b) => (b.turn < 2 ? 0 : Math.round((sample(b, 4) * 2 - 1) * Math.min(7, round(b) + 1)));
export const available = (b, id) => id === 0 || (b.stock[team(b)][id] > 0 && (id !== 3 || round(b) >= 3));
export const barrier = (b) => ({ x: 480, y: 363 - 61 * b.crates, w: 86 });
export function balloon(b) {
  if (b.turn % 3 !== 0) return null;
  return { x: 418 + Math.round(sample(b, 8) * 124), y: 141 + Math.floor(sample(b, 11) * 65) };
}
export const launchPoint = (b) => ({ x: b.x[team(b)] + (team(b) ? -60 : 60), y: 304 });
export function validThrow(b, m) {
  if (
    !m ||
    !['egg', 'angle', 'power'].every((k) => Number.isInteger(m[k])) ||
    m.egg < 0 ||
    m.egg >= shells.length ||
    m.angle < 14 ||
    m.angle > 63 ||
    m.power < 25 ||
    m.power > 100 ||
    !available(b, m.egg) ||
    b.wins !== null
  )
    throw Error('Check the egg, angle and power.');
  return { angle: m.angle, power: m.power, egg: m.egg };
}
// Uniform gravity and horizontal wind. Trio opens in midair. The preview and
// the real flight sample this function in the same 960 by 540 space.
export function flight(b, m, t, lane = 0) {
  const side = team(b),
    dir = side ? -1 : 1,
    a = (m.angle * Math.PI) / 180;
  const { x, y } = launchPoint(b);
  const speed = 310 + 4 * m.power;
  const split = Math.max(0, t - 0.55);
  return {
    x: x + dir * (speed * Math.cos(a) * t + lane * 111 * split) + wind(b) * 6 * t * t,
    y: y + 0.7 * (298 * t * t - speed * Math.sin(a) * t - lane * 38 * split),
  };
}
export function trace(b, m) {
  const side = team(b),
    other = 1 - side,
    prize = balloon(b),
    post = barrier(b);
  const tracks = [],
    target = b.x[other];
  let reward = null,
    impact = null,
    wall = null,
    last = 0,
    pips = 0,
    direct = false;
  for (const lane of m.egg === 1 ? [0, -1, 1] : [0]) {
    let end;
    for (let i = 1; i <= 146; i++) {
      const { x, y } = flight(b, m, i / 50, lane);
      const loc = { x, y, i };
      if (prize && (!reward || reward.i > i) && Math.hypot(prize.x - x, prize.y - y) < 39) reward = loc;
      if (b.crates && Math.abs(x - post.x) < post.w / 2 + 13 && y > post.y - 13) {
        if (!wall || wall.i > i) wall = loc;
        end = { ...loc, kind: 'crate' };
        break;
      }
      const dx = Math.abs(target - x);
      let damage = 0;
      if (Math.hypot(dx, (y - 319) * 0.95) < 58) {
        damage = [2, 1, 1, 3][m.egg];
        direct = true;
      } else if (y >= 358 && dx < 96) damage = 1;
      else if (y >= waterLine && dx < (m.egg === 3 ? 156 : 123)) damage = 1;
      if (damage) {
        if (!impact || impact.i > i) impact = loc;
        pips += damage;
        end = { ...loc, kind: 'hit' };
        break;
      }
      if (y >= waterLine || x > 1000 || x < -40) {
        end = { ...loc, kind: y >= waterLine ? 'splash' : 'wide' };
        break;
      }
    }
    last = Math.max(last, end.i);
    tracks.push({ ...end, lane });
  }
  return { reward, impact, wall, last, tracks, direct, pips: Math.min(pips, m.egg === 3 ? 3 : 2) };
}
export function resolveThrow(before, m) {
  if (before.wins !== null) throw Error('Battle finished.');
  const side = team(before),
    other = 1 - side;
  const b = {
    ...before,
    x: before.x.slice(),
    hp: before.hp.slice(),
    guard: before.guard.slice(),
    stock: before.stock.map((v) => v.slice()),
    damage: before.damage.slice(),
    direct: before.direct.slice(),
    prizes: before.prizes.slice(),
    misses: before.misses.slice(),
    spent: before.spent.slice(),
  };
  let shot = null;
  if (m === null) {
    b.misses[side]++;
    if (b.misses[side] >= 2) {
      b.wins = other;
      b.reason = 'Two turns missed';
    }
  } else {
    const choice = validThrow(before, m);
    shot = trace(before, choice);
    b.misses[side] = 0;
    if (m.egg) b.stock[side][m.egg]--;
    if (m.egg === 2) b.guard[side] = 2;
    if (shot.wall) b.crates = Math.max(0, b.crates - (m.egg === 3 ? 2 : 1));
    if (shot.reward) {
      b.prizes[side]++;
      const refill = [1, 2].find((i) => b.stock[side][i] === 0);
      if (refill) b.stock[side][refill] = 1;
      else b.guard[side] = Math.max(1, b.guard[side]);
      shot.prize = refill ? shells[refill].name + ' refill' : '+1 guard';
    }
    const blocked = Math.min(b.guard[other], shot.pips);
    b.guard[other] -= blocked;
    shot.blocked = blocked;
    shot.damage = Math.min(b.hp[other], shot.pips - blocked);
    b.hp[other] -= shot.damage;
    b.damage[side] += shot.damage;
    if (shot.direct) b.direct[side]++;
    b.spent[side]++;
    if (!b.hp[other]) {
      b.wins = side;
      b.reason = 'Overboard!';
    }
  }
  // Tides carry the rafts into a fresh position after each throw.
  b.x = b.x.map((v, j) =>
    clamp(
      v + Math.round(sample(b, j + 16) * 74 - 37) + (j === other && shot?.damage ? (j ? 14 : -14) : 0),
      j ? 740 : 108,
      j ? 852 : 220,
    ),
  );
  b.turn++;
  if (b.wins === null && b.turn >= b.limit) {
    const diff = b.hp[0] - b.hp[1] || b.direct[0] - b.direct[1];
    b.wins = diff > 0 ? 0 : diff < 0 ? 1 : -1;
    b.reason = b.hp[0] === b.hp[1] ? (diff ? 'Direct hit tie-break' : 'Draw') : 'Most health left';
  }
  return { before, b, move: m, shot, duration: shot ? shot.last + 49 : 50 };
}
export function cpuThrow(b, difficulty = 1) {
  const side = team(b);
  const egg =
    available(b, 3) && b.hp[1 - side] <= 4
      ? 3
      : available(b, 2) && b.hp[side] <= 3 && b.hp[1 - side] > 1
        ? 2
        : available(b, 1) && sample(b, 22) < 0.36
          ? 1
          : 0;
  const aim = clamp(37 + Math.round(10 * sample(b, 19)), 34, 48);
  let picked,
    best = Infinity;
  // Estimate the landing, then introduce a seeded human-like error. No
  // inspection of the keeper's next move and no change to the physics.
  for (let power = 31; power <= 100; power++) {
    const t = (2 * (310 + power * 4) * Math.sin((aim * Math.PI) / 180)) / 596;
    const { x } = flight(b, { angle: aim, power }, t);
    const delta = Math.abs(x - b.x[1 - side]);
    if (delta < best) {
      best = delta;
      picked = power;
    }
  }
  const spread = [35, 23, 12][difficulty];
  const error = (sample(b, 5) * 2 - 1) * spread;
  return { angle: aim, egg, power: clamp(Math.round(picked + error), 25, 100) };
}
export function startSplash(s, run) {
  s.duel = fleet(run.seed, run.bay ?? 0);
  s.level = run.cpu ?? 1;
  s.at = 0;
  s.direct = 0;
  s.victory = 0;
  s.clean = 0;
  s.loot = 0;
  s.prizes = 0;
  s.turnLog = null;
}
export function splashInput(s, action, x, y) {
  if (action !== 1 || team(s.duel) || s.at > s.n || s.command || s.duel.wins !== null)
    throw Error('Invalid battle input.');
  s.command = validThrow(s.duel, { egg: Math.floor(x / 100), angle: x % 100, power: y });
}
export function splashStep(s) {
  if (s.n < s.at) return;
  const b = s.duel;
  if (b.wins !== null) {
    s.ended = true;
    s.reason =
      (b.wins === 0 ? 'Victory' : b.wins === 1 ? 'Defeat' : 'Draw') + (b.wins === -1 ? '' : ' · ' + b.reason);
    return;
  }
  const ai = team(b);
  if (!s.command && s.n - s.at < (ai ? 68 : turnTicks)) return;
  const turn = resolveThrow(b, ai ? cpuThrow(b, s.level) : s.command || null);
  s.command = null;
  s.turnLog = turn;
  s.at = s.n + turn.duration;
  s.duel = turn.b;
  const r = turn.b;
  s.prizes = r.prizes[0];
  s.direct = r.direct[0];
  s.lives = Math.ceil(r.hp[0] / 2);
  s.victory = +(r.wins === 0);
  s.clean = +(s.victory && !r.misses[0] && r.hp[0] >= 4);
  s.raw =
    r.damage[0] * 80 +
    s.direct * 25 +
    s.prizes * 40 +
    s.victory * (170 + 40 * s.level + Math.max(0, 6 - r.spent[0]) * 20);
  s.loot = Math.min(24, 3 * r.damage[0] + s.prizes * 3 + s.victory * 6);
}
