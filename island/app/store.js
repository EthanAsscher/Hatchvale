// Only this module owns durable writes. A single compare-and-swap marker guards
// every statement in an atomic D1 batch, including serial and wallet changes.
import { createWorld } from './world.js';
import { cycle, day, dragons } from './catalog.js';
import { caps, prices } from './progression.js';
import { founderCap, darkStarter } from './protocol.js';
export const format = 1;
const str = JSON.stringify;
const bytes = (s) => new TextEncoder().encode(s).length;
const current = 'SELECT revision,format,legacy,due,at_ms FROM hv_commit ORDER BY revision DESC LIMIT 1';
const legacy = 'SELECT COALESCE((SELECT revision FROM realms WHERE id=1),-1) AS legacy';
const scratch = new Set(['splashRooms', 'messages', 'whispers', 'clanChat']);
const buckets = ['people', 'keys', 'sales', 'clans', 'whispers', 'splashRooms'];
const check = (ok, msg) => {
  if (!ok) throw Error(msg);
};
export function validate(w) {
  check(w.version === 3, 'Unsupported world version');
  const numbers = new Set(),
    ids = new Set(),
    founders = new Set(),
    held = {},
    starters = new Set();
  const issues = new Map(),
    issued = [0, 0];
  for (const p of w.pets) {
    const sig = [p.n, p.k, p.s].join('/');
    check(
      Number.isSafeInteger(p.id) &&
        p.id > 0 &&
        p.id < w.next &&
        !ids.has(p.id) &&
        Number.isSafeInteger(p.s) &&
        p.s > 0 &&
        Number.isInteger(p.n) &&
        !!dragons[p.k] &&
        !numbers.has(sig),
      'Serial conflict',
    );
    ids.add(p.id);
    numbers.add(sig);
    if (p.total != null) check(Number.isSafeInteger(p.total) && p.total >= p.s, 'Invalid edition cap');
    if (p.n === w.release?.n && p.n >= 2) {
      check(p.pack === 0 || p.pack === 1, 'Invalid pack');
      issued[p.pack]++;
    }
    if (p.n >= 2) {
      const key = p.n + '/' + p.k,
        currentIssue = issues.get(key) || { cap: p.total, issued: 0, r: p.r, pack: p.pack };
      check(
        Number.isSafeInteger(p.total) &&
          currentIssue.cap === p.total &&
          currentIssue.r === p.r &&
          currentIssue.pack === p.pack,
        'Edition changed',
      );
      currentIssue.issued++;
      issues.set(key, currentIssue);
    }
    if (p.k === darkStarter) check(p.total === founderCap && p.n === -1 && p.r === -1, 'Invalid founder egg');
    if (p.o > 0) {
      check(!!w.people[p.o], 'Missing owner');
      held[p.o] = (held[p.o] || 0) + 1;
      if (p.n === -1) {
        check(!starters.has(p.o), 'Duplicate starter');
        starters.add(p.o);
      }
    }
    if (p.high) {
      check(
        p.ask > p.high.price && p.high.price > 0 && !!w.people[p.high.i] && p.high.i !== p.o,
        'Invalid held bid',
      );
      held[p.high.i] = (held[p.high.i] || 0) + 1;
    }
  }
  for (const row of issues.values()) check(row.cap === row.issued, 'Incomplete edition');
  for (const u of Object.values(w.people)) {
    check(
      [u.coins, u.gems, u.cap].every((n) => Number.isSafeInteger(n) && n >= 0),
      'Invalid balance',
    );
    check((held[u.i] || 0) <= Math.max(u.cap, u.legacyOccupancy || 0), 'Capacity mismatch');
    if (u.founder) {
      check(
        Number.isInteger(u.founder) && u.founder > 0 && u.founder <= founderCap && !founders.has(u.founder),
        'Founder conflict',
      );
      founders.add(u.founder);
    }
  }
  check(w.founders === founders.size && [...founders].every((n) => n <= w.founders), 'Invalid founder count');
  if (w.release?.n >= 2) {
    check(
      issued.every((n, i) => n > 0 && n === w.release.counts[i]),
      issued.some((n, i) => n > w.release.counts[i])
        ? 'Closed edition cannot grow'
        : 'Incomplete edition supply',
    );
    for (const item of Object.values(w.release.stock)) {
      check(
        Number.isSafeInteger(item.total) &&
          Number.isSafeInteger(item.left) &&
          item.left >= 0 &&
          item.left <= item.total,
        'Wardrobe stock mismatch',
      );
    }
  }
  const accounts = Object.values(w.keys);
  check(
    new Set(accounts).size === accounts.length && accounts.length === Object.keys(w.people).length,
    'Keeper mapping conflict',
  );
  for (const i of accounts) check(w.people[i]?.i === i && i < w.nextUser, 'Missing keeper');
  check(w.release?.counts?.length === 2 && w.nextUser > 0 && w.round > 0, 'Incomplete game data');
}
function serialOf(p) {
  return [p.n, p.k, p.s].join('/');
}
function pieces(w) {
  const map = new Map();
  const add = (a, k, obj, serial = null) => {
    const ref = String(k),
      body = str(obj);
    map.set(a + ':' + ref, { a, k: ref, b: body, s: serial });
  };
  const root = { ...w };
  // Durable counts help detect truncated reads before a partial snapshot is used.
  root.totals = { pets: w.pets.length, keys: Object.keys(w.keys).length };
  for (const a of buckets) {
    for (const [k, item] of Object.entries(w[a] || {})) {
      if (a === 'clans') {
        const { messages, ...clan } = item;
        add('clanChat', k, messages || []);
        add(a, k, clan);
      } else add(a, k, item, a === 'people' && item.founder ? 'F' + item.founder : null);
    }
    delete root[a];
  }
  for (const p of w.pets) add('pets', p.id, p, serialOf(p));
  delete root.pets;
  add('messages', 0, w.messages);
  delete root.messages;
  add('core', 0, root);
  return map;
}
export function assemble(rows) {
  const raw = new Map(),
    groups = { pets: [], messages: [], clanChat: {} };
  for (const a of buckets) groups[a] = {};
  let core;
  for (const { section: a, ref: k, body: b, serial: s } of rows) {
    const item = JSON.parse(b);
    if (a === 'core') core = item;
    else if (a === 'pets') groups.pets.push(item);
    else if (a === 'messages') groups.messages = item;
    else {
      check([...buckets, 'clanChat'].includes(a) && k !== '__proto__', 'Unknown data section');
      groups[a][k] = item;
    }
    raw.set(a + ':' + k, { a, k, b, s });
  }
  check(core && core.version === 3, 'Missing save root');
  if (core.totals) {
    check(
      groups.pets.length === core.totals.pets &&
        Object.keys(groups.keys).length === core.totals.keys &&
        Object.keys(groups.people).length === core.totals.keys,
      'Incomplete save',
    );
    delete core.totals;
  }
  groups.pets.sort((p, q) => p.id - q.id);
  for (const [k, clan] of Object.entries(groups.clans)) clan.messages = groups.clanChat[k] || [];
  delete groups.clanChat;
  return { w: { ...core, ...groups }, raw };
}
const wake = (w) =>
  Math.min(
    (w.round + 1) * day,
    w.release.t + cycle,
    w.pets.reduce((x, p) => Math.min(p.until || Infinity, x), Infinity),
    w.trades.reduce((x, v) => Math.min(v.end, x), Infinity),
  );
