import { createWorld, addPlayer, advance, view } from './world.js';
import { costumes, dragons, lineups, cycle } from './catalog.js';
import { vacant } from './exchange.js';

// A single private, bounded D1 document. No production store, lobby, social
// connection, or live serial is loaded. Use the same action rules and prices.
const wallet = { coins: 10000000, gems: 1000000 };
const testKeeper = 900000001;
function newIsland(now) {
  const w = createWorld(now);
  w.nextUser = testKeeper;
  const u = addPlayer(w, 'tester', now);
  u.name = 'Playtester';
  Object.assign(u, wallet);
  return { w, fast: true, spent: { coins: 0, gems: 0 }, history: [], receipts: [] };
}
function prepare(state, now) {
  const { w } = state;
  const u = w.people[testKeeper];
  // Keep this private edition in stock between visits.
  if (now >= w.release.t + cycle) w.release.t = now;
  advance(w, now);
  Object.assign(u, wallet);
  u.orders.used = [0, 0];
  for (let i = 1; i < costumes.length; i++) {
    if (i !== 8) w.release.stock[i] ??= { left: 1, total: 1 };
  }
  return u;
}
function addPet(w, u, k, level, now) {
  if (!u.started || !Number.isInteger(k) || !dragons[k] || ![1, 15, 45, 99].includes(level))
    throw Error('Choose a pet and level.');
  if (!vacant(w, u)) throw Error('Unlock a slot or remove a test pet.');
  const pack = lineups.findIndex((group) => group.flat().includes(k));
  const id = w.next++;
  const r = pack < 0 ? 0 : lineups[pack].findIndex((row) => row.includes(k));
  w.pets.push({
    id,
    k,
    o: u.i,
    n: 0,
    r,
    s: id,
    total: id,
    l: level,
    name: dragons[k].name,
    hat: 0,
    born: now,
    sealed: now,
    log: [[now, 'Admin Mode sample']],
  });
  return id;
}
function run(state, u, b, now, gameAction) {
  const { w } = state;
  if (b.op === 'adminFast') {
    if (typeof b.fast !== 'boolean') throw Error('Pick an incubation speed.');
    state.fast = b.fast;
    if (state.fast) for (const pet of w.pets) if (pet.ready > now + 1000) pet.ready = now + 1000;
    return;
  }
  if (b.op === 'adminLevel') {
    const p = w.pets.find((p) => p.id === b.id && p.o === u.i);
    if (
      !p?.l ||
      u.mine?.id === p.id ||
      u.run?.id === p.id ||
      u.entry?.id === p.id ||
      p.ask ||
      ![1, 15, 45, 99].includes(b.level)
    )
      throw Error('Choose an idle test pet and level.');
    p.l = b.level;
    return p.id;
  }
  if (b.op === 'adminPet') return addPet(w, u, b.k, b.level, now);
  if (b.op === 'adminRemove') {
    const p = w.pets.find((p) => p.id === b.id && p.o === u.i);
    if (!p || p.r < 0 || u.entry?.id === p.id || u.run?.id === p.id || u.mine?.id === p.id || p.ask)
      throw Error('Choose an idle test pet.');
    if (u.portrait === p.id) delete u.portrait;
    w.pets = w.pets.filter((q) => q !== p);
    return;
  }
  const result = gameAction(w, u, b, now);
  if (b.op === 'start' || b.op === 'pack') {
    const pet = w.pets.find((p) => p.id === result);
    if (state.fast) pet.ready = now + 1000;
    if (b.op === 'pack') {
      // Replenish the test shelf without changing the next random draw.
      const { n, k, r, pack } = pet;
      const serial = pet.s + 1;
      for (const copy of w.pets) if (copy.n === n && copy.k === k) copy.total = serial;
      w.pets.push({ id: w.next++, n, k, r, pack, total: serial, s: serial, o: 0, log: [] });
      w.release.counts[pack]++;
      u.orders.used[pack] = 0;
    }
  }
  return result;
}
const fail = (status, error, extra = {}) => ({ status, data: { error, ...extra } });
export async function playtest(db, identity, b, now, gameAction) {
  if (!identity.owner || !identity.id || b.playtest !== true) return fail(403, 'Admin Mode is restricted.');
  if (b.op === 'splash')
    return fail(403, 'Live multiplayer is off on the test island. Play against the CPU instead.');
  const write = b.op !== 'sync' && b.op !== 'history';
  if (write && (!/^[a-f0-9-]{36}$/.test(b.request) || !Number.isSafeInteger(b.rev)))
    return fail(400, 'Reopen the test island.');
  if ((write || b.keeper != null) && b.keeper !== testKeeper)
    return fail(409, 'Switch to the test island.', { reload: true });
  for (let retry = 0; retry < 4; retry++) {
    const row = await db
      .prepare('SELECT revision,body FROM hv_playtest WHERE actor=?')
      .bind(identity.id)
      .first();
    const prior = row?.revision || 0;
    if (!row && write) return fail(409, 'Open Admin Mode first.', { reload: true });
    let state = row ? JSON.parse(row.body) : newIsland(now);
    if (b.op === 'history')
      return {
        status: 200,
        data: { rows: state.history.filter((r) => !b.before || r.revision < b.before).slice(0, 25) },
      };
    const existing = write && state.receipts.find((entry) => entry.key === b.request);
    if (existing && existing.op !== b.op) return fail(409, 'Already used that test action.');
    const fresh = write && !existing;
    const reset = fresh && b.op === 'adminReset';
    if (reset) {
      if (b.rev !== prior || b.confirm !== true) return fail(409, 'Check the test island before resetting.');
      state = newIsland(now);
    }
    const u = prepare(state, now);
    let revision = prior;
    const snapshot = () => ({
      ...view(state.w, u, now),
      revision,
      login: identity.login,
      canTest: true,
      test: { fast: state.fast, spent: state.spent, recent: state.history.slice(0, 5) },
    });
    u.rev = prior;
    let id = existing?.result;
    if (fresh) {
      if (b.rev !== prior)
        return fail(409, 'Your test island changed. Check it again.', { state: snapshot() });
      try {
        if (!reset) id = run(state, u, b, now, gameAction);
      } catch (e) {
        return fail(400, e instanceof TypeError ? 'Invalid test action.' : e.message);
      }
      const coins = Math.max(0, wallet.coins - u.coins),
        gems = Math.max(0, wallet.gems - u.gems);
      if (coins || gems) {
        state.spent.coins += coins;
        state.spent.gems += gems;
        state.history.unshift({
          revision: prior + 1,
          at_ms: now,
          reason: b.op,
          delta_coins: -coins,
          delta_gems: -gems,
          ...wallet,
        });
        state.history.length = Math.min(state.history.length, 40);
      }
      Object.assign(u, wallet);
      state.receipts = [{ key: b.request, op: b.op, result: id }, ...state.receipts.slice(0, 19)];
    }
    if (fresh || !row) {
      u.rev = revision = prior + 1;
      // Keep retired test stock and history bounded across repeated sessions.
      state.w.pets = state.w.pets.filter((p) => p.o !== -1);
      const payload = JSON.stringify(state);
      const saved = await db
        .prepare(
          'INSERT INTO hv_playtest(actor,revision,body) VALUES (?,?,?) ON CONFLICT(actor) DO UPDATE SET revision=excluded.revision,body=excluded.body WHERE hv_playtest.revision=? RETURNING revision',
        )
        .bind(identity.id, revision, payload, prior)
        .first();
      if (!saved) continue;
    }
    return { status: 200, data: { id, state: snapshot(), ...(existing ? { recovered: true } : {}) } };
  }
  return fail(409, 'The test island changed. Please retry.');
}
