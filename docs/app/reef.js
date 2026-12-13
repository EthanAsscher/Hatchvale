// Fixed 50 Hz simulation. Each formation has a pickup on a clear line.
// The same moving centres drive both collision tests and animation.
export const reefZones = ['Coral Gardens', 'Kelp Forest', 'Glow Caverns'];
export const reefZone = (tick) => Math.min(2, Math.floor(tick / 750));
export const reefCharge = 300,
  dashTicks = 34;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const lanes = [139, 279, 415];
const kinds = ['shark', 'jelly', 'octo', 'puffer'];
const hazards = {
  shark: 'Shark bite!',
  jelly: 'Stung!',
  octo: 'Grabbed!',
  ink: 'Inked!',
  puffer: 'Prickled!',
};
export function diveIn(s, rand) {
  Object.assign(s, {
    size: 111,
    parries: 0,
    x: 195,
    y: 278,
    ty: 278,
    chain: 0,
    longest: 0,
    passed: 0,
    loot: 0,
    pearls: 0,
    blocks: 0,
    dash: 0,
    reload: 0,
    wake: [],
    distance: 0,
    stroke: 0,
    kicked: -100,
    swimming: false,
    grazes: 0,
    skimAt: -100,
    sting: '',
    stun: 0,
  });
  let lane = 1,
    number = 0;
  for (const [stage, count] of [8, 11, 13].entries()) {
    for (let j = 0; j < count; j++, number++) {
      const at = Math.round([78, 758, 1506][stage] + j * [85, 68, 56][stage]) + Math.round(rand(s) * 6 - 3);
      const speed = current(at);
      let next = number === 0 ? 1 : (lane + (rand(s) < 0.5 ? 1 : 2)) % 3;
      if (stage === 0 && Math.abs(next - lane) === 2) next = 1;
      const y = lanes[next] + Math.round(rand(s) * 26 - 13);
      const add = (kind, base, arrival = at, velocity = speed) => {
        s.objects.push({
          kind,
          at: arrival,
          speed: velocity,
          base,
          phase: rand(s) * 6.28,
          stage,
          x: 195 + arrival * velocity,
          y: base,
          bad: !!hazards[kind],
        });
      };
      add(number % 4 === 3 ? 'pearl' : 'coin', y);
      const free = [0, 1, 2].filter((l) => l !== next);
      if (number === 0) {
        // A visible first patrol under the coin teaches the dive immediately.
        add('shark', lanes[2]);
        lane = next;
        continue;
      }
      const first = number % 4 === 2 && next !== 1 ? 1 : lane;
      if (free[1] === first) free.reverse();
      const pair = stage === 0 ? j === 3 || j === 6 : stage === 1 ? j % 2 === 0 : j % 4 !== 1;
      for (let i = 0; i < (pair ? 2 : 1); i++) {
        // Introduce each creature on its own before mixing them.
        let kind = kinds[number <= 4 ? number - 1 : (number + 2 * i + Math.floor(rand(s) * 2)) % 4];
        if (i === 1 && kind === 'octo') kind = 'jelly';
        const base = lanes[free[i]];
        add(kind, base);
        if (kind === 'octo' && stage > 0) add('ink', base, at - 13, speed * 1.44);
      }
      lane = next;
    }
  }
}
function place(o, n) {
  const left = o.at - n;
  o.x = 195 + left * o.speed;
  const phase = n * 0.072 + o.phase;
  switch (o.kind) {
    case 'shark':
      // Quick lunge, preannounced by a red streak and a low warning.
      o.x += clamp(left, -20, 32) * 2.6;
      o.y = o.base + Math.sin(phase) * 14;
      o.rx = 88;
      o.ry = 54;
      break;
    case 'jelly':
      o.y = o.base + Math.sin(phase * 0.68) * (23 + o.stage * 4);
      o.rx = 53;
      o.ry = 66;
      break;
    case 'octo':
      o.y = o.base + Math.sin(phase) * 20;
      o.rx = 60;
      o.ry = 60;
      break;
    case 'ink':
      o.y = o.base + Math.sin(phase) * 14;
      o.rx = 44;
      o.ry = 41;
      break;
    case 'puffer':
      o.puff = clamp((53 - left) / 31, 0, 1) * clamp((left + 20) / 15, 0, 1);
      o.y = o.base + Math.sin(phase) * 15;
      o.rx = o.ry = 45 + 25 * o.puff;
      break;
    default:
      o.y = o.base + Math.sin(phase) * 9;
  }
}
const current = (n) => 6.6 + n * 0.0021;

