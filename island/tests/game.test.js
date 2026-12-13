import {
  cupAward,
  rewardRuns,
  rankBy,
  trophyTotal,
  bonusCoins,
  prices,
  caps,
  mining,
  rideBoost,
  shaftCost,
  bedCost,
} from '../app/progression.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, advance, action, view, board, draw } from '../app/world.js';
import {
  stage,
  cost,
  day,
  cycle,
  xp,
  slot,
  eggCost,
  dragons,
  power,
  odds,
  weights,
  costumes,
} from '../app/catalog.js';
import { crest } from '../app/medals.js';
import { reefZone, dashTicks, reefCharge } from '../app/reef.js';
import {
  hatchDelay,
  hatchMinutes,
  caveCosts,
  caveLevel,
  leagueFor,
  leagues,
  packStatus,
} from '../app/nursery.js';
import { course, duration, scoreRun, winnings, pickupBase } from '../app/course.js';
import { drake, egg } from '../app/art.js';

const start = Date.UTC(2026, 11, 12, 1);
const find = (w, id) => w.pets.find((p) => p.id === id);
function game(w = createWorld(start), key = 'one', k = 0) {
  const u = addPlayer(w, key, start);
  const act = (op, a = {}, t = start + 8000) => action(w, u, { op, ...a }, t);
  const id = act('start', { k }, start);
  act('reveal', { id }, start + hatchDelay(k));
  return { w, u, id, act };
}

test('one free starter, species timer on the server, no sale or retirement', () => {
  const w = createWorld(start),
    u = addPlayer(w, 'one', start);
  const id = action(w, u, { op: 'start', k: 2 }, start);
  assert.equal(u.coins, 450);
  assert.throws(() => action(w, u, { op: 'start', k: 0 }, start));
  assert.throws(() => action(w, u, { op: 'reveal', id }, start + 7999));
  assert.equal(addPlayer(w, 'one', start + 8000).starterEgg, id);
  action(w, u, { op: 'reveal', id }, start + 8000);
  assert.equal(u.started, true);
  for (const op of ['start', 'list', 'retire', 'reveal'])
    assert.throws(() => action(w, u, { op, id, k: 0, price: 2, confirm: 'Clover' }, start + 9000));
});
test('first packs contain every original non-starter and twelve new designs', () => {
  const w = createWorld(start);
  assert.equal(dragons.length, 27);
  assert.deepEqual(w.release.counts, [11, 12]);
  assert.deepEqual(
    w.pets.map((p) => p.k).sort((a, b) => a - b),
    Array.from({ length: 23 }, (_, i) => i + 3),
  );
  for (const k of [0, 1]) {
    const pool = w.pets.filter((p) => p.pack === k);
    assert.deepEqual(odds(pool), weights);
    assert.deepEqual(
      [0.1, 0.55, 0.8, 0.93, 0.985].map((r) => draw(pool, r).r),
      [0, 1, 2, 3, 4],
    );
    assert.deepEqual(odds(pool.filter((p) => p.r === 4)), [0, 0, 0, 0, 100]);
  }
  assert.deepEqual(odds([]), [0, 0, 0, 0, 0]);
  assert.equal(Object.keys(w.people).length, 0);
  assert.equal(board(w).length, 0);
});
test('each purchase reserves one serial, consumes one slot and survives a weekly rollover', () => {
  const { w, u, act } = game();
  const t = start + cycle - 100;
  advance(w, t);
  u.coins = prices[1];
  const id = act('pack', { k: 1, n: 2 }, t),
    p = find(w, id);
  const incubation = hatchDelay(p.k);
  assert.equal(p.ready, t + incubation);
  assert.equal(u.coins, 0);
  assert.equal(w.pets.filter((v) => v.n === 2 && !v.o).length, 22);
  assert.equal(w.pets.filter((v) => v.n === 2 && v.o > 0 && v.l).length, 0);
  assert.throws(() => act('pack', { k: 0, n: 2 }, t), /slot/);
  assert.throws(() => act('list', { id, price: 1 }, t));
  advance(w, start + cycle);
  assert.equal(w.release.n, 3);
  assert.equal(w.pets.filter((v) => v.n === 2 && v.o < 0).length, 22);
  assert.equal(p.o, u.i);
  assert.throws(() => act('reveal', { id }, t + incubation - 1));
  act('reveal', { id }, t + incubation);
  assert.equal(p.l, 1);
  assert.equal(p.ready, undefined);
  assert.throws(() => act('reveal', { id }, t + incubation));
});
test('no automatic buyers, a sold out pack cannot charge coins or reopen before the next release', () => {
  const w = createWorld(start);
  advance(w, start + day * 3);
  assert.equal(w.pets.filter((p) => p.o === 0).length, 23);
  const ids = new Set();
  for (let i = 0; i < 11; i++) ids.add(game(w, 'p' + i).act('pack', { k: 0, n: 2 }, start + day * 3));
  assert.equal(ids.size, 11);
  const { act, u } = game(w, 'last');
  assert.throws(() => act('pack', { k: 0, n: 2 }, start + day * 3), /Sold out/);
  assert.equal(u.coins, 450);
  assert.equal(w.pets.filter((p) => p.pack === 1 && !p.o).length, 12);
  advance(w, start + cycle);
  assert.throws(() => act('pack', { k: 0, n: 2 }, start + cycle), /edition/);
  assert.ok(act('pack', { k: 0, n: 3 }, start + cycle));
});
test('market transfers one public serial and keeps outfits with seller', () => {
  const a = game(),
    b = game(a.w, 'two');
  a.u.coins = prices[1];
  const id = a.act('pack', { k: 1, n: 2 }),
    p = find(a.w, id);
  const t = p.ready;
  a.act('reveal', { id }, t);
  a.u.coins = 320;
  a.act('wear', { id, k: 1, n: 2 }, t);
  a.act('list', { id, price: 100 }, t);
  assert.throws(() => b.act('buy', { id, price: 90 }, t));
  assert.equal(p.o, a.u.i);
  b.act('buy', { id, price: 100 }, t);
  assert.equal(p.o, b.u.i);
  assert.equal(p.hat, 0);
  assert.ok(a.u.ward.includes(1));
  assert.equal(a.u.coins, 100);
  assert.equal(b.u.coins, 350);
  assert.equal(a.u.recent[0][1], id);
  assert.equal(find(view(a.w, a.u, t), id).log.length, 3);
  assert.throws(() => b.act('retire', { id, confirm: 'Wrong name' }, t));
  b.act('retire', { id, confirm: p.name }, t);
  assert.equal(p.o, -1);
  assert.equal(p.ask, undefined);
});
test('costs compound, growth transitions at 15 and 45, no skipping, level and slot caps hold', () => {
  const { w, u, id, act } = game();
  assert.deepEqual([1, 14, 15, 44, 45, 99].map(stage), ['Baby', 'Baby', 'Teen', 'Teen', 'Adult', 'Adult']);
  assert.deepEqual(
    [15, 45, 99].map((l) => cost(1, l)),
    [3389, 29907, 222680],
  );
  assert.throws(() => act('level', { id, from: 1, to: 5 }));
  u.coins = cost(1, 99);
  for (let l = 1; l < 99; l++) {
    assert.ok(l === 1 ? xp(l) === 145 : xp(l) > xp(l - 1));
    act('level', { id, from: l, to: l + 1 });
  }
  assert.equal(find(w, id).l, 99);
  assert.equal(u.coins, 0);
  assert.throws(() => act('level', { id, from: 99, to: 100 }));
  assert.throws(() => act('expand', { cap: 2 }));
  for (let cap = 2; cap < 8; cap++) {
    assert.equal(slot(cap), 3000 * 2 ** (cap - 2));
    u.coins = slot(cap);
    act('expand', { cap });
  }
  assert.throws(() => act('expand', { cap: 8 }));
});
test('cosmetics have finite weekly stock, purchase once, re-equip after rotation', () => {
  const a = game(),
    b = game(a.w, 'two');
  a.u.coins = b.u.coins = costumes[6][1];
  a.act('wear', { id: a.id, k: 6, n: 2 });
  assert.equal(a.w.release.stock[6].left, 0);
  assert.throws(() => b.act('wear', { id: b.id, k: 6, n: 2 }), /sold out/);
  assert.equal(b.u.coins, 4800);
  a.act('wear', { id: a.id, k: 0, n: 2 });
  advance(a.w, start + cycle * 2);
  assert.equal(a.w.release.stock[6], undefined);
  a.act('wear', { id: a.id, k: 6, n: 4 }, start + cycle * 2);
  assert.equal(a.u.coins, 0);
  assert.equal(a.u.wardOrigins[6], 2);
});
test('ranked flights add the four bonuses to timing, share ties and pay once per day', () => {
  const a = game(),
    b = game(a.w, 'two'),
    w = a.w;
  assert.equal(power({ l: 99, k: 0, r: 4, hat: 6 }, 0), 425);
  assert.equal(power({ l: 99, k: 0, r: 4, hat: 6 }, 1), 315);
  for (const { act, id } of [a, b]) {
    assert.throws(() => act('cup', { d: w.round, id, hits: [101, 2, 3] }));
    act('cup', { d: w.round, id, timings: [510, 401, 323] });
    assert.throws(() => act('cup', { d: w.round, id, timings: [1, 2, 3] }));
  }
  assert.equal(board(w).length, 2);
  assert.equal(board(w)[0].score, 285 + power(find(w, a.id), w.round));
  advance(w, start + day);
  assert.equal(board(w).length, 0);
  for (const { u, act } of [a, b]) {
    assert.equal(u.mail[0].pos, 1);
    assert.equal(u.mail[0].outOf, 2);
    act('prize', {}, start + day);
    const expected = cupAward(285 + power(find(w, a.id), w.round - 1), 1);
    assert.equal(u.coins, 450 + expected.amount);
    assert.equal(u.trophies, expected.trophies);
    assert.throws(() => act('prize', {}, start + day));
  }
});
test('legacy cart jumps and slalom lanes replay for 14 challenges, no duplicate payouts, five reward runs per UTC day', () => {
  const { w, u, id, act } = game();
  for (const k of [0, 1]) {
    const t = start + 10000 + k * 30000;
    if (k === 1) {
      // Legacy fixtures can still be scored directly but the retired game cannot start.
      u.run = { k, id, start: t, seed: 15, practice: false };
      u.lastRuns.push({ k, coins: 0, score: null });
    } else act('begin', { d: w.round, k, id }, t);
    // A saved cart run started before the 3D course was introduced.
    if (k === 0) delete u.run.rails;
    const r = u.run,
      inputs = [];
    let lane = 1;
    for (const item of course(r)) {
      if (!k) {
        if (item.type !== 2) inputs.push([item.at - 390, 1]);
      } else {
        while (lane !== item.type) {
          const dir = Math.sign(item.type - lane);
          inputs.push([item.at - 240 * Math.abs(item.type - lane), dir]);
          lane += dir;
        }
      }
    }
    assert.equal(scoreRun(r, inputs), 14);
    assert.throws(() => act('finish', { seed: r.seed, inputs }, t + 500));
    assert.throws(() =>
      act(
        'finish',
        {
          seed: r.seed,
          inputs: [
            [500, 1],
            [450, -1],
          ],
        },
        t + duration,
      ),
    );
    act('finish', { seed: r.seed, inputs }, t + duration);
    assert.throws(() => act('finish', { seed: r.seed, inputs }, t + duration));
  }
  assert.equal(u.coins, 450 + 3 * winnings(14));
  let earned = 0;
  for (let i = 0; i < 4; i++) {
    const t = start + 80000 + i * 30000;
    act('begin', { d: w.round, k: 0, id }, t);
    assert.equal(u.run.practice, i === 3);
    delete u.run.rails;
    const payout = i === 3 ? 0 : 2 * winnings(scoreRun(u.run, []));
    earned += payout;
    act('finish', { seed: u.run.seed, inputs: [] }, t + duration);
    assert.equal(u.latestRun.coins, payout);
    assert.equal(u.lastRuns.length, Math.min(5, 3 + i));
  }
  assert.equal(u.coins, 450 + 3 * winnings(14) + earned);
  assert.equal(u.gems, 27);
  advance(w, start + day);
  assert.equal(u.lastRuns.length, 0);
  act('begin', { d: w.round, k: 10, id }, start + day);
});
test('global text reaches players and clan messages stay in the clan', () => {
  const a = game(),
    b = game(a.w, 'two'),
    c = game(a.w, 'three');
  a.act('send', { k: 0, text: 'Hi everyone!' });
  assert.throws(() => a.act('send', { k: 0, text: 'too soon' }));
  a.act('found', { name: 'Valley' });
  b.act('join', { k: a.u.clan });
  b.act('send', { k: 1, clan: a.u.clan, text: 'Clan only' });
  assert.throws(() => c.act('send', { k: 1, clan: a.u.clan, text: 'Nope' }));
  const current = (u) => view(a.w, u, start + 10000);
  assert.equal(current(a.u).clanMessages[0][1], 'Clan only');
  assert.equal(current(c.u).messages[0][1], 'Hi everyone!');
  assert.equal(current(c.u).clanMessages.length, 0);
  assert.equal(current(c.u).clans[0].messages, undefined);
  assert.equal(current(c.u).keys, undefined);
  b.act('leave');
  assert.equal(current(b.u).clanMessages.length, 0);
});
test('old saves keep levels, listings, and outfits, settle jobs once and remove simulated activity', () => {
  const u = {
    i: 25,
    cap: 2,
    seen: start,
    coins: 100,
    name: 'Keeper 1',
    started: true,
    ward: [0, 3],
    job: { k: 2 },
    mail: [],
  };
  const p = { id: 1, k: 4, n: 1, s: 1, total: 1, o: 25, l: 15, r: 1, hat: 3, ask: 333, log: [] };
  const w = {
    next: 4,
    people: { 1: { i: 1, bot: true }, 25: u },
    keys: { dev: 25 },
    round: Math.floor(start / day),
    release: { n: 1, t: start },
    pets: [p, { ...p, id: 2, o: 1 }, { id: 3, n: 1, k: 5, o: 0, log: [] }],
    messages: [[25, 0, start]],
  };
  advance(w, start);
  advance(w, start + 10);
  assert.equal(addPlayer(w, 'dev', start), u);
  assert.equal(u.coins, 360);
  assert.equal(p.ask, 333);
  assert.equal(p.hat, 3);
  assert.equal(p.l, 15);
  assert.equal(w.people[1], undefined);
  assert.equal(w.pets[1].ask, undefined);
  assert.equal(w.pets[2].o, -1);
  assert.equal(w.release.n, 2);
  assert.equal(w.messages[0][1], 'Hello, keepers!');
  assert.equal(addPlayer(w, 'other', start).i, 26);
});
test('every pet renders at each life stage with every outfit and in its egg', () => {
  for (const { i } of dragons)
    for (const l of [1, 15, 45]) {
      for (let k = 0; k < costumes.length; k++) assert.doesNotMatch(drake(i, l, k), /undefined|NaN|Infinity/);
      assert.doesNotMatch(drake(i, l, 0, true) + egg(i, 2), /undefined|NaN|Infinity/);
    }
});

