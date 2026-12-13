import { dragons, costumes, eggCost, day } from './catalog.js';
export const prices = [eggCost, 675],
  caps = [2, 1];
export const islands = [
  ['Sunbeam Cay', 'cove', 0, 0],
  ['Aurora Bay', 'snow', 900, 0],
  ['Ember Atoll', 'volcano', 0, 24],
  ['Cloudgarden', 'sky', 0, 24],
];
export const treats = [
  ['Coconut', 0],
  ['Berry boba', 5],
  ['Mango fizz', 6],
  ['Melon slice', 3],
  ['Rainbow cone', 7],
  ['Paw cookie', 4],
];
export const bedCost = 95;
export const shaftCost = (l) => (l >= 10 ? 0 : Math.round(300 * 1.68 ** (l - 1)));
export function mining(p, level) {
  const growth = Math.round((200 * (p.l - 1)) / 98),
    rarity = [0, 10, 30, 65, 115, 175][p.r + 1],
    shaft = 25 * (level - 1);
  // Hundredths of a coin per hour. Lock this rate at dispatch.
  const speed = Math.round((300 * (100 + shaft) * (100 + growth + rarity)) / 10000);
  return { growth, rarity, shaft, speed };
}
import { tracks } from './adventures.js';
export { tracks };
export function rideBoost(p, k) {
  const type = tracks[k].includes(dragons[p.k].type) ? 100 : 0;
  const level = Math.round((50 * (p.l - 1)) / 98),
    rarity = [0, 5, 12, 25, 40, 60][p.r + 1],
    style = p.hat ? 6 * (1 + costumes[p.hat][2]) : 0;
  return { type, level, rarity, style, total: type + level + rarity + style };
}
export const bonusCoins = (base, boost) => Math.round((base * (100 + (boost?.total || 0))) / 100);
export const interval = (m) => (m.speed ? 360000000 / m.speed : 1200000);

// Legacy flights already submitted before Pet Parade keep their settlement rules.
export function flapPosition(milliseconds, index) {
  return 0.5 - 0.49 * Math.cos(milliseconds / [325, 264, 220][index]);
}
export function flapPoints(milliseconds, index) {
  return Math.round(100 - 200 * Math.abs(flapPosition(milliseconds, index) - 0.5));
}
export function flightScores(timings) {
  if (
    !Array.isArray(timings) ||
    timings.length !== 3 ||
    !timings.every((ms) => Number.isSafeInteger(ms) && ms >= 0 && ms < day)
  )
    throw Error('Flight timing changed. Please retry.');
  return timings.map(flapPoints);
}

// Pet Parade compares the four pet bonuses. Scale them onto the old 725 point prize curve.
export const paradeScore = (bonus) => Math.round((bonus * 725) / 425);
// A daily win is worth ten trophies. Prior versions kept wins but no score history.
export const rewardRuns = 5;
export const gemMilestone = 2;
export const trophyTotal = (u) => u.trophies ?? (u.won || 0) * 10;
export function cupAward(score, place) {
  const points = Math.max(0, Math.min(725, score));
  const [premium, base] =
    place === 1
      ? [150, 10]
      : place === 2
        ? [100, 7]
        : place === 3
          ? [75, 5]
          : place <= 10
            ? [50, 3]
            : place <= 25
              ? [25, 2]
              : [0, 1];
  return {
    amount: 25 + premium + Math.round((points * points) / 725),
    trophies: base + Math.floor(points / 100),
  };
}
// Competition ranking skips occupied places after a tie.
export function rankBy(rows, metric) {
  const ordered = rows.slice().sort((a, b) => b[metric] - a[metric] || a.i - b.i);
  let place = 0;
  return ordered.map((row, index) => {
    if (!index || row[metric] !== ordered[index - 1][metric]) place = index + 1;
    return { ...row, place };
  });
}
