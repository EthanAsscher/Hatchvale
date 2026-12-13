import { darkStarter, founderCap } from '../app/protocol.js';
import { seasonName } from '../app/catalog.js';
import { supply } from '../app/exchange.js';

// Consistent read of the last committed edition, independent of player sessions.
// Only read the fields needed to count stock. Never advance or allocate a keeper.
export async function census(db) {
  const [head, rows, trades] = await db.batch([
    db.prepare(`SELECT body::jsonb->'release' AS release, body::jsonb->'totals' AS totals,
      (body::jsonb->>'founders')::int AS founders,
      (SELECT max(at_ms) FROM hv_commit) AS saved
      FROM hv_current WHERE section='core'`),
    db.prepare(`SELECT (p->>'n')::int AS n, (p->>'k')::int AS k, (p->>'pack')::int AS pack,
      (p->>'o')::int AS o, (p->>'l')::int AS l, (p->>'ask') IS NOT NULL AND (p->>'ask')::bigint > 0 AS ask
      FROM (SELECT body::jsonb AS p FROM hv_current WHERE section='pets') t`),
    db.prepare(
      "SELECT COALESCE(sum(jsonb_array_length(body::jsonb)),0)::int AS total FROM hv_current WHERE section='sales'",
    ),
  ]);
  let core = head.results[0],
    pets = rows.results;
  // Newly installed web beta before its first keeper has arrived.
  if (!core) {
    const initial = JSON.parse((await db.prepare('SELECT data FROM realms WHERE id=1').first()).data);
    core = { release: initial.release, founders: 0, totals: { keys: 0, pets: initial.pets.length } };
    pets = initial.pets;
  }
  if (pets.length !== core.totals.pets) throw Error('Inconsistent census');
  const { release, founders } = core;
  const eclipse = supply(pets.filter((p) => p.k === darkStarter));
  const all = supply(pets);
  return {
    lastSave: core.saved ? new Date(Number(core.saved)).toISOString() : null,
    keepers: core.totals.keys,
    founders,
    founderCap,
    founderPlacesLeft: founderCap - founders,
    eclipseChosen: eclipse.issued,
    eclipseMaxPossible: eclipse.issued + founderCap - founders,
    eclipseHatched: eclipse.live,
    circulating: all.live,
    incubating: all.incubating,
    listed: all.listed,
    retired: all.retired,
    expired: all.expired,
    completedSales: trades.results[0].total,
    edition: seasonName(release.n),
    packs: release.counts.map((issued, pack) => ({
      name: pack ? 'Random' : 'Dragon',
      issued,
      remaining: pets.filter((p) => p.n === release.n && p.pack === pack && p.o === 0).length,
    })),
  };
}
