import { census } from './census.mjs';
import pg from 'pg';
import { authentication, Fault, limiter } from './auth.mjs';
import { initialise } from './postgres.mjs';
import { dispatch } from '../app/service.js';

// Amounts and millisecond timestamps use BIGINT on the server. Only safe integers
// can enter the game state, matching the client replay and SQLite checks.
pg.types.setTypeParser(20, (text) => {
  const n = Number(text);
  if (!Number.isSafeInteger(n)) throw Error('Integer out of range');
  return n;
});

let ready;
const signup = process.env.SIGNUPS !== 'off';
const limit = limiter();
export async function configure() {
  if (!process.env.DATABASE_URL)
    throw new Fault(503, 'Online saves are unavailable. You can still play as a guest.');
  const url = new URL(process.env.DATABASE_URL);
  if (url.hostname.endsWith('.neon.tech')) url.searchParams.set('sslmode', 'verify-full');
  const pool = new pg.Pool({
    connectionString: url.href,
    max: 5,
    connectionTimeoutMillis: 8500,
    idleTimeoutMillis: 15000,
    allowExitOnIdle: true,
  });
  pool.on('error', (e) => console.error('Idle connection closed', e.code || e.name));
  try {
    const db = await initialise(pool);
    return {
      db,
      auth: authentication(db, { https: true, ownerUID: process.env.HATCHVALE_OWNER_UID, signup }),
    };
  } catch (e) {
    await pool.end().catch(() => {});
    throw e;
  }
}
function bodyOf(req, limit) {
  if (Number(req.headers['content-length']) > limit) throw new Fault(413, 'Request too large.');
  const b = req.body;
  if (!b || typeof b !== 'object' || Array.isArray(b) || Buffer.isBuffer(b))
    throw new Fault(400, 'Invalid request.');
  if (Buffer.byteLength(JSON.stringify(b)) > limit) throw new Fault(413, 'Request too large.');
  return b;
}
export async function handle(req, res, path, connect = configure) {
  const reply = (status, data) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(data));
  };
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const status = path === 'status';
  const read = status || path === 'census';
  try {
    if (req.method !== (read ? 'GET' : 'POST'))
      return reply(405, { error: 'Unsupported method.' });
    if (
      !read &&
      (req.headers.origin !== 'https://' + req.headers.host ||
        req.headers['x-hatchvale'] !== 'play' ||
        req.headers['content-type']?.split(';')[0] !== 'application/json')
    )
      return reply(403, { error: 'Open Hatchvale to continue.' });
    if (status && !process.env.DATABASE_URL && connect === configure)
      return reply(200, { signedIn: false, guestOnly: true, signup: false });
    const { auth, db } = await (ready ??= connect().catch((e) => {
      ready = undefined;
      throw e;
    }));
    if (path === 'census') {
      const totals = await census(db);
      res.setHeader('Cache-Control', 'public, max-age=10');
      res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=30');
      return reply(200, totals);
    }
    if (status) return reply(200, { signedIn: !!(await auth.current(req)), signup, webBeta: true });
    if (path === 'account') {
      const action = req.query.action;
      const ip = String(
        req.headers['x-vercel-forwarded-for'] ||
          req.headers['x-real-ip'] ||
          req.headers['x-forwarded-for'] ||
          'anon',
      )
        .split(',')[0]
        .trim();
      const result = await auth.processForm(action, bodyOf(req, 4096), req, ip);
      if (result.cookie) res.setHeader('Set-Cookie', result.cookie);
      return reply(200, result.data);
    }
    const b = bodyOf(req, 2100000);
    const identity = await auth.current(req);
    if (!identity) return reply(401, { error: 'Sign in to play.' });
    limit(identity.id, 320, 10);
    if (b.op === 'send') await db.throttle('chat:' + identity.id, 10, 20);
    const result = await dispatch(db, identity, b);
    return reply(result.status, result.data);
  } catch (e) {
    if (e instanceof Fault) return reply(e.status, { error: e.message });
    console.error('Hatchvale operation failed', path, e.code || e.name);
    return reply(503, { error: 'Could not confirm that action. Reconnect to check your island.' });
  }
}
