// Optional bridge for players who bookmarked GitHub Pages. Run only after the full site is live.
import {writeFileSync,existsSync} from 'node:fs';
const target=process.argv[2];
if(!target||!/^https:\/\/[a-z0-9.-]+\/?$/.test(target)||new URL(target).hostname.endsWith('.github.io')) throw Error('Supply your own canonical HTTPS game domain.');
const base=new URL(target).origin;
const path=new URL('../../docs/index.html',import.meta.url);
if(!existsSync(path)) throw Error('Install in the root of the existing Hatchvale repository first.');
writeFileSync(path,`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>Play Hatchvale</title>
<link rel="canonical" href="${base}/">
<script>const next=new URL('${base}/');for (const key of ['guest','course','seed']) {const value=new URLSearchParams(location.search).get(key);if(value&&/^\\d{1,10}$/.test(value)) next.searchParams.set(key,value)}location.replace(next.href)</script>
</head><body style="background:#84d5fd;text-align:center;padding:20vh 10vw;font:20px system-ui"><a href="${base}/">Play Hatchvale</a></body></html>\n`);
console.log('Review and commit docs/index.html to point GitHub Pages to your live game.');
