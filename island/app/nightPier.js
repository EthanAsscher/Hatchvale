// Most Wanted. The dock moves under the runner. The world coordinate of a
// missing plank is shared by the painter and collision test, even at top speed.
export const pierZones = ['Moonlit Wharf', 'Freight Yard', 'Storm Pier', 'Blackwater Bay'];
export const deckY = 386,
  runnerX = 228,
  jumpTime = 44,
  coverTime = 68;
const entries = ['guard', 'dog', 'low', 'high', 'beam', 'gap'];
const sequences = [
  ['dog', 'beam', 'low', 'guard', 'gap', 'high'],
  ['guard', 'low', 'dog', 'beam', 'gap', 'high'],
  ['gap', 'dog', 'high', 'low', 'beam', 'guard'],
  ['high', 'dog', 'guard', 'beam', 'low', 'gap'],
  ['beam', 'low', 'gap', 'guard', 'high', 'dog'],
  ['low', 'high', 'guard', 'gap', 'dog', 'beam'],
];
const warnings = { guard: 'Whistle', dog: 'Bark', low: 'Laser', high: 'Laser', beam: 'Sweep', gap: 'Creak' };
export const dockNames = {
  dog: 'Guard dog',
  beam: 'Spotlight',
  guard: 'Patrol',
  low: 'Low laser',
  high: 'High laser',
  gap: 'Broken pier',
};
export function pierScroll(n) {
  const ramp = Math.min(4050, n);
  return 4.8 * n + 0.00072 * ramp * ramp + (n - ramp) * 5.832;
}
const phase = (n) => Math.min(3, Math.floor(n / 850));
const hideHazards = new Set(['guard', 'beam', 'high']);
function threatX(o, n) {
  const dt = o.at - n;
  const motion =
    o.kind === 'dog'
      ? dt * 3.45
      : o.kind === 'guard'
        ? dt * 1.05
        : o.kind === 'beam'
          ? Math.sin(dt * 0.036) * 58
          : 0;
  return runnerX + (o.world - pierScroll(n)) + motion;
}
function queue(s, rng) {
  while (s.next - s.n <= 220) {
    const at = s.next,
      zone = phase(at);
    if (!s.pattern.length) {
      const seq = sequences[Math.floor(rng(s) * sequences.length)];
      s.pattern = seq.slice();
      // Avoid identical encounters where sequences join.
      if (s.pattern[0] === s.previous) s.pattern.push(s.pattern.shift());
    }
    const kind = s.pattern.shift(),
      cover = hideHazards.has(kind);
    const radius =
      kind === 'gap'
        ? 54 + zone * 7
        : kind === 'beam'
          ? 88
          : kind === 'guard'
            ? 83
            : kind === 'dog'
              ? 46
              : 42;
    const world = pierScroll(at);
    const o = { kind, at, world, radius, cover, zone, x: 0, items: [] };
    o.x = threatX(o, s.n);
    // Blue keys reward catching the apex of a jump. Coins have a wider window.
    if (!cover) {
      const key = s.jumpIndex++ % 3 === 0;
      o.items.push({ kind: key ? 'key' : 'coin', offset: 0, height: key ? 188 : 153 });
      if (!key) for (const dir of [-1, 1]) o.items.push({ kind: 'coin', offset: dir * 10, height: 128 });
    } else {
      o.items.push({ kind: 'coin', offset: 0, height: 34 });
    }
    s.objects.push(o);
    const delay = Math.max(51, 125 - Math.floor(at / 48)) + Math.floor(rng(s) * 10);
    s.next += delay;
    s.previous = kind;
  }
}
export function startPier(s, rng) {
  Object.assign(s, {
    x: runnerX,
    y: deckY - 45,
    feet: deckY,
    zone: 0,
    entered: 0,
    scroll: 0,
    air: 0,
    cover: 0,
    next: 156,
    pattern: entries.slice(),
    jumpIndex: 0,
    boxStart: -100,
    landed: -100,
    keys: 0,
    shield: false,
    loot: 0,
    chain: 0,
    longest: 0,
    escapes: 0,
    hides: 0,
    dogs: 0,
    action: 0,
    buffer: 0,
    stumbled: -100,
    lastHit: '',
    size: 116,
    clearedAt: -100,
  });
  queue(s, rng);
}
// Discrete taps keep multi-touch, keyboard and controller replays identical.
export function pierInput(s, action, x, y) {
  if (action !== 1 || y !== 0 || (x !== 1 && x !== 2)) throw Error('Invalid pier input.');
  s.action = x;
}
function emit(s, sound, label = '', x = s.x, y = s.y, amount = 0) {
  s.fx.push({ sound, label, x, y, amount });
}
function move(s) {
  if (s.cover) s.cover--;
  if (s.buffer) s.buffer--;
  if (s.action === 1) {
    if (s.air > jumpTime - 9) s.buffer = 9;
    if (!s.air) s.buffer = 1;
  }
  if (s.action === 2) {
    s.buffer = 0;
    if (!s.cover || s.cover < coverTime - 8) {
      s.cover = coverTime;
      s.boxStart = s.n;
      emit(s, 'boxFold');
    }
  }
  if (s.air) {
    s.air += s.cover ? 5 : 1;
    if (s.air >= jumpTime) {
      s.air = 0;
      s.landed = s.n;
      emit(s, 'dockLand', '', s.x, deckY);
    }
  }
  if (s.buffer && !s.air) {
    s.air = 1;
    s.buffer = s.cover = 0;
    emit(s, 'dockHop', '', s.x, deckY);
  }
  s.action = 0;
  const u = s.air / jumpTime;
  s.height = 4 * u * (1 - u) * 154;
  s.feet = deckY - s.height;
  s.hidden = !!s.cover && !s.air;
  s.y = s.feet - (s.hidden ? 30 : 46);
}
export function pickupX(s, o, item) {
  return runnerX + (pierScroll(o.at + item.offset) - s.scroll);
}
function collect(s, o) {
  for (const item of o.items) {
    if (item.taken) continue;
    const dt = s.n - o.at - item.offset;
    if (Math.abs(dt) > 5) continue;
    const x = pickupX(s, o, item),
      y = deckY - item.height;
    const key = item.kind === 'key';
    if (Math.abs(x - s.x) > 39 || Math.abs(s.y - y) > (key ? 21 : 47)) continue;
    if (key) {
      if (!s.air || s.height < 137) continue;
      item.taken = true;
      s.keys++;
      if (s.keys % 3 !== 0) emit(s, 'dockKey', '', x, y, s.keys % 3);
      else if (s.lives < 3) {
        s.lives++;
        emit(s, 'repairArc', '+1 heart', x, y);
      } else if (!s.shield) {
        s.shield = true;
        emit(s, 'pierShield', 'Shield!', x, y);
      } else emit(s, 'dockKey', '', x, y, 3);
    } else if (s.loot < 24 && (!o.cover || s.hidden)) {
      item.taken = true;
      s.loot++;
      emit(s, 'token', '', x, y, s.loot);
    }
  }
}
function caught(s, o, bonk) {
  o.failed = true;
  s.chain = 0;
  if (s.cooldown) return;
  if (s.shield) {
    s.shield = false;
    s.cooldown = 30;
    emit(s, 'shieldPop', 'Saved!');
    return;
  }
  s.lastHit = dockNames[o.kind];
  s.stumbled = s.n;
  s.splash = o.kind === 'gap';
  bonk(
    s,
    o.kind === 'gap'
      ? 'Splash!'
      : o.kind === 'dog'
        ? 'Caught!'
        : o.kind === 'guard' || o.kind === 'beam'
          ? 'Spotted!'
          : 'Zapped!',
  );
  if (!s.lives) s.reason = s.lastHit + ' · Out of hearts';
}
// At full speed threats still appear well ahead. The action prompt tightens
// gradually, reserving a wider window for the longer cones than for jumps.
const cueTime = (o) => (o.cover ? 47 - o.zone * 4 : 30 - o.zone);
export function pierCue(s) {
  const o = s.objects.find((q) => !q.done && !q.failed);
  if (!o) return null;
  const remaining = o.at - s.n;
  if (remaining > 69) return null;
  const window = cueTime(o);
  const ready = remaining <= window;
  const safe = o.cover
    ? s.hidden && s.cover > remaining + Math.ceil(o.radius / 5)
    : s.air > 0 && s.air + remaining <= 31 && s.air + remaining >= 10;
  return {
    o,
    remaining,
    ready,
    safe,
    progress: Math.min(1, (69 - remaining) / (69 - window)),
    action: o.cover ? 'Hide' : 'Jump',
  };
}
export function pierStep(s, rng, bonk) {
  s.scroll = pierScroll(s.n);
  s.raw = Math.floor(s.scroll / 20);
  const zone = phase(s.n);
  if (zone !== s.zone) {
    s.zone = zone;
    s.entered = s.n;
    emit(s, 'pierZone', pierZones[zone], 480, 91, zone);
  }
  queue(s, rng);
  move(s);
  for (const o of s.objects) {
    const d = o.at - s.n;
    o.x = threatX(o, s.n);
    if (o.done) continue;
    if (d === 59) emit(s, 'pier' + warnings[o.kind], '', o.x, deckY - 80);
    if (d === cueTime(o) && !pierCue(s)?.safe) emit(s, 'pierPrompt', '', o.x, deckY - 60, +o.cover);
    if (!o.failed && !s.cooldown) collect(s, o);
    if (!o.failed && Math.abs(o.x - runnerX) < o.radius) {
      // A brief grace period at the outer edge makes a late tap recoverable.
      const jumping = s.height >= (o.kind === 'dog' ? 61 : o.kind === 'low' ? 57 : 8);
      const wrong = o.cover ? !s.hidden : !jumping;
      o.exposure = wrong ? (o.exposure || 0) + 1 : 0;
      if (o.exposure >= (o.cover ? 5 : 3)) caught(s, o, bonk);
    }
    if (o.x < runnerX - o.radius) {
      o.done = true;
      if (!o.failed) {
        s.escapes++;
        s.longest = Math.max(s.longest, ++s.chain);
        s.clearedAt = s.n;
        if (o.cover) s.hides++;
        if (o.kind === 'dog') s.dogs++;
        if (!s.cooldown)
          emit(s, 'dockClear', s.chain % 5 === 0 ? s.chain + ' clean!' : '', s.x, deckY - 130, s.chain);
      }
    }
  }
  s.objects = s.objects.filter((o) => o.x > -290);
}