import {
  gemCost,
  opening,
  quote,
  beat,
  yieldAt,
  shift,
  keyOf,
  vacant,
  newWallet,
  nextBid,
} from '../app/exchange.js';
import { prop, pit } from '../app/meadow.js';
const t3 = start + Math.max(...hatchMinutes) * 60000 + 9000;
function collectible(x, k = 0) {
  x.u.coins = prices[k];
  const id = x.act('pack', { k, n: 2 });
  x.act('reveal', { id }, t3);
  return find(x.w, id);
}
function linked() {
  const a = game(),
    b = game(a.w, 'other', 1),
    c = game(a.w, 'another', 2);
  a.act('friend', { k: b.u.i });
  b.act('answer', { k: a.u.i, yes: true });
  return { a, b, c, w: a.w };
}
test('V2 migration only grants the wallet once and preserves an incubation and collection', () => {
  const { w, u, id, act } = game();
  u.coins = prices[1];
  const pending = act('pack', { n: 2, k: 1 });
  w.version = 2;
  delete w.sales;
  delete w.trades;
  for (const k of Object.keys(newWallet())) delete u[k];
  advance(w, start + 20000);
  assert.equal(u.gems, 25);
  act('gemLevel', { id, from: 1, to: 2 }, start + 22000);
  advance(w, start + 23000);
  assert.equal(u.gems, 25 - gemCost(1));
  assert.equal(u.coins, 5);
  assert.equal(find(w, id).l, 2);
  assert.ok(find(w, pending).ready);
  assert.throws(() => act('gemLevel', { id, from: 1, to: 2 }));
});
test('mining awards whole intervals, no duplicate collection, offline cap, and coin upgrades only', () => {
  const { u, id, act } = game();
  act('mine', { id, k: 1 }, t3);
  assert.equal(u.gems, 25);
  assert.equal(yieldAt(u.mine, t3 + beat - 1), 0);
  assert.throws(() => act('collect', { id }, t3 + beat - 1));
  act('collect', { id }, t3 + beat);
  assert.equal(u.coins, 451);
  assert.throws(() => act('collect', { id }, t3 + beat));
  assert.throws(() => act('mine', { id, k: 2 }, t3 + beat));
  act('collect', { id }, t3 + day);
  assert.equal(u.coins, 474);
  assert.equal(u.mine, undefined);
  assert.throws(() => act('mine', { id, k: 999 }));
  assert.throws(() => act('mine', { id, k: 2 }, t3 + day));
  assert.equal(u.gems, 25);
  act('shaft', { from: 1 });
  assert.equal(u.coins, 474 - shaftCost(1));
  act('mine', { id, k: 1 }, t3 + day);
  assert.throws(() => act('shaft', { from: 2 }));
  assert.equal(yieldAt(u.mine, t3 + day + shift), 30);
  act('collect', { id, stop: true }, t3 + day + shift);
  assert.equal(u.coins, 204);
  assert.equal(u.mine, undefined);
});
test('journal unlocks persist and cannot charge for re-equipping or overspend', () => {
  const { u, id, act } = game();
  act('decor', { k: 0 });
  act('decor', { k: 1 });
  act('decor', { k: 0 });
  assert.equal(u.coins, 360);
  assert.equal(u.gems, 16);
  assert.throws(() => act('decor', { k: 5 }));
  act('removeDecor', { k: 0 });
  assert.deepEqual(
    u.base.filter((x) => x != null),
    [1],
  );
  act('removeDecor', { k: 1 });
  assert.deepEqual(u.base, [null, null, null]);
  act('wear', { id, k: 8 });
  act('wear', { id, k: 0 });
  act('wear', { id, k: 8 });
  assert.equal(u.gems, 8);
  for (let i = 0; i < 6; i++) assert.doesNotMatch(prop(i), /NaN|undefined/);
  assert.doesNotMatch(pit({ k: 22, l: 1, hat: 8 }), /undefined|NaN/);
});
test('visits only show decor to confirmed friends, requests can be cancelled, removed, declined', () => {
  const { a, b, c, w } = linked();
  a.act('decor', { k: 0 });
  assert.equal(view(w, b.u, t3).people[a.u.i].base[0], 0);
  assert.equal(view(w, c.u, t3).people[a.u.i].base, undefined);
  assert.equal(view(w, b.u, t3).people[a.u.i].gems, undefined);
  assert.throws(() => a.act('friend', { k: a.u.i }));
  assert.throws(() => a.act('answer', { k: c.u.i, yes: true }));
  a.act('removeFriend', { k: b.u.i });
  assert.deepEqual(b.u.friends, []);
  assert.equal(view(w, b.u, t3).people[a.u.i].base, undefined);
  a.act('friend', { k: b.u.i });
  a.act('removeFriend', { k: b.u.i });
  assert.deepEqual(b.u.requests, []);
  a.act('friend', { k: b.u.i });
  b.act('answer', { k: a.u.i, yes: false });
  assert.deepEqual(a.u.friends, []);
});
test('full collections swap atomically, only recipient can approve, no simulated sale', () => {
  const { a, b, c, w } = linked(),
    x = collectible(a),
    y = collectible(b, 1);
  a.act('wear', { id: x.id, k: 8 }, t3);
  assert.throws(() => a.act('swap', { id: a.id, k: b.u.i, take: y.id }, t3));
  assert.throws(() => a.act('swap', { id: x.id, k: b.u.i, take: b.id }, t3));
  a.act('swap', { id: x.id, k: b.u.i, take: y.id }, t3);
  assert.equal(vacant(w, a.u), 0);
  assert.equal(vacant(w, b.u), 0);
  const accept = { id: w.trades[0].id, yes: true };
  assert.equal(view(w, c.u, t3).trades.length, 0);
  assert.throws(() => a.act('resolve', accept, t3));
  assert.throws(() => c.act('resolve', accept, t3));
  b.act('resolve', accept, t3);
  assert.equal(x.o, b.u.i);
  assert.equal(y.o, a.u.i);
  assert.equal(x.hat, 0);
  assert.ok(a.u.ward.includes(8));
  assert.deepEqual(w.sales, {});
  assert.throws(() => b.act('resolve', accept, t3));
});
test('offers expire or are cancelled when a pet is put to work or listed', () => {
  const { a, b, w } = linked(),
    x = collectible(a),
    y = collectible(b);
  const offer = { id: x.id, k: b.u.i, take: y.id };
  a.act('swap', offer, t3);
  advance(w, t3 + day);
  assert.equal(w.trades.length, 0);
  a.act('swap', offer, t3 + day);
  b.act('mine', { id: y.id, k: 1 }, t3 + day);
  assert.equal(w.trades.length, 0);
  assert.throws(() => b.act('list', { id: y.id, price: 100 }, t3 + day));
  b.act('collect', { id: y.id, stop: true }, t3 + day + 1);
  a.act('swap', offer, t3 + day + 1);
  a.act('list', { id: x.id, price: 400 }, t3 + day + 1);
  assert.equal(w.trades.length, 0);
});
test('outbid coins and slot return, expiry settles once, only completed sales reach the tracker', () => {
  const { a, b, c, w } = linked(),
    x = collectible(a),
    id = x.id;
  const first = opening(x);
  assert.ok(first > 0);
  b.act('watch', { id }, t3);
  assert.deepEqual(b.u.watch, [keyOf(x)]);
  a.act('list', { id, price: 350, floor: 120, hours: 1 }, t3);
  const until = x.until;
  assert.equal(quote(w, x).last, undefined);
  b.act('bid', { id, price: 120, until }, t3);
  assert.equal(b.u.coins, 330);
  assert.equal(vacant(w, b.u), 0);
  assert.throws(() => b.act('pack', { n: 2, k: 0 }, t3), /slot/);
  assert.throws(() => a.act('cancel', { id }, t3));
  assert.throws(() => c.act('bid', { id, price: 121, until }, t3));
  c.act('bid', { id, price: nextBid(x), until }, t3 + 10);
  assert.equal(b.u.coins, 450);
  assert.equal(vacant(w, b.u), 1);
  assert.equal(c.u.coins, 324);
  assert.equal(x.o, a.u.i);
  advance(w, until);
  advance(w, until + 1);
  assert.equal(x.o, c.u.i);
  assert.equal(x.ask, undefined);
  assert.equal(x.high, undefined);
  assert.equal(a.u.coins, 126);
  assert.equal(vacant(w, c.u), 0);
  assert.equal(quote(w, x).sales.length, 1);
  assert.equal(quote(w, x).base, 126);
  assert.equal(quote(w, x).start, first);
  assert.equal(quote(w, { ...x, n: 3 }).last, undefined);
});
test('Buy Now credits the leading bid or refunds a losing bidder', () => {
  for (const own of [true, false]) {
    const { a, b, c, w } = linked(),
      p = collectible(a),
      id = p.id;
    a.act('list', { id, price: 300, floor: 100 }, t3);
    b.act('bid', { id, price: 100, until: p.until }, t3);
    (own ? b : c).act('buy', { id, price: 300, until: p.until }, t3 + 1000);
    assert.equal(a.u.coins, 300);
    assert.equal(b.u.coins, own ? 150 : 450);
    assert.equal(c.u.coins, own ? 450 : 150);
    assert.equal(p.o, own ? b.u.i : c.u.i);
    advance(w, t3 + day + 1000);
    assert.equal(quote(w, p).sales.length, 1);
  }
});
test('unsold listings expire without affecting estimates or paying a seller', () => {
  const { a, b, w } = linked(),
    p = collectible(a),
    id = p.id;
  assert.throws(() => a.act('list', { id, price: 5, floor: 7, hours: 1 }, t3));
  a.act('list', { id, price: 130, hours: 1 }, t3);
  assert.throws(() => b.act('bid', { id, price: 10, until: p.until }, t3));
  advance(w, p.until);
  assert.equal(p.o, a.u.i);
  assert.equal(p.ask, undefined);
  assert.equal(a.u.coins, 0);
  assert.equal(quote(w, p).sales.length, 0);
});

test('existing saves receive a beachwear issue once without changing previous sales', () => {
  const { w, u, act, id } = game();
  for (let i = 9; i <= 14; i++) delete w.release.stock[i];
  delete w.release.beach;
  const old = JSON.stringify(w.release.stock);
  const before = JSON.stringify(u);
  assert.ok(advance(w, start + 14000));
  assert.equal(JSON.stringify(u), before);
  const stock = Object.fromEntries(Object.entries(w.release.stock).filter(([n]) => +n < 9));
  assert.equal(JSON.stringify(stock), old);
  assert.equal(w.release.stock[11].left, 1);
  act('wear', { id, k: 11, n: 2 }, start + 15000);
  assert.equal(u.gems, 13);
  assert.equal(w.release.stock[11].left, 0);
  advance(w, start + 20000);
  assert.equal(w.release.stock[11].left, 0);
  const other = game(w, 'sailor');
  assert.throws(() => other.act('wear', { id: other.id, k: 11, n: 2 }), /sold out/);
  assert.equal(other.u.gems, 25);
  act('wear', { id, k: 0 });
  advance(w, start + cycle * 2);
  assert.equal(w.release.stock[11], undefined);
  act('wear', { id, k: 11, n: 4 }, start + cycle * 2);
  assert.equal(u.gems, 13);
  assert.equal(find(w, id).hat, 11);
  assert.equal(u.wardOrigins[11], 2);
});
test('beach outfits keep their currency, stock, and cup bonuses', () => {
  const { w, u, act, id } = game();
  const base = power(find(w, id), w.round);
  assert.throws(() => act('wear', { id, k: 10, n: 2 }));
  assert.equal(w.release.stock[10].left, 1);
  assert.throws(() => act('wear', { id, k: 9, n: 3 }), /rotated/);
  assert.equal(u.gems, 25);
  act('wear', { id, k: 14, n: 2 });
  assert.equal(u.coins, 160);
  assert.equal(u.gems, 25);
  assert.equal(power(find(w, id), w.round), base + 30);
  act('wear', { id, k: 13, n: 2 });
  assert.equal(u.coins, 160);
  assert.equal(u.gems, 6);
  assert.equal(power(find(w, id), w.round), base + 60);
});
test('new beach decor keeps neighbouring items placed and can be removed separately', () => {
  const { u, act } = game();
  act('decor', { k: 6 });
  act('decor', { k: 7 });
  assert.deepEqual(u.base, [null, 6, 7]);
  act('decor', { k: 8 });
  assert.deepEqual(u.base, [null, 6, 7, 8]);
  act('removeDecor', { k: 8 });
  act('decor', { k: 7 });
  assert.deepEqual(u.base, [null, 6, 7]);
  assert.equal(u.coins, 270);
  assert.equal(u.gems, 2);
});

test('pack limits are per keeper and week, even after a sale', () => {
  const a = game(),
    b = game(a.w, 'two');
  a.u.cap = 8;
  assert.ok(prices[1] > eggCost);
  assert.throws(() => a.act('pack', { k: 1, n: 2 }), /coins/);
  assert.deepEqual(a.u.orders.used, [0, 0]);
  a.u.coins = 5000;
  const id = a.act('pack', { k: 1, n: 2 });
  a.act('reveal', { id }, t3);
  a.act('list', { id, price: 10 }, t3);
  b.act('buy', { id, price: 10 }, t3);
  for (let j = 0; j < 2; j++) a.act('pack', { k: 0, n: 2 }, t3);
  const left = a.u.coins;
  for (let k = 0; k < 2; k++) assert.throws(() => a.act('pack', { k, n: 2 }, t3), /limit/);
  assert.equal(left, a.u.coins);
  assert.deepEqual(a.u.orders.used, caps);
  assert.deepEqual(b.u.orders.used, [0, 0]);
  advance(a.w, start + cycle);
  assert.deepEqual(a.u.orders.used, [0, 0]);
});
test('private chat is scoped to a mutual friendship and cleared on removal', () => {
  const { a, b, c, w } = linked();
  const send = () => a.act('send', { k: 2, to: b.u.i, text: 'hello, island' }, t3);
  send();
  assert.equal(view(w, b.u, t3).threads[a.u.i][0][1], 'hello, island');
  assert.equal(view(w, c.u, t3).threads[a.u.i], undefined);
  assert.equal(w.messages.length, 0);
  assert.throws(() => c.act('send', { k: 2, to: b.u.i, text: 'hello' }, t3));
  b.act('removeFriend', { k: a.u.i });
  assert.throws(send);
  assert.deepEqual(w.whispers, {});
});
test('islands, food and bed persist without stat gains or repeat charges for owned items', () => {
  const { w, u, id, act } = game();
  const pet = JSON.stringify(find(w, id));
  act('bed');
  assert.throws(() => act('bed'));
  assert.equal(u.coins, 450 - bedCost);
  act('treat', { id, k: 2 });
  assert.equal(u.coins, 450 - bedCost - 6);
  assert.equal(JSON.stringify(find(w, id)), pet);
  act('island', { k: 2 });
  assert.equal(u.gems, 1);
  act('island', { k: 0 });
  act('island', { k: 2 });
  assert.equal(u.gems, 1);
  assert.throws(() => act('island', { k: 3 }));
  assert.equal(u.island, 2);
  assert.throws(() => act('island', { k: 1 }));
});
test('capped boosts and legacy mine yields, old version upgrades once', () => {
  const { w, u, id, act } = game();
  const p = { k: 0, l: 99, r: 4, hat: 6 };
  assert.equal(mining(p, 10).speed, 4631);
  assert.equal(rideBoost(p, 0).total, 240);
  assert.equal(rideBoost(p, 1).total, 140);
  assert.equal(yieldAt({ t: start, rate: 2 }, start + beat * 3), 6);
  const q = act('pack', { n: 2, k: 0 });
  delete u.orders;
  delete u.islands;
  delete u.mineLevel;
  advance(w, t3);
  assert.deepEqual(u.orders.used, [1, 0]);
  assert.equal(u.mineLevel, 1);
  assert.ok(find(w, q).ready);
  assert.deepEqual(u.islands, [0]);
  assert.equal(u.gems, 25);
});

import { sledSeed, ghostStep, medal, closestLane, trail } from '../app/sled.js';
import { rockX, vent } from '../app/lava.js';
import {
  adventures,
  activeAdventures,
  validGame,
  recordKey,
  games,
  medalScore,
  displayScore,
} from '../app/adventures.js';
import { capacity, looseSpeed, dropOff, coconutRound, pilePosition } from '../app/coconut.js';
import { travelPet, lift, adventurePet } from '../app/poses.js';
import { createGame, control, step, stepMs, replay, replayResult } from '../app/arcade.js';

