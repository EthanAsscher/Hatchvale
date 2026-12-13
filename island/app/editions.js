// Operator-authored caps, keyed by edition number. Each pair of arrays represents
// the Dragon Pack and the Random Pack. Only FUTURE editions read this file.
// Every row is [species index, number of copies]. See BETA.md.
export const editions = Object.freeze({});
export function plannedPacks(plan, lineups) {
  if (plan === undefined) return null;
  if (!Array.isArray(plan) || plan.length !== 2) throw Error('A release needs two packs');
  const seen = new Set();
  return plan.map((entries, pack) => {
    if (!Array.isArray(entries) || entries.length === 0) throw Error('Empty pack');
    return entries.map(([k, count]) => {
      const r = lineups[pack].findIndex((group) => group.includes(k));
      if (r < 0 || seen.has(k) || !Number.isSafeInteger(count) || count < 1 || count > 1000)
        throw Error('Invalid edition row');
      seen.add(k);
      return { k, r, count };
    });
  });
}

// Existing serials are immutable. Allocate a complete, ordered tier ladder
// only when opening a new rotating week, including quiet beta weeks.
export function weeklySupply(extra, weights) {
  const counts = [10, 5, 3, 2, 1];
  // Give each incremental copy to the tier furthest below its target share.
  for (let n = 0; n < extra; n++) {
    const gap = weights.map((pct, i) => ((22 + n) * pct) / 100 - counts[i]);
    const r = gap.indexOf(Math.max(...gap));
    counts[r]++;
  }
  return counts;
}
