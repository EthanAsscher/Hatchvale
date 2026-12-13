import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
// Local SQLite and hosted PostgreSQL share one authentication protocol.
async function accountTransaction(db, name, fn) {
  if (db.accountTransaction) return db.accountTransaction(name, fn);
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = await fn(db);
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export const digest = (value) => createHash('sha256').update(value).digest('hex');
const crypt = promisify(scrypt);
const passwordHash = (secret, salt) =>
  crypt(secret.normalize('NFC'), salt, 64, { N: 65536, r: 8, p: 2, maxmem: 96 * 1024 * 1024 });
const ttl = 14 * 86400;
export const newCode = () => randomBytes(20).toString('hex').match(/.{5}/g).join('-');
export const codeHash = (x) =>
  digest(
    String(x || '')
      .toLowerCase()
      .replace(/[\s-]/g, ''),
  );
export class Fault extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const reject = (msg) => {
  throw new Fault(400, msg);
};
const wrong = () => {
  throw new Fault(401, 'Check your username or email and password.');
};
const busy = () => {
  throw new Fault(429, 'Too many attempts. Wait a little and try again.');
};

// Email serves only as a second login name. Keep it out of keeper and game data.
// An alias is never proof of mailbox ownership and cannot reset a password.
function emailKey(value) {
  if (typeof value !== 'string') reject('Enter a valid email address.');
  const address = value.trim().toLowerCase();
  if (!address) return null;
  const [local, domain, ...rest] = address.split('@');
  if (
    !local ||
    !domain ||
    rest.length ||
    address.length > 254 ||
    local.length > 64 ||
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    !domain.includes('.') ||
    !domain.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
  )
    reject('Enter a valid email address.');
  return digest('hatchvale-login-v1:' + address);
}
const byEmail = (db, key) =>
  db.prepare('SELECT a.* FROM account a JOIN account_email e ON e.uid=a.uid WHERE e.address_hash=?').get(key);

async function linkEmail(db, uid, key) {
  const result = await db
    .prepare('INSERT INTO account_email(uid,address_hash) VALUES(?,?) ON CONFLICT DO NOTHING')
    .run(uid, key);
  if (!result.changes) throw new Fault(409, 'That email is already linked. Use another email or sign in.');
}

export function limiter() {
  const counts = new Map();
  let cleanup = 0;
  return (key, cap, seconds) => {
    const t = Date.now();
    if (t > cleanup) {
      cleanup = t + 30000;
      for (const [k, row] of counts) if (row.end <= t) counts.delete(k);
    }
    if (counts.size > 15000) busy();
    let item = counts.get(key);
    if (!item || item.end <= t) counts.set(key, (item = { n: 0, end: t + seconds * 1000 }));
    if (++item.n > cap) busy();
  };
}

export function authentication(db, { https, ownerUID, signup = true }) {
  const limit = limiter();
  const cookieKey = https ? '__Host-hatchvale' : 'hv_local';
  const cookie = (token) =>
    cookieKey +
    '=' +
    token +
    '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
    (token ? ttl : 0) +
    (https ? '; Secure' : '');
  const tokenOf = (req) =>
    (req.headers.cookie || '')
      .split(/;\s*/)
      .find((x) => x.startsWith(cookieKey + '='))
      ?.slice(cookieKey.length + 1) || '';
  const current = async (req) => {
    const token = tokenOf(req);
    if (!token) return null;
    const row = await db
      .prepare(
        `SELECT s.uid, n.display_name FROM session s
        LEFT JOIN account_signup_name n ON n.uid=s.uid WHERE s.token_hash=? AND s.expires>?`,
      )
      .get(digest(token), Date.now());
    return row
      ? { id: row.uid, login: true, owner: !!ownerUID && row.uid === ownerUID, signupName: row.display_name }
      : null;
  };
  let pending = 0;
  async function processForm(route, b, req, ip) {
    const prior = digest(tokenOf(req));
    if (route === 'logout') {
      await db.prepare('DELETE FROM session WHERE token_hash=?').run(prior);
      return { data: { ok: true }, cookie: cookie('') };
    }
    limit('auth:' + ip, 45, 300);
    if (!['register', 'login', 'reset', 'details', 'email', 'unlink'].includes(route))
      throw new Fault(404, 'Unknown operation.');
    const managing = route === 'email' || route === 'unlink';
    const registering = route === 'register';
    const login = route === 'login';
    let member;
    if (managing || route === 'details') {
      const identity = await current(req);
      if (!identity) throw new Fault(401, 'Sign in again to manage your account.');
      member = await db.prepare('SELECT handle,uid FROM account WHERE uid=?').get(identity.id);
      if (!member) wrong();
      if (route === 'details') {
        const linked = await db.prepare('SELECT 1 AS linked FROM account_email WHERE uid=?').get(identity.id);
        return { data: { name: member.handle, hasEmail: !!linked } };
      }
    }
    const identifier = member?.handle ?? (login && !b.name ? b.email : b.name);
    const name = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';
    const alias = login && name.includes('@') ? emailKey(name) : null;
    const link = (registering || route === 'email') && b.email !== undefined ? emailKey(b.email) : null;
    if (route === 'email' && !link) reject('Enter an email to link.');
    if (!alias && !/^[a-z][a-z0-9_]{2,23}$/.test(name))
      reject('Use 3–24 letters, numbers or underscores. Start with a letter.');
    if (
      typeof b.password !== 'string' ||
      [...b.password.normalize('NFC')].length < 4 ||
      !b.password.trim() ||
      [...b.password].length > 128
    )
      reject('Choose a password of 4 to 128 characters.');
    const secret = b.password;
    if (
      (registering || route === 'reset') &&
      (/^(.)\1{14,}$/u.test(secret) ||
        [
          '123456789012345',
          'passwordpassword',
          '1234567890123456',
          'qwertyuiopasdfgh',
          'abcdefghijklmnop',
          'hatchvalehatchvale',
          name,
        ].includes(secret.toLowerCase().trim()))
    )
      reject('Pick a less predictable passphrase.');
    const bucket = managing ? 'login:' + name : route + ':' + (alias || name);
    if (registering && !signup) throw new Fault(403, 'New accounts are paused.');
    limit(bucket, 10, 300);
    if (registering) limit('new:' + ip, 8, 3600);
    if (db.throttle) {
      await Promise.all([
        db.throttle('auth:' + ip, 55, 300),
        db.throttle(bucket, 12, 300),
        ...(registering ? [db.throttle('new:' + ip, 10, 3600)] : []),
      ]);
    }
    if (pending >= 2) busy();
    const row = alias
      ? await byEmail(db, alias)
      : await db.prepare('SELECT * FROM account WHERE handle=?').get(name);
    const salt = (login || managing) && row ? row.salt : randomBytes(16).toString('hex');
    pending++;
    let hashed;
    try {
      hashed = await passwordHash(secret, salt);
    } finally {
      pending--;
    }
    if ((login || managing) && (!row || !timingSafeEqual(hashed, Buffer.from(row.digest, 'hex')))) wrong();
    const token = randomBytes(32).toString('base64url');
    const handle = row?.handle ?? name;
    return accountTransaction(db, handle, async (db) => {
      const existing = alias
        ? await byEmail(db, alias)
        : await db.prepare('SELECT * FROM account WHERE handle=?').get(handle);
      let uid = existing?.uid;
      if ((login || managing) && (uid !== row.uid || existing?.digest !== row.digest)) wrong();
      if (managing) {
        const session = await db
          .prepare('SELECT uid FROM session WHERE token_hash=? AND expires>?')
          .get(prior, Date.now());
        if (member.uid !== uid || session?.uid !== uid) wrong();
        await db.prepare('DELETE FROM account_email WHERE uid=?').run(uid);
        if (link) await linkEmail(db, uid, link);
        return { data: { ok: true, hasEmail: !!link } };
      }
      if (registering) {
        if (existing) reject('That username is unavailable. Try signing in.');
        uid = randomUUID();
        if (b.code) {
          const transfer = await db
            .prepare('DELETE FROM transfer WHERE code_hash=? RETURNING uid')
            .get(codeHash(b.code));
          if (!transfer) reject('That transfer code is invalid or has already been used.');
          uid = transfer.uid;
        }
        await db
          .prepare('INSERT INTO account VALUES (?,?,?,?,?,?)')
          .run(uid, name, hashed.toString('hex'), salt, 'disabled:' + uid, Date.now());
        // Only the new registration form identifies this as a public name.
        // Never infer it from a later login, email address or legacy transfer.
        if (b.publicName === true && !b.code)
          await db
            .prepare('INSERT INTO account_signup_name(uid,display_name) VALUES(?,?)')
            .run(uid, identifier.trim());
        if (link) await linkEmail(db, uid, link);
      } else if (route === 'reset') {
        // Redeem one previously issued code. Disabled markers cannot match a SHA-256 digest.
        if (
          !existing ||
          !b.code ||
          (
            await db
              .prepare('UPDATE account SET digest=?,salt=?,recovery=? WHERE uid=? AND recovery=?')
              .run(hashed.toString('hex'), salt, 'disabled:' + uid, uid, codeHash(b.code))
          ).changes !== 1
        )
          reject('Check your username and unused recovery code.');
        await db.prepare('DELETE FROM session WHERE uid=?').run(uid);
      }
      await db.prepare('DELETE FROM session WHERE expires<=? OR token_hash=?').run(Date.now(), prior);
      await db.prepare('INSERT INTO session VALUES(?,?,?)').run(digest(token), uid, Date.now() + ttl * 1000);
      return { data: { ok: true, name: handle }, cookie: cookie(token) };
    });
  }
  return { current, processForm };
}
