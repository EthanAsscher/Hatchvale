import { loadGame } from './store.js';
import { duelGames, searchMs } from './multiplayer.js';
import { createGame, control, replayResult, stepMs } from './arcade.js';

const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const fail = (error) => ({ status: 400, data: { error } });
const ok = (data) => ({ status: 200, data });
const lifetime = 240000,
  grace = 18000;
const initial = (profile, key, t) => JSON.stringify({ ...profile, key, t, frames: 0, log: [], score: null });

// Match state never changes the island revision. Store one input stream per seat,
// and only send the opponent's missing suffix. A finished score must replay here.
function response(r, uid, key, t, seen = 0) {
  const i = r.host === uid ? 0 : r.guest === uid ? 1 : -1;
  if (i < 0) return fail('This seat belongs to another keeper.');
  const me = JSON.parse(i ? r.away : r.home),
    peer = JSON.parse(i ? r.home : r.away);
  if (me.key !== key) return fail('Reopen the match from the original tab.');
  return ok({
    code: r.code,
    now: t,
    start: r.start,
    seed: r.seed,
    expires: r.expires,
    ack: me.log.length,
    frames: me.frames,
    score: me.score,
    forfeit: r.forfeited == null ? null : r.forfeited === i ? 'self' : 'rival',
    rival: peer && {
      name: peer.name,
      pet: peer.pet,
      frames: peer.frames,
      score: peer.score,
      log: peer.log.slice(seen),
    },
  });
}
async function enter(db, uid, b, t) {
  const { w } = await loadGame(db, t),
    u = w.people[w.keys[uid]];
  const p = u && w.pets.find((p) => p.id === b.pet && p.o === u.i && p.l && !p.ask);
  if (!u?.started || u.i !== b.keeper || !p) return fail('Choose an available pet on your island.');
  const seat = initial({ name: u.name, pet: { k: p.k, l: p.l, hat: p.hat || 0 } }, b.key, t);
  const quick = b.kind === 'quick',
    join = b.kind === 'join';
  if (join && !validCode(b.code)) return fail('Enter a six-character room code.');
  // Matching and offering a seat are in one transaction, including simultaneous arrivals.
  const sql = (q, ...args) => db.prepare(q).bind(...args);
  const ops = [
    sql('DELETE FROM hv_duels WHERE expires<=?', t),
    sql(
      `UPDATE hv_duels SET forfeited=CASE WHEN host=? THEN 0 ELSE 1 END, expires=?
 WHERE (host=? OR guest=?) AND forfeited IS NULL AND public<>2 AND start<?
 AND json_extract(CASE WHEN host=? THEN home ELSE away END,'$.t')<?`,
      uid,
      t + 30000,
      uid,
      uid,
      t - grace,
      uid,
      t - grace,
    ),
  ];
  if (quick || join) {
    ops.push(
      sql(
        `UPDATE hv_duels SET guest=?, away=?, start=?, expires=?
   WHERE code=(SELECT code FROM hv_duels WHERE k=? AND guest IS NULL AND host<>? AND expires>?
    AND ${quick ? 'public=1' : 'public=0 AND code=?'} ORDER BY expires LIMIT 1)
   AND NOT EXISTS (SELECT 1 FROM hv_duels WHERE (host=? OR guest=?) AND forfeited IS NULL AND public<>2)`,
        uid,
        seat,
        t + 3200,
        t + lifetime,
        b.k,
        uid,
        t,
        ...(quick ? [] : [b.code]),
        uid,
        uid,
      ),
    );
  }
  if (!join) {
    const code = Array.from({ length: 6 }, () => alphabet[random() % 32]).join('');
    ops.push(
      sql(
        `INSERT INTO hv_duels(code,k,seed,public,expires,host,home)
    SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM hv_duels WHERE (host=? OR guest=?) AND forfeited IS NULL AND public<>2)`,
        code,
        b.k,
        random(),
        +quick,
        t + (quick ? searchMs : 180000),
        uid,
        seat,
        uid,
        uid,
      ),
    );
  }
  ops.push(
    sql(
      'SELECT * FROM hv_duels WHERE (host=? OR guest=?) AND forfeited IS NULL AND public<>2 LIMIT 1',
      uid,
      uid,
    ),
  );
  const row = (await db.batch(ops)).at(-1).results[0];
  if (!row) return fail('Room full or expired. Check the code and game.');
  if (row.k !== b.k || JSON.parse(row.host === uid ? row.home : row.away).key !== b.key)
    return fail('Another match is open. Leave it first or wait for it to expire.');
  return response(row, uid, b.key, t);
}
const validCode = (code) => typeof code === 'string' && /^[A-Z2-9]{6}$/.test(code);
function append(r, me, b, t, target) {
  if (
    !Number.isInteger(b.from) ||
    b.from < 0 ||
    b.from > me.log.length ||
    !Number.isInteger(b.n) ||
    b.n < 0 ||
    b.n > 9000 ||
    b.n * stepMs > Math.max(0, t - r.start + 1000) ||
    !Array.isArray(b.log) ||
    b.log.length > 4 * b.n
  )
    return false;
  if (b.n < me.frames || (b.n === me.frames && !b.done) || me.score !== null) return true; // retry or delayed packet
  // A previous upload may have succeeded without reaching the sender.
  const overlap = me.log.length - b.from;
  if (
    overlap &&
    (overlap > b.log.length ||
      JSON.stringify(me.log.slice(b.from)) !== JSON.stringify(b.log.slice(0, overlap)))
  )
    return false;
  const fresh = b.log.slice(overlap);
  const run = { k: r.k, seed: r.seed, multiplayer: true, onlineDuel: true };
  let frame = me.frames,
    count = 0;
  try {
    const probe = createGame(run);
    for (const e of fresh) {
      if (
        !Array.isArray(e) ||
        e.length !== 4 ||
        !e.every(Number.isInteger) ||
        e[0] < frame ||
        e[0] >= b.n ||
        e[1] < 0 ||
        e[1] > 2 ||
        e[2] < 0 ||
        e[2] > 960 ||
        e[3] < 0 ||
        e[3] > 540
      )
        return false;
      if (e[0] !== frame) {
        frame = e[0];
        count = 0;
      }
      if (++count > 4) return false;
      control(probe, e);
    }
    me.log = me.log.concat(fresh);
    me.frames = b.n;
    if (b.done === true) me.score = replayResult(run, me.log, b.n, target).raw;
    else if (b.n >= probe.limit) return false;
    return true;
  } catch {
    return false;
  }
}
export async function duelAction(db, uid, b, t) {
  if (!duelGames.includes(b.k) || typeof b.key !== 'string' || !/^[a-f0-9]{32}$/.test(b.key))
    return fail('Reopen the game to start a match.');
  if (['host', 'join', 'quick'].includes(b.kind)) return enter(db, uid, b, t);
  if (!validCode(b.code) || !['poll', 'leave', 'play'].includes(b.kind)) return fail('Invalid room action.');
  const seen = Number.isInteger(b.seen) && b.seen >= 0 ? b.seen : 0;
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await db.prepare('SELECT * FROM hv_duels WHERE code=? AND k=?').bind(b.code, b.k).first();
    if (!r || r.expires <= t) return ok({ expired: true });
    const i = r.host === uid ? 0 : r.guest === uid ? 1 : -1;
    if (i < 0) return fail('This seat belongs to another keeper.');
    const field = i ? 'away' : 'home',
      rev = i ? 'grev' : 'hrev';
    const me = JSON.parse(r[field]),
      peer = JSON.parse(i ? r.home : r.away);
    if (me.key !== b.key) return fail('Seat changed. Reopen the match.');
    if (b.kind === 'leave' && !peer) {
      if (
        await db
          .prepare('DELETE FROM hv_duels WHERE code=? AND guest IS NULL RETURNING code')
          .bind(r.code)
          .first()
      )
        return ok({ left: true });
      continue;
    }
    if (!peer || r.forfeited !== null || b.kind === 'poll') return response(r, uid, b.key, t, seen);
    const late = (x) => x.score === null && t - Math.max(x.t, r.start) > grace;
    let forfeited = null;
    if (late(me) || (b.kind === 'leave' && me.score === null)) forfeited = i;
    else if (late(peer)) forfeited = 1 - i;
    if (forfeited !== null) {
      const row = await db
        .prepare(
          'UPDATE hv_duels SET forfeited=?,expires=? WHERE code=? AND hrev=? AND grev=? AND forfeited IS NULL RETURNING *',
        )
        .bind(forfeited, t + 30000, r.code, r.hrev, r.grev)
        .first();
      if (row) return response(row, uid, b.key, t, seen);
      continue;
    }
    // A suspended tab may keep polling without playing. Only advancing the simulation
    // refreshes a seat, so the other player cannot be left waiting indefinitely.
    if (b.kind === 'leave' || me.score !== null || (b.n === me.frames && !b.done))
      return response(r, uid, b.key, t, seen);
    if (!append(r, me, b, t, peer.score)) return fail('Run could not be verified. Start a fresh match.');
    me.t = t;
    const row = await db
      .prepare(
        `UPDATE hv_duels SET ${field}=?,${rev}=${rev}+1,expires=?, public=CASE WHEN ? AND json_extract(${i ? 'home' : 'away'},'$.score') IS NOT NULL THEN 2 ELSE public END WHERE code=? AND ${rev}=? AND forfeited IS NULL RETURNING *`,
      )
      .bind(JSON.stringify(me), t + lifetime, +(me.score !== null), r.code, r[rev])
      .first();
    if (row) return response(row, uid, b.key, t, seen);
  }
  return fail('Room changed. Try again.');
}