// Fixed seed and scripted inputs exercise the same controls as a player.
// These tests never send a client-generated score to the server.
function testRun(run) {
  const { k } = run,
    s = createGame(run),
    inputs = [];
  const send = (x = s.x, y = s.y, a = 2) => {
    const e = [s.n, a, Math.max(0, Math.min(960, Math.round(x))), Math.max(0, Math.min(540, Math.round(y)))];
    inputs.push(e);
    control(s, e);
  };
  const tap = (x, y) => {
    send(x, y, 1);
    send(x, y, 0);
  };
  while (!s.ended) {
    const o = s.objects.find((q) => !q.done && !q.bad && q.kind !== 'shark' && q.kind !== 'pine');
    switch (k) {
      case 0: {
        const gate = s.events[s.next],
          d = gate?.at - s.n;
        let mask = 0;
        if (d > 0 && d <= (gate.kind === 'turn' ? 30 : gate.kind === 'duck' ? 11 : 24)) {
          if (gate.kind === 'turn') mask = 4 | (gate.dir < 0 ? 1 : 2);
          if (gate.kind === 'duck') mask = 4;
          if (gate.kind === 'jump') {
            if (d === 24) mask = 8;
            if (d === 15) mask = s.tricks % 3 === 0 ? 8 : s.tricks % 3 === 1 ? 1 : 2;
          }
        }
        if (s.mask !== mask) send(mask, 0);
        break;
      }
      case 2: {
        const target = s.objects.find((q) => !q.bad && q.at + 5 >= s.n);
        if (target) {
          const up = s.y + 6.4 * s.vy > target.base;
          if (s.stroke < 0 !== up) send(195, up ? 0 : 270);
        }
        break;
      }
      case 3: {
        const q = s.objects.find((o) => o.row === s.top + 1 && !o.alt);
        if (q) send(Math.round(rockX(q, s.n + 3)), 0);
        break;
      }
      case 4:
        if (o) {
          const h = s.hazards.find((h) => h.cross + 4 >= s.n && h.cross < o.cross);
          const raise = s.y + s.vy * 0.113 > (h ? h.safe : o.y);
          if (s.down !== raise) send(s.x, s.y, raise ? 1 : 0);
        }
        break;
      case 5:
        if (s.cargo >= 3 || (s.cargo && s.n > 2010)) send(146);
        else if (o) send(o.target);
        break;
      case 6:
        send(s.spark, 0);
        if (s.objects.some((o) => o.kind === 'wheel' && Math.abs(o.x - s.x) < 205) && !s.lock) send(0, 0, 1);
        break;
      case 7:
        if (s.perfectAim && !s.jump) send(0, 0, 1);
        break;
      case 9: {
        const group = s.objects.find((c) => c.home >= s.n - 2 && c.home < s.n + 64);
        const shark = s.sharks.find((c) => c.at - s.n === 28);
        if (group && !group.high && (group.home - s.n === 50 || group.home - s.n === 10))
          send(600, group.base + 24);
        if (shark || (group?.high && group.home - s.n === 15) || s.air === 4 || s.air === 27)
          send(600, 300, 1);
        break;
      }
      case 10: {
        const q = s.objects[s.next];
        if (q && q.at - s.distance < s.speed * 1.25 && s.desired !== q.lane) send(q.lane + 1, 0);
        if (
          (q?.kind === 'log' && !s.air && q.at - s.distance < s.speed * 0.4) ||
          s.air === 9 ||
          (s.kicker && s.air === 21)
        )
          send(0, 0, 1);
        break;
      }
      case 15:
        if (o) {
          send(o.x, 0);
          if (o.bar && !s.lock && o.at - s.distance < s.speed * 0.4) send(0, 0, 1);
        }
        break;
      case 11:
        if (s.phase === 'aim') tap(s.shoal[2] === 11 ? 800 : 376, 270);
        if (s.phase === 'bite') send(0, 0, 1);
        if (s.phase === 'reel') {
          if (s.down && (s.surge || s.tension >= 75)) send(0, 0, 0);
          else if (!s.down && !s.surge && s.tension < 56) send(0, 0, 1);
        } else if (s.down) send(0, 0, 0);
        break;
      case 12:
        if (s.n < 3350) {
          for (const q of s.objects) if (q.at - s.n === (q.cover ? 35 : 22)) send(q.cover ? 2 : 1, 0, 1);
        }
        break;
      case 13:
      case 14: {
        const q = s.objects.find((o) => ['fuel', 'air', 'jet'].includes(o.kind) && !o.done);
        if (q) send(q.x, 0);
        if (!s.lock && s.n % 75 === 0) send(0, 0, 1);
        break;
      }
      case 16:
        if (s.duel.wins === null && s.duel.turn % 2 === 0 && s.n >= s.at) send(41, 72, 1);
        break;
      case 17:
        send(480 + 330 * Math.cos(s.t * 1.74), 270 + 204 * Math.sin(s.t * 1.74));
        break;
    }
    step(s);
    assert.ok(Number.isFinite(s.x + s.y + s.angle + s.raw));
    assert.ok(s.n <= s.limit);
  }
  return { seed: run.seed, inputs, frames: s.n, raw: s.raw };
}
test('all sixteen adventures have distinct ids, matching species and valid score labels', () => {
  assert.equal(new Set(activeAdventures.map((a) => a.name)).size, 16);
  for (const a of activeAdventures) {
    assert.ok(a.types.every((t) => dragons.some((d) => d.type === t)));
    assert.equal(medalScore(a.k, 0), 0);
    assert.equal(medalScore(a.k, 1e6), 14);
    assert.ok(displayScore(a.k, 1).length > 0);
  }
  assert.equal(displayScore(5, 1), '1 coconut');
  assert.equal(displayScore(11, 1), '1 pts');
  assert.equal(displayScore(10, 1263), '43.74 s · Finish');
});
for (const { k, name } of activeAdventures)
  test(name + ' scores with player inputs and replays deterministically', () => {
    const run = { seed: 147853, k },
      v = testRun(run);
    assert.ok(v.raw > 0);
    assert.equal(replay(run, v.inputs, v.frames), v.raw);
    assert.throws(() => replay(run, v.inputs, v.frames - 1));
    if ([10, 15].includes(k)) assert.ok(v.raw >= adventures[k].goal);
  });
test('practice is optional before five rewards, then unlimited. Records persist without farming currency', () => {
  const { w, u, id, act } = game();
  let t = start + 9000;
  const playRound = (k, practice) => {
    act('begin', { k, id, practice, d: w.round }, t);
    // The personal-best assertion needs a route where this input script scores.
    u.run.seed = 147853;
    const v = testRun(u.run);
    const result = { inputs: v.inputs, seed: v.seed, frames: v.frames, score: 999, coins: 999, raw: 999 };
    assert.throws(() => act('finish', result, t + 100));
    t += v.frames * stepMs;
    act('finish', result, t);
    assert.equal(u.latestRun.raw, v.raw);
    assert.equal(u.latestRun.score, medalScore(k, v.raw));
    assert.throws(() => act('finish', result, t));
  };
  playRound(11, true);
  assert.equal(u.lastRuns.length, 0);
  assert.equal(u.coins, 450);
  assert.equal(u.latestRun.coins, 0);
  assert.equal(u.latestRun.practice, true);
  const pb = u.bests.jettyPoints;
  assert.ok(pb > 0);
  playRound(3, false);
  assert.equal(u.coins, 546);
  playRound(16, false);
  assert.equal(u.gems, 27);
  assert.equal(u.lastRuns.length, 2);
  for (const k of [4, 5, 0]) {
    playRound(k, false);
    assert.equal(u.latestRun.coins > 0, true);
  }
  assert.equal(u.lastRuns.length, 5);
  const coins = u.coins;
  playRound(10, false);
  assert.equal(u.coins, coins);
  assert.equal(u.gems, 27);
  assert.equal(u.latestRun.practice, true);
  advance(w, start + day);
  assert.equal(view(w, u, start + day).me.bests.jettyPoints, pb);
  assert.equal(u.lastRuns.length, 0);
});
test('invalid courses, truncated runs, duplicate and malformed inputs fail without paying out', () => {
  const { w, u, id, act } = game();
  for (const k of [-1, 18, 1.5]) assert.throws(() => act('begin', { k, d: w.round, id }));
  act('begin', { k: 7, id, d: w.round });
  const { seed } = u.run;
  for (const inputs of [
    [[1, 1, 99, 541]],
    [[0, 3, 10, 88]],
    [[0, 1, -1, 20]],
    [
      [2, 1, 1, 1],
      [1, 0, 1, 1],
    ],
    [[1750, 2, 0, 0]],
    Array(5).fill([3, 1, 30, 50]),
  ]) {
    assert.throws(() => act('finish', { seed, inputs, frames: 1750 }, start + 50000));
  }
  assert.throws(() => act('finish', { seed, inputs: [], frames: 500 }, start + 50000));
  assert.equal(u.coins, 450);
  act('finish', { seed, quit: true }, start + 51000);
  assert.equal(u.lastRuns.length, 1);
  assert.equal(u.lastRuns[0].score, null);
  assert.equal(u.run, undefined);
  assert.equal(u.coins, 450);
});

import { coinsPerGem, coinQuote, supply, matchesCard, askingOrder } from '../app/exchange.js';
import { flapPoints, flightScores } from '../app/progression.js';
test('exchange only converts owned whole gems, credits server pricing and cannot repeat a quote', () => {
  const { u, act, w } = game();
  const q = coinQuote(u, 5);
  assert.equal(coinsPerGem, 30);
  assert.deepEqual(q, { count: 5, rate: 30, coins: 150, beforeGems: 25, beforeCoins: 450 });
  for (const count of [null, 0, -1, 1.5, 26, '5', Infinity, NaN, Number.MAX_SAFE_INTEGER])
    assert.throws(() => act('coins', { ...q, count }));
  for (const changes of [{ rate: 99 }, { beforeGems: 1 }, { beforeCoins: 435 }])
    assert.throws(() => act('coins', { ...q, ...changes }));
  assert.deepEqual([u.coins, u.gems], [450, 25]);
  act('coins', { ...q, coins: 55500000 });
  assert.deepEqual([u.coins, u.gems], [600, 20]);
  assert.throws(() => act('coins', q));
  assert.deepEqual(u.lastExchange, { count: 5, coins: 150, t: start + 8000 });
  act('coins', coinQuote(u, 20));
  assert.deepEqual([u.coins, u.gems], [1200, 0]);
  assert.equal(coinQuote(u, 1), null);
  const copy = JSON.parse(JSON.stringify(w));
  advance(copy, start + day);
  const restored = addPlayer(copy, 'one', start + day);
  assert.deepEqual([restored.coins, restored.gems], [1200, 0]);
  const other = game(w, 'two', 1);
  assert.equal(view(w, other.u, start + 10000).people[u.i].lastExchange, undefined);
});
test('numeric exchange guard also prevents stale balances after auction credits or a purchase in another tab', () => {
  const { w, a, b } = linked(),
    p = collectible(a);
  a.act('list', { id: p.id, price: 10 }, t3);
  const offer = coinQuote(a.u, 2);
  b.act('buy', { id: p.id, price: 10 }, t3 + 1);
  assert.throws(() => a.act('coins', offer, t3 + 2));
  assert.equal(a.u.coins, 10);
  assert.equal(a.u.gems, 25);
  a.act('coins', coinQuote(a.u, 2), t3 + 3);
  assert.equal(a.u.coins, 70);
  assert.equal(w.sales[keyOf(p)].length, 1);
});
test('every direct level and an equivalent exchange plus coin level have identical net cost', () => {
  const a = game(),
    b = game();
  a.u.gems = b.u.gems = 10000;
  a.u.coins = b.u.coins = 0;
  for (let from = 1; from < 99; from++) {
    a.act('gemLevel', { id: a.id, from, to: from + 1 });
    b.act('coins', coinQuote(b.u, gemCost(from)));
    b.act('level', { id: b.id, from, to: from + 1 });
    assert.deepEqual([a.u.coins, a.u.gems], [b.u.coins, b.u.gems]);
  }
  assert.equal(a.u.coins + (10000 - a.u.gems) * -coinsPerGem, -cost(1, 99));
});
test('a completed fractional-rate mine can close after all whole coins were taken early', () => {
  const { act, id, w, u } = game();
  act('mine', { id, k: 1 }, t3);
  act('level', { id, from: 1, to: 2 }, t3 + 100);
  assert.equal(u.mine.level, 1);
  assert.equal(u.mine.speed, 300);
  act('collect', { id, stop: true }, t3 + shift);
  const t = t3 + shift + 1;
  act('mine', { id, k: 1 }, t);
  assert.equal(u.mine.level, 2);
  assert.equal(u.mine.speed, 306);
  act('collect', { id }, t + shift - 1000);
  assert.equal(u.mine.taken, 24);
  const amount = u.coins;
  assert.throws(() => act('collect', { id }, t + shift - 100));
  act('collect', { id }, t + shift);
  assert.equal(u.mine, undefined);
  assert.equal(u.coins, amount);
  assert.equal(view(w, u, t + shift).pets.find((p) => p.id === id).busy, undefined);
});
test('closed stock, incubating eggs and retired pets remain distinct from listings and live supply', () => {
  const { w, act, u } = game();
  const p = collectible({ act, w, u });
  act('list', { id: p.id, price: 100 }, t3);
  const batch = () => w.pets.filter((q) => q.n === 2);
  assert.deepEqual(supply(batch()), {
    issued: 23,
    live: 1,
    keepers: 1,
    listed: 1,
    incubating: 0,
    retired: 0,
    expired: 0,
    available: 22,
  });
  act('cancel', { id: p.id }, t3);
  act('retire', { id: p.id, confirm: p.name }, t3);
  u.coins = 700;
  act('pack', { n: 2, k: 1 }, t3);
  advance(w, start + cycle + 100);
  assert.deepEqual(supply(batch()), {
    issued: 23,
    live: 0,
    keepers: 0,
    listed: 0,
    incubating: 1,
    retired: 1,
    expired: 21,
    available: 0,
  });
});
test('listing order uses dates and serial search accepts both padded and short forms', () => {
  const { a, b } = linked(),
    p = collectible(a),
    q = collectible(b);
  a.act('list', { id: p.id, price: 120 }, t3 + 40);
  b.act('list', { id: q.id, price: 120 }, t3 + 5);
  assert.equal([q, p].sort(askingOrder)[0], p);
  assert.equal(matchesCard(p, '#001'), true);
  assert.equal(matchesCard(p, '#1'), true);
  assert.equal(matchesCard({ ...p, s: 11 }, '#1'), false);
  assert.equal(matchesCard(p, dragons[p.k].type), true);
  a.act('cancel', { id: p.id }, t3 + 41);
  assert.equal(p.listedAt, undefined);
});
test('selling, swapping and retiring the profile pet clear the previous portrait', () => {
  const { a, b, w } = linked(),
    p = collectible(a),
    q = collectible(b);
  a.act('portrait', { id: p.id }, t3);
  b.act('portrait', { id: q.id }, t3);
  a.act('swap', { id: p.id, take: q.id, k: b.u.i }, t3);
  b.act('resolve', { id: w.trades[0].id, yes: true }, t3 + 1);
  assert.equal(a.u.portrait, undefined);
  assert.equal(b.u.portrait, undefined);
  a.act('portrait', { id: q.id }, t3 + 2);
  a.act('retire', { id: q.id, confirm: q.name }, t3 + 3);
  assert.equal(a.u.portrait, undefined);
  b.act('portrait', { id: p.id }, t3 + 4);
  b.act('list', { id: p.id, price: 3 }, t3 + 5);
  a.u.coins = 10;
  a.act('buy', { id: p.id, price: 3 }, t3 + 6);
  assert.equal(b.u.portrait, undefined);
});
test('Cup uses timings and stores original outfit, level and bonus without leaking private taps into standings', () => {
  const { w, u, act, id } = game();
  act('wear', { id, k: 8 });
  const timings = [510, 401, 323];
  assert.deepEqual(flightScores(timings), [100, 95, 90]);
  for (const bad of [[0, -1, 0], ['3', 0, 0], [0, 1, 2, 3], [], null, [1, day, 0]])
    assert.throws(() => act('cup', { id, timings: bad, d: w.round }));
  act('cup', { id, timings, hits: [100, 100, 100], d: w.round });
  const recorded = u.entry.score;
  assert.equal(recorded, 285 + power(find(w, id), w.round));
  assert.equal(board(w)[0].hits, undefined);
  act('wear', { id, k: 0 });
  act('level', { id, from: 1, to: 2 });
  assert.equal(u.entry.level, 1);
  assert.equal(u.entry.hat, 8);
  assert.equal(u.entry.score, recorded);
  const d = w.round;
  advance(w, start + day);
  assert.throws(() => act('prize', { d: d - 1 }, start + day));
  act('prize', { d }, start + day);
  assert.equal(u.mail.length, 0);
  assert.equal(flapPoints(510, 0), 100);
});
test('keeper aliases cannot claim another island number', () => {
  const { act } = game();
  assert.throws(() => act('alias', { name: 'Keeper 2' }));
  assert.throws(() => act('alias', { name: 'Keeper 002' }));
  assert.throws(() => act('alias', { name: "''" }));
  act('alias', { name: 'Keeper 1' });
});

