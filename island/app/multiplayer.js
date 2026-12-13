// Sky Cup uses replay-verifiable courses. Live raft battles have different opponents
// and are intentionally outside the shared-course rotation.
export const skyRotation = [3, 10, 0, 4, 11, 6, 15, 5, 12, 17];
export const skyGame = (day) => skyRotation[day % skyRotation.length];
export const skySeed = (day) => (Math.imul(day, 0x9e3779b1) + 0x534b59) >>> 0;
export const skyTrophies = (place) =>
  place === 1 ? 10 : place === 2 ? 7 : place === 3 ? 5 : place <= 10 ? 3 : place <= 25 ? 2 : 1;
export const multiplayerGames = [
  [16, 'Raft battle', 'Take turns tossing eggs across the bay in a duel or a two-crew match.'],
  [
    10,
    'Downhill race',
    'Race to the finish. Catch blue boosts and spin off ramps. If both crash, distance wins.',
  ],
  [3, 'Summit duel', 'Climb the same volcano. The highest ledge wins, even if you fall first.'],
  [
    15,
    'Buoy race',
    'Jump striped barriers and thread the buoys. Cross the finish line first or go furthest.',
  ],
  [17, 'Last pet standing', 'Dodge laser walls and falling stars. Outlast your rival to win.'],
  [12, 'Dock escape', 'Hide from patrols and leap over dogs. See who can escape furthest along the pier.'],
  [4, 'Hoop chase', 'Slip through the most rings. Release to dive under obstacles.'],
  [0, 'Trick battle', 'Link grinds and aerial tricks. The highest banked score wins.'],
  [
    5,
    'Basket scramble',
    'Catch coconuts and deliver them to the bear on the left. The biggest delivery total wins.',
  ],
  [6, 'Storm chase', 'Collect more sparks than your rival. Jump over wheels and dodge the lightning.'],
  [11, 'Fishing derby', 'Cast at a shoal, wait for a bite, then reel. The highest catch score wins.'],
  [2, 'Reef sprint', 'Glide between jellyfish and dash through trouble. Highest dive score wins.'],
  [7, 'Orbit race', 'Reach planet 12 first. If neither gets there, the most successful jumps wins.'],
  [9, 'Surf showdown', 'Carve the wave, dodge sharks and land tricks. Highest score wins.'],
  [13, 'Altitude race', 'Steer through the fuel stars and boost through hazards. Highest altitude wins.'],
  [14, 'Deep dive', 'Chase air bubbles and use sonar to go deeper than your rival.'],
].map(([k, mode, rules]) => ({ k, mode, rules, players: k === 16 ? '2 or 4' : '2' }));
export const searchMs = 8000;
export function invitation(k, code, size = 2) {
  return location.origin + '/#play=' + k + '-' + size + '-' + code;
}
export function readInvite(hash) {
  const m = /^#play=(\d{1,2})-([24])-([A-Z2-9]{6})$/.exec(hash);
  if (!m || !multiplayerGames.some(({ k }) => k === +m[1]) || (+m[2] === 4 && +m[1] !== 16)) return null;
  return { k: +m[1], size: +m[2], code: m[3] };
}
export const duelGames = multiplayerGames.filter((m) => m.k !== 16).map((m) => m.k);
export const difficulties = ['Chill', 'Sport', 'Expert'];
// Scores for both races already include a finish-time bonus. Break rounding ties by frame.
export function compareRuns(k, a, b) {
  if (a.raw !== b.raw) return a.raw - b.raw;
  if (k === 17) return a.n - b.n;
  if ((k === 7 && a.raw === 12) || (k === 10 && a.raw >= 1200) || (k === 15 && a.raw >= 1000))
    return b.n - a.n;
  return 0;
}
