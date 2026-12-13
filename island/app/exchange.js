import { prices } from './progression.js';
import { cost, day, xp, dragons, seasonName, pad } from './catalog.js';
// Keep the second value as the original save slot, even after adding dedicated locations.
// Name, original slot, coin price, gem price, rarity and location.
export const decor = [
  ['Festival flags', 0, 90, 0, 0, 'Sky'],
  ['Star lanterns', 0, 0, 9, 2, 'Sky'],
  ['Lily fountain', 1, 240, 0, 1, 'West beach'],
  ['Flower cart', 1, 0, 12, 2, 'West beach'],
  ['Cherry cottage', 2, 720, 0, 2, 'Pier'],
  ['Windmill', 2, 0, 18, 3, 'Pier'],
  ['Beach club', 1, 0, 8, 1, 'East beach'],
  ['Sand palace', 2, 180, 0, 1, 'East beach'],
  ['Surf shack', 2, 0, 15, 3, 'Pier'],
];
// Use one conversion rate for the island counter and direct gem upgrades.
export const coinsPerGem = 30;
export const gemCost = (l) => Math.ceil(xp(l) / coinsPerGem);
export function coinQuote(u, count) {
  const coins = count * coinsPerGem;
  if (
    !Number.isSafeInteger(count) ||
    count <= 0 ||
    count > u.gems ||
    !Number.isSafeInteger(coins) ||
    !Number.isSafeInteger(u.coins + coins)
  )
    return null;
  return { count, coins, beforeGems: u.gems, beforeCoins: u.coins, rate: coinsPerGem };
}
export const shift = day / 3,
  beat = 20 * 60000;
export function yieldAt(m, t) {
  if (!m) return 0;
  const elapsed = Math.max(0, Math.min(shift, t - m.t));
  return (
    (m.speed ? Math.floor((elapsed * m.speed) / 360000000) : Math.floor(elapsed / beat) * m.rate) -
    (m.taken || 0)
  );
}
export const keyOf = (p) => p.n + '_' + p.k;
export const held = (w, i) => w.pets.filter((p) => p.high?.i === i).length;
export const vacant = (w, u) => u.cap - w.pets.filter((p) => p.o === u.i).length - held(w, u.i);
export function opening(p) {
  if (p.r < 0) return 0;
  return Math.round(prices[p.pack || 0] * [0.45, 1, 2.4, 6, 16][p.r] * (1 + 0.5 / Math.sqrt(p.total || 1)));
}
export const trainingValue = (l) => Math.round(0.25 * cost(1, l || 1));
export function quote(w, p) {
  const sales = w.sales[keyOf(p)] || [],
    start = opening(p);
  const five = sales
    .slice(-5)
    .map((s) => Math.max(1, s.price - trainingValue(s.l)))
    .sort((a, b) => a - b);
  const mid = Math.floor(five.length / 2);
  const base = five.length ? Math.round((five[mid] + five[five.length - 1 - mid]) / 2) : start;
  return { sales, start, base, value: p.r < 0 ? 0 : base + trainingValue(p.l), last: sales.at(-1)?.price };
}
export const nextBid = (p) => (p.high ? p.high.price + Math.max(1, Math.ceil(0.05 * p.high.price)) : p.floor);
export function available(p) {
  return p && p.l && p.r >= 0 && !p.ask && !p.busy;
}
export function newWallet() {
  return { gems: 25, decor: [], base: [null, null, null], friends: [], requests: [], watch: [], news: [] };
}
export function addExchange(w) {
  w.sales = {};
  w.trades = [];
  w.nextTrade = 1;
  w.version = 3;
  for (const u of Object.values(w.people)) Object.assign(u, newWallet());
}
export function notify(u, text) {
  u.news.unshift(text);
  u.news.length = Math.min(u.news.length, 10);
}
export function releaseBid(w, p) {
  if (!p.high) return;
  const prev = w.people[p.high.i];
  prev.coins += p.high.price;
  notify(prev, 'Bid returned · ' + p.name + ' · ' + p.high.price + ' coins');
  delete p.high;
}
export function unlist(p) {
  for (const k of ['ask', 'floor', 'high', 'until', 'listedAt']) delete p[k];
}
export function clearTrades(w, id) {
  w.trades = w.trades.filter((a) => a.give !== id && a.take !== id);
}
export function transfer(w, p, u, price, t, kind) {
  const old = w.people[p.o];
  if (old.portrait === p.id) delete old.portrait;
  old.coins += price;
  old.recent.unshift([t, p.id, price]);
  old.recent = old.recent.slice(0, 20);
  p.log.push([t, old.name + ' sold to ' + u.name + ' for ' + price + ' coins', old.i, u.i]);
  const sales = (w.sales[keyOf(p)] ??= []);
  sales.push({ t, id: p.id, price, l: p.l, s: p.s, kind, seller: old.i, buyer: u.i });
  notify(old, p.name + ' sold for ' + price + ' coins');
  notify(u, p.name + ' joined your island · ' + price + ' coins');
  p.o = u.i;
  p.hat = 0;
  p.last = price;
  unlist(p);
  clearTrades(w, p.id);
}
export function settle(w, t) {
  let dirty = false;
  if (w.version === 2) {
    addExchange(w);
    dirty = true;
  }
  // Resolve overdue auctions in timestamp order even when the world has been asleep.
  for (const p of w.pets.filter((p) => p.until && p.until <= t).sort((a, b) => a.until - b.until)) {
    if (p.high) transfer(w, p, w.people[p.high.i], p.high.price, p.until, 'Auction');
    else {
      notify(w.people[p.o], p.name + ' · Listing expired');
      unlist(p);
    }
    dirty = true;
  }
  const before = w.trades.length;
  w.trades = w.trades.filter((a) => a.end > t);
  return dirty || w.trades.length !== before;
}

// Closed unissued eggs never entered circulation. Listings are a subset of live pets.
export function supply(all) {
  const byOwner = new Set();
  const out = {
    issued: all.length,
    available: 0,
    incubating: 0,
    live: 0,
    listed: 0,
    retired: 0,
    expired: 0,
    keepers: 0,
  };
  for (const p of all) {
    if (!p.o) out.available++;
    else if (p.o < 0) {
      if (p.l) out.retired++;
      else out.expired++;
    } else if (p.l) {
      out.live++;
      byOwner.add(p.o);
      if (p.ask) out.listed++;
    } else out.incubating++;
  }
  out.keepers = byOwner.size;
  return out;
}
export function matchesCard(p, query) {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  if (/^#\d+$/.test(term)) return p.s === Number(term.slice(1));
  return [dragons[p.k].name, dragons[p.k].type, seasonName(p.n), p.name, '#' + pad(p.s)]
    .join(' ')
    .toLowerCase()
    .includes(term);
}
export const askingOrder = (a, b) => (b.listedAt || 0) - (a.listedAt || 0) || b.id - a.id;

// Preserve earlier [sky, west, east] layouts. Locations are now per object.
// This pure operation is also used for the journal preview.
export function placeDecor(base, k) {
  const next = [...base];
  if (next.includes(k)) return next;
  let pos = decor[k][1];
  if (next[pos] != null) {
    pos = next.findIndex((entry, index) => index >= 3 && entry == null);
    if (pos < 0) pos = next.length;
  }
  next[pos] = k;
  return next;
}
