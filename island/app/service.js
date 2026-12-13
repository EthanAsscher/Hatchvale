import { addPlayer, advance, action, view } from './world.js';
import { duelAction } from './duelRooms.js';
import { roomAction } from './splashRooms.js';
import { commitGame, loadGame, receipt, wallet } from './store.js';
import { protocol } from './protocol.js';
import { settings, paused } from './betaPolicy.js';
import { playtest } from './playtest.js';
import { prices } from './progression.js';

const failure = (status, error, extra = {}) => ({ status, data: { error, ...extra } });
const ok = (data) => ({ status: 200, data });
const refresh = () => failure(426, 'A new version is ready. Reload to continue.', { reload: true });
const check = (test, error) => {
  if (!test) throw Error(error);
};
const atRest = (u) => [u.coins, u.gems].join('/');
function gameAction(w, u, b, t) {
  // A previously issued flight may finish as a stat-only entry. New clients submit a pet directly.
  if (b.op === 'flight') throw Error('Sky Cup has changed. Refresh to enter Pet Parade.');
  if (b.op === 'flap') {
    const m = u.flight;
    check(
      m && m.nonce === b.nonce && m.d === w.round && m.ms.length === b.index && !u.entry,
      'Start a fresh flight.',
    );
    const elapsed = t - m.at;
    check(
      Number.isSafeInteger(b.ms) &&
        b.ms >= 0 &&
        b.ms <= 60000 &&
        elapsed >= b.ms - 50 &&
        elapsed - b.ms <= 12000,
      'Flight interrupted. Try again.',
    );
    m.ms.push(b.ms);
    m.at = t;
    if (m.ms.length === 3) {
      action(w, u, { op: 'parade', id: m.id, d: m.d }, t);
      delete u.flight;
    }
    return;
  }
  check(b.op !== 'cup', 'Choose a pet in Pet Parade.');
  if (b.op === 'pack')
    check(
      typeof b.offer === 'string' && Number.isInteger(b.k) && b.price === prices[b.k],
      'Review the current price and odds first.',
    );
  if (b.op === 'buy')
    check(
      Number.isSafeInteger(b.due) && b.until === w.pets.find((p) => p.id === b.id)?.until,
      'Check the listing.',
    );
  if (b.op === 'finish') check(b.quit === true || Number.isInteger(b.frames), 'Incomplete adventure.');
  return action(w, u, b, t);
}
export async function dispatch(db, identity, b, clock = Date.now) {
  if (!identity) return failure(401, 'Sign in to play.');
  if (!b || typeof b.op !== 'string' || b.op.length > 30) return failure(400, 'Unknown action.');
  if (b.protocol !== protocol) return refresh();
  if (settings.maintenance) return failure(423, paused(b.op, true), { pause: true });
  // The two modes never share world state, saves, receipts, or requests.
  if (b.playtest === true) {
    if (!identity.owner)
      return failure(403, 'Admin Mode is only available to the site owner.', { denied: true });
    if (b.op === 'duel') return failure(403, 'Online matches use the live island.');
    return playtest(db, identity, b, clock(), gameAction);
  }
  if ((b.playtest != null && b.playtest !== false) || b.op.startsWith('admin'))
    return failure(403, 'Open Admin Mode to test changes.');
  if (b.op === 'duel') return duelAction(db, 'id:' + identity.id, b, clock());
  const uid = 'id:' + identity.id,
    read = b.op === 'sync',
    roomOp = b.op === 'splash',
    history = b.op === 'history',
    write = !read && !roomOp && !history;
  if (write && (!/^[a-f0-9-]{36}$/.test(b.request) || !Number.isSafeInteger(b.rev))) return refresh();
  const known =
    read && Number.isSafeInteger(b.known) && b.keeper ? { i: b.keeper, uid, revision: b.known } : null;
  for (let attempts = 0; attempts < 7; attempts++) {
    const state = await loadGame(db, clock(), attempts ? null : known);
    if (!state) return ok({ unchanged: true, now: clock() });
    const { w, now } = state;
    if (identity.login && !state.revision && state.legacy < 0)
      throw Error('Missing original save. Check database binding.');
    if (!state.revision && !read) return failure(409, 'Load your island before playing.', { reload: true });
    const hold = paused(
      b.op === 'begin' && (b.ranked === true || b.circuit === true) ? 'sky' : b.op,
      !!w.keys[uid],
    );
    if (hold && !write) return failure(423, hold, { pause: true });
    const receipts = new Map();
    const before = new Map(Object.values(w.people).map((p) => [p.i, atRest(p)]));
    let dirty = advance(w, now) || !state.revision;
    for (const p of Object.values(w.people))
      if (before.get(p.i) !== atRest(p)) receipts.set(p.i, 'settlement');
    if (!w.keys[uid]) {
      if (!read) return failure(409, 'Sign in again.', { reload: true });
      dirty = true;
    }
    const u = addPlayer(w, uid, now, identity.signupName);
    if (b.keeper != null && b.keeper !== u.i)
      return failure(409, 'Keeper changed. Reload to continue.', { reload: true });
    if (!read && b.keeper !== u.i) return refresh();
    if (!state.revision && state.legacy >= 0) {
      for (const p of Object.values(w.people)) {
        const slots = w.pets.filter((v) => v.o === p.i || v.high?.i === p.i).length;
        if (slots > p.cap) p.legacyOccupancy = slots;
      }
    }
    if (now - u.seen > 3600000) {
      u.seen = now;
      dirty = true;
    }
    if (history) {
      if (b.before != null && !Number.isSafeInteger(b.before)) return failure(400, 'Unknown entry.');
      return ok({ rows: await wallet(db, u.i, b.before) });
    }
    let revision = state.revision;
    const snapshot = () => ({
      ...view(w, u, now),
      revision,
      login: identity.login,
      ...(identity.owner ? { canTest: true } : {}),
    });
    const key = write ? u.i + '/' + b.request : null;
    let id, room;
    if (write) {
      const match = await receipt(db, key);
      if (match) {
        if (match.revision > revision) continue;
        if (match.actor !== u.i || match.op !== b.op) return failure(409, 'Request already used.');
        return ok({ id: match.result, state: snapshot(), recovered: true });
      }
      if (hold) return failure(423, hold);
      if (
        b.rev !== (u.rev || 0) &&
        b.op === 'reveal' &&
        w.pets.some((p) => p.id === b.id && p.o === u.i && p.l)
      )
        return ok({ id: b.id, state: snapshot(), recovered: true });
      if (b.rev !== (u.rev || 0))
        return failure(409, 'Your island changed. Review the latest details.', { state: snapshot() });
    }
    // A sale and a purchase on the same tick get separate receipts.
    if (write && receipts.size) {
      await commitGame(db, state, { op: 'settlement', receipts });
      continue;
    }
    try {
      if (roomOp) {
        const result = roomAction(w, u, b, now);
        room = result.room;
        dirty ||= result.changed;
      } else if (write) {
        const walletStart = new Map(Object.values(w.people).map((p) => [p.i, atRest(p)]));
        id = gameAction(w, u, b, now);
        for (const p of Object.values(w.people)) {
          if (p.i !== u.i && walletStart.get(p.i) !== atRest(p))
            receipts.set(p.i, b.op === 'buy' ? 'saleOrRefund' : 'refund');
        }
        u.rev = (u.rev || 0) + 1;
        dirty = true;
      }
    } catch (e) {
      return failure(400, e instanceof TypeError ? 'Invalid action.' : e.message);
    }
    if (dirty) {
      revision = await commitGame(db, state, {
        actor: u.i,
        op: b.op,
        key,
        result: id,
        pet: id ?? (Number.isSafeInteger(b.id) ? b.id : null),
        receipts,
      });
      if (!revision) continue;
    }
    return ok(roomOp ? { room } : { id, state: snapshot() });
  }
  return failure(503, 'The island is busy. Try again.');
}
