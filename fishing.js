// A seeded tide is shared by anyone on the same course. The pole, line
// and creel belong to one keeper. No clock, canvas or audio dependencies.
export const shoals = [376, 588, 800];
export const tiers = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const fishList = [
  ['Peachfin', 0, 12, 23, '#ff824f', '#ffdb53'],
  ['Mint dart', 0, 14, 28, '#3adcb6', '#3875ba'],
  ['Buttercup', 0, 9, 19, '#ffdb4a', '#ff793e'],
  ['Berry puff', 1, 20, 36, '#f56998', '#8d48aa'],
  ['Sailstripe', 1, 25, 43, '#30b9fe', '#ffe338'],
  ['Tangerine koi', 1, 30, 49, '#fff1da', '#fd6633'],
  ['Lantern cod', 2, 36, 67, '#6071d9', '#5dffdc'],
  ['Ember lionfish', 2, 28, 58, '#f55345', '#ffe397'],
  ['Moon sail', 2, 45, 78, '#8e82ff', '#b7fff4'],
  ['Stardust ray', 3, 71, 123, '#4854c1', '#ff91dd'],
  ['Suncrest', 3, 58, 117, '#ff984e', '#ffec84'],
  ['Crown koi', 4, 120, 199, '#ffce32', '#ff7341'],
].map(([name, tier, lo, hi, color, fin]) => ({ name, tier, lo, hi, color, fin }));
export const highlight = (s) => Math.round(1 - Math.cos((s.n - s.since) * 0.048));
const cue = (s, sound, amount = 0) => s.fx.push({ sound, amount, x: s.x, y: s.y });
function phase(s, mode) {
  s.phase = mode;
  s.since = s.n;
}
function newShoal(s, rng) {
  const pick = (ids) => ids[Math.floor(rng(s) * ids.length)];
  s.shoal = [
    pick([0, 1, 2]),
    pick(s.zone ? [3, 4, 5, 6, 7] : [3, 4, 5]),
    pick(s.zone === 2 ? [8, 9, 10] : s.zone ? [6, 7, 8, 9, 10] : [6, 7, 8]),
  ];
  if (s.chain >= 3 && !s.crowns) {
    s.shoal[2] = 11;
    cue(s, 'royal');
  }
  s.precise = false;
  s.tension = s.landed = s.slack = s.surge = s.nibble = 0;
  s.castTo = 0;
  phase(s, 'aim');
}
export function jetty(s, rng) {
  Object.assign(s, {
    x: 184,
    y: 107,
    size: 120,
    loot: 0,
    zone: 0,
    basket: [],
    chain: 0,
    perfect: 0,
    crowns: 0,
    rare: 0,
    stamp: 0,
    combo: 0,
  });
  newShoal(s, rng);
}
export function rodInput(s, a, x, y) {
  if (a === 1 && !s.down) {
    s.down = s.tap = true;
    s.castTo =
      x >= 268 && y >= 167 && y <= 437
        ? Math.min(2, Math.max(0, Math.round((x - shoals[0]) / 212)))
        : highlight(s);
  }
  if (a === 0) s.down = false;
}
function lose(s, why) {
  s.lives--;
  s.hurtAt = s.n;
  s.chain = 0;
  s.loss = why;
  if (!s.lives) s.reason = why + ' · Out of hearts';
  cue(s, 'low');
  phase(s, 'lost');
}
function land(s) {
  const { id, length } = s.target,
    tier = fishList[id].tier;
  const coins = Math.min(24 - s.loot, 2 + tier + (s.precise ? 1 : 0));
  s.loot += coins;
  s.chain++;
  s.combo = Math.max(s.combo, s.chain);
  if (tier >= 2) s.rare++;
  if (tier === 4) s.crowns++;
  if (s.precise) s.perfect++;
  const pts =
    [60, 94, 146, 200, 340][tier] +
    (s.precise ? 26 : 0) +
    Math.min(5, s.chain - 1) * 12 +
    Math.round(length * 0.4);
  s.raw += pts;
  s.basket.push({ id, length, pts, coins, perfect: s.precise });
  phase(s, 'caught');
  cue(s, 'landFish', tier);
}
export function fishingStep(s, rng) {
  const age = s.n - s.since,
    zone = s.n >= 2000 ? 2 : s.n >= 1000 ? 1 : 0;
  if (zone !== s.zone) {
    s.zone = zone;
    cue(s, 'tide', zone);
  }
  switch (s.phase) {
    case 'aim':
      if (!s.crowns && (s.chain >= 3 || (s.zone === 2 && s.basket.length >= 3)) && s.shoal[2] !== 11) {
        s.shoal[2] = 11;
        cue(s, 'royal');
      }
      if (s.tap) {
        const id = s.shoal[s.castTo],
          { tier, lo, hi } = fishList[id];
        s.target = { lane: s.castTo, id, tier, length: lo + Math.floor(rng(s) * (hi - lo + 1)) };
        s.taps = [42 + Math.floor(rng(s) * 19)];
        let count = Math.floor(rng(s) * 3);
        for (let i = 0; i < count; i++) s.taps.push(s.taps.at(-1) + 22 + Math.floor(rng(s) * 14));
        s.strike = s.taps.at(-1) + 23 + Math.floor(rng(s) * 17);
        s.window = 63 - 5 * tier - 5 * zone;
        phase(s, 'cast');
        cue(s, 'castLine');
      }
      break;
    case 'cast':
      if (age === 21) cue(s, 'plop');
      if (age < 23) break;
      if (s.tap) return lose(s, 'Too early!');
      if (s.taps.includes(age)) {
        s.nibble = age;
        cue(s, 'nibble');
      }
      if (age >= s.strike) {
        phase(s, 'bite');
        cue(s, 'biteFish');
      }
      break;
    case 'bite':
      if (s.tap) {
        s.precise = age <= 19;
        phase(s, 'reel');
        s.tension = 18;
        s.landed = s.precise ? 14 : 6;
        s.nextPull = 31 + Math.floor(rng(s) * 12);
        cue(s, 'setLine', +s.precise);
      } else if (age >= s.window) lose(s, 'Too late!');
      break;
    case 'reel': {
      const tier = s.target.tier;
      if (age === s.nextPull) {
        s.surge = 20 + tier * 2;
        s.nextPull = age + s.surge + 38 + Math.floor(rng(s) * 17);
        cue(s, 'tug');
      }
      const hot = s.surge > 0;
      if (s.down) {
        s.slack = 0;
        s.tension += hot ? 2.1 + 0.23 * tier + 0.13 * zone : 0.6 + 0.09 * tier + 0.085 * zone;
        s.landed += (hot ? 0.37 : 1.49) / (1 + tier * 0.23 + zone * 0.11);
        if (age % 10 === 0) cue(s, 'reel', s.tension / 15);
      } else {
        s.slack++;
        s.tension = Math.max(0, s.tension - (hot ? 1.64 : 2.14));
        s.landed = Math.max(0, s.landed - (hot ? 0.16 : 0.07));
      }
      if (s.surge) s.surge--;
      if (s.tension >= 100) return lose(s, 'Line snapped!');
      if (s.slack >= 72) return lose(s, 'Too much slack!');
      if (s.landed >= 100) land(s);
      break;
    }
    case 'lost':
    case 'caught':
      if (age >= (s.phase === 'lost' ? 44 : s.target.tier === 4 ? 110 : 71)) newShoal(s, rng);
  }
}
export const reelPrompt = (s) =>
  s.slack > 38
    ? 'Hold now!'
    : s.surge || s.tension > 72
      ? 'Release!'
      : s.nextPull - (s.n - s.since) <= 10
        ? 'Tug soon'
        : 'Hold to reel';
