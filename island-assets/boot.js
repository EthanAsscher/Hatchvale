import { logo } from '/app/wordmark.js';
import { dragons } from '/app/catalog.js';
import { audio, play, unlock, buzz, toggle } from '/app/sound.js';
import { drake, icon } from '/app/art.js';

const game = document.querySelector('#game');
const params = new URLSearchParams(location.search);
const where = params.get('admin') === '1' ? '/?admin=1' : '/';
const el = (s) => game.querySelector(s);
const recoveryLabel = 'Keep this code somewhere private. You’ll need it if you forget your password.';

// Use the same mixer throughout sign-in, the starter scene and the island.
// On browsers with autoplay restrictions, retry in a real activation event.
const audible = () => audio.music || audio.fx;
let context;
function updateSound() {
  const button = el('.arrivalAudio');
  if (!button) return;
  const on = audible() && context?.state === 'running';
  button.innerHTML = icon(on ? 'Sound' : 'Mute', 26);
  button.setAttribute('aria-label', on ? 'Mute audio' : 'Enable audio');
  button.title = button.getAttribute('aria-label');
}
function startAudio(event) {
  if (!audible() || event?.target?.closest?.('.arrivalAudio')) return;
  const player = unlock();
  if (player && context !== player) {
    context = player;
    player.addEventListener('statechange', updateSound);
  }
  updateSound();
}
startAudio();
const wake = new AbortController();
for (const key of ['pointerup', 'keydown', 'touchend', 'click']) {
  document.addEventListener(
    key,
    (event) => {
      if (context?.state === 'running') return wake.abort();
      startAudio(event);
    },
    { capture: true, signal: wake.signal, passive: true },
  );
}
async function enter() {
  history.replaceState(null, '', where);
  play('open');
  game.innerHTML = '<div class="loader"><img src="/favicon.svg" alt="Opening your island"></div>';
  try {
    const { start } = await import('/app/client.js');
    await start();
  } catch {
    failed();
  }
}

