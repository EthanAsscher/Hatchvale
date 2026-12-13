import { closestLane } from './sled.js';
import { powers } from './expeditions.js';

const keyboard = [
  { KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', Space: 'action', KeyF: 'action' },
  {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    Enter: 'action',
    NumpadEnter: 'action',
  },
];
export const seatKeys = (code, seat, local) =>
  local ? keyboard[seat][code] : keyboard[0][code] || keyboard[1][code];
export function inputLabels(k, seat, local) {
  const key = seat ? 'Enter' : 'Space',
    lr = seat ? '← →' : 'A D',
    up = seat ? '↑' : 'W',
    down = seat ? '↓' : 'S',
    xy = seat ? 'Arrows' : 'WASD';
  const guide =
    {
      0: lr + ' lean · ' + down + ' duck · ' + key + ' jump',
      2: up + ' rise · ' + down + ' dive · ' + key + ' dash',
      4: 'Hold ' + key + ' to climb',
      5: lr + ' move · Deliver left',
      7: key + ' to launch',
      9: xy + ' carve · ' + key + ' trick',
      11: key + ' cast / reel',
      12: down + ' hide · ' + key + ' jump',
      17: xy + ' move · ' + key + ' dash',
    }[k] || lr + ' steer · ' + key + ' ' + (powers[k] || 'Jump');
  const buttons = {
    0: { left: '◀︎', right: '▶︎', down: 'Duck', action: 'Jump' },
    2: { action: 'Dash' },
    3: { action: 'Jump' },
    4: { action: 'Climb' },
    5: {},
    9: { action: 'Jump' },
    10: { left: '◀︎', right: '▶︎', action: 'Jump' },
    11: { action: 'Reel' },
    12: { down: 'Hide', action: 'Jump' },
  }[k] || { action: powers[k] };
  const tip =
    {
      0: 'Lean & jump',
      2: 'Hold to rise',
      4: 'Hold to climb',
      5: 'Drag · Deliver left',
      7: 'Tap on green',
      10: 'Tap lane',
      11: 'Tap to cast',
      12: 'Watch patrols',
    }[k] || 'Drag to steer';
  return `<span class="duelTip"><b>${guide}</b><i>${tip}</i></span>${Object.entries(buttons)
    .map(
      ([cmd, label]) =>
        `<button class="btn sm" data-cmd="${cmd}" aria-label="${local ? 'Player ' + (seat + 1) + ' ' : ''}${cmd === 'action' ? label : cmd}">${label}</button>`,
    )
    .join('')}`;
}
// Keep pointer ownership inside each lane, even when a finger crosses the divider.
export function duelInput(q, listen, active) {
  const k = q.s.k,
    held = new Map(),
    pressed = (key) => [...held.values()].includes(key);
  let aim = null,
    drag = null,
    moving = false,
    queue = [];
  const queueTap = (...data) => {
    if (queue.length < 4) queue.push(data);
    else if ([0, 4, 11].includes(k)) queue[3] = data;
  };
  function press(id, cmd, on, point) {
    if (!active() || q.s.ended) return;
    if (on === held.has(id)) return;
    if (on) held.set(id, cmd);
    else held.delete(id);
    if (k === 0) {
      queueTap(
        2,
        +pressed('left') +
          2 * pressed('right') +
          4 * pressed('down') +
          8 * +(pressed('up') || pressed('action')),
        0,
      );
      return;
    }
    if (k === 4 || k === 11) {
      if (cmd === 'action' || cmd === 'up')
        queueTap(+(pressed('action') || pressed('up')), ...(point || [0, 0]));
      return;
    }
    if (!on) return;
    if (k === 10 && ['left', 'right'].includes(cmd)) {
      const prior = queue.findLast((e) => e[0] === 2)?.[1] ?? q.s.desired + 1;
      queueTap(2, Math.max(0, Math.min(2, prior + (cmd === 'left' ? -1 : 1))), 0);
      return;
    }
    if (k === 12) {
      queueTap(1, cmd === 'left' || cmd === 'down' ? 2 : 1, 0);
      return;
    }
    if (cmd === 'action' || (cmd === 'up' && ![2, 5, 9, 17].includes(k))) {
      if (k !== 5) queueTap(1, 0, 0);
    }
  }
  function pad(node, cmd) {
    listen(node, 'pointerdown', (e) => {
      e.preventDefault();
      node.setPointerCapture(e.pointerId);
      press(e.pointerId, cmd, true);
    });
    listen(node, 'lostpointercapture', (e) => press(e.pointerId, cmd, false));
    listen(node, 'click', (e) => {
      if (e.detail === 0 && e.pointerType !== 'touch') {
        press('click', cmd, true);
        press('click', cmd, false);
      }
    });
  }
  for (const el of q.node.querySelectorAll('[data-cmd]')) pad(el, el.dataset.cmd);
  const point = (e) => {
    const r = q.field.getBoundingClientRect();
    return [((e.clientX - r.left) * 960) / r.width, ((e.clientY - r.top) * 540) / r.height];
  };
  function move(e) {
    if (!active() || e.pointerId !== drag) return;
    const [x, y] = point(e),
      s = q.s;
    if (k === 10) aim = [closestLane(x, y + 20) + 1, 0];
    else if (k === 9) aim = [(x + s.lookX * (s.zoom - 1)) / s.zoom, (y + s.lookY * (s.zoom - 1)) / s.zoom];
    else aim = [x, k === 17 ? y : 0];
  }
  listen(q.field, 'pointerdown', (e) => {
    if (!active() || k === 0) return;
    e.preventDefault();
    q.field.setPointerCapture(e.pointerId);
    const p = point(e);
    if ([2, 4, 7, 11, 12].includes(k))
      press(e.pointerId, k === 2 ? 'up' : k === 12 && p[0] < 480 ? 'down' : 'action', true, p);
    else {
      drag = e.pointerId;
      move(e);
    }
  });
  listen(q.field, 'pointermove', move);
  listen(q.field, 'lostpointercapture', (e) => {
    if (drag === e.pointerId) drag = null;
    if (held.has(e.pointerId)) press(e.pointerId, held.get(e.pointerId), false);
  });
  function poll(s, send) {
    const dx = +pressed('right') - pressed('left'),
      dy = +pressed('down') - pressed('up');
    if (k === 2) {
      if (dy !== s.stroke) send(2, 195, 270 * (1 + dy));
    } else if (aim) {
      send(2, ...aim);
      aim = null;
    } else if (![0, 4, 7, 10, 11, 12].includes(k)) {
      const vertical = k === 9 || k === 17;
      if (dx || (vertical && dy) || moving)
        send(2, s.x + dx * (k === 5 ? 62 : 87), vertical ? (k === 9 && s.air ? 300 : s.y) + dy * 86 : 0);
      moving = !!(dx || (vertical && dy));
    }
    for (const args of queue) send(...args);
    queue = [];
  }
  function reset() {
    held.clear();
    aim = drag = null;
    queue = [];
    moving = true;
    if (k === 0) queueTap(2, 0, 0);
    if (k === 4 || k === 11) queueTap(0, 0, 0);
  }
  return { press, poll, reset };
}