// A stroke is one of three intentions. Neither height nor velocity comes from the device.
export function swim(s, action, x, y) {
  if (action === 1) {
    s.tap = true;
    return;
  }
  if (action !== 2 || x !== 195 || ![0, 270, 540].includes(y)) throw Error('Invalid swim control.');
  const stroke = y / 270 - 1;
  if (stroke === -1 && s.stroke !== -1 && s.n - s.kicked >= 8) {
    s.kicked = s.n;
    s.kick = true;
  }
  s.swimming = true;
  s.stroke = stroke;
}
export function reefStep(s, bonk) {
  const n = s.n,
    stage = reefZone(n);
  s.distance += current(n);
  const emit = (sound, amount = 0, label = '', x = s.x, y = s.y) => s.fx.push({ sound, amount, label, x, y });
  if (n === 750 || n === 1500) emit('deeper', stage);
  if (s.reload > 0 && !--s.reload) emit('charged');
  if (s.stun) s.stun--;
  if (s.dash) s.dash--;
  if (s.tap && !s.reload && !s.stun && !s.dash) {
    s.dash = dashTicks;
    s.reload = reefCharge;
    emit('surge');
  }
  const dash = Math.sin((Math.PI * s.dash) / dashTicks);
  s.x = 195 + dash * 89;
  // Drive against drag. Releasing a stroke still carries the pet upward before it arcs down.
  if (s.kick) {
    if (!s.stun) {
      s.vy -= 1.45;
      emit('reefKick');
    }
    s.kick = false;
  }
  const thrust = s.stroke < 0 ? -1.28 : s.stroke > 0 ? 1.55 : 1.07;
  const force = !s.swimming && n < 25 ? 0 : thrust;
  const max = s.dash ? 15 : 12.6;
  s.vy = clamp(s.vy * 0.91 + force * (s.dash ? 1.26 : 1), -max, max);
  s.y += s.vy;
  if (s.y < 102 || s.y > 452) {
    s.y = clamp(s.y, 102, 452);
    s.vy = 0;
  }
  const aim = s.vy * 2.15 + s.stroke * 5;
  s.angle += (aim - s.angle) * 0.21;
  s.wake.unshift([s.x, s.y, s.dash, s.stroke < 0, s.distance, s.vy]);
  if (s.wake.length > 33) s.wake.pop();
  for (const o of s.objects) {
    const left = o.at - n;
    if (o.done || left > 180 || left < -74) continue;
    place(o, n);
    if (o.kind === 'ink' && left > 40) continue;
    if (o.kind === 'shark' && left === 43) emit('reefFin');
    if (o.kind === 'ink' && left === 40) emit('squirt', 0, '', o.x, o.y);
    const dx = o.x - s.x,
      dy = o.y - s.y;
    if (!o.bad) {
      if (Math.hypot(dx * 0.88, dy) < 59 && !s.stun) {
        o.done = true;
        o.taken = true;
        const shell = o.kind === 'pearl';
        if (shell) {
          s.pearls++;
          s.reload = 0;
        } else s.loot++;
        s.chain++;
        s.longest = Math.max(s.longest, s.chain);
        const bonus = (shell ? 90 : 45) * Math.min(3, 1 + Math.floor(s.chain / 5));
        s.raw += bonus;
        emit(shell ? 'pearl' : 'reefCoin', s.chain, shell ? 'Dash ready!' : '+' + bonus, o.x, o.y);
      } else if (o.x < 128 && !o.passed) {
        o.passed = true;
        s.chain = 0;
      }
    } else if ((dx / o.rx) ** 2 + (dy / o.ry) ** 2 < 1) {
      o.done = true;
      if (s.dash) {
        s.blocks++;
        const parry = s.dash > dashTicks - 9;
        if (parry) s.parries++;
        s.raw += 120;
        emit('deflect', 0, parry ? 'Perfect block!' : 'Block +120', o.x, o.y);
      } else if (!s.cooldown) {
        s.sting = hazards[o.kind];
        s.chain = 0;
        s.stun = 16;
        bonk(s, s.sting);
      }
    } else if (o.x < 90 && !o.passed) {
      if (o.close && !s.cooldown && !s.dash && n - s.skimAt > 18) {
        s.grazes++;
        s.raw += 35;
        s.skimAt = n;
        emit('reefSkim', 0, 'Close! +35', s.x, s.y);
      }
      o.passed = true;
      if (o.kind !== 'ink') {
        s.passed++;
        s.raw += 15;
      }
    } else if (
      o.kind !== 'ink' &&
      !s.cooldown &&
      !s.dash &&
      (dx / (o.rx + 16)) ** 2 + (dy / (o.ry + 16)) ** 2 < 1
    )
      o.close = true;
  }
  if (n === s.limit && s.lives) s.reason = 'Reef complete!';
}