function account(info) {
  game.innerHTML =
    '<div id="world"></div><section id="passport"><button type="button" class="arrivalAudio"></button><div class="arrival">' +
    '<div class="greeters">' +
    logo() +
    '<div class="newCrew">' +
    [1, 0, 2]
      .map(
        (k, i) =>
          '<div><button type="button" class="meetFriend" data-pet="' +
          k +
          '" aria-label="Say hello to ' +
          dragons[k].name +
          '">' +
          drake(k, i === 1 ? 17 : 1) +
          '</button><span class="hello">' +
          dragons[k].name +
          ' ♥</span></div>',
      )
      .join('') +
    '</div></div><div class="accountCard"></div></div></section>';
  updateSound();
  el('.arrivalAudio').onclick = () => {
    const on = audible() && context?.state === 'running';
    if (on || !audible()) for (const key of ['music', 'fx']) if (audio[key] === on) toggle(key);
    if (!on) {
      startAudio();
      play('open');
    }
    updateSound();
  };
  const card = el('.accountCard');
  game.querySelectorAll('.meetFriend').forEach((friend) => {
    let reset;
    friend.onclick = () => {
      unlock();
      play('chirp', Number(friend.dataset.pet) * 2);
      buzz(15);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        friend.animate?.(
          [
            { transform: 'scale(1.07, .9)' },
            { transform: 'translateY(-13%) rotate(-6deg)' },
            { transform: 'scale(1)' },
          ],
          { duration: 420, easing: 'ease-out' },
        );
      friend.classList.add('happy');
      clearTimeout(reset);
      reset = setTimeout(() => friend.classList.remove('happy'), 1150);
    };
  });

  function form(mode, handle = '') {
    const create = mode === 'register',
      reset = mode === 'reset';
    const heading = reset ? 'Recover your island' : create ? 'Start your island' : 'Welcome back';
    const note = info.preview
      ? '<p class="trialTag">Test island · Separate saves</p>'
      : '<div class="islandTag">✦ Web beta ✦</div>';
    card.innerHTML =
      note +
      '<h1>' +
      heading +
      '</h1>' +
      '<form><label>Username<input name="name" autocapitalize="none" autocomplete="username" maxlength="24" minlength="3" required spellcheck="false" placeholder="Your private login" pattern="[A-Za-z][A-Za-z0-9_]{2,23}" title="Use 3–24 letters, numbers or underscores. Start with a letter."></label>' +
      (reset
        ? '<label>Recovery code<input name="code" autocomplete="off" required spellcheck="false" placeholder="From your recovery card"></label>'
        : '') +
      '<label>' +
      (reset ? 'New password' : 'Password') +
      '<span class="passwordRow"><input name="password" type="password" autocomplete="' +
      (create || reset ? 'new-password' : 'current-password') +
      '" required minlength="4" maxlength="128" placeholder="' +
      (create || reset ? 'At least 4 characters' : 'Your password') +
      '"><button type="button" class="seePass" aria-label="Show password">Show</button></span></label>' +
      (create && info.transfer
        ? '<label>Transfer code <small>Returning keepers only</small><input name="code" autocomplete="off" spellcheck="false" placeholder="Leave blank for a new island"></label>'
        : '') +
      '<p role="alert"></p><button type="submit" class="btn gold wide">' +
      (create ? 'Create my island' : reset ? 'Reset password' : 'Sign in') +
      '</button></form>' +
      '<nav>' +
      (create || reset
        ? '<button data-mode="login">Already a keeper? Sign in</button>'
        : (info.signup ? '<button data-mode="register">Create an account</button>' : '') +
          '<button data-mode="reset">Forgot password?</button>') +
      '</nav><a href="/?guest=1" class="guestDoor">Try the guest arcade</a>';
    const f = el('form');
    const toggle = el('.seePass'),
      password = el('[name=password]');
    toggle.onclick = () => {
      const visible = password.type === 'password';
      password.type = visible ? 'text' : 'password';
      toggle.textContent = visible ? 'Hide' : 'Show';
      toggle.setAttribute('aria-label', toggle.textContent + ' password');
    };
    const submit = el('[type=submit]'),
      label = submit.textContent;
    f.elements.namedItem('name').value = handle;
    card
      .querySelectorAll('[data-mode]')
      .forEach((b) => (b.onclick = () => form(b.dataset.mode, f.elements.namedItem('name').value)));
    f.onsubmit = async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.textContent = create ? 'Creating your island…' : reset ? 'Recovering…' : 'Signing in…';
      f.setAttribute('aria-busy', 'true');
      const data = Object.fromEntries(new FormData(f));
      el('[role=alert]').textContent = '';
      const buttons = card.querySelectorAll('button');
      buttons.forEach((b) => (b.disabled = true));
      try {
        const r = await fetch('/api/account/' + mode, {
          method: 'POST',
          headers: { 'X-Hatchvale': 'play', 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const result = await r.json();
        if (!r.ok) {
          el('[role=alert]').textContent = result.error || 'Please try again.';
          return;
        }
        try {
          localStorage.setItem('hvReturning', '1');
        } catch {}
        if (!result.recovery) return enter();
        play('chirp', 3);
        card.innerHTML =
          '<h1>Save your recovery code</h1><p>' +
          recoveryLabel +
          '</p><strong class="loginName"></strong><code></code>' +
          '<button class="btn sky wide">Copy code</button><a class="btn gold wide" href="' +
          where +
          '">I saved it · Play</a>';
        el('.accountCard a').onclick = (event) => {
          event.preventDefault();
          enter();
        };
        el('.loginName').textContent = 'Username · ' + result.name;
        el('code').textContent = result.recovery;
        el('.accountCard code').setAttribute('tabindex', '0');
        el('.accountCard button').onclick = async () => {
          try {
            await navigator.clipboard.writeText(result.recovery);
            el('.accountCard button').textContent = 'Copied!';
          } catch {
            const range = document.createRange();
            range.selectNodeContents(el('code'));
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
            el('.accountCard button').textContent = 'Select and copy the code';
          }
        };
      } catch {
        el('[role=alert]').textContent = 'Connection lost. Check your connection and try signing in.';
      } finally {
        submit.textContent = label;
        f.removeAttribute('aria-busy');
        buttons.forEach((b) => (b.disabled = false));
      }
    };
  }
  let returning = location.pathname === '/account' || params.get('admin') === '1';
  try {
    returning ||= localStorage.getItem('hvReturning') === '1';
  } catch {}
  form(!returning && info.signup ? 'register' : 'login');
}

try {
  const guest = params.get('guest') === '1';
  let info;
  if (!guest) {
    const status = await fetch('/api/status', { cache: 'no-store' });
    if (!status.ok) throw Error();
    info = await status.json();
  }
  if (guest || info.guestOnly) {
    const { startBeta } = await import('/app/beta.js');
    startBeta(game, info?.guestOnly ? 'https://hatchvale.vercel.app/account' : '/account');
  } else if (!info.signedIn) account(info);
  else await enter();
} catch {
  failed();
}
function failed() {
  game.innerHTML =
    '<div class="loader"><div class="betaError" role="alert"><h2>Couldn’t reach the island</h2><p>Check your connection and try again.</p><a href="/" class="btn gold">Reconnect</a> <a href="/?guest=1" class="btn sky">Guest arcade</a></div></div>';
}
