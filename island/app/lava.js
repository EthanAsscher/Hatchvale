// Heights are world-space feet positions. A normal rebound reaches one shelf.
// A second impulse near the apex can clear two. Each platform catches once.
export const ledgeHeight = 112;
export const caldera = ['Ember Hollow', 'Crystal Fault', 'Sunspire', 'Aurora Rift', 'Ashfall', 'Eclipse'];
// A normal bounce gains about 2.45 units/tick. Beyond the fifth
// district players need double jumps and updrafts to outrun the surface.
export const climbHeat = (top) => Math.min(3.25, 1.26 * 1.0145 ** Math.min(70, top));
export const canRescue = (s) => s.second && !s.bounce && s.vz < 0 && s.z < (s.top + 1) * ledgeHeight;
// Use the remaining rise to indicate which shelf the player can currently reach.
export function landingRow(s) {
  const peak = s.z + Math.max(0, s.vz - 0.27) ** 2 / 1.08;
  return Math.max(s.top + 1, Math.floor(peak / ledgeHeight));
}
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const rockX = (p, n) => p.x + p.swing * Math.sin(p.phase + n * p.rate);
export const vent = (p, n) => {
  if (!p.hot) return 0;
  const age = (n + p.offset) % p.period;
  return age < 33 ? 2 : age > p.period - 32 ? 1 : 0;
};
export function lightVolcano(s, rand) {
  Object.assign(s, {
    x: 480,
    tx: 480,
    y: 343,
    z: 0,
    vz: 0,
    cam: 0,
    top: 0,
    size: 96,
    face: 1,
    lava: -157,
    landed: 0,
    bounce: 20,
    second: true,
    shield: false,
    streak: 0,
    longest: 0,
    loot: 0,
    landings: 0,
    doubles: 0,
    skips: 0,
    saves: 0,
    sunGems: 0,
    nearLava: false,
    zone: 0,
    entered: 0,
    wake: [],
    lift: 0,
    burst: 0,
    built: -1,
    lastLane: 2,
    springs: 0,
    rush: 0,
  });
  extend(s, rand);
}
function extend(s, rand) {
  // Keep only the visible neighbourhood in memory, with deterministic RNG
  // independent of the player’s choice of landing or skip.
  let last = s.lastLane;
  const start = s.objects.findIndex((q) => q.row >= s.top);
  if (start > 0) {
    s.objects.splice(0, start);
    s.landed -= start;
    s.objects.forEach((p, i) => (p.index = i));
  }
  const xs = [148, 314, 480, 646, 812];
  for (let row = s.built + 1; row <= s.top + 13; row++) {
    s.built = row;
    const stage = clamp(Math.floor((row - 1) / 12), 0, 5);
    let main = last;
    if (row) {
      const max = stage === 0 ? 1 : 2;
      const paths = [0, 1, 2, 3, 4].filter((j) => j !== last && Math.abs(last - j) <= max);
      main = paths[Math.floor(rand(s) * paths.length)];
    }
    const add = (i, alt = false) => {
      const special = row > 0 && row % 12 === 6 && !alt;
      const moving = row > 5 && (alt || rand(s) < 0.19 + stage * 0.21);
      const spring = !alt && row >= 10 && row % 9 === 1;
      const brittle = !spring && row >= 18 && row % 4 === 2;
      const hot = alt && row > 8 && (stage >= 2 || row % 3 !== 0);
      s.objects.push({
        row,
        x: xs[i],
        z: row * ledgeHeight,
        alt,
        spring,
        brittle,
        w: row === 0 ? 224 : Math.max(61, (alt ? 128 : 187) * 0.988 ** row),
        swing: moving ? 28 + stage * 10 : 0,
        phase: rand(s) * 6.28,
        rate: 0.036 + stage * 0.009 + Math.min(0.022, Math.max(0, row - 45) * 0.0006),
        hot,
        period: 129 - 10 * stage,
        offset: Math.floor(rand(s) * 90),
        prize: spring
          ? ''
          : special
            ? 'shield'
            : !alt && row % 12 === 3
              ? 'sun'
              : !alt && row % 3
                ? 'coin'
                : '',
        index: s.objects.length,
      });
    };
    add(main);
    if (row > 1) {
      const options = [0, 1, 2, 3, 4].filter(
        (j) => Math.abs(j - main) >= 2 && Math.abs(j - last) <= 2 && j !== last,
      );
      if (options.length) add(options[Math.floor(rand(s) * options.length)], true);
    }
    s.lastLane = last = main;
  }
}
export function leapControl(s, action, x, y) {
  if (y !== 0 || !((action === 1 && x === 0) || action === 2)) throw Error('Invalid leap controls.');
  if (action === 1) s.tap = true;
  else s.tx = clamp(x, 56, 904);
}
export function volcanoStep(s, bonk, rand) {
  const fx = (sound, label = '', amount = 0, x = s.x, z = s.z) => s.fx.push({ sound, label, amount, x, z });
  // The surface is lethal even during the damage cooldown. A shield only absorbs a vent.
  function submerge() {
    s.ended = true;
    s.reason = 'Fell into lava!';
    s.lives = 0;
    s.streak = s.bounce = 0;
    s.second = s.shield = false;
    s.hurtAt = s.n;
    s.z = s.lava;
    s.y = 343 + s.cam - s.z;
    fx('low', '');
  }
  if (s.z <= s.lava) return submerge();
  if (s.burst) s.burst--;
  if (s.tap && !s.bounce && s.second) {
    // A late save must still reach the shelf, even from just above the lava.
    const rise = (s.top + 1) * ledgeHeight + 42 - s.z;
    s.vz = canRescue(s) ? Math.sqrt(1.08 * rise) + 0.28 : 13.1;
    s.second = false;
    s.doubles++;
    s.burst = 20;
    fx('flareJump');
  }
  const p = s.objects[s.landed],
    frozen = !!s.bounce;
  if (frozen) {
    s.z = p.z;
    if (s.n > 20) s.x = rockX(p, s.n) + s.lift;
    if (!--s.bounce) {
      p.spent = s.n;
      s.vz = p.spring ? 17.1 : 13.7;
      if (p.spring) {
        s.springs++;
        s.burst = 20;
        fx('flareJump', 'Updraft!');
      }
      fx('lavaHop', '', s.streak);
    }
  } else {
    const target = clamp((s.tx - s.x) * 0.31, -12.8, 12.8);
    s.vx += (target - s.vx) * 0.41;
    s.x = clamp(s.x + s.vx, 53, 907);
    if (Math.abs(s.vx) > 1) s.face = Math.sign(s.vx);
    const before = s.z;
    s.vz -= 0.54;
    if (canRescue(s)) s.vz = Math.max(-6.5, s.vz);
    s.z += s.vz;
    if (s.vz < 0) {
      for (const q of s.objects) {
        if (q.row <= s.top || before < q.z || s.z > q.z) continue;
        const dx = s.x - rockX(q, s.n);
        if (Math.abs(dx) > q.w / 2 + 10) continue;
        if (vent(q, s.n) === 2 && !s.cooldown) {
          if (s.shield) {
            s.shield = false;
            s.saves++;
            fx('crystalBreak', 'Saved!');
          } else {
            bonk(s, 'Too hot!');
            s.streak = 0;
            s.vz = 11;
            s.z = q.z;
            s.second = true;
            s.fx.at(-1).z = s.z;
            break;
          }
        }
        s.z = q.z;
        s.vz = 0;
        s.vx = 0;
        s.bounce = q.brittle ? 1 : 5;
        s.landed = q.index;
        s.second = true;
        s.lift = clamp(dx, -q.w * 0.41, q.w * 0.41);
        const jump = q.row - s.top;
        if (jump > 1) s.skips++;
        s.top = q.row;
        s.landings++;
        const center = Math.abs(dx) < q.w * 0.26;
        s.streak = center ? s.streak + 1 : 0;
        s.longest = Math.max(s.longest, s.streak);
        s.raw = s.top;
        if (q.prize === 'sun' && center) {
          q.taken = true;
          s.sunGems++;
          s.lava -= ledgeHeight;
          s.rush = 60;
          fx('sunGem', 'Lava slowed!', s.sunGems);
        } else
          fx(
            'lavaLand',
            jump > 1 ? 'Double!' : q.brittle ? 'Quick hop!' : s.streak > 1 ? 'Perfect ×' + s.streak : '',
            s.streak,
          );
        if (q.prize === 'coin' && s.loot < 24) {
          q.taken = true;
          s.loot++;
          fx('emberCoin', '', s.loot);
        } else if (q.prize === 'shield') {
          q.taken = true;
          s.shield = true;
          fx('crystalOn', 'Shield!');
        }
        if (Math.floor(s.top / 12) !== s.zone) {
          s.zone++;
          s.entered = s.n;
          fx('caldera', '', Math.min(2, s.zone));
        }
        extend(s, rand);
        break;
      }
    }
  }
  // The surface follows the climb. Check actual contact, never the height of a prior ledge.
  const base = ledgeHeight * s.top;
  if (s.rush) s.rush--;
  s.lava = Math.max(base - 181, s.lava + climbHeat(s.top) * (s.rush ? 0.48 : 1));
  if (!s.ended && s.lives && s.z <= s.lava) return submerge();
  const danger = !s.ended && s.vz < 0 && s.z - s.lava < 125;
  if (!s.nearLava && danger) fx('lavaAlert');
  s.nearLava = danger;
  const camGoal = Math.max(base, s.z - 99);
  s.cam += (camGoal - s.cam) * (camGoal >= s.cam ? 0.18 : 0.06);
  s.y = 343 + s.cam - s.z;
  s.angle += (s.vx * 1.3 - s.angle) * 0.21;
  s.wake.unshift([s.x, s.z, s.burst]);
  if (s.wake.length > 18) s.wake.pop();
}
