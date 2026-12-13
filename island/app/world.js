import { circuitGames, circuitSeed, postCircuit, circuitBoard } from './circuit.js';
import { editions, plannedPacks, weeklySupply } from './editions.js';
import { founderCap, darkStarter, shelfKey } from './protocol.js';
import {
  addExchange,
  newWallet,
  vacant,
  gemCost,
  coinQuote,
  decor,
  placeDecor,
  settle,
  transfer,
  clearTrades,
  unlist,
  releaseBid,
  notify,
  keyOf,
  yieldAt,
  shift,
  nextBid,
} from './exchange.js';
import {
  prices,
  caps,
  shaftCost,
  flightScores,
  cupAward,
  rankBy,
  rewardRuns,
  gemMilestone,
  trophyTotal,
  mining,
  rideBoost,
  bonusCoins,
  treats,
  bedCost,
  islands,
} from './progression.js';
function resetLimits(u, n) {
  u.orders = { n, used: [0, 0] };
}
function pairKey(i, k) {
  return Math.min(i, k) + '_' + Math.max(i, k);
}
function gems(u, n) {
  check(Number.isSafeInteger(n) && n > 0 && u.gems >= n, 'You need more gems.');
  u.gems -= n;
}
function peer(w, u, k) {
  check(Number.isInteger(k) && k !== u.i && w.people[k]?.started, 'Keeper unavailable.');
  return w.people[k];
}
const validSwap = (u, p) => p && p.o === u.i && p.r >= 0 && p.l && !p.ask && !reserved(u, p.id);
import {
  day,
  cycle,
  slot,
  cost,
  dragons,
  reserved,
  costumes,
  power,
  stage,
  lineups,
  weights,
  odds,
} from './catalog.js';
import { hatchDelay, remainingPercent, caveLevel, caveCosts } from './nursery.js';
import { skills } from './skillStars.js';
import { isExpedition } from './expeditions.js';
import { skyGame, skySeed, skyTrophies } from './multiplayer.js';
import { paradeScore } from './progression.js';
import { sledSeed, finishLine, sledVersion } from './sled.js';
import { validGame, medalScore, recordKey, pickupGame } from './adventures.js';
import { stepMs, replayResult } from './arcade.js';
const rideVersion = (k) => (k === 10 ? sledVersion : [0, 3, 7].includes(k) ? 3 : 2);
const newCourse = (k) => [0, 2, 3, 4, 6, 7, 9, 10].includes(k);
import { duration, scoreRun, winnings, pickupBase } from './course.js';
const check = (ok, msg = 'That action is unavailable.') => {
  if (!ok) throw Error(msg);
};
const str = (s, n = 14) =>
  String(s || '')
    .replace(/[^A-Za-z0-9 '-]/g, '')
    .trim()
    .slice(0, n)
    .trim();
const spend = (u, n) => {
  check(Number.isSafeInteger(n) && n >= 0 && u.coins >= n, 'You need more coins.');
  u.coins -= n;
};
const history = (p, t, m, ...keepers) => p.log.push([t, m, ...keepers]);
const all = (w) => Object.values(w.people);
const free = vacant;
const space = (w, u) => check(free(w, u) > 0, 'Every slot is full.');
const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
const pick = (a) => a[Math.floor(random() * a.length)];
export function draw(pool, roll = random()) {
  const chances = odds(pool);
  let target = roll * 100;
  for (let r = 0; r < chances.length; r++) {
    target -= chances[r];
    if (target < 0) return pick(pool.filter((p) => p.r === r));
  }
  return pool.at(-1);
}
function issue(w, n, t) {
  const keepers = all(w).filter((x) => t - x.seen < 28 * day);
  const spaces = keepers.reduce((v, u) => v + free(w, u), 0);
  const add = Math.min(70, Math.floor(spaces * 0.25 + keepers.length * 0.1));
  const counts = [];
  const planned = plannedPacks(editions[n], lineups);
  lineups.forEach((rows, pack) => {
    const candidates = rows.flatMap((row, r) => row.map((k) => ({ k, r })));
    const list =
      planned?.[pack] ??
      (n === 2 ? candidates : rows.map((row, r) => ({ k: row[(n + pack + r) % row.length], r })));
    const allocation = n > 2 && !planned ? weeklySupply(add, weights) : null;
    const capacity = Object.fromEntries(list.map((q) => [q.k, q.count ?? allocation?.[q.r] ?? 1]));
    if (!planned && n === 2) for (let i = 0; i < add; i++) capacity[draw(list).k]++;
    counts.push(Object.values(capacity).reduce((a, b) => a + b, 0));
    for (const { k, r } of list)
      for (let s = 1; s <= capacity[k]; s++)
        w.pets.push({ id: w.next++, k, r, s, total: capacity[k], pack, n, o: 0, log: [] });
  });
  const stock = {};
  for (const k of [
    [1, 3, 5, 6],
    [2, 4, 7, 6],
    [4, 3, 7, 5],
    [1, 2, 5, 7],
  ][(n - 2) % 4]) {
    const total = Math.max(1, Math.ceil((keepers.length + 2) / [1, 2, 3, 6, 10][costumes[k][2]]));
    stock[k] = { left: total, total };
  }
  w.release = { n, t, counts, stock };
  beachIssue(w);
}
// Add the island collection to an existing week without refilling its other limited items.
function beachIssue(w) {
  const batch = w.release;
  const count = all(w).length;
  const styles = batch.n === 2 ? [9, 10, 11, 12, 13, 14] : batch.n % 2 ? [9, 11, 12] : [10, 13, 14];
  for (const k of styles) {
    const total = Math.max(1, Math.ceil((count + 2) / [1, 2, 3, 6, 10][costumes[k][2]]));
    batch.stock[k] ??= { left: total, total };
  }
  batch.beach = true;
}
export function createWorld(now) {
  const w = {
    version: 2,
    next: 1,
    people: {},
    keys: {},
    pets: [],
    round: Math.floor(now / day),
    messages: [],
    clans: {},
    nextClan: 1,
    nextUser: 1,
    founders: 0,
  };
  addExchange(w);
  issue(w, 2, now);
  return w;
}
function migrate(w, t) {
  // Preserve public serials, player ownership, paid items, listings and earned rewards.
  for (const p of w.pets)
    if (w.people[p.o]?.bot || p.o === 0) {
      if (w.people[p.o]?.bot) history(p, t, 'Retired from the original edition');
      p.o = -1;
      delete p.ask;
    }
  for (const u of all(w)) {
    if (u.bot) {
      delete w.people[u.i];
      continue;
    }
    if (u.job) {
      u.coins += [80, 50, 260, 720][u.job.k];
      delete u.job;
    }
    u.lastRuns = [];
    u.wardOrigins = Object.fromEntries(u.ward.map((k) => [k, 0]));
  }
  const old = [
    'Hello, keepers!',
    'Lovely dragons!',
    'Fancy a trade?',
    'Good luck in the cup!',
    'I just hatched an egg!',
    'See you in the meadow!',
  ];
  w.messages = w.messages
    .reverse()
    .filter((m) => w.people[m[0]])
    .map(([i, k, t]) => [i, old[k], t]);
  w.clans = {};
  w.nextClan = 1;
  w.nextUser = Math.max(0, ...all(w).map((x) => x.i)) + 1;
  w.version = 2;
  issue(w, Math.max(2, w.release.n + 1), t);
}
export function addPlayer(w, key, now, signupName) {
  if (w.keys[key]) return w.people[w.keys[key]];
  const i = w.nextUser++;
  const taken = new Set(all(w).map((keeper) => keeper.name.toLowerCase()));
  // A keeper can already have claimed the requested public name through a rename.
  const base = typeof signupName === 'string' && /^[A-Za-z][A-Za-z0-9_]{2,23}$/.test(signupName)
    ? signupName
    : 'Keeper ' + i;
  let defaultName = base;
  for (let v = 1; taken.has(defaultName.toLowerCase()); v++) {
    const suffix = '-' + v;
    defaultName = base.slice(0, 24 - suffix.length) + suffix;
  }
  const u = {
    ...newWallet(),
    mineLevel: 1,
    island: 0,
    islands: [0],
    orders: { n: w.release.n, used: [0, 0] },
    name: defaultName,
    i,
    seen: now,
    cap: 2,
    coins: 450,
    ward: [0],
    wardOrigins: {},
    mail: [],
    recent: [],
    won: 0,
    trophies: 0,
    high: 0,
    lastRuns: [],
  };
  w.people[i] = u;
  w.keys[key] = i;
  return u;
}
export function board(w) {
  return rankBy(
    all(w)
      .filter((x) => x.entry)
      .map(({ i, entry: { id, k, score } }) => ({ i, id, k, score })),
    'score',
  );
}
function skyBoard(w) {
  return rankBy(
    all(w)
      .filter((u) => u.sky?.day === w.round && u.sky.game === skyGame(w.round) && u.sky.score > 0)
      .map(({ i, sky: { score, pet } }) => ({ i, score, pet })),
    'score',
  );
}
export function advance(w, t) {
  let dirty = false;
  if (!w.version || w.version === 1) {
    migrate(w, t);
    dirty = true;
  }
  dirty = settle(w, t) || dirty;
  if (w.founders === undefined) {
    w.founders = 0;
    for (const u of all(w)
      .filter((p) => p.started || p.starterEgg)
      .sort((a, b) => a.i - b.i)
      .slice(0, founderCap))
      u.founder = ++w.founders;
    dirty = true;
  }
  for (const u of all(w)) {
    // Retired starts are not forfeits. Restore only the open attempt, keeping completed scores.
    if (
      u.run &&
      (!validGame(u.run.k) ||
        (newCourse(u.run.k) &&
          u.run.rideVersion !== rideVersion(u.run.k) &&
          (u.run.k !== 0 || u.run.rails)) ||
        (isExpedition(u.run.k) && !u.run.course) ||
        (u.run.k === 12 && !u.run.pier) ||
        (u.run.k === 11 && !u.run.angling) ||
        (u.run.k === 16 && u.run.cpu === undefined) ||
        (u.run.k === 10 && u.run.snow === undefined) ||
        (u.run.k === 3 && !u.run.volcano))
    ) {
      const tail = u.lastRuns?.at(-1);
      if (!u.run.practice && tail?.k === u.run.k && tail.score === null) u.lastRuns.pop();
      delete u.run;
      dirty = true;
    }
    if (!u.orders) {
      dirty = true;
      u.mineLevel = 1;
      u.island = 0;
      u.islands = [0];
      resetLimits(u, w.release.n);
      for (const p of w.pets)
        if (
          p.n === w.release.n &&
          p.sealed &&
          p.pack != null &&
          (p.log[0]?.[1] === 'Incubation started by ' + u.name ||
            (p.o === u.i && !p.log.some((e) => / sold | traded /.test(e[1]))))
        )
          u.orders.used[p.pack]++;
    }
  }
  if (!w.release.beach) {
    beachIssue(w);
    dirty = true;
  }
  const d = Math.floor(t / day);
  if (d !== w.round) {
    for (const row of circuitBoard(w)) {
      const u = w.people[row.i];
      u.lastCircuit = { ...row, day: w.round };
      if (row.completed === 3) u.circuitsCompleted = (u.circuitsCompleted || 0) + 1;
      delete u.circuit;
    }
    const results = skyBoard(w);
    for (const { i, place, score } of results) {
      const u = w.people[i];
      const trophies = skyTrophies(place);
      u.trophies = trophyTotal(u) + trophies;
      if (place === 1) u.skyWins = (u.skyWins || 0) + 1;
      u.skyResult = { game: skyGame(w.round), day: w.round, score, place, trophies, total: results.length };
    }
    const ranks = board(w);
    const places = new Map(ranks.map((row) => [row.i, row.place]));
    for (const u of all(w)) {
      if (u.entry) {
        const pos = places.get(u.i);
        const award = cupAward(u.entry.score, pos);
        if (u.entry.parade) award.trophies = 0;
        u.trophies = trophyTotal(u) + award.trophies;
        u.mail.push({ ...u.entry, ...award, pos, outOf: ranks.length, d: w.round });
        if (pos === 1) u.won++;
        u.high = Math.max(u.high, u.entry.score);
        const p = w.pets.find((p) => p.id === u.entry.id);
        if (p)
          history(p, t, (u.entry.parade ? 'Pet Parade' : 'Sky Cup') + ' · #' + pos + ' of ' + ranks.length);
        delete u.entry;
      }
      u.lastRuns = [];
      delete u.sky;
      delete u.flight;
      delete u.dailySled;
      delete u.run;
    }
    w.round = d;
    dirty = true;
  }
  if (t >= w.release.t + cycle) {
    const delta = Math.floor((t - w.release.t) / cycle);
    for (const p of w.pets) if (!p.o) p.o = -1;
    issue(w, w.release.n + delta, w.release.t + delta * cycle);
    for (const u of all(w)) resetLimits(u, w.release.n);
    dirty = true;
  }
  return dirty;
}
function seal(p, u, t, delay) {
  p.o = u.i;
  p.ready = t + delay;
  p.sealed = t;
  history(p, t, 'Incubation started by ' + u.name, u.i);
}
export function action(w, u, a, t) {
  const p = w.pets.find((p) => p.id === a.id),
    k = a.k;
  const mine = () => check(p && p.o === u.i && p.l, 'That pet is unavailable.');
  const safe = () => {
    mine();
    check(p.r >= 0, 'Your starter stays with you.');
    check(!reserved(u, p.id), 'Finish the adventure or daily cup first.');
  };
  if (!['start', 'reveal'].includes(a.op)) check(u.started, 'Choose your starter first.');
  switch (a.op) {
    case 'start': {
      check(!u.started && !u.starterEgg && [0, 1, 2, darkStarter].includes(k));
      check(
        k !== darkStarter || w.founders < founderCap,
        'All founder places are taken. Choose a standard starter.',
      );
      if (w.founders < founderCap) u.founder = ++w.founders;
      const q = {
        id: w.next++,
        n: -1,
        r: -1,
        ...(k === darkStarter ? { total: founderCap } : {}),
        k,
        s: 1 + w.pets.filter((e) => e.n === -1 && e.k === k).length,
        log: [],
      };
      w.pets.push(q);
      seal(q, u, t, hatchDelay(k));
      u.starterEgg = q.id;
      return q.id;
    }
    case 'upgradeCave': {
      const level = caveLevel(u),
        cost = caveCosts[level - 1];
      check(cost && a.level === level, 'Check your cave level.');
      spend(u, cost);
      // Preserve all progress. Only reduce unfinished time, even for legacy eggs.
      for (const egg of w.pets)
        if (egg.o === u.i && egg.ready > t && egg.r >= 0) {
          egg.ready =
            t + Math.ceil(((egg.ready - t) * remainingPercent(level + 1)) / remainingPercent(level));
        }
      u.caveLevel = level + 1;
      break;
    }
    case 'pack': {
      space(w, u);
      check(w.release.n === a.n && [0, 1].includes(k), 'Check the latest edition.');
      const pool = w.pets.filter((q) => q.n === a.n && q.pack === k && !q.o);
      check(pool.length, 'Sold out');
      check(u.orders.used[k] < caps[k], 'Your weekly pack limit is reached.');
      if (a.offer !== undefined)
        check(a.offer === shelfKey(pool), 'Stock and odds changed. Check the pack again.');
      spend(u, prices[k]);
      u.orders.used[k]++;
      // Weight by rarity, then remaining stock within a tier. Assign the earliest
      // unclaimed number for that species without renumbering any existing pet.
      const kind = draw(pool).k;
      const q = pool.filter((p) => p.k === kind).reduce((a, b) => (a.s < b.s ? a : b));
      seal(q, u, t, hatchDelay(q.k, caveLevel(u)));
      return q.id;
    }
    case 'reveal': {
      check(p && p.o === u.i && p.ready && !p.l && t >= p.ready, 'This egg is still incubating.');
      p.born = t;
      p.l = 1;
      p.name = dragons[p.k].name;
      p.hat = 0;
      delete p.ready;
      if (p.id === u.starterEgg) {
        u.started = true;
        delete u.starterEgg;
      }
      history(p, t, 'Hatched by ' + u.name, u.i);
      return p.id;
    }
    case 'alias':
    case 'rename': {
      const name = a.op === 'alias' ? String(a.name ?? '').trim() : str(a.name);
      if (a.op === 'alias')
        check(/^[A-Za-z0-9_ '-]{2,24}$/.test(name), 'Use 2–24 letters, numbers, spaces, underscores, dashes or apostrophes.');
      check(
        name.length >= 2 && /[a-z0-9]/i.test(name),
        'Use at least two characters, including a letter or number.',
      );
      if (a.op === 'alias') {
        check(
          !all(w).some((v) => v.i !== u.i && v.name.toLowerCase() === name.toLowerCase()),
          'That name is taken.',
        );
        check(
          !/^keeper 0*\d+$/i.test(name) || Number(name.slice(7)) === u.i,
          'That keeper number belongs to another island.',
        );
        u.name = name;
        u.nameChosen = true;
      } else {
        mine();
        p.name = name;
      }
      break;
    }
    case 'star': {
      check(a.d === w.round);
      if (u.garden?.d !== w.round) u.garden = { d: w.round, found: [] };
      check([0, 1, 2].includes(k) && !u.garden.found.includes(k));
      u.garden.found.push(k);
      u.coins += 3;
      break;
    }
    case 'coins': {
      const q = coinQuote(u, a.count);
      check(q, 'Choose a whole number of gems you own.');
      check(
        a.beforeGems === q.beforeGems && a.beforeCoins === q.beforeCoins && a.rate === q.rate,
        'Your balance changed. Review the new total.',
      );
      gems(u, q.count);
      u.coins += q.coins;
      u.lastExchange = { t, count: q.count, coins: q.coins };
      break;
    }
    case 'gemLevel':
    case 'level': {
      mine();
      check(!p.ask && a.from === p.l && a.to === p.l + 1 && a.to <= 99);
      const price = cost(p.l, a.to);
      if (a.op === 'gemLevel') {
        const q = coinQuote(u, gemCost(p.l));
        check(q, 'You need more gems.');
        gems(u, q.count);
        u.coins += q.coins - price;
      } else spend(u, price);
      if (stage(p.l) !== stage(a.to) || a.to === 99)
        history(p, t, 'Reached ' + stage(a.to) + ' · Lv. ' + a.to);
      p.l = a.to;
      break;
    }
    case 'wear': {
      mine();
      check(Number.isInteger(k) && costumes[k] && !p.ask);
      if (!u.ward.includes(k)) {
        if (k === 8) {
          gems(u, costumes[k][3]);
        } else {
          const batch = w.release.stock[k];
          check(batch?.left && a.n === w.release.n, 'That item has sold out or rotated.');
          if (costumes[k][3]) gems(u, costumes[k][3]);
          else spend(u, costumes[k][1]);
          batch.left--;
        }
        u.ward.push(k);
        u.wardOrigins[k] = w.release.n;
      }
      for (const q of w.pets) if (q.o === u.i && q.hat === k) q.hat = 0;
      p.hat = k;
      break;
    }
    case 'expand':
      check(u.cap === a.cap && u.cap < 8);
      spend(u, slot(u.cap));
      u.cap++;
      break;
    case 'begin': {
      mine();
      check(!p.ask && validGame(k) && !u.run && a.d === w.round, 'Check the current course.');
      if (k === 16)
        check([0, 1, 2].includes(a.cpu ?? 1) && [0, 1, 2].includes(a.bay ?? 0), 'Pick a bay and difficulty.');
      const ranked = a.ranked === true;
      if (ranked) check(k === skyGame(w.round), 'The Sky Cup event has changed.');
      const circuit = a.circuit === true;
      if (circuit) check(!ranked && circuitGames(w.round).includes(k), 'Check today’s circuit.');
      const practice = circuit || ranked || a.practice === true || u.lastRuns.length >= rewardRuns;
      u.run = {
        id: p.id,
        k,
        start: t,
        ...(newCourse(k) ? { rideVersion: rideVersion(k) } : {}),
        ...(k === 0 ? { rails: true } : {}),
        ...(k === 3 ? { volcano: true } : {}),
        ...(k === 12 ? { pier: true } : {}),
        ...(k === 11 ? { angling: true } : {}),
        ...(k === 16 ? { cpu: a.cpu ?? 1, bay: a.bay ?? 0 } : {}),
        ...(isExpedition(k) ? { course: true } : {}),
        ...(k === 10 ? { snow: sledSeed(w.round) } : {}),
        ...(ranked ? { ranked: true } : {}),
        ...(circuit ? { circuit: true, ...(k === 16 ? { cpu: 1, bay: w.round % 3 } : {}) } : {}),
        seed: circuit
          ? circuitSeed(k, w.round)
          : ranked
            ? skySeed(w.round)
            : practice &&
                a.retry === true &&
                skills[k] &&
                u.lastCourse?.k === k &&
                u.lastCourse.day === w.round
              ? u.lastCourse.seed
              : Math.floor(random() * 4294967295),
        practice,
        boost: rideBoost(p, k),
      };
      if (!practice) u.lastRuns.push({ k, score: null, coins: 0 });
      break;
    }
    case 'finish': {
      const r = u.run;
      check(
        r && a.seed === r.seed && (a.start === undefined || a.start === r.start),
        'That run has already closed.',
      );
      const row = r.practice ? { k: r.k, practice: true, coins: 0 } : u.lastRuns.at(-1);
      if (!a.quit) {
        if (a.frames === undefined && r.k < 2 && !r.rails) {
          check(t >= r.start + duration - 100, 'The run is still in progress.');
          const events = a.inputs;
          check(
            Array.isArray(events) &&
              events.length <= 250 &&
              events.every(
                (v, i) =>
                  Array.isArray(v) &&
                  v.length === 2 &&
                  Number.isInteger(v[0]) &&
                  v[0] >= 0 &&
                  v[0] <= duration &&
                  (!i || events[i - 1][0] <= v[0]) &&
                  [1, -1].includes(v[1]),
              ),
          );
          row.raw = row.score = scoreRun(r, events);
        } else {
          check(
            Number.isInteger(a.frames) && t >= r.start + a.frames * stepMs - 100,
            'The run is still in progress.',
          );
          const { route, ...result } = replayResult(r, a.inputs, a.frames);
          if (
            r.k === 10 &&
            result.raw >= finishLine &&
            (u.dailySled?.version !== sledVersion || a.frames < u.dailySled.ticks)
          ) {
            const rider = w.pets.find((q) => q.id === r.id);
            u.dailySled = {
              version: sledVersion,
              ticks: a.frames,
              k: rider.k,
              l: rider.l,
              hat: rider.hat || 0,
              route,
            };
          }
          if (r.k === 11) {
            const book = (u.catchBook ??= {});
            let discoveries = 0,
              records = 0;
            for (const { id, length } of result.basket) {
              if (!book[id]) discoveries++;
              else if (length > book[id].best) records++;
              book[id] = { best: Math.max(length, book[id]?.best || 0), count: (book[id]?.count || 0) + 1 };
            }
            Object.assign(row, { discoveries, records });
          }
          Object.assign(row, result);
          if (skills[r.k]) {
            u.stars ??= {};
            row.newStars = row.skill & ~(u.stars[r.k] || 0);
            u.stars[r.k] = (u.stars[r.k] || 0) | row.skill;
            u.lastCourse = {
              k: r.k,
              seed: r.seed,
              day: w.round,
              ...(r.k === 16 ? { bay: r.bay, cpu: r.cpu } : {}),
            };
          }
          row.score = medalScore(r.k, row.raw);
        }
        if (r.circuit) {
          postCircuit(u, w.round, r.k, row.raw);
          row.circuit = true;
        }
        if (r.ranked && row.raw > 0) {
          const rider = w.pets.find((q) => q.id === r.id);
          if (!u.sky || row.raw > u.sky.score)
            u.sky = { day: w.round, game: r.k, score: row.raw, pet: rider.k };
        }
        u.bests ??= {};
        const hasPickups = pickupGame(r.k) && row.loot !== undefined;
        const key = hasPickups ? recordKey(r.k) : r.k;
        row.pb = row.raw > (u.bests[key] || 0);
        u.bests[key] = Math.max(row.raw, u.bests[key] || 0);
        row.base = hasPickups ? pickupBase(row.score, row.loot) : winnings(row.score);
        row.boost = r.boost;
        row.coins = r.practice ? 0 : bonusCoins(row.base, r.boost);
        row.start = r.start;
        u.latestRun = row;
        u.coins += row.coins;
        if (!r.practice && u.lastRuns.filter((r) => r.score !== null).length === gemMilestone) {
          u.gems += 2;
          row.gems = 2;
        }
      }
      delete u.run;
      break;
    }
    case 'parade': {
      mine();
      check(!p.ask && !u.entry && a.d === w.round, 'Round closed or already entered.');
      const bonus = power(p, w.round);
      clearTrades(w, p.id);
      delete u.flight;
      u.entry = { id: p.id, k: p.k, score: paradeScore(bonus), bonus, hat: p.hat, level: p.l, parade: true };
      break;
    }
    case 'cup': {
      mine();
      check(!p.ask && !u.entry && a.d === w.round, 'Round closed or already entered.');
      const hits = flightScores(a.timings),
        bonus = power(p, w.round);
      clearTrades(w, p.id);
      u.entry = {
        id: p.id,
        k: p.k,
        score: hits.reduce((x, y) => x + y, 0) + bonus,
        hits,
        bonus,
        hat: p.hat,
        level: p.l,
      };
      break;
    }
    case 'prize':
      check(u.mail.length && (a.d === undefined || a.d === u.mail[0].d), 'Prize already claimed.');
      u.coins += u.mail.shift().amount;
      break;
    case 'watch': {
      check(p?.r >= 0);
      const ref = keyOf(p);
      if (u.watch.includes(ref)) u.watch = u.watch.filter((x) => x !== ref);
      else u.watch.push(ref);
      break;
    }
    case 'mine': {
      mine();
      check(!u.mine && !p.ask, 'Recall your miner first.');
      check(k === 1, 'Gem mining is unavailable.');
      u.mine = { id: p.id, t, level: p.l, ...mining(p, u.mineLevel), taken: 0 };
      clearTrades(w, p.id);
      break;
    }
    case 'shaft': {
      check(!u.mine && a.from === u.mineLevel && u.mineLevel < 10, 'Recall your pet before upgrading.');
      spend(u, shaftCost(u.mineLevel));
      u.mineLevel++;
      break;
    }
    case 'portrait': {
      mine();
      u.portrait = p.id;
      break;
    }
    case 'island': {
      check(Number.isInteger(k) && islands[k]);
      const [, , price, g] = islands[k];
      if (!u.islands.includes(k)) {
        if (g) gems(u, g);
        else spend(u, price);
        u.islands.push(k);
      }
      u.island = k;
      break;
    }
    case 'treat': {
      mine();
      check(p.id !== u.mine?.id && Number.isInteger(k) && treats[k]);
      spend(u, treats[k][1]);
      break;
    }
    case 'bed': {
      check(!u.bed);
      spend(u, bedCost);
      u.bed = true;
      break;
    }
    case 'collect': {
      const m = u.mine;
      check(m && m.id === a.id, 'No active miner.');
      const amount = yieldAt(m, t);
      check(amount > 0 || a.stop === true || t >= m.t + shift, 'No whole coins yet.');
      u.coins += amount;
      m.taken += amount;
      if (a.stop === true || t >= m.t + shift) delete u.mine;
      break;
    }
    case 'decor': {
      check(Number.isInteger(k) && decor[k]);
      const [, , price, gem] = decor[k];
      if (!u.decor.includes(k)) {
        if (gem) gems(u, gem);
        else spend(u, price);
        u.decor.push(k);
      }
      u.base = placeDecor(u.base, k);
      break;
    }
    case 'removeDecor': {
      check(Number.isInteger(k) && decor[k] && u.base.includes(k));
      u.base[u.base.indexOf(k)] = null;
      while (u.base.length > 3 && u.base.at(-1) == null) u.base.pop();
      break;
    }
    case 'friend': {
      const other = peer(w, u, k);
      check(
        !u.friends.includes(k) && !u.requests.includes(k) && !other.requests.includes(u.i),
        'Request already sent.',
      );
      other.requests.push(u.i);
      break;
    }
    case 'answer': {
      const other = peer(w, u, k);
      check(u.requests.includes(k), 'Request expired.');
      u.requests = u.requests.filter((i) => i !== k);
      if (a.yes === true) {
        u.friends.push(k);
        other.friends.push(u.i);
        notify(other, u.name + ' accepted your friend request');
      }
      break;
    }
    case 'removeFriend': {
      const other = peer(w, u, k);
      other.requests = other.requests.filter((i) => i !== u.i);
      u.friends = u.friends.filter((i) => i !== k);
      other.friends = other.friends.filter((i) => i !== u.i);
      if (w.whispers) delete w.whispers[pairKey(u.i, k)];
      w.trades = w.trades.filter((tr) => ![u.i, k].includes(tr.from) || ![u.i, k].includes(tr.to));
      break;
    }
    case 'swap': {
      const other = peer(w, u, k),
        want = w.pets.find((q) => q.id === a.take);
      check(u.friends.includes(k), 'Add this keeper first.');
      safe();
      check(!p.ask && validSwap(other, want), 'Choose two available pets.');
      check(!w.trades.some((tr) => tr.give === p.id), 'That pet already has a pending offer.');
      w.trades.push({ id: w.nextTrade++, from: u.i, to: k, give: p.id, take: want.id, end: t + day });
      break;
    }
    case 'resolve': {
      const offer = w.trades.find((tr) => tr.id === a.id);
      check(offer && offer.end > t && [offer.to, offer.from].includes(u.i), 'This offer has closed.');
      const other = w.people[offer.from];
      if (a.yes === true) {
        check(offer.to === u.i && u.friends.includes(other.i));
        const give = w.pets.find((q) => q.id === offer.give),
          take = w.pets.find((q) => q.id === offer.take);
        check(validSwap(other, give) && validSwap(u, take), 'A pet is no longer available.');
        for (const [q, to] of [
          [give, u],
          [take, other],
        ]) {
          history(q, t, w.people[q.o].name + ' traded to ' + to.name, q.o, to.i);
          if (w.people[q.o].portrait === q.id) delete w.people[q.o].portrait;
          q.o = to.i;
          q.hat = 0;
          clearTrades(w, q.id);
        }
        notify(other, u.name + ' traded ' + take.name + ' for ' + give.name);
      } else {
        w.trades = w.trades.filter((tr) => tr.id !== offer.id);
        if (offer.to === u.i) notify(other, u.name + ' declined your offer.');
      }
      break;
    }
    case 'list': {
      safe();
      check(
        Number.isSafeInteger(a.price) && a.price > 0 && a.price <= 99999999 && !p.ask,
        'Use a whole coin price from 1 to 99,999,999.',
      );
      const floor = a.floor ?? 0,
        hours = a.hours ?? 24;
      check(
        [1, 6, 12, 24].includes(hours) && Number.isSafeInteger(floor) && floor >= 0 && floor < a.price,
        'Starting bid must be lower than Buy Now.',
      );
      p.ask = a.price;
      p.listedAt = t;
      p.floor = floor;
      p.until = t + hours * 3600000;
      clearTrades(w, p.id);
      break;
    }
    case 'cancel':
      mine();
      check(p.ask && !p.high, 'Bids are binding.');
      unlist(p);
      break;
    case 'retire': {
      safe();
      check(!p.ask && a.confirm === p.name, 'Type the pet name to confirm.');
      clearTrades(w, p.id);
      if (u.portrait === p.id) delete u.portrait;
      history(p, t, 'Retired by ' + u.name, u.i);
      p.o = -1;
      p.hat = 0;
      break;
    }
    case 'bid': {
      check(
        p?.floor && p.o !== u.i && p.until > t && p.until === a.until && p.high?.i !== u.i,
        'This bid is unavailable.',
      );
      space(w, u);
      check(
        Number.isSafeInteger(a.price) && a.price >= nextBid(p) && a.price < p.ask,
        'Check the current bid.',
      );
      spend(u, a.price);
      releaseBid(w, p);
      p.high = { i: u.i, price: a.price };
      break;
    }
    case 'buy': {
      check(
        p?.ask && p.ask === a.price && p.o !== u.i && p.l && (!p.until || p.until > t),
        'Listing changed.',
      );
      if (a.until !== undefined) check(p.until === a.until, 'Check the latest listing.');
      const heldHere = p.high?.i === u.i;
      if (!heldHere) space(w, u);
      const due = p.ask - (heldHere ? p.high.price : 0);
      if (a.due !== undefined) check(a.due === due, 'Your bid credit changed. Review the purchase.');
      spend(u, due);
      if (!heldHere) releaseBid(w, p);
      transfer(w, p, u, p.ask, t, 'Buy Now');
      break;
    }
    case 'found': {
      const name = str(a.name, 20);
      check(!u.clan && name.length >= 2, 'Enter a clan name.');
      check(
        !Object.values(w.clans).some((c) => c.name.toLowerCase() === name.toLowerCase()),
        'Name already taken.',
      );
      const id = w.nextClan++;
      u.clan = id;
      w.clans[id] = { id, name, messages: [] };
      break;
    }
    case 'join':
      check(!u.clan && Number.isInteger(k) && w.clans[k] && all(w).filter((x) => x.clan === k).length < 20);
      u.clan = k;
      break;
    case 'leave': {
      const id = u.clan;
      check(id);
      delete u.clan;
      if (!all(w).some((x) => x.clan === id)) delete w.clans[id];
      break;
    }
    case 'mute': {
      check(
        Number.isSafeInteger(k) && k !== u.i && w.people[k]?.started && typeof a.hidden === 'boolean',
        'Choose a keeper.',
      );
      const muted = new Set(u.muted || []);
      if (a.hidden) muted.add(k);
      else muted.delete(k);
      u.muted = [...muted];
      break;
    }
    case 'send': {
      const clan = k === 1 ? w.clans[u.clan] : null;
      const direct = k === 2 && u.friends.includes(a.to) && w.people[a.to]?.friends.includes(u.i);
      check(k === 0 || direct || (clan && a.clan === u.clan), 'That conversation is unavailable.');
      if (direct)
        check(
          !u.muted?.includes(a.to) && !w.people[a.to]?.muted?.includes(u.i),
          'This conversation is unavailable.',
        );
      const text = String(a.text ?? '')
        .trim()
        .replace(/[\u0000-\u001f\u202a-\u202e]/g, ' ');
      check(text.length > 0 && text.length <= 180, 'Write up to 180 characters.');
      check(!u.chatTime || t - u.chatTime >= 1200, 'Wait a second.');
      u.chatTime = t;
      const lines = direct
        ? ((w.whispers ??= {})[pairKey(u.i, a.to)] ??= [])
        : clan
          ? clan.messages
          : w.messages;
      check(
        !lines.slice(-5).some(([id, msg, at]) => id === u.i && t - at < 10000 && msg === text),
        'That message was just sent.',
      );
      lines.push([u.i, text, t]);
      if (lines.length > 60) lines.shift();
      break;
    }
    default:
      check(false, 'Refresh to get the latest version.');
  }
}
export function view(w, u, t) {
  const { round, pets, release, messages } = w;
  const muted = new Set(u.muted || []);
  const visible = (lines) => lines.filter(([id]) => !muted.has(id));
  const sledRanks = rankBy(
    all(w)
      .filter((q) => q.dailySled?.version === sledVersion)
      .map((q) => ({ i: q.i, pace: 2250 - q.dailySled.ticks })),
    'pace',
  );
  const rival = u.run?.k === 10 && sledRanks.find((q) => q.i !== u.i);
  const people = Object.fromEntries(
    all(w)
      .map(({ i, name, won, clan, base, mine, requests, island, portrait, mineLevel, caveLevel, founder, started }) => [
        i,
        {
          i,
          name,
          founder,
          starting: !started,
          won,
          trophies: trophyTotal(w.people[i]),
          skyWins: w.people[i].skyWins || 0,
          clan,
          requested: requests.includes(u.i),
          ...(u.friends.includes(i) ? { base, miner: mine?.id, island, portrait, mineLevel, caveLevel } : {}),
        },
      ]),
  );
  const publicPets = pets.map((p) =>
    p.o > 0 && p.l && reserved(w.people[p.o], p.id) ? { ...p, busy: true } : p,
  );

  const clans = Object.values(w.clans).map(({ id, name }) => ({
    id,
    name,
    count: all(w).filter((v) => v.clan === id).length,
  }));
  return {
    people,
    founders: w.founders,
    sledRanks,
    skyRanks: skyBoard(w),
    circuitRanks: circuitBoard(w),
    ...(rival ? { sledLead: { i: rival.i, ...w.people[rival.i].dailySled } } : {}),
    me: u,
    round,
    pets: publicPets,
    sales: w.sales,
    trades: w.trades.filter((tr) => tr.from === u.i || tr.to === u.i),
    release,
    messages: visible(messages),
    clans,
    threads: Object.fromEntries(u.friends.map((i) => [i, visible(w.whispers?.[pairKey(u.i, i)] || [])])),
    clanMessages: visible(w.clans[u.clan]?.messages ?? []),
    ranks: board(w),
    now: t,
  };
}
