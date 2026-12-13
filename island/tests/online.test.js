import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { open, adapter } from '../server/db.mjs';
import { makeServer } from '../server/main.mjs';
import { protocol, shelfKey } from '../app/protocol.js';
import { dispatch } from '../app/service.js';
import { randomUUID } from 'node:crypto';
import { codeHash, newCode } from '../server/auth.mjs';

function directory(t) {
  const root = mkdtempSync(join(tmpdir(), 'hatchvale-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
async function start(t, file, world = 'preview', ownerUID) {
  const db = open(file, world);
  const server = makeServer(db, { world, ownerUID });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  async function stop() {
    if (server.listening) {
      await new Promise((done) => server.close(done));
      db.close();
    }
  }
  t.after(stop);
  async function post(path, body, cookie = '', extra = {}) {
    const result = await fetch(origin + '/api/' + path, {
      method: 'POST',
      headers: { origin, cookie, 'content-type': 'application/json', 'x-hatchvale': 'play', ...extra },
      body: JSON.stringify(body),
    });
    const next = result.headers.get('set-cookie');
    return { cookie: next?.split(';')[0], set: next, status: result.status, ...(await result.json()) };
  }
  return {
    db,
    stop,
    origin,
    post,
    game: (cookie, b = {}) => post('game', { protocol, op: 'sync', ...b }, cookie),
  };
}
const creds = (name = 'skipper') => ({ name, password: randomUUID() });
test('Hatchvale login, concurrent starter selection, server restart, second device and sign out', async (t) => {
  const dir = directory(t),
    file = join(dir, 'world.sqlite');
  const a = await start(t, file);
  const pair = creds();
  const res = await a.post('account/register', pair);
  assert.equal(res.status, 200);
  assert.match(res.set, /HttpOnly/);
  assert.equal('recovery' in res, false);
  const { state } = await a.game(res.cookie);
  assert.equal(state.me.coins, 450);
  const order = { keeper: state.me.i, op: 'start', k: 26, request: randomUUID(), rev: 0 };
  const [first, retry] = await Promise.all([a.game(res.cookie, order), a.game(res.cookie, order)]);
  assert.equal(first.status, 200);
  assert.equal(first.id, retry.id);
  assert.equal(first.state.founders, 1);
  assert.equal(first.state.pets.filter((p) => p.n === -1).length, 1);
  await a.stop();
  const b = await start(t, file);
  const again = await b.post('account/login', pair);
  assert.equal(again.status, 200);
  const second = (await b.game(again.cookie)).state;
  assert.equal(second.me.starterEgg, first.id);
  assert.equal(second.me.i, state.me.i);
  assert.equal(second.me.coins, 450);
  assert.equal((await b.game(res.cookie)).state.me.i, state.me.i);
  assert.equal((await b.post('account/logout', {}, again.cookie)).ok, true);
  assert.equal((await b.game(again.cookie)).status, 401);
  assert.equal((await b.game(res.cookie)).status, 200);
});
test('A previously issued code is honoured once, revokes earlier sessions and is never reissued', async (t) => {
  const a = await start(t, ':memory:');
  const pair = creds(),
    res = await a.post('account/register', pair);
  const user = (await a.game(res.cookie)).state.me.i;
  assert.equal((await a.post('account/login', creds())).status, 401);
  const code = newCode();
  a.db.prepare('UPDATE account SET recovery=? WHERE handle=?').run(codeHash(code), pair.name);
  const next = { ...creds(), code };
  const reset = await a.post('account/reset', next);
  assert.equal(reset.status, 200);
  assert.equal('recovery' in reset, false);
  assert.equal((await a.game(res.cookie)).status, 401);
  assert.equal((await a.game(reset.cookie)).state.me.i, user);
  assert.equal((await a.post('account/reset', next)).status, 400);
  assert.equal((await a.post('account/login', pair)).status, 401);
  assert.equal((await a.post('account/login', next)).status, 200);
});
test('Only the signed-in player can play. Game assets load and server modules stay private', async (t) => {
  const a = await start(t, ':memory:');
  assert.equal((await a.post('game', { protocol, op: 'sync', owner: true, keeper: 1 })).status, 401);
  assert.equal(
    (await a.post('account/register', creds(), '', { origin: 'https://example.org' })).status,
    403,
  );
  const res = await a.post('account/register', creds());
  assert.equal((await a.game(res.cookie, { playtest: true, owner: true })).status, 403);
  const main = await fetch(a.origin + '/');
  assert.ok(main.ok);
  const files = [
    '/boot.js',
    '/app/client.js',
    '/styles.css',
    '/cove.png',
    '/app/duelLink.js',
    '/app/service.js',
    '/server/main.mjs',
    '/app/store.js',
    '/data/preview.sqlite',
  ];
  for (const file of files)
    assert.equal(
      (await fetch(a.origin + file, { method: 'HEAD' })).status,
      files.indexOf(file) < 5 ? 200 : 404,
    );
});
test('Simultaneous pack orders keep the same serial and debit one time through the SQLite adapter', async (t) => {
  const a = await start(t, ':memory:');
  const { cookie } = await a.post('account/register', creds());
  const uid = a.db.prepare('SELECT uid FROM account').get().uid;
  const send = (body = {}, t = 0) =>
    dispatch(
      adapter(a.db),
      { id: uid, login: true },
      { protocol, op: 'sync', ...body },
      () => Date.now() + t,
    );
  const me = (await send()).data.state.me;
  const starter = await send({ op: 'start', k: 0, request: randomUUID(), keeper: me.i, rev: 0 });
  const s = (
    await send({ op: 'reveal', id: starter.data.id, keeper: me.i, rev: 1, request: randomUUID() }, 10000)
  ).data.state;
  const offer = shelfKey(s.pets.filter((p) => p.n === s.release.n && p.pack === 0 && !p.o));
  const order = {
    op: 'pack',
    price: 450,
    k: 0,
    n: s.release.n,
    offer,
    keeper: me.i,
    rev: s.me.rev,
    request: randomUUID(),
  };
  const [one, two] = await Promise.all([a.game(cookie, order), a.game(cookie, order)]);
  assert.equal(one.status, 200);
  assert.ok(one.id && one.id === two.id);
  assert.equal(two.state.me.coins, 0);
  assert.equal(two.state.me.orders.used[0], 1);
  assert.equal(a.db.prepare("SELECT count(*) AS n FROM hv_wallet WHERE reason='pack'").get().n, 1);
  assert.equal(two.state.pets.find((p) => p.id === one.id).s, 1);
});
test('Existing game state cannot be silently replaced by a new install', (t) => {
  const path = join(directory(t), 'data.sqlite');
  assert.throws(() => open(path, 'migrated'), /Missing imported/);
  const db = open(path);
  db.close();
  assert.throws(() => open(path, 'fresh'), /World mismatch/);
});

import { migrate } from '../scripts/migrate.mjs';
import { save } from '../scripts/backup.mjs';
test('Private snapshot, existing keeper transfer, single use, same limited pet and ledger', async (t) => {
  const dir = directory(t),
    source = join(dir, 'origin.sqlite'),
    snapshot = join(dir, 'backup.sqlite');
  const target = join(dir, 'island.sqlite'),
    codes = join(dir, 'transfer-codes.json');
  const fixture = open(source);
  const uid = 'prior-keeper';
  const send = (b = {}) =>
    dispatch(adapter(fixture), { id: uid, login: true }, { protocol, op: 'sync', ...b });
  const state = (await send()).data.state;
  const original = await send({ op: 'start', keeper: state.me.i, rev: 0, k: 26, request: randomUUID() });
  const firstPet = original.data.state.pets.find((p) => p.o === state.me.i);
  assert.ok(firstPet && firstPet.k === 26 && firstPet.s === 1);
  await save(source, snapshot);
  await assert.rejects(save(source, snapshot));
  fixture.close();
  const report = migrate(snapshot, target, codes);
  assert.equal(report.keepers, 1);
  assert.equal(report.founders, 1);
  assert.throws(() => migrate(snapshot, target, codes));
  const a = await start(t, target, 'migrated');
  const [{ code, keeper }] = JSON.parse(readFileSync(codes, 'utf8'));
  const user = creds();
  const registered = await a.post('account/register', { ...user, code });
  assert.equal(registered.status, 200);
  assert.equal((await a.post('account/register', { ...creds('second'), code })).status, 400);
  const restored = (await a.game(registered.cookie)).state;
  assert.equal(restored.me.i, keeper);
  assert.equal(restored.me.founder, 1);
  assert.equal(restored.me.coins, 450);
  assert.equal(restored.founders, 1);
  assert.deepEqual(
    restored.pets.find((p) => p.id === firstPet.id),
    firstPet,
  );
  assert.equal(a.db.prepare('SELECT count(*) n FROM hv_wallet').get().n, 1);
  assert.equal(a.db.prepare('SELECT count(*) n FROM transfer').get().n, 0);
  assert.equal(
    a.db.prepare("SELECT count(*) n FROM hv_current WHERE section='keys' AND ref='id:prior-keeper'").get().n,
    0,
  );
});
test('Hosted login uses a secure cookie and admin stays on the isolated island', async (t) => {
  const { authentication } = await import('../server/auth.mjs');
  const db = open(':memory:');
  t.after(() => db.close());
  const auth = authentication(db, { https: true });
  const req = { headers: {} };
  const result = await auth.processForm('register', creds(), req, 'localhost');
  assert.match(result.cookie, /^__Host-hatchvale=.*; Path=\/; HttpOnly; SameSite=Lax; Max-Age=\d+; Secure$/);
  req.headers.cookie = result.cookie.split(';')[0];
  const ordinary = await auth.current(req);
  assert.equal(ordinary.owner, false);
  const owner = await authentication(db, { https: true, ownerUID: ordinary.id }).current(req);
  assert.equal(owner.owner, true);
  const sync = (playtest) => dispatch(adapter(db), owner, { op: 'sync', protocol, playtest });
  const first = (await sync(false)).data.state;
  const practice = (await sync(true)).data.state;
  assert.ok(practice.test && practice.me.coins > first.me.coins);
  assert.deepEqual((await sync(false)).data.state.me, first.me);
  assert.equal(db.prepare('SELECT count(*) AS n FROM hv_wallet').get().n, 1);
});

test('Four characters work for registration, login and recovery. Shorter and blank passwords never work', async (t) => {
  const a = await start(t, ':memory:');
  const pair = { name: 'planter', password: 'p4lm' };
  for (const password of [undefined, '', 'tea', '    ']) {
    assert.equal((await a.post('account/register', { ...pair, password })).status, 400);
  }
  const signed = await a.post('account/register', pair);
  assert.equal(signed.status, 200);
  assert.equal((await a.post('account/login', pair)).status, 200);
  assert.equal('recovery' in signed, false);
  const reset = { name: pair.name, code: newCode() };
  a.db.prepare('UPDATE account SET recovery=? WHERE handle=?').run(codeHash(reset.code), pair.name);
  assert.equal((await a.post('account/reset', { ...reset, password: 'abc' })).status, 400);
  assert.equal((await a.post('account/reset', { ...reset, password: 'r3ed' })).status, 200);
  assert.equal((await a.post('account/login', pair)).status, 401);
  assert.equal((await a.post('account/login', { name: pair.name, password: 'r3ed' })).status, 200);
});

test('Optional login email shares one island, stays private and cannot replace another account', async (t) => {
  const a = await start(t, ':memory:');
  const pair = creds('mango'),
    email = 'Keeper+One@example.com';
  const registered = await a.post('account/register', { ...pair, email: '  ' + email + '  ' });
  assert.equal(registered.status, 200);
  assert.equal('recovery' in registered, false);
  const initial = (await a.game(registered.cookie)).state;
  assert.ok(!JSON.stringify(initial).toLowerCase().includes('example.com'));
  const duplicate = await a.post('account/register', { ...creds('palm'), email: email.toUpperCase() });
  assert.equal(duplicate.status, 409);
  assert.equal(a.db.prepare('SELECT count(*) AS n FROM account').get().n, 1);
  const emailLogin = await a.post('account/login', { name: email.toUpperCase(), password: pair.password });
  assert.equal(emailLogin.status, 200);
  assert.equal((await a.game(emailLogin.cookie)).state.me.i, initial.me.i);
  assert.equal((await a.post('account/login', pair)).status, 200);
  assert.equal((await a.post('account/login', { name: email, password: 'nope' })).status, 401);
  assert.equal((await a.post('account/register', { ...creds('palm'), email: '' })).status, 200);
  assert.equal((await a.post('account/login', { name: email })).status, 400);
  assert.equal((await a.post('account/reset', { ...pair, code: 'disabled' })).status, 400);
  for (const value of ['@test.com', 'mango@', 'a b@example.com', 'a..b@email.com', 123]) {
    assert.equal((await a.post('account/register', { ...creds('berry'), email: value })).status, 400);
  }
});

test('Link, change and remove email on an existing island with a session and current password', async (t) => {
  const path = join(directory(t), 'account.sqlite');
  const a = await start(t, path);
  const pair = creds('rider');
  const { cookie } = await a.post('account/register', pair);
  const original = (await a.game(cookie)).state.me.i;
  const update = { password: pair.password, email: 'palm@example.com' };
  assert.equal((await a.post('account/details', {})).status, 401);
  assert.equal((await a.post('account/email', update)).status, 401);
  assert.equal((await a.post('account/email', { ...update, password: 'oops' }, cookie)).status, 401);
  assert.equal((await a.post('account/details', {}, cookie)).hasEmail, false);
  assert.equal((await a.post('account/email', update, cookie)).status, 200);
  assert.equal((await a.post('account/email', { password: pair.password, email: '' }, cookie)).status, 400);
  await a.stop();
  const b = await start(t, path);
  const login = (name) => b.post('account/login', { name, password: pair.password });
  assert.equal((await b.post('account/details', {}, cookie)).hasEmail, true);
  assert.equal((await b.game((await login(update.email)).cookie)).state.me.i, original);
  await b.post('account/register', { ...creds('other'), email: 'taken@example.com' });
  assert.equal(
    (await b.post('account/email', { ...update, email: 'taken@example.com' }, cookie)).status,
    409,
  );
  assert.equal((await login(update.email)).status, 200);
  const next = 'reef@example.com';
  assert.equal((await b.post('account/email', { ...update, email: next }, cookie)).status, 200);
  assert.equal((await login(update.email)).status, 401);
  assert.equal((await login(next)).status, 200);
  assert.equal((await b.post('account/unlink', { password: 'oops' }, cookie)).status, 401);
  assert.equal((await b.post('account/unlink', { password: pair.password }, cookie)).status, 200);
  assert.equal((await login(next)).status, 401);
  assert.equal((await b.game((await login(pair.name)).cookie)).state.me.i, original);
});

test('A public signup name survives a restart before first sync, with case and underscores intact', async (t) => {
  const path = join(directory(t), 'names.sqlite');
  const a = await start(t, path, 'fresh');
  const pair = { ...creds('Sky_Surfer_0123456789ABC'), email: 'sky@example.org' };
  const created = await a.post('account/register', { ...pair, publicName: true });
  assert.equal(created.status, 200);
  await a.stop();
  const b = await start(t, path, 'fresh');
  const login = await b.post('account/login', { name: pair.email, password: pair.password });
  const first = (await b.game(login.cookie)).state;
  assert.equal(first.me.name, pair.name);
  assert.equal(first.people[first.me.i].name, pair.name);
  assert.ok(!JSON.stringify(first).includes(pair.email));
  const legacy = await b.post('account/register', creds('private_keeper'));
  const legacyState = (await b.game(legacy.cookie)).state;
  assert.equal(legacyState.me.name, 'Keeper 2');
  assert.equal(legacyState.people[1].name, pair.name);
  assert.ok(!JSON.stringify((await b.game(created.cookie)).state).includes('private_keeper'));
});

test('A public rename stays put on login and a later sign-up cannot take it away', async (t) => {
  const a = await start(t, ':memory:', 'fresh');
  const pair = { ...creds('Fire_Dragon'), publicName: true };
  const first = await a.post('account/register', pair);
  const who = (await a.game(first.cookie)).state.me;
  const write = (op, rev, body) =>
    a.game(first.cookie, { op, rev, keeper: who.i, request: randomUUID(), ...body });
  const egg = await write('start', 0, { k: 0 });
  assert.equal(egg.status, 200);
  const gameDb = adapter(a.db);
  const { uid } = a.db.prepare('SELECT uid FROM account').get();
  const later = Date.now() + 30000;
  const send = (op, rev, body) =>
    dispatch(
      gameDb,
      { id: uid, login: true },
      { protocol, op, rev, keeper: who.i, request: randomUUID(), ...body },
      () => later,
    );
  const hatched = await send('reveal', 1, { id: egg.id });
  assert.equal(hatched.status, 200);
  const renamed = await send('alias', 2, { name: 'Wave_Rider' });
  assert.equal(renamed.data.state.me.name, 'Wave_Rider');
  assert.equal((await send('alias', 3, { name: 'bad@example.org' })).status, 400);
  const other = await a.post('account/register', { ...creds('wave_rider'), publicName: true });
  const login = await a.post('account/login', { ...pair, name: 'fire_dragon' });
  const synced = (await a.game(login.cookie)).state;
  assert.equal(synced.me.i, who.i);
  assert.equal(synced.me.name, 'Wave_Rider');
  assert.equal((await a.game(other.cookie)).state.me.name, 'wave_rider-1');
  assert.equal((await a.game(first.cookie)).state.people[1].name, 'Wave_Rider');
});
