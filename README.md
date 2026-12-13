# Hatchvale web beta 0.3.0

This distribution hosts the playable visitor arcade on GitHub Pages. Sign in & save opens the [official island](https://hatchvale-grove-eth.ethan-asscher.chatgpt.site/) for the ChatGPT login, shared inventory, online matches and market. Use the same account for existing pets. Guest scores and stars stay in the current browser. Guest play never generates coins or serials.

## Publish

1. Choose an empty GitHub repository with Pages enabled. In **Settings → Pages**, set the source to **GitHub Actions**.
2. Place the contents of this folder at the repository root, including **.github**, **docs** and **verify.mjs**. Commit to **main**. GitHub Desktop can add the whole folder. Never commit a database or login token.
3. In **Actions → Hatchvale web beta**, check both jobs. If Pages was enabled after the first push, select **Run workflow**. Open the deployment URL. Try guest play and sign in to verify the keeper number.
4. To publish manually without Actions, keep the docs folder and choose **Deploy from a branch** with **main** and **/docs** instead.

## Local check

Run **node verify.mjs** with Node 22 or newer. No installation is required. Run **python3 -m http.server 8000 --directory docs** and open http://localhost:8000/. ES modules require an HTTP server.

## Update or roll back

Every push to main under the Actions setup checks the 16 course replays before publishing docs. Revert to an earlier commit and push to roll back the visitor arcade. Updates to the shared island must be published to the original project separately. The development repository can regenerate this kit with **node scripts/export-beta.mjs**.

No player database, administrator access, backend identity headers or payment credentials are part of this distribution. Never accept a guest score as an online result. A new backend would need an authenticated migration of the existing accounts and serial register.

[GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
