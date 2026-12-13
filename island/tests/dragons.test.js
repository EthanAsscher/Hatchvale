import test from 'node:test';
import assert from 'node:assert/strict';
import { drake } from '../app/art.js';
import { costumes, dragons, lineups, stage, tiers } from '../app/catalog.js';
import { dragonModel, isReleaseDragon } from '../app/dragonPack.js';
import { dragonTrio, dragonGallery } from '../app/dragonGallery.js';
import { travelPet } from '../app/poses.js';

const pack = lineups[0].flat();
test('each Dragon Pack species has its own silhouette and profile at every stage', () => {
  assert.deepEqual(
    dragons.filter((d) => isReleaseDragon(d.i)).map((d) => d.i),
    pack.slice().sort((a, b) => a - b),
  );
  for (const age of [0, 1, 2]) {
    const models = pack.map((k) => dragonModel(k, age, 'sample'));
    for (const prop of ['skull', 'wing', 'jaw', 'body', 'forelock', 'face']) {
      const fragments = models.map((m) => m[prop]);
      assert.ok(fragments.every(Boolean), prop);
      assert.equal(new Set(fragments).size, pack.length, prop);
    }
  }
  for (const k of pack) {
    const crests = [0, 1, 2].map((age) => dragonModel(k, age, 'sample').crown);
    assert.equal(new Set(crests).size, 3, dragons[k].name);
  }
});

test('all outfits and travel poses render with private, resolved paint references', () => {
  const allIds = new Set();
  function check(markup) {
    assert.doesNotMatch(markup, /undefined|NaN|Infinity/);
    const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]);
    for (const id of ids) {
      assert.ok(!allIds.has(id), id);
      allIds.add(id);
    }
    for (const [, ref] of markup.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(ref), ref);
  }
  for (const k of pack) {
    check(drake(k, 1, 0, true));
    for (const l of [1, 15, 45]) {
      for (const hat of costumes.keys()) {
        check(drake(k, l, hat));
        check(travelPet({ k, l, hat }, 'side', 'fly'));
        check(travelPet({ k, l, hat }, 'back', 'ride'));
      }
    }
  }
});
test('both galleries use the live roster, rarity and age labels without minting anything', () => {
  const intro = dragonGallery('Hatchvale');
  assert.match(intro, /href="\/account"/);
  assert.doesNotMatch(dragonGallery(), /href="\/account"/);
  for (const [age, lv] of [1, 15, 45].entries()) {
    const seen = new Set();
    for (let i = 0; i < pack.length; i++) {
      const row = dragonTrio(i, age);
      assert.doesNotMatch(row, /data-a=|NaN|undefined/);
      const name = row.match(/aria-label="(\w+), /)[1];
      const d = dragons.find((v) => v.name === name);
      seen.add(d.i);
      const rarity = tiers[lineups[0].findIndex((t) => t.includes(d.i))];
      assert.ok(row.includes(d.type + ' · ' + rarity));
      assert.ok(row.includes(name + ', ' + stage(lv)));
    }
    assert.deepEqual(seen, new Set(pack));
  }
});

import { islandModel } from '../app/islandPets.js';
test('the starters and Random Pack all have custom shapes, profiles and growth art', () => {
  const others = dragons.filter((d) => !isReleaseDragon(d.i));
  assert.equal(others.length, 16);
  const heads = new Set();
  for (const { i: k, name } of others) {
    const m = islandModel(k, 0, 'specimen');
    heads.add(m.skull);
    assert.ok(m.face && m.side && m.side !== m.face, name);
    const ages = [0, 1, 2].map((s) => {
      const a = islandModel(k, s, 'specimen');
      return a.crest + a.trim + a.face + a.wing + a.over + a.aura + a.tail;
    });
    assert.equal(new Set(ages).size, 3, name);
    for (const lv of [1, 15, 45, 99]) {
      for (const hat of costumes.keys()) {
        for (const svg of [
          drake(k, lv, hat),
          drake(k, lv, hat, true),
          travelPet({ k, l: lv, hat }, 'side', 'fly'),
          travelPet({ k, l: lv, hat }, 'back'),
        ]) {
          const ids = new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
          assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
          for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g))
            assert.ok(ids.has(ref), name + ' missing ' + ref);
        }
      }
    }
  }
  assert.equal(heads.size, 16);
});
test('all 27 species are in exactly one read-only gallery', () => {
  const pets = new Set();
  for (const [group, count] of [11, 12, 4].entries()) {
    for (let i = 0; i < count; i++) {
      const html = dragonTrio(i, 2, group);
      pets.add(html.match(/aria-label="([^,"]+), Adult/)[1]);
    }
  }
  assert.deepEqual(pets, new Set(dragons.map((d) => d.name)));
});
