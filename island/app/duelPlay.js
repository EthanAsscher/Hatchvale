import { searchScene, updateSearch, matchReveal } from './matchmaking.js';
import { createGame, step, control, stepMs } from './arcade.js';
import { renderer, backdrop } from './arcadeArt.js';
import { adventurePet } from './poses.js';
import { play, adventureMusic, countdown, buzz } from './sound.js';
import { adventures, displayScore } from './adventures.js';
import { makeRival } from './rival.js';
import { compareRuns, difficulties, invitation } from './multiplayer.js';
import { connectDuel } from './duelLink.js';
import { duelInput, seatKeys, inputLabels } from './duelInput.js';
import { cueFor } from './crystal.js';
import { pierCue } from './nightPier.js';
import { reelPrompt } from './fishing.js';
import { sledCue } from './sled.js';
import { powers } from './expeditions.js';

const clamp = (x, m) => Math.max(0, Math.min(m, Math.round(x)));
const impact = [
  'derail',
  '',
  'reefHit',
  'melt',
  'shock',
  'slip',
  'impactArc',
  'lostOrbit',
  '',
  'wipeout',
  'snowCrash',
  'low',
  'dockAlarm',
  'impactArc',
  'splashHit',
  'splashHit',
  '',
  'impactArc',
];
function hint(s) {
  if (s.ended) return s.reason;
  switch (s.k) {
    case 0: {
      const c = cueFor(s);
      if (s.danger) return 'Ease off!';
      if (c?.now)
        return c.good
          ? 'Perfect line'
          : { 1: 'Lean left', 2: 'Lean right', 4: 'Duck!', 8: 'Jump!' }[c.action];
      return s.links ? s.links + ' linked' : s.air ? 'Hold to lean' : 'Ride';
    }
    case 2:
      return s.stroke < 0 ? 'Swim' : 'Glide';
    case 3:
      return s.second ? 'Jump ready' : 'Air';
    case 4:
      return s.down ? 'Climb' : 'Glide';
    case 5:
      return s.cargo ? s.cargo + ' / 6 · ← Bank' : 'Catch';
    case 7:
      return s.jump ? 'In orbit' : s.aim ? 'Launch!' : 'Wait';
    case 9:
      return s.air ? 'Trick!' : 'Carve';
    case 10: {
      const c = sledCue(s);
      return s.air
        ? 'Spin!'
        : c?.now
          ? c.kind === 'jump'
            ? 'Jump!'
            : c.lane < s.desired
              ? 'Left'
              : 'Right'
          : s.boost
            ? 'Boost!'
            : 'Race';
    }
    case 11:
      return s.phase === 'reel'
        ? reelPrompt(s)
        : { aim: 'Cast', cast: 'Wait', bite: 'BITE!', lost: 'Missed', caught: 'Caught!' }[s.phase];
    case 12: {
      const c = pierCue(s);
      return c?.ready && !c.safe ? c.action + '!' : s.hidden ? 'Hidden' : 'Run';
    }
    default:
      return s.lock ? Math.ceil(s.lock / 50) + 's' : powers[s.k] + ' ready';
  }
}
export function startDuel(options) {
  const { k, mode, level, pet, other, stageView, exit } = options;
  const game = adventures[k],
    local = mode === 'local';
  const lifetime = new AbortController();
  let match,
    stopLink,
    stage,
    sides = [],
    clock,
    banner,
    action,
    net,
    frame,
    last,
    elapsed,
    paused = false,
    done = false,
    closed = false,
    lastCue = -1,
    lastSecond,
    phase,
    previousPad = [],
    online = null,
    head;
  const listen = (el, type, handler, scope = match) =>
    el.addEventListener(type, handler, { signal: scope.signal });
  const active = () => !done && !paused && !closed;
  function notice(title, button = '', line = '') {
    banner.hidden = !title;
    banner.classList.toggle('hasAction', !!button);
    banner.querySelector('h2').textContent = title;
    banner.querySelector('span').textContent = line;
    action.hidden = !button;
    action.textContent = button;
  }
  function leave() {
    if (closed) return;
    closed = true;
    stopLink?.();
    cancelAnimationFrame(frame);
    match?.abort();
    lifetime.abort();
    adventureMusic(-1);
    exit();
  }
  function message(title) {
    done = true;
    cancelAnimationFrame(frame);
    adventureMusic(-1);
    if (!banner) {
      if (stage.classList.contains('matchSky')) {
        stage.querySelector('.queueStatus').hidden = true;
        stage.querySelector('.queueSeats').remove();
        stage.querySelector('button').textContent = 'Back to lobby';
      }
      stage.querySelector('h2').textContent = title;
      stage.querySelector('p').textContent = '';
      return;
    }
    notice(title, 'Back to lobby');
  }
  function soloRival() {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const species = [19, 25, 20][level];
    begin(
      seed,
      local
        ? { name: 'Player 2', pet: other }
        : { name: 'CPU · ' + difficulties[level], pet: { k: species, l: [1, 17, 46][level], hat: 0 } },
      2350,
    );
  }
  function begin(seed, rival, delay, link = null) {
    const arriving = stage?.matches('.matchSky, .duelWait');
    match?.abort();
    match = new AbortController();
    paused = done = false;
    phase = 0;
    lastSecond = -1;
    online = link;
    previousPad = [];
    const players = [{ name: local ? 'Player 1' : 'You', pet }, rival];
    stageView(`<section class="duelArena">
    <header><b>${game.name}</b><span class="duelType">${local ? 'Split screen' : link ? 'Online' : 'CPU match'}</span>
    <strong role="timer"></strong>
    ${link ? '' : '<button type="button" class="btn sm sky" data-pause>Pause</button>'}
    <button type="button" class="btn sm" data-exit>Exit</button></header>
    <div class="duelViews">${players
      .map(
        (player, i) => `<section class="duelSide">
    <div class="duelTag"><b></b><span></span><strong></strong><em></em></div>
    <div class="playField ${{ 0: 'mineRun', 4: 'cloudRun', 6: 'game6', 9: 'surfRun' }[k] || ''}" data-game="${k}" style="${backdrop(k)}">
      <canvas width="960" height="540"></canvas><div class="pilot">${adventurePet(player.pet, k)}</div>
    </div>
    <div class="duelKeys">${!i || local ? inputLabels(k, i, local) : '<span class="duelWatch"></span>'}</div></section>`,
      )
      .join('')}</div>
    <div class="duelNotice" aria-live="polite" hidden><h2></h2><span></span><button class="btn gold"></button></div>
   </section>`);
    stage = document.querySelector('.duelArena');
    head = stage.querySelector('header');
    clock = head.querySelector('strong');
    banner = stage.querySelector('.duelNotice');
    action = banner.querySelector('button');
    const run = { k, seed, multiplayer: true, onlineDuel: !!link };
    const states = players.map(() => createGame(run));
    sides = [...stage.querySelectorAll('.duelSide')].map((node, i) => {
      const field = node.querySelector('.playField'),
        tag = node.querySelector('.duelTag');
      const rivals = [];
      if (k === 10) {
        // Both racers can see the other tube and marker on their own slope.
        const ghost = document.createElement('div');
        ghost.className = 'snowGhost';
        ghost.innerHTML = adventurePet(players[1 - i].pet, k);
        field.querySelector('.pilot').before(ghost);
        rivals.push({ node: ghost, state: states[1 - i], name: players[1 - i].name });
      }
      const q = {
        node,
        field,
        tag,
        s: states[i],
        render: renderer(field, rivals),
        name: players[i].name,
        index: 0,
        history: [0],
        buttons: [...node.querySelectorAll('[data-cmd]')],
        points: tag.querySelector('strong'),
        hearts: tag.querySelector('span'),
        hint: tag.querySelector('em'),
      };
      tag.querySelector('b').textContent = q.name;
      if (!i || local) q.input = duelInput(q, listen, active);
      else if (!link) q.bot = makeRival(seed, level);
      paint(q);
      return q;
    });
    net = stage.querySelector('.duelWatch');
    listen(head.querySelector('[data-exit]'), 'click', leave);
    if (!link) listen(head.querySelector('[data-pause]'), 'click', () => pause());
    listen(action, 'click', () => (done ? (link ? leave() : soloRival()) : pause(false)));
    lastCue = -1;
    elapsed = -delay;
    last = performance.now();
    notice('Ready?', '', link ? 'Live match' : local ? 'Two players' : rival.name);
    if (arriving) matchReveal(stage, [players[0], { ...rival, cpu: !link }], 0, Math.min(1050, delay - 650));
    adventureMusic(k);
    frame = requestAnimationFrame(tick);
    return sides[0].s;
  }
  function paint(q) {
    const s = q.s;
    q.render.draw(s);
    q.hearts.textContent = '♥'.repeat(Math.max(0, s.lives));
    q.points.textContent = displayScore(k, s.raw);
    const cue = hint(s) || '';
    q.hint.textContent = cue;
    const command = {
      'Lean left': 'left',
      'Lean right': 'right',
      Left: 'left',
      Right: 'right',
      'Duck!': 'down',
      'Hide!': 'down',
      'Jump!': 'action',
      'BITE!': 'action',
      'Hold now!': 'action',
      'Launch!': 'action',
      'Spin!': 'action',
    }[cue];
    for (const b of q.buttons) b.classList.toggle('duelCue', !s.ended && b.dataset.cmd === command);
    q.hint.classList.toggle('duelCue', !s.ended && !!command);
    q.node.classList.toggle('out', s.ended);
    q.node.classList.toggle('danger', s.lives === 1);
  }
  function feedback(s, ev) {
    if (
      [
        'caldera',
        'snowZone',
        'deeper',
        'pierZone',
        'newRegion',
        'shaft',
        'swell',
        'wave',
        'windShift',
      ].includes(ev.sound)
    )
      adventureMusic(k, false, (phase = ev.round ?? ev.amount ?? 0));
    if (ev.sound === 'low' || ev.sound === 'spill') buzz([34, 32, 45]);
    if (ev.sound === 'low') play(impact[k]);
    else if (ev.sound === 'spill') play(ev.kind === 'anvil' ? 'clang' : 'slip');
    else if (ev.sound !== 'missedThrow') play(ev.sound, ev.amount || ev.j || 0);
  }
  function advance(q) {
    const s = q.s;
    if (s.ended) return;
    let changes = 0;
    function send(a, x = 0, y = 0) {
      if (++changes > 4) return;
      const input = [s.n, a, clamp(x, 960), clamp(y, 540)];
      control(s, input);
      if (online) online.outgoing.push(input);
    }
    if (q.input) q.input.poll(s, send);
    else if (q.bot) q.bot(s, send);
    else while (online.incoming[q.index]?.[0] === s.n) control(s, online.incoming[q.index++]);
    step(s);
    if (online) q.history.push(s.raw);
    q.render.event(s.n);
    for (const ev of s.fx) {
      q.render.event(s.n, ev);
      if (q === sides[0] || (local && (ev.sound === 'low' || sides[0].s.ended))) feedback(s, ev);
    }
  }
  function result() {
    done = true;
    adventureMusic(-1);
    const [a, b] = sides.map((q) => q.s),
      delta = compareRuns(k, a, b);
    const winner = delta > 0 ? 0 : 1;
    if (delta) sides[winner].node.classList.add('champion');
    const title = delta
      ? local
        ? sides[winner].name + ' wins!'
        : winner === 0
          ? 'You win!'
          : online
            ? 'Rival wins!'
            : 'CPU wins!'
      : 'Draw!';
    const score = (s) =>
      k === 17
        ? (s.n / 50).toFixed(2) + ' s'
        : k === 7 && s.raw === 12
          ? (s.n / 50).toFixed(2) + ' s'
          : k === 15 && s.raw >= 1000
            ? (s.n / 50).toFixed(2) + ' s'
            : displayScore(k, s.raw);
    notice(title, online ? 'Back to lobby' : 'Rematch', score(a) + '  •  ' + score(b));
    const button = head.querySelector('[data-pause]');
    if (button) button.hidden = true;
    buzz(delta > 0 ? [20, 42, 35] : 30);
    play(delta < 0 && !local ? 'low' : 'win');
  }
  function tick(now) {
    if (!active()) return;
    const diff = now - last;
    last = now;
    elapsed += online ? diff : Math.min(180, diff);
    const [home, away] = sides,
      [a, b] = [home.s, away.s];
    if (elapsed < 0) {
      const cue = Math.min(3, Math.floor(-elapsed / 510));
      if (cue !== lastCue) {
        lastCue = cue;
        countdown(cue);
        notice(cue ? String(cue) : 'Go!', '', online ? 'Online' : local ? 'Split screen' : away.name);
      }
    } else if (!banner.hidden) notice('');
    let dirty = false,
      steps = 0;
    while (elapsed >= stepMs && steps++ < 80) {
      advance(home);
      if (!online) advance(away);
      elapsed -= stepMs;
      dirty = true;
    }
    if (online && elapsed >= 0) {
      // Preserve the remote clock across packets. Never predict a missed jump.
      const lag = online.frames - b.n;
      const speed = lag > 105 ? Math.min(lag, 60) : lag > 52 ? 2 : 1;
      away.budget = (away.budget || 0) + Math.min(diff, 120) * speed;
      if (lag > 105) away.budget = Math.max(away.budget, stepMs * speed);
      let count = 0;
      while (b.n < online.frames && !b.ended && away.budget >= stepMs && count++ < 80) {
        advance(away);
        away.budget -= stepMs;
        dirty = true;
      }
      away.budget = Math.min(away.budget, 40);
      if (Number.isInteger(online.target)) {
        if (!b.ended && b.n === online.frames) {
          b.ended = true;
          b.reason = 'Finished';
          dirty = true;
        }
        if (!a.ended && a.raw > online.target) {
          a.ended = true;
          a.reason = 'Target beaten';
          dirty = true;
        }
      }
    }
    if (!dirty && elapsed >= 0) {
      frame = requestAnimationFrame(tick);
      return;
    }
    if (dirty) {
      for (const q of sides)
        if (!q.frozen) {
          paint(q);
          q.frozen = q.s.ended;
        }
      // Compare at a common frame while the remote view is buffered.
      const same = Math.min(a.n, b.n);
      const delta =
        online && !a.ended && !b.ended ? home.history[same] - away.history[same] : compareRuns(k, a, b);
      for (const [i, q] of sides.entries()) q.node.classList.toggle('ahead', i ? delta < 0 : delta > 0);
      if (net)
        net.textContent = online?.slow
          ? 'Reconnecting…'
          : a.ended && b.ended
            ? 'Checking results…'
            : !delta
              ? 'Even'
              : (delta > 0 ? 'You lead' : 'Rival leads') +
                ' · ' +
                (online ? 'Online' : 'CPU ' + difficulties[level]);
    }
    const timed = game.seconds || online,
      seconds = timed ? Math.ceil((a.limit - Math.max(a.n, b.n)) / 50) : Math.floor(Math.max(a.n, b.n) / 50);
    if (seconds !== lastSecond) {
      lastSecond = seconds;
      clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      const closing = timed && seconds <= 6 && seconds > 0;
      clock.classList.toggle('urgent', !!closing);
      if (closing) {
        play('tick');
        buzz(seconds < 4 ? 55 : 18);
      }
    }
    if (a.ended && b.ended && (!online || online.verified)) return result();
    if (!online && ((a.ended && b.raw > a.raw) || (b.ended && a.raw > b.raw))) return result();
    frame = requestAnimationFrame(tick);
  }
  function pause(value = !paused) {
    if (closed) return;
    if (!sides.length || done) return leave();
    if (online) {
      if (value) head.querySelector('.duelType').textContent = 'Live · No pause';
      return;
    }
    if (paused === value) return;
    paused = value;
    for (const q of sides) q.input?.reset();
    head.querySelector('[data-pause]').hidden = value;
    if (value) {
      cancelAnimationFrame(frame);
      notice('Paused', 'Resume');
      adventureMusic(k, true, phase);
    } else {
      lastCue = -1;
      elapsed = -1300;
      notice('');
      last = performance.now();
      adventureMusic(k, false, phase);
      frame = requestAnimationFrame(tick);
    }
  }
  function keyboard(e) {
    if (!active() || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    sides.forEach((q, i) => {
      const cmd = seatKeys(e.code, i, local);
      if (cmd && q.input) {
        e.preventDefault();
        q.input.press(e.code, cmd, e.type === 'keydown');
      }
    });
  }
  function pad(next) {
    if (!active() || !sides.length) return false;
    if (next[1] && !previousPad[1]) pause();
    for (const [i, cmd] of ['action', null, 'up', 'down', 'left', 'right', 'action'].entries())
      if (cmd && !!next[i] !== !!previousPad[i]) sides[0].input.press('pad' + i, cmd, !!next[i]);
    previousPad = next;
    return true;
  }
  listen(window, 'keydown', keyboard, lifetime);
  listen(window, 'keyup', keyboard, lifetime);
  const blur = () => {
    if (online) sides[0].input.reset();
    else if (sides.length && !done) pause(true);
  };
  listen(window, 'blur', blur, lifetime);
  listen(
    document,
    'visibilitychange',
    () => {
      if (document.hidden) blur();
    },
    lifetime,
  );
  listen(window, 'pagehide', () => stopLink?.(), lifetime);
  if (local || mode === 'cpu') soloRival();
  else {
    stageView(
      mode === 'quick'
        ? searchScene(game.name, [{ pet }])
        : `<section class="duelWait"><div class="duelMascot">${adventurePet(pet, k)}</div><b>${game.name}</b>
    <h2>${mode === 'host' ? 'Invite a friend' : 'Joining…'}</h2>
    <strong></strong>${mode === 'host' ? '<div class="inviteControls" hidden><button type="button" class="btn gold sm" data-copy="link">Copy invite link</button><button type="button" class="btn sm sky" data-copy="code">Copy code</button></div>' : ''}
    <p>Connecting…</p>
    <button data-cancel type="button" class="btn sm">Back to lobby</button></section>`,
    );
    stage = document.querySelector('.duelWait, .matchSky');
    listen(stage.querySelector('[data-cancel]'), 'click', leave, lifetime);
    for (const copy of stage.querySelectorAll('[data-copy]')) {
      listen(
        copy,
        'click',
        async () => {
          const code = stage.querySelector('strong').textContent;
          const label = copy.textContent;
          try {
            await navigator.clipboard.writeText(copy.dataset.copy === 'link' ? invitation(k, code) : code);
            copy.textContent = 'Copied!';
            setTimeout(() => (copy.textContent = label), 1500);
          } catch {
            copy.textContent = code;
          }
        },
        lifetime,
      );
    }
    stopLink = connectDuel({
      ...options,
      begin,
      fail: message,
      fallback: soloRival,
      update: (text, code, remaining) => {
        if (mode === 'quick' && remaining !== undefined) return updateSearch(stage, remaining);
        stage.querySelector('p').textContent = text;
        if (mode === 'host' && code) {
          stage.querySelector('strong').textContent = code;
          stage.querySelector('.inviteControls').hidden = false;
        }
      },
    });
  }
  return { pause, paused: () => paused, pad };
}
