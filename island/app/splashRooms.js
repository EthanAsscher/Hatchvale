import { searchMs } from './multiplayer.js';
import { cpuThrow, fleet, resolveThrow, seat, turnTicks, validThrow } from './splash.js';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const random = () => crypto.getRandomValues(new Uint32Array(1))[0];
const requireThat = (ok, msg) => {
  if (!ok) throw Error(msg);
};
const waitMs = 600000;
const active = (r) => r.b && r.b.wins === null;

function next(r, m, t) {
  const { b, duration } = resolveThrow(r.b, m);
  r.last = { before: r.b, move: m, at: t };
  r.b = b;
  if (b.wins !== null) r.votes = r.players.flatMap((p, i) => (p.cpu ? [i] : []));
  r.ready = t + duration * 20;
  r.due = r.ready + turnTicks * 20;
  r.expires = t + waitMs;
}
function start(r, t) {
  r.b = fleet(random(), r.bay, r.size);
  r.game++;
  r.votes = [];
  r.ready = t + 1700;
  r.due = r.ready + turnTicks * 20;
  r.last = null;
  r.expires = t + waitMs;
}
function publicRoom(r, me, t) {
  return {
    code: r.code,
    me,
    size: r.size,
    game: r.game,
    bay: r.bay,
    now: t,
    searching: !!(r.quick && !r.b),
    searchUntil: r.searchUntil,
    players: r.players.map(({ name, pet, left, cpu }) => ({ name, pet, left, cpu })),
    b: r.b,
    ready: r.ready,
    due: r.due,
    last: r.last,
    votes: r.votes,
  };
}
// Rooms are saved in the island's existing revision-checked transaction. The
// per-tab secret binds a seat to its signed-in keeper. Neither leaves this API.
export function roomAction(w, u, a, t) {
  requireThat(u.started, 'Hatch a starter first.');
  requireThat(typeof a.key === 'string' && /^[a-f0-9]{32}$/.test(a.key), 'Open Egg Splash again.');
  const rooms = (w.splashRooms ??= {});
  let changed = false;
  for (const [code, room] of Object.entries(rooms)) {
    if (room.expires <= t) {
      delete rooms[code];
      changed = true;
    }
  }
  const mine = (p) => p.i === u.i && p.key === a.key;
  const player = () => {
    const p = w.pets.find((q) => q.id === a.pet && q.o === u.i && q.l && !q.ask);
    requireThat(p, 'Select an available pet.');
    return { i: u.i, key: a.key, name: u.name, pet: { k: p.k, l: p.l, hat: p.hat || 0 }, left: false };
  };
  let r;
  const searching = a.kind === 'quick' || a.kind === 'crew';
  if (searching) {
    const size = a.kind === 'crew' ? 4 : 2;
    const own = Object.values(rooms).find((q) => q.players.some(mine));
    if (own) return { changed, room: publicRoom(own, own.players.findIndex(mine), t) };
    const match = Object.values(rooms).find(
      (q) =>
        q.quick &&
        !q.b &&
        q.size === size &&
        (q.searchUntil || q.expires) > t &&
        !q.players.some((p) => p.i === u.i),
    );
    a = match ? { ...a, kind: 'join', code: match.code } : { ...a, kind: 'create', queue: true, size };
  } else a = { ...a, queue: false };
  if (a.kind === 'create') {
    r = Object.values(rooms).find((q) => mine(q.players[0]) && !q.players[0].left);
    if (!r) {
      requireThat([2, 4].includes(a.size) && [0, 1, 2].includes(a.bay), 'Pick a format and a bay.');
      requireThat(
        Object.values(rooms).filter((r) => r.players[0].i === u.i && !r.b).length < 4,
        'Close an open room first.',
      );
      let code;
      do {
        code = Array.from({ length: 6 }, () => alphabet[random() % alphabet.length]).join('');
      } while (rooms[code]);
      r = rooms[code] = {
        code,
        players: [player()],
        size: a.size,
        bay: a.bay,
        game: 0,
        b: null,
        last: null,
        votes: [],
        quick: a.queue === true,
        // Allow time for the clients' next poll after the matchmaking deadline.
        ...(a.queue ? { searchUntil: t + searchMs } : {}),
        expires: t + (a.queue ? searchMs + 30000 : waitMs),
      };
      changed = true;
    }
  } else {
    requireThat(typeof a.code === 'string' && /^[A-Z2-9]{6}$/.test(a.code), 'Enter the six-character code.');
    r = rooms[a.code];
    requireThat(r, 'Room closed or expired.');
  }
  let me = r.players.findIndex(mine);
  if (a.kind === 'join' && me < 0) {
    requireThat(!r.quick || searching, 'Use Find a player for public games.');
    requireThat(!r.quick || !r.players.some((p) => p.i === u.i), 'Choose a different keeper.');
    requireThat(!r.quick || (r.searchUntil || r.expires) > t, 'Search has ended.');
    requireThat(!r.b && r.players.length < r.size, 'Room already full.');
    r.players.push(player());
    me = r.players.length - 1;
    if (r.players.length === r.size) start(r, t);
    changed = true;
  }
  requireThat(me >= 0 && !r.players[me].left, 'Your seat is no longer active.');
  // Preserve the humans who joined a public crew. Only fill vacant seats.
  // The server plays these turns so all browsers see the same CPU decisions.
  if (r.quick && !r.b && t >= r.searchUntil && a.kind !== 'leave') {
    while (r.players.length < r.size) {
      const i = r.players.length;
      r.players.push({
        cpu: true,
        name: ['', 'CPU Pip', 'CPU Moss', 'CPU Nova'][i],
        pet: { k: [0, 25, 22, 20][i], l: 15, hat: 0 },
        left: false,
      });
    }
    start(r, t);
    changed = true;
  }
  while (active(r)) {
    const bot = r.players[seat(r.b)].cpu;
    const at = bot ? r.ready + 1360 : r.due;
    if (t < at) break;
    next(r, bot ? cpuThrow(r.b, 1) : null, at);
    changed = true;
  }
  if (a.kind === 'leave') {
    if (!r.b) {
      if (!me && (!r.quick || r.players.length === 1)) delete rooms[r.code];
      else r.players.splice(me, 1);
    } else {
      r.players[me].left = true;
      if (active(r)) {
        r.b.wins = 1 - (me % 2);
        r.b.reason = 'Other crew left';
        r.ready = t;
        r.last = null;
      }
      if (r.players.every((p) => p.left || p.cpu)) delete rooms[r.code];
    }
    return { changed: true, room: null };
  }
  if (a.kind === 'throw') {
    requireThat(
      active(r) && r.game === a.game && r.b.turn === a.turn && seat(r.b) === me,
      'Turn changed. Updating…',
    );
    requireThat(t >= r.ready, 'Wait for the splash.');
    next(r, validThrow(r.b, a.move), t);
    changed = true;
  } else if (a.kind === 'again') {
    requireThat(
      r.b && !active(r) && r.game === a.game && !r.players.some((p) => p.left),
      'Rematch unavailable.',
    );
    if (!r.votes.includes(me)) {
      r.votes.push(me);
      changed = true;
    }
    if (r.votes.length === r.size) {
      r.bay = (r.bay + 1) % 3;
      start(r, t);
    }
  } else requireThat(['poll', 'join', 'create'].includes(a.kind), 'Unknown room action.');
  return { changed, room: publicRoom(r, me, t) };
}
