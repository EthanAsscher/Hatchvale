# Hatchvale

**[Play the full web beta](https://hatchvale.vercel.app/)** · [Sign in](https://hatchvale.vercel.app/account) · [Try the guest arcade](https://hatchvale.vercel.app/?guest=1)

Pick a starter, raise pets on your island and try 16 adventures. Signed-in keepers share the same limited releases, numbered pets, market and competitions. Guest practice records stay on the device.

## First visit

- Your sign-up username is also your initial public name. If another keeper has already claimed it, a numeric suffix keeps the two names distinct. Change it in **Keeper passport** without changing your login or keeper number. Older private logins require confirmation before sharing.
- Passwords have a four-character minimum. Use a longer, unique password for a collection you want to keep.
- Email is optional. Sign in with your username or linked email and the same password. Use **Keeper passport → Email sign-in** to add, replace or remove an address. Each address can be linked to one account.
- Save your password in a password manager. Email is a login name only. The game does not send password resets. If you saved a code from the earlier web beta, you can [redeem it once](https://hatchvale.vercel.app/account?recover=1).
- Choose a starter and wait for the egg to hatch. The first 1,000 confirmed starter choices can include Eclipse. Tap the pet to interact or visit Adventures to play.
- The web beta starts with a separate world. Earlier hosted saves remain separate. All currency in this version is in-game. There is no payment or cash-out flow.

## Playing together

- In **Friends → All keepers**, look up a public name or permanent keeper number. The number follows the order in which accounts first open their islands. A rename never changes it. People still choosing or hatching are visible. Add friends after they hatch to visit their islands, chat and trade.
- **Adventures → Multiplayer** has 15 head-to-head games and Egg Splash for two or four. Choose **Play a friend → Host room** and share an invite link or the six-character room code. The link opens the right lobby after sign-in. Tap **Join** to take a seat. Private rooms wait for invited players.
- **Find a player** pairs keepers searching for the same game and format. After eight seconds a CPU fills each open seat. Egg Splash keeps everyone who joined a 2 vs 2 search and runs CPU turns on the server. Friendly matches award no coins or trophies.
- **Sky Cup** rotates through ten games, one per day. Everyone gets the same course, can retry and ranks by best score. Trophies settle at midnight UTC.
- Open **Pet Parade** directly from the island dock and submit one pet per day for judging on level, featured type, rarity and outfit. Return after reset for coins.
- **Market → Listings** shows real offers for hatched pack pets. A winning bid reserves coins and a slot. Buy Now deducts any winning bid you already paid. The tracker uses estimates until a sale is recorded.
- **Market → Registry** shows each edition. Choose a species and search for a serial or keeper name. An egg is reserved at purchase and joins circulation after it hatches. Listed pets remain in circulation. Expired eggs and retired pets never return to the available pool.
- Keeper numbers, founder places and Eclipse serials are separate sequences. Choosing any starter claims one of the first 1,000 founder places while available. Only an Eclipse choice adds an Eclipse serial. New handovers retain keeper numbers in history. Older text-only records retain the original names.

The hosted [community totals](https://hatchvale.vercel.app/api/census) show the last saved stock and circulation counts. This read-only summary is briefly cached and never claims a keeper number or advances the island clock. It excludes guest practice and the private test island.

## Run locally

Use Node.js 24 and run these commands from the repository root.

```sh
npm ci
npm test
npm run build
npm start
```

Open [the local island](http://127.0.0.1:3000). Local development uses an isolated SQLite preview under the home directory. Set DATA_DIR to choose a different local folder. The local server serves the source assets. The build produces hashed browser bundles and WebP scenery for Vercel. The test suite uses temporary databases, including an isolated PostgreSQL engine.

## Publish an update

The production project follows main. Vercel installs dependencies, runs the tests, builds the web client and deploys the API functions in Sydney. Check the Vercel deployment before sharing an update.

- **Client** — island/app and island-assets hold the island, arcade, art, controls and audio. The browser build excludes server-only modules.
- **API** — api and island/server handle sessions, optional email sign-in and game requests. Login addresses are stored as lookup hashes outside the game state. Vercel uses a dedicated Neon PostgreSQL database via the production-only DATABASE_URL variable. Keep it out of Git and preview environments. Previews without a database open the guest arcade.
- **Economy** — island/app/service.js and store.js validate actions and commit revisions, receipts, serials and wallet entries. Keep stable species IDs and published serials. Change the wire protocol in protocol.js if replay inputs or actions become incompatible.
- **Operations** — SIGNUPS=off pauses registration. See island/app/betaPolicy.js to pause features. Admin testing is isolated and disabled unless HATCHVALE_OWNER_UID matches a privately verified account UID. Never use a public keeper number or a username as that value.
- **Backups** — retain the same database across deployments. Before a schema change, back up PostgreSQL and test a restore on a separate database. The SQL bootstrap creates a fresh world only on initial installation. Use explicit, versioned migrations for existing worlds. The SQLite backup and transfer scripts are for standalone installations only.

The root and docs landing pages forward older static links to the live game. Opening the static files alone cannot serve sign-ins or multiplayer.