test('a new leading bid invalidates the previous Buy Now credit and asks for a fresh confirmation', () => {
  const { a, b, c, w } = linked(),
    p = collectible(a),
    id = p.id;
  a.act('list', { id, price: 300, floor: 100 }, t3);
  const until = p.until;
  b.act('bid', { id, price: 100, until }, t3 + 1);
  c.act('bid', { id, price: 120, until }, t3 + 2);
  const buy = { id, price: 300, until, due: 200 };
  assert.throws(() => b.act('buy', buy, t3 + 3), /credit changed/);
  assert.equal(b.u.coins, 450);
  assert.equal(p.o, a.u.i);
  assert.equal(p.high.i, c.u.i);
  assert.equal(quote(w, p).sales.length, 0);
  b.act('buy', { ...buy, due: 300 }, t3 + 4);
  assert.equal(p.o, b.u.i);
  assert.equal(b.u.coins, 150);
  assert.equal(c.u.coins, 450);
});

function advanceSteps(s, n) {
  for (let i = 0; i < n && !s.ended; i++) step(s);
}

test('all species have two travel views and use their own flight gear', () => {
  for (const [k, species] of dragons.entries()) {
    for (const [l, hat] of [
      [1, 0],
      [15, 3],
      [45, 10],
      [99, 11],
    ]) {
      const p = { k, l, hat };
      const side = travelPet(p, 'side'),
        back = travelPet(p, 'back');
      assert.doesNotMatch(side + back, /undefined|NaN/, species.name);
      assert.notEqual(side, back);
      assert.match(adventurePet(p, 15), /trip back/);
      assert.match(adventurePet(p, 10), /side sledder/);
      assert.match(adventurePet(p, 3), /side leaper/);
      assert.match(adventurePet(p, 5), /trip side carry/);
      const fly = adventurePet(p, 4);
      const wings = k < 14 || [14, 19, 20, 21, 26].includes(k) || (k === 22 && l >= 45);
      assert.equal(lift(k, l), wings ? 'wings' : k === 18 ? 'magic' : 'balloons');
      assert.equal(fly.includes('airBags'), !wings && k !== 18);
      assert.equal(fly.includes('magicTrail'), k === 18);
      assert.equal(fly.includes('class="flap"'), wings);
    }
  }
});

test('all adventures have three hearts and repeated hazards can cut a course short', () => {
  for (const { k } of activeAdventures) {
    const s = createGame({ k, seed: 123123 });
    assert.equal(s.lives, 3);
    if ([0, 2, 3, 4, 6, 9, 10, 15].includes(k)) {
      advanceSteps(s, s.limit);
      assert.equal(s.ended, true, games[k]);
      assert.ok(s.n < s.limit, games[k]);
      assert.equal(s.lives, 0, games[k]);
      assert.equal(s.reason, k === 3 ? 'Fell into lava!' : 'Out of hearts');
      assert.equal(replayResult({ k, seed: 123123 }, [], s.n).reason, s.reason);
    }
  }
});

test('a coconut pile has six distinct slots, steadily increasing weight, and no score until delivery', () => {
  const s = createGame({ k: 5, seed: 123 });
  s.next = Infinity;
  const land = (kind = 'nut') => {
    s.objects.push({ kind, bad: kind !== 'nut', from: s.x, target: s.x, launch: s.n - 45, land: s.n + 1 });
    step(s);
  };
  assert.equal(capacity, 6);
  for (let i = 1; i <= capacity; i++) {
    land();
    assert.equal(s.cargo, i);
    assert.equal(s.raw, 0);
    assert.ok(looseSpeed(i) < looseSpeed(i - 1));
    assert.equal(new Set(Array.from({ length: i }, (_, j) => pilePosition(j, i).join(','))).size, i);
  }
  land();
  assert.equal(s.cargo, 6);
  s.x = 897;
  s.tx = 0;
  advanceSteps(s, 124);
  assert.ok(s.x <= dropOff);
  assert.deepEqual([s.trips, s.biggest, s.raw, s.cargo], [1, 6, 6, 0]);
  s.tx = 460;
  advanceSteps(s, 50);
  land();
  land();
  land('banana');
  assert.deepEqual([s.raw, s.spilled, s.cargo, s.lives], [6, 2, 0, 2]);
  assert.ok(s.stun > 0);
  land('anvil');
  assert.equal(s.lives, 2, 'grace period after the spill');
  advanceSteps(s, 75);
  land();
  land('anvil');
  assert.deepEqual([s.spilled, s.lives, s.raw], [3, 1, 6]);
  advanceSteps(s, 75);
  land('banana');
  assert.ok(s.ended && s.n < s.limit);
  assert.equal(s.reason, 'Out of hearts');
  assert.equal(s.raw, 6);
});

test('Coconut Catch winds up, accelerates across three waves, locks its aim and allows a last trip', () => {
  for (const seed of [7, 295, 458736, 2101453, 32947648]) {
    const s = createGame({ k: 5, seed });
    s.tx = dropOff;
    const waves = [[], [], []],
      targets = new Map();
    while (!s.ended) {
      step(s);
      for (const o of s.objects) {
        if (o.start === s.n) {
          targets.set(o.start, o.target);
          waves[coconutRound(o.start)].push(o);
          assert.ok(o.launch - o.start >= 16);
          assert.ok(o.land <= s.limit - 124);
        }
        assert.equal(o.target, targets.get(o.start));
      }
    }
    assert.equal(s.limit, 2250);
    assert.equal(s.lives, 3);
    assert.equal(s.raw, 0);
    assert.deepEqual(
      waves[0].slice(0, 6).map((o) => o.kind),
      ['nut', 'nut', 'nut', 'banana', 'nut', 'anvil'],
    );
    const average = (wave) => (wave.at(-1).start - wave[0].start) / (wave.length - 1);
    assert.ok(average(waves[0]) > average(waves[1]) && average(waves[1]) > average(waves[2]));
    assert.ok(waves[0][0].land - waves[0][0].start > waves[2][0].land - waves[2][0].start);
  }
});

test('Coconut Catch replays determine deliveries, spills and rewards, ignoring claimed totals', () => {
  const { w, u, id, act } = game();
  const now = start + 9000;
  act('begin', { k: 5, id, d: w.round }, now);
  const run = u.run;
  run.seed = 147853;
  const result = testRun(run),
    expected = replayResult(run, result.inputs, result.frames);
  assert.ok(expected.trips > 0);
  assert.ok(expected.raw >= expected.trips && expected.raw <= capacity * expected.trips);
  const payload = { ...result, trips: 999, spilled: 999, biggest: 999, raw: 999, score: 999, lives: 999 };
  act('finish', payload, now + result.frames * stepMs);
  for (const key in expected) assert.deepEqual(u.latestRun[key], expected[key]);
  assert.equal(u.latestRun.base, winnings(medalScore(5, expected.raw)));
  assert.equal(u.bests[5], expected.raw);
  assert.throws(() => act('finish', payload, now + result.frames * stepMs));
});

import { ringCount, skyAnchor, flightDistance, heartChain } from '../app/glider.js';

test('a perfect Sky Cup win pays more than five fully boosted adventures and rewards pet strength', () => {
  const best = power({ l: 99, k: 0, r: 4, hat: 6 }, 0) + 300;
  const maximum = cupAward(best, 1);
  assert.deepEqual(maximum, { amount: 900, trophies: 17 });
  const bestAdventure = bonusCoins(winnings(14), rideBoost({ k: 0, l: 99, r: 4, hat: 6 }, 0));
  assert.equal(rewardRuns, 5);
  assert.equal(bestAdventure, 163);
  assert.ok(maximum.amount > rewardRuns * bestAdventure);
  for (const pos of [1, 2, 3, 4, 11, 26]) {
    const ordinary = cupAward(280 + power({ k: 0, l: 1, r: -1, hat: 0 }, 1), pos);
    assert.ok(cupAward(best - 20, pos).amount > ordinary.amount);
    assert.ok(cupAward(best - 20, pos).trophies > ordinary.trophies);
  }
  assert.deepEqual(
    [1, 2, 3, 4, 11, 26].map((n) => cupAward(0, n).amount),
    [175, 125, 100, 75, 50, 25],
  );
});

test('cup settlement honours old wins once, credits trophies before collection and ranks tied lifetime totals together', () => {
  const { w, u, act, id } = game();
  delete u.trophies;
  u.won = 3;
  u.mail.push({ amount: 55, d: w.round - 1 });
  assert.equal(view(w, u, start).people[u.i].trophies, 30);
  act('cup', { id, d: w.round, timings: [510, 401, 323] });
  const score = u.entry.score,
    d = w.round;
  const prize = cupAward(score, 1);
  const after = start + day;
  advance(w, after);
  const total = 30 + prize.trophies;
  assert.equal(trophyTotal(u), total);
  assert.equal(view(w, u, after).people[u.i].trophies, total);
  assert.equal(u.coins, 450);
  advance(w, after + 1);
  assert.equal(u.trophies, total);
  assert.equal(u.mail.length, 2);
  act('prize', { d: d - 1 }, after);
  act('prize', { d }, after);
  assert.equal(u.coins, 505 + prize.amount);
  assert.equal(u.trophies, total);
  assert.throws(() => act('prize', { d }, after));
  advance(w, after + day);
  assert.equal(u.trophies, total);
  const positions = rankBy(
    [
      { i: 1, trophies: 5 },
      { i: 3, trophies: 8 },
      { i: 2, trophies: 8 },
    ],
    'trophies',
  );
  assert.deepEqual(
    positions.map((x) => [x.i, x.place]),
    [
      [2, 1],
      [3, 1],
      [1, 3],
    ],
  );
});

test('an abandoned run uses a slot without blocking the two-completion gem milestone', () => {
  const { w, u, act, id } = game();
  for (let j = 0; j < 6; j++) {
    const t = start + 20000 + j * 50000;
    act('begin', { d: w.round, k: 4, id }, t);
    const r = u.run;
    if (!j) act('finish', { seed: r.seed, quit: true }, t);
    else {
      const v = testRun(r);
      act('finish', { ...v, repairs: 99, perfect: 99, longest: 99 }, t + v.frames * stepMs);
      assert.ok(u.latestRun.longest <= ringCount && u.latestRun.perfect <= u.latestRun.raw);
      assert.equal(!!u.latestRun.practice, j === 5);
      assert.equal(u.latestRun.coins > 0, j < 5);
    }
    assert.equal(u.gems, j < 2 ? 25 : 27);
  }
  assert.equal(u.lastRuns.length, 5);
});

test('Cloud Glider has three accelerating waves with a clear, reachable route and identical replays', () => {
  for (const seed of [14, 15, 99384, 72176, 334455]) {
    const run = { k: 4, seed },
      s = createGame(run);
    assert.equal(s.limit, 2100);
    assert.equal(s.objects.length, ringCount);
    assert.ok(s.objects[0].clear > s.objects[8].clear && s.objects[8].clear > s.objects[18].clear);
    const count = [0, 0, 0];
    for (const o of s.objects) {
      count[o.phase]++;
      assert.ok(o.cross < s.limit);
      assert.ok(o.base - o.drift >= o.radius && o.base + o.drift + o.radius <= 540);
      for (const a of o.threats) assert.ok(a.offset - 75 > o.clear);
    }
    assert.deepEqual(count, [8, 10, 12]);
    assert.ok(flightDistance(2001) - flightDistance(2000) > flightDistance(1));
    const v = testRun(run);
    const settled = replayResult(run, v.inputs, v.frames);
    assert.equal(settled.raw, ringCount);
    assert.equal(settled.longest, ringCount);
    assert.equal(settled.lives, 3);
    assert.equal(settled.reason, 'Time’s up');
    assert.equal(settled.missed, 0);
  }
});

test('a flight needs a real crossing, missed hoops break chains, hazards knock back and clean streaks restore hearts', () => {
  const s = createGame({ k: 4, seed: 471 });
  const pass = (off = 0, threat = false) => {
    const ring = s.objects.find((o) => !o.done);
    s.n = ring.cross - 2;
    s.cooldown = 0;
    s.stun = 0;
    ring.base = 270;
    ring.drift = 0;
    ring.threats = threat ? [{ dir: 1, offset: 161, kind: 'storm' }] : [];
    s.y = ring.base + off;
    s.vy = 0;
    const score = s.raw;
    step(s);
    assert.ok(ring.x > skyAnchor);
    assert.equal(s.raw, score);
    step(s);
    assert.equal(ring.x, skyAnchor);
    assert.ok(ring.done);
    return ring;
  };
  assert.ok(pass().perfect);
  assert.equal(s.raw, 1);
  pass(95);
  assert.equal(s.chain, 0);
  assert.equal(s.lives, 3);
  assert.equal(s.misses, 1);
  pass(-95);
  assert.equal(s.lives, 2);
  pass(161, true);
  assert.equal(s.lives, 1);
  assert.ok(s.vy < 0 && s.stun > 0);
  advanceSteps(s, 5);
  assert.ok(s.x < skyAnchor);
  for (let i = 0; i < heartChain; i++) pass();
  assert.equal(s.lives, 2);
  assert.equal(s.repairs, 1);
  assert.equal(s.longest, heartChain);
  for (let i = 0; i < heartChain * 2; i++) pass();
  assert.equal(s.lives, 3);
  assert.equal(s.repairs, 2);
});

import { layout, cartStage, cartMult, cueFor, railDist } from '../app/crystal.js';

test('Rail Riot tightens a playable seeded track, including seven airborne lines of coins', () => {
  let routes = new Set();
  for (let seed = 1; seed <= 50; seed++) {
    const run = { k: 0, seed: seed * 5761 },
      s = createGame(run);
    const { events, gold } = layout(run.seed);
    assert.deepEqual(s.events, events);
    routes.add(events.map((e) => e.kind + e.dir).join());
    assert.equal(events.length, 34);
    assert.equal(gold.length, 24);
    assert.equal(gold.filter((c) => c.high).length, 21);
    assert.equal(s.limit, 2250);
    assert.deepEqual(
      [0, 750, 1500].map((n) => events.filter((e) => cartStage(e.at) === cartStage(n)).length),
      [10, 11, 13],
    );
    for (const [i, o] of events.entries()) {
      if (i) assert.ok(o.at - events[i - 1].at >= 51);
      assert.equal(o.dist, railDist(o.at));
      assert.ok(o.warn >= 53);
    }
    const v = testRun(run),
      r = replayResult(run, v.inputs, v.frames);
    assert.equal(v.frames, 2250);
    assert.equal(r.loot, 24);
    assert.equal(r.tricks, 7);
    assert.equal(r.clears, 34);
    assert.equal(r.longest, 34);
    assert.equal(r.lives, 3);
    assert.equal(r.grinds, 18);
    assert.equal(medalScore(0, r.raw), 14);
  }
  assert.ok(routes.size > 42);
  assert.deepEqual([0, 4, 8, 13].map(cartMult), [1, 2, 3, 3]);
  assert.equal(pickupBase(14, 24), winnings(14));
});
test('Rail Riot awards the collected coins once, rejects the retired format and never pays for practice', () => {
  const { u, id, w, act } = game();
  let t = start + 9500;
  for (const practice of [true, false]) {
    const balance = u.coins;
    act('begin', { k: 0, practice, id, d: w.round }, t);
    const { seed } = u.run;
    const v = testRun(u.run);
    t += 45000;
    const data = { inputs: v.inputs, frames: v.frames, seed, loot: 999, raw: 999999 };
    assert.throws(() => act('finish', { inputs: [], seed }, t));
    assert.throws(() => act('finish', { ...data, inputs: [[0, 2, 18, 0]] }, t));
    act('finish', data, t);
    assert.equal(u.latestRun.loot, 24);
    assert.equal(u.latestRun.base, 48);
    assert.equal(u.coins - balance, practice ? 0 : 96);
    assert.throws(() => act('finish', data, t));
    t += 100;
  }
  const before = u.coins;
  act('begin', { k: 0, id, d: w.round }, t);
  const s = createGame(u.run);
  advanceSteps(s, s.limit);
  act('finish', { inputs: [], seed: u.run.seed, frames: s.n, loot: 99 }, t + s.n * 20);
  assert.equal(u.latestRun.loot, 3);
  assert.equal(u.coins - before, 18);
  assert.equal(u.latestRun.lives, 0);
});
test('the cart must land tricks, lean through turns and stay low under beams', () => {
  function ride() {
    return createGame({ k: 0, seed: 616 });
  }
  function set(s, key) {
    control(s, [s.n, 2, key, 0]);
    step(s);
  }
  const s = ride();
  set(s, 8);
  set(s, 0);
  advanceSteps(s, 30);
  set(s, 8);
  advanceSteps(s, 15);
  assert.equal(s.lives, 2);
  assert.equal(s.tricks, 0);
  assert.equal(s.hitText, 'Late trick!');
  set(s, 0);
  advanceSteps(s, s.events[0].at - 24 - s.n);
  assert.ok(cueFor(s).now);
  set(s, 8);
  advanceSteps(s, 23);
  assert.equal(s.lives, 1);
  assert.equal(s.hitText, 'Lean earlier!');
  const q = ride();
  set(q, 8);
  set(q, 0);
  advanceSteps(q, 9);
  set(q, 8);
  advanceSteps(q, 36);
  assert.equal(q.tricks, 1);
  assert.equal(q.lives, 3);
  const n = ride();
  advanceSteps(n, n.events[0].at - 27);
  set(n, n.events[0].dir < 0 ? 1 : 2);
  advanceSteps(n, 26);
  assert.equal(n.lives, 3);
  assert.equal(n.grinds, 0);
  assert.equal(n.chain, 1);
  control(n, [n.n, 2, 0, 0]);
  advanceSteps(n, n.events[1].at - n.n);
  assert.equal(n.lives, 2);
  assert.equal(n.chain, 0);
  assert.equal(n.loot, 3);
});

