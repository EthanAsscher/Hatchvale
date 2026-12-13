// Fixed 50 Hz rail simulation, shared by the local game and authoritative replay.
// One mask per input change keeps simultaneous steering, ducking and jumping intact.
export const LEFT = 1,
  RIGHT = 2,
  DUCK = 4,
  JUMP = 8;
export const airTicks = 48,
  rotationTicks = 18;
export const railLimit = 1.28,
  railWarning = 0.99,
  linkTime = 94;
export const leanMin = (g) => (g.tight ? 0.71 : 0.56 + 0.045 * cartStage(g.at));
const jumpMin = (g) => 0.72 + 0.075 * cartStage(g.at);
const loftAt = (t) => 4 * (t / airTicks) * (1 - t / airTicks);
const underBeam = (s) => s.crouch >= 0.9 && Math.abs(s.lean) < 0.38;
export const trickMult = (count) => Math.min(8, Math.max(1, count));
export const cartStage = (n) => Math.min(2, Math.floor(n / 750));
export const railDist = (n) => n * (17 + n * 0.0029);
export const cartMult = (chain) => 1 + Math.min(2, Math.floor(chain / 4));
const towards = (a, b, d) => a + Math.max(-d, Math.min(d, b - a));

export function layout(seed) {
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const events = [],
    gold = [];
  // The first bend, jump and duck teach the controls. Later shafts shuffle pairs.
  const times = [
    101, 173, 249, 324, 397, 469, 541, 611, 682, 743, 812, 880, 946, 1011, 1077, 1140, 1203, 1266, 1329, 1391,
    1453, 1515, 1577, 1638, 1698, 1758, 1817, 1876, 1934, 1992, 2049, 2106, 2163, 2220,
  ];
  const route = [...'TJDTTJDTTD', ...'TDTJTDTJTTD', ...'TTJDTJTTDJTDT'];
  for (const i of [4, 6, 9, 12, 14, 16, 19, 22, 24, 26, 29, 31]) {
    if (rand() < 0.5) [route[i], route[i + 1]] = [route[i + 1], route[i]];
  }
  function coin(at, high) {
    gold.push({ at, dist: railDist(at), high });
  }
  for (const at of [24, 42, 60]) coin(at, false);
  let prev = 0;
  for (const [i, time] of times.entries()) {
    const at = time + (i < 3 ? 0 : Math.round((rand() * 2 - 1) * (time >= 1900 ? 1 : 2)));
    const kind = route[i] === 'T' ? 'turn' : route[i] === 'D' ? 'duck' : 'jump';
    const switchback = kind === 'turn' && route[i - 1] === 'T';
    const tight = kind === 'turn' && (switchback || (i >= 10 && rand() < 0.22 + cartStage(at) * 0.12));
    const dir = kind === 'turn' ? (switchback || (prev && rand() < 0.53) ? -prev : rand() < 0.5 ? -1 : 1) : 0;
    if (dir) prev = dir;
    events.push({ at, kind, dir, tight, dist: railDist(at), warn: Math.round(69 - at * 0.007) });
    if (kind === 'jump') for (const d of [-9, 0, 9]) coin(at + d, true);
  }
  return { events, gold };
}
export function boardCart(s) {
  Object.assign(s, layout(s.rng), {
    mask: 0,
    lean: 0,
    crouch: 0,
    air: 0,
    loft: 0,
    jumpTaps: 0,
    steerTap: 0,
    duckTap: false,
    danger: false,
    crashDir: 0,
    balanced: 0,
    precise: 0,
    perfect: 0,
    stack: [],
    queued: null,
    bestAir: 0,
    links: 0,
    linkedAt: -200,
    linkScore: 0,
    linkBase: 0,
    comboMoves: [],
    receipt: null,
    duckAt: -100,
    bestLink: 0,
    bestLinkScore: 0,
    duckUntil: -1,
    stunt: null,
    landed: -100,
    chain: 0,
    longest: 0,
    loot: 0,
    clears: 0,
    tricks: 0,
    varied: [],
    variety: 0,
    grinds: 0,
    lastMove: '',
    grinding: 0,
    hitText: '',
    dist: 0,
    x: 480,
    y: 443,
  });
}
export function cartControl(s, mask) {
  const edge = mask & ~s.mask;
  if (edge & DUCK) s.duckTap = true;
  if (edge & JUMP) s.jumpTaps++;
  if (edge & (LEFT | RIGHT)) s.steerTap = edge & LEFT ? -1 : 1;
  s.mask = mask;
}
export function cueFor(s) {
  const gate = s.events[s.next];
  if (!gate || gate.at - s.n > gate.warn) return null;
  const left = gate.at - s.n;
  const jump = gate.kind === 'jump';
  const action = jump ? JUMP : gate.kind === 'duck' ? DUCK : gate.dir < 0 ? LEFT : RIGHT;
  const turn = !!gate.dir;
  const good = jump
    ? s.air > 0 && loftAt(s.air + left) >= jumpMin(gate)
    : turn
      ? s.lean * gate.dir >= leanMin(gate) && !s.danger
      : !s.air && underBeam(s);
  const now = left <= (turn ? (gate.tight ? 41 : 37) : jump ? 34 - cartStage(gate.at) * 2 : 21);
  return { left, action, good, now, progress: 1 - left / gate.warn, gate };
}

