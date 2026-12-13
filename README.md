# Hatchvale

**[Play the full web beta](https://hatchvale.vercel.app/)** · [Sign in](https://hatchvale.vercel.app/account) · [Try the guest arcade](https://hatchvale.vercel.app/?guest=1)

Pick a starter, raise pets on your island and try 16 adventures. Signed-in keepers share the same limited releases, numbered pets, market and competitions. Guest practice records stay on the device.

## First visit

- Create a keeper with a private username and password. The minimum is four characters. Use a longer, unique password for a collection you want to keep.
- Email is optional. Sign in with your username or linked email and the same password. Use **Keeper passport → Email sign-in** to add, replace or remove an address. Each address can be linked to one account.
- Save your password in a password manager. Email is a login name only. The game does not send password resets. If you saved a code from the earlier web beta, you can [redeem it once](https://hatchvale.vercel.app/account?recover=1).
- Choose a starter and wait for the egg to hatch. The first 1,000 keepers can choose Eclipse. Tap the pet to interact or visit Adventures to play.
- The web beta starts with a separate world. Earlier hosted saves remain separate. All currency in this version is in-game. There is no payment or cash-out flow.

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
