import { activeAdventures, adventures, recordKey, displayScore, validGame } from './adventures.js';
export { circuitSeed as seedOfDay } from './circuit.js';
export const featuredGame = (day) => activeAdventures[day % activeAdventures.length].k;
export const record = (state, k) => {
  const row = state?.[recordKey(k)];
  return { best: Number.isSafeInteger(row?.best) && row.best > 0 ? row.best : 0, stars: row?.stars & 7 };
};
export function saveGuest(state, k, result) {
  const prev = record(state, k);
  return {
    ...state,
    [recordKey(k)]: { best: Math.max(prev.best, result.raw), stars: prev.stars | (result.skill || 0) },
  };
}
export function guestCourse(str) {
  const q = new URLSearchParams(str);
  if (!q.get('course') || !q.get('seed')) return;
  const k = Number(q.get('course')),
    seed = Number(q.get('seed'));
  if (validGame(k) && k !== 16 && Number.isInteger(seed) && seed >= 0 && seed <= 4294967295)
    return { k, seed };
}
export function guestLink(href, k, seed) {
  const link = new URL(href);
  link.search = '';
  link.hash = '';
  link.searchParams.set('guest', '1');
  link.searchParams.set('course', k);
  link.searchParams.set('seed', seed);
  return link.toString();
}
export const scoreText = (k, n) => (n ? displayScore(k, n) : adventures[k].group);