export async function loadGame(db, t, known) {
  if (known) {
    const [tip, old, owner] = await db.batch([
      db.prepare(current),
      db.prepare(legacy),
      db.prepare("SELECT body FROM hv_current WHERE section='keys' AND ref=?").bind(known.uid),
    ]);
    const head = tip.results[0];
    if (
      head &&
      head.revision === known.revision &&
      Number(owner.results[0]?.body) === known.i &&
      t - head.at_ms < 3600000 &&
      head.due > t &&
      head.format === format &&
      old.results[0].legacy === head.legacy
    )
      return null;
  }
  const [tip, old, live] = await db.batch([
    db.prepare(current),
    db.prepare(legacy),
    db.prepare('SELECT section,ref,serial,body FROM hv_current'),
  ]);
  const head = tip.results[0],
    base = old.results[0].legacy;
  if (head) {
    check(head.format === format, 'Unknown save format');
    check(head.legacy === base, 'Legacy world changed after migration');
    const state = assemble(live.results);
    return { ...state, revision: head.revision, legacy: base, now: Math.max(t, head.at_ms) };
  }
  check(!live.results.length, 'Missing commit');
  const row = await db.prepare('SELECT * FROM realms WHERE id=1').first();
  return {
    w: row ? JSON.parse(row.data) : createWorld(t),
    raw: new Map(),
    revision: 0,
    legacy: row?.revision ?? -1,
    now: t,
  };
}
// Keep JSON parameters comfortably below the database row limit. No request
// depends on a single serialisation of the whole realm.
function pages(rows) {
  const pages = [];
  let page = [],
    n = 0;
  for (const r of rows) {
    const size = bytes(str(r)) + 1;
    check(size < 1650000, 'Record too large');
    if (n + size > 480000 && n) {
      pages.push(str(page));
      page = [];
      n = 0;
    }
    page.push(r);
    n += size;
  }
  if (n) pages.push(str(page));
  return pages;
}
export async function commitGame(db, state, meta) {
  const { w, raw, now, legacy: base } = state,
    rev = state.revision + 1;
  validate(w);
  // Reconcile the debit, owner, serial and quota together before the atomic write.
  const previous = raw.get('core:0');
  const prior = previous && JSON.parse(previous.b);
  const sameEdition = prior?.release.n === w.release.n;
  if (sameEdition) {
    check(str(prior.release.counts) === str(w.release.counts), 'Edition size changed');
    for (const [id, old] of Object.entries(prior.release.stock || {})) {
      const slot = w.release.stock[id];
      check(slot?.total === old.total && slot.left <= old.left, 'Wardrobe restocked');
    }
  }
  if (meta.op === 'pack') {
    const pet = w.pets.find((p) => p.id === meta.result);
    const actor = w.people[meta.actor];
    const before = JSON.parse(raw.get('people:' + meta.actor).b);
    const source = pet && raw.get('pets:' + pet.id);
    const kind = pet?.pack;
    check(
      sameEdition &&
        source &&
        JSON.parse(source.b).o === 0 &&
        pet.n === w.release.n &&
        pet.o === meta.actor &&
        !pet.l &&
        pet.ready > now,
      'Pack reservation mismatch',
    );
    check(actor.coins === before.coins - prices[kind] && actor.gems === before.gems, 'Pack charge mismatch');
    check(
      actor.orders.n === w.release.n &&
        actor.orders.used[kind] === before.orders.used[kind] + 1 &&
        actor.orders.used[kind] <= caps[kind],
      'Pack quota mismatch',
    );
  }
  const fresh = pieces(w),
    changes = [],
    money = [];
  for (const [key, r] of fresh) {
    const prev = raw.get(key);
    if (prev?.b === r.b) continue;
    if (!prev && r.a === 'pets' && raw.size) {
      const pet = JSON.parse(r.b);
      check(pet.id >= prior.next && (pet.n === -1 || pet.n > prior.release.n), 'Closed edition cannot grow');
    }
    if (prev && r.a === 'keys') throw Error('Keeper identity changed');
    if (r.a === 'pets' && prev) {
      const old = JSON.parse(prev.b),
        pet = JSON.parse(r.b);
      check(
        serialOf(old) === r.s && old.total === pet.total && old.r === pet.r && old.pack === pet.pack,
        'Immutable serial changed',
      );
      if (old.o === 0 && pet.o > 0)
        check(meta.op === 'pack' && meta.result === pet.id && meta.actor === pet.o, 'Unpaid egg');
      check(!(old.o && pet.o === 0) && !(old.o === -1 && pet.o !== -1), 'Retired or reserved serial reused');
    }
    if (r.a === 'people') {
      const user = w.people[r.k],
        old = prev && JSON.parse(prev.b);
      if (old) check(user.i === old.i && user.legacyOccupancy === old.legacyOccupancy, 'Keeper mismatch');
      if (old?.founder) check(user.founder === old.founder, 'Founder changed');
      const dc = user.coins - (old?.coins ?? 0),
        dg = user.gems - (old?.gems ?? 0);
      if (!prev || dc || dg) {
        const reason = !prev
          ? rev === 1 && base !== -1
            ? 'opening'
            : 'welcome'
          : meta.receipts?.get(user.i) || meta.op;
        money.push([
          user.i,
          reason,
          user.coins,
          user.gems,
          dc,
          dg,
          meta.actor === user.i ? (meta.pet ?? null) : null,
        ]);
      }
    }
    changes.push(r);
  }
  for (const [key, r] of raw)
    if (!fresh.has(key)) {
      check(!['pets', 'people', 'keys', 'core'].includes(r.a), 'Persistent record removed');
      changes.push({ a: r.a, k: r.k, b: null, s: null });
    }
  const token = crypto.randomUUID();
  const batch = [
    db
      .prepare(
        `INSERT INTO hv_commit(revision,token,format,legacy,at_ms,due,actor,op,request,result)
 SELECT ?,?,?,?,?,?,?,?,?,? WHERE COALESCE((SELECT MAX(revision) FROM hv_commit),0)=?
 AND (SELECT legacy FROM (${legacy}))=? ON CONFLICT(revision) DO NOTHING`,
      )
      .bind(
        rev,
        token,
        format,
        base,
        now,
        wake(w),
        meta.actor ?? null,
        meta.op,
        meta.key ?? null,
        meta.result == null ? null : str(meta.result),
        rev - 1,
        base,
      ),
  ];
  const guard = 'EXISTS (SELECT 1 FROM hv_commit WHERE revision=? AND token=?)';
  const sql = (q, ...v) => batch.push(db.prepare(q).bind(...v, rev, token));
  const historic = changes.filter((r) => !scratch.has(r.a));
  for (const source of pages(historic)) {
    sql(
      `INSERT INTO hv_history(revision,section,ref,body)
    SELECT ?,value->>'a',value->>'k',value->>'b' FROM json_each(?) WHERE ${guard}`,
      rev,
      source,
    );
  }
  for (const source of pages(changes.filter((r) => r.b !== null))) {
    sql(
      `INSERT INTO hv_current(section,ref,revision,body,serial)
    SELECT value->>'a',value->>'k',?,value->>'b',value->>'s' FROM json_each(?) WHERE ${guard}
    ON CONFLICT(section,ref) DO UPDATE SET revision=excluded.revision,body=excluded.body,serial=excluded.serial`,
      rev,
      source,
    );
  }
  for (const source of pages(changes.filter((r) => r.b === null))) {
    sql(
      `DELETE FROM hv_current WHERE (section,ref) IN
    (SELECT value->>'a',value->>'k' FROM json_each(?)) AND ${guard}`,
      source,
    );
  }
  for (const source of pages(money)) {
    sql(
      `INSERT INTO hv_wallet(keeper,revision,at_ms,reason,coins,gems,delta_coins,delta_gems,pet)
   SELECT value->>0,?,?,value->>1,value->>2,value->>3,value->>4,value->>5,value->>6 FROM json_each(?) WHERE ${guard}`,
      rev,
      now,
      source,
    );
  }
  const results = await db.batch(batch);
  return results[0].meta.changes === 1 ? rev : null;
}
export async function receipt(db, key) {
  const row = await db
    .prepare('SELECT actor,op,result,revision FROM hv_commit WHERE request=?')
    .bind(key)
    .first();
  return row ? { ...row, result: JSON.parse(row.result) } : null;
}
export async function wallet(db, i, before) {
  const rows = await db
    .prepare('SELECT * FROM hv_wallet WHERE keeper=? AND revision<? ORDER BY revision DESC LIMIT 25')
    .bind(i, before || Number.MAX_SAFE_INTEGER)
    .all();
  return rows.results;
}
