import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { initialise } from '../server/postgres.mjs';
import { authentication, codeHash, newCode } from '../server/auth.mjs';
import { dispatch } from '../app/service.js';
import { protocol, shelfKey } from '../app/protocol.js';
import { randomUUID } from 'node:crypto';
import { duelGames } from '../app/multiplayer.js';

test('Postgres persists two logins, founder serials, purchases, recovery, matching and owner isolation', async (t) => {
  const pool = new PGlite();
  t.after(() => pool.close());
  pool.connect = async () => ({ query: (...args) => pool.query(...args), release() {} });
  const db = await initialise(pool);
  const auth = authentication(db, { https: true });
  const time = Date.now();
  let tick = 0;
  const make = async (name, k) => {
    const offset = ++tick * 24000;
    const pair = { name, password: randomUUID(), email: name === 'ember' ? 'Ember+one@example.com' : '' };
    const result = await auth.processForm('register', pair, { headers: {} }, name);
    const req = { headers: { cookie: result.cookie.split(';')[0] } };
    const user = await auth.current(req);
    const send = (body = {}, delta = 0) =>
      dispatch(db, user, { op: 'sync', protocol, ...body }, () => time + offset + delta);
    const first = await send();
    assert.equal(first.status, 200);
    const keeper = first.data.state.me.i;
    const act = (op, rev, extra = {}) => ({ op, keeper, request: randomUUID(), rev, ...extra });
    const started = await send(act('start', 0, { k }));
    assert.equal(started.status, 200);
    const pet = started.data.id;
    const s = (await send(act('reveal', 1, { id: pet }), 11000)).data.state;
    assert.ok(s.me.started);
    assert.equal('recovery' in result.data, false);
    return { req, send, act, pet, keeper, user, s, pair };
  };
  const a = await make('ember', 26);
  const b = await make('ripple', 26);
  assert.equal(b.s.founders, 2);
  assert.equal(b.s.pets.find((p) => p.id === b.pet).s, 2);
  const order = a.act('pack', 2, {
    price: 450,
    k: 0,
    n: b.s.release.n,
    offer: shelfKey(b.s.pets.filter((p) => p.n === b.s.release.n && p.pack === 0 && !p.o)),
  });
  const one = await a.send(order);
  assert.equal(one.status, 200);
  const two = await a.send(order);
  assert.equal(two.data.id, one.data.id);
  assert.equal(two.data.state.me.coins, 0);
  // Recreate the previous schema in this disposable in-memory test world.
  // Legacy keepers had private logins, with active sessions and numbered pets.
  await pool.query('DROP TABLE account_signup_name');
  const again = await initialise(pool);
  const signed = await authentication(again, { https: true }).current(a.req);
  assert.equal(signed.id, a.user.id);
  const restored = await dispatch(again, signed, { op: 'sync', protocol });
  assert.equal(restored.data.state.me.i, a.keeper);
  assert.equal(restored.data.state.me.name, a.s.me.name);
  assert.equal(restored.data.state.me.name, 'Keeper 1');
  assert.equal(signed.signupName, null);
  assert.equal(restored.data.state.me.coins, 0);
  assert.equal(restored.data.state.pets.find((p) => p.id === one.data.id).s, 1);
  assert.equal((await a.send({ op: 'history', keeper: a.keeper })).data.rows.length, 2);
  const quick = async (p) =>
    p.send(
      {
        op: 'duel',
        k: duelGames[0],
        kind: 'quick',
        keeper: p.keeper,
        pet: p.pet,
        key: randomUUID().replaceAll('-', ''),
      },
      12000 + (2 - p.keeper) * 24000,
    );
  const host = await quick(a);
  const joined = await quick(b);
  assert.equal(host.status, 200, host.data.error);
  assert.equal(joined.status, 200, joined.data.error);
  assert.ok(host.data.code && host.data.code === joined.data.code);
  const admin = await dispatch(again, { ...signed, owner: true }, { op: 'sync', protocol, playtest: true });
  assert.ok(admin.data.state.test);
  assert.equal((await a.send({ playtest: true })).status, 403);
  const byMail = await auth.processForm(
    'login',
    { name: 'EMBER+ONE@EXAMPLE.COM', password: a.pair.password },
    { headers: {} },
    'phone',
  );
  const phone = { headers: { cookie: byMail.cookie.split(';')[0] } };
  const owner = await auth.current(phone);
  assert.equal(owner.id, a.user.id);
  assert.equal((await dispatch(again, owner, { op: 'sync', protocol })).data.state.me.coins, 0);
  await assert.rejects(
    auth.processForm('email', { email: a.pair.email, password: b.pair.password }, b.req, 'phone'),
    (e) => e.status === 409,
  );
  const linked = await auth.processForm(
    'email',
    { email: 'ripple@example.com', password: b.pair.password },
    b.req,
    'phone',
  );
  assert.equal(linked.data.hasEmail, true);
  const recovery = newCode();
  await pool.query('UPDATE account SET recovery=$1 WHERE uid=$2', [codeHash(recovery), a.user.id]);
  const next = await auth.processForm(
    'reset',
    { name: a.pair.name, password: randomUUID(), code: recovery },
    { headers: {} },
    'ember',
  );
  assert.equal('recovery' in next.data, false);
  assert.equal(await auth.current(phone), null);
  assert.equal(await auth.current(a.req), null);
});
