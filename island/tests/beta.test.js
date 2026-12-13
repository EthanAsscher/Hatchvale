import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { dispatch } from '../app/service.js';
import { loadGame, commitGame, assemble, validate, wallet } from '../app/store.js';
import { action, createWorld, addPlayer, advance } from '../app/world.js';
import { protocol, shelfKey, founderCap, darkStarter } from '../app/protocol.js';
import { cycle, day } from '../app/catalog.js';

const now = 1800000000000;
function dbFor(w) {
  const db = new DatabaseSync(':memory:');
  for (const file of ['0000_realms', '0001_beta', '0003_duels'])
    db.exec(readFileSync(new URL('../drizzle/' + file + '.sql', import.meta.url), 'utf8'));
  if (w) db.prepare('INSERT INTO realms VALUES(1,134,?)').run(JSON.stringify(w));
  return {
    db,
    prepare(q) {
      const st = db.prepare(q);
      return {
        p: [],
        bind(...a) {
          this.p = a;
          return this;
        },
        async first() {
          return st.get(...this.p) || null;
        },
        async all() {
          return { results: st.all(...this.p) };
        },
        exec() {
          if (st.columns().length) return { results: st.all(...this.p) };
          return { results: [], meta: st.run(...this.p) };
        },
      };
    },
    async batch(queries) {
      db.exec('BEGIN');
      try {
        const result = queries.map((q) => q.exec());
        db.exec('COMMIT');
        return result;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  };
}
function world(count = 1) {
  const w = createWorld(now);
  for (let i = 1; i <= count; i++) {
    const u = addPlayer(w, 'id:u' + i, now);
    const id = action(w, u, { op: 'start', k: i % 3 }, now - 9000);
    action(w, u, { op: 'reveal', id }, now);
  }
  delete w.founders;
  for (const u of Object.values(w.people)) delete u.founder;
  return w;
}
function send(db, keeper, body = {}, t = now) {
  return dispatch(db, { id: 'u' + keeper, login: true }, { protocol, op: 'sync', ...body }, () => t);
}
function request(keeper, op, rest = {}, rev = 0) {
  return { op, request: crypto.randomUUID(), rev, keeper, ...rest };
}
const pack = (s, i, k = 0) =>
  request(i, 'pack', {
    k,
    n: s.release.n,
    price: k === 0 ? 450 : 675,
    offer: shelfKey(s.pets.filter((p) => p.n === s.release.n && p.pack === k && !p.o)),
  });
test('first sync imports the legacy world once with the same identity and the database still holds the original', async () => {
  const w = world(2);
  w.people[1].rev = 87;
  w.people[1].coins = 543;
  w.people[1].trophies = 11;
  w.people[1].catchBook = { 8: { weight: 123 } };
  w.people[1].ward = [0, 1, 3];
  w.people[1].name = 'Pippin';
  const db = dbFor(w);
  const [one, two] = await Promise.all([send(db, 1), send(db, 1)]);
  assert.deepEqual(one, two);
  const s = one.data.state;
  assert.equal(s.me.rev, 87);
  assert.equal(s.me.founder, 1);
  assert.equal(s.founders, 2);
  assert.equal(s.me.coins, 543);
  assert.equal(s.me.trophies, 11);
  assert.equal(s.me.name, 'Pippin');
  assert.deepEqual(s.me.catchBook, w.people[1].catchBook);
  assert.deepEqual(s.me.ward, [0, 1, 3]);
  assert.deepEqual(s.pets, w.pets);
  assert.equal(s.keys, undefined);
  assert.equal(s.people[2].coins, undefined);
  assert.deepEqual(JSON.parse(db.db.prepare('SELECT data FROM realms').get().data), w);
  assert.equal(db.db.prepare('SELECT count(*) AS n FROM hv_commit').get().n, 1);
  assert.equal((await send(db, 1, { keeper: 1, known: s.revision })).data.unchanged, true);
  assert.equal((await send(db, 2, { keeper: 1, known: s.revision })).status, 409);
  assert.equal((await send(db, 1, { protocol: 0 })).status, 426);
  assert.equal((await dispatch(db, null, { op: 'sync' })).status, 401);
  assert.equal((await send(db, 2, { op: 'history', keeper: 1 })).status, 409);
  assert.equal((await wallet(db, 1))[0].reason, 'opening');
  db.db.exec('UPDATE realms SET revision=revision+1');
  await assert.rejects(send(db, 1), /Legacy world changed/);
});
test('lost response, same intent in parallel and stale second tab debit only one pack', async () => {
  const db = dbFor(world());
  const s = (await send(db, 1)).data.state;
  const req = pack(s, 1);
  const [a, b, c] = await Promise.all([send(db, 1, req), send(db, 1, req), send(db, 1, pack(s, 1))]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(c.status, 409);
  assert.equal(a.data.id, b.data.id);
  assert.equal(b.data.recovered, true);
  assert.equal((await send(db, 1, { ...req, rev: 1 })).data.recovered, true);
  assert.equal((await send(db, 1, { ...req, op: 'expand', rev: 1 })).status, 409);
  const state = await loadGame(db, now);
  assert.equal(state.w.people[1].coins, 0);
  assert.equal(state.w.people[1].orders.used[0], 1);
  assert.equal(state.w.pets.filter((p) => p.o === 1 && p.ready).length, 1);
  const history = (await send(db, 1, { op: 'history', keeper: 1 })).data.rows;
  assert.equal(history.length, 2);
  assert.equal(history[0].delta_coins, -450);
  assert.equal(history[0].pet, a.data.id);
  const next = (await send(db, 1, {}, now + cycle)).data.state;
  assert.equal(next.pets.find((p) => p.id === a.data.id).o, 1);
  assert.ok(next.pets.find((p) => p.id === a.data.id).ready);
  assert.equal(next.pets.filter((p) => p.n === s.release.n && !p.o).length, 0);
});
test('a fixed 1,000 serial edition locks each number at purchase and protects the updated odds', async () => {
  const w = world(2),
    kind = w.pets.find((p) => p.pack === 0);
  const first = kind.id;
  w.pets = w.pets.filter((p) => p.pack !== 0);
  kind.total = 1000;
  w.pets.push(kind);
  for (let s = 2; s <= 1000; s++) w.pets.push({ ...kind, id: w.next++, s, log: [] });
  w.release.counts[0] = 1000;
  w.pets.sort((a, b) => a.id - b.id);
  const db = dbFor(w);
  const s = (await send(db, 1)).data.state;
  const results = await Promise.all([send(db, 1, pack(s, 1)), send(db, 2, pack(s, 2))]);
  assert.equal(results[0].data.id, first);
  assert.equal(results[1].status, 400);
  assert.match(results[1].data.error, /Stock/);
  const updated = (await send(db, 2)).data.state;
  const two = await send(db, 2, pack(updated, 2));
  const bought = two.data.state.pets.filter((p) => p.pack === 0 && p.o);
  assert.deepEqual(
    bought.map((p) => [p.s, p.total]),
    [
      [1, 1000],
      [2, 1000],
    ],
  );
  assert.equal(bought[0].l, undefined);
  assert.ok(bought[0].ready);
});
test('the first thousand are counted on confirmed choice, including returning keepers', async () => {
  const w = world(founderCap - 1),
    db = dbFor(w);
  const players = [1000, 1001];
  for (const i of players) assert.equal((await send(db, i)).data.state.founders, 999);
  const out = await Promise.all(players.map((i) => send(db, i, request(i, 'start', { k: darkStarter }))));
  assert.equal(out[0].status, 200);
  assert.equal(out[1].status, 400);
  const s = out[0].data.state,
    p = s.pets.find((p) => p.id === s.me.starterEgg);
  assert.equal(s.me.founder, 1000);
  assert.equal(p.total, 1000);
  assert.equal(p.s, 1);
  assert.equal(p.ready, now + 9000);
  const ordinary = (await send(db, 1001, request(1001, 'start', { k: 0 }))).data.state;
  assert.equal(ordinary.me.founder, undefined);
  assert.equal(ordinary.founders, 1000);
  const resumed = (await send(db, 1000)).data.state;
  assert.equal(resumed.me.starterEgg, p.id);
  assert.equal((await send(db, 1000, request(1000, 'reveal', { id: p.id }, 1), now + 8999)).status, 400);
  assert.equal(
    (await send(db, 1000, request(1000, 'reveal', { id: p.id }, 1), now + 9000)).data.state.me.started,
    true,
  );
});
test('Pet Parade rejects legacy starts and direct scores, settles once in coins only', async () => {
  const db = dbFor(world());
  const s = (await send(db, 1)).data.state;
  const id = s.pets.find((p) => p.o === 1).id,
    d = s.round;
  assert.equal((await send(db, 1, request(1, 'cup', { id, d, timings: [120, 120, 120] }))).status, 400);
  assert.equal((await send(db, 1, request(1, 'flight', { id, d }))).status, 400);
  const entry = (await send(db, 1, request(1, 'parade', { id, d, score: 999999 }))).data.state.me.entry;
  assert.ok(entry.score > 0 && entry.score < 999999 && entry.parade);
  assert.equal((await send(db, 1, request(1, 'parade', { id, d }, 1))).status, 400);
  const payout = request(1, 'prize', { d }, 1);
  const after = await send(db, 1, payout, now + day);
  assert.equal(after.status, 200);
  const latest = after.data.state.me;
  assert.ok(latest.coins > 450);
  assert.equal(latest.trophies, s.me.trophies);
  assert.equal((await send(db, 1, payout, now + day)).data.state.me.coins, latest.coins);
});
test('a database exception rolls back all balances, serials, history and request markers', async () => {
  const db = dbFor(world());
  const s = (await send(db, 1)).data.state;
  db.db.exec("CREATE TRIGGER stop BEFORE INSERT ON hv_wallet BEGIN SELECT RAISE(ABORT,'test stop'); END;");
  const req = pack(s, 1);
  await assert.rejects(send(db, 1, req), /test stop/);
  const state = await loadGame(db, now);
  assert.deepEqual(state.w.pets, s.pets);
  assert.equal(state.revision, 1);
  assert.equal(state.w.people[1].coins, 450);
  db.db.exec('DROP TRIGGER stop');
  assert.equal((await send(db, 1, req)).status, 200);
  const broken = await loadGame(db, now);
  broken.w.pets[0].total++;
  await assert.rejects(commitGame(db, broken, { op: 'test' }), /Immutable serial|Incomplete edition/);
  broken.w.pets.splice(0, 1);
  await assert.rejects(commitGame(db, broken, { op: 'test' }), /Persistent record|Incomplete edition/);
});
test('multi-megabyte realm migrates in pages, without serial duplication or exposing other identities', async () => {
  const w = world(80);
  for (const p of Object.values(w.people)) p.notesForTest = '🌸'.repeat(7500);
  const db = dbFor(w);
  const data = (await send(db, 1)).data;
  assert.ok(Buffer.byteLength(JSON.stringify(w)) > 2000000);
  assert.ok(JSON.stringify(data).length < 100000);
  const state = await loadGame(db, now);
  validate(state.w);
  assert.deepEqual(state.w.people[75].notesForTest, w.people[75].notesForTest);
  assert.equal(state.w.people[75].founder, 75);
  assert.equal(db.db.prepare('SELECT MAX(length(body)) AS n FROM hv_current').get().n < 50000, true);
});

import { recover } from '../scripts/recover.mjs';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { plannedPacks, editions } from '../app/editions.js';
import { lineups } from '../app/catalog.js';

test('restore drill recreates historical and current holdings without mutating a backup', async () => {
  const dir = mkdtempSync(tmpdir() + '/hatchvale-');
  try {
    const db = dbFor(world(2));
    const initial = (await send(db, 1)).data.state;
    const req = pack(initial, 1);
    const buy = await send(db, 1, req);
    await send(db, 1, request(1, 'send', { k: 0, text: 'ephemeral' }, 1));
    db.db.exec("VACUUM INTO '" + dir + "/backup.db'");
    const source = dir + '/backup.db';
    assert.equal(recover(source, dir + '/before.db', 1).revision, 1);
    assert.equal(recover(source, dir + '/latest.db').revision, 3);
    assert.throws(() => recover(source, source), /exist/i);
    for (const name of ['before', 'latest']) {
      const out = new DatabaseSync(dir + '/' + name + '.db', { readOnly: true });
      const { w } = assemble(out.prepare('SELECT * FROM hv_current').all());
      assert.equal(w.people[1].coins, name === 'before' ? 450 : 0);
      assert.equal(w.pets.find((p) => p.id === buy.data.id).o, name === 'before' ? 0 : 1);
      assert.equal(
        out.prepare('SELECT count(*) AS n FROM hv_commit WHERE request=?').get('1/' + req.request).n,
        name === 'before' ? 0 : 1,
      );
      assert.equal(w.messages.length, 0);
      out.close();
    }
    const broken = new DatabaseSync(source);
    broken.exec('UPDATE hv_wallet SET delta_coins=12 WHERE revision=2');
    broken.close();
    assert.throws(() => recover(source, dir + '/broken.db'), /Wallet chain broken/);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
});
test('simultaneous buy now, a returned bid and a seller credit move the same serial exactly once', async () => {
  const w = world(4),
    p = w.pets[0];
  Object.assign(p, {
    o: 1,
    l: 2,
    name: 'Berry',
    ask: 360,
    until: now + 10000,
    high: { i: 4, price: 100 },
    floor: 50,
  });
  w.people[4].coins -= 100;
  const db = dbFor(w);
  await send(db, 1);
  const attempts = await Promise.all(
    [2, 3].map((i) => send(db, i, request(i, 'buy', { id: p.id, price: 360, due: 360, until: p.until }))),
  );
  assert.deepEqual(attempts.map((a) => a.status).sort(), [200, 400]);
  const { w: after } = await loadGame(db, now);
  assert.equal(after.people[1].coins, 810);
  assert.equal(after.people[4].coins, 450);
  assert.equal(
    Object.values(after.people).reduce((n, u) => n + u.coins, 0),
    1800,
  );
  assert.equal((await wallet(db, 4))[0].delta_coins, 100);
  assert.equal((await wallet(db, 1))[0].delta_coins, 360);
  assert.equal(after.pets[0].s, p.s);
});
test('future caps reject duplicates, invalid species and oversized issues', () => {
  for (const plan of Object.values(editions)) plannedPacks(plan, lineups);
  const plan = [
    [
      [3, 1000],
      [7, 1],
    ],
    [[20, 3]],
  ];
  assert.equal(plannedPacks(plan, lineups)[0][1].r, 4);
  for (const bad of [
    [
      [3, 1],
      [3, 2],
    ],
    [[0, 1]],
    [[3, 0]],
    [[3, 1001]],
  ])
    assert.throws(() => plannedPacks([bad, plan[1]], lineups));
});
test('missing production database stops play without creating an empty replacement', async () => {
  const db = dbFor();
  await assert.rejects(send(db, 1), /Missing original/);
  assert.equal(db.db.prepare('SELECT count(*) AS n FROM hv_commit').get().n, 0);
});
test('returning keepers with historic excess holdings retain their pets and cannot purchase additional slots for free', async () => {
  const w = world();
  for (let i = 0; i < 2; i++) Object.assign(w.pets[i], { o: 1, l: 1, name: 'Existing' });
  const db = dbFor(w);
  const s = (await send(db, 1)).data.state;
  assert.equal(s.me.cap, 2);
  assert.equal(s.pets.filter((p) => p.o === 1).length, 3);
  assert.equal((await send(db, 1, pack(s, 1))).status, 400);
});

import { settings, paused } from '../app/betaPolicy.js';
test('beta controls leave previously secured inventory and exits available', () => {
  const closed = {
    ...settings,
    trading: false,
    newKeepers: false,
    packSales: false,
    chat: false,
    rankedFlights: false,
  };
  assert.ok(paused('sync', false, closed));
  for (const op of ['flight', 'pack', 'swap', 'buy', 'send', 'list', 'bid'])
    assert.ok(paused(op, true, closed));
  for (const op of ['sync', 'cancel', 'resolve', 'flap', 'history', 'reveal', 'finish'])
    assert.equal(paused(op, true, closed), null);
  assert.ok(paused('sync', true, { ...closed, maintenance: true }));
});
test('a stale shop price and obsolete protocol leave the account untouched', async () => {
  const db = dbFor(world());
  const s = (await send(db, 1)).data.state;
  assert.equal((await send(db, 1, { ...pack(s, 1), price: 1 })).status, 400);
  assert.equal((await send(db, 1, { ...pack(s, 1), protocol: 0 })).status, 426);
  assert.equal((await send(db, 1)).data.state.me.coins, 450);
  assert.equal((await wallet(db, 1)).length, 1);
});
test('two screens finish one hatch and the second sees the existing pet', async () => {
  const db = dbFor(world(0));
  await send(db, 1);
  const start = await send(db, 1, request(1, 'start', { k: darkStarter }));
  const hatch = () => send(db, 1, request(1, 'reveal', { id: start.data.id }, 1), now + 9001);
  const pair = await Promise.all([hatch(), hatch()]);
  assert.equal(pair[0].data.id, pair[1].data.id);
  assert.equal(pair[1].data.recovered, true);
  const { w } = await loadGame(db, now + 9002);
  assert.equal(w.pets.filter((p) => p.o === 1).length, 1);
  assert.equal(w.people[1].rev, 2);
});
test('a later update cannot insert a serial into an existing release even for another species', async () => {
  const db = dbFor(world());
  await send(db, 1);
  const state = await loadGame(db, now);
  const w = state.w;
  w.pets.push({ ...w.pets[0], k: 0, s: 1, total: 1, id: w.next++ });
  await assert.rejects(commitGame(db, state, { op: 'edit' }), /Closed edition/);
});

function studio() {
  const db = dbFor(world(1));
  db.db.exec(readFileSync(new URL('../drizzle/0002_playtest.sql', import.meta.url), 'utf8'));
  let state,
    t = now;
  const sendTest = async (body = {}, isOwner = true) => {
    const result = await dispatch(
      db,
      { id: 'u1', login: true, owner: isOwner },
      { op: 'sync', protocol, playtest: true, ...body },
      () => t,
    );
    if (result.data.state) state = result.data.state;
    return result;
  };
  const play = async (op, args = {}) => {
    const result = await sendTest(request(state.me.i, op, args, state.me.rev));
    assert.equal(result.status, 200, result.data.error);
    return result.data.id;
  };
  return {
    db,
    sendTest,
    play,
    wait: (n) => (t += n),
    get state() {
      return state;
    },
  };
}

test('admin access comes only from the server and cannot change the public world', async () => {
  const a = studio(),
    db = a.db;
  const live = await send(db, 1);
  assert.equal(live.data.state.canTest, undefined);
  const before = JSON.stringify(live.data.state);
  assert.equal((await a.sendTest({ owner: true, admin: true, canTest: true }, false)).status, 403);
  assert.equal((await a.sendTest({ playtest: false, op: 'adminPet' })).status, 403);
  assert.equal(db.db.prepare('SELECT count(*) n FROM hv_playtest').get().n, 0);
  await a.sendTest();
  assert.equal(a.state.canTest, true);
  const id = await a.play('start', { k: 26 });
  assert.equal(a.state.pets.find((p) => p.id === id).ready, now + 1000);
  a.wait(1001);
  await a.play('reveal', { id });
  assert.equal((await a.sendTest({ op: 'splash' })).status, 403);
  assert.equal((await a.sendTest({ ...request(1, 'expand', { cap: 2 }, a.state.me.rev) })).status, 409);
  assert.equal(
    (await a.sendTest({ ...request(a.state.me.i, 'expand', { cap: 2 }, a.state.me.rev), playtest: false }))
      .status,
    409,
  );
  assert.equal((await a.sendTest({ op: 'adminPet', k: 7 }, false)).status, 403);
  const pet = await a.play('adminPet', { k: 24, level: 45 });
  await a.play('adminLevel', { id: pet, level: 99 });
  assert.equal(a.state.pets.find((p) => p.id === pet).l, 99);
  await a.play('adminRemove', { id: pet });
  assert.equal(
    a.state.pets.some((p) => p.id === pet),
    false,
  );
  assert.equal(JSON.stringify((await send(db, 1)).data.state), before);
});

test('playtest prices are charged, logged once and refilled across sessions, then reset independently', async () => {
  const a = studio();
  await a.sendTest();
  const id = await a.play('start', { k: 1 });
  a.wait(1500);
  await a.play('reveal', { id });
  const { coins, gems } = a.state.me;
  await a.play('island', { k: 2 });
  const attempt = request(a.state.me.i, 'expand', { cap: 2 }, a.state.me.rev);
  assert.equal((await a.sendTest(attempt)).status, 200);
  assert.equal((await a.sendTest(attempt)).data.recovered, true);
  assert.equal((await a.sendTest({ ...attempt, request: crypto.randomUUID() })).status, 409);
  await a.play('level', { id, from: 1, to: 2 });
  await a.play('upgradeCave', { level: 1 });
  await a.play('wear', { id, k: 7, n: 2 });
  await a.sendTest();
  assert.deepEqual(a.state.test.spent, { coins: 3000 + 145 + 600 + 2700, gems: 24 });
  assert.equal(a.state.me.coins, coins);
  assert.equal(a.state.me.gems, gems);
  assert.equal(a.state.me.island, 2);
  assert.equal((await a.sendTest({ op: 'history' })).data.rows[0].delta_coins, -2700);
  assert.equal((await a.sendTest(request(a.state.me.i, 'adminReset', {}, a.state.me.rev))).status, 409);
  await a.play('adminReset', { confirm: true });
  assert.deepEqual(a.state.test.spent, { coins: 0, gems: 0 });
  assert.equal(a.state.me.started, undefined);
  assert.equal(a.state.me.cap, 2);
  assert.equal(a.state.me.island, 0);
  assert.equal((await send(a.db, 1)).data.state.me.coins, 450);
});

test('repeated test pack purchases keep both shelves full without consuming a public serial', async () => {
  const a = studio();
  const live = await send(a.db, 1);
  await a.sendTest();
  const id = await a.play('start', { k: 0 });
  a.wait(1300);
  await a.play('reveal', { id });
  for (const k of [0, 0, 0, 1, 1, 1]) {
    await a.play('adminFast', { fast: false });
    const body = pack(a.state, a.state.me.i, k);
    const egg = await a.play('pack', { ...body, rev: a.state.me.rev });
    assert.ok(a.state.pets.find((p) => p.id === egg).ready > a.state.now + 3600000);
    assert.equal(a.state.pets.filter((p) => p.pack === k && !p.o).length, k ? 12 : 11);
    await a.play('adminFast', { fast: true });
    a.wait(1200);
    await a.play('reveal', { id: egg });
    await a.play('adminRemove', { id: egg });
  }
  assert.equal(a.state.test.spent.coins, 3375);
  assert.deepEqual((await send(a.db, 1)).data.state.pets, live.data.state.pets);
});
import { createGame, step, control as duelControl } from '../app/arcade.js';
import { makeRival } from '../app/rival.js';
import { duelGames } from '../app/multiplayer.js';
async function duelDb() {
  const w = world(3),
    db = dbFor(w);
  await send(db, 1);
  return {
    db,
    request: async (i, kind, extra = {}, dt = 0) => {
      const r = await send(
        db,
        i,
        {
          op: 'duel',
          k: 0,
          kind,
          keeper: i,
          key: String(i).repeat(32),
          pet: w.pets.find((q) => q.o === i).id,
          ...extra,
        },
        now + dt,
      );
      return r.data;
    },
  };
}
test('every new game accepts two keepers on a common course, isolates the room and releases seats after leaving', async () => {
  const { db, request } = await duelDb();
  for (const k of duelGames) {
    const { code, seed } = await request(1, 'host', { k });
    assert.ok(code);
    assert.equal((await request(2, 'quick', { k })).rival, null);
    const q = await request(2, 'quick', { k });
    await request(2, 'leave', { k, code: q.code });
    const second = await request(2, 'join', { k, code }, 50);
    assert.equal(second.seed, seed);
    assert.ok(second.rival.pet);
    assert.ok(!JSON.stringify(second).includes('1'.repeat(32)));
    assert.ok((await request(3, 'poll', { k, code })).error);
    assert.equal((await request(1, 'poll', { k, code })).start, second.start);
    await request(1, 'leave', { k, code }, 70);
    assert.equal((await request(2, 'poll', { k, code }, 75)).forfeit, 'rival');
  }
  assert.equal(db.db.prepare('SELECT COUNT(*) AS n FROM hv_duels WHERE forfeited IS NULL').get().n, 0);
});
test('quick matches pair keepers only in the selected adventure, expire after 8s and replay the full input stream', async () => {
  const { db, request } = await duelDb();
  const first = await request(1, 'quick');
  assert.ok((await request(1, 'poll', { code: first.code }, 8001)).expired);
  const { code, seed } = await request(1, 'quick', {}, 9000);
  const guest = await request(2, 'quick', {}, 9500);
  assert.equal(guest.code, code);
  const before = await loadGame(db, now);
  assert.equal((await request(1, 'play', { code, n: 0, log: [], from: 0 }, 10100)).frames, 0);
  const packet = {
    code,
    n: 40,
    log: [
      [0, 2, 8, 0],
      [1, 2, 0, 0],
    ],
    from: 0,
  };
  assert.ok((await request(1, 'play', { ...packet, log: [[0, 2, 20, 0]] }, 14000)).error);
  assert.ok((await request(1, 'play', { ...packet, done: true }, 14000)).error);
  assert.equal((await request(1, 'play', packet, 14000)).ack, 2);
  assert.equal((await request(1, 'play', packet, 14001)).ack, 2);
  assert.deepEqual((await request(2, 'play', packet, 14001)).rival.log, packet.log);
  assert.deepEqual((await request(2, 'play', { ...packet, seen: 2 }, 14002)).rival.log, []);
  const s = createGame({ k: 0, seed, multiplayer: true, onlineDuel: true });
  for (const event of packet.log) duelControl(s, event);
  while (!s.ended) step(s);
  const final = { code, n: s.n, done: true, log: [], from: 2, score: 999999 };
  const dt = 12700 + s.n * 20;
  assert.equal((await request(1, 'play', final, dt)).score, s.raw);
  assert.equal((await request(2, 'play', final, dt)).rival.score, s.raw);
  assert.equal((await request(1, 'play', final, dt + 1)).rival.score, s.raw);
  assert.equal((await loadGame(db, now)).revision, before.revision);
  assert.notEqual((await request(1, 'host', {}, dt + 5)).code, code);
});
test('losing the connection cannot lock the remaining keeper in a match', async () => {
  const { request } = await duelDb();
  const { code } = await request(1, 'quick');
  await request(2, 'quick');
  const packet = { code, from: 0, log: [], n: 10 };
  await request(1, 'play', packet, 8000);
  assert.equal((await request(1, 'play', { ...packet, n: 70 }, 21500)).forfeit, 'rival');
  assert.equal((await request(2, 'poll', { code }, 21500)).forfeit, 'self');
});
test('both keepers can complete all 15 duels through the live packet and replay path', async () => {
  const { request } = await duelDb();
  let time = 0;
  for (const k of duelGames) {
    const { code, seed } = await request(1, 'quick', { k }, time);
    const { start } = await request(2, 'quick', { k }, time + 150);
    const run = { k, seed, multiplayer: true, onlineDuel: true };
    const clients = [1, 2].map((i) => ({
      i,
      me: createGame(run),
      other: createGame(run),
      log: [],
      seen: 0,
      ack: 0,
      brain: makeRival(seed, i - 1),
    }));
    for (const x of clients) {
      const packet = await request(x.i, 'play', { k, code, n: 0, from: 0, log: [] }, time + 750);
      assert.equal(packet.frames, 0);
    }
    let frame = 0;
    while (!clients.every((x) => x.verified) && frame < 9120) {
      frame += 80;
      for (const x of clients) {
        if (x.verified) continue;
        const s = x.me;
        while (!s.ended && s.n < frame) {
          x.brain(s, (a, px = 0, py = 0) => {
            const event = [
              s.n,
              a,
              Math.round(Math.max(0, Math.min(960, px))),
              Math.round(Math.max(0, Math.min(540, py))),
            ];
            duelControl(s, event);
            x.log.push(event);
          });
          step(s);
        }
        time = start - now + frame * 20;
        const packet = await request(
          x.i,
          'play',
          { k, code, from: x.ack, seen: x.seen, n: s.n, log: x.log.slice(x.ack), done: s.ended },
          time,
        );
        assert.equal(packet.error, undefined, 'Game ' + k + ' frame ' + frame + ' ' + packet.error);
        assert.equal(packet.forfeit, null);
        if (frame !== 80) x.ack = packet.ack; // one lost acknowledgement on purpose
        const p = packet.rival;
        let cursor = 0;
        while (x.other.n < p.frames) {
          assert.equal(x.other.ended, false);
          while (p.log[cursor]?.[0] === x.other.n) duelControl(x.other, p.log[cursor++]);
          step(x.other);
        }
        assert.equal(cursor, p.log.length);
        x.seen += p.log.length;
        if (packet.score !== null) assert.equal(packet.score, s.raw);
        if (p.score !== null) {
          assert.equal(x.other.raw, p.score);
          if (s.raw > p.score) s.ended = true;
          if (packet.score !== null) x.verified = true;
        }
      }
    }
    assert.ok(
      clients.every((x) => x.verified),
      'Both clients should verify ' + k,
    );
    assert.equal(clients[0].other.raw, clients[1].me.raw);
    time += 500;
  }
});

import { pendingReplay, makePending } from '../app/runSave.js';
import {
  circuitGames,
  circuitPoints,
  circuitTotal,
  circuitBoard,
  circuitSeed,
  postCircuit,
} from '../app/circuit.js';
import { activeAdventures } from '../app/adventures.js';
import { guestCourse, guestLink, record, saveGuest, featuredGame } from '../app/guest.js';

test('twelve keepers race for the final numbered egg, exactly one wallet changes', async () => {
  const w = world(12);
  const last = w.pets.find((p) => p.pack === 0);
  w.pets = w.pets.filter((p) => p.pack !== 0 || p === last);
  last.total = 1;
  w.release.counts[0] = 1;
  const db = dbFor(w);
  const s = (await send(db, 1)).data.state;
  const buys = Array.from({ length: 12 }, (_, i) => pack(s, i + 1));
  const all = await Promise.all(buys.map((b) => send(db, b.keeper, b)));
  const winners = all.filter((x) => x.status === 200);
  assert.equal(winners.length, 1);
  assert.equal(winners[0].data.id, last.id);
  const state = await loadGame(db, now);
  validate(state.w);
  const owner = state.w.pets.find((p) => p.id === last.id).o;
  for (const u of Object.values(state.w.people)) {
    assert.equal(u.coins, u.i === owner ? 0 : 450);
    assert.equal(u.orders.used[0], Number(owner === u.i));
  }
  const res = await send(db, owner, buys[owner - 1]);
  assert.equal(res.data.recovered, true);
  const rolled = (await send(db, owner, {}, now + cycle)).data.state;
  assert.equal(rolled.pets.find((p) => p.id === last.id).o, owner);
  assert.equal(rolled.pets.find((p) => p.id === last.id).s, 1);
  assert.ok(rolled.pets.find((p) => p.id === last.id).ready);
  assert.deepEqual(rolled.me.orders.used, [0, 0]);
});
test('a free reservation, changed totals and a replenished outfit cannot be committed', async () => {
  const db = dbFor(world());
  await send(db, 1);
  const a = await loadGame(db, now);
  const p = a.w.pets.find((p) => p.pack === 0);
  p.o = 1;
  p.ready = now + 9000;
  await assert.rejects(commitGame(db, a, { actor: 1, op: 'pack', result: p.id }), /charge/);
  await assert.rejects(commitGame(db, a, { actor: 1, op: 'rename' }), /Unpaid/);
  const b = await loadGame(db, now);
  b.w.release.counts[1]++;
  assert.throws(() => validate(b.w), /Incomplete edition/);
  const c = await loadGame(db, now);
  Object.values(c.w.release.stock)[0].left++;
  assert.throws(() => validate(c.w), /Wardrobe/);
  assert.equal((await loadGame(db, now)).revision, 1);
});
test('daily lineup spans all games, including daily sled and identical Guest courses', () => {
  const ids = new Set();
  for (let i = 0; i < activeAdventures.length; i++) {
    const games = circuitGames(i);
    assert.equal(new Set(games).size, 3);
    assert.equal(games[0], featuredGame(i));
    for (const k of games) {
      ids.add(k);
      assert.equal(circuitPoints(k, 0), 0);
      assert.equal(circuitPoints(k, 1e6), 1000);
      if (k === 16) continue;
      const seed = circuitSeed(k, i);
      const link = guestLink('https://example.org/games/?admin=1&key=private#detail', k, seed);
      assert.equal(link.includes('private'), false);
      assert.deepEqual(guestCourse(new URL(link).search), { k, seed });
    }
  }
  assert.equal(ids.size, 16);
  assert.equal(guestCourse('?course=8&seed=1'), undefined);
  assert.equal(guestCourse('?course=10&seed=-1'), undefined);
  const local = saveGuest(saveGuest({}, 2, { raw: 300, skill: 1 }), 2, { raw: 25, skill: 2 });
  assert.deepEqual(record(local, 2), { best: 300, stars: 3 });
});
test('one verified attempt for each Daily Circuit leg, receipts survive disconnects and rollover', async () => {
  const db = dbFor(world());
  let state = (await send(db, 1)).data.state;
  const pet = state.pets.find((q) => q.o === 1);
  let at = now;
  for (const k of circuitGames(state.round)) {
    const b = await send(
      db,
      1,
      request(1, 'begin', { id: pet.id, k, d: state.round, circuit: true, seed: 1 }, state.me.rev || 0),
      at,
    );
    const r = b.data.state.me.run;
    assert.equal(r.seed, circuitSeed(k, state.round));
    assert.ok(r.practice);
    const sim = createGame(r);
    while (!sim.ended && sim.n < 5000) step(sim);
    assert.ok(sim.ended);
    const entry = makePending(1, r, { inputs: [], frames: sim.n });
    assert.ok(pendingReplay(entry, b.data.state.me));
    assert.ok(!pendingReplay({ ...entry, start: at - 1 }, b.data.state.me));
    const body = {
      ...request(
        1,
        'finish',
        { ...entry.data, start: entry.start, raw: 1e8, coins: 9e8 },
        b.data.state.me.rev,
      ),
      request: entry.request,
    };
    at += sim.n * 20 + 500;
    assert.equal((await send(db, 1, { ...body, start: entry.start + 1 }, at)).status, 400);
    const pair = await Promise.all([send(db, 1, body, at), send(db, 1, body, at)]);
    assert.equal(pair.filter((x) => x.data.recovered).length, 1);
    state = pair[0].data.state;
    assert.equal(state.me.circuit.scores[k], sim.raw);
    assert.equal(state.me.coins, 450);
    assert.equal(state.me.lastRuns.length, 0);
    assert.equal(state.me.latestRun.start, r.start);
    assert.ok(!pendingReplay(entry, state.me));
  }
  assert.equal(state.circuitRanks[0].completed, 3);
  assert.equal(state.circuitRanks[0].score, circuitTotal(state.round, state.me.circuit.scores));
  const next = (await send(db, 1, {}, at + day)).data.state;
  assert.equal(next.me.lastCircuit.place, 1);
  assert.equal(next.me.circuitsCompleted, 1);
  assert.deepEqual(next.circuitRanks, []);
});
test('circuit scores keep a best, equal results share places and out-of-rotation starts fail', async () => {
  const w = world(3);
  advance(w, now);
  const [k] = circuitGames(w.round);
  for (const u of Object.values(w.people)) postCircuit(u, w.round, k, u.i === 3 ? 0 : 501);
  postCircuit(w.people[1], w.round, k, 17);
  assert.deepEqual(
    circuitBoard(w).map((q) => q.place),
    [1, 1, 3],
  );
  assert.equal(w.people[1].circuit.scores[k], 501);
  const outsider = activeAdventures.find((a) => !circuitGames(w.round).includes(a.k)).k;
  const u = w.people[1],
    id = w.pets.find((p) => p.o === 1).id;
  assert.throws(
    () => action(w, u, { op: 'begin', k: outsider, id, d: w.round, circuit: true }, now),
    /circuit/,
  );
  assert.throws(() => action(w, u, { op: 'begin', k, id, d: w.round, circuit: true, ranked: true }, now));
});

test('muting persists per keeper across chat and unmuting restores conversation visibility', async () => {
  const w = world(2);
  w.people[1].friends = [2];
  w.people[2].friends = [1];
  const db = dbFor(w);
  await send(db, 1);
  const post = (i, op, body, rev, ms) => send(db, i, request(i, op, body, rev), now + ms);
  const text = 'hello';
  await post(2, 'send', { k: 0, text }, 0, 10);
  assert.equal((await post(2, 'send', { k: 0, text }, 1, 1711)).status, 400);
  await post(2, 'send', { k: 2, to: 1, text }, 1, 1820);
  const quiet = (await post(1, 'mute', { k: 2, hidden: true }, 0, 2000)).data.state;
  assert.equal(quiet.messages.length, 0);
  assert.deepEqual(quiet.threads[2], []);
  assert.equal((await post(2, 'send', { k: 2, to: 1, text: 'more' }, 2, 5500)).status, 400);
  const restored = (await post(1, 'mute', { k: 2, hidden: false }, 1, 6000)).data.state;
  assert.equal(restored.messages.length, 1);
  assert.equal(restored.threads[2][0][1], text);
});