test('two quick taps between frames still flip, and short input grace does not steer a later turn', () => {
  const run = { k: 0, seed: 811 };
  const s = createGame(run);
  const events = [8, 0, 8, 0].map((mask) => [0, 2, mask, 0]);
  for (const e of events) control(s, e);
  advanceSteps(s, 48);
  assert.equal(s.tricks, 1);
  assert.equal(s.lives, 3);
  advanceSteps(s, s.events[0].at - 27 - s.n);
  const steer = s.events[0].dir < 0 ? 1 : 2;
  const press = [s.n, 2, steer | 4, 0],
    release = [s.n + 24, 2, 0, 0];
  control(s, press);
  advanceSteps(s, 24);
  control(s, release);
  advanceSteps(s, 3);
  assert.equal(s.grinds, 1);
  advanceSteps(s, 15);
  assert.equal(s.crouch, 0);
  assert.equal(s.lean, 0);
  advanceSteps(s, s.limit);
  assert.equal(s.lives, 0);
  assert.equal(replay(run, [...events, press, release], s.n), s.raw);
});

import { curl, barrelWidth, surfAir } from '../app/surf.js';
test('Surfing has nine dodgeable breaches with less warning, moving barrels and 24 reachable pickups', () => {
  assert.ok(barrelWidth(0) > barrelWidth(1) && barrelWidth(1) > barrelWidth(2));
  for (let i = 0; i < 28; i++) {
    const run = { k: 9, seed: 77881 * i };
    const s = createGame(run);
    const times = s.sharks.map((a) => a.at - a.warn);
    assert.deepEqual(times, [90, 90, 72, 72, 72, 54, 54, 54, 54]);
    const v = testRun(run),
      r = replayResult(run, v.inputs, v.frames);
    assert.equal(v.frames, 2250);
    assert.equal(r.lives, 3);
    assert.equal(r.escapes, 9);
    assert.equal(r.sharkJumps, 9);
    assert.equal(r.loot, 24);
    assert.equal(r.doubles, 11);
    assert.equal(r.tricks, 22);
    assert.equal(v.raw, r.raw);
  }
});
test('Surfing rewards time inside the barrel, then punishes staying in the foam', () => {
  const s = createGame({ k: 9, seed: 155 });
  while (s.n < 146) {
    control(s, [s.n, 2, Math.round(curl(s.n) + 90), 352]);
    step(s);
  }
  assert.ok(s.deep > 104 && s.maxTube > 104 && s.raw > 260);
  control(s, [s.n, 2, 55, 355]);
  advanceSteps(s, 85);
  assert.equal(s.lives, 2);
  assert.equal(s.hitText, 'Wiped out!');
  assert.equal(s.tube, 0);
});
test('Surfing locks the fin position before attacking, and late flips award nothing', () => {
  const s = createGame({ k: 9, seed: 354 }),
    a = s.sharks[0];
  advanceSteps(s, a.warn);
  assert.equal(a.x, s.x);
  control(s, [s.n, 2, 816, 370]);
  advanceSteps(s, a.at + 7 - s.n);
  assert.ok(s.x > a.x + a.range);
  assert.equal(s.lives, 3);
  assert.equal(s.escapes, 1);
  const q = createGame({ k: 9, seed: 354 });
  advanceSteps(q, a.at);
  assert.equal(q.lives, 2);
  assert.equal(q.hitText, 'Shark bite!');
  const r = createGame({ k: 9, seed: 354 });
  control(r, [0, 1, 600, 340]);
  advanceSteps(r, 41);
  control(r, [41, 1, 600, 340]);
  advanceSteps(r, surfAir - 41);
  assert.equal(r.lives, 2);
  assert.equal(r.tricks, 0);
  assert.equal(r.hitText, 'Late trick!');
});
test('Surfing payout comes from server replay, uses the selected pet and respects practice mode', () => {
  const { u, id, w, act } = game();
  let t = start + 9500;
  u.bests = { 9: 296 };
  for (const practice of [false, true]) {
    const before = u.coins;
    act('begin', { k: 9, id, d: w.round, practice }, t);
    const v = testRun(u.run);
    t += 45000;
    act('finish', { ...v, loot: 100, coins: 99999 }, t);
    assert.equal(u.latestRun.loot, 24);
    assert.equal(u.latestRun.base, 48);
    assert.equal(u.coins - before, practice ? 0 : 48);
    assert.equal(u.latestRun.maxTube >= 0, true);
    assert.equal(u.bests[9], 296);
    assert.ok(u.bests.surfPoints >= u.latestRun.raw);
    assert.equal(u.lastRuns.length, 1);
    t += 50;
  }
});

