import { searchMs, invitation } from './multiplayer.js';
import { searchScene, updateSearch, matchReveal } from './matchmaking.js';
import { testIsland } from './cloud.js';
import { protocol } from './protocol.js';
import { createGame, step, control } from './arcade.js';
import { brushes } from './arcadeArt.js';
import { adventures } from './adventures.js';
import { skillMask, stars, skillList, goalProgress } from './skillStars.js';
import { adventureMusic, play, audio, toggle, buzz } from './sound.js';
import { travelPet } from './poses.js';
import { dragons } from './catalog.js';
import { lagoon } from './splashArt.js';
import {
  available,
  bays,
  rivals,
  team,
  seat,
  round,
  wind,
  shells,
  turnTicks,
  fleet,
  resolveThrow,
} from './splash.js';

const bound = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const storageKey = testIsland ? 'hatchvale:raft-test-seat' : 'hatchvale:raft-seat';
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
const guest = (k, name) => ({ pet: { k, l: 10 }, name: name || dragons[k].name });
const badge = (pet) => `<span class="esFace">${travelPet(pet)}</span>`;
const sceneCanvas = `<canvas width="960" height="540" aria-hidden="true"></canvas>`;
const eggIcon = (i) =>
  `<svg aria-hidden="true" viewBox="0 0 56 55"><path fill="${shells[i].color}" stroke="#262449" stroke-width="3" d="M8 33C8 20 18 3 28 3S48 21 48 33a20 20 0 0 1-40 0Z"/><path d="M16 26Q18 17 24 13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${
    [
      '<circle cx="35" cy="22" r="6" fill="#ff8d41"/><circle cx="23" cy="38" r="8" fill="#10bbbf"/>',
      '<g fill="white"><circle cx="29" cy="21" r="5"/><circle cx="19" cy="35" r="5"/><circle cx="37" cy="35" r="5"/></g>',
      '<path d="M28 17l12 5v8q-1 9-12 14-11-5-12-14v-8z" fill="white" stroke="#188dbc" stroke-width="3"/>',
      '<path d="M29 12l-12 19h9l-3 13 16-21h-10l4-11z" fill="#fff58b" stroke="#c34429" stroke-width="2"/>',
    ][i]
  }</svg>`;
const button = (key, label, extra = '', disabled = false) =>
  `<button type="button" data-es="${key}" class="${extra}" ${disabled ? 'disabled' : ''}>${label}</button>`;
