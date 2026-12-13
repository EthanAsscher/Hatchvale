// Species indices are stable across all editions. Starters have a seconds-long welcome.
export const hatchMinutes = [
  0, 0, 0, 210, 330, 360, 480, 780, 240, 270, 390, 510, 630, 660, 540, 300, 420, 690, 450, 180, 840, 720, 195,
  570, 465, 600, 0,
];
export const caveCosts = [600, 1350, 3000, 6750, 15000];
export const caveLevel = (u) => u.caveLevel ?? 1;
export const remainingPercent = (level) => 100 - (level - 1) * 10;
export const hatchDelay = (k, level = 1) =>
  k === 26 ? 9000 : k < 3 ? (k + 6) * 1000 : hatchMinutes[k] * 600 * remainingPercent(level);
export function timeLabel(ms) {
  if (ms < 60000) return Math.ceil(ms / 1000) + 's';
  const m = Math.ceil(ms / 60000);
  return [m >= 60 ? Math.floor(m / 60) + 'h' : '', m % 60 ? (m % 60) + 'm' : ''].filter(Boolean).join(' ');
}
export function packStatus(left, used, cap, free, coins, price) {
  if (!left) return 'sold';
  if (used >= cap) return 'limit';
  if (free <= 0) return 'full';
  return coins < price ? 'short' : 'ready';
}
export const leagues = [
  ['Shell', 0, '#ffdda0', '#eb8144', '#9a4938'],
  ['Coral', 15, '#ffccc1', '#ff696e', '#b12a52'],
  ['Jade', 50, '#ebff90', '#63d89c', '#097878'],
  ['Sapphire', 120, '#a9fdff', '#5cafff', '#3844bc'],
  ['Amethyst', 250, '#ffbaff', '#bc72f4', '#6a218c'],
  ['Sunfire', 500, '#fffec0', '#ffba0c', '#ee5028'],
  ['Celestial', 1000, '#90fff3', '#6559d7', '#221047'],
];
export const leagueFor = (n) => leagues.findLastIndex((t) => n >= t[1]);
