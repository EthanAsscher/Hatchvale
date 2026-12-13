import { activeController } from './sound.js';
// Keep input local. All client surfaces use the same account and server actions.
export function connectControls({ onRace, onRide, back }) {
  let frame = 0,
    prev = [],
    repeat = 0;
  const focus = (action) => {
    const active = document.activeElement;
    const scope =
      document.querySelector('.esRoot [role="dialog"],.pauseWrap:not([hidden])') ||
      document.querySelector('.esRoot') ||
      document;
    const options = [...scope.querySelectorAll('button:not(:disabled),input,select,a[href]')].filter(
      (el) => el.getClientRects().length && !el.closest('[inert]'),
    );
    if (!options.length) return;
    if (action === 'confirm' && options.includes(active)) {
      active.click();
      return;
    }
    const home =
      options.find((el) => el.matches('#petsIcon')) ||
      options.find((el) => el.matches('.panel .scroll button')) ||
      options[0];
    if (!options.includes(active) || action === 'confirm') {
      home.focus();
      return;
    }
    const pt = (e) => {
      const rect = e.getBoundingClientRect();
      return [rect.x + rect.width / 2, rect.y + rect.height / 2];
    };
    const [x, y] = pt(active);
    let best,
      dist = Infinity;
    for (const el of options) {
      const [xx, yy] = pt(el),
        dx = xx - x,
        dy = yy - y;
      const forward = action === 'up' ? -dy : action === 'down' ? dy : action === 'left' ? -dx : dx;
      const off = Math.abs(action === 'up' || action === 'down' ? dx : dy);
      const score = forward + off * 2;
      if (forward > 4 && score < dist) {
        dist = score;
        best = el;
      }
    }
    if (best) {
      best.focus({ preventScroll: true });
      best.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };
  function update(t) {
    frame = 0;
    let pad;
    try {
      pad = Array.from(navigator.getGamepads?.() || []).find((p) => p?.connected && p.mapping === 'standard');
    } catch {
      return;
    }
    if (!pad) {
      activeController(null);
      if (prev.length) onRide(Array(7).fill(false));
      prev = [];
      return;
    }
    frame = requestAnimationFrame(update);
    if (document.hidden || !document.hasFocus()) return;
    const b = (i) => pad.buttons[i]?.pressed;
    const keys = [
      b(0),
      b(1),
      b(12) || pad.axes[1] < -0.68,
      b(13) || pad.axes[1] > 0.68,
      b(14) || pad.axes[0] < -0.68,
      b(15) || pad.axes[0] > 0.68,
    ];
    if (keys.some(Boolean) || b(2)) {
      activeController(pad);
      document.body.classList.add('usingPad');
    }
    if (onRide([...keys, b(2)])) {
      prev = keys;
      return;
    }
    const i = keys.findIndex((down, j) => down && (!prev[j] || (j >= 2 && t > repeat)));
    if (i >= 0) {
      document.body.classList.add('usingPad');
      repeat = t + (prev[i] ? 170 : 400);
      const cmd = ['confirm', 'cancel', 'up', 'down', 'left', 'right'][i];
      if (cmd === 'cancel') back();
      else if (!onRace(cmd)) focus(cmd);
    }
    prev = keys;
  }
  const start = () => {
    if (!frame && navigator.getGamepads) frame = requestAnimationFrame(update);
  };
  window.addEventListener('gamepadconnected', start);
  const physical = () => {
    document.body.classList.remove('usingPad');
    activeController(null);
  };
  window.addEventListener('pointerdown', physical);
  window.addEventListener('keydown', physical);
  if (window.isSecureContext && document.permissionsPolicy?.allowsFeature?.('gamepad') !== false) {
    try {
      if (navigator.getGamepads?.().some(Boolean)) start();
    } catch {}
  }
}
