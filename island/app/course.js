// Each action is timestamped relative to the run. The server replays the same course.
export const duration = 22600;
import { livesPerRun } from './adventures.js';
export { games } from './adventures.js';
export function course({ seed, k }) {
  let x = seed;
  const roll = () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
  return Array.from({ length: 14 }, (_, i) => ({
    at: 2150 + Math.round(i * 1700 - i * i * 16 + roll() * 160),
    type: k
      ? Math.floor(roll() * 3)
      : i % 5 === 0
        ? 0
        : i === 1
          ? 1
          : roll() < 0.45
            ? 0
            : roll() < 0.6
              ? 1
              : 2,
  }));
}
export function flight(age) {
  return age < 0 || age > 780 ? 0 : 4 * (age / 780) * (1 - age / 780);
}
export function position(k, inputs, t) {
  if (!k) {
    let at = -1000;
    for (const [ms] of inputs) if (ms <= t && ms - at >= 780) at = ms;
    return flight(t - at);
  }
  let lane = 1,
    prev = 1,
    last = -200;
  for (const [ms, key] of inputs)
    if (ms <= t && ms - last >= 165) {
      prev = lane;
      lane = Math.min(2, Math.max(0, lane + key));
      last = ms;
    }
  return prev + (lane - prev) * Math.min(1, (t - last) / 165);
}
export function outcome(k, item, inputs) {
  const y = position(k, inputs, item.at);
  if (k) return Math.abs(y - item.type) < 0.42;
  return item.type === 0 ? y > 0.39 : item.type === 1 ? y > 0.6 : y < 0.35;
}
// Older clients may submit the two-column course format. Enforce the same three-heart rule.
export function scoreRun(r, inputs) {
  let score = 0,
    lives = livesPerRun;
  for (const item of course(r)) {
    if (outcome(r.k, item, inputs)) score++;
    else if ((r.k || !item.type) && !--lives) break;
  }
  return score;
}
export const winnings = (score) => 6 + 3 * score;
export const pickupBase = (meter, loot) => 6 + Math.floor((18 * meter) / 14) + Math.min(24, loot);
