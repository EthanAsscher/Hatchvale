import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { createWorld } from '../app/world.js';
import { assemble, validate } from '../app/store.js';

export function atomic(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// Keep the existing compare-and-swap ledger, using one local SQLite transaction per batch.
export function adapter(db) {
  return {
    prepare(sql) {
      const stmt = db.prepare(sql);
      let args = [];
      return {
        bind(...params) { args = params; return this; },
        async first() { return stmt.get(...args) ?? null; },
        async all() { return { results: stmt.all(...args) }; },
        exec() {
          if (stmt.columns().length) return { results: stmt.all(...args) };
          return { results: [], meta: stmt.run(...args) };
        }
      };
    },
    async batch(queries) {
      return atomic(db, () => queries.map(q => q.exec()));
    }
  };
}

export function open(filename, world = 'preview') {
  const db = new DatabaseSync(filename);
  try {
    db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL');
    if (!['preview','fresh','migrated'].includes(world)) throw Error('Unknown world');
    atomic(db, () => {
      db.exec('CREATE TABLE IF NOT EXISTS hv_schema(file TEXT PRIMARY KEY NOT NULL)');
      const dir = new URL('../drizzle/', import.meta.url);
      for (const file of readdirSync(dir).filter(x => x.endsWith('.sql')).sort()) {
        if (db.prepare('SELECT 1 FROM hv_schema WHERE file=?').get(file)) continue;
        db.exec(readFileSync(new URL(file, dir), 'utf8'));
        db.prepare('INSERT INTO hv_schema VALUES(?)').run(file);
      }
      const row = db.prepare('SELECT world FROM hv_install').get();
      if (!row) {
        if (world === 'migrated') throw Error('Missing imported world. Restore the verified database first.');
        db.prepare('INSERT INTO hv_install VALUES (1,?)').run(world);
        // Initialise once. A missing legacy row after setup is always an error.
        db.prepare('INSERT INTO realms VALUES (1,0,?)').run(JSON.stringify(createWorld(Date.now())));
      } else if (row.world !== world) throw Error('World mismatch. Check your volume and settings.');
      if (!db.prepare('SELECT 1 FROM realms WHERE id=1').get()) throw Error('Original save missing');
      const head = db.prepare('SELECT revision,legacy FROM hv_commit ORDER BY revision DESC LIMIT 1').get();
      if (head) {
        if (db.prepare('SELECT revision FROM realms WHERE id=1').get().revision !== head.legacy) throw Error('Legacy mismatch');
        const {w} = assemble(db.prepare('SELECT * FROM hv_current').all());
        validate(w);
        for (const uid of Object.keys(w.keys)) {
          if (!uid.startsWith('id:') || !db.prepare('SELECT uid FROM account WHERE uid=? UNION ALL SELECT uid FROM transfer WHERE uid=?').get(uid.slice(3),uid.slice(3))) throw Error('Unlinked keeper');
        }
      } else if (world==='migrated' || db.prepare('SELECT 1 FROM hv_current LIMIT 1').get()) throw Error('Missing journal');
    });
    return db;
  } catch(err) { db.close(); throw err; }
}
