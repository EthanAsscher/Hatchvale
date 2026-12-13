import { reelPrompt } from './fishing.js';
import { pierZones, pierCue, dockNames } from './nightPier.js';
import { skills, skillMask, stars, skillList, goalProgress, starCount } from './skillStars.js';
import { isExpedition, powers, powerTime, routes } from './expeditions.js';
import { adventurePet } from './poses.js';
import { closestLane, sledCue, ghostStep, slopes, spinWindow } from './sled.js';
import { caldera, canRescue } from './lava.js';
import { adventures, displayScore, medalScore, livesPerRun } from './adventures.js';
import { createGame, control, step, stepMs } from './arcade.js';
import { backdrop, renderer } from './arcadeArt.js';
import { play, adventureMusic, buzz, countdown } from './sound.js';
import { gliderPhase, heartChain } from './glider.js';
import { reefZone, reefZones, reefCharge } from './reef.js';
import { surfStage, surfAir, spinTicks } from './surf.js';
import { LEFT, RIGHT, DUCK, JUMP, cartStage, cueFor, canTrick, spaceFor } from './crystal.js';
import { capacity, coconutRound } from './coconut.js';

const clamp = (v, max) => Math.min(max, Math.max(0, Math.round(v)));
const buttons = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'KeyW', 'KeyS'];
export const keyboardTips = {
  pier: 'Space or ↑ to jump · ↓ to hide',
  storm: '← → to run · Space to jump',
  rocket: '← → to steer · Space to boost',
  dive: '← → to steer · Space for sonar',
  speedboat: '← → to steer · Space to jump',
  dodge: 'Arrow keys to move · Space to dash',
  lava: '← → to steer · Space to double jump',
  sled: '← → to switch lanes · Space to jump or spin',
  reef: 'Hold ↑ to rise · ↓ dive · Space dash',
  surf: 'Arrow keys to carve · Space to jump or trick',
  cart: '← → lean · ↓ duck · Space jump',
  lanes: '← → to switch sides',
  tap: 'Space to tap',
  x: '← → to steer',
  y: '↑ ↓ to steer',
  xy: 'Arrow keys to move',
  glide: 'Hold Space or ↑ to climb · Release to dive',
  hold: 'Space casts at the ring · Hold Space to reel',
  aim: 'Arrows to aim · Space to toss',
};
export function startSession(
  run,
  art,
  stageView,
  finish,
  rivals = [],
  mastered = 0,
  best = 0,
  catchBook = {},
) {
  const { k } = run,
    s = createGame(run),
    a = adventures[k],
    log = [];
  const abort = new AbortController(),
    listen = (el, type, handler) => el.addEventListener(type, handler, { signal: abort.signal });
  const calm = document.body.classList.contains('calm');
  const expedition = isExpedition(k);
  const mountain = k === 10 || k === 3;
  adventureMusic(k);
  stageView(`<section class="arcadeFrame ${k === 11 ? 'anglerRun' : k === 12 ? 'pierRun' : expedition ? 'journey game' + k : k === 10 ? 'snowRun' : k === 3 ? 'lavaRun' : k === 2 ? 'reefRun' : k === 0 ? 'mineRun' : k === 9 ? 'surfRun' : k === 5 ? 'palmRun' : k === 4 ? 'cloudRun' : ''}">
 <div class="arcHead"><h2>${a.name}</h2><span class="runMode">${run.circuit ? 'Daily Circuit' : run.ranked ? 'Sky Cup' : run.practice ? 'Practice' : 'Reward run'}</span>
 ${skills[k] ? stars(mastered, 'liveStars') : ''}<span class="lives"></span><span class="arcClock" role="timer"></span><button class="btn sm sky pauseArc" aria-label="Pause game"><i></i><i></i></button></div>
 <div class="playField" data-game="${k}" style="${backdrop(k)}" aria-label="${a.control}"><canvas width="960" height="540"></canvas><div class="pilot">${art}</div>${
   k === 0
     ? `<div class="railPad">
  ${[
    [LEFT, 'Left'],
    [RIGHT, 'Right'],
    [DUCK, 'Duck'],
    [JUMP, 'Jump'],
  ]
    .map(
      ([mask, caption]) =>
        `<button type="button" tabindex="-1" class="railKey" data-mask="${mask}" aria-label="${caption}"><i></i><span>${caption}</span></button>`,
    )
    .join('')}
 </div>`
     : ''
 }${
   mountain
     ? `<div class="railPad mountainKeys">
 ${
   k === 10
     ? `<button type="button" class="railKey" tabindex="-1" data-mask="1" aria-label="Left lane"><i></i><span>Left</span></button>
 <button type="button" class="railKey" tabindex="-1" data-mask="2" aria-label="Right lane"><i></i><span>Right</span></button>`
     : ''
 }
 <button type="button" class="railKey" tabindex="-1" data-mask="8" aria-label="${k === 3 ? 'Double jump' : 'Jump or spin'}"><i></i><span>Jump</span></button>
 </div>`
     : ''
 }${k === 2 ? `<div class="railPad reefPad"><button type="button" class="railKey" tabindex="-1" aria-label="Bubble dash"><i></i><span>Dash</span></button></div>` : ''}${k === 9 ? `<div class="railPad surfPad"><button type="button" class="railKey" data-mask="8" tabindex="-1" aria-label="Jump or trick"><i></i><span>Jump</span></button></div>` : ''}${expedition && k !== 7 ? `<div class="railPad mountainKeys"><button type="button" class="railKey powerKey" tabindex="-1" aria-label="${powers[k]}"><i></i><span>${powers[k]}</span></button></div>` : ''}${
   k === 12
     ? `<div class="pierPad">
 <button type="button" class="pierKey conceal" aria-label="Hide" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 44 44"><rect x="4" y="15" width="36" height="25" rx="3" fill="#f8b558"/><rect x="2" y="7" width="40" height="10" rx="2" fill="#ffe497"/><path d="M18 8h8v8h-8z" fill="white" stroke-width="2"/><rect x="10" y="22" width="24" height="10" rx="5" fill="currentColor"/><path d="M21 26v2m7-2v2" stroke="white"/></svg>Hide</button>
 <button type="button" class="pierKey vault" aria-label="Jump" tabindex="-1"><svg aria-hidden="true" viewBox="0 0 44 44"><path d="M3 18 22 3l19 15-6 7-13-10-13 10z" fill="white"/><path d="M9 32l13-10 13 10-5 7-8-6-8 6z" fill="#ffeb79"/></svg>Jump</button></div>`
     : ''
 }<div class="readyArc"></div><div class="timeLine"><i></i></div></div>
 <div class="arcFoot"><span class="scoreArc"></span><div class="arcSteps">${'<i></i>'.repeat(14)}</div><span class="inputTip">${a.control}</span></div>
 <div class="pauseWrap" hidden><div class="pauseBox"><h2>Paused</h2><p>${a.help}</p><strong>${a.control}</strong><small>${keyboardTips[a.input]}</small>
 ${skills[k] ? '<div class="runGoals"></div>' : ''}<button class="btn gold wide goArc">Resume</button><button class="btn sky wide quitArc">Leave game</button><small>${run.practice ? 'Practice scores save on completion.' : 'Leaving uses this reward run and forfeits the coins.'}</small></div></div>
 </section>`);
  const get = (sel) => document.querySelector('.arcadeFrame .' + sel);
  const el = get('playField');
  const bestFlag = document.createElement('span');
  bestFlag.className = 'pbFlag';
  bestFlag.setAttribute('role', 'status');
  el.append(bestFlag);
  let lastCue = -1;
  const ghosts = [...(s.field || []), ...rivals].map((r) => {
    const node = document.createElement('div');
    node.className = 'snowGhost';
    node.innerHTML = r.cpu ? adventurePet(r, 10) : r.art;
    get('pilot').before(node);
    return { ...r, node, state: r.state || createGame({ ...run, ghost: true }), cursor: 0 };
  });
  const liveStars = get('liveStars'),
    goalBox = get('runGoals');
  let earned = 0,
    starTick = -40;
  const starFill = [0, 0, 0];
  let glitter;
  if (skills[k]) {
    glitter = document.createElement('canvas');
    glitter.className = 'goldTrail';
    glitter.width = 960;
    glitter.height = 540;
    el.querySelector('.pilot').before(glitter);
  }
  // Draw the trail at the actual pet position, including perspective and jumps.
  const trail = [];
  function starFeedback() {
    const current = skillMask(k, s);
    // Fill each unearned star as its own task advances, without covering the playfield.
    if (s.n % 5 === 0)
      for (const [j, [, field, target]] of skills[k].entries()) {
        if (((mastered | earned) >> j) & 1 || (k === 10 && field === 'raw')) continue;
        const part = Math.min(100, Math.floor((100 * (s[field] || 0)) / target));
        if (part === starFill[j]) continue;
        starFill[j] = part;
        liveStars.children[j].style.setProperty('--done', part + '%');
      }
    const fresh = current & ~(earned | mastered);
    earned |= current;
    if (fresh) {
      starTick = s.n;
      liveStars.setAttribute('aria-label', starCount(mastered | earned) + ' of 3 stars');
      for (let j = 0; j < 3; j++)
        if (fresh & (1 << j)) {
          const node = liveStars.children[j];
          node.classList.add('lit');
          if (!calm) node.animate([{ scale: 1 }, { scale: 1.8 }, { scale: 1 }], { duration: 520 });
        }
      buzz([20, 40, 30]);
      play('goalBell');
    }
    if (calm || ((mastered | earned) !== 7 && starTick === -40)) return;
    const ctx = glitter.getContext('2d'),
      style = el.querySelector('.pilot').style;
    const x = parseFloat(style.left) * 9.6,
      y = parseFloat(style.top) * 5.4;
    ctx.clearRect(0, 0, 960, 540);
    if (!Number.isFinite(x + y)) return;
    if (s.n - starTick >= 33 && (mastered | earned) !== 7) {
      starTick = -40;
      trail.length = 0;
      return;
    }
    if (s.n % 3 === 0) trail.unshift([x, y, s.n]);
    while (trail.length && s.n - trail.at(-1)[2] > 29) trail.pop();
    const gleam = (x, y, r) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4 + 0.23,
          rad = i % 2 ? r * 0.32 : r;
        ctx.lineTo(x + rad * Math.cos(angle), y + rad * Math.sin(angle));
      }
      ctx.closePath();
      ctx.fillStyle = '#ffda44';
      ctx.fill();
      ctx.strokeStyle = '#fffcda';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };
    for (const [u, v, t] of trail) {
      const h = s.n - t;
      gleam(u + Math.cos(t) * h * 1.9 - h * 1.8, v + Math.sin(t) * h * 2.35, 9 - h * 0.27);
    }
    const h = s.n - starTick;
    if (h < 29)
      for (let i = 0; i < 11; i++)
        gleam(x + Math.cos(i * 0.57) * (42 + h * 3), y + Math.sin(i * 0.57) * (42 + h * 3), 14 - h * 0.44);
  }
  const pierKeys = k === 12 ? [...el.querySelectorAll('.pierKey')] : [];
  let passedBest = false;
  const special = el.querySelector('.powerKey');
  const jumpKey = mountain ? el.querySelector('[data-mask="8"]') : null;
  const paint = renderer(el, ghosts),
    count = get('readyArc'),
    lives = get('lives'),
    clock = get('arcClock'),
    score = get('scoreArc'),
    steps = [...get('arcSteps').children],
    box = get('pauseWrap');
  const frameEl = el.closest('.arcadeFrame'),
    timeBar = get('timeLine i'),
    tip = get('inputTip');
  if (!a.seconds) timeBar.parentElement.hidden = true;
  if (k === 3) clock.remove();
  let lastTime = -1;
  function feedback(ev) {
    if (k === 11) {
      if (ev.sound === 'low') play('lineSnap');
      else {
        if (ev.sound === 'tide') adventureMusic(k, false, ev.amount);
        if (ev.sound === 'biteFish') buzz([38, 34, 57]);
        if (ev.sound === 'landFish') buzz([26, 40, 15]);
        if (ev.sound === 'tug') buzz(42);
        return play(ev.sound, ev.amount || 0);
      }
    }
    if (k === 12) {
      if (ev.sound === 'pierZone') adventureMusic(k, false, ev.amount);
      if (ev.sound === 'low') play(s.splash ? 'splashHit' : 'dockAlarm');
      else {
        if (ev.sound === 'pierPrompt') buzz(ev.amount ? [13, 35, 13] : 19);
        if (['pierShield', 'repairArc', 'shieldPop'].includes(ev.sound)) buzz([28, 43, 36]);
        if (ev.sound === 'dockKey') buzz(18);
        return play(ev.sound, ev.amount || 0);
      }
    }
    if (expedition) {
      if (ev.sound === 'newRegion') adventureMusic(k, false, ev.amount);
      if (ev.sound === 'low') play(k === 14 || k === 15 ? 'splashHit' : k === 7 ? 'lostOrbit' : 'impactArc');
      else {
        if (
          ['token', 'orbitWin', 'routeWin', 'repairArc', 'burn', 'blink', 'ping', 'turbo', 'vault'].includes(
            ev.sound,
          )
        )
          buzz(ev.sound === 'routeWin' ? [24, 48, 38] : 16);
        if (!calm && ev.sound === 'token')
          score.animate([{ scale: '1.16' }, { scale: '1' }], { duration: 220 });
        return play(ev.sound, ev.amount || 0);
      }
    }
    if (mountain) {
      if (ev.sound === 'snowZone' || ev.sound === 'caldera') adventureMusic(k, false, ev.amount);
      if (ev.sound === 'low') play(k === 10 ? 'snowCrash' : 'melt');
      else {
        if (
          ['iceRush', 'flareJump', 'sledTrick', 'crystalOn', 'sunGem', 'lavaAlert', 'overtake'].includes(
            ev.sound,
          )
        )
          buzz(20);
        if (['peakWin', 'sledFinish', 'crystalBreak'].includes(ev.sound)) buzz([22, 32, 36]);
        if (!calm && ['iceRush', 'sledTrick', 'crystalOn', 'crystalBreak'].includes(ev.sound))
          score.animate([{ scale: '1.2' }, { scale: '1' }], { duration: 270 });
        return play(ev.sound, ev.amount || 0);
      }
    }
    if (k === 2) {
      if (ev.sound === 'reefSkim') buzz(12);
      if (ev.sound === 'deeper') adventureMusic(k, false, ev.amount);
      if (ev.sound === 'deflect' || ev.sound === 'surge') buzz(ev.sound === 'surge' ? 18 : [18, 28, 18]);
      if (ev.sound === 'low') play('reefHit');
      else return play(ev.sound, ev.amount ?? 0);
    }
    if (k === 9) {
      if (ev.sound === 'swell') adventureMusic(9, false, ev.round);
      if (ev.sound === 'fin') buzz([26, 45, 19]);
      if (ev.sound === 'low') play('wipeout');
      else {
        if (ev.sound === 'rideOut' || ev.sound === 'overFin') {
          buzz(23);
          if (!calm) score.animate([{ scale: '1.17' }, { scale: '1' }], { duration: 260 });
        }
        return play(ev.sound, ev.amount ?? 0);
      }
    }
    if (k === 0) {
      if (ev.sound === 'tipAlarm') buzz([18, 28, 20]);
      if (ev.sound === 'shaft') adventureMusic(0, false, ev.round);
      if (ev.sound === 'low') play('derail');
      if (ev.sound === 'grind' || ev.sound === 'stunt' || ev.sound === 'riotBank') {
        buzz(ev.sound === 'grind' ? [16, 30, 14] : 18);
        if (!calm) score.animate([{ scale: '1.17' }, { scale: '1' }], { duration: 260 });
      }
      if (ev.sound !== 'low') return play(ev.sound, ev.amount ?? 0);
    }
    if (k === 4) {
      if (ev.sound === 'windShift') adventureMusic(k, false, ev.round);
      if (ev.sound === 'chime') {
        if (!calm) score.animate([{ scale: '1.25' }, { scale: '1' }], { duration: 270 });
        if (ev.repair) buzz([32, 38, 55]);
        play('chime', ev.amount);
        if (ev.repair || ev.amount % heartChain === 0) play('restore');
        else if (ev.perfect) play('sweet');
        return;
      }
    }
    if (ev.sound === 'missedThrow') return;
    if (ev.sound === 'low') {
      buzz([58, 34, 42]);
      if (!calm)
        el.animate(
          [
            { translate: '-6px 0' },
            { translate: '5px 3px' },
            { translate: '-3px -2px' },
            { translate: '0 0' },
          ],
          { duration: 240 },
        );
      if (expedition || mountain || k === 11 || k === 12 || k === 5 || k === 0 || k === 2 || k === 9) return;
      if (k === 4) return play('shock');
    }
    if (ev.sound === 'spill') return play(ev.kind === 'anvil' ? 'clang' : 'slip');
    if (ev.sound === 'deliver') {
      buzz(28);
      if (!calm) score.animate([{ scale: '1.24' }, { scale: '1' }], { duration: 400 });
    }
    if (ev.sound === 'wave') adventureMusic(k, false, ev.round);
    play(ev.sound, ev.amount || ev.j || 0);
  }
  let frame,
    prev = performance.now(),
    accum = -1640,
    paused = false,
    done = false,
    pointer = null,
    lastPts = -1;
  let keys = new Set(),
    padKeys = [],
    pending = [],
    aimX = s.tx,
    aimY = s.ty;
  const send = (action, x = aimX, y = aimY) => {
    if (paused || done) return;
    aimX = clamp(x, 960);
    aimY = clamp(y, 540);
    const entry = [s.n, action, aimX, aimY];
    if (expedition && action === 2 && s.tx === aimX && s.ty === aimY && !pending.length) return;
    if (k !== 0 && action === 2 && pending.at(-1)?.[1] === 2) pending.pop();
    if (pending.length >= 4) pending.pop();
    pending.push(entry);
  };
  const touches = new Map(),
    railKeys = k === 0 ? [...el.querySelectorAll('.railKey')] : [];
  function cartMask() {
    if (k !== 0 || paused || done) return;
    let mask = 0;
    for (const m of touches.values()) mask |= m;
    if (keys.has('ArrowLeft') || keys.has('KeyA') || padKeys[4]) mask |= LEFT;
    if (keys.has('ArrowRight') || keys.has('KeyD') || padKeys[5]) mask |= RIGHT;
    if (keys.has('ArrowDown') || keys.has('KeyS') || padKeys[3]) mask |= DUCK;
    if (keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW') || padKeys[0] || padKeys[2])
      mask |= JUMP;
    if (mask !== (pending.at(-1)?.[2] ?? s.mask)) send(2, mask, 0);
  }
  function laneChange(dir) {
    const prior = pending.findLast((e) => e[1] === 2)?.[2] ?? s.desired + 1;
    send(2, Math.max(0, Math.min(2, prior + dir)), 0);
  }
  function ptr(e, num) {
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.x) * 960) / r.width,
      y = ((e.clientY - r.y) * 540) / r.height;
    if (expedition) return send(2, x, k === 17 ? y : 0);
    if (k === 9 && !calm)
      return send(2, (x + s.lookX * (s.zoom - 1)) / s.zoom, (y + s.lookY * (s.zoom - 1)) / s.zoom);
    if (k === 10) return send(2, closestLane(x, y + 20) + 1, 0);
    if (k === 3) return send(2, x, 0);
    send(num, x, y);
  }
  listen(el, 'pointerdown', (e) => {
    if (k === 12) {
      if (e.button !== 0 || paused) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      send(1, e.clientX < r.left + r.width / 2 ? 2 : 1, 0);
      return;
    }
    if (expedition) {
      if (e.button !== 0 || paused) return;
      if (k === 7 || e.target.closest('.powerKey')) send(1, 0, 0);
      else if (pointer === null) {
        pointer = e.pointerId;
        el.setPointerCapture(pointer);
        ptr(e, 2);
      }
      e.preventDefault();
      return;
    }
    if (mountain) {
      if (e.button !== 0 || paused) return;
      const key = e.target.closest('.railKey');
      if (key) {
        const m = Number(key.dataset.mask);
        if (m === 8) send(1, 0, 0);
        else laneChange(m === 1 ? -1 : 1);
      } else if (pointer === null) {
        pointer = e.pointerId;
        el.setPointerCapture(pointer);
        ptr(e, 2);
      }
      e.preventDefault();
      return;
    }
    if (k === 2) {
      if (e.button !== 0 || paused) return;
      if (e.target.closest('.railKey')) send(1, 0, 0);
      else if (pointer === null) {
        pointer = e.pointerId;
        el.setPointerCapture(pointer);
      }
      e.preventDefault();
      return;
    }
    if (k === 9) {
      if (e.button !== 0 || paused) return;
      if (e.target.closest('.railKey')) send(1);
      else if (pointer === null) {
        pointer = e.pointerId;
        el.setPointerCapture(pointer);
        ptr(e, 2);
      }
      e.preventDefault();
      return;
    }
    if (k === 0) {
      if (e.button !== 0 || paused) return;
      const key = e.target.closest('.railKey');
      const rect = el.getBoundingClientRect(),
        x = (e.clientX - rect.x) / rect.width;
      const mask = key ? +key.dataset.mask : x < 0.28 ? LEFT : x > 0.72 ? RIGHT : JUMP;
      el.setPointerCapture(e.pointerId);
      touches.set(e.pointerId, mask);
      cartMask();
      e.preventDefault();
      return;
    }
    if (pointer !== null || e.button !== 0 || paused) return;
    pointer = e.pointerId;
    el.setPointerCapture(pointer);
    ptr(e, 1);
    e.preventDefault();
  });
  listen(el, 'pointermove', (e) => {
    if (
      pointer === e.pointerId &&
      (expedition || ['x', 'xy', 'y', 'aim', 'surf', 'lava', 'sled'].includes(a.input))
    )
      ptr(e, 2);
  });
  listen(el, 'pointerup', (e) => {
    if (k === 0) {
      touches.delete(e.pointerId);
      cartMask();
      return;
    }
    if (pointer !== e.pointerId) return;
    pointer = null;
    if (expedition || mountain || k === 2 || k === 9) return;
    if (['hold', 'aim', 'glide'].includes(a.input)) ptr(e, 0);
    else send(0);
  });
  listen(el, 'lostpointercapture', (e) => {
    if (pointer === e.pointerId && (k === 2 || k === 4)) {
      pointer = null;
      if (k === 4) send(0);
    }
    if (touches.delete(e.pointerId)) cartMask();
  });
  listen(el, 'pointercancel', () => {
    if (pointer !== null || touches.size) pause(true);
  });
  function discrete(code, press) {
    if (k === 11) {
      if (code === 'Space') send(press ? 1 : 0, 0, 0);
      return;
    }
    if (k === 12) {
      if (press) send(1, ['ArrowLeft', 'KeyA', 'ArrowDown', 'KeyS'].includes(code) ? 2 : 1, 0);
      return;
    }
    if (expedition) {
      if (press && (code === 'Space' || (k !== 17 && ['ArrowUp', 'KeyW'].includes(code)))) send(1, 0, 0);
      return;
    }
    if (mountain) {
      if (!press) return;
      if (['Space', 'ArrowUp', 'KeyW'].includes(code)) send(1, 0, 0);
      else if (k === 10 && ['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(code))
        laneChange(code === 'KeyA' || code === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (k === 0) return cartMask();
    if (k === 2 || k === 9) {
      if (press && code === 'Space') send(1);
      return;
    }
    if (
      code === 'Space' ||
      (k === 4 && (code === 'ArrowUp' || code === 'KeyW')) ||
      (a.input === 'tap' && ['KeyW', 'ArrowUp'].includes(code))
    )
      send(press ? 1 : 0);
    if (press && a.input === 'lanes' && ['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      send(1, code === 'KeyA' || code === 'ArrowLeft' ? 240 : 720, 270);
      send(0);
    }
  }
  listen(document, 'keydown', (e) => {
    if (paused || !buttons.includes(e.code)) return;
    e.preventDefault();
    if (!e.repeat) {
      keys.add(e.code);
      discrete(e.code, true);
    }
  });
  listen(document, 'keyup', (e) => {
    if (keys.delete(e.code)) discrete(e.code, false);
  });
  function pad(next) {
    if (done) return false;
    if (next[1] && !padKeys[1]) pause(!paused);
    if (paused) {
      padKeys = next;
      return true;
    }
    if (k === 0) {
      padKeys = next;
      cartMask();
      return true;
    }
    for (const [i, code] of [
      [0, 'Space'],
      [2, 'ArrowUp'],
      ...([2, 12].includes(k) ? [[3, 'ArrowDown']] : []),
      [4, 'ArrowLeft'],
      [5, 'ArrowRight'],
    ]) {
      if (!!next[i] !== !!padKeys[i]) discrete(code, next[i]);
    }
    padKeys = next;
    return true;
  }
  function poll() {
    if (k === 12) return;
    const pressed = (i, c, d) => !!padKeys[i] || keys.has(c) || keys.has(d);
    const dx = +pressed(5, 'ArrowRight', 'KeyD') - pressed(4, 'ArrowLeft', 'KeyA'),
      dy = +pressed(3, 'ArrowDown', 'KeyS') - pressed(2, 'ArrowUp', 'KeyW');
    if (expedition) {
      const vertical = k === 17 ? dy : 0;
      if (k !== 7 && (dx || vertical || s.byKey)) send(2, s.x + dx * 90, k === 17 ? s.y + vertical * 90 : 0);
      s.byKey = !!(dx || vertical);
      return;
    }
    if (k === 3) {
      if (dx || s.byKey) send(2, s.x + dx * 84, 0);
      s.byKey = !!dx;
      return;
    }
    if (k === 2) {
      const stroke = pointer !== null ? -1 : dy;
      if (stroke !== s.stroke) send(2, 195, (stroke + 1) * 270);
      return;
    }
    if (k === 9) {
      if (dx || dy || s.byKey) {
        send(2, s.x + dx * 83, (s.air ? 300 : s.y) + dy * 79);
      }
      s.byKey = !!(dx || dy);
      return;
    }
    if (k === 5 && !dx && s.usingArrows) {
      send(2, s.x, s.y);
      s.usingArrows = false;
    }
    if (k === 5 && dx) s.usingArrows = true;
    if ((dx || dy) && ['x', 'y', 'xy', 'aim'].includes(a.input)) {
      const rate = a.input === 'aim' ? 8 : k === 5 ? 62 : 15;
      const x = a.input === 'aim' ? aimX : s.x,
        y = a.input === 'aim' ? aimY : s.y;
      send(2, x + dx * rate, y + dy * rate);
    }
  }
  function pause(value = !paused) {
    if (done || value === paused) return;
    if (value) {
      cancelAnimationFrame(frame);
      pointer = null;
      keys.clear();
      pending = [];
      padKeys = [];
      if (k === 0) {
        touches.clear();
        padKeys = [];
        if (s.mask) send(2, 0, 0);
      }
      if (s.down && a.input !== 'aim') send(0);
    } else {
      prev = performance.now();
      accum = -1100;
      lastCue = -1;
      count.hidden = false;
      frame = requestAnimationFrame(tick);
    }
    paused = value;
    frameEl.classList.toggle('frozen', value);
    adventureMusic(
      k,
      value,
      k === 3
        ? Math.min(2, s.zone)
        : mountain || expedition || k === 11 || k === 12
          ? s.zone
          : k === 2
            ? reefZone(s.n)
            : k === 9
              ? surfStage(s.n)
              : k === 0
                ? cartStage(s.n)
                : k === 5
                  ? coconutRound(s.n)
                  : k === 4
                    ? gliderPhase(s.n)
                    : 0,
    );
    if (value && goalBox)
      goalBox.innerHTML = skillList(k, mastered | earned, earned & ~mastered, goalProgress(k, s));
    box.hidden = !value;
    get('pauseArc').disabled = value;
    if (value) get('goArc').focus();
    else document.activeElement?.blur();
  }
  listen(get('pauseArc'), 'click', () => pause(true));
  listen(get('goArc'), 'click', () => pause(false));
  if (expedition || mountain || [0, 2, 4, 5, 9, 11, 12].includes(k))
    listen(window, 'blur', () => pause(true));
  listen(document, 'visibilitychange', () => {
    if (document.hidden) pause(true);
  });
  listen(get('quitArc'), 'click', () => stop(true));
  function stop(quit) {
    if (done) return;
    done = true;
    buzz(0);
    abort.abort();
    cancelAnimationFrame(frame);
    box.hidden = true;
    adventureMusic(-1);
    count.textContent = quit ? 'Leaving…' : s.reason || 'Finish!';
    count.hidden = false;
    const save = () => finish(run, { inputs: quit ? [] : log, frames: s.n, seed: run.seed, quit });
    if (quit) save();
    else setTimeout(save, 690);
  }
  function render() {
    // Personal records are decorative. They never enter recorded input or affect the course.
    if (best > 0 && s.raw > best && !passedBest) {
      passedBest = true;
      if (k === 12) paint.event(s.n, { sound: 'pierRecord', x: 228, y: 370 });
      else {
        bestFlag.textContent = '★ Personal best';
        bestFlag.classList.add('won');
        if (calm) setTimeout(() => bestFlag.classList.remove('won'), 1600);
      }
      play(k === 12 ? 'pierRecord' : 'newBest');
      buzz([15, 35, 30]);
    }
    if (k === 11) paint.draw(s, catchBook);
    else if (k === 12) paint.draw(s, best);
    else paint.draw(s);
    if (liveStars) starFeedback();
    if (k === 11) {
      const caption = {
        aim: 'Tap or Space',
        cast: 'Wait…',
        bite: 'HOLD!',
        reel: reelPrompt(s),
        caught: 'Landed!',
        lost: s.loss,
      }[s.phase];
      if (tip.textContent !== caption) tip.textContent = caption;
      tip.classList.toggle('lit', s.phase === 'bite' || s.phase === 'caught');
      tip.classList.toggle('warning', s.phase === 'lost' || (s.phase === 'reel' && caption === 'Release!'));
    }
    if (k === 12) {
      const cue = pierCue(s),
        now = cue?.ready && !cue.safe;
      frameEl.dataset.pier = s.zone;
      for (const [i, key] of pierKeys.entries()) {
        key.classList.toggle('now', !!now && cue.o.cover === (i === 0));
        key.classList.toggle('used', i === 0 ? s.hidden : !!s.air);
      }
      const hint =
        s.n - s.stumbled < 31
          ? s.lastHit
          : now
            ? cue.action + ' now!'
            : cue && !cue.safe
              ? dockNames[cue.o.kind]
              : s.hidden
                ? 'Hidden!'
                : s.air
                  ? 'Airborne'
                  : s.shield
                    ? 'Shielded'
                    : s.n < 150
                      ? 'Tap when lit'
                      : pierZones[s.zone];
      if (tip.textContent !== hint) tip.textContent = hint;
      tip.classList.toggle('lit', !!now || s.shield);
      frameEl.classList.toggle('urgent', s.lives === 1);
      if (s.lives === 1 && lastTime !== Math.floor(s.t) && !(Math.floor(s.t) % 2)) {
        play('dockPulse');
        buzz([15, 100, 10]);
      }
    }
    if (mountain) {
      frameEl.dataset.altitude = s.zone;
      let hint,
        caption,
        now = false;
      if (k === 10) {
        const cue = sledCue(s),
          canSpin = spinWindow(s);
        now = !!(cue?.now && cue.kind === 'jump');
        caption = canSpin ? (s.spin ? '720°' : 'Spin') : s.air ? 'Air' : 'Jump';
        const keys = el.querySelectorAll('.railKey');
        for (const j of [0, 1])
          keys[j].classList.toggle(
            'now',
            !!(cue?.now && cue.kind === 'lane' && cue.lane > s.desired === (j === 1)),
          );
        hint = s.stun
          ? 'Recovering…'
          : now
            ? 'Jump now!'
            : canSpin
              ? s.spin
                ? 'Tap for 720°'
                : 'Tap to spin'
              : s.spin
                ? s.double
                  ? '720° spin'
                  : '360° spin'
                : s.boost
                  ? '+' + s.thrust + ' m/s boost'
                  : slopes[s.zone];
        now = now || !!canSpin;
      } else {
        const danger = canRescue(s);
        now = !!(s.second && !s.bounce && (danger || Math.abs(s.vz) < 3));
        caption = s.second ? 'Jump' : 'Used';
        jumpKey.classList.toggle('spent', !s.second);
        hint = danger
          ? 'Jump now!'
          : now
            ? 'Skip a ledge!'
            : s.shield
              ? 'Shielded'
              : s.streak >= 3
                ? s.streak < 8 && !(mastered & 2)
                  ? 'Centre ' + s.streak + '/8'
                  : 'Perfect ×' + s.streak
                : caldera[s.zone % caldera.length];
      }
      if (jumpKey.lastElementChild.textContent !== caption) jumpKey.lastElementChild.textContent = caption;
      jumpKey.classList.toggle('now', now);
      if (tip.textContent !== hint) tip.textContent = hint;
      tip.classList.toggle('lit', !!(now || s.boost || s.shield));
    }
    if (expedition) {
      frameEl.dataset.stage = s.zone;
      const warning =
        k === 6
          ? s.objects.some((o) => o.kind === 'bolt' && o.left > 0 && o.left < 27 && Math.abs(s.x - o.x) < 80)
            ? 'Move!'
            : 'Jump!'
          : k === 7
            ? 'Last orbit!'
            : k === 13
              ? 'Low fuel!'
              : k === 14
                ? 'Low air!'
                : 'Jump!';
      const caption =
        s.danger && !(k === 7 && s.aim)
          ? warning
          : k === 7
            ? s.jump
              ? 'In flight'
              : s.blocked
                ? 'Asteroid!'
                : s.perfectAim
                  ? 'Bullseye!'
                  : s.aim
                    ? 'Launch!'
                    : s.perfect + ' perfect'
            : k === 15
              ? s.hits + '/24 gates'
              : k === 17
                ? s.boost
                  ? 'Dashing!'
                  : s.lock
                    ? 'Dodge!'
                    : 'Dash ready'
                : k === 6
                  ? s.clears + ' cleared'
                  : s.boost
                    ? k === 14
                      ? 'Sonar!'
                      : 'Boosting!'
                    : routes[k][s.zone];
      if (tip.textContent !== caption) tip.textContent = caption;
      tip.classList.toggle('lit', !!(s.boost || s.aim || s.danger));
      if (special) {
        const left = s.lock && powerTime[k] > 60 ? (s.lock / 50).toFixed(1) + 's' : powers[k];
        if (special.lastElementChild.textContent !== left) special.lastElementChild.textContent = left;
        special.classList.toggle('spent', !!s.lock);
        special.classList.toggle('now', s.danger && !s.lock);
      }
      if (!a.seconds) {
        const urgent = k === 17 ? s.lives === 1 : s.danger;
        frameEl.classList.toggle('urgent', urgent);
        if (urgent && lastTime !== Math.floor(s.t)) {
          play('tick');
          buzz(22);
        }
      }
    }
    const pts = medalScore(k, s.raw);
    if (pts !== lastPts) {
      lastPts = pts;
      steps.forEach((node, i) => node.classList.toggle('filled', i < pts));
    }
    if (k === 0) {
      const cue = cueFor(s);
      for (const button of railKeys) {
        const m = +button.dataset.mask;
        const held = !!(s.mask & m);
        const warn = s.danger && held && (m === LEFT || m === RIGHT);
        button.classList.toggle('held', held);
        button.classList.toggle(
          'now',
          !!cue?.now && !cue.good && m === cue.action && (!s.air || cue.gate.dir) && !warn,
        );
        const steering = s.air && cue?.gate.dir && (m === LEFT || m === RIGHT);
        const possible = steering || (s.air && canTrick(s, m));
        const caption = warn
          ? 'Let go'
          : steering
            ? m === LEFT
              ? 'Left'
              : 'Right'
            : s.air
              ? possible
                ? m === DUCK
                  ? 'Tuck'
                  : m === JUMP
                    ? 'Flip'
                    : 'Roll'
                : 'Land'
              : m === JUMP
                ? 'Jump'
                : m === DUCK
                  ? cue?.gate.dir && cue.now
                    ? 'Grind'
                    : 'Duck'
                  : m === LEFT
                    ? 'Left'
                    : 'Right';
        const txt = button.lastElementChild;
        if (txt.textContent !== caption) txt.textContent = caption;
        button.classList.toggle('late', !!(warn || (s.air && !possible)));
      }
      const caption = !s.lives
        ? 'Out of hearts'
        : s.n - s.hurtAt < 25
          ? 'Recovering…'
          : s.danger
            ? 'Release to balance'
            : s.air && cue?.gate.dir
              ? 'Hold to bank · Tap to roll'
              : s.air
                ? spaceFor(s) >= 13
                  ? 'Mix your tricks'
                  : 'Let it land'
                : cue?.gate.dir && cue.now
                  ? 'Aim for green'
                  : s.grinding
                    ? 'Grind ×' + s.grinds
                    : s.links
                      ? s.links + ' linked'
                      : 'Jump to trick';
      if (tip.textContent !== caption) tip.textContent = caption;
      tip.classList.toggle('lit', !!s.grinding || !!s.links);
      frameEl.dataset.shaft = cartStage(s.n);
    }
    if (k === 2) {
      const key = get('railKey'),
        zone = reefZone(s.n);
      key.classList.toggle('charging', !!s.reload);
      key.style.setProperty('--refill', 100 * (1 - s.reload / reefCharge) + '%');
      const incoming =
        !s.stun &&
        !s.reload &&
        !s.dash &&
        s.objects.some(
          (o) => o.bad && !o.done && o.x > s.x && o.x < s.x + o.rx + 101 && Math.abs(s.y - o.y) < o.ry,
        );
      key.classList.toggle('now', incoming);
      const cap = s.dash ? 'Go!' : s.reload ? Math.ceil(s.reload / 50) + 's' : 'Dash';
      if (key.lastElementChild.textContent !== cap) key.lastElementChild.textContent = cap;
      const text = !s.lives
        ? 'Out of hearts'
        : s.stun
          ? s.sting
          : s.dash
            ? 'Shielded!'
            : incoming
              ? 'Dash now!'
              : s.chain >= 5
                ? 'Streak ' + s.chain + ' · ×' + (s.chain >= 10 ? 3 : 2)
                : s.n < 165
                  ? 'Hold to rise'
                  : reefZones[zone];
      if (tip.textContent !== text) tip.textContent = text;
      tip.classList.toggle('lit', !!s.dash || s.chain >= 5);
      frameEl.dataset.reef = zone;
    }
    if (k === 9) {
      const key = get('railKey');
      const late = s.air > 0 && s.air >= surfAir - spinTicks;
      const next = s.rot
        ? 'Spin'
        : s.rotations >= 2
          ? 'Land'
          : late
            ? 'Late!'
            : s.rotations
              ? 'Double'
              : 'Trick';
      const caption = s.air ? next : 'Jump';
      if (key.lastElementChild.textContent !== caption) key.lastElementChild.textContent = caption;
      const threat = s.sharks.find((o) => o.warn <= s.n && s.n <= o.at + 6);
      const holding = threat && Math.abs(s.x - threat.x) < threat.range;
      key.classList.toggle('now', !!holding && !s.air && threat.at - s.n <= 41);
      key.classList.toggle('late', !!late && !s.rot && s.rotations < 2);
      const prompt = !s.lives
        ? 'Out of hearts'
        : s.stun
          ? 'Paddle out…'
          : s.foam
            ? 'Move right!'
            : s.rot
              ? s.rot.name
              : s.air
                ? late || s.rotations >= 2
                  ? 'Let it land'
                  : 'Tap for a trick'
                : holding
                  ? 'Dodge or jump!'
                  : s.barrel
                    ? s.tube >= 50 && !s.tubeTricks && !(mastered & 4)
                      ? 'Jump + trick!'
                      : 'Barrel · ' + (s.tube / 50).toFixed(1) + 's'
                    : 'Carve into the curl';
      if (tip.textContent !== prompt) tip.textContent = prompt;
      tip.classList.toggle('lit', s.barrel);
      frameEl.dataset.swell = surfStage(s.n);
    }
    const raw = k === 5 ? s.raw + ' delivered' : displayScore(k, s.raw);
    if (k === 4) {
      const h = s.hazards.find((o) => o.cross >= s.n && o.cross - s.n < 33 && !o.hit);
      const caption = s.stun
        ? 'Recovering…'
        : h && !s.objects.some((o) => !o.done && o.cross < h.cross)
          ? h.kind === 'coil'
            ? 'Thread the gap'
            : h.kind === 'kite'
              ? 'Dodge the kite'
              : h.dir > 0
                ? 'Fly below'
                : 'Fly above'
          : s.misses
            ? '1 miss'
            : s.chain
              ? s.centerChain >= 2 && s.centerChain <= 4 && !(mastered & 2)
                ? 'Centre ' + s.centerChain + '/4'
                : 'Streak ×' + s.chain
              : s.down
                ? 'Release to dive'
                : 'Hold to climb';
      if (tip.textContent !== caption) tip.textContent = caption;
      tip.classList.toggle('lit', s.chain >= heartChain);
      tip.classList.toggle('warning', !!s.misses || !!s.stun || !!h);
      frameEl.dataset.sky = gliderPhase(s.n);
    }
    if (k === 5) {
      const caption = s.stun
        ? s.lostLoad
          ? 'Spilled!'
          : 'Ouch!'
        : s.cargo === capacity || (s.cargo && s.limit - s.n <= 194)
          ? s.cargo === capacity
            ? 'Full! Go left'
            : 'Deliver left!'
          : s.cargo + ' / ' + capacity + ' in basket';
      if (tip.textContent !== caption) tip.textContent = caption;
      tip.classList.toggle('heavy', s.cargo === capacity || !!s.stun);
    }
    if (raw !== score.textContent) {
      score.textContent = raw;
      if (
        !calm &&
        s.n > 0 &&
        s.fx.some((e) => e.sound && e.sound !== 'tick') &&
        !score.getAnimations?.().length
      )
        score.animate?.([{ scale: '1.09' }, { scale: '1' }], { duration: 155 });
    }
    if (s.lives >= 0) {
      const hearts = '♥'.repeat(s.lives) + '♡'.repeat(livesPerRun - s.lives);
      if (lives.textContent !== hearts) {
        lives.textContent = hearts;
        lives.setAttribute('aria-label', s.lives + (s.lives === 1 ? ' heart left' : ' hearts left'));
        if (s.lives < livesPerRun && !calm)
          lives.animate([{ scale: '1.26', color: '#fff' }, { scale: '1' }], { duration: 360 });
      }
    }
    if (k === 3) {
      frameEl.classList.toggle('urgent', !!s.nearLava);
      return;
    }
    const seconds = a.seconds ? Math.ceil((s.limit - s.n) / 50) : Math.floor(s.t);
    if (a.seconds) timeBar.style.transform = 'scaleX(' + Math.max(0, 1 - s.n / s.limit) + ')';
    if (lastTime !== seconds) {
      lastTime = seconds;
      clock.textContent = seconds + 's';
      if (a.seconds && (expedition || mountain || k === 11 || k === 4 || k === 0 || k === 2 || k === 9))
        frameEl.classList.toggle('urgent', seconds <= 5 && seconds > 0);
      const danger = !!a.seconds && seconds <= 10;
      clock.classList.toggle('last', danger);
      frameEl.classList.toggle('closing', danger);
      if (danger && seconds > 0) {
        play(seconds <= 5 ? 'alarm' : 'tick');
        if (seconds <= 5) buzz(seconds <= 3 ? [30, 30, 30] : 25);
        if (!calm)
          clock.animate(
            [
              { translate: '0 0', scale: 1 },
              { translate: '-3px 0', scale: 1.21 },
              { translate: '4px 0' },
              { translate: '-3px -1px' },
              { translate: '0 0', scale: 1 },
            ],
            { duration: 320 },
          );
      }
    }
  }
  function tick(now) {
    const dt = Math.min(250, Math.max(0, now - prev));
    prev = now;
    accum += dt;
    if (accum < 0) {
      const cue = Math.floor(-accum / 420);
      if (cue !== lastCue) {
        lastCue = cue;
        count.textContent = cue || 'Go!';
        countdown(cue);
        if (!calm)
          count.animate?.(
            [
              { transform: 'scale(.8)', opacity: 0.4 },
              { transform: 'scale(1.08)', opacity: 1 },
              { transform: 'scale(1)' },
            ],
            { duration: 220 },
          );
      }
    } else if (!count.hidden) count.hidden = true;
    let dirty = false;
    while (accum >= stepMs && !s.ended) {
      poll();
      for (const e of pending) {
        log.push(e);
        control(s, e);
      }
      pending = [];
      step(s);
      for (const g of ghosts) if (!g.cpu) ghostStep(g, step, control);
      dirty = true;
      accum -= stepMs;
      paint.event(s.n);
      for (const e of s.fx) {
        paint.event(s.n, e);
        feedback(e);
      }
    }
    if (dirty) render();
    if (s.ended) stop(false);
    else frame = requestAnimationFrame(tick);
  }
  render();
  frame = requestAnimationFrame(tick);
  return { pause, pad, paused: () => paused };
}
