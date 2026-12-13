import { callGame } from './cloud.js';

// Inputs stay local until the next packet. The other view plays those inputs back
// a little behind live time so network latency never delays your own controls.
export function connectDuel({ k, mode, keeper, pet, code, update, begin, fail, fallback }) {
  const key = crypto.randomUUID().replaceAll('-', '');
  let ack = 0,
    stage = mode,
    timer,
    aborted = false,
    last = performance.now(),
    local = null;
  const outgoing = [],
    incoming = [];
  const connection = { outgoing, incoming, frames: 0, verified: false, slow: false };
  const send = (kind, extra = {}, signal = AbortSignal.timeout(4500)) =>
    callGame({ op: 'duel', kind, key, keeper, pet: pet.id, k, code, ...extra }, signal);
  function stop(leave = true) {
    if (aborted) return;
    aborted = true;
    clearTimeout(timer);
    if (code && leave) send('leave').catch(() => {});
  }
  async function run() {
    const before = performance.now();
    let res;
    try {
      res = await send(
        stage,
        stage === 'play'
          ? { n: local.n, from: ack, log: outgoing.slice(ack), seen: incoming.length, done: local.ended }
          : {},
      );
    } catch {
      if (aborted) return;
      connection.slow = true;
      if (performance.now() - last > 13000) {
        stop();
        fail('Connection lost. Start another match.');
        return;
      }
      if (!local) update('Reconnecting…');
      timer = setTimeout(run, 700);
      return;
    }
    if (aborted) {
      if (res.code && ['host', 'join', 'quick'].includes(stage)) {
        code = res.code;
        send('leave').catch(() => {});
      }
      return;
    }
    last = performance.now();
    connection.slow = false;
    if (res.error || res.signIn || res.reload) {
      stop();
      fail(res.error || 'Sign in again to play online.');
      return;
    }
    if (res.expired) {
      stop(false);
      if (!local && mode === 'quick') fallback();
      else fail('This room expired. Start a new match.');
      return;
    }
    code = res.code;
    if (res.forfeit) {
      stop(false);
      fail(res.forfeit === 'self' ? 'You disconnected' : 'Rival left · You win!');
      return;
    }
    if (!res.rival) {
      stage = 'poll';
      const sec = Math.ceil((res.expires - res.now) / 1000);
      update(
        mode === 'quick' ? 'Searching · CPU in ' + sec + 's' : 'Waiting for a friend · ' + sec + 's',
        code,
        res.expires - res.now,
      );
    } else {
      ack = res.ack;
      for (const e of res.rival.log) incoming.push(e);
      connection.frames = res.rival.frames;
      connection.target = res.rival.score;
      if (!local) {
        local = begin(
          res.seed,
          res.rival,
          Math.max(0, res.start - res.now - (last - before) / 2),
          connection,
        );
        stage = 'play';
      }
      if (res.score !== null && res.rival.score !== null) {
        connection.verified = true;
        stop(false);
        return;
      }
    }
    timer = setTimeout(run, stage === 'play' ? Math.max(100, 600 - (last - before)) : 640);
  }
  run();
  return stop;
}
