import { createServer } from 'node:http';
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { open, adapter } from './db.mjs';
import { authentication, Fault, limiter, digest } from './auth.mjs';
import { dispatch } from '../app/service.js';

const assetDir = fileURLToPath(new URL('../../island-assets/', import.meta.url));
const appDir = fileURLToPath(new URL('../app/', import.meta.url));
const mimes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
function inventory() {
  const map = new Map();
  function add(url, dir, file) {
    const type = mimes[extname(file)];
    if (!type || file.startsWith('.')) return;
    const raw = readFileSync(join(dir, file));
    const compressed =
      (type.startsWith('text/') || type.includes('svg')) && raw.length > 750 ? gzipSync(raw) : null;
    map.set(url, { raw, compressed, type, tag: '"' + digest(raw) + '"' });
  }
  for (const a of readdirSync(assetDir)) add('/' + a, assetDir, a);
  const include = (name) => {
    if (map.has('/app/' + name)) return;
    if (
      !/^[a-zA-Z0-9]+\.js$/.test(name) ||
      /^(service|store|owner|playtest|world|duelRooms|splashRooms|editions|betaPolicy)\.js$/.test(name)
    )
      throw Error('Unexpected browser dependency: ' + name);
    add('/app/' + name, appDir, name);
    for (const match of map
      .get('/app/' + name)
      .raw.toString()
      .matchAll(/(?:from\s+|import\s*\(?\s*)['"]\.\/([\w]+\.js)['"]/g))
      include(match[1]);
  };
  include('client.js');
  map.set('/', map.get('/index.html'));
  map.set('/account', map.get('/index.html'));
  if (!map.get('/')) throw Error('Missing island-assets');
  return map;
}

async function parse(req, max) {
  if (Number(req.headers['content-length']) > max) throw new Fault(413, 'Request too large.');
  let n = 0;
  const parts = [];
  for await (const chunk of req) {
    n += chunk.length;
    if (n > max) throw new Fault(413, 'Request too large.');
    parts.push(chunk);
  }
  try {
    const obj = JSON.parse(Buffer.concat(parts).toString('utf8'));
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj;
  } catch {}
  throw new Fault(400, 'Invalid request.');
}
export function makeServer(db, { origin, ownerUID, world = 'preview', render = false, signup = true } = {}) {
  const sessions = authentication(db, { https: !!origin, ownerUID, signup });
  const assets = inventory(),
    storage = adapter(db),
    limit = limiter();
  return createServer(async (req, res) => {
    const json = (status, data) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.writeHead(status);
      res.end(JSON.stringify(data));
    };
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'private,no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; form-action 'self'; connect-src 'self'; media-src 'self' blob:",
    );
    try {
      const path = req.url.split('?')[0];
      if (['GET', 'HEAD'].includes(req.method)) {
        if (path === '/healthz') return json(200, { ok: !!db.prepare('SELECT id FROM hv_install').get() });
        if (path === '/api/status')
          return json(200, {
            signedIn: !!(await sessions.current(req)),
            preview: world === 'preview',
            transfer: world === 'migrated',
            signup,
          });
        const item = assets.get(path);
        if (!item) return json(404, { error: 'Page not found.' });
        res.setHeader('Content-Type', item.type + (item.type.startsWith('text/') ? '; charset=utf-8' : ''));
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Cache-Control', 'public,no-cache');
        res.setHeader('ETag', item.tag);
        if (req.headers['if-none-match'] === item.tag) {
          res.writeHead(304);
          return res.end();
        }
        const compressed = item.compressed && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
        if (compressed) res.setHeader('Content-Encoding', 'gzip');
        const bytes = compressed ? item.compressed : item.raw;
        res.setHeader('Content-Length', bytes.length);
        res.writeHead(200);
        return res.end(req.method === 'HEAD' ? undefined : bytes);
      }
      if (req.method !== 'POST') return json(405, { error: 'POST required.' });
      const host = req.headers.host;
      const expected = origin || 'http://' + host;
      if (
        (!origin && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) ||
        req.headers.origin !== expected ||
        (origin && host !== new URL(origin).host) ||
        req.headers['x-hatchvale'] !== 'play' ||
        req.headers['content-type']?.split(';')[0] !== 'application/json'
      )
        return json(403, { error: 'Open the game at its official address and retry.' });
      const ip =
        (render && req.headers['x-forwarded-for']?.split(',').at(-1)?.trim()) || req.socket.remoteAddress;
      if (path.startsWith('/api/account/')) {
        const result = await sessions.processForm(
          path.slice('/api/account/'.length),
          await parse(req, 4096),
          req,
          ip,
        );
        if (result.cookie) res.setHeader('Set-Cookie', result.cookie);
        return json(200, result.data);
      }
      if (path !== '/api/game') return json(404, { error: 'Unknown request.' });
      const b = await parse(req, 2100000);
      const identity = await sessions.current(req);
      if (!identity) return json(401, { error: 'Sign in to play.' });
      limit(identity.id, 320, 10);
      if (b.op === 'send') limit('chat:' + identity.id, 10, 20);
      const { status, data } = await dispatch(storage, identity, b);
      return json(status, data);
    } catch (err) {
      if (res.destroyed || res.headersSent) return;
      if (err instanceof Fault) return json(err.status, { error: err.message });
      console.error('Request failed:', err.code || err.name);
      return json(503, { error: 'Could not confirm that action. Reconnect to check your island.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.umask(0o077);
  const env = process.env,
    render = env.RENDER === 'true',
    prod = env.NODE_ENV === 'production' || render;
  const port = Number(env.PORT || 3000);
  const origin = env.PUBLIC_ORIGIN || env.RENDER_EXTERNAL_URL || '';
  if ((prod || origin) && (!origin.startsWith('https://') || new URL(origin).origin !== origin))
    throw Error('Set PUBLIC_ORIGIN to the HTTPS origin without a final slash.');
  const world = env.HATCHVALE_WORLD || 'preview';
  if (prod && (!env.DATA_DIR || !existsSync(env.DATA_DIR))) throw Error('Mount the data disk first.');
  const directory = env.DATA_DIR || join(homedir(), '.hatchvale');
  if (
    render &&
    !readFileSync('/proc/self/mountinfo', 'utf8')
      .split('\n')
      .some((row) => row.split(' ')[4] === directory)
  )
    throw Error('Persistent disk not mounted. Refusing to write saves.');
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const file = join(directory, world === 'preview' ? 'preview.sqlite' : 'hatchvale.sqlite');
  if (world === 'migrated' && !existsSync(file))
    throw Error('Missing island. Restore the verified database first.');
  if (world === 'fresh' && !existsSync(file) && env.FIRST_SETUP !== 'new-world')
    throw Error('Missing island. Restore the database or explicitly initialise a fresh economy.');
  const db = open(file, world);
  const server = makeServer(db, {
    origin,
    ownerUID: env.HATCHVALE_OWNER_UID,
    world,
    render,
    signup: env.SIGNUPS !== 'off',
  });
  server.listen(port, origin ? '0.0.0.0' : '127.0.0.1', () =>
    console.log('Hatchvale ' + world + ' · ' + (origin || 'http://127.0.0.1:' + port)),
  );
  function stop() {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  }
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
