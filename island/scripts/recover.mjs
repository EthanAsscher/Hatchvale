// Offline restore drill on a SQLite export. Never opens a production binding.
// Keep database files and reports containing personal data out of source control.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, closeSync, openSync, unlinkSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { assemble, validate, format } from '../app/store.js';

const requireValue = (v, msg) => {
  if (!v) throw Error(msg);
};
export function recover(source, destination, revision) {
  const input = new DatabaseSync(source, { readOnly: true });
  let output,
    created = false;
  try {
    input.exec('BEGIN');
    const head = input.prepare('SELECT * FROM hv_commit ORDER BY revision DESC LIMIT 1').get();
    requireValue(head, 'No beta journal found');
    const at = revision ?? head.revision;
    requireValue(Number.isSafeInteger(at) && at > 0 && at <= head.revision, 'Invalid revision');
    const commits = input
      .prepare('SELECT count(*) AS n,min(format) AS a,max(format) AS b FROM hv_commit WHERE revision<=?')
      .get(at);
    requireValue(
      commits.n === at && commits.a === format && commits.b === format,
      'Missing or unsupported commit',
    );
    closeSync(openSync(destination, 'wx', 0o600));
    created = true;
    output = new DatabaseSync(destination);
    output.exec('BEGIN');
    for (const file of ['0000_realms', '0001_beta'])
      output.exec(readFileSync(new URL('../drizzle/' + file + '.sql', import.meta.url), 'utf8'));
    for (const table of ['realms', 'hv_commit', 'hv_wallet', 'hv_history']) {
      const query = input.prepare(
        'SELECT * FROM ' + table + (table === 'realms' ? ' WHERE id=1' : ' WHERE revision<=?'),
      );
      const cols = query.columns().map((c) => c.name);
      const ins = output.prepare(
        'INSERT INTO ' + table + '(' + cols.join(',') + ') VALUES(' + cols.map(() => '?').join(',') + ')',
      );
      for (const row of query.iterate(...(table === 'realms' ? [] : [at])))
        ins.run(...cols.map((c) => row[c]));
    }
    output.exec(`INSERT INTO hv_current(section,ref,revision,body,serial)
  SELECT section,ref,revision,body,CASE
   WHEN section='pets' THEN json_extract(body,'$.n')||'/'||json_extract(body,'$.k')||'/'||json_extract(body,'$.s')
   WHEN section='people' AND json_extract(body,'$.founder')>0 THEN 'F'||json_extract(body,'$.founder') END
  FROM (SELECT *,row_number() OVER(PARTITION BY section,ref ORDER BY revision DESC) AS line FROM hv_history)
  WHERE line=1 AND body IS NOT NULL`);
    const { w } = assemble(output.prepare('SELECT * FROM hv_current').all());
    validate(w);
    const legacy = output.prepare('SELECT revision FROM realms WHERE id=1').get()?.revision ?? -1;
    requireValue(legacy === head.legacy, 'Legacy revision changed');
    const totals = new Map();
    for (const r of output.prepare('SELECT * FROM hv_wallet ORDER BY revision').iterate()) {
      const [c, g] = totals.get(r.keeper) || [0, 0];
      requireValue(c + r.delta_coins === r.coins && g + r.delta_gems === r.gems, 'Wallet chain broken');
      totals.set(r.keeper, [r.coins, r.gems]);
    }
    for (const u of Object.values(w.people)) {
      const last = totals.get(u.i);
      requireValue(last && last[0] === u.coins && last[1] === u.gems, 'Balance mismatch');
    }
    requireValue(totals.size === Object.keys(w.people).length, 'Orphaned receipt');
    output.exec('COMMIT');
    return { revision: at, keepers: totals.size, serials: w.pets.length, founders: w.founders };
  } catch (e) {
    if (output) {
      output.close();
      output = null;
    }
    if (created) unlinkSync(destination);
    throw e;
  } finally {
    input.close();
    output?.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , source, dest, rev] = process.argv;
  requireValue(source && dest, 'Run node scripts/recover.mjs source.sqlite new-check.sqlite [revision]');
  console.log(recover(source, dest, rev === undefined ? undefined : Number(rev)));
}