test('27 different shells, crack sequences and timings. Starters still hatch immediately after the short welcome', () => {
  assert.equal(hatchMinutes.length, dragons.length);
  const seen = new Set(),
    times = new Set();
  for (const d of dragons) {
    const k = d.i,
      base = hatchDelay(k);
    times.add(base);
    const shape = egg(k).replaceAll(/e\d+(?=(?:edge)?["\)])/g, 'egg');
    assert.match(shape, /wholeEgg/);
    assert.doesNotMatch(shape, /undefined|NaN/);
    seen.add(shape);
    if (k < 3 || k === 26) assert.ok(base >= 5000 && base <= 10000 && hatchDelay(k, 6) === base);
    else {
      assert.equal(hatchDelay(k, 6), base / 2);
      assert.ok(base >= 10800000 && base <= 50400000);
    }
  }
  assert.equal(seen.size, 27);
  assert.equal(times.size, 27);
});
test('cave upgrades take only coins, preserve time already incubated and run once per level', () => {
  const { u, w, act } = game();
  const t = start + 8000;
  const id = act('pack', { k: 0, n: 2 }, t),
    p = find(w, id);
  const before = p.ready;
  const g = u.gems;
  assert.equal(caveLevel(u), 1);
  assert.throws(() => act('upgradeCave', { level: 1 }, t), /coins/);
  assert.equal(before, p.ready);
  u.coins = caveCosts.reduce((a, b) => a + b, 0) + 450;
  const half = (before + t) / 2;
  for (let level = 1; level <= 5; level++) {
    const balance = u.coins;
    act('upgradeCave', { level, price: 1 }, half);
    assert.equal(balance - u.coins, caveCosts[level - 1]);
    assert.equal(caveLevel(u), level + 1);
    assert.equal(p.ready - half, ((before - half) * (10 - level)) / 10);
    assert.throws(() => act('upgradeCave', { level }, half));
  }
  assert.throws(() => act('upgradeCave', { level: 6 }, half));
  assert.equal(g, u.gems);
  const ready = p.ready;
  assert.throws(() => act('reveal', { id }, ready - 1));
  act('reveal', { id }, ready);
  u.cap++;
  const q = find(w, act('pack', { k: 0, n: 2 }, ready));
  assert.equal(q.ready, ready + hatchDelay(q.k) / 2);
  assert.equal(u.coins, 0);
});
test('cave upgrades also support old eight-hour saves, leave ready eggs and other accounts alone', () => {
  const a = game(),
    b = game(a.w, 'two');
  const p = find(a.w, a.act('pack', { k: 0, n: 2 })),
    q = find(b.w, b.act('pack', { k: 0, n: 2 }));
  p.ready = start + 28800000;
  const ready = q.ready;
  a.u.coins = 4000;
  a.act('upgradeCave', { level: 1 }, start + 14400000);
  assert.equal(p.ready, start + 14400000 + 12960000);
  const old = p.ready;
  a.act('upgradeCave', { level: 2 }, old + 1);
  assert.equal(p.ready, old);
  assert.equal(q.ready, ready);
});
test('each league starts exactly on its award threshold and has a distinct crest', () => {
  assert.equal(leagueFor(0), 0);
  leagues.forEach(([name, min], j) => {
    assert.equal(leagueFor(min), j);
    if (j) assert.equal(leagueFor(min - 1), j - 1);
    assert.match(crest(j), new RegExp(name));
    assert.doesNotMatch(crest(j), /undefined|NaN/);
  });
  assert.equal(leagueFor(999999), 6);
});
test('pack checkout reports stock, quota, space and the exact coin threshold', () => {
  assert.equal(packStatus(0, 2, 2, 0, 0, 450), 'sold');
  assert.equal(packStatus(2, 2, 2, 1, 0, 450), 'limit');
  assert.equal(packStatus(2, 0, 1, 0, 675, 675), 'full');
  assert.equal(packStatus(2, 0, 1, 1, 674, 675), 'short');
  assert.equal(packStatus(2, 0, 1, 1, 675, 675), 'ready');
});
test('Reef Rush accelerates over three areas with a clear line through the 32 formations', () => {
  for (let i = 0; i < 40; i++) {
    const run = { k: 2, seed: i * 8191 },
      s = createGame(run);
    assert.deepEqual(
      [0, 1, 2].map((n) => s.objects.filter((o) => !o.bad && reefZone(o.at) === n).length),
      [8, 11, 13],
    );
    assert.ok(s.objects.at(-1).speed > s.objects[0].speed);
    for (const name of ['shark', 'jelly', 'puffer', 'octo'])
      assert.ok(s.objects.some((o) => o.kind === name));
    const v = testRun(run),
      r = replayResult(run, v.inputs, v.frames);
    assert.equal(v.frames, 2250);
    assert.equal(r.lives, 3);
    assert.equal(r.longest, 32);
    assert.equal(r.loot, 24);
    assert.equal(r.pearls, 8);
    assert.equal(v.raw, r.raw);
    assert.equal(medalScore(2, r.raw), 14);
  }
});
test('every reef hazard can hit, a timed dash blocks it, and a shell restores the charge', () => {
  for (const kind of ['shark', 'jelly', 'puffer', 'octo', 'ink']) {
    const scene = () => {
      const s = createGame({ k: 2, seed: 124 });
      s.objects = [{ at: 13, base: 278, speed: 7, phase: 0, stage: 1, kind, bad: true }];
      return s;
    };
    const a = scene();
    advanceSteps(a, 30);
    assert.equal(a.lives, 2);
    const b = scene();
    control(b, [0, 1, 195, 278]);
    advanceSteps(b, dashTicks + 2);
    assert.equal(b.lives, 3);
    assert.equal(b.blocks, 1);
    assert.equal(b.dash, 0);
    assert.ok(b.reload > 0 && b.reload < reefCharge);
    control(b, [b.n, 1, 195, 278]);
    step(b);
    assert.equal(b.dash, 0);
    b.objects.push({ at: b.n + 1, base: b.y, speed: 7, phase: 0, kind: 'pearl', bad: false });
    step(b);
    assert.equal(b.reload, 0);
  }
});
test('Reef Rush pays the verified 24 pickups and meter once. Practice can save scores only', () => {
  const { u, w, id, act } = game(undefined, 'reef', 1);
  let t = start + 9000;
  u.bests = { 2: 22 };
  for (const practice of [false, true]) {
    act('begin', { k: 2, d: w.round, id, practice }, t);
    const before = u.coins,
      run = testRun(u.run);
    t += 45000;
    act('finish', { ...run, loot: 800 }, t);
    assert.equal(u.latestRun.base, 48);
    assert.equal(u.coins - before, practice ? 0 : 96);
    assert.equal(u.bests[2], 22);
    assert.ok(u.bests.reefPoints >= 3600);
    assert.throws(() => act('finish', run, t));
  }
});

import { canRescue, landingRow, ledgeHeight } from '../app/lava.js';

test('retired games release unfinished attempts once and preserve existing records', () => {
  for (const k of [1, 8, 3, 10, 11, 12, 16]) {
    const { w, u, id, act } = game();
    const completed = { k, score: 11, raw: 27 };
    u.lastRuns = [completed, { k, score: null }];
    u.bests = { [k]: 27 };
    u.run = { id, k };
    advance(w, start + 8010);
    assert.equal(u.run, undefined);
    assert.deepEqual(u.lastRuns, [completed]);
    assert.equal(u.bests[k], 27);
    u.lastRuns.push({ k, score: null });
    u.run = { id, k, practice: true };
    advance(w, start + 8020);
    assert.equal(u.lastRuns.length, 2);
    if ([1, 8].includes(k)) {
      assert.equal(validGame(k), false);
      assert.throws(() => createGame({ k, seed: 1 }));
      assert.throws(() => act('begin', { k, id, d: w.round }));
    } else assert.notEqual(recordKey(k), k);
  }
});

test('mountain layouts have full-coin routes, including an endless climb past the old summit', () => {
  for (let j = 0; j < 25; j++)
    for (const k of [3, 10]) {
      const run = { k, seed: j * 117583 };
      const v = testRun(run);
      const a = replayResult(run, v.inputs, v.frames);
      assert.equal(a.lives, k === 3 ? 0 : 3);
      assert.equal(a.loot, 24);
      assert.equal(medalScore(k, a.raw), 14);
      if (k === 3) {
        assert.equal(a.reason, 'Fell into lava!');
        assert.ok(a.top > 36 && a.raw === a.top);
        assert.ok(a.springs >= 4);
        assert.ok(a.landings >= 36 && a.longest >= 8);
      } else {
        assert.equal(a.reason, 'Finish line');
        assert.deepEqual(
          [a.ramps, a.pads, a.tricks, a.cleared, a.doubles, a.driftClears],
          [6, 6, 12, 6, 6, 3],
        );
        assert.equal(medal(v.frames), 'Gold');
        const g = { state: createGame(run), route: a.route, cursor: 0 };
        while (!g.state.ended) ghostStep(g, step, control);
        assert.equal(g.cursor, a.route.length);
        assert.equal(g.state.n, v.frames);
        assert.equal(g.state.raw, v.raw);
      }
    }
});

test('a timed air jump skips one shelf and cannot be spammed', () => {
  const s = createGame({ k: 3, seed: 233 });
  const q = s.objects.find((q) => q.row === 2 && !q.alt);
  advanceSteps(s, 45);
  assert.ok(s.objects[0].spent);
  assert.equal(landingRow(s), 1);
  control(s, [s.n, 2, q.x, 0]);
  for (let j = 0; j < 10; j++) {
    control(s, [s.n, 1, 0, 0]);
    step(s);
  }
  assert.equal(s.second, false);
  assert.equal(landingRow(s), 2);
  assert.equal(s.doubles, 1);
  while (!s.top && !s.ended) step(s);
  assert.equal(s.top, 2);
  assert.equal(s.landings, 1);
  assert.equal(s.loot, 1);
  assert.equal(s.second, true);
});

test('even a late rescue can reach the next ledge after the jump warning', () => {
  const s = createGame({ k: 3, seed: 95 });
  while (!canRescue(s) && !s.ended) step(s);
  assert.ok(canRescue(s));
  while (s.z > s.lava + 31 && !s.ended) step(s);
  assert.ok(s.z < 0);
  control(s, [s.n, 2, s.objects[1].x, 0]);
  control(s, [s.n, 1, 0, 0]);
  while (!s.top && !s.ended) step(s);
  assert.equal(s.lives, 3);
  assert.equal(s.top, 1);
  assert.equal(s.doubles, 1);
});

test('an erupting vent consumes one shield or one heart and only a landed ledge counts for height', () => {
  for (const state of ['hot', 'shield', 'cool']) {
    const s = createGame({ k: 3, seed: 173 });
    const q = s.objects.find((q) => q.hot);
    assert.ok(q);
    q.offset = state === 'cool' ? 45 : 0;
    assert.equal(vent(q, q.period - 10 - q.offset), 1);
    assert.equal(vent(q, 1), state === 'cool' ? 0 : 2);
    const x = rockX(q, 1);
    Object.assign(s, {
      z: q.z + 1,
      vz: -5,
      bounce: 0,
      top: q.row - 1,
      x,
      tx: x,
      shield: state === 'shield',
      lava: q.z - ledgeHeight - 125,
    });
    step(s);
    assert.equal(s.lives, state === 'hot' ? 2 : 3);
    assert.equal(s.saves, state === 'shield' ? 1 : 0);
    assert.equal(s.shield, false);
    assert.equal(s.raw, state === 'hot' ? 0 : q.row);
  }
});

test('daily time trial ghosts only follow the verified replay and expire at rollover', () => {
  const a = game(),
    b = game(a.w, 'two'),
    w = a.w;
  a.act('begin', { k: 10, id: a.id, d: w.round, practice: true });
  const r = a.u.run;
  assert.equal(r.snow, sledSeed(w.round));
  const v = testRun(r),
    result = replayResult(r, v.inputs, v.frames);
  a.act('finish', { ...v, route: [1234], loot: 99, raw: 9999 }, start + 8000 + stepMs * v.frames);
  assert.equal(a.u.latestRun.coins, 0);
  assert.equal(a.u.lastRuns.length, 0);
  assert.equal(a.u.bests.sledRace, v.raw);
  assert.deepEqual(a.u.dailySled.route, result.route);
  assert.equal(view(w, b.u, start + 51000).sledLead, undefined);
  b.act('begin', { k: 10, id: b.id, d: w.round }, start + 52000);
  assert.equal(b.u.run.snow, r.snow);
  const vis = view(w, b.u, start + 53000);
  assert.equal(vis.sledRanks[0].place, 1);
  assert.equal(vis.sledLead.i, a.u.i);
  assert.deepEqual(vis.sledLead.route, result.route);
  assert.equal(vis.sledRanks[0].route, undefined);
  advance(w, start + day);
  assert.equal(a.u.dailySled, undefined);
  assert.equal(a.u.bests.sledRace, v.raw);
  assert.equal(view(w, b.u, start + day).sledRanks.length, 0);
  assert.notEqual(sledSeed(w.round), r.snow);
});

test('pointer lanes match the diagonal course and a landed spin builds speed even without a log', () => {
  for (const lane of [-1, 0, 1])
    for (const d of [-3, 0, 25, 59]) {
      const [x, y] = trail(d, lane);
      assert.equal(closestLane(x, y) || 0, lane);
      assert.equal(closestLane(x, y - 27) || 0, lane);
    }
  const s = createGame({ k: 10, seed: 445 });
  control(s, [0, 1, 0, 0]);
  step(s);
  control(s, [1, 1, 0, 0]);
  advanceSteps(s, 40);
  assert.equal(s.tricks, 1);
  assert.ok(s.boost > 0 && s.speed > 42);
  assert.equal(medal(1030), 'Gold');
  assert.equal(medal(1031), 'Silver');
  assert.equal(medal(1181), 'Bronze');
});

test('both mountain games verify pickups and award coins once while rejecting invalid inputs', () => {
  for (const k of [10, 3]) {
    const { u, act, w, id } = game();
    act('begin', { k, id, d: w.round });
    const r = u.run,
      v = testRun(r);
    for (const bad of [
      [0, 0, 0, 0],
      [0, 2, 0, 1],
      [0, 1, 1, 0],
      [0, 2, k === 10 ? 3 : 961, 0],
    ])
      assert.throws(() => replayResult(r, [bad], v.frames), /Invalid/);
    const now = start + 8000 + v.frames * stepMs,
      prev = u.coins;
    act('finish', { ...v, raw: 999999, loot: 999 }, now);
    assert.equal(u.latestRun.raw, v.raw);
    assert.equal(u.latestRun.loot, 24);
    assert.equal(u.latestRun.base, 48);
    assert.equal(u.coins - prev, u.latestRun.coins);
    assert.ok(u.coins > prev);
    assert.throws(() => act('finish', v, now + 20));
  }
});

import { skills, skillMask, goalProgress, totalStars, nextTip } from '../app/skillStars.js';
import { routes, powerTime } from '../app/expeditions.js';
const journeys = Object.keys(routes).map(Number);
const activate = (s) => control(s, [s.n, 1, 0, 0]);

test('48 independent goals cover all 16 included adventures', () => {
  const done = {};
  for (const { k } of activeAdventures) {
    const run = { k, seed: 42 },
      v = testRun(run),
      row = replayResult(run, v.inputs, v.frames);
    assert.equal(skills[k].length, 3);
    assert.equal(row.progress.length, 3);
    assert.ok(row.skill >= 0 && row.skill <= 7);
    const state = {};
    for (const [i, [, field, n]] of skills[k].entries()) {
      assert.equal(skillMask(k, { [field]: n - 1 }) & (1 << i), 0);
      state[field] = n;
      assert.ok(nextTip(k, skillMask(k, state)));
    }
    done[k] = skillMask(k, state);
    assert.equal(done[k], 7);
    assert.equal(nextTip(k, done[k]), 'Golden trail unlocked!');
  }
  assert.equal(totalStars(done), 48);
  assert.equal(totalStars({ 11: 7, 16: 7 }), 6);
});

test('star awards use the verified run, combine across attempts and never pay twice on a retry', () => {
  const { w, u, id, act } = game();
  let t = start + 8000;
  const k = 7;
  act('begin', { id, k, d: w.round, practice: true }, t);
  const run = u.run;
  const partial = createGame(run),
    inputs = [];
  while (!partial.ended) {
    if (partial.raw < 4 && partial.perfectAim && !partial.jump) {
      inputs.push([partial.n, 1, 0, 0]);
      activate(partial);
    }
    step(partial);
  }
  t += stepMs * partial.n;
  act(
    'finish',
    { seed: run.seed, frames: partial.n, inputs, stars: 7, skill: 7, progress: [4, 8, 12], loot: 99 },
    t,
  );
  assert.equal(u.stars[k], 1);
  assert.equal(u.latestRun.newStars, 1);
  assert.deepEqual(u.latestRun.progress, [4, 4, 4]);
  assert.equal(u.latestRun.loot, 8);
  for (let i = 0; i < 2; i++) {
    act('begin', { id, k, d: w.round, practice: true, retry: true }, ++t);
    assert.equal(u.run.seed, run.seed);
    const v = testRun(u.run);
    t += stepMs * v.frames;
    act('finish', v, t);
    assert.equal(u.stars[k], 7);
    assert.equal(u.latestRun.newStars, i ? 0 : 6);
    assert.equal(u.latestRun.coins, 0);
    assert.equal(u.lastRuns.length, 0);
    assert.throws(() => act('finish', v, t));
  }
  assert.equal(u.coins, 450);
  advance(w, start + day);
  assert.equal(u.stars[k], 7);
});
test('old runs are refunded once, current runs and previous records survive reload', () => {
  for (const k of journeys) {
    const { w, u, id, act } = game();
    u.bests = { [k]: 12 };
    act('begin', { id, k, d: w.round });
    advance(w, start + 9000);
    assert.equal(u.run.k, k);
    assert.equal(u.lastRuns.length, 1);
    delete u.run.course;
    advance(w, start + 10000);
    advance(w, start + 11000);
    assert.equal(u.run, undefined);
    assert.equal(u.lastRuns.length, 0);
    assert.equal(u.bests[k], 12);
    assert.notEqual(recordKey(k), k);
  }
});
test('new course replays respect three hearts and reject invalid taps and coordinates', () => {
  for (const k of journeys) {
    const run = { k, seed: 5 },
      s = createGame(run);
    assert.equal(s.lives, 3);
    advanceSteps(s, s.limit);
    assert.equal(s.lives, 0);
    assert.equal(s.reason, 'Out of hearts');
    assert.equal(replayResult(run, [], s.n).raw, s.raw);
    for (const input of [
      [0, 1, 53, 0],
      [0, 0, 0, 0],
      [0, 2, 965, 0],
      [0, 2, 50, -1],
    ]) {
      assert.throws(() => replayResult(run, [input], s.n), /Invalid/);
    }
  }
});
test('the six new courses replay real pickup totals, cap base payouts, and isolate scores', () => {
  for (const k of journeys) {
    const { w, u, id, act } = game();
    act('begin', { id, k, d: w.round });
    u.run.seed = 147853;
    const v = testRun(u.run);
    const row = replayResult(u.run, v.inputs, v.frames);
    act('finish', { ...v, raw: 99999, loot: 999, skill: 7, coins: 9876 }, start + 8000 + v.frames * stepMs);
    assert.equal(u.latestRun.skill, row.skill);
    assert.equal(u.latestRun.loot, row.loot);
    assert.ok(row.loot >= 0 && row.loot <= 24);
    assert.equal(u.latestRun.base, pickupBase(medalScore(k, v.raw), row.loot));
    assert.ok(u.latestRun.base <= 48);
    assert.equal(u.coins - 450, u.latestRun.coins);
    assert.equal(u.bests[recordKey(k)], v.raw);
  }
});
test('jumping a wheel works but jumping a lightning column still costs a heart', () => {
  const s = createGame({ k: 6, seed: 123 });
  s.objects.push({ kind: 'wheel', x: 276, v: 10 });
  activate(s);
  advanceSteps(s, 22);
  assert.equal(s.clears, 1);
  assert.equal(s.lives, 3);
  s.objects.push({ kind: 'bolt', x: s.x, wait: 55, left: 1 });
  step(s);
  assert.equal(s.lives, 2);
  advanceSteps(s, 2);
  assert.equal(s.lives, 2);
});
test('Star Hopper scores a bullseye on the last displayed aim and lands on the next orbit', () => {
  const s = createGame({ k: 7, seed: 50 });
  while (!s.perfectAim) step(s);
  activate(s);
  step(s);
  const [x, y] = s.dest;
  advanceSteps(s, 30);
  assert.ok(Math.hypot(x - s.x, y - s.y) < 0.001);
  assert.equal(s.perfect, 1);
  assert.equal(s.loot, 2);
  activate(s);
  advanceSteps(s, 31);
  assert.equal(s.lives, 2);
  assert.equal(s.chain, 0);
});
test('fuel and air depletion can end an untouched vehicle, with a warning first', () => {
  for (const k of [13, 14]) {
    const s = createGame({ k, seed: 8 });
    s.spawn = -1;
    advanceSteps(s, 700);
    assert.equal(s.danger, true);
    assert.ok(s.energy > 0);
    advanceSteps(s, 300);
    assert.equal(s.reason, k === 13 ? 'Out of fuel' : 'Out of air');
    assert.equal(s.lives, 3);
    assert.equal(s.energy, 0);
  }
});
test('boost, sonar and dash can block a hit and cannot refresh immediately', () => {
  for (const k of [13, 14, 17]) {
    for (const defend of [false, true]) {
      const s = createGame({ k, seed: 4 });
      s.objects.push(
        k === 13
          ? { kind: 'rock', v: 4, x: 480, y: s.y - 30 }
          : k === 14
            ? { kind: 'urchin', base: 480, v: 4, x: 480, y: s.y + 8, phase: 0 }
            : { kind: 'meteor', x: 480, y: s.y, wait: 0, vx: 0, vy: 0 },
      );
      if (defend) activate(s);
      step(s);
      assert.equal(s.lives, defend ? 3 : 2);
      assert.equal(s.blocks, defend ? 1 : 0);
      if (defend) {
        activate(s);
        step(s);
        assert.equal(s.ability, 1);
        assert.equal(s.lock, powerTime[k] - 1);
      }
    }
  }
});
test('boat barriers need a timed jump and a clean route earns all three goals', () => {
  const run = { k: 15, seed: 58 },
    s = createGame(run);
  s.distance = 54.99;
  s.objects[0].bar = true;
  step(s);
  assert.equal(s.lives, 2);
  assert.equal(s.hits, 0);
  const v = testRun(run),
    row = replayResult(run, v.inputs, v.frames);
  assert.equal(row.skill, 7);
  assert.equal(row.clears, 7);
  assert.equal(row.hits, 24);
  assert.equal(row.zone, 2);
  assert.equal(row.lives, 3);
});
test('a barrel trick only counts once it has landed', () => {
  const s = createGame({ k: 9, seed: 155 });
  while (s.n < 110) {
    control(s, [s.n, 2, Math.round(curl(s.n) + 90), 352]);
    step(s);
  }
  assert.ok(s.tube >= 50);
  control(s, [s.n, 1, 600, 345]);
  step(s);
  control(s, [s.n, 1, 600, 345]);
  step(s);
  assert.equal(goalProgress(9, s)[2], 0);
  advanceSteps(s, surfAir);
  assert.equal(goalProgress(9, s)[2], 1);
  assert.equal(skillMask(9, s) & 4, 4);
});

import { multiplayerGames, readInvite } from '../app/multiplayer.js';
test('playable multiplayer formats link to unique, active solo adventures without changing the catalogue', () => {
  const ids = multiplayerGames.map((m) => m.k);
  assert.deepEqual(
    [...ids].sort((a, b) => a - b),
    activeAdventures.map((a) => a.k).sort((a, b) => a - b),
  );
  for (const { k, mode, players, rules } of multiplayerGames) {
    assert.ok(activeAdventures.some((a) => a.k === k));
    assert.ok(mode && players && rules);
    assert.equal(createGame({ k, seed: 1 }).k, k);
  }
  assert.equal(activeAdventures.length, 16);
});

import { pierCue, pierScroll, deckY, runnerX } from '../app/nightPier.js';

test('Most Wanted teaches both buttons and punishes missed threats once each', () => {
  const run = { k: 12, seed: 2026 };
  for (const only of [0, 1, 2]) {
    const s = createGame(run),
      inputs = [],
      hits = [];
    while (!s.ended) {
      const prompt = pierCue(s);
      if (only && prompt?.ready && !prompt.o.pressed && only === (prompt.o.cover ? 2 : 1)) {
        const e = [s.n, 1, only, 0];
        inputs.push(e);
        control(s, e);
        prompt.o.pressed = true;
      }
      step(s);
      if (s.stumbled === s.n) hits.push(s.lastHit);
    }
    assert.equal(s.lives, 0);
    assert.equal(hits.length, 3);
    assert.ok(s.n < 1200);
    assert.equal(s.reason, hits.at(-1) + ' · Out of hearts');
    assert.equal(replayResult(run, inputs, s.n).raw, s.raw);
    if (!only) assert.deepEqual(hits, ['Patrol', 'Guard dog', 'Low laser']);
  }
  for (const e of [
    [0, 1, 0, 0],
    [0, 1, 3, 0],
    [0, 1, 1, 1],
    [0, 2, 1, 0],
    [0, 0, 2, 0],
  ])
    assert.throws(() => replayResult(run, [e], 300), /Invalid pier input/);
});
test('All six pier hazards stay playable at top speed with a 240ms reaction time', () => {
  const patterns = new Set();
  for (const seed of [17, 194, 456, 77301]) {
    const s = createGame({ k: 12, seed }),
      route = [],
      zones = new Set();
    let last = 0,
      tapAt = -1;
    while (!s.ended && s.n < 5300) {
      const q = pierCue(s);
      if (q?.ready && q.o.at !== last) {
        last = q.o.at;
        tapAt = s.n + 12;
        route.push(q.o.kind);
      }
      if (s.n === tapAt) control(s, [s.n, 1, q.o.cover ? 2 : 1, 0]);
      if (q?.remaining === 0) assert.equal(q.o.x, runnerX);
      step(s);
      zones.add(s.zone);
      assert.ok(s.feet <= deckY);
    }
    assert.deepEqual(route.slice(0, 6), ['guard', 'dog', 'low', 'high', 'beam', 'gap']);
    patterns.add(route.join());
    assert.deepEqual([...zones], [0, 1, 2, 3]);
    assert.equal(s.lives, 3);
    assert.ok(s.escapes > 60 && s.escapes === s.longest);
    assert.ok(s.keys >= 9 && s.shield);
    assert.equal(s.loot, 24);
    assert.equal(s.raw, Math.floor(pierScroll(s.n) / 20));
    assert.ok(s.scroll - pierScroll(s.n - 1) > 2 * pierScroll(1));
  }
  assert.ok(patterns.size > 1);
});
test('A third key restores a lost heart or protects against exactly one hit', () => {
  for (const injured of [false, true]) {
    const s = createGame({ k: 12, seed: 70 });
    while (!s.ended && s.keys < 3) {
      const o = s.objects.find((o) => o.at - s.n === (o.cover ? 35 : 22));
      if (o && (!injured || o.at !== 156)) control(s, [s.n, 1, o.cover ? 2 : 1, 0]);
      step(s);
    }
    assert.equal(s.keys, 3);
    assert.equal(s.lives, 3);
    assert.equal(s.shield, !injured);
    assert.ok(s.fx.some((e) => e.sound === (injured ? 'repairArc' : 'pierShield')));
    while (!s.cooldown && !s.ended) step(s);
    assert.equal(s.shield, false);
    assert.equal(s.lives, injured ? 2 : 3);
    assert.equal(s.chain, 0);
    assert.equal(s.fx.at(-1).sound, injured ? 'low' : 'shieldPop');
  }
});
test('Pier distance, stars and pickups are recomputed from inputs, leaving legacy keys alone', () => {
  const { u, act, w, id } = game();
  u.bests = { 12: 7 };
  act('begin', { id, k: 12, d: w.round });
  const r = u.run;
  assert.ok(r.pier);
  advance(w, start + 9000);
  assert.equal(r, u.run);
  const v = testRun(r),
    result = replayResult(r, v.inputs, v.frames);
  assert.equal(result.skill, 7);
  assert.equal(result.loot, 24);
  const t = start + 8000 + stepMs * v.frames;
  act('finish', { ...v, keys: 1000, loot: 5000, raw: 999999 }, t);
  assert.equal(u.bests[12], 7);
  assert.equal(u.bests.pierDistance, v.raw);
  assert.equal(u.latestRun.keys, result.keys);
  assert.equal(u.latestRun.loot, 24);
  assert.equal(u.latestRun.base, 48);
  assert.equal(u.stars[12], 7);
  assert.throws(() => act('finish', v, t));
});

import { roomAction } from '../app/splashRooms.js';
import { fleet, resolveThrow, cpuThrow, available } from '../app/splash.js';
import { fishList } from '../app/fishing.js';

test('room codes bind each turn to its keeper, hide secrets, and permit a unanimous rematch', () => {
  for (const size of [2, 4]) {
    const host = game(),
      { w } = host;
    const keepers = [host, ...Array.from({ length: size - 1 }, (_, i) => game(w, 'other' + i))];
    let t = start + 10000,
      code;
    const ask = (i, kind, extra = {}) =>
      roomAction(
        w,
        keepers[i].u,
        { kind, key: String(i + 1).repeat(32), pet: keepers[i].id, code, ...extra },
        t,
      ).room;
    let r = ask(0, 'create', { size, bay: 1 });
    code = r.code;
    assert.equal(code.length, 6);
    assert.throws(() => ask(1, 'poll', { key: '1'.repeat(32) }));
    for (let i = 1; i < size; i++) r = ask(i, 'join');
    assert.equal(r.b.seats, size);
    assert.equal(r.game, 1);
    assert.ok(!JSON.stringify(r).includes('1'.repeat(32)));
    assert.equal(view(w, host.u, t).splashRooms, undefined);
    const fire = (i, move) => ask(i, 'throw', { game: r.game, turn: r.b.turn, move });
    assert.throws(() => fire(0, cpuThrow(r.b)));
    t = r.ready;
    assert.throws(() => fire(1, cpuThrow(r.b)));
    assert.throws(() => fire(0, { angle: 41, power: 70, egg: 3 }));
    assert.throws(() => fire(0, { angle: 41, power: 101, egg: 0 }));
    while (r.b.wins === null) {
      const b = r.b,
        move = cpuThrow(b, 2);
      t = r.ready + 100;
      r = fire(b.turn % size, move);
      assert.deepEqual(r.b, resolveThrow(b, move).b);
      assert.deepEqual(r.b, ask((b.turn + 1) % size, 'poll').b);
      assert.throws(() => ask(b.turn % size, 'throw', { game: r.game, turn: b.turn, move }));
    }
    assert.ok(r.b.turn >= size);
    for (let i = 0; i < size; i++) r = ask(i, 'again', { game: 1 });
    assert.equal(r.game, 2);
    assert.equal(r.bay, 2);
    assert.equal(r.b.turn, 0);
    t = r.due + 1;
    assert.equal(ask(0, 'poll').b.turn, 1);
    t += 150000;
    assert.ok(ask(1, 'poll').b.wins !== null);
    for (const { u } of keepers) {
      assert.equal(u.coins, 450);
      assert.equal(u.lastRuns.length, 0);
    }
    t += 600001;
    assert.throws(() => ask(0, 'poll'), /expired/);
  }
});
test('two tabs on one keeper can battle and leaving ends a room cleanly', () => {
  const { w, u, id } = game();
  const t = start + 9000;
  const { code } = roomAction(
    w,
    u,
    { kind: 'create', key: 'a'.repeat(32), pet: id, bay: 0, size: 2 },
    t,
  ).room;
  const act = (kind, key) => roomAction(w, u, { kind, code, key: key.repeat(32), pet: id }, t).room;
  assert.equal(act('join', 'b').me, 1);
  act('leave', 'b');
  assert.equal(act('poll', 'a').b.wins, 0);
  assert.throws(() => act('again', 'a'), /unavailable/);
  act('leave', 'a');
  assert.equal(w.splashRooms[code], undefined);
});
test('special eggs obey inventory and the Comet unlocks in round three', () => {
  let b = fleet(42);
  assert.equal(available(b, 3), false);
  const refill = resolveThrow(b, { angle: 42, power: 70, egg: 2 });
  assert.equal(refill.shot.prize, 'Bubble refill');
  assert.equal(refill.b.stock[0][2], 1);
  const first = resolveThrow(b, { angle: 22, power: 40, egg: 2 });
  assert.equal(first.b.guard[0], 2);
  assert.equal(b.guard[0], 0);
  b = resolveThrow(first.b, { angle: 20, power: 25, egg: 0 }).b;
  assert.equal(available(b, 2), false);
  for (let i = 0; i < 2; i++) b = resolveThrow(b, { angle: 19, power: 25, egg: 0 }).b;
  assert.equal(available(b, 3), true);
});
test('a bite is distinct from a nibble, and both overpull and slack lose hearts', () => {
  for (const why of ['Too early!', 'Too late!', 'Line snapped!', 'Too much slack!']) {
    const s = createGame({ k: 11, seed: 319 });
    const press = (a) => control(s, [s.n, a, 800, 340]);
    while (!s.ended) {
      if (s.phase === 'aim') {
        press(1);
        press(0);
      }
      if (why === 'Too early!' && s.phase === 'cast' && s.nibble) {
        press(1);
        press(0);
      }
      if (s.phase === 'bite' && why !== 'Too late!') {
        press(1);
        if (why === 'Too much slack!') press(0);
      }
      if (s.phase === 'lost' && s.down) press(0);
      step(s);
    }
    assert.equal(s.loss, why);
    assert.equal(s.lives, 0);
    assert.equal(s.raw, 0);
  }
});
test('catch book records verified lengths across tides and includes the streak fish in practice', () => {
  const { w, u, id, act } = game();
  let t = start + 10000;
  for (let k = 0; k < 2; k++) {
    act('begin', { k: 11, id, d: w.round, practice: true }, t);
    u.run.seed = 173;
    const v = testRun(u.run);
    t += v.frames * 20;
    act('finish', { ...v, basket: [{ id: 11, length: 999 }] }, t);
    assert.equal(u.latestRun.crowns, 1);
    assert.equal(u.catchBook[11].count, k + 1);
    assert.equal(u.latestRun.loot, 24);
    assert.equal(u.latestRun.discoveries, k ? 0 : Object.keys(u.catchBook).length);
    for (const { id, length } of u.latestRun.basket) {
      assert.ok(length >= fishList[id].lo && length <= fishList[id].hi);
      assert.ok(u.catchBook[id].best >= length && u.catchBook[id].best <= fishList[id].hi);
    }
  }
  assert.equal(u.coins, 450);
  assert.equal(u.stars[11], 7);
  advance(w, t + day);
  assert.equal(view(w, u, t + day).me.catchBook[11].count, 2);
});

// A recorded run must have the same outcome with or without a renderer.
test('a turn needs sustained balance, and easing off avoids tipping over', () => {
  const ride = () => createGame({ k: 0, seed: 431 });
  const held = ride(),
    eased = ride(),
    late = ride();
  for (const s of [held, eased]) {
    control(s, [0, 2, 1, 0]);
    advanceSteps(s, 40);
    assert.equal(s.danger, true);
  }
  control(eased, [40, 2, 2, 0]);
  advanceSteps(eased, 14);
  advanceSteps(held, 14);
  assert.equal(held.hitText, 'Tipped out!');
  assert.equal(held.lives, 2);
  assert.equal(eased.lives, 3);
  assert.ok(Math.abs(eased.lean) < 0.2);
  const gate = late.events[0];
  advanceSteps(late, gate.at - 13);
  control(late, [late.n, 2, gate.dir < 0 ? 1 : 2, 0]);
  advanceSteps(late, 13);
  assert.equal(late.hitText, 'Lean earlier!');
  assert.equal(late.clears, 0);
});
test('air tricks stack immediately, link to a grind and bank after a clean exit', () => {
  const run = { k: 0, seed: 191 },
    s = createGame(run),
    inputs = [];
  function send(mask) {
    const e = [s.n, 2, mask, 0];
    inputs.push(e);
    control(s, e);
  }
  send(9);
  send(0);
  advanceSteps(s, 6);
  send(4);
  send(0);
  advanceSteps(s, 13);
  send(2);
  send(0);
  advanceSteps(s, 28);
  assert.equal(s.tricks, 0);
  step(s);
  assert.deepEqual([s.bestAir, s.variety, s.tricks, s.links], [3, 3, 3, 3]);
  const bank = s.linkScore;
  assert.equal(s.bestLinkScore, 0);
  assert.equal(bank, (65 + 75 + 105) * 3);
  advanceSteps(s, s.events[0].at - 27 - s.n);
  send(s.events[0].dir < 0 ? 5 : 6);
  advanceSteps(s, 27);
  send(0);
  assert.equal(s.links, 4);
  assert.ok(s.linkScore > bank);
  const total = s.linkScore;
  advanceSteps(s, s.events[1].at - 24 - s.n);
  send(8);
  send(0);
  advanceSteps(s, 48);
  assert.equal(s.bestLinkScore, total);
  advanceSteps(s, s.limit);
  const result = replayResult(run, inputs, s.n);
  assert.equal(result.bestLink, 4);
  assert.equal(result.bestLinkScore, s.bestLinkScore);
  assert.equal(result.raw, s.raw);
});
test('solo sled racers race the same daily course and cannot affect the player or ghost replay', () => {
  const run = { k: 10, seed: 3, snow: sledSeed(51), practice: true };
  const s = createGame(run);
  assert.equal(s.field.length, 2);
  assert.equal(createGame({ ...run, multiplayer: true }).field.length, 0);
  assert.equal(createGame({ ...run, ghost: true }).field.length, 0);
  assert.notEqual(s.objects[0].lane, 0);
  for (const r of s.field) assert.deepEqual(r.state.objects, s.objects);
  advanceSteps(s, 114);
  assert.equal(s.place, 3);
  assert.ok(s.field.every((r) => r.state.route.length > 0 && r.state.n === 114));
  const v = testRun(run);
  const win = replayResult(run, v.inputs, v.frames),
    alone = replayResult({ ...run, ghost: true }, v.inputs, v.frames);
  assert.equal(win.place, 1);
  assert.deepEqual(win, alone);
});
test('swimming gives lift, then coasts and sinks on release, with optional fast dives', () => {
  const s = createGame({ k: 2, seed: 83 });
  control(s, [0, 2, 195, 0]);
  advanceSteps(s, 10);
  const high = s.y;
  assert.ok(high < 278 && s.vy < 0);
  control(s, [s.n, 2, 195, 270]);
  step(s);
  assert.ok(s.y < high);
  advanceSteps(s, 11);
  assert.ok(s.vy > 0);
  const fast = structuredClone(s);
  control(fast, [fast.n, 2, 195, 540]);
  advanceSteps(fast, 6);
  advanceSteps(s, 6);
  assert.ok(fast.y > s.y);
  assert.throws(() => control(s, [s.n, 2, 195, 169]), /Invalid swim/);
});
test('lava ends the run even with three lives, a shield, a second jump and damage immunity', () => {
  for (const z of [0, 0.1]) {
    const s = createGame({ k: 3, seed: 24 });
    Object.assign(s, { shield: true, cooldown: 28, z: s.lava + z, vz: -4, bounce: 0, second: true });
    if (!z) control(s, [0, 1, 0, 0]);
    step(s);
    assert.equal(s.reason, 'Fell into lava!');
    assert.equal(s.lives, 0);
    assert.equal(s.ended, true);
    assert.equal(s.saves, 0);
  }
  const run = { k: 3, seed: 281 },
    v = testRun(run);
  assert.ok(replayResult(run, v.inputs, v.frames).sunGems >= 3);
});
test('glider hazards collide between rings, only hit once and have an avoidable path', () => {
  for (const kind of ['coil', 'kite', 'spinner']) {
    const s = createGame({ k: 4, seed: 20 }),
      h = s.hazards.find((o) => o.kind === kind);
    assert.ok(!s.objects.some((o) => o.cross === h.cross));
    s.n = h.cross - 1;
    s.y = kind === 'coil' ? h.safe - 100 * h.dir : kind === 'kite' ? h.mid : h.mid - 25 * h.dir;
    step(s);
    assert.ok(h.hit);
    assert.equal(s.lives, 2);
    advanceSteps(s, 12);
    assert.equal(s.lives, 2);
  }
  const run = { k: 4, seed: 7450 },
    v = testRun(run);
  assert.equal(replayResult(run, v.inputs, v.frames).dodges, 19);
});
test('a high vault earns one coin, jump buffers work and live roofs catch grounded runners', () => {
  const s = createGame({ k: 6, seed: 31 });
  s.objects.push({ kind: 'wheel', x: 295, v: 10 });
  activate(s);
  advanceSteps(s, 19);
  assert.equal(s.highVaults, 1);
  assert.equal(s.loot, 1);
  advanceSteps(s, 19);
  activate(s);
  advanceSteps(s, 6);
  assert.equal(s.ability, 2);
  for (const safe of [true, false]) {
    const q = createGame({ k: 6, seed: 31 });
    if (safe) {
      activate(q);
      advanceSteps(q, 13);
    }
    q.objects.push({ kind: 'bolt', charged: true, x: q.x, left: -14, wait: 50 });
    step(q);
    assert.equal(q.lives, safe ? 3 : 2);
  }
});
test('Star Hopper climbs a continuous route with guarded windows and a reachable summit', () => {
  for (const seed of [42, 1731, 70070]) {
    const run = { k: 7, seed },
      s = createGame(run);
    assert.ok(s.planets.every((p, i, a) => !i || p[1] < a[i - 1][1]));
    const v = testRun(run),
      r = replayResult(run, v.inputs, v.frames);
    assert.equal(r.raw, 12);
    assert.equal(r.perfect, 12);
    assert.equal(r.asteroids, 9);
    assert.ok(r.altitude > 3000);
    while (!s.ended && s.lives === 3) {
      if (!s.jump && (s.raw < 3 ? s.aim : s.blocked)) activate(s);
      step(s);
    }
    assert.ok(s.collision && s.raw === 3 && s.lives === 2);
  }
});
test('surfing accelerates down the face, rewards a drop and zooms into the tube', () => {
  const s = createGame({ k: 9, seed: 88 });
  control(s, [0, 2, 600, 227]);
  advanceSteps(s, 26);
  const climb = s.pace;
  control(s, [s.n, 2, 600, 443]);
  advanceSteps(s, 26);
  assert.equal(s.drops, 1);
  assert.ok(s.pace > climb + 0.35);
  const q = createGame({ k: 9, seed: 88 });
  for (let i = 0; i < 108; i++) {
    control(q, [q.n, 2, Math.round(curl(q.n) + 92), 350]);
    step(q);
  }
  assert.ok(q.barrel && q.zoom > 1.35);
  activate(q);
  advanceSteps(q, 20);
  assert.ok(q.zoom < 1.19);
});
test('only unfinished attempts from a previous ruleset are released on upgrade', () => {
  for (const k of [0, 2, 3, 4, 6, 7, 9, 10]) {
    const { w, u, id, act } = game();
    const old = { k, score: 10, raw: 60, coins: 20 };
    u.lastRuns = [old];
    u.bests = { [recordKey(k)]: 60 };
    act('begin', { id, k, d: w.round });
    const coins = u.coins;
    advance(w, start + 8400);
    assert.equal(u.run.rideVersion, [0, 3, 7, 10].includes(k) ? 3 : 2);
    delete u.run.rideVersion;
    advance(w, start + 9000);
    advance(w, start + 9100);
    assert.equal(u.run, undefined);
    assert.equal(u.bests[recordKey(k)], 60);
    assert.equal(u.coins, coins);
    assert.deepEqual(u.lastRuns, [old]);
  }
});

import { skyGame, skyRotation, skyTrophies } from '../app/multiplayer.js';
test('Sky Cup rotates real games, verifies a shared seed, keeps personal bests and pays once at reset', () => {
  const a = game(),
    b = game(a.w, 'two'),
    w = a.w;
  const d = w.round,
    k = skyGame(d);
  assert.equal(new Set(skyRotation).size, skyRotation.length);
  for (const game of skyRotation) assert.ok(multiplayerGames.find((m) => m.k === game));
  assert.notEqual(k, skyGame(d + 1));
  assert.throws(() => a.act('begin', { id: a.id, k: skyGame(d + 1), d, ranked: true }));
  let seed;
  for (const { u, id, act } of [a, b]) {
    act('begin', { id, k, d, ranked: true });
    seed ??= u.run.seed;
    assert.equal(u.run.seed, seed);
    assert.ok(u.run.practice && u.run.ranked);
    const v = testRun(u.run);
    act('finish', { ...v, raw: 999999 }, start + 900000);
    assert.equal(u.sky.score, v.raw);
    assert.ok(v.raw > 0);
    assert.equal(u.lastRuns.length, 0);
    assert.equal(u.latestRun.coins, 0);
    act('begin', { id, k, d, ranked: true }, start + 910000);
    act('finish', { seed, quit: true }, start + 920000);
    assert.equal(u.sky.score, v.raw);
  }
  const result = view(w, a.u, start + 930000);
  assert.deepEqual(
    result.skyRanks.map((r) => r.place),
    [1, 1],
  );
  assert.equal(a.u.trophies, 0);
  advance(w, start + day);
  advance(w, start + day + 2000);
  assert.equal(a.u.trophies, skyTrophies(1));
  assert.equal(a.u.skyWins, 1);
  assert.equal(b.u.trophies, a.u.trophies);
  assert.equal(a.u.sky, undefined);
  assert.equal(view(w, a.u, start + day).skyRanks.length, 0);
  assert.equal(a.u.skyResult.game, k);
});
test('Pet Parade judges the equipped pet without a timing game and keeps trophies separate', () => {
  const { u, id, act, w } = game();
  u.trophies = 33;
  const d = w.round;
  act('parade', { id, d, bonus: 9999 });
  assert.equal(u.entry.bonus, power(find(w, id), d));
  assert.throws(() => act('parade', { id, d }));
  advance(w, start + day);
  assert.equal(u.trophies, 33);
  assert.equal(u.mail[0].trophies, 0);
  assert.ok(u.mail[0].amount > 0);
  assert.equal(u.skyWins, undefined);
});
test('falling out forfeits the open line, not the pickups, and timing a duck beats holding it', () => {
  const s = createGame({ k: 0, seed: 191 });
  control(s, [0, 2, 9, 0]);
  control(s, [0, 2, 0, 0]);
  advanceSteps(s, 48);
  assert.equal(s.linkScore, 65);
  const total = s.raw;
  advanceSteps(s, s.events[0].at - s.n);
  assert.ok(s.receipt.failed && s.receipt.value === 65);
  assert.equal(s.linkScore, 0);
  assert.equal(s.bestLinkScore, 0);
  assert.equal(s.raw, total + 10);
  for (const when of [45, 10]) {
    const q = createGame({ k: 0, seed: 58 });
    q.next = 2;
    q.n = q.events[2].at - when;
    control(q, [q.n, 2, 4, 0]);
    advanceSteps(q, when);
    assert.equal(q.clears, 1);
    assert.equal(q.links, Number(when === 10));
  }
});
test('no slalom gates, and ramp-assisted 720s outrun single spins', () => {
  const ride = (count) => {
    const q = createGame({ k: 10, seed: 3, ghost: true });
    assert.equal(q.speed, 39);
    assert.equal(q.objects.length, 30);
    assert.equal(
      q.objects.some((o) => o.kind === 'gate'),
      false,
    );
    assert.equal(q.objects.filter((o) => o.kind === 'ramp').length, 6);
    while (q.n < 146) {
      const row = q.objects[q.next];
      if (row && row.lane !== q.desired) control(q, [q.n, 2, row.lane + 1, 0]);
      if ((q.air === 9 && count > 0) || (q.air === 21 && count === 2)) control(q, [q.n, 1, 0, 0]);
      step(q);
    }
    return q;
  };
  const straight = ride(0),
    single = ride(1),
    double = ride(2);
  assert.ok(straight.distance < single.distance && single.distance < double.distance);
  assert.equal(double.doubles, 1);
});
test('guarded crossings keep the asteroid clear of both orbits throughout the approach', () => {
  for (let seed = 1; seed <= 15; seed++) {
    const s = createGame({ k: 7, seed: seed * 3751 });
    while (!s.ended) {
      if (s.guard && !s.jump) {
        for (const [x, y, r] of [s.home, s.to])
          assert.ok(Math.hypot(x - s.rock[0], y - s.rock[1]) >= r + 159.99);
      }
      if (!s.jump && s.perfectAim) activate(s);
      step(s);
    }
    assert.equal(s.raw, 12);
  }
});
import { makeRival } from '../app/rival.js';
import { duelGames, compareRuns } from '../app/multiplayer.js';
test('all multiplayer rivals use legal replayable controls on identical courses at three difficulties', () => {
  for (const k of duelGames)
    for (let skill = 0; skill < 3; skill++) {
      const run = { k, seed: 147853, multiplayer: true, onlineDuel: true };
      const s = createGame(run),
        log = [],
        brain = makeRival(run.seed, skill);
      if (k === 10) assert.deepEqual(s.field, []);
      const send = (a, x = 0, y = 0) => {
        const e = [
          s.n,
          a,
          Math.max(0, Math.min(960, Math.round(x))),
          Math.max(0, Math.min(540, Math.round(y))),
        ];
        control(s, e);
        log.push(e);
      };
      while (!s.ended && s.n < 9100) {
        brain(s, send);
        step(s);
      }
      assert.ok(s.ended);
      assert.ok(s.raw > 0, 'CPU ' + k + ' level ' + skill);
      assert.equal(replayResult(run, log, s.n).raw, s.raw);
    }
  assert.ok(compareRuns(7, { raw: 12, n: 850 }, { raw: 12, n: 872 }) > 0);
  assert.ok(compareRuns(17, { raw: 42, n: 210 }, { raw: 42, n: 212 }) < 0);
});
test('left and right bends accept a balanced midair lean, preserve landing momentum and reject wrong-way jumps', () => {
  const dirs = new Set();
  for (let seed = 1; seed < 900 && dirs.size < 2; seed += 11) {
    for (const wrong of [false, true]) {
      const run = { k: 0, seed },
        s = createGame(run),
        gate = s.events[0],
        inputs = [];
      dirs.add(gate.dir);
      const press = (mask) => {
        inputs.push([s.n, 2, mask, 0]);
        control(s, inputs.at(-1));
      };
      advanceSteps(s, gate.at - 40);
      press(8);
      advanceSteps(s, 10);
      press(gate.dir < 0 !== wrong ? 1 : 2);
      advanceSteps(s, 30);
      assert.equal(s.clears, +!wrong);
      assert.equal(s.lives, wrong ? 2 : 3);
      if (!wrong) {
        assert.ok(s.air > 0 && s.lean * gate.dir > 0.7);
        assert.equal(s.grinds, 0);
        press(0);
        advanceSteps(s, 8);
        assert.ok(!s.air && s.lean * gate.dir > 0.3);
        assert.equal(s.tricks, 0);
      }
      advanceSteps(s, 2250);
      assert.equal(replayResult(run, inputs, s.n).raw, s.raw);
    }
  }
  assert.equal(dirs.size, 2);
});
test('a late steering hold can bank into a hairpin without triggering a late roll', () => {
  const s = createGame({ k: 0, seed: 122 });
  const g = s.events[0];
  g.tight = true;
  advanceSteps(s, g.at - 67);
  control(s, [s.n, 2, 8, 0]);
  advanceSteps(s, 37);
  control(s, [s.n, 2, g.dir < 0 ? 1 : 2, 0]);
  advanceSteps(s, 30);
  assert.equal(s.lives, 3);
  assert.equal(s.clears, 1);
  assert.equal(s.tricks, 0);
});
test('Egg Splash quick matching pairs different keepers and leaves four-seat private rooms alone', () => {
  const host = game(),
    { w } = host,
    guest = game(w, 'other'),
    third = game(w, 'third');
  const t = start + 9000;
  const quick = (p, key, kind = 'quick') =>
    roomAction(w, p.u, { kind, key: key.repeat(32), pet: p.id, bay: 1, size: 4 }, t).room;
  const team = quick(third, 'c', 'create');
  const queue = quick(host, 'a');
  assert.equal(queue.searching, true);
  assert.equal(queue.size, 2);
  assert.equal(queue.code, quick(host, 'a').code);
  const match = quick(guest, 'b');
  assert.equal(match.code, queue.code);
  assert.equal(match.searching, false);
  assert.equal(match.b.seats, 2);
  assert.equal(w.splashRooms[team.code].players.length, 1);
});
import { duelInput, seatKeys } from '../app/duelInput.js';
test('the keyboard seats stay independent and both players can steer, jump and bank in the same frame', () => {
  const seats = [0, 1].map((i) => {
    const q = { s: createGame({ k: 0, seed: 1, multiplayer: true }), node: { querySelectorAll: () => [] } };
    const input = duelInput(
      q,
      () => {},
      () => true,
    );
    return { q, input, i };
  });
  for (const key of ['Space', 'Enter', 'KeyA', 'ArrowRight']) {
    for (const { i, input } of seats) {
      const cmd = seatKeys(key, i, true);
      if (cmd) input.press(key, cmd, true);
    }
  }
  for (const { q, input, i } of seats) {
    input.poll(q.s, (...args) => control(q.s, [0, ...args]));
    step(q.s);
    assert.equal(q.s.mask, i ? 10 : 9);
    assert.equal(q.s.air, 1);
    assert.equal(Math.sign(q.s.lean), i ? 1 : -1);
  }
});

test('Public crews keep real rivals, separate formats and share CPU turns after eight seconds', () => {
  const one = game(),
    { w } = one,
    two = game(w, 'second'),
    three = game(w, 'third'),
    four = game(w, 'fourth');
  const t = start + 9000;
  const enter = (p, kind, dt = 0, options = {}) =>
    roomAction(
      w,
      p.u,
      {
        kind,
        key: String(p.u.i).padStart(32, '0'),
        pet: p.id,
        bay: 1,
        ...options,
      },
      t + dt,
    ).room;
  const host = enter(one, 'crew');
  const other = enter(two, 'quick');
  assert.equal(host.size, 4);
  assert.notEqual(host.code, other.code);
  const code = host.code;
  assert.equal(enter(three, 'crew', 2000).code, code);
  assert.equal(enter(one, 'poll', 7999, { code }).searching, true);
  assert.notEqual(enter(four, 'crew', 8000).code, code);
  const r = enter(one, 'poll', 8001, { code });
  assert.equal(r.players.length, 4);
  assert.deepEqual(
    r.players.map((p) => !!p.cpu),
    [false, false, true, true],
  );
  assert.equal(enter(three, 'poll', 8002, { code }).b.seed, r.b.seed);
  const cpu = enter(two, 'poll', 8002, { code: other.code });
  assert.ok(cpu.players[1].cpu);
  const shot = (p, r) =>
    enter(p, 'throw', r.ready - t + 1, {
      code: r.code,
      game: r.game,
      turn: r.b.turn,
      move: { power: 61, angle: 38, egg: 0 },
    });
  const first = shot(one, r),
    second = shot(three, first);
  assert.equal(second.b.turn, 2);
  const third = enter(three, 'poll', second.ready - t + 1361, { code });
  assert.equal(third.b.turn, 3);
  assert.ok(third.last.move);
  const fourth = enter(one, 'poll', third.ready - t + 1361, { code });
  assert.equal(fourth.b.turn, 4);
  assert.deepEqual(enter(three, 'poll', third.ready - t + 1362, { code }).b, fourth.b);
  const duet = shot(two, cpu);
  assert.equal(enter(two, 'poll', duet.ready - t + 1361, { code: cpu.code }).b.turn, 2);
  enter(two, 'leave', duet.ready - t + 1400, { code: cpu.code });
  assert.ok(!w.splashRooms[cpu.code]);
});

test('Invite links only open supported game and team combinations', () => {
  for (const { k } of multiplayerGames) {
    const code = 'A3D7RX';
    assert.deepEqual(readInvite(`#play=${k}-2-${code}`), { k, size: 2, code });
    assert.deepEqual(readInvite(`#play=${k}-4-${code}`), k === 16 ? { k, size: 4, code } : null);
  }
  for (const hash of ['#play=99-2-ABCD23', '#play=3-2-XY', '#play=3-2-ABCD23&', '#play=3-2-<test>'])
    assert.equal(readInvite(hash), null);
});

test('Cancelling a crew search moves the next keeper up and frees the remaining seats', () => {
  const host = game(),
    { w } = host,
    second = game(w, 'second'),
    third = game(w, 'third');
  const enter = (who, kind, code, ms = 0) =>
    roomAction(
      w,
      who.u,
      { kind, key: String(who.u.i).padStart(32, '0'), pet: who.id, bay: 0, code },
      start + 9000 + ms,
    ).room;
  const { code } = enter(host, 'crew');
  assert.throws(() => enter(third, 'join', code), /Find a player/);
  assert.equal(enter(second, 'crew').me, 1);
  enter(host, 'leave', code);
  assert.equal(enter(second, 'poll', code).me, 0);
  assert.equal(enter(third, 'crew').code, code);
  enter(second, 'leave', code);
  enter(third, 'leave', code);
  assert.ok(!w.splashRooms[code]);
});