function wipeout(s, bonk, text, side = 0) {
  if (s.cooldown) return;
  bonk(s, text);
  s.cooldown = 49;
  s.hitText = text;
  s.crashDir = side;
  s.chain = s.grinding = s.air = s.loft = s.lean = s.crouch = 0;
  settle(s, true);
  s.balanced = s.precise = 0;
  s.duckAt = -100;
  s.stunt = s.queued = s.bankTap = null;
  s.stack = [];
  s.danger = false;
  s.lastMove = '';
}

// A line stays at risk until it times out on the rails or crosses the finish.
function settle(s, failed = false) {
  if (!s.links) return;
  s.receipt = { at: s.n, failed, value: s.linkScore, links: s.links };
  if (!failed) {
    s.raw += s.linkScore;
    s.bestLink = Math.max(s.bestLink, s.links);
    s.bestLinkScore = Math.max(s.bestLinkScore, s.linkScore);
    s.fx.push({ sound: 'riotBank', amount: s.links });
  }
  s.links = s.linkBase = s.linkScore = 0;
  s.comboMoves = [];
  s.lastMove = '';
}
const moves = {
  [LEFT]: { name: 'Left roll', dir: -1, ticks: 15, base: 65 },
  [RIGHT]: { name: 'Right roll', dir: 1, ticks: 15, base: 65 },
  [DUCK]: { name: 'Front tuck', dir: 0, pitch: -1, ticks: 13, base: 55 },
  [JUMP]: { name: 'Backflip', dir: 0, pitch: 1, ticks: rotationTicks, base: 80 },
};
function link(s, name, base) {
  const repeat = s.lastMove === name && s.links > 0;
  if (!repeat) {
    s.links++;
    s.linkedAt = s.n;
  }
  s.lastMove = name;
  s.comboMoves = [...s.comboMoves.slice(-2), name];
  s.linkBase += repeat ? Math.floor(base / 4) : base;
  s.linkScore = s.linkBase * trickMult(s.links);
  s.fx.push({ sound: 'riotLink', amount: repeat ? 0 : s.links });
}
export function spaceFor(s) {
  if (!s.air || s.queued || s.stack.length + Number(!!s.stunt) >= 3) return 0;
  return airTicks - s.air - (s.stunt ? s.stunt.at + s.stunt.ticks - s.n : 1);
}
export function canTrick(s, mask) {
  return spaceFor(s) >= moves[mask].ticks;
}
function begin(s, move) {
  s.stunt = { ...move, at: s.n };
  s.fx.push({ sound: 'whirl', amount: s.stack.length });
}
function airInput(s, move) {
  if (s.queued || s.stack.length + Number(!!s.stunt) >= 3) return;
  if (s.stunt) {
    if (spaceFor(s) >= move.ticks) s.queued = move;
  } else begin(s, move);
}
function land(s, bonk) {
  if (s.stunt || s.queued) return wipeout(s, bonk, 'Late trick!');
  const count = s.stack.length;
  if (count) {
    for (const move of s.stack) {
      if (!s.varied.includes(move.name)) s.varied.push(move.name);
    }
    s.variety = s.varied.length;
    s.tricks += count;
    s.bestAir = Math.max(s.bestAir, count);
    s.fx.push({ sound: 'stunt', amount: count });
  } else s.fx.push({ sound: 'land' });
  s.landed = s.n;
  s.air = 0;
  s.stack = [];
  if (s.links && s.n - s.linkedAt > linkTime) settle(s);
}
function bank(s, dir, bonk) {
  // Fast initial response, then sustained pressure lifts the outside wheels.
  // Releasing settles the cart. Counter-steering brings it back faster.
  const old = s.lean;
  const rate = Math.abs(old) < 0.63 ? 0.046 : 0.016 + cartStage(s.n) * 0.0015;
  s.lean = towards(old, dir * railLimit, dir ? (dir * old < 0 ? 0.084 : rate) : 0.045);
  const danger = Math.abs(s.lean) >= railWarning;
  if (danger && !s.danger) s.fx.push({ sound: 'tipAlarm' });
  s.danger = danger;
  if (Math.abs(s.lean) >= railLimit) wipeout(s, bonk, 'Tipped out!', dir);
}
export function cartStep(s, bonk) {
  const n = s.n,
    dir = Number(!!(s.mask & RIGHT)) - Number(!!(s.mask & LEFT));
  const ground = n - s.hurtAt > 19;
  s.dist = railDist(n);
  if (n === 750 || n === 1500) s.fx.push({ sound: 'shaft', round: cartStage(n) });
  if (s.links && n - s.linkedAt > linkTime && !s.air) settle(s);
  if (s.duckTap && !s.air) s.duckAt = n;
  if (s.mask & DUCK) s.duckUntil = n + 5;
  if (s.grinding) s.grinding--;
  const gate = s.events[s.next];
  const corner = gate?.dir && gate.at - n <= 54;
  let roll = s.steerTap < 0 ? LEFT : s.steerTap > 0 ? RIGHT : 0;
  if (s.air) {
    s.air++;
    // A hold banks immediately. On a bend, only a quick release requests a roll.
    // A last-second steering correction must never start an unlandable trick.
    if (corner && roll) {
      s.bankTap = { roll, at: n };
      roll = 0;
    }
    if (s.bankTap) {
      const tap = s.bankTap;
      if (!(s.mask & tap.roll)) {
        if (n - tap.at < 6 && canTrick(s, tap.roll)) roll = tap.roll;
        s.bankTap = null;
      } else if (n - tap.at >= 6) s.bankTap = null;
    }
    if (s.stunt && n - s.stunt.at >= s.stunt.ticks) {
      link(s, s.stunt.name, s.stunt.base + s.stack.length * 20);
      s.stack.push(s.stunt);
      s.stunt = null;
      if (s.queued) {
        begin(s, s.queued);
        s.queued = null;
      }
    }
    if (s.air === airTicks) {
      s.bankTap = null;
      land(s, bonk);
    } else if (roll || s.duckTap || s.jumpTaps) airInput(s, moves[roll || (s.duckTap ? DUCK : JUMP)]);
  } else if (s.jumpTaps && ground && n - s.landed >= 5 && s.limit - n >= airTicks - 1) {
    s.air = 1;
    s.grinding = s.crouch = 0;
    s.duckUntil = -1;
    s.fx.push({ sound: 'launchCart' });
    if (corner && roll) s.bankTap = { roll, at: n };
    const takeOff = corner
      ? s.jumpTaps > 1
        ? JUMP
        : s.duckTap
          ? DUCK
          : 0
      : roll || (dir < 0 ? LEFT : dir > 0 ? RIGHT : s.duckTap ? DUCK : s.jumpTaps > 1 ? JUMP : 0);
    if (takeOff) begin(s, moves[takeOff]);
  } else {
    s.crouch = towards(s.crouch, ground && n <= s.duckUntil ? 1 : 0, 0.25);
  }
  if (n - s.hurtAt > 19) bank(s, dir || s.steerTap, bonk);
  s.duckTap = false;
  s.jumpTaps = 0;
  s.steerTap = 0;
  s.loft = loftAt(s.air);
  if (gate && n === gate.at - gate.warn) s.fx.push({ sound: 'signal', amount: gate.dir });
  if (gate?.dir && gate.at - n < 14 + cartStage(gate.at) * 2) {
    const inward = s.lean * gate.dir;
    if (inward >= leanMin(gate) && inward <= railWarning) s.balanced++;
    if (inward >= 0.74 && inward <= railWarning) s.precise++;
  }
  if (gate && n === gate.at) {
    const jump = gate.kind === 'jump',
      turn = gate.kind === 'turn';
    const needed = 10 + cartStage(gate.at);
    const ok = jump
      ? s.loft >= jumpMin(gate)
      : turn
        ? s.lean * gate.dir >= leanMin(gate) && s.balanced >= needed && !s.danger
        : !s.air && underBeam(s);
    if (ok) {
      s.clears++;
      s.chain++;
      s.longest = Math.max(s.longest, s.chain);
      const grind = turn && !s.air && s.crouch > 0.56 && n - s.duckAt < 35;
      const skim = !jump && !turn && n - s.duckAt < 13;
      const precise = turn && s.precise >= needed;
      if (precise) s.perfect++;
      const pts = (turn ? 45 : 35) * cartMult(s.chain) + (precise ? 30 : 0);
      if (grind) {
        s.grinding = 24;
        s.grinds++;
        link(s, gate.dir < 0 ? 'Left grind' : 'Right grind', gate.tight ? 105 : precise ? 85 : 65);
      } else if (skim) link(s, 'Close shave', 90);
      const name = grind
        ? precise
          ? 'Pro grind'
          : 'Rail grind'
        : turn
          ? precise
            ? 'Perfect!'
            : 'Bank'
          : jump
            ? 'Clear'
            : 'Duck';
      s.raw += pts;
      s.fx.push({ sound: grind ? 'grind' : 'passRail', name, pts, amount: cartMult(s.chain) });
      if (s.chain === 4 || s.chain === 8) s.fx.push({ sound: 'cartRush' });
    } else
      wipeout(
        s,
        bonk,
        jump
          ? 'Hit the barrier!'
          : s.air && !turn
            ? 'Land first!'
            : turn
              ? s.lean * gate.dir < 0
                ? 'Wrong way!'
                : s.danger
                  ? 'Oversteer!'
                  : 'Lean earlier!'
              : 'Low beam!',
        turn ? -gate.dir : 0,
      );
    s.balanced = s.precise = 0;
    gate.done = true;
    gate.ok = ok;
    s.next++;
  }
  for (const c of s.gold) {
    if (c.at !== n) continue;
    c.taken = n - s.hurtAt > 18 && (c.high ? s.loft >= 0.46 : s.loft < 0.6);
    if (c.taken) {
      s.loot++;
      s.raw += 10;
      s.fx.push({ sound: 'pickupRail', amount: (s.loot - 1) % 3 });
    }
  }
  if (!s.air && ground && Math.floor(s.dist / 222) !== Math.floor(railDist(n - 1) / 222))
    s.fx.push({ sound: 'rail', amount: cartStage(n) });
  if (n === s.limit && s.lives) {
    settle(s);
    s.reason = 'Escaped the mine!';
  }
}
