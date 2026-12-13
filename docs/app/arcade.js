import { jetty, rodInput, fishingStep } from './fishing.js';
import { startSplash, splashInput, splashStep } from './splash.js';
import { skills, skillMask, goalProgress } from './skillStars.js';
import { isExpedition, startExpedition, expeditionControl, expeditionStep } from './expeditions.js';
import { startPier, pierInput, pierStep } from './nightPier.js';
import { lightVolcano, leapControl, volcanoStep } from './lava.js';
import { diveIn, reefStep, swim } from './reef.js';
import { putIn, surfStep } from './surf.js';
import { boardCart, cartControl, cartStep } from './crystal.js';
import { launchGlider, glide } from './glider.js';
import { beginCatch, catchStep } from './coconut.js';
import { adventures, livesPerRun, validGame } from './adventures.js';
import { startSled, steerSled, sledStep, soloRivals, raceRivals } from './sled.js';
// Virtual 960 x 540 world. Clients record input changes, never points or payouts.
export const stepMs = 20,
  dt = stepMs / 1000;
function rand(s) {
  s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0;
  return s.rng / 4294967296;
}
function note(s, sound, label, x = s.x, y = s.y) {
  s.fx.push({ sound, label, x, y });
}
function bonk(s, label = 'Oops!', penalty = 0) {
  if (s.cooldown > 0) return;
  s.lives = Math.max(0, s.lives - 1);
  s.cooldown = s.k === 5 ? 73 : s.k === 6 ? 44 : 50;
  s.hurtAt = s.n;
  if (!s.lives) s.reason = 'Out of hearts';
  s.raw = Math.max(0, s.raw - penalty);
  note(s, 'low', label);
}
export function createGame(run) {
  if (!validGame(run.k)) throw Error('Unavailable adventure.');
  const { k, seed } = run,
    game = adventures[k];
  const s = {
    k,
    rng: seed,
    n: 0,
    t: 0,
    raw: 0,
    objects: [],
    fx: [],
    x: 480,
    y: 270,
    tx: 480,
    ty: 270,
    vx: 0,
    vy: 0,
    down: false,
    angle: 0,
    size: 90,
    cooldown: 0,
    lives: livesPerRun,
    hurtAt: -100,
    next: 0,
    count: 0,
    ended: false,
    onlineDuel: run.onlineDuel === true,
    limit: game.seconds ? Math.round(game.seconds / dt) : run.onlineDuel ? 9000 : 30000,
  };
  switch (k) {
    case 0:
      boardCart(s);
      break;
    case 2:
      diveIn(s, rand);
      break;
    case 3:
      lightVolcano(s, rand);
      break;
    case 4:
      launchGlider(s, rand);
      break;
    case 5:
      beginCatch(s);
      break;
    case 9:
      putIn(s, rand);
      break;
    case 10:
      startSled(s, run, rand);
      s.field = soloRivals(run, createGame);
      s.place = 1;
      s.lastPass = -90;
      break;
    case 11:
      jetty(s, rand);
      break;
    case 12:
      startPier(s, rand);
      break;
    case 16:
      startSplash(s, run);
      break;
    default:
      if (isExpedition(k)) startExpedition(s, rand);
      break;
  }
  return s;
}
export function control(s, [, action, x, y]) {
  if (s.k === 11) return rodInput(s, action, x, y);
  if (s.k === 16) return splashInput(s, action, x, y);
  if (s.k === 12) return pierInput(s, action, x, y);
  if (isExpedition(s.k)) return expeditionControl(s, action, x, y);
  if (s.k === 3) return leapControl(s, action, x, y);
  if (s.k === 10) return steerSled(s, action, x, y);
  if (s.k === 0) {
    if (action !== 2 || x > 15 || y !== 0) throw Error('Invalid cart controls.');
    return cartControl(s, x);
  }
  if (s.k === 2) return swim(s, action, x, y);
  if (s.k === 9 && action === 1) {
    s.surfTaps++;
    return;
  }
  s.tx = x;
  s.ty = y;
  if (action === 1) {
    s.tap = true;
    s.down = true;
  }
  if (action === 0) {
    s.released = s.down;
    s.down = false;
  }
}
export function step(s) {
  if (s.ended) return;
  s.n++;
  s.t = s.n * dt;
  s.fx = [];
  if (s.cooldown > 0) s.cooldown--;
  switch (s.k) {
    case 0:
      cartStep(s, bonk);
      break;
    case 2:
      reefStep(s, bonk);
      break;
    case 4:
      glide(s, bonk);
      break;
    case 3:
      volcanoStep(s, bonk, rand);
      break;
    case 5:
      catchStep(s, rand, bonk);
      break;
    case 9:
      surfStep(s, bonk);
      break;
    case 10:
      sledStep(s, bonk);
      if (s.field.length) raceRivals(s, step);
      break;
    case 11:
      fishingStep(s, rand);
      break;
    case 12:
      pierStep(s, rand, bonk);
      break;
    case 16:
      splashStep(s);
      break;
    default:
      if (isExpedition(s.k)) expeditionStep(s, rand, bonk);
      break;
  }
  s.tap = false;
  s.released = false;
  if (((s.k !== 3 || s.onlineDuel) && s.n >= s.limit) || (s.k !== 16 && s.lives === 0)) s.ended = true;
  if (s.ended && !s.reason) s.reason = adventures[s.k].seconds ? 'Time’s up' : 'Run complete';
}
export function replayResult(run, inputs, frames, target = null) {
  const s = createGame(run);
  const invalid = () => {
    throw Error('Invalid adventure replay.');
  };
  if (
    !Number.isInteger(frames) ||
    frames < 1 ||
    frames > (s.k === 3 ? 86400000 / stepMs : s.limit) ||
    !Array.isArray(inputs) ||
    inputs.length > 4 * frames
  )
    invalid();
  let i = 0;
  while (s.n < frames && !s.ended) {
    let changes = 0;
    while (i < inputs.length && inputs[i]?.[0] === s.n) {
      const e = inputs[i++];
      if (
        ++changes > 4 ||
        !Array.isArray(e) ||
        e.length !== 4 ||
        !e.every(Number.isInteger) ||
        e[1] < 0 ||
        e[1] > 2 ||
        e[2] < 0 ||
        e[2] > 960 ||
        e[3] < 0 ||
        e[3] > 540
      )
        invalid();
      control(s, e);
    }
    step(s);
  }
  // A friendly duel can finish once the active keeper beats a verified final score.
  const clinched = run.onlineDuel && Number.isInteger(target) && s.raw > target;
  if ((!s.ended && !clinched) || s.n !== frames || i !== inputs.length) invalid();
  return {
    raw: s.raw,
    ...(s.k === 11
      ? { loot: s.loot, basket: s.basket, perfect: s.perfect, combo: s.combo, crowns: s.crowns }
      : {}),
    ...(s.k === 16
      ? {
          loot: s.loot,
          direct: s.direct,
          prizes: s.prizes,
          victory: s.victory,
          remaining: s.duel.hp[0],
          rival: s.duel.hp[1],
          turns: s.duel.spent[0],
        }
      : {}),
    ...(skills[s.k] ? { skill: skillMask(s.k, s), progress: goalProgress(s.k, s) } : {}),
    ...(isExpedition(s.k)
      ? {
          loot: s.loot,
          perfect: s.perfect,
          blocks: s.blocks,
          clears: s.clears,
          hits: s.hits,
          longest: s.longest,
          uses: s.ability,
          ...(s.k === 6 ? { vaults: s.highVaults } : {}),
          ...(s.k === 7 ? { altitude: s.altitude, asteroids: s.asteroids } : {}),
          grazes: s.grazes || 0,
          zone: s.zone,
        }
      : {}),
    ...(s.k === 12
      ? {
          loot: s.loot,
          zone: s.zone,
          hides: s.hides,
          dogs: s.dogs,
          keys: s.keys,
          escapes: s.escapes,
          longest: s.longest,
        }
      : {}),
    ...(s.k === 3
      ? {
          loot: s.loot,
          top: s.top,
          springs: s.springs,
          landings: s.landings,
          doubles: s.doubles,
          sunGems: s.sunGems,
          saves: s.saves,
          longest: s.longest,
        }
      : {}),
    ...(s.k === 10
      ? {
          loot: s.loot,
          ramps: s.ramps,
          doubles: s.doubles,
          peak: Math.round(s.peak),
          spinClears: s.spinClears,
          driftClears: s.driftClears,
          pads: s.pads,
          tricks: s.tricks,
          cleared: s.cleared,
          longest: s.longest,
          route: s.route,
          place: s.place,
        }
      : {}),
    ...(s.k === 2
      ? {
          loot: s.loot,
          pearls: s.pearls,
          grazes: s.grazes,
          longest: s.longest,
          blocks: s.blocks,
          passed: s.passed,
        }
      : {}),
    reason: s.reason,
    lives: s.lives,
    ...(s.k === 9
      ? {
          loot: s.loot,
          tricks: s.tricks,
          doubles: s.doubles,
          escapes: s.escapes,
          sharkJumps: s.sharkJumps,
          drops: s.drops,
          bestSpeed: Math.round(s.bestSpeed * 3.6),
          deep: s.deep,
          maxTube: s.maxTube,
        }
      : {}),
    ...(s.k === 0
      ? {
          loot: s.loot,
          grinds: s.grinds,
          tricks: s.tricks,
          clears: s.clears,
          longest: s.longest,
          obstacles: s.events.length,
          bestLink: s.bestLink,
          bestLinkScore: s.bestLinkScore,
          bestAir: s.bestAir,
          perfect: s.perfect,
        }
      : {}),
    ...(s.k === 4
      ? {
          perfect: s.perfect,
          longest: s.longest,
          missed: s.missed,
          repairs: s.repairs,
          dodges: s.dodges,
          nearMisses: s.nearMisses,
        }
      : {}),
    ...(s.k === 5 ? { trips: s.trips, spilled: s.spilled, unbanked: s.cargo, biggest: s.biggest } : {}),
  };
}
export function replay(run, inputs, frames) {
  return replayResult(run, inputs, frames).raw;
}