function options(key, labels, index) {
  return `<div class="esOptions">${labels.map((s, i) => `<button data-es="${key}:${i}" aria-pressed="${i === index}">${s}</button>`).join('')}</div>`;
}
function storedSeat() {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey));
  } catch {
    return null;
  }
}
function saveSeat(r) {
  try {
    if (r) sessionStorage.setItem(storageKey, JSON.stringify(r));
    else sessionStorage.removeItem(storageKey);
  } catch {}
}
const names = ['Blue', 'Coral'];
const defaults = () => ({ power: 65, angle: 41, egg: 0 });
const format = (seats) => (seats === 4 ? '2 vs 2' : '1 vs 1');
export function splashPlay({
  stageView,
  keeper,
  pets,
  id,
  mode = 0,
  visitor = false,
  invite = null,
  run,
  mastered,
  best,
  bonus,
  remaining,
  begin,
  finish,
  exit,
  toast,
}) {
  const abort = new AbortController(),
    listen = (node, event, fn) => node.addEventListener(event, fn, { signal: abort.signal });
  const calm = document.body.classList.contains('calm');
  stageView('<section class="esRoot" aria-label="Egg Splash"></section>');
  const root = document.querySelector('.esRoot'),
    get = (sel) => root.querySelector(sel);
  let index = Math.max(
      0,
      pets.findIndex((q) => q.id === id),
    ),
    cpu = run?.cpu ?? 1,
    bay = run?.bay ?? 0,
    size = invite?.size || 2,
    friendRoom = !!invite,
    other = 25;
  let screen = 'lobby',
    frozen = false,
    alive = true,
    saving = false,
    frame,
    start = performance.now(),
    previous = start,
    drift = 0;
  let field,
    art,
    front,
    nodes,
    players = [],
    aim = defaults(),
    prefs,
    finger,
    pad = [],
    padAt = 0;
  let sim,
    local,
    localTurn,
    localAt,
    ticks,
    entries = [],
    room = null,
    stamp = 0,
    activeSeat,
    fxTurn,
    fxAge,
    shownTurn,
    visibleKey,
    urgent = -1;
  let request = null,
    requestId = 0,
    nextPoll = 0,
    reconnecting = false,
    credentials = null;
  const pet = () => pets[index],
    your = () => ({ name: pet().name, pet: pet() });
  const serverTime = () => Date.now() + stamp;
  function teardown() {
    buzz(0);
    alive = false;
    abort.abort();
    cancelAnimationFrame(frame);
    request?.abort();
    adventureMusic(-1);
  }
  function leave() {
    teardown();
    exit(pet().id);
  }
  function makeArt() {
    field = get('.esField');
    art = lagoon(field.querySelector('canvas').getContext('2d'), brushes, calm);
    nodes = [...field.querySelectorAll('.esPilot')];
    front = field.querySelector('.esFront')?.getContext('2d');
  }
  function intro() {
    const pick = mode === 0 ? [19, 25, 20][cpu] : other;
    return `<div class="esField esDemo">${sceneCanvas}
    <div class="esPilot">${travelPet(pet())}</div><div class="esPilot">${travelPet(guest(pick).pet)}</div>
    <div class="esBay">${button('prev', '‹', 'esArrow')}<span>${bays[bay]}</span>${button('next', '›', 'esArrow')}</div>
   </div>`;
  }
  function lobby() {
    screen = 'lobby';
    frozen = false;
    room = null;
    reconnecting = false;
    adventureMusic(-1);
    const saved = !visitor && storedSeat(),
      boost = bonus(pet());
    root.innerHTML = `<div class="esHarbour"><div class="esTitle">${button('back', '‹ Back', 'esSmall')}<h1>Egg <em>Splash!</em></h1>${button('help', 'How to play', 'esSmall')}</div>
    <div class="esChoose">
     <div class="esPreview">${intro()}
      <div class="esPicker">${button('petPrev', '‹', 'esArrow', pets.length === 1)}
        ${badge(pet())}<span><strong>${esc(pet().name)}</strong><small>${visitor ? 'Guest' : mode === 0 ? '+' + boost + '% coin bonus' : 'Your pet'}</small></span>
        ${button('petNext', '›', 'esArrow', pets.length === 1)}</div>
     </div>
     <div class="esPanel">
      ${visitor ? options('guestmode', ['Vs CPU', 'Local'], mode / 2) : options('mode', ['Vs CPU', 'Online', 'Local'], mode)}
      ${
        mode === 0
          ? `<div class="esSelect"><h2>Choose your rival</h2>
       <div class="esRivals">${rivals.map((name, i) => `<button aria-pressed="${cpu === i}" data-es="cpu:${i}">${badge(guest([19, 25, 20][i]).pet)}${name}</button>`).join('')}</div></div>
       <div class="esStack">
        ${remaining ? button('paid', 'Play for coins  ·  ' + remaining + ' left', 'esGold') : ''}
        ${button('free', 'Free practice', remaining ? 'esAqua' : 'esGold')}
       </div>`
          : `<div class="esSelect">${options('size', ['1 vs 1', '2 vs 2'], +(size === 4))}</div>
        ${
          mode === 1
            ? `<div class="esStack">${
                friendRoom
                  ? button('host', 'Host room', 'esGold') +
                    `<div class="esJoin"><input aria-label="Room code" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="Room code" value="${invite?.code || ''}">${button('join', 'Join', 'esAqua')}</div>` +
                    button('friendRoom', '‹ Back to online', 'esSmall')
                  : button('quick', 'Find a player', 'esGold') +
                    button('friendRoom', 'Play a friend', 'esAqua') +
                    (saved ? button('rejoin', 'Rejoin ' + esc(saved.code), 'esSmall') : '')
              }</div>
          <small>${friendRoom ? 'Share the link or enter a friend’s code.' : `CPU fills open spots after ${searchMs / 1000} seconds.`}</small>`
            : `<div class="esPicker">${button('guestPrev', '‹', 'esArrow')}${badge(guest(other).pet)}<span>Player 2<small>${esc(dragons[other].name)}</small></span>${button('guestNext', '›', 'esArrow')}</div>
          ${button('shared', 'Start local match', 'esGold')}<small>Pass this device after each turn.</small>`
        }`
      }
     </div></div>
    <div class="esBottom">${mode === 0 ? `${stars(mastered, '')} ${button('goals', 'Goals', 'esSmall')} <b>Best · ${best || 0} pts</b>` : 'Friendly matches · Equal stats · No entry fee or coin rewards'}</div></div>`;
    makeArt();
  }
  function sheet(title, content) {
    get('.esShade')?.remove();
    root.insertAdjacentHTML(
      'beforeend',
      `<div class="esShade"><div role="dialog" aria-label="${title}" class="esPanel esSheet"><h2>${title}</h2>${content}</div></div>`,
    );
  }
  function help() {
    sheet(
      'How to play',
      `<p>Drag up for a higher arc and towards your rival for power. Watch the wind, then tap <b>Throw</b>. Use arrows and Space on a keyboard. Press 1–4 to switch eggs.</p>
    <div class="esLegend">${shells.map((e, j) => `<span>${eggIcon(j)}<b>${e.name}</b> ${e.tip}</span>`).join('')}</div>
    <p>Each heart holds two health points. Specials are single-use. Comet unlocks in round 3. Pop a balloon to refill Trio or Bubble, or gain a guard point.</p>
    <p>Sink the other raft or finish with more health. Direct hits break ties. Two missed turns in a row lose the match.</p>${button('dismiss', 'Got it', 'esGold')}`,
    );
  }
  function openCrew() {
    const crew = [your(), guest(other, 'Player 2')];
    if (size === 4) crew.push(guest(24, 'Player 3'), guest(16, 'Player 4'));
    local = fleet(random(), bay, size);
    localAt = 0;
    localTurn = null;
    ticks = 0;
    mount(crew);
  }
  function cpuMatch(r) {
    run = r;
    cpu = r.cpu;
    bay = r.bay;
    mode = 0;
    entries = [];
    sim = createGame(r);
    mount([your(), guest([19, 25, 20][cpu], rivals[cpu])]);
  }
  async function solo(free) {
    if (saving) return;
    saving = true;
    root.classList.add('esWait');
    const r = await begin(pet().id, cpu, bay, free);
    saving = false;
    root.classList.remove('esWait');
    if (alive && r) cpuMatch(r);
  }
  function waiting() {
    screen = 'waiting';
    if (room.searching) {
      root.innerHTML = searchScene(
        'Egg Splash · ' + format(room.size),
        room.players,
        room.size,
        room.me,
        button('leave', 'Cancel', 'esSmall'),
      );
      return;
    }
    root.innerHTML = `<div class="esPanel esWaiting"><h2>${format(room.size)} · ${bays[room.bay]}</h2>
  <small>Invite friends by link or room code</small><strong class="esCode">${room.code}</strong>
  <div class="esCrew">${Array.from({ length: room.size }, (_, i) => `<span>${room.players[i] ? badge(room.players[i].pet) : '<b>?</b>'}${room.players[i] ? esc(room.players[i].name) : 'Waiting…'}</span>`).join('')}</div>
  <small class="esNetwork">${room.players.length + ' / ' + room.size + ' ready · Starts when full'}</small>
  <div class="esRow">${button('leave', 'Leave room', 'esSmall')}${button('copy', 'Copy code', 'esAqua')}${button('invite', 'Copy invite link', 'esGold')}</div></div>`;
  }
  function accept(r) {
    const old = room;
    room = r;
    stamp = r.now - Date.now();
    bay = room.bay;
    size = room.size;
    credentials.code = r.code;
    saveSeat(credentials);
    if (!r.b) {
      if (
        screen !== 'waiting' ||
        old?.me !== r.me ||
        JSON.stringify(old.players) !== JSON.stringify(r.players)
      )
        waiting();
      if (r.searching) updateSearch(root, r.searchUntil - r.now, r.players.length, r.size);
      return;
    }
    if (!old?.b || old.game !== r.game) {
      mount(r.players);
      if (!old?.b) matchReveal(root, r.players, r.me, Math.min(980, r.ready - r.now - 190));
    } else if (
      screen === 'end' &&
      (r.votes.length !== old.votes.length || r.players.some((p, i) => !!p.left !== !!old.players[i]?.left))
    )
      results(r.b);
    if (r.last && (!old?.last || r.last.at !== old.last.at))
      localTurn = resolveThrow(r.last.before, r.last.move);
    if (!r.last) localTurn = null;
  }
  async function network(kind, extra = {}) {
    if (!alive || saving || (kind === 'poll' && request)) return;
    const poll = kind === 'poll';
    if (!poll) {
      request?.abort();
      saving = true;
      root.classList.add('esWait');
    }
    const req = (request = new AbortController()),
      sequence = ++requestId,
      timer = setTimeout(() => req.abort(), 8000);
    try {
      const res = await fetch('/api/game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Hatchvale': 'play' },
        body: JSON.stringify({
          op: 'splash',
          protocol,
          keeper,
          kind: kind === 'resume' ? 'poll' : kind,
          ...credentials,
          ...extra,
          playtest: testIsland,
        }),
        signal: req.signal,
      });
      const data = await res.json();
      if (!alive || sequence !== requestId) return;
      if (!res.ok) {
        if (res.status >= 500) throw Error();
        if (/expired|no longer active/.test(data.error)) {
          saveSeat(null);
          lobby();
        }
        if (data.error === 'Room already full.') saveSeat(null);
        toast(data.error || 'Could not enter that room.');
        return;
      }
      reconnecting = false;
      if (data.room) accept(data.room);
      else {
        saveSeat(null);
        lobby();
      }
    } catch {
      if (alive && sequence === requestId) {
        if (room) {
          reconnecting = true;
          if (screen === 'waiting') get('.esNetwork').textContent = 'Reconnecting…';
          if (kind === 'leave') {
            saveSeat(null);
            lobby();
            toast('Disconnected. Your seat will expire.');
          }
        } else toast('Connection interrupted. Try again.');
      }
    } finally {
      clearTimeout(timer);
      if (sequence === requestId) {
        request = null;
        saving = false;
        root.classList.remove('esWait');
        nextPoll = Date.now() + (poll ? 920 : 350);
      }
    }
  }
  function rooms(kind) {
    if (kind === 'rejoin') {
      credentials = storedSeat();
      if (credentials) network('resume');
      return;
    }
    const code = kind === 'join' ? get('input').value.trim().toUpperCase() : '';
    if (kind === 'join' && !/^[A-Z2-9]{6}$/.test(code)) return toast('Enter a six-character room code.');
    credentials = { key: token(), code };
    network(kind === 'quick' ? (size === 4 ? 'crew' : 'quick') : kind === 'join' ? 'join' : 'create', {
      pet: pet().id,
      bay,
      size,
    });
  }
  function mount(crew) {
    screen = 'battle';
    frozen = false;
    players = crew;
    shownTurn = -1;
    visibleKey = '';
    fxTurn = null;
    fxAge = -1;
    urgent = -1;
    drift = 0;
    previous = performance.now();
    activeSeat = -1;
    finger = null;
    prefs = crew.map(() => defaults());
    root.innerHTML = `<div class="esGame">
    <div class="esField">${sceneCanvas}${crew.map((p) => `<div class="esPilot">${travelPet(p.pet)}</div>`).join('')}<canvas class="esFront" width="960" height="540"></canvas></div>
    <div class="esHUD"><div class="esStatus esBlue"></div><div class="esInfo"><span class="esTurn"></span><span class="esWind"></span></div><div class="esStatus esRed"></div>
     <button class="esStop" data-es="pause" aria-label="Match menu"><span aria-hidden="true"></span></button></div>
    <div class="esClock" role="timer"></div>
    <div class="esTip"></div>
    <div class="esDock">
     <div class="esEggs">${shells.map((e, i) => `<button data-es="egg:${i}" aria-label="${e.name}" title="${e.tip}">${eggIcon(i)}<span>${e.name}</span></button>`).join('')}</div>
     <div class="esGauges">${[
       ['angle', 'Angle', 14, 63],
       ['power', 'Power', 25, 100],
     ]
       .map(
         ([k, n, a, z]) =>
           `<label>${n}<input type="range" aria-label="${n}" data-gauge="${k}" min="${a}" max="${z}"><output></output></label>`,
       )
       .join('')}</div>
     ${button('throw', 'Throw!', 'esThrow esGold')}
    </div></div>`;
    makeArt();
    adventureMusic(16);
    play('bayStart');
  }

  function status() {
    const online = mode === 1,
      solo = mode === 0;
    const b = online ? room.b : solo ? sim.duel : local;
    const n = online ? serverTime() / 20 : solo ? sim.n : ticks;
    const at = online ? room.ready / 20 : solo ? sim.at : localAt;
    const anim = solo ? sim.turnLog : localTurn;
    const age = anim ? n - at + anim.duration : 0;
    const turn = n < at ? anim : null;
    const who = seat(b),
      mine = online ? room.me === who : solo ? who === 0 : true;
    const can = mine && n >= at && b.wins === null && n < at + turnTicks;
    return { b, n, at, age, turn, who, mine, can };
  }
  function localMove(move) {
    localTurn = resolveThrow(local, move);
    local = localTurn.b;
    localAt = ticks + localTurn.duration;
  }
  function send() {
    if (screen !== 'battle' || frozen || saving || get('.esShade')) return;
    const { b, can, who } = status();
    if (!can || who !== activeSeat || !available(b, aim.egg)) return;
    const move = { power: aim.power, angle: aim.angle, egg: aim.egg };
    if (mode === 1) network('throw', { move, turn: b.turn, game: room.game });
    else if (mode === 2) localMove(move);
    else if (!sim.command) {
      const entry = [sim.n, 1, 100 * move.egg + move.angle, move.power];
      control(sim, entry);
      entries.push(entry);
    }
  }
  function editable() {
    if (screen !== 'battle' || frozen || saving || get('.esShade')) return false;
    const { can, who } = status();
    return can && who === activeSeat;
  }
  function setAim(angle, power) {
    if (!editable()) return;
    aim.angle = bound(Math.round(angle), 14, 63);
    aim.power = bound(Math.round(power), 25, 100);
  }
  function chooseEgg(i) {
    if (!editable()) return;
    const { b } = status();
    if (!available(b, i)) return;
    aim.egg = i;
    play('eggSwap', i);
    buzz(12);
  }
  function animateThrow(turn, age) {
    if (turn !== fxTurn) {
      fxTurn = turn;
      fxAge = -1;
    }
    const triggered = (at) => at > fxAge && at <= age && age - at < 24;
    const shot = turn.shot;
    if (triggered(0)) {
      play(shot ? 'eggFly' : 'low', turn.move?.egg || 0);
      buzz(18);
    }
    if (shot) {
      if (turn.move.egg === 1 && triggered(28)) play('eggSplit');
      if (shot.reward && triggered(shot.reward.i)) play('eggPrize');
      if (shot.wall && triggered(shot.wall.i)) play('eggCrate');
      if (shot.impact && triggered(shot.impact.i)) {
        play(shot.blocked ? 'eggBlock' : 'eggHit', shot.damage);
        buzz(shot.direct ? [35, 36, 60] : 23);
        if (!calm)
          field.animate([{ translate: '-4px 2px' }, { translate: '4px -2px' }, { translate: '0 0' }], {
            duration: 230,
          });
        if (turn.b.hp[1 - team(turn.before)] === 0) play('eggDip');
      }
      if (shot.tracks.some((x) => x.kind === 'splash' && triggered(x.i))) play('eggDip');
    }
    fxAge = age;
  }
  function hearts(hp, max) {
    return Array.from(
      { length: max / 2 },
      (_, i) => `<i style="--hp:${bound(hp - 2 * i, 0, 2) * 50}%">♥</i>`,
    ).join('');
  }
  function refreshHUD(st) {
    const { b, who, can, turn, n, at, age } = st;
    const seconds = turn ? 0 : bound(Math.ceil((at + turnTicks - n) / 50), 0, 25);
    const measure = turn && (!turn.shot || age < (turn.shot.impact?.i ?? turn.shot.last)) ? turn.before : b;
    const display = turn?.before || b,
      active = seat(display);
    const shot = turn?.shot,
      watching = !can || saving || !!get('.esShade');
    const key = [
      measure.turn,
      active,
      !!turn,
      n < at,
      can,
      saving,
      aim.angle,
      aim.power,
      aim.egg,
      reconnecting,
      watching,
      st.mine,
    ].join('-');
    if (key !== visibleKey) {
      visibleKey = key;
      for (let side = 0; side < 2; side++) {
        const name = players
          .map((p, i) =>
            i % 2 === side
              ? (i === active && players.length > 2 ? '▶ ' : '') +
                (mode === 1 && i === room.me ? 'You' : esc(p.name))
              : '',
          )
          .filter(Boolean)
          .join(' + ');
        const box = get(side ? '.esRed' : '.esBlue');
        box.classList.toggle('esOn', active % 2 === side);
        box.innerHTML = `<b>${name}</b><div class="esHearts" aria-label="${measure.hp[side]} health">${hearts(measure.hp[side], measure.max)}${measure.guard[side] ? '<em>+' + measure.guard[side] + '</em>' : ''}</div>`;
      }
      const w = wind(display),
        text = turn
          ? !shot
            ? 'Time’s up'
            : names[active % 2] + ' throws'
          : n < at
            ? 'Get ready!'
            : mode === 2
              ? 'Player ' + (active + 1)
              : st.mine
                ? 'Your turn'
                : mode === 0 || players[active]?.cpu
                  ? 'CPU aiming…'
                  : 'Their turn';
      get('.esTurn').textContent = reconnecting ? 'Reconnecting…' : text;
      get('.esWind').textContent =
        `${round(display)} / ${b.limit / 2}  ·  ${w ? (w > 0 ? 'Wind → ' : 'Wind ← ') + Math.abs(w) : 'Calm'}`;
      const tip = get('.esTip');
      tip.textContent = turn
        ? shot
          ? shells[turn.move.egg].name
          : 'Turn skipped'
        : !can
          ? mode === 1
            ? room.players.some((p) => p.cpu)
              ? 'CPU match'
              : 'Room ' + room.code
            : 'Watch the wind'
          : aim.egg === 0 && b.turn < 2
            ? 'Drag to aim · Tap Throw'
            : shells[aim.egg].tip;
      for (const [i, node] of [...root.querySelectorAll('.esEggs button')].entries()) {
        node.setAttribute('aria-pressed', String(aim.egg === i));
        node.disabled = watching || !available(display, i);
        node.lastChild.textContent =
          i === 3 && round(display) < 3
            ? 'R3'
            : i !== 0 && !display.stock[team(display)][i]
              ? 'Used'
              : shells[i].name;
      }
      get('.esThrow').disabled = watching;
      get('.esThrow').textContent = saving ? '…' : turn ? '•••' : can ? 'Throw!' : 'Wait';
      for (const input of root.querySelectorAll('[data-gauge]')) {
        input.disabled = watching;
        const k = input.dataset.gauge;
        const value = turn?.move?.[k] ?? aim[k];
        input.value = value;
        input.nextElementSibling.textContent = value + (k === 'angle' ? '°' : '%');
      }
    }
    const clock = get('.esClock');
    const value = turn ? '' : seconds + 's';
    if (clock.textContent !== value) clock.textContent = value;
    clock.hidden = !!turn || n < at;
    const danger = can && seconds > 0 && seconds <= 5;
    if (danger && urgent !== seconds) {
      urgent = seconds;
      play(seconds <= 2 ? 'alarm' : 'tick');
      buzz(seconds <= 2 ? [30, 36, 28] : 15);
    }
    clock.classList.toggle('esHot', danger);
  }
  function renderBattle(now) {
    const st = status(),
      { b, n, at, age, turn, can, who } = st;
    if (b.wins !== null && n >= at) {
      if (mode === 0 && !sim.ended) return;
      results(b);
      return;
    }
    if (!turn && shownTurn !== b.turn) {
      shownTurn = b.turn;
      activeSeat = who;
      finger = null;
      urgent = -1;
      aim = prefs[who];
      aim.egg = 0;
      if (b.turn) play('eggTurn');
      adventureMusic(16, false, Math.min(...b.hp) <= 2 ? 2 : round(b) >= 3 ? 1 : 0);
    }
    if (turn) animateThrow(turn, age);
    refreshHUD(st);
    const moving = turn && turn.shot && !calm && age < turn.shot.last;
    const z = moving ? Math.sin((age / turn.shot.last) * Math.PI) : 0;
    field.style.transform = z ? 'scale(' + (1 + 0.056 * z) + ')' : '';
    const guide = can ? { ...aim, preview: mode === 0 && cpu === 0 ? 1.29 : 0.92 } : null;
    art.draw(
      b,
      nodes,
      now / 1000,
      guide,
      turn,
      age,
      front,
      mode === 0 && (mastered | skillMask(16, sim)) === 7,
    );
  }
  function results(b) {
    screen = 'end';
    frozen = false;
    const won = mode === 0 ? b.wins === 0 : mode === 1 ? b.wins === room.me % 2 : b.wins !== -1;
    const title =
      b.wins < 0 ? 'A draw!' : mode === 0 ? (won ? 'Victory!' : 'Defeat') : names[b.wins] + ' wins!';
    if (mode === 0) {
      const payload = { seed: run.seed, frames: sim.n, inputs: entries };
      teardown();
      finish(run, payload);
      return;
    }
    const online = mode === 1,
      voted = online && room.votes.includes(room.me),
      gone = online && room.players.some((p) => p.left);
    if (!get('.esShade')) {
      play(won ? 'eggWin' : 'low');
      buzz([32, 52, 44]);
    }
    adventureMusic(-1);
    sheet(
      title,
      `<p>${esc(b.reason)}</p><div class="esRow">${names.map((name, j) => `<div class="esResult">${badge(players[j].pet)}<b>${name}</b><span>${b.hp[j]} health · ${b.direct[j]} direct</span></div>`).join('')}</div>
  ${button('again', online ? (gone ? 'Crew left' : (voted ? 'Ready' : 'Rematch') + ' · ' + room.votes.length + '/' + room.size) : 'Rematch', 'esGold', voted || gone)}
  ${button('leave', 'Back to Egg Splash', 'esSmall')}`,
    );
  }
  function pause() {
    if (!alive || saving) return;
    if (screen === 'end') return exitRoom();
    if (get('.esShade')) {
      dismiss();
      return;
    }
    if (screen === 'lobby') return leave();
    if (screen === 'waiting') return exitRoom();
    if (screen !== 'battle') return;
    frozen = mode !== 1;
    finger = null;
    adventureMusic(16, true);
    sheet(
      mode === 1 ? 'Room ' + room.code : 'Paused',
      `<p>${mode === 1 ? 'The online turn clock keeps running. Leaving forfeits the match.' : adventures[16].help}</p>
     ${mode === 0 ? skillList(16, mastered | skillMask(16, sim), 0, goalProgress(16, sim)) : ''}
     ${button('dismiss', 'Resume', 'esGold')}
     <div class="esRow">${button('music', audio.music ? 'Music on' : 'Music off', 'esSmall')}${button('fx', audio.fx ? 'SFX on' : 'SFX off', 'esSmall')}</div>
     ${button('leave', mode === 1 ? 'Forfeit match' : 'Leave match', 'esSmall')}`,
    );
  }
  function dismiss() {
    if (screen === 'end') return;
    get('.esShade')?.remove();
    frozen = false;
    previous = performance.now();
    if (screen === 'battle')
      adventureMusic(16, false, Math.min(...status().b.hp) <= 2 ? 2 : round(status().b) >= 3 ? 1 : 0);
  }
  function exitRoom() {
    if (room) return network('leave');
    if (screen === 'battle' && mode === 0) {
      teardown();
      finish(run, { seed: run.seed, quit: true, frames: sim.n, inputs: [] });
      return;
    }
    lobby();
  }
  function click(e) {
    const btn = e.target.closest('[data-es]');
    if (!btn || btn.disabled || saving || !alive) return;
    const [key, value] = btn.dataset.es.split(':'),
      v = +value;
    if (!['throw', 'egg'].includes(key)) play();
    switch (key) {
      case 'back':
        return leave();
      case 'help':
        return help();
      case 'goals':
        return sheet('CPU goals', skillList(16, mastered, 0) + button('dismiss', 'Got it', 'esGold'));
      case 'dismiss':
        return dismiss();
      case 'guestmode':
        mode = v === 1 ? 2 : 0;
        break;
      case 'mode':
        if (visitor && v === 1) return;
        if (testIsland && v === 1) return toast('Online rooms are only available on your live island.');
        mode = v;
        break;
      case 'friendRoom':
        friendRoom = !friendRoom;
        invite = null;
        break;
      case 'size':
        invite = null;
        size = v ? 4 : 2;
        break;
      case 'next':
      case 'prev':
        bay = (bay + (key === 'next' ? 1 : 2)) % 3;
        break;
      case 'cpu':
        cpu = v;
        break;
      case 'petNext':
      case 'petPrev':
        index = (index + pets.length + (key === 'petNext' ? 1 : -1)) % pets.length;
        break;
      case 'guestNext':
      case 'guestPrev':
        other = (other + dragons.length + (key === 'guestNext' ? 1 : -1)) % dragons.length;
        break;
      case 'free':
      case 'paid':
        return solo(key === 'free');
      case 'shared':
        return openCrew();
      case 'quick':
      case 'join':
      case 'host':
      case 'rejoin':
        return rooms(key);
      case 'leave':
        return exitRoom();
      case 'copy':
      case 'invite':
        return copyRoom(key === 'invite');
      case 'again':
        if (room) return network('again', { game: room.game });
        bay = (bay + 1) % 3;
        return openCrew();
      case 'pause':
        return pause();
      case 'music':
      case 'fx':
        toggle(key);
        btn.textContent = (key === 'music' ? 'Music ' : 'SFX ') + (audio[key] ? 'on' : 'off');
        return;
      case 'throw':
        return send();
      case 'egg':
        return chooseEgg(v);
    }
    lobby();
  }
  async function copyRoom(link) {
    const { code, size } = room;
    try {
      await navigator.clipboard.writeText(link ? invitation(16, code, size) : code);
      toast(link ? 'Invite link copied' : 'Room code copied');
    } catch {
      toast('Room code · ' + code);
    }
  }
  listen(root, 'click', click);
  listen(root, 'input', (e) => {
    if (e.target.dataset.gauge && editable()) aim[e.target.dataset.gauge] = +e.target.value;
  });
  listen(root, 'pointerdown', (e) => {
    if (!editable() || e.button !== 0 || !e.target.closest('.esField') || finger) return;
    e.preventDefault();
    field.setPointerCapture(e.pointerId);
    finger = { x: e.clientX, y: e.clientY, angle: aim.angle, power: aim.power, id: e.pointerId };
  });
  listen(root, 'pointermove', (e) => {
    if (e.pointerId !== finger?.id || !editable()) return;
    const scale = 960 / field.getBoundingClientRect().width;
    setAim(
      finger.angle - (e.clientY - finger.y) * scale * 0.22,
      finger.power + (e.clientX - finger.x) * scale * 0.2 * (activeSeat % 2 ? -1 : 1),
    );
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    listen(root, type, (e) => {
      if (finger?.id === e.pointerId) finger = null;
    });
  function arrow(k) {
    const [a, p] = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k];
    setAim(aim.angle + a, aim.power + p);
  }
  listen(document, 'keydown', (e) => {
    if (!editable()) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
      arrow(e.code);
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) send();
    } else if (/^Digit[1-4]$/.test(e.code)) chooseEgg(+e.code.slice(5) - 1);
  });
  function gamepad(next) {
    const old = pad;
    pad = next;
    if (screen !== 'battle' || get('.esShade')) return false;
    if (next[1] && !old[1]) {
      pause();
      return true;
    }
    if (!editable()) return true;
    if (next[0] && !old[0]) send();
    if (next[6] && !old[6]) {
      for (let j = 1; j <= 4; j++) {
        const idx = (aim.egg + j) % 4;
        if (available(status().b, idx)) {
          chooseEgg(idx);
          break;
        }
      }
    }
    const now = performance.now();
    for (let j = 2; j <= 5; j++)
      if (next[j] && (!old[j] || now > padAt)) {
        arrow(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'][j - 2]);
        padAt = now + (old[j] ? 65 : 220);
      }
    return true;
  }
  listen(document, 'visibilitychange', () => {
    if (document.hidden && screen === 'battle' && mode !== 1 && !frozen) pause();
    if (!document.hidden) nextPoll = 0;
  });
  function tick(now) {
    if (!alive) return;
    if (room && Date.now() >= nextPoll && !document.hidden && !request) network('poll');
    if (screen === 'lobby') {
      if (now - start > 40) {
        start = now;
        const demo = fleet(1, bay);
        art.draw(demo, nodes, now / 1000, null, null, 0);
      }
    } else if (screen === 'battle' && !frozen) {
      if (mode !== 1) {
        drift += Math.max(0, Math.min(250, now - previous));
        while (drift >= 20) {
          drift -= 20;
          if (mode === 0) step(sim);
          else {
            ticks++;
            if (local.wins === null && ticks - localAt >= turnTicks) localMove(null);
          }
        }
      }
      renderBattle(now);
    }
    previous = now;
    if (alive) frame = requestAnimationFrame(tick);
  }
  if (run) cpuMatch(run);
  else lobby();
  frame = requestAnimationFrame(tick);
  return { pad: gamepad, pause, paused: () => frozen };
}
