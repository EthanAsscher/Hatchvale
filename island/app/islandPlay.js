// Keep fair turns across a changing roster. A keeper may invite a pet first.
export function relay(ids, first, next, limit = 3) {
  if (!ids.length) return { turns: [], next: undefined };
  const pinned = ids.includes(first);
  const start = ids.includes(next) ? ids.indexOf(next) : Math.max(0, ids.indexOf(first));
  const order = [...ids.slice(start), ...ids.slice(0, start)];
  if (pinned) order.unshift(...order.splice(order.indexOf(first), 1));
  const turns = order.slice(0, limit);
  return { turns, next: order[turns.length % order.length] };
}
const free = (el) => !el.matches('.bedded,.floating,.munching,.drinking,.visiting,.rally');
let nextBall, nextDecor;
const petsInPlay = () => [...document.querySelectorAll('#home .buddy')].filter(free);
const reduced = () => document.body.classList.contains('calm');
const point = (el, y = 0.5) => {
  const r = el.getBoundingClientRect();
  return [r.left + r.width * 0.5, r.top + r.height * y];
};
function arc(x, y, u, v, lift, angle) {
  return Array.from({ length: 23 }, (_, i) => {
    const t = i / 22;
    return {
      transform: `translate(${x + (u - x) * t}px,${y + (v - y) * t - 4 * lift * t * (1 - t)}px) rotate(${angle + t * 270}deg)`,
    };
  });
}
export async function volley(invited, { play, sparkle, mood, toast, wait, quiet }) {
  const ball = document.querySelector('#volley');
  if (!ball || ball.disabled) return;
  const freePets = petsInPlay();
  if (!freePets.length) return toast('Wake a pet or bring one back to the beach.');
  const { turns, next } = relay(
    freePets.map((p) => p.id),
    'buddy' + invited,
    nextBall,
  );
  nextBall = next;
  const team = turns.map((id) => document.getElementById(id));
  team.forEach((p) => p.classList.add('rally'));
  const [cx, cy] = point(ball),
    left = cx < innerWidth / 2;
  const margin = +ball.parentElement.dataset.ball;
  const finish = left ? 100 - margin : margin;
  ball.disabled = true;
  let x = 0,
    y = 0,
    stroke = 0,
    flight;
  try {
    play('boing', -2);
    for (const pet of [...team, null]) {
      const [px, py] = pet ? point(pet, 0.15) : [(finish * innerWidth) / 100, cy];
      const u = px - cx,
        v = py - cy;
      const d = Math.hypot(u - x, v - y);
      const height = Math.min(innerHeight * 0.2, Math.min(y, v) + cy * 0.88, 45 + d * 0.32);
      const duration = Math.min(770, 320 + d * 0.61);
      if (!reduced()) {
        flight?.cancel();
        flight = ball.animate(arc(x, y, u, v, height, stroke * 270), { duration, fill: 'both' });
        await flight.finished;
      } else await wait(130);
      if (!ball.isConnected) return;
      if (!quiet()) {
        play('boing', pet ? 3 + stroke * 3 : -4);
        if (pet) {
          mood(pet, 'happy', 750);
          sparkle(px, py, 6);
          if (!reduced())
            pet
              .querySelector('.bounce')
              .animate(
                [
                  { translate: '0 0' },
                  { translate: '0 -12%', rotate: x < u ? '7deg' : '-7deg', offset: 0.22 },
                  { translate: '0 0' },
                ],
                { duration: 390, easing: 'ease-out' },
              );
        }
      }
      x = u;
      y = v;
      stroke++;
    }
    ball.style.left = finish + '%';
  } catch (e) {
    if (e.name !== 'AbortError') throw e;
  } finally {
    flight?.cancel();
    ball.disabled = false;
    team.forEach((p) => p.classList.remove('rally'));
  }
}
const events = [
  ['dance', 'chirp', '♫', 0.78],
  ['happy', 'shell', '✦', 0.9],
  ['splash', 'plop', '●', 0.83],
  ['sniff', 'chirp', '✿', 0.85],
  ['peek', 'boing', '♥', 0.91],
  ['whirl', 'castLine', '❋', 0.58],
  ['lounge', 'shell', 'Z', 0.73],
  ['tower', 'boing', '★', 0.34],
  ['surf', 'splash', '≈', 0.9],
];
function propBurst(parent, k, mark) {
  const layer = document.createElement('span');
  layer.className = 'propBurst';
  layer.ariaHidden = 'true';
  parent.append(layer);
  const colors = ['#ff6979', '#ffd341', '#60eac2', '#ae78ff', '#fff5a2'];
  for (let i = 0; i < 10; i++) {
    const bit = document.createElement('i');
    bit.textContent = mark;
    layer.append(bit);
    bit.style.color =
      k === 2 || k === 8 ? ['#bfffff', '#32cdff'][i % 2] : k === 6 ? '#fff' : colors[i % colors.length];
    const a = i * 2.4,
      r = 22 + 13 * (i % 4);
    if (!reduced())
      bit.animate(
        [
          { opacity: 0, transform: 'scale(.1)' },
          { opacity: 1, offset: 0.24 },
          {
            opacity: 0,
            transform: `translate(${r * Math.cos(a)}px,${-40 + Math.sin(a) * r}px) rotate(${((i % 3) - 1) * 50}deg)`,
          },
        ],
        { duration: 850, delay: i * 52, fill: 'both', easing: 'ease-out' },
      );
  }
  setTimeout(() => layer.remove(), 1450);
}
export async function visitProp(k, el, invited, { play, mood, toast, wait, quiet }) {
  if (!events[k] || !el || el.classList.contains('activeProp')) return;
  const all = petsInPlay();
  if (!all.length) return toast('Bring a pet to the beach to play.');
  const { turns, next } = relay(
    all.map((b) => b.id),
    'buddy' + invited,
    nextDecor,
    1,
  );
  nextDecor = next;
  const pet = document.getElementById(turns[0]);
  const [kind, sound, mark, depth] = events[k];
  const low = reduced(),
    sky = k < 2;
  const [x, y] = point(pet, 0.94),
    [px, py] = point(el, depth);
  const w = el.offsetWidth,
    h = el.offsetHeight;
  const scale = sky ? 1 : Math.min(1.08, (0.64 * w) / pet.offsetWidth);
  const dx = sky ? 0 : px - x,
    dy = sky ? 0 : py - y;
  const pose = (ax = 0, ay = 0, mag = 1, rot = 0) => ({
    translate: `${dx + ax}px ${dy + ay}px`,
    scale: String(scale * mag),
    rotate: rot + 'deg',
  });
  const rest = { translate: '0px 0px', scale: '1', rotate: '0deg' };
  const lift = pet.offsetHeight * scale * 0.24;
  const moves = {
    dance: [pose(0, -lift, 1, 17), pose(), pose(0, -lift, 1, -17), pose()],
    happy: [pose(0, -lift * 0.75, 1.08), pose(), pose(0, -lift * 0.4), pose()],
    splash: [pose(0, -h * 0.4, 1, 12), pose(0, 3, 0.88), pose(0, -h * 0.25, 1, -13), pose()],
    sniff: [pose(w * 0.18, 0, 1, -15), pose(-w * 0.17, 0, 1, 16), pose(0, 0, 0.9), pose(0, -lift, 1, -10)],
    peek: [pose(0, 0, 0.08), pose(0, 0, 0.08), pose(-w * 0.23, -h * 0.24, 0.8, -14), pose()],
    whirl: [
      pose(-w * 0.31, -h * 0.3, 0.9, -30),
      pose(0, -h * 0.58, 0.9, 0),
      pose(w * 0.31, -h * 0.3, 0.9, 30),
      pose(),
    ],
    lounge: [
      pose(-w * 0.07, 1, 0.85, -22),
      pose(-w * 0.07, 1, 0.89, -24),
      pose(-w * 0.07, 1, 0.85, -22),
      pose(),
    ],
    tower: [pose(0, -lift, 1, 7), pose(), pose(0, -lift * 1.4, 1, -7), pose()],
    surf: [pose(-w * 0.35, 0, 1, -16), pose(0, -lift, 1, 3), pose(w * 0.36, 0, 1, 18), pose()],
  };
  pet.classList.add('visiting');
  el.classList.add('activeProp');
  let motion, board;
  const beat = low ? 70 : 530;
  try {
    if (!low) {
      const halfway = {
        translate: `${dx * 0.5}px ${dy * 0.5 - lift}px`,
        scale: String((scale + 1) / 2),
        rotate: (dx > 0 ? 9 : -9) + 'deg',
      };
      motion = pet.animate([rest, halfway, pose(), ...moves[kind], pose(), halfway, rest], {
        duration: beat * 4.5,
        easing: 'linear',
        fill: 'both',
      });
    }
    if (k === 8) {
      board = document.createElement('span');
      board.className = 'playBoard';
      pet.append(board);
    }
    play('chirp', k % 4);
    await wait(beat);
    if (!el.isConnected || quiet() || !pet.classList.contains('visiting')) return;
    play(sound, k % 6);
    mood(pet, k === 6 ? 'asleep' : 'happy', Math.ceil(beat * 2.6));
    if (!low) propBurst(el, k, mark);
    if (sky)
      all
        .filter((b) => b !== pet)
        .forEach((b, i) =>
          setTimeout(() => {
            if (b.isConnected && !quiet()) mood(b, kind, 1200);
          }, 110 * i),
        );
    if (motion) await motion.finished;
    else await wait(480);
  } catch (e) {
    if (e.name !== 'AbortError') throw e;
  } finally {
    motion?.cancel();
    board?.remove();
    pet.classList.remove('visiting');
    el.classList.remove('activeProp');
  }
}
