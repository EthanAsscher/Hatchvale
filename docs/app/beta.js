// The visitor arcade only records device-local practice. No wallet or account requests.
import { logo } from './wordmark.js';
import { dragons } from './catalog.js';
import { drake } from './art.js';
import { adventures, activeAdventures, displayScore } from './adventures.js';
import { replayResult } from './arcade.js';
import { stars, skills, nextTip } from './skillStars.js';
import { backdrop, poster } from './arcadeArt.js';
import { adventurePet } from './poses.js';
import { startSession, keyboardTips } from './arcadePlay.js';
import { startDuel } from './duelPlay.js';
import { splashPlay } from './splashPlay.js';
import { connectControls } from './controls.js';
import { play, unlock, buzz } from './sound.js';
import { dragonGallery, mountGallery } from './dragonGallery.js';
import { attachMixer, preferenceRows } from './mixer.js';
import { guestLink, guestCourse, record, saveGuest, scoreText, featuredGame, seedOfDay } from './guest.js';

const guestKey = 'valeGuestArcade:1';
const button = (action, label, style = '') =>
  `<button type="button" class="btn ${style}" data-guest="${action}">${label}</button>`;
const companion = (k) => ({ k, id: k + 1, l: 17, hat: 0, name: dragons[k].name });
export function startBeta(game, login = 'https://hatchvale-grove-eth.ethan-asscher.chatgpt.site/signin-with-chatgpt?return_to=/') {
  if (game.querySelector('#guestScene')) return;
  let ride,
    screen = 'home',
    chosen = 0,
    k = 0,
    seed,
    rec = {},
    timer,
    position = 0,
    daily = false;
  const inbound = guestCourse(location.search);
  try {
    const stored = JSON.parse(localStorage.getItem(guestKey))?.records;
    if (stored && typeof stored === 'object') rec = stored;
    document.body.classList.toggle(
      'calm',
      localStorage.getItem('valeCalm') === '1' ||
        (!localStorage.getItem('valeCalm') && matchMedia('(prefers-reduced-motion: reduce)').matches),
    );
  } catch {}
  game.innerHTML =
    '<div id="world"></div><div id="guestScene"></div><div id="theatre"></div><div id="toast" role="status"></div>';
  const root = game.querySelector('#guestScene'),
    theatre = game.querySelector('#theatre'),
    notification = game.querySelector('#toast');
  const toast = (msg) => {
    notification.textContent = msg;
    notification.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => notification.classList.remove('on'), 3300);
  };
  const sign = (title = 'Sign in &amp; save', style = 'teal') =>
    `<a target="_top" class="btn ${style}" href="${login}">${title}</a>`;
  const stageView = (html) => {
    root.inert = true;
    theatre.innerHTML = html;
    theatre.className = 'show';
  };
  function draw(name, html) {
    ride = null;
    theatre.className = '';
    theatre.replaceChildren();
    root.inert = false;
    screen = name;
    root.innerHTML = html;
    root.querySelectorAll('.arcPoster').forEach(poster);
  }
  function wrap(name, title, body, back = 'home') {
    draw(
      name,
      `<div class="guestShade"><section class="guestPage ${name}Page"><header>${button(back, '‹ Back', 'sm sky')}<h2>${title}</h2>${sign('Sign in', 'gold sm')}</header>
 <div class="guestScroll">${body}</div></section></div>`,
    );
  }
  const cast = [2, 0, 1];
  const petButton = (i) =>
    `<button type="button" data-guest="pet:${i}" aria-label="Choose ${dragons[i].name}" aria-pressed="${i === chosen}">${drake(i, 17)}<span>${dragons[i].name}</span></button>`;
  function home() {
    draw(
      'home',
      `<section class="beachFront" aria-label="Hatchvale open beta">
 <div class="frontTop"><b>OPEN BETA</b>${button('settings', 'Sound &amp; motion', 'sm')}</div>
 ${logo()}
 <div class="frontPets">${cast.map(petButton).join('')}</div>
 <div class="frontActions">${button('shelf', 'Play as guest', 'gold')}${sign()}</div>
 <div class="frontLinks">${button('gallery', 'Meet the pets', 'sm sky')}<span>${activeAdventures.length} games · Free to play</span></div></section>`,
    );
  }
  const shot = (id, large = false) =>
    `<div class="arcPoster" data-poster="${id}" style="${backdrop(id)}"><canvas width="${large ? 960 : 416}" height="${large ? 540 : 234}"></canvas><div class="pilot">${adventurePet(companion(chosen), id)}</div></div>`;
  const day = () => Math.floor(Date.now() / 86400000);
  function shelf() {
    const feature = featuredGame(day());
    wrap(
      'shelf',
      'Guest arcade',
      `<div class="guestStrip">${button('daily', '★ Daily pick · ' + adventures[feature].name, 'sm gold')}
 <span>Practice scores stay here. Sign in for an island, coins and online play.</span></div>
 <div class="arcGallery">${activeAdventures
   .map((a) => {
     const entry = record(rec, a.k);
     return `<button data-guest="pick:${a.k}" class="arcChoice">${shot(a.k)}
 <div class="guestLabel"><strong>${a.name}</strong><small>${entry.best ? 'Best · ' : ''}${scoreText(a.k, entry.best)}</small></div></button>`;
   })
   .join('')}</div>`,
    );
    root.querySelector('.guestScroll').scrollTop = position;
  }
  function setup() {
    const a = adventures[k];
    const entry = record(rec, k);
    wrap(
      'setup',
      a.name,
      `<div class="guestDetail"><div>${shot(k, true)}
 <div class="guestStats">${skills[k] ? stars(entry.stars) : ''} <b>${entry.best ? 'Best · ' + displayScore(k, entry.best) : daily ? 'Daily course' : 'Free practice'}</b></div>
 <div class="guestChooser">${cast.map(petButton).join('')}</div></div>
 <div class="guestInfo"><h3>${a.control}</h3><p>${a.help}</p><small>${keyboardTips[a.input] || ''}</small>
 ${button('start', k === 16 ? 'Choose battle' : daily ? 'Play daily course' : 'Play solo', 'gold wide')}
 ${k === 16 ? '' : `<div>${button('cpu', 'Vs CPU', 'sky')}${button('local', '2 players', 'teal')}</div>`}
 </div></div>`,
      'shelf',
    );
  }
  function finish(run, data) {
    if (data.quit) return setup();
    let row;
    try {
      row = replayResult(run, data.inputs, data.frames);
    } catch {
      setup();
      toast('Couldn’t verify that practice run. Try again.');
      return;
    }
    const pb = row.raw > record(rec, k).best;
    rec = saveGuest(rec, k, row);
    let device = 'Saved on this device';
    try {
      localStorage.setItem(guestKey, JSON.stringify({ records: rec }));
    } catch {
      device = 'Saved for this session';
    }
    const entry = record(rec, k);
    play(pb ? 'newBest' : 'win');
    buzz(pb ? [20, 48, 35] : 18);
    wrap(
      'setup',
      adventures[k].name,
      `<div class="guestDetail"><div>${shot(k, true)}<div class="guestStats">${skills[k] ? stars(entry.stars) : ''} <b>Best · ${displayScore(k, entry.best)}</b></div>
 <p>${skills[k] ? nextTip(k, entry.stars) : adventures[k].control}</p></div><div class="guestInfo">
 <h3>${pb ? '★ Personal best' : 'Practice complete'}</h3><h2>${displayScore(k, row.raw)}</h2><small>${device}</small>
 ${button('start', k === 16 ? 'Play again' : 'Retry course', 'gold wide')}
 ${k === 16 ? '' : button('share', 'Copy course link', 'sky wide')}
 ${button('shelf', 'All adventures', 'wide')}</div></div>`,
      'reselect',
    );
  }
  function start(mode) {
    const p = companion(chosen),
      entry = record(rec, k);
    const run = { k, id: p.id, seed, practice: true };
    if (k === 16) {
      ride = splashPlay({
        visitor: true,
        stageView,
        keeper: 0,
        pets: [p],
        id: p.id,
        mode: 0,
        mastered: entry.stars,
        best: entry.best,
        remaining: 0,
        bonus: () => 0,
        toast,
        finish,
        exit: setup,
        begin: async (_pet, cpu, bay) => ({ ...run, cpu, bay }),
      });
    } else if (mode === 'start') {
      ride = startSession(run, adventurePet(p, k), stageView, finish, [], entry.stars, entry.best);
    } else {
      ride = startDuel({
        k,
        mode,
        level: 1,
        pet: p,
        other: companion((chosen + 1) % 3),
        stageView,
        exit: setup,
      });
    }
  }
  function back() {
    if (ride) return ride.pause();
    if (screen === 'setup') shelf();
    else if (screen !== 'home') home();
  }
  attachMixer(root);
  connectControls({
    onRace: () => false,
    onRide: (cmd) => {
      if (!ride) return false;
      const paused = ride.paused();
      return ride.pad(cmd) && (!paused || !!cmd[1]);
    },
    back,
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.repeat) back();
    if (screen === 'gallery' && ['ArrowLeft', 'ArrowRight'].includes(e.key))
      root.querySelector('[data-step="' + (e.key === 'ArrowLeft' ? -1 : 1) + '"]').click();
  });
  root.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-guest]');
    if (!el || ride) return;
    unlock();
    const [op, arg] = el.dataset.guest.split(':');
    if (op === 'pet') {
      chosen = +arg;
      play('chirp', chosen * 2);
      buzz(12);
      if (screen === 'setup') return setup();
      root.querySelectorAll('.frontPets button').forEach((b) => b.setAttribute('aria-pressed', b === el));
      if (!document.body.classList.contains('calm'))
        el.animate([{ translate: '0 0' }, { translate: '0 -12%', rotate: '-6deg' }, { translate: '0 0' }], {
          duration: 340,
        });
      return;
    }
    play('tap');
    switch (op) {
      case 'home':
        return home();
      case 'settings':
        return wrap('settings', 'Settings', preferenceRows());
      case 'gallery':
        wrap('gallery', 'Pet gallery', dragonGallery());
        return mountGallery(root.querySelector('.dragonDeck'), (key) => play('chirp', key % 5));
      case 'reselect':
        return setup();
      case 'shelf':
        return shelf();
      case 'daily':
      case 'pick': {
        if (screen === 'shelf') position = root.querySelector('.guestScroll').scrollTop;
        daily = op === 'daily';
        k = daily ? featuredGame(day()) : +arg;
        seed = daily ? seedOfDay(k, day()) : crypto.getRandomValues(new Uint32Array(1))[0];
        return setup();
      }
      case 'start':
      case 'cpu':
      case 'local':
        return start(op);
      case 'share': {
        const url = guestLink(location.href, k, seed);
        try {
          await navigator.clipboard.writeText(url);
          toast('Course link copied. Friends can ride the same route.');
        } catch {
          const field = document.createElement('input');
          field.value = url;
          field.readOnly = true;
          field.setAttribute('aria-label', 'Copy course link');
          el.replaceWith(field);
          field.select();
        }
      }
    }
  });
  if (inbound) {
    k = inbound.k;
    seed = inbound.seed;
    setup();
  } else home();
}
