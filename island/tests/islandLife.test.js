import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, addPlayer, advance, action } from '../app/world.js';
import { dragons, cycle, weights } from '../app/catalog.js';
import { weeklySupply } from '../app/editions.js';
import { decor } from '../app/exchange.js';
import { egg, drake } from '../app/art.js';
import { landmark } from '../app/landmarks.js';
import { furnishings } from '../app/meadow.js';
import { dragonTrio } from '../app/dragonGallery.js';
import { relay } from '../app/islandPlay.js';

const t = Date.UTC(2026, 11, 12);
function player(w) {
  const u = addPlayer(w, 'keeper', t);
  const id = action(w, u, { op: 'start', k: 0 }, t);
  action(w, u, { op: 'reveal', id }, t + 9000);
  return u;
}
test('new weeks have a minimum supply per tier and respect every incremental seat', () => {
  const w = createWorld(t);
  assert.deepEqual(w.release.counts, [11, 12]);
  advance(w, t + cycle);
  assert.deepEqual(w.release.counts, [21, 21]);
  for (const pack of [0, 1]) {
    const rows = w.pets.filter((p) => p.n === 3 && p.pack === pack);
    assert.deepEqual(
      weights.map((_, r) => rows.filter((p) => p.r === r).length),
      [10, 5, 3, 2, 1],
    );
    for (const p of rows) assert.equal(p.total, rows.filter((q) => q.k === p.k).length);
    assert.equal(new Set(rows.map((p) => p.k + ':' + p.s)).size, 21);
  }
  let prev = weights.map(() => 0);
  for (let add = 0; add <= 70; add++) {
    const counts = weeklySupply(add, weights);
    assert.equal(
      counts.reduce((a, b) => a + b, 0),
      21 + add,
    );
    counts.forEach((n, i) => {
      assert.ok(n >= prev[i]);
      if (i) assert.ok(n < counts[i - 1]);
    });
    prev = counts;
  }
});
test('an unhatched first edition serial survives rollover with the original denominator', () => {
  const w = createWorld(t),
    u = player(w);
  const id = action(w, u, { op: 'pack', k: 0, n: 2 }, t + 10000);
  const original = structuredClone(w.pets.find((p) => p.id === id));
  assert.equal(original.total, 1);
  advance(w, t + cycle);
  assert.deepEqual(
    w.pets.find((p) => p.id === id),
    original,
  );
  assert.ok(w.pets.filter((p) => p.n === 2).every((p) => p.total === 1 && p.o !== 0));
});
test('a three-slot legacy layout can place all nine and store each individually without repurchase', () => {
  let w = createWorld(t),
    u = player(w);
  Object.assign(u, { base: [1, 6, 8], decor: [1, 6, 8], coins: 10000, gems: 10000 });
  const put = (k, op = 'decor') => action(w, u, { op, k }, t + 10000);
  const all = decor.map((_, i) => i);
  all.forEach((i) => put(i));
  assert.deepEqual(u.base.slice(0, 3), [1, 6, 8]);
  assert.deepEqual([...u.base].sort(), all);
  const balance = [u.coins, u.gems];
  w = JSON.parse(JSON.stringify(w));
  advance(w, t + 20000);
  u = w.people[u.i];
  assert.equal(furnishings(u.base, true).match(/data-a="toy:/g).length, all.length);
  assert.doesNotMatch(furnishings(u.base), /data-a="toy:/);
  for (const i of all) {
    put(i, 'removeDecor');
    assert.deepEqual(
      u.base.filter((k) => k != null).sort(),
      all.filter((k) => k !== i),
    );
    put(i);
    put(i);
    assert.deepEqual([...u.base].sort(), all);
    assert.deepEqual([u.coins, u.gems], balance);
  }
});
test('beach ball rotates unselected players, even with an invited pet and changing availability', () => {
  const ids = [1, 2, 3, 4, 5, 6, 7, 8];
  const a = relay(ids, null, undefined);
  assert.deepEqual(a, { turns: [1, 2, 3], next: 4 });
  assert.deepEqual(relay(ids, null, a.next).turns, [4, 5, 6]);
  let next;
  const seen = new Set();
  for (let i = 0; i < 5; i++) {
    const round = relay(ids, 2, next);
    next = round.next;
    assert.equal(round.turns[0], 2);
    assert.equal(new Set(round.turns).size, 3);
    round.turns.forEach((k) => seen.add(k));
  }
  assert.equal(seen.size, ids.length);
  assert.deepEqual(relay([4, 5], 1, 3).turns, [4, 5]);
  assert.deepEqual(relay([4, 5], null, 5, 1), { turns: [5], next: 4 });
  assert.deepEqual(relay([], null, 1).turns, []);
});
function checkPaint(svg) {
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref);
}
test('the starter gallery peeks through a shell and every species has egg, teen and adult art', () => {
  const forms = new Set();
  for (let k = 0; k < dragons.length; k++) {
    const intact = egg(k),
      split = egg(k, 2);
    checkPaint(intact + split);
    forms.add(intact.replace(/e\d+|egg\d+/g, ''));
    assert.ok(split.length > intact.length);
    const a = drake(k, 44),
      b = drake(k, 45);
    checkPaint(a + b);
    assert.match(a, /Teen"/);
    assert.match(b, /Adult"/);
    assert.notEqual(
      a.slice(a.indexOf('</defs>')).replace(/d\d+/g, ''),
      b.slice(b.indexOf('</defs>')).replace(/d\d+/g, ''),
    );
  }
  assert.equal(forms.size, dragons.length);
  for (const i of [0, 1, 2, 3]) {
    const shell = dragonTrio(i, 0, 2);
    checkPaint(shell);
    assert.equal(shell.match(/rim">/g).length, 3);
    assert.equal(dragonTrio(i, 3, 2).match(/wholeEgg/g).length, 3);
    assert.doesNotMatch(dragonTrio(i, 1, 2), /rim">/);
  }
});
test('each building gains a distinct upgrade drawing at every level', () => {
  for (const [kind, max] of [
    ['cave', 6],
    ['mine', 10],
  ]) {
    const versions = Array.from({ length: max }, (_, i) => landmark(kind, i + 1));
    assert.equal(versions[0], '');
    checkPaint(versions.join(''));
    assert.equal(
      new Set(versions.map((v) => v.slice(v.indexOf('</defs>')).replace(/upgrade\d+/g, 'upgrade'))).size,
      max,
    );
  }
});
