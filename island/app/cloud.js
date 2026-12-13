import { protocol } from './protocol.js';
// This flag selects a save. The server authorises every test request independently.
export const testIsland =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('admin') === '1';
// One identifier per intent, including after a response is lost. A new click always
// starts a fresh intent. Never enqueue purchases, listings or bids offline.
export async function callGame(body, signal, request) {
  const writing = !['sync', 'history'].includes(body.op);
  const payload = JSON.stringify({
    ...body,
    protocol,
    playtest: testIsland,
    ...(writing ? { request: request || crypto.randomUUID() } : {}),
  });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch('/api/game', {
        method: 'POST',
        cache: 'no-store',
        redirect: 'manual',
        headers: { 'Content-Type': 'application/json', 'X-Hatchvale': 'play' },
        body: payload,
        signal,
      });
      if (res.status === 401 || res.type === 'opaqueredirect' || res.redirected) return { signIn: true };
      if (res.status >= 500) throw Error('Could not reach your island.');
      if (!res.headers.get('content-type')?.includes('application/json')) return { signIn: true };
      return await res.json();
    } catch (e) {
      if (signal.aborted || attempt || !navigator.onLine)
        throw Error(
          writing
            ? 'Save unconfirmed. Reconnect to check your island.'
            : 'Connection lost. Reconnect to continue.',
        );
      await new Promise((done) => setTimeout(done, 350));
    }
  }
}
export const ledgerNames = {
  pack: 'Egg pack',
  level: 'Pet training',
  gemLevel: 'Pet training',
  coins: 'Gem exchange',
  opening: 'Existing balance',
  welcome: 'Starter wallet',
  finish: 'Adventure',
  prize: 'Cup prize',
  bid: 'Bid held',
  buy: 'Market purchase',
  saleOrRefund: 'Market settlement',
  refund: 'Returned bid',
  settlement: 'Auction settled',
  wear: 'Wardrobe',
  star: 'Island star',
  decor: 'Island decor',
  shaft: 'Mine upgrade',
  island: 'Island',
  collect: 'Mine collection',
  upgradeCave: 'Cave upgrade',
  bed: 'Bed',
  treat: 'Treat',
  expand: 'New slot',
};
export function exportRecord(me, pets, release, at) {
  const data = {
    exported: new Date(at).toISOString(),
    edition: release.n,
    keeper: me.i,
    founder: me.founder,
    name: me.name,
    revision: me.rev || 0,
    coins: me.coins,
    gems: me.gems,
    trophies: me.trophies,
    wardrobe: me.ward,
    islands: me.islands,
    decor: me.decor,
    stars: me.stars,
    records: me.bests,
    catchBook: me.catchBook,
    cave: me.caveLevel || 1,
    mine: me.mineLevel,
    slots: me.cap,
    pets: pets.map(({ id, k, n, s, total, r, l, name, hat, born, ready, ask }) => ({
      id,
      species: k,
      edition: n,
      serial: s,
      total,
      rarity: r,
      level: l,
      name,
      hat,
      born,
      ready,
      ask,
    })),
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Hatchvale-Keeper-' + me.i + '.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
