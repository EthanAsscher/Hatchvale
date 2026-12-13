// One dedicated database for this web beta. Each statement's parameters stay bound.
// A request can land on any function instance. No saves or sessions depend on its lifetime.
import { createWorld } from '../app/world.js';
import { Fault, digest } from './auth.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const schemaFiles = ['0000_realms', '0001_beta', '0002_playtest', '0003_duels', '0004_accounts'];
export async function connectPool(pool, fn) {
  const c = await pool.connect();
  try {
    return await fn(c);
  } finally {
    c.release();
  }
}
async function transaction(pool, fn, options = '') {
  return connectPool(pool, async (c) => {
    await c.query('BEGIN ' + options);
    try {
      const result = await fn(c);
      await c.query('COMMIT');
      return result;
    } catch (err) {
      await c.query('ROLLBACK').catch(() => {});
      throw err;
    }
  });
}
export async function initialise(pool) {
  const exists = await pool.query("SELECT to_regclass('public.hv_install') AS name");
  if (!exists.rows[0].name) {
    await transaction(pool, async (c) => {
      await c.query('SELECT pg_advisory_xact_lock(826070)');
      if ((await c.query("SELECT to_regclass('public.hv_install') AS name")).rows[0].name) return;
      for (const file of schemaFiles) {
        const source = readFileSync(join(process.cwd(), 'island', 'drizzle', file + '.sql'), 'utf8');
        for (const q of source.split(';').filter((q) => q.trim()))
          await c.query(q.replace(/\bINTEGER\b/g, 'BIGINT'));
      }
      await c.query(
        'CREATE TABLE hv_limit (key_hash TEXT PRIMARY KEY, until_ms BIGINT NOT NULL, n INTEGER NOT NULL)',
      );
      await c.query('CREATE INDEX hv_limit_ends ON hv_limit (until_ms)');
      await c.query("INSERT INTO hv_install VALUES (1,'web-beta-1')");
      await c.query('INSERT INTO realms VALUES (1,0,$1)', [JSON.stringify(createWorld(Date.now()))]);
    });
  }
  const status = await pool.query(
    `SELECT world,realms.revision,to_regclass('public.account_email') AS mail_table,
       to_regclass('public.account_signup_name') AS signup_table FROM hv_install JOIN realms USING (id) WHERE id=1`,
  );
  if (status.rows[0]?.world !== 'web-beta-1' || Number(status.rows[0]?.revision) !== 0)
    throw Error('Wrong world binding');
  // Only add missing account tables. Never backfill a former private login into the game.
  const additions = [
    !status.rows[0].mail_table && '0005_login_email.sql',
    !status.rows[0].signup_table && '0006_signup_name.sql',
  ].filter(Boolean);
  if (additions.length) {
    await transaction(pool, async (c) => {
      await c.query('SELECT pg_advisory_xact_lock(826070)');
      for (const file of additions)
        await c.query(readFileSync(join(process.cwd(), 'island', 'drizzle', file), 'utf8'));
    });
  }
  return postgresAdapter(pool);
}

// Explicit dialect differences for our small set of internal statements.
function pgSQL(q) {
  let i = 0;
  q = q
    .replace(/json_each\(\?\)/g, 'jsonb_array_elements(?::jsonb) AS x(value)')
    .replace(
      "json_extract(CASE WHEN host=? THEN home ELSE away END,'$.t')",
      "((CASE WHEN host=? THEN home ELSE away END)::jsonb->>'t')::bigint",
    )
    .replace(/json_extract\((home|away),'\$\.score'\)/g, "($1::jsonb->>'score')")
    .replace('AS legacy))=?', 'AS legacy) AS prior)=?')
    .replace('ON CONFLICT(revision) DO NOTHING', 'ON CONFLICT DO NOTHING');
  if (q.includes('INSERT INTO hv_wallet')) q = q.replace(/value->>([023456])/g, '(value->>$1)::bigint');
  return q.replace(/\?/g, () => '$' + ++i);
}

function sqlRunner(pool) {
  return function prepare(sql) {
    const text = pgSQL(sql);
    let args = [];
    const execute = async (c, values) => {
      const r = await c.query(text, values);
      return { results: r.rows, meta: { changes: r.rowCount ?? r.affectedRows ?? 0 } };
    };
    return {
      sql,
      bind(...v) {
        args = v;
        return this;
      },
      exec(c) {
        return execute(c, args);
      },
      async first() {
        return (await execute(pool, args)).results[0] ?? null;
      },
      async all() {
        return execute(pool, args);
      },
      async get(...v) {
        return (await execute(pool, v)).results[0];
      },
      async run(...v) {
        return (await execute(pool, v)).meta;
      },
    };
  };
}

export function postgresAdapter(pool) {
  const prepare = sqlRunner(pool);
  return {
    prepare,
    async throttle(bucket, cap, seconds) {
      const t = Date.now();
      const { rows } = await pool.query(
        `INSERT INTO hv_limit(key_hash,until_ms,n) VALUES ($1,$2,1)
        ON CONFLICT(key_hash) DO UPDATE SET
          n=CASE WHEN hv_limit.until_ms<=$3 THEN 1 ELSE hv_limit.n+1 END,
          until_ms=CASE WHEN hv_limit.until_ms<=$3 THEN excluded.until_ms ELSE hv_limit.until_ms END RETURNING n`,
        [digest(bucket), t + 1000 * seconds, t],
      );
      if (Number(rows[0].n) > cap) throw new Fault(429, 'Too many attempts. Please try again later.');
      if (Math.random() < 0.04) await pool.query('DELETE FROM hv_limit WHERE until_ms<$1', [t]);
    },
    async accountTransaction(handle, fn) {
      return transaction(pool, async (client) => {
        await client.query('SELECT pg_advisory_xact_lock(826071,hashtext($1))', [handle]);
        return fn({ prepare: sqlRunner(client) });
      });
    },
    async batch(stmts) {
      const read = stmts.every((x) => x.sql.trimStart().startsWith('SELECT'));
      return transaction(
        pool,
        async (c) => {
          if (!read && stmts[0].sql.includes('hv_duels'))
            await c.query('SELECT pg_advisory_xact_lock(826072)');
          const out = [];
          for (const stmt of stmts) {
            const result = await stmt.exec(c);
            out.push(result);
            // No further writes should follow a lost reservation race.
            if (out.length === 1 && stmt.sql.includes('INSERT INTO hv_commit') && !result.meta.changes) break;
          }
          return out;
        },
        read ? 'ISOLATION LEVEL REPEATABLE READ READ ONLY' : '',
      );
    },
  };
}
