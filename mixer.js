import { audio, unlock, mix, play, toggle } from './sound.js';

export function preferenceRows() {
  return `<div class="mixRows">${[
    ['music', 'Music'],
    ['fx', 'Effects'],
    ['ambience', 'Island ambience'],
    ['haptics', 'Vibration'],
    ['motion', 'Reduced motion'],
  ]
    .map(([k, title]) => {
      const adjustable = k === 'music' || k === 'fx';
      const active = k === 'motion' ? document.body.classList.contains('calm') : audio[k];
      return `<div class="mixRow"><strong>${title}</strong>
${adjustable ? `<input type="range" data-level="${k}" aria-label="${title} volume" min="0" max="100" value="${audio[k + 'Level']}">` : ''}
<button class="sm btn ${active ? 'teal' : ''}" aria-label="${title}" aria-pressed="${active}" data-mix="${k}">${active ? 'On' : 'Off'}</button></div>`;
    })
    .join('')}</div>`;
}
export function attachMixer(root, refresh = () => {}) {
  const update = (btn) => {
    const k = btn.dataset.mix,
      on = k === 'motion' ? document.body.classList.contains('calm') : audio[k];
    btn.setAttribute('aria-pressed', on);
    btn.classList.toggle('teal', on);
    btn.textContent = on ? 'On' : 'Off';
    const slider = btn.parentElement.querySelector('input');
    if (slider) slider.value = audio[k + 'Level'];
    refresh();
  };
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mix]');
    if (!btn) return;
    unlock();
    const k = btn.dataset.mix;
    if (k === 'motion') {
      document.body.classList.toggle('calm');
      try {
        localStorage.setItem('valeCalm', document.body.classList.contains('calm') ? '1' : '0');
      } catch {}
    } else toggle(k);
    update(btn);
    play();
  });
  root.addEventListener('input', (e) => {
    const key = e.target.dataset.level;
    if (!key) return;
    unlock();
    mix(key, Number(e.target.value));
    update(e.target.parentElement.querySelector('button'));
  });
  root.addEventListener('change', (e) => {
    if (e.target.dataset.level === 'fx') play('chirp', 2);
  });
}
