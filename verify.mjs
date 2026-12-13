import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {activeAdventures} from './docs/app/adventures.js';
import {createGame,step,replayResult} from './docs/app/arcade.js';
import {seedOfDay} from './docs/app/guest.js';
import {startBeta} from './docs/app/beta.js';
assert.equal(typeof startBeta,'function');
assert.equal(activeAdventures.length,16);
for(const name of readdirSync('docs/app')){
 const text=readFileSync('docs/app/'+name,'utf8');
 assert.ok(!text.includes('fetch(')&&!text.includes('/api/game')&&!text.includes('oai-authenticated-'),name);
}
for(const a of activeAdventures) {
 const k=a.k;
 const run={k,seed:seedOfDay(k,9528),practice:true,cpu:1,bay:0};
 const s=createGame(run);
 while(!s.ended&&s.n<30000)step(s);
 assert.ok(s.ended,a.name);
 assert.equal(replayResult(run,[],s.n).raw,s.raw,a.name);
}
assert.ok(readFileSync('docs/boot.js','utf8').includes('https://hatchvale-grove-eth.ethan-asscher.chatgpt.site/signin-with-chatgpt?return_to=/'));
for(const file of ['island.css','index.html','favicon.svg','cove.png','cove-tall.png','lilita.woff2','nunito.ttf'])assert.ok(existsSync('docs/'+file),file);
console.log('Hatchvale arcade loaded and all 16 courses replayed successfully.');
