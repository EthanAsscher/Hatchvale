import { searchMs } from './multiplayer.js';
// One visual lobby for the live duels and the turn-based bay.
// Only actual server seats are shown. The clock is presentation-only.
import { drake } from './art.js';
import { play, buzz } from './sound.js';
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const clouds = [0, 1, 2, 3, 4, 5].map((n) => `<i class="queueBank queueBank${n}"></i>`).join('');
const lens = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="m72 71 30 30" fill="none" stroke="#30274e" stroke-width="25" stroke-linecap="round"/>
  <path d="m72 71 30 30" fill="none" stroke="#ffab30" stroke-width="15" stroke-linecap="round"/>
  <circle cx="49" cy="47" r="39" fill="#fff" stroke="#30274e" stroke-width="6"/>
  <circle cx="49" cy="47" r="31" fill="#65dbff" stroke="#387bad" stroke-width="4"/>
  <path d="M27 42 Q30 26 46 24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <path d="m59 46 3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="white"/></svg>`;
function seats(players, size, me) {
  const card = (i) => {
    const p = players[i],
      q = p?.pet;
    return `<div class="queueSeat ${q ? 'hasPet' : ''}">
    <div class="queueOrb">${q ? drake(q.k, q.l, q.hat, false, true) : '<div class="queueLens">' + lens + '</div>'}</div>
    <span>${i === me ? 'You' : p ? esc(p.name) : 'Searching…'}</span></div>`;
  };
  return `<div class="queueSide">${card(0)}${size === 4 ? card(2) : ''}</div>
   <div class="queueVS" aria-hidden="true">VS</div>
   <div class="queueSide">${card(1)}${size === 4 ? card(3) : ''}</div>`;
}
export function searchScene(name, players, size = 2, me = 0, cancel = '') {
  return `<section class="matchSky ${size === 4 ? 'matchTeams' : ''}" aria-label="Matchmaking">
    <div class="queueSky" aria-hidden="true">${clouds}</div>
    <div class="queueBoard"><div class="queueGame">✦ &nbsp; ${esc(name)} &nbsp; ✦</div>
    <h2>Finding a player</h2>
    <div class="queueSeats">${seats(players, size, me)}</div>
    <div class="queueStatus"><p class="esNetwork" role="status">Connecting…</p>
    <div class="queueMeter"><i></i></div>
    <small>CPU fills open spots after ${searchMs / 1000} seconds</small></div>
    ${cancel || '<button class="btn sm" type="button" data-cancel>Cancel</button>'}</div></section>`;
}
export function updateSearch(stage, ms, n = 1, size = 2) {
  const bar = stage.querySelector('.queueMeter i');
  if (!bar) return;
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const label = stage.querySelector('.queueStatus p');
  label.textContent = seconds ? `${n} / ${size} ready   ·   CPU in ${seconds}s` : 'Preparing match…';
  const last = Number(bar.dataset.seconds);
  if (last !== seconds && seconds > 0 && (seconds <= 3 || !last)) play('searchPing', seconds);
  bar.dataset.seconds = seconds;
  bar.style.width = Math.min(100, Math.max(1, 100 * (1 - ms / searchMs))) + '%';
}
export function matchReveal(stage, players, me, duration) {
  if (duration < 280 || document.hidden) return;
  const bots = players.filter((p) => p.cpu).length;
  const title = bots === players.length - 1 ? 'CPU match' : bots ? 'Crew ready · CPU joined' : 'Match found!';
  stage.insertAdjacentHTML(
    'beforeend',
    `<section class="matchSky queueReveal ${players.length === 4 ? 'matchTeams' : ''}" style="--matchTime:${duration}ms">
   <div class="queueSky" aria-hidden="true">${clouds}</div><div class="queueBoard">
   <h2 role="status">${title}</h2><div class="queueSeats">${seats(players, players.length, me)}</div>
   </div></section>`,
  );
  const splash = stage.lastElementChild;
  play('matchFound');
  buzz([16, 35, 28]);
  setTimeout(() => splash.remove(), duration);
}
