// Exercise the same PostgreSQL statements and command dispatcher as the hosted game.
// This in-memory world never connects to a deployed island or uses production serials.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { initialise } from '../server/postgres.mjs';
import { census } from '../server/census.mjs';
import { authentication } from '../server/auth.mjs';
import { dispatch } from '../app/service.js';
import { protocol, shelfKey, darkStarter } from '../app/protocol.js';
import { duelGames } from '../app/multiplayer.js';
import { createGame, step } from '../app/arcade.js';
import { supply } from '../app/exchange.js';
import { cpuThrow, seat } from '../app/splash.js';

test('Four keepers share a PostgreSQL world across trades, market, chats and online games', async (t) => {
  const pool = new PGlite();
  t.after(() => pool.close());
  pool.connect = async () => ({ query: (...args) => pool.query(...args), release() {} });
  let db = await initialise(pool);
  const auth = authentication(db, { https: true });
  let clock = Date.now();
  const later = (ms) => {
    clock += ms;
  };
  const user = async (name) => {
    const registered = await auth.processForm(
      'register',
      { name, password: randomUUID(), publicName: true },
      { headers: {} },
      name,
    );
    const req = { headers: { cookie: registered.cookie.split(';')[0] } };
    const identity = await auth.current(req);
    const who = { identity, req, key: randomUUID().replaceAll('-', '') };
    who.send = async (op, fields = {}, expected = 200) => {
      const result = await dispatch(
        db,
        identity,
        { protocol, op, keeper: who.i, rev: who.rev ?? 0, request: randomUUID(), ...fields },
        () => clock,
      );
      assert.equal(result.status, expected, op + ' ' + result.data.error);
      if (result.data.state) {
        who.state = result.data.state;
        who.rev = who.state.me.rev || 0;
        who.i = who.state.me.i;
      }
      return result.data;
    };
    who.sync = async () => (await who.send('sync')).state;
    await who.sync();
    return who;
  };
  assert.equal((await census(db)).keepers, 0);
  const a = await user('login_a'),
    b = await user('login_b'),
    c = await user('login_c'),
    d = await user('login_d');
  const crew = [a, b, c, d];
  const get = (s, id) => s.pets.find((p) => p.id === id);
  const serial = (p) => [p.n, p.k, p.s, p.total, p.id];
  assert.deepEqual(
    crew.map((p) => p.i),
    [1, 2, 3, 4],
  );
  for (const x of [b, a, d, c])
    x.pet = (await x.send('start', { k: x === b || x === c ? darkStarter : 0 })).id;
  const waiting = await a.sync();
  assert.equal(waiting.people[2].starting, true);
  assert.equal(waiting.people[2].name, 'login_b');
  assert.equal(waiting.people[3].founder, 4);
  const stats = await census(db);
  assert.equal(stats.keepers, 4);
  assert.equal(stats.founders, 4);
  assert.equal(stats.eclipseChosen, 2);
  assert.equal(stats.eclipseMaxPossible, 998);
  assert.equal(stats.eclipseHatched, 0);
  assert.equal(stats.incubating, 4);
  assert.equal(stats.founderPlacesLeft, 996);
  assert.ok(!JSON.stringify(stats).includes('login_a'));
  later(12000);
  for (const x of crew) await x.send('reveal', { id: x.pet });
  await t.test('Keeper identity and founder order are independent, including after renaming', async () => {
    assert.equal(b.state.me.founder, 1);
    assert.equal(get(c.state, c.pet).s, 2);
    assert.equal(c.state.founders, 4);
    await a.send('alias', { name: 'Coconut' });
    assert.equal((await b.sync()).people[1].name, 'Coconut');
    assert.equal(b.state.people[1].i, 1);
    assert.equal(b.state.people[1].starting, false);
    assert.equal(b.state.people[1].founder, 2);
    assert.equal(b.state.people[1].coins, undefined);
    assert.equal(b.state.people[1].requests, undefined);
    assert.equal(b.state.people[1].seen, undefined);
    assert.equal(b.state.people[1].base, undefined);
    assert.ok(!JSON.stringify(b.state).includes(a.identity.id));
  });
  await t.test('Friend requests, visits, private messages, global and clan chat', async () => {
    await a.send('friend', { k: b.i });
    assert.deepEqual((await b.sync()).me.requests, [a.i]);
    await b.send('answer', { k: a.i, yes: true });
    assert.ok((await a.sync()).people[b.i].base);
    assert.equal((await c.sync()).people[b.i].base, undefined);
    await a.send('send', { k: 2, to: b.i, text: 'private hello' });
    assert.equal((await b.sync()).threads[a.i][0][1], 'private hello');
    assert.ok(!JSON.stringify(await c.sync()).includes('private hello'));
    await b.send('send', { k: 0, text: 'global hello' });
    assert.equal((await c.sync()).messages.at(-1)[1], 'global hello');
    await a.send('found', { name: 'Palm Club' });
    const clan = a.state.me.clan;
    await b.send('join', { k: clan });
    later(2000);
    await b.send('send', { k: 1, clan, text: 'clan hello' });
    assert.equal((await a.sync()).clanMessages.at(-1)[1], 'clan hello');
    assert.ok(!JSON.stringify(await d.sync()).includes('clan hello'));
  });
  await t.test('Two egg purchases, stale offer, one swap, rival bids and a single settled sale', async () => {
    const stock = (s) => s.pets.filter((p) => p.n === s.release.n && p.pack === 0 && !p.o);
    const offer = (state) => ({ price: 450, k: 0, n: state.release.n, offer: shelfKey(stock(state)) });
    const old = offer(await a.sync());
    const id = (await a.send('pack', old)).id;
    const original = serial(get(a.state, id));
    await b.send('pack', old, 400);
    assert.equal((await b.sync()).me.coins, 450);
    const second = (await b.send('pack', offer(b.state))).id;
    assert.equal(supply(b.state.pets).incubating, 2);
    later(15 * 3600000);
    await a.send('reveal', { id });
    await b.send('reveal', { id: second });
    await a.send('swap', { id, take: second, k: b.i });
    const trade = (await b.sync()).trades[0];
    await b.send('resolve', { id: trade.id, yes: true });
    assert.equal(get(b.state, id).o, b.i);
    assert.deepEqual(serial(get(b.state, id)), original);
    await b.send('list', { id, price: 350, floor: 50, hours: 1 });
    const until = get(await c.sync(), id).until;
    assert.equal(supply(c.state.pets).listed, 1);
    const listed = await census(db);
    assert.equal(listed.listed, 1);
    assert.equal(listed.circulating, 6);
    assert.equal(listed.packs[0].remaining, stats.packs[0].remaining - 2);
    await c.send('bid', { id, price: 80, until });
    assert.equal(c.state.me.coins, 370);
    await d.send('bid', { id, price: 120, until });
    assert.equal((await c.sync()).me.coins, 450);
    const buy = { id, request: randomUUID(), price: 350, until, due: 230 };
    await d.send('buy', buy);
    assert.ok((await d.send('buy', buy)).recovered);
    await c.send('buy', { id, price: 350, until, due: 350 }, 400);
    db = await initialise(pool);
    assert.equal((await b.sync()).me.coins, 350);
    assert.equal((await d.sync()).me.coins, 100);
    assert.equal(get(d.state, id).o, d.i);
    assert.deepEqual(serial(get(d.state, id)), original);
    assert.equal(Object.values(d.state.sales).flat().length, 1);
    assert.equal((await b.send('history')).rows.filter((row) => row.delta_coins === 350).length, 1);
    await a.send('list', { id: second, price: 250, floor: 75, hours: 1 });
    await c.send('bid', { id: second, until: get(a.state, second).until, price: 100 });
    later(3600001);
    assert.equal(get(await c.sync(), second).o, c.i);
    assert.equal((await a.sync()).me.coins, 100);
    assert.equal((await c.sync()).me.coins, 350);
    assert.equal(supply(c.state.pets).listed, 0);
    assert.equal(Object.values(c.state.sales).flat().length, 2);
    assert.deepEqual(
      get(c.state, id).log.map((entry) => entry.slice(2)),
      [[a.i], [a.i], [a.i, b.i], [b.i, d.i]],
    );
    const sale = Object.values(c.state.sales)
      .flat()
      .find((row) => row.id === id);
    assert.deepEqual([sale.seller, sale.buyer], [b.i, d.i]);
    const report = await census(db);
    assert.equal(report.completedSales, 2);
    assert.equal(report.eclipseHatched, 2);
    assert.equal(report.listed, 0);
    assert.equal(report.circulating, 6);
    assert.equal(report.incubating, 0);
  });
  await t.test('Private rooms remain private while public seats can be cancelled and requeued', async () => {
    const enter = (p, kind, code) => p.send('duel', { k: 10, kind, code, pet: p.pet, key: p.key });
    const host = await enter(a, 'host');
    const queue = await enter(b, 'quick');
    assert.notEqual(queue.code, host.code);
    assert.equal(queue.expires - queue.now, 8000);
    await enter(b, 'leave', queue.code);
    const rival = await enter(c, 'quick');
    assert.equal(rival.rival, null);
    const paired = await enter(b, 'quick');
    assert.equal(paired.code, rival.code);
    assert.equal(paired.rival.name, c.state.me.name);
    assert.equal((await enter(a, 'poll', host.code)).rival, null);
    await enter(a, 'leave', host.code);
    await enter(b, 'leave', paired.code);
    const last = await enter(d, 'quick');
    later(8000);
    assert.equal((await enter(d, 'poll', last.code)).expired, true);
  });
  await t.test(
    'Finish all 15 head-to-head games, release seats and verify both scores on PostgreSQL',
    async () => {
      for (const k of duelGames) {
        const send = (p, kind, body = {}) => p.send('duel', { k, kind, pet: p.pet, key: p.key, ...body });
        const { code, seed } = await send(a, 'host');
        const join = await send(b, 'join', { code });
        assert.equal(join.seed, seed);
        assert.equal((await send(a, 'poll', { code })).rival.name, b.state.me.name);
        const s = createGame({ k, seed, multiplayer: true, onlineDuel: true });
        later(3200);
        while (!s.ended) {
          step(s);
          if (s.n % 400 !== 0 && !s.ended) continue;
          later((s.n % 400 || 400) * 20);
          const update = { code, from: 0, log: [], n: s.n, done: s.ended };
          const one = await send(a, 'play', update);
          const two = await send(b, 'play', update);
          assert.equal(two.rival.frames, s.n);
          if (s.ended) {
            assert.equal(one.score, s.raw);
            assert.equal(two.rival.score, s.raw);
            assert.equal((await send(a, 'poll', { code })).rival.score, s.raw);
          }
        }
      }
    },
  );
  await t.test(
    'Two-seat matchmaking and four-seat Egg Splash agree on the turn and the outcome',
    async () => {
      const key = () => randomUUID().replaceAll('-', '');
      const play = async (p, kind, fields = {}) =>
        (await p.send('splash', { key: p.key, kind, pet: p.pet, bay: 0, ...fields })).room;
      const quick = await play(a, 'quick');
      const guest = await play(b, 'quick');
      assert.equal(guest.code, quick.code);
      await play(a, 'leave', { code: guest.code });
      for (const x of crew) x.key = key();
      const { code } = await play(a, 'create', { size: 4 });
      await play(b, 'join', { code });
      await play(c, 'join', { code });
      let room = await play(d, 'join', { code });
      for (let j = 0; room.b.wins === null && j < 60; j++) {
        clock = room.ready + 100;
        room = await play(crew[seat(room.b)], 'throw', {
          code,
          turn: room.b.turn,
          game: room.game,
          move: cpuThrow(room.b, 1),
        });
      }
      assert.notEqual(room.b.wins, null);
      for (const x of crew) assert.equal((await play(x, 'poll', { code })).b.wins, room.b.wins);
    },
  );
});
