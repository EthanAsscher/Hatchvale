// Coordinates and timing are shared by server replay, the animated throws and landing marks.
export const capacity = 6,
  dropOff = 186,
  rim = 341;
export const perches = [230, 507, 796];
export const looseSpeed = (n) => 650 - 55 * n;
export const coconutRound = (n) => (n < 750 ? 0 : n < 1500 ? 1 : 2);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function pilePosition(i, total) {
  const rows = [
    [],
    [[0, 0]],
    [
      [-18, 0],
      [18, 0],
    ],
    [
      [-34, 0],
      [0, 0],
      [34, 0],
    ],
  ];
  if (total <= 3) return rows[total][i];
  if (i < 3) return rows[3][i];
  if (i === 5) return [0, -57];
  return [total === 4 ? 0 : i === 3 ? -17 : 17, -29];
}
export function beginCatch(s) {
  Object.assign(s, {
    size: 124,
    y: 437,
    cargo: 0,
    delivered: 0,
    spilled: 0,
    trips: 0,
    cleanLoad: 0,
    biggest: 0,
    stun: 0,
    lastCatch: -100,
    lastDrop: -100,
    turn: 1,
    next: 8,
    wind: [null, null, null],
    lastAim: 480,
  });
}
function plan(s, random) {
  const wave = coconutRound(s.n),
    rank = s.n / s.limit;
  const index = s.count++;
  const bad =
    index > 1 &&
    (index === 3 ||
      (index === 5 && !wave) ||
      (index > 5 && !s.lastBad && (s.sinceBad >= 3 || random() < 0.28 + 0.32 * rank)));
  s.lastBad = bad;
  s.sinceBad = bad ? 0 : (s.sinceBad || 0) + 1;
  // Aim a subset of hazards at where the keeper stood at wind-up. Never track after that.
  const near = s.x > 230 ? s.x : s.lastAim;
  const offset = (random() - 0.5) * 2;
  let target =
    index === 0
      ? 480
      : index === 1
        ? 644
        : bad && random() < 0.72
          ? near + offset * 46
          : !bad && random() < 0.61
            ? s.lastAim + offset * 290
            : 265 + random() * 600;
  if (target > 880) target = 880 - (target - 880) * 0.75;
  // The bear is a safe zone. Waiting there cannot score a free delivery.
  const minTarget = dropOff + 84;
  if (target < minTarget) target = minTarget + (minTarget - target) * 0.75;
  target = Math.round(clamp(target, minTarget, 884));
  if (!bad) s.lastAim = target;
  const picks = [0, 1, 2].filter((i) => i !== s.lastThrower);
  const j = index === 0 ? 1 : picks[Math.floor(random() * picks.length)];
  s.lastThrower = j;
  const kind = bad
    ? index === 3
      ? 'banana'
      : index === 5
        ? 'anvil'
        : random() < 0.52
          ? 'banana'
          : 'anvil'
    : 'nut';
  const aim = target > perches[j] ? 1 : -1;
  const launch = s.n + Math.round(25 - rank * 9);
  const land = launch + Math.round(60 - 20 * rank + (kind === 'anvil' ? -5 : 0));
  s.next = s.n + Math.round(51 - 24 * rank + 4 * random() - (wave === 2 && index % 5 === 0 ? 6 : 0));
  // Last throw leaves time to run back from the far edge, even with a full load.
  if (land > s.limit - 124) {
    s.next = Infinity;
    return;
  }
  const o = {
    kind,
    bad,
    j,
    aim,
    from: perches[j] + aim * 46,
    start: s.n,
    launch,
    land,
    target,
    x: perches[j],
    y: 72,
  };
  s.wind[j] = o;
  s.objects.push(o);
}
export function catchStep(s, rand, bonk) {
  const tick = s.n;
  if (s.stun > 0) s.stun--;
  const dx = clamp(s.tx, 171, 897) - s.x;
  const speed = looseSpeed(s.cargo);
  const wanted = s.stun ? 0 : clamp(dx * 19, -speed, speed);
  // Turn quickly, then settle into the heavier top speed.
  s.vx += clamp(wanted - s.vx, -144, 144);
  s.x = clamp(s.x + s.vx * 0.02, 171, 897);
  if (Math.abs(s.vx) > 24) s.turn = Math.sign(s.vx);
  s.angle = s.vx / 88;
  if (tick >= s.next) plan(s, () => rand(s));
  if (tick === 750 || tick === 1500) s.fx.push({ sound: 'wave', round: coconutRound(tick) });
  if (s.x < dropOff + 1 && s.cargo) {
    const amount = s.cargo;
    s.raw += amount;
    s.trips++;
    if (!s.spilled) s.cleanLoad = s.raw;
    s.biggest = Math.max(s.biggest, amount);
    s.delivered = amount;
    s.lastDrop = tick;
    s.cargo = 0;
    s.fx.push({ sound: 'deliver', amount, x: s.x });
  }
  for (const o of s.objects) {
    if (tick < o.launch) continue;
    if (tick === o.launch) s.fx.push({ sound: o.bad ? 'laugh' : 'throw', j: o.j });
    const f = (tick - o.launch) / (o.land - o.launch);
    o.x = o.from + (o.target - o.from) * f;
    o.y = 80 + (rim - 80) * f - 356 * f * (1 - f);
    if (tick === o.land && Math.abs(o.target - s.x) < (o.bad ? 58 : 74)) {
      o.done = true;
      if (o.bad) {
        if (!s.cooldown) {
          const amount = s.cargo;
          s.fx.push({ sound: 'spill', kind: o.kind, x: s.x, amount });
          s.lostLoad = amount;
          s.spilled += amount;
          s.cargo = 0;
          s.stun = 17;
          s.vx = 0;
          bonk(s, o.kind === 'banana' ? 'Slip!' : 'Clang!');
        }
      } else if (s.cargo < capacity) {
        s.cargo++;
        s.lastCatch = tick;
        s.fx.push({ sound: 'catch', x: s.x, amount: s.cargo });
      } else s.fx.push({ sound: 'full', x: s.x });
    } else if (tick === o.land) {
      o.done = true;
      s.fx.push({
        sound: 'missedThrow',
        kind: o.kind,
        x: o.target,
        spin: o.aim,
        spinAtImpact: tick - o.launch,
      });
    }
  }
  s.objects = s.objects.filter((o) => !o.done && o.y < 550);
}
