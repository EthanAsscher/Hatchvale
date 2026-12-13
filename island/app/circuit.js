import { activeAdventures, adventures } from './adventures.js';
import { rankBy } from './progression.js';
import { sledSeed } from './sled.js';

// Different starting points each day, with no course repeated in the same circuit.
export const circuitGames = (day) =>
  [0, 5, 11].map((i) => activeAdventures[(day + i) % activeAdventures.length].k);
export const circuitSeed = (k, day) =>
  k === 10 ? sledSeed(day) : (Math.imul(day + 1, 0x85ebca6b) ^ Math.imul(k + 3, 0x9e3779b1)) >>> 0;
export function circuitPoints(k, raw) {
  const a = adventures[k],
    target = a.goal * (a.unit === 'seconds' ? 10 : 1);
  return Math.max(0, Math.min(1000, Math.floor((1000 * raw) / target)));
}
export function circuitTotal(day, scores) {
  return circuitGames(day).reduce((sum, k) => sum + circuitPoints(k, scores?.[k] || 0), 0);
}
export function postCircuit(u, day, k, raw) {
  const state = u.circuit?.day === day ? u.circuit : { day, scores: {} };
  state.scores[k] = Math.max(raw, state.scores[k] || 0);
  u.circuit = state;
}
export function circuitBoard(w) {
  return rankBy(
    Object.values(w.people)
      .filter((u) => u.circuit?.day === w.round)
      .map((u) => ({
        i: u.i,
        score: circuitTotal(w.round, u.circuit.scores),
        completed: Object.keys(u.circuit.scores).length,
      })),
    'score',
  );
}
