import { loadReplay, makePending, pendingReplay, remember, saveKey } from './runSave.js';
import { circuitGames, circuitTotal, circuitPoints } from './circuit.js';
import { logo } from './wordmark.js';
import { startBeta } from './beta.js';
import { landmark } from './landmarks.js';
import { volley, visitProp } from './islandPlay.js';
import {
  decor,
  placeDecor,
  held,
  gemCost,
  coinsPerGem,
  coinQuote,
  supply,
  matchesCard,
  askingOrder,
  shift,
  yieldAt,
  vacant,
  available,
  keyOf,
  nextBid,
  quote,
} from './exchange.js';
import {
  prices,
  caps,
  shaftCost,
  paradeScore,
  mining,
  rideBoost,
  tracks,
  cupAward,
  rankBy,
  trophyTotal,
  rewardRuns,
  gemMilestone,
  interval,
  treats,
  bedCost,
  islands,
} from './progression.js';
import { goodie, straw, alive } from './shores.js';
import { connectControls } from './controls.js';
import { beachIcon } from './beach.js';
import { ball, floatToy, sea, pit, furnishings, prop } from './meadow.js';
import {
  dragons,
  stage,
  xp,
  cost,
  slot,
  num,
  pad,
  packs,
  odds,
  bonuses,
  costumes,
  element,
  power,
  reserved,
  tiers,
  day,
  cycle,
  seasonName,
} from './catalog.js';
import {
  hatchDelay,
  caveLevel,
  caveCosts,
  remainingPercent,
  leagueFor,
  leagues,
  packStatus,
  timeLabel,
} from './nursery.js';
import { badgeOf, crest } from './medals.js';
import { dragonGallery, mountGallery } from './dragonGallery.js';
import { drake, egg, icon } from './art.js';
import { preferenceRows, attachMixer } from './mixer.js';
import { audio, unlock, toggle, play, buzz, islandSound } from './sound.js';
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
import { raceTime, medal, sledVersion } from './sled.js';
import { skills, stars, skillTotal, totalStars, starCount, skillList, nextTip } from './skillStars.js';
import { isExpedition } from './expeditions.js';
import { adventures, games, displayScore, recordKey, activeAdventures, pickupGame } from './adventures.js';
import { difficulties, multiplayerGames, readInvite, searchMs, skyGame, skyTrophies } from './multiplayer.js';
import { startDuel } from './duelPlay.js';
import { adventurePet } from './poses.js';
import { fishList, tiers as fishTiers } from './fishing.js';
import { specimen as fishArt } from './fishingArt.js';
import { backdrop, poster, brushes } from './arcadeArt.js';
import { callGame, testIsland, ledgerNames, exportRecord } from './cloud.js';
import { clientVersion, founderCap, darkStarter, shelfKey } from './protocol.js';
import { splashPlay } from './splashPlay.js';
import { startSession, keyboardTips } from './arcadePlay.js';
let game,
  S,
  U,
  offset = 0,
  busy = false,
  modal = '',
  lastRefresh = 0,
  preview,
  petPos = {},
  selected = 0;
const now = () => Date.now() + offset;
const fmt = (t) =>
  new Date(t).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
const wait = (t) => new Promise((r) => setTimeout(r, t));
const get = (id) => S.pets.find((p) => p.id === +id);
const owned = () => S.pets.filter((p) => p.o === U.i);
const pets = () => owned().filter((p) => p.l);
const eggsOwned = () => owned().filter((p) => p.ready);
const stock = (k) => S.pets.filter((p) => p.n === S.release.n && p.o === 0 && (k == null || p.pack === k));
const who = (p) =>
  S.people[p.o] ? S.people[p.o].name + ' · #' + pad(p.o)
    : p.o === 0 ? 'Available' : p.l ? 'Retired' : 'Expired';
const age = (p) => stage(p.l) + ' · Lv. ' + p.l;
const serial = (p) =>
  (p.r === -1 ? (p.k === darkStarter ? 'Eclipse' : 'Starter') : seasonName(p.n)) +
  ' · #' +
  pad(p.s) +
  (p.k === darkStarter
    ? ' · ' + num(S.pets.filter((q) => q.k === darkStarter).length) + ' chosen'
    : p.total ? ' / ' + num(p.total) : '');
const coin = (n, a = 22) => '<span class="coins">' + icon('Coin', a) + num(n) + '</span>';
const btn = (a, label, c = '', dis = false) =>
  '<button type="button" class="btn ' +
  c +
  '" data-a="' +
  a +
  '" ' +
  (dis ? 'disabled' : '') +
  '>' +
  label +
  '</button>';
const ctrl = (a, k, title) =>
  '<button type="button" aria-label="' +
  title +
  '" title="' +
  title +
  '" class="ctrl" data-a="' +
  a +
  '">' +
  icon(k, 25) +
  '</button>';
const circle = (k) => '<div class="roundArt">' + drake(k, 1, 0, false, true) + '</div>';
const cc = (p) =>
  '<span class="badge r' +
  p.r +
  '">' +
  (p.k === darkStarter ? 'Founder' : tiers[p.r] || 'Starter') +
  '</span>';
const tag = (k) => '<span class="type">' + icon(dragons[k].type, 21) + dragons[k].type + '</span>';

const time = (ms) => {
  let secs = Math.max(0, Math.ceil(ms / 1000));
  return secs >= 86400
    ? Math.floor(secs / 86400) + 'd ' + Math.floor((secs % 86400) / 3600) + 'h'
    : (secs >= 3600 ? pad(Math.floor(secs / 3600), 2) + 'h ' : '') +
        pad(Math.floor((secs % 3600) / 60), 2) +
        'm ' +
        pad(secs % 60, 2) +
        's';
};
const timer = (end, label = 'Ready') =>
  `<span data-t="${end}" data-finished="${label}">${time(end - now())}</span>`;
let toastTimer;
function toast(message) {
  const x = $('#toast');
  if (typeof message !== 'string' || !message.includes('class="coins"')) x.textContent = message;
  else x.innerHTML = message;
  x.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => x.classList.remove('on'), 3000);
}
function sparkle(x, y, count = 16) {
  if (document.body.classList.contains('calm')) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('i'),
      a = Math.random() * Math.PI * 2,
      r = 40 + Math.random() * count * 5;
    el.className = 'spark';
    el.style.cssText =
      'left:' +
      x +
      'px;top:' +
      y +
      'px;background:' +
      ['#fffcd3', '#ffd038', '#ffffff', '#ff8971', '#5afbf7'][i % 5] +
      ';width:' +
      (7 + Math.random() * 17) +
      'px';
    $('#air').append(el);
    el.animate(
      [
        { transform: 'scale(0) rotate(0)' },
        {
          transform: 'translate(' + Math.cos(a) * r * 0.67 + 'px,' + Math.sin(a) * r * 0.67 + 'px) scale(1)',
          offset: 0.39,
          opacity: 1,
        },
        {
          transform:
            'translate(' + Math.cos(a) * r + 'px,' + (Math.sin(a) * r + 38) + 'px) scale(.1) rotate(175deg)',
          opacity: 0,
        },
      ],
      { duration: 570 + Math.random() * 570, easing: 'ease-out' },
    ).onfinish = () => el.remove();
  }
}
const burst = () => sparkle(innerWidth / 2, innerHeight * 0.45, 42);
// A player action always takes priority over an in-flight background refresh.
let fullSync = 0,
  polling,
  islandUpdates,
  connected = false,
  confirmedAt = 0,
  locked = false;
function cloudStatus(ok) {
  connected = ok;
  if (ok) confirmedAt = Date.now();
  if ($('#cloudLabel')) $('#cloudLabel').textContent = ok ? 'Synced' : 'Offline';
  if (ok && $('#cloudLast'))
    $('#cloudLast').textContent =
      'Last confirmed ' + new Date(confirmedAt).toLocaleTimeString() + ' · Action ' + (U?.rev || 0);
  document.body.classList.toggle('unsynced', !ok);
  const el = $('#saveNotice');
  if (el) el.hidden = ok || !U;
}
function openGallery(publicView = false, book = 0) {
  if (publicView) {
    modal = 'login';
    $('#tools').hidden = true;
    $('#tools').inert = true;
    $('#scene').innerHTML = dragonGallery(logo());
  } else panel('gallery', 'Growth gallery', dragonGallery('', book), 'galleryPanel', 'contents:' + book);
  mountGallery($('.dragonDeck'), (k) => {
    unlock();
    play('chirp', k * 2);
  });
}
function accountGate(signIn) {
  locked = true;

  trail = [];
  currentRoute = '';
  $('#theatre').className = '';
  if (signIn && testIsland) {
    return panel(
      'login',
      'Admin Mode',
      `<div class="stack center"><div class="portrait">${drake(26)}</div><h3>Private test island</h3><p>Sign in with the Hatchvale owner account to test purchases with unlimited coins and gems. Your live island stays separate.</p><a target="_top" href="/account?admin=1" class="btn gold wide">Sign in to Hatchvale</a><a class="btn wide" href="/">Open live game</a></div>`,
      'compact',
      'reload',
    );
  }
  if (signIn && !U) {
    modal = 'login';
    return location.replace('/account');
  }
  panel(
    'login',
    signIn ? 'Keep your island' : 'Update Hatchvale',
    `<div class="stack center"><div class="portrait">${drake(1)}</div>
   <h3>${signIn ? 'One island on every device' : 'Reload your cloud save'}</h3>
   <p>${signIn ? 'Sign in before choosing your egg. Use the same Hatchvale account to keep your pets, serials and coins.' : 'Your session or game version changed. Reload to continue with the current keeper.'}</p>
   ${signIn ? '<a class="btn gold wide" target="_top" href="/account">Sign in to Hatchvale</a>' : btn('reload', 'Reload', 'gold wide')}</div>`,
    'compact',
    'reload',
  );
}
async function move(op, args = {}, background = false, intent) {
  if (locked || busy || (background && polling)) return false;
  polling?.abort();
  const request = new AbortController();
  if (background) polling = request;
  else busy = true;
  const timeout = setTimeout(() => request.abort(), 11000);
  try {
    const data = await callGame(
      {
        op,
        keeper: U?.i,
        rev: U?.rev || 0,
        known: background && Date.now() - fullSync < 1800000 ? S?.revision : undefined,
        ...args,
      },
      request.signal,
      intent,
    );
    if (request.signal.aborted) {
      if (!background) throw Error('Save unconfirmed. Reconnect to check your island.');
      return false;
    }
    if (data.denied || (data.state && !!data.state.test !== testIsland)) {
      locked = true;
      panel(
        'login',
        'Owner access required',
        '<div class="stack center"><p>Only the Hatchvale owner can open this test island.</p><a href="/" class="btn gold">Open Hatchvale</a></div>',
        'compact',
        'reload',
      );
      return false;
    }
    if (data.pause) {
      cloudStatus(false);
      if (!U || modal !== 'maintenance') {
        $('#theatre').className = '';
        panel(
          'maintenance',
          'Hatchvale',
          `<div class="stack center"><div class="portrait">${drake(1)}</div><p>${data.error}</p>${btn('reload', 'Try again', 'gold wide')}</div>`,
          'compact',
          'reload',
        );
      }
      return false;
    }
    if (data.signIn || data.reload) {
      cloudStatus(false);
      accountGate(data.signIn);
      return false;
    }
    cloudStatus(true);
    if (data.unchanged) {
      offset = data.now - Date.now();
      lastRefresh = Date.now();
      return true;
    }
    if (op === 'history' && data.rows) return data.rows;
    if (data.state) {
      fullSync = Date.now();
      S = data.state;
      U = S.me;
      offset = S.now - Date.now();
      lastRefresh = Date.now();
      hud();
    }
    if (data.error) throw Error(data.error);
    // Other windows fetch their own signed-in state. Never broadcast player data.
    if (op !== 'sync') islandUpdates?.postMessage('refresh');
    return data.id || true;
  } catch (e) {
    if (background && request.signal.aborted) return false;
    if (
      request.signal.aborted ||
      !navigator.onLine ||
      /Save unconfirmed|Connection lost|fetch|network/i.test(e.message)
    ) {
      cloudStatus(false);
      lastRefresh = 0;
    }
    if (background) return false;
    toast(
      e.message?.length < 88 && !e.message.includes('<')
        ? e.message
        : 'Could not save. Check your connection and try again.',
    );
    return false;
  } finally {
    clearTimeout(timeout);
    if (background) {
      if (polling === request) polling = null;
    } else busy = false;
  }
}
function tools() {
  $('#tools').innerHTML =
    ctrl(
      'sound',
      audio.fx || audio.music ? 'Sound' : 'Mute',
      audio.fx || audio.music ? 'Mute audio' : 'Enable audio',
    ) + ctrl('settings', 'Settings', 'Settings');
}
// Store routes, not stale modal HTML. Rebuild from the latest server snapshot.
let trail = [],
  currentRoute = '',
  nextRoute = '',
  restoreScroll = null;
const routes = {
  leagues: 'leagues',
  profile: 'profile',
  saves: 'saves',
  pets: 'pets',
  capacity: 'capacity',
  work: 'work',
  cup: 'cup',
  parade: 'parade',
  board: 'board',
  cave: 'cave',
  eggs: 'eggs',
  gems: 'gems',
  coins: 'coins',
  market: 'market',
  guide: 'guide',
  settings: 'settings',
  admin: 'admin',
  adminPicker: 'adminPicker',
  friends: 'friends',
  islands: 'islands',
  offer: 'offer',
};
const childRoutes = [
  'keeper',
  'walletHistory',
  'pet',
  'growth',
  'reg',
  'stock',
  'record',
  'listing',
  'price',
  'sell',
  'style',
  'pack',
  'contents',
  'specimen',
  'confirmBuy',
  'bundle',
  'visit',
  'visitorPet',
  'swap',
  'chat',
  'intro',
  'modePreview',
  'treats',
  'pit',
  'boost',
  'contact',
  'dm',
  'cup',
  'parade',
  'friends',
  'market',
  'book',
  'islands',
  'pickTheme',
];
function panel(a, title, html, style = '', back = 'close') {
  if (locked && a !== 'login') return;
  endPlay();
  const wasOpen = !!modal;
  if (!wasOpen) {
    trail = [];
    currentRoute = '';
  }
  if (a !== modal && currentRoute && wasOpen && restoreScroll === null) {
    trail.push({ route: currentRoute, top: $('.scroll')?.scrollTop || 0 });
    if (trail.length > 20) trail.shift();
  }
  if (a !== modal) currentRoute = '';
  const op = nextRoute.split(':')[0];
  if (
    childRoutes.includes(op) &&
    ({
      price: 'quote',
      visitorPet: 'viewPet',
      confirmBuy: 'confirm',
      bundle: 'gems',
      specimen: 'species',
      pit: 'mine',
      swap: 'trade',
      book: 'style',
      dm: 'chat',
      pickTheme: 'islands',
    }[op] || op) === a
  )
    currentRoute = nextRoute;
  else currentRoute ||= routes[a] || '';
  if (a === 'pet') currentRoute = 'pet:' + selected;
  if (a === 'friends') currentRoute = 'friends:' + buddyPage;
  if (a === 'contact') currentRoute = 'contact:' + visiting;
  if (a === 'visit') currentRoute = 'visit:' + visiting;
  if (a === 'style') currentRoute = 'style:' + fitting.join(':');
  if (a === 'stock' && !currentRoute) currentRoute = back;
  if (a === 'pack') currentRoute = 'pack:' + activePack;
  if (a === 'listing') currentRoute = 'listing:' + listingId;
  if (a === 'quote') currentRoute = 'price:' + focusId;
  if (a === 'market') currentRoute = 'market:' + page;
  if (a === 'chat') currentRoute = channel === 2 ? 'dm:' + visiting : 'chat:' + channel;
  nextRoute = '';
  if (a === 'results' || a === 'race' || a === 'arcadeEnd') trail = [];
  const canReturn = (trail.length || !['close', 'reload', 'backout'].includes(back)) && a !== 'retry';
  modal = a;
  $('#scene').inert = true;
  $('#tools').inert = true;
  $('#overlay').innerHTML =
    '<section class="panel ' +
    style +
    '" role="dialog" aria-label="' +
    title +
    '" aria-modal="true">' +
    '<header>' +
    (canReturn ? btn('return:' + back, 'Back', 'sm navBack') : '') +
    '<h2>' +
    title +
    '</h2>' +
    ctrl(back === 'reload' ? 'reload' : 'close', 'Close', 'Close') +
    '</header><div class="scroll">' +
    html +
    '</div></section>';
  if (wasOpen) $('#overlay .panel').classList.add('fast');
  $('#overlay').className = 'visible';
  if (restoreScroll != null) {
    const box = $('.scroll'),
      top = restoreScroll;
    restoreScroll = null;
    requestAnimationFrame(() => {
      if (box?.isConnected) box.scrollTop = top;
    });
  }
  tick();
}
function close() {
  if (locked) return;
  trail = [];
  currentRoute = '';
  nextRoute = '';
  restoreScroll = null;

  modal = '';
  $('#overlay').className = '';
  $('#overlay').innerHTML = '';
  $('#theatre').innerHTML = '';
  $('#theatre').className = '';
  waking = 0;
  if (U?.started && !$('#home')) home();
  $('#scene').inert = false;
  $('#tools').inert = false;
}
function showWelcome() {
  const early = S.founders < founderCap;
  const choices = early ? [0, 1, 2, darkStarter] : [0, 1, 2];
  $('#scene').innerHTML = `<div class="welcome">${logo()}
 <h1><em>✦</em> Choose your starter <em>✦</em></h1>
 <div class="choices eggChoices ${early ? 'hasEclipse' : ''}">${choices
   .map(
     (i) => `<button class="choice c${i}" data-a="meet:${i}">
 <div class="creature"><div class="shade"></div>${drake(i, 1, 0, true)}${i === darkStarter ? '<b class="eclipseTag">✦ Founders</b>' : ''}</div>
 <span class="plate">${icon(dragons[i].type, 34)}${dragons[i].name}</span></button>`,
   )
   .join('')}</div>
 <div class="prompt">${S.test ? 'Admin Mode · Private test island' : (S.login ? U.name : 'Local preview') + ' · #' + pad(U.i)} · Tap a hatchling to meet them${S.login && !S.test ? ' · <button class="welcomeExit" data-a="logout">Sign out</button>' : ''}</div></div>`;
}
function meet(k) {
  const d = dragons[k];
  preview = { op: 'start', k };
  play('chirp', k * 2);
  panel(
    'meet',
    'Meet ' + d.name,
    `<div class="portrait">${drake(k)}</div>
 <div class="center">${tag(k)}<strong class="badge">${d.trait}</strong></div>
 <p class="bio">${d.bio}</p>
 ${k === darkStarter ? `<p class="founderSeal">✦ Founder exclusive · ${num(Math.max(0, founderCap - S.founders))} of 1,000 places left</p>` : ''}
 ${btn('incubate', icon('Egg') + ' Choose ' + d.name, 'gold wide', !S)}
 <small class="note">Hatches in ${S.test?.fast ? '1s' : timeLabel(hatchDelay(k))} · ${S.test ? 'Private test starter' : 'Your free starter stays with you forever.'}</small>`,
    'compact',
  );
}
function stageView(content) {
  $('#scene').inert = true;
  $('#tools').inert = true;
  $('#theatre').innerHTML = content;
  $('#theatre').className = 'show';
}
let waking = 0;
async function incubate() {
  if (!(await move('start', { k: preview.k }))) {
    if (locked || !(await move('sync'))) return;
    close();
    if (U.started) home();
    else if (U.starterEgg) warm(U.starterEgg);
    else showWelcome();
    return;
  }
  close();
  warm(U.starterEgg);
}
function nest(p) {
  return `<div class="nest">${landmark('cave', caveLevel(U))}${p ? '<div class="nestEgg">' + egg(p.k) + '</div>' : ''}</div>`;
}
function warm(id) {
  let p = get(id);
  if (!p?.ready || p.o !== U.i) return close();
  modal = 'hatching';
  waking = id;
  play('open');
  stageView(`<div class="ritual"><h2 class="big">Incubation cave</h2>
 <div class="nestBig">${nest(p)}</div>
 <div class="warmth"><div class="bar"><i id="heat"></i></div><div class="hint">${timer(p.ready)}</div></div>
 ${p.r < 0 ? '' : btn('close', 'Back to island', 'gold')}</div>`);
  tick();
}
async function crack() {
  if (!waking || busy) return;
  const id = waking;
  waking = 0;
  const q = get(id);
  const waitAt = $('.warmth');
  if (!q || !waitAt) return;
  waitAt.innerHTML = '';
  $('.ritual button')?.remove();
  const shell = $('.nestBig .nestEgg');
  play('crack');
  shell.innerHTML = egg(q.k, 1);
  await wait(420);
  buzz(12);
  play('crack', 4);
  shell.innerHTML = egg(q.k, 2);
  await wait(420);
  if (!(await move('reveal', { id }))) {
    await move('sync');
    if (locked) return;
    if (get(id)?.ready) {
      stageView('<div class="ritual">' + btn('retryEgg:' + id, 'Retry hatch', 'gold') + '</div>');
      return;
    }
    if (!get(id)?.l) {
      close();
      return;
    }
  }
  const p = get(id);
  selected = id;
  buzz(12);
  play('crack', 8);
  $('.nestBig').classList.add('shine');
  await wait(470);

  play('hatch');
  buzz([28, 50, 48]);
  burst();
  home();
  if (!document.body.classList.contains('calm')) {
    for (let i = 0; i < 16; i++) {
      const flake = document.createElement('i'),
        side = i % 2 ? 1 : -1;
      flake.className = 'flake';
      $('#air').append(flake);
      const dx = side * (70 + Math.random() * Math.min(210, innerWidth * 0.34)),
        dy = 80 + Math.random() * 130;
      flake.animate(
        [
          { opacity: 0, transform: 'translate(0,0) scale(.5)' },
          {
            opacity: 1,
            transform: 'translate(' + dx * 0.61 + 'px,-' + dy + 'px) rotate(' + side * 110 + 'deg)',
            offset: 0.43,
          },
          { opacity: 0, transform: 'translate(' + dx + 'px,150px) rotate(' + side * 290 + 'deg)' },
        ],
        { duration: 860 + Math.random() * 360, easing: 'ease-out' },
      ).onfinish = () => flake.remove();
    }
  }
  modal = 'revealed';
  stageView(`<div class="ritual reveal"><h2 class="big">Hello, ${p.name}!</h2><div class="cradle"><i class="ray"></i><div class="shade"></div>${drake(p.k, 1, 0, true)}</div><div class="hint">${p.r < 0 ? tag(p.k) : cc(p)} &nbsp; ${serial(p)}</div>
 <div class="rename"><input id="newname" value="${p.name}" maxlength="14" aria-label="Pet name" autocomplete="off"/>${btn('keep:' + id, 'Come home', 'gold')}</div></div>`);
}
let testLevel = 1;
const testLevels = [1, 15, 45, 99];
function adminPanel() {
  if (!S?.canTest) return;
  if (!S.test) {
    panel(
      'admin',
      'Admin Mode',
      `<div class="stack center">
   <div class="testHero">${drake(26)}<div><h3>Private test island</h3><span>${infiniteBalance('Coin')} ${infiniteBalance('Gem')}</span></div></div>
   <p>Spend freely, try every pet and review real prices. Your test island saves separately. Live pets, stock, ranks and trades stay untouched.</p><a class="btn ownerButton wide" href="/?admin=1">Open test island</a></div>`,
      'compact',
      'settings',
    );
    return;
  }
  const { fast, spent, recent } = S.test;
  panel(
    'admin',
    'Admin Mode',
    `<div class="stack playtest">
 <div class="testHero">${drake(U.started ? (pets()[0]?.k ?? 26) : 26)}<div><h3>Test island</h3><span>${infiniteBalance('Coin')} ${infiniteBalance('Gem')}</span><small>Unlimited · Private save</small></div></div>
 <div class="row"><strong>Spent</strong><div class="testCost">${coin(spent.coins)} ${gem(spent.gems)}</div></div>
 ${recent.length ? `<details><summary>Recent purchases</summary>${recent.map((r) => `<div class="row"><span>${ledgerNames[r.reason] || 'Test purchase'}</span><span>${r.delta_coins ? coin(-r.delta_coins) : gem(-r.delta_gems)}</span></div>`).join('')}</details>` : ''}
 <div class="row"><strong>Incubation</strong>${btn('testFast', fast ? '1 second' : 'Normal time', fast ? 'teal sm' : 'sm')}</div>
 ${
   U.started
     ? `<div class="row"><h3>Test pets</h3><b>${owned().length} / ${U.cap} slots</b></div>
 <div class="testRoster">${owned()
   .map(
     (p) =>
       `<button data-a="testAdjust:${p.id}" aria-label="Adjust ${dragons[p.k].name}">${p.l ? drake(p.k, p.l, p.hat, false, true) : egg(p.k)}<span>${p.l ? 'Lv. ' + p.l : 'Egg'}</span></button>`,
   )
   .join('')}</div>
 <small>Tap a pet to change its level or free a slot.</small>
 ${slots() ? btn('adminPicker', 'Add a test pet', 'gold wide') : U.cap < 8 ? btn('capacity', 'Unlock another slot', 'gold wide') : '<small>Remove a test pet to make space.</small>'}
 <div class="split">${btn('eggs', 'Hatchery', 'sky sm')}${btn('shop', 'Shop', 'teal sm')}</div>`
     : '<small>Choose your test starter to start spending.</small>'
 }
 <small>Test packs refill. Market, chat, ranks and serials are separate from the live game.</small>
 <a class="btn ownerButton wide" href="/">Return to live island</a>
 ${btn('testReset', 'Reset test island', 'sm wide')}
 </div>`,
    'compact',
  );
}
function infiniteBalance(key, size = 25) {
  return `<span class="coins infinity" aria-label="Unlimited ${key === 'Coin' ? 'coins' : 'gems'}">${icon(key, size)}<b>∞</b></span>`;
}
function adminPicker() {
  if (!S?.test) return;
  panel(
    'adminPicker',
    'Add a test pet',
    `<div class="stack">
 <div class="testLevels">${testLevels.map((l) => btn('testAge:' + l, 'Lv. ' + l, 'sm ' + (l === testLevel ? 'teal' : ''))).join('')}</div>
 <div class="testDex">${dragons.map((d) => `<button data-a="testGive:${d.i}">${drake(d.i, testLevel, 0, false, true)}<strong>${d.name}</strong></button>`).join('')}</div>
 </div>`,
    'packPanel',
    'admin',
  );
}
function adjustTestPet(id) {
  const p = get(id);
  if (!p || p.o !== U.i) return;
  const free = !p.ask && !reserved(U, p.id);
  panel(
    'testAdjust',
    dragons[p.k].name,
    `<div class="stack center">
 <div class="portrait">${p.l ? drake(p.k, p.l, p.hat) : egg(p.k)}</div>
 ${free ? (p.l ? `<h3>Test level</h3><div class="testLevels">${testLevels.map((l) => btn('testChange:' + id + ':' + l, 'Lv. ' + l, 'sm ' + (p.l === l ? 'teal' : ''))).join('')}</div>` : '') : '<p>Finish this pet’s activity first.</p>'}
 ${free && p.r >= 0 ? btn('testRemove:' + id, 'Remove from test island', 'red wide') : ''}
 </div>`,
    'compact',
    'admin',
  );
}
function settings() {
  panel(
    'settings',
    'Settings',
    `<div class="stack">${S?.canTest ? btn('admin', S.test ? 'Admin Mode · Test controls' : 'Admin Mode', 'ownerButton wide') : ''}${preferenceRows()}
 ${U?.started ? btn('saves', 'Cloud save &amp; devices', 'gold wide') + btn('guide', 'Keeper’s guide', 'sky wide') : ''}
 ${S?.login && !S.test ? btn('loginSettings', 'Email sign-in', 'sky wide') : ''}
 ${btn('gallery', 'Pet growth gallery', 'sky wide')}
 ${installRequest ? btn('install', 'Install Hatchvale', 'teal wide') : ''}
 ${document.fullscreenEnabled ? btn('fullscreen', document.fullscreenElement ? 'Exit full screen' : 'Full screen', 'sm wide') : ''}
 <p class="fine">Progress saves automatically to this account. Daily results settle at midnight UTC. Earn coins on the island or exchange gems at the coin counter.</p></div>`,
    'compact',
  );
}
function tick() {
  const t = now();
  oreTick(t);
  $$('[data-t]').forEach((el) => {
    const n = +el.dataset.t;
    el.textContent =
      n <= t ? el.dataset.finished || 'Ready' : n - t < 60000 ? Math.ceil((n - t) / 1000) + 's' : time(n - t);
  });
  $$('[data-eggstate]').forEach((el) => {
    if (t >= +el.dataset.eggstate && el.textContent !== 'Ready to hatch') el.textContent = 'Ready to hatch';
  });
  if (modal === 'hatching' && waking && S) {
    let p = get(waking);
    if (p?.ready) {
      $('#heat').style.width = clamp(((t - p.sealed) / (p.ready - p.sealed)) * 100, 0, 100) + '%';
      if (t >= p.ready) void crack();
    }
  }
  if ($('#nestSpot') && U?.started)
    $('#nestSpot').classList.toggle(
      'done',
      eggsOwned().some((p) => p.ready <= t),
    );
}
let installRequest;
function backStep() {
  if (ride) {
    ride.pause();
    return;
  }
  if (!modal) {
    endPlay();
    return;
  }
  if (['hatching', 'unseal', 'revealed', 'arcade', 'login', 'maintenance'].includes(modal)) return;
  const back = $('.navBack');
  if (back) back.click();
  else close();
}
export async function start() {
  if ($('#scene') || $('#guestScene')) return;
  game = $('#game');
  if (!testIsland && new URLSearchParams(location.search).get('guest') === '1') return startBeta(game);
  game.innerHTML =
    '<div id="world"></div><div id="scene"></div><div id="tools"></div><div id="overlay"></div><div id="theatre"></div><div id="air"></div><div id="toast" role="status"></div>';
  try {
    document.body.classList.toggle(
      'calm',
      localStorage.getItem('valeCalm') === '1' ||
        (localStorage.getItem('valeCalm') == null && matchMedia('(prefers-reduced-motion: reduce)').matches),
    );
  } catch {}
  let layoutTimer;
  matchMedia('(max-aspect-ratio: 1/1)').addEventListener('change', () => {
    clearTimeout(layoutTimer);
    layoutTimer = setTimeout(() => {
      if (U?.started && $('#home') && $('#home').dataset.tall !== String(shoreTall())) home();
    }, 220);
  });
  tools();
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installRequest = event;
    if (modal === 'settings') settings();
  });
  function islandControls() {
    attachMixer(game, tools);
    connectControls({
      onRace() {
        return false;
      },
      onRide(cmd) {
        if (!ride) return false;
        if (ride.paused() && !cmd[1]) {
          ride.pad(cmd);
          return false;
        }
        return ride.pad(cmd);
      },
      back: backStep,
    });
    document.addEventListener('click', act);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') backStep();
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && $('.dragonDeck')) {
        e.preventDefault();
        $('.flipDragon[data-step="' + (e.key === 'ArrowLeft' ? -1 : 1) + '"]').click();
      }
      if (
        e.key === 'Enter' &&
        !e.isComposing &&
        e.target.tagName === 'INPUT' &&
        e.target.id !== 'gemQuantity'
      )
        e.target.nextElementSibling?.closest('button')?.click();
    });
  }
  $('#scene').innerHTML = `<div class="loader loadingSave">${egg(1)}<span>Loading your island…</span></div>`;
  game.insertAdjacentHTML(
    'beforeend',
    '<button id="saveNotice" data-a="reconnect" hidden>Offline · Reconnect</button>',
  );
  window.addEventListener('offline', () => cloudStatus(false));
  window.addEventListener('online', () => {
    lastRefresh = 0;
    refresh();
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:')
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  const ok = await move('sync');
  if ($('#guestScene')) return;
  islandControls();
  if (U?.starterEgg) {
    close();
    warm(U.starterEgg);
  } else if (U?.started) {
    if (modal === 'meet') close();
    home();
    pendingSave = loadReplay(saveKey(U.i, testIsland), U);
    if (pendingSave) retryPanel(true);
    else if (!openInvitation()) offerPublicName();
  } else if (ok) showWelcome();
  if (!ok && modal !== 'login' && modal !== 'maintenance')
    panel(
      'retry',
      'Connection lost',
      '<p>Couldn’t load your island.</p>' + btn('reload', 'Try again', 'gold wide'),
      'compact',
      'reload',
    );
  try {
    islandUpdates = new BroadcastChannel(testIsland ? 'hatchvale-playtest' : 'hatchvale-island');
    islandUpdates.onmessage = ({ data }) => {
      if (data !== 'refresh') return;
      lastRefresh = 0;
      refresh();
    };
  } catch {
    /* Periodic refresh also works in browsers without channels. */
  }
  window.addEventListener('hashchange', openInvitation);
  setInterval(tick, 500);
  setInterval(refresh, 3500);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      tick();
      refresh();
    }
  });
}
async function refresh() {
  if (
    !U?.started ||
    modal === 'maintenance' ||
    locked ||
    busy ||
    document.hidden ||
    Date.now() - lastRefresh <
      (['friends', 'keeper', 'contact', 'chat', 'listing', 'market', 'reg', 'stock', 'record', 'visit', 'quote'].includes(modal)
        ? 3200
        : 14000) ||
    ['race', 'hatching', 'revealed', 'unseal', 'arcade'].includes(modal)
  )
    return;
  const beforeWallet = [U.coins, U.gems].join('/'),
    beforeCave = caveLevel(U),
    beforeMine = JSON.stringify([U.mine, U.mineLevel]),
    beforeCup = JSON.stringify([U.entry, U.mail, S.skyRanks]),
    beforeHeld = held(S, U.i),
    beforePets = JSON.stringify(S.pets),
    beforeBase = JSON.stringify([U.bed, U.islands, U.portrait, U.ward, U.watch]),
    beforeClan = U.clan,
    beforeClanList = JSON.stringify(S.clans);
  const previousRuns = JSON.stringify([U.run, U.lastRuns]),
    previousLimit = U.cap;
  const social = JSON.stringify([U.friends, U.requests, S.trades, S.people, S.threads]),
    old = JSON.stringify([owned(), U.garden, U.base, U.mine, U.island]),
    oldWard = JSON.stringify(S.release.stock),
    oldRanks = JSON.stringify(S.ranks),
    oldListings = JSON.stringify(S.pets.filter((p) => p.ask)),
    round = S.round,
    qty = stock().length,
    week = S.release.n;
  const prevState = S;
  if (await move('sync', {}, true)) {
    if (S === prevState) return;
    const changes = old !== JSON.stringify([owned(), U.garden, U.base, U.mine, U.island]);
    const walletChanged = beforeWallet !== [U.coins, U.gems].join('/');
    const changedPets = beforePets !== JSON.stringify(S.pets);
    const changedBase = beforeBase !== JSON.stringify([U.bed, U.islands, U.portrait, U.ward, U.watch]);
    const changedSlots = previousLimit !== U.cap || beforeHeld !== held(S, U.i);
    const differentListings = oldListings !== JSON.stringify(S.pets.filter((p) => p.ask));
    const newRound = round !== S.round;
    const changedRanks = oldRanks !== JSON.stringify(S.ranks);
    const changedSocial = social !== JSON.stringify([U.friends, U.requests, S.trades, S.people, S.threads]);
    const stayAt = $('.scroll')?.scrollTop;
    const initialModal = modal;
    if (changes || newRound || changedBase) {
      if (!pets().some((p) => p.id === selected) && modal) close();
      home();
    }
    if (modal === 'saves') saveCenter();
    if (modal === 'coins' && walletChanged && $('#gemQuantity')) {
      const n = $('#gemQuantity').value;
      coinShop(coinTarget);
      updateCoinShop(n);
      toast('Balance updated. Check the totals before exchanging.');
    }
    if (modal === 'gems' && walletChanged) gemsPage(+$('.bundles .chosen')?.dataset.a.split(':')[1] || 25);
    if (modal === 'capacity' && (walletChanged || changedSlots)) U.cap < 8 ? capacity() : collection();
    if (modal === 'pet' && (changes || walletChanged)) pet(selected);
    if (modal === 'treats' && (walletChanged || changedBase || changes)) cafe(+currentRoute.split(':')[1]);
    if (modal === 'islands' && (walletChanged || changedBase || changes))
      themeShop(+$('.atlas .highlight').dataset.a.split(':')[1]);
    if (modal === 'boost' && (changes || walletChanged)) boost(+currentRoute.split(':')[1]);
    if (modal === 'cave' && (changes || walletChanged || beforeCave !== caveLevel(U))) cave();
    if (modal === 'contents' && (qty !== stock().length || S.release.n !== week)) showContents(activePack);
    if (modal === 'leagues' && (changedSocial || newRound)) leagueHall();
    if (
      ['cup', 'parade'].includes(modal) &&
      (newRound || changedRanks || changes || beforeCup !== JSON.stringify([U.entry, U.mail, S.skyRanks]))
    )
      modal === 'cup'
        ? cup(+currentRoute.split(':')[1] || selected)
        : parade(+currentRoute.split(':')[1] || selected);
    if (modal === 'board' && (newRound || changedRanks || changedSocial)) standings(boardAll);
    if (
      (modal === 'work' || modal === 'intro') &&
      (round !== S.round ||
        previousRuns !== JSON.stringify([U.run, U.lastRuns]) ||
        (modal === 'work' &&
          group === 'Circuit' &&
          JSON.stringify(prevState.circuitRanks) !== JSON.stringify(S.circuitRanks)))
    )
      work();
    if (
      modal === 'mine' &&
      (changes || walletChanged || beforeMine !== JSON.stringify([U.mine, U.mineLevel]))
    )
      mineScreen(+currentRoute.split(':')[1] || selected);
    if (modal === 'pets' && (changes || changedSlots || walletChanged || differentListings)) collection();
    if (modal === 'keeper' && (changedSocial || changedPets)) keeperCard(+currentRoute.split(':')[1]);
    if (modal === 'reg' && (changedPets || changedSocial))
      registry(currentRoute.includes(':') ? +currentRoute.split(':')[1] : S.release.n);
    if (modal === 'stock' && (changedPets || changedSocial)) {
      const [, n, k] = currentRoute.split(':');
      if (k != null) ledger(+n, +k);
    }
    if (modal === 'record' && (changedPets || changedSocial) && currentRoute.startsWith('record:'))
      record(+currentRoute.split(':')[1]);
    if (modal === 'market' && (changedPets || changedSlots || walletChanged || changedBase)) drawMarket();
    if (modal === 'listing' && (differentListings || walletChanged || changedSlots || changedSocial)) {
      const draft = +$('#bidValue')?.value;
      listing(listingId);
      if ($('#bidValue') && draft >= +$('#bidValue').min && draft <= +$('#bidValue').max)
        $('#bidValue').value = draft;
    }
    if (modal === 'confirm' && (differentListings || walletChanged || changedSlots)) {
      const p = get(+currentRoute.split(':')[1]);
      if (!p?.ask || checkoutKey(p) !== confirmedListing) {
        trail = [];
        currentRoute = '';
        toast('Listing changed. Check the current price and bid credit.');
        if (p?.ask) listing(p.id);
        else market(1);
      } else ask(p);
    }
    if (modal === 'quote' && (changedPets || changedBase)) pricePage(focusId);
    if (modal === 'friends' && (changedSocial || changedPets)) {
      const field = $('#keeperSearch');
      const focused = field && field === document.activeElement;
      const caret = field?.selectionStart;
      friends(buddyPage);
      if (focused) {
        $('#keeperSearch').focus({ preventScroll: true });
        $('#keeperSearch').setSelectionRange(caret, caret);
      }
    }
    if (modal === 'visit' && (changedSocial || changedPets)) visit(visiting);
    if (modal === 'viewPet' && (changedSocial || changedPets)) visitorPet(+currentRoute.split(':')[1]);
    if (
      modal === 'style' &&
      (changes ||
        changedBase ||
        walletChanged ||
        week !== S.release.n ||
        oldWard !== JSON.stringify(S.release.stock))
    ) {
      const [id, k] = fitting;
      if (get(id)?.o === U.i) wardrobe(id, k);
      else close();
    }
    if (modal === 'contact' && (changedSocial || changedPets)) contact(visiting);
    if (modal === 'trade' && (changedSocial || changedPets)) trade(tradePick.k, tradePick.id, tradePick.take);
    if (modal === 'chat') {
      if (channel === 2 && !U.friends.includes(visiting)) {
        close();
        friends(0);
      } else if (channel === 1 && (beforeClan !== U.clan || beforeClanList !== JSON.stringify(S.clans))) {
        const draft = $('#chatbox')?.value || $('#clan')?.value;
        chat(1);
        const field = $('#chatbox') || $('#clan');
        if (beforeClan === U.clan && draft && field) field.value = draft;
      } else lines();
    }
    if (
      (modal === 'eggs' || (modal === 'species' && S.release.n !== week)) &&
      (qty !== stock().length || S.release.n !== week || walletChanged || changedSlots || changes)
    )
      eggs();
    if (modal === 'species' && (qty !== stock().length || beforeCave !== caveLevel(U))) {
      const [, k, pack] = currentRoute.split(':');
      specimen(+k, +pack);
    }
    if (
      modal === 'pack' &&
      (qty !== stock().length || S.release.n !== week || walletChanged || changedSlots || changes)
    )
      showPack(activePack);
    if (stayAt && modal === initialModal && $('.scroll') && modal !== 'chat') $('.scroll').scrollTop = stayAt;
  }
}

async function act(e) {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  let route = el.dataset.a;
  if (route.startsWith('return:')) {
    if (busy) return;

    const prev = trail.pop();
    restoreScroll = prev?.top ?? 0;
    route = prev?.route || route.slice(7);
  }
  nextRoute = route;
  const [a, b, c, d] = route.split(':'),
    n = +b,
    v = +c;
  unlock();
  if (!['hit', 'left', 'right', 'jump', 'swim', 'ball', 'toy'].includes(a)) play();
  if (busy && !['sound', 'meet', 'settings', 'close'].includes(a)) return;
  if (modal && !el.closest('#overlay,#theatre')) return;
  switch (a) {
    case 'admin':
      return adminPanel();
    case 'adminPicker':
      return adminPicker();
    case 'testAge':
      testLevel = n;
      return adminPicker();
    case 'testGive':
      if (!S?.test) return;
      {
        const id = await move('adminPet', { k: n, level: testLevel });
        if (id) {
          selected = id;
          close();
          home();
          burst();
          play('hatch');
          buzz([28, 50, 48]);
          pet(id);
        }
      }
      return;
    case 'testAdjust':
      if (S?.test) return adjustTestPet(n);
      return;
    case 'testChange':
      if (S?.test && (await move('adminLevel', { id: n, level: v }))) {
        close();
        home();
        pet(n);
        play('win');
      }
      return;
    case 'testRemove':
      if (S?.test && (await move('adminRemove', { id: n }))) {
        close();
        home();
        adminPanel();
      }
      return;
    case 'testFast':
      if (S?.test && (await move('adminFast', { fast: !S.test.fast }))) adminPanel();
      return;
    case 'testReset':
      if (S?.test)
        panel(
          'resetTest',
          'Reset test island?',
          `<div class="stack center"><p>Clear your test pets, purchases and spending totals and choose a new test starter. Your live island stays unchanged.</p>${btn('resetConfirmed', 'Reset test island', 'red wide')}${btn('return:admin', 'Keep testing', 'wide')}</div>`,
          'compact',
          'admin',
        );
      return;
    case 'resetConfirmed':
      if (S?.test && (await move('adminReset', { confirm: true }))) location.reload();
      return;
    case 'retrySave':
      return retrySave();
    case 'reconnect':
      if (pendingSave) return retrySave();
      if (await move('sync')) {
        if (U.started) home();
        else if (U.starterEgg) warm(U.starterEgg);
        else showWelcome();
        toast('Island synced');
      }
      return;
    case 'loginSettings':
      return loginSettings();
    case 'saves':
      return saveCenter();
    case 'walletHistory':
      return walletHistory(n || 0);
    case 'exportKeeper':
      return exportRecord(U, owned(), S.release, now());
    case 'meet':
      return meet(n);
    case 'install': {
      if (installRequest) {
        const pending = installRequest;
        installRequest = null;
        await pending.prompt();
        settings();
      }
      return;
    }
    case 'fullscreen': {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
        close();
      } catch {
        toast('Full screen is unavailable here.');
      }
      return;
    }
    case 'settings':
      return settings();
    case 'sound': {
      let on = audio.music || audio.fx;
      for (let k of ['music', 'fx']) if (audio[k] === on) toggle(k);
      tools();
      if (!on) play('open');
      return;
    }
    case 'logout': {
      try {
        const res = await fetch('/api/account/logout', {method:'POST',headers:{'X-Hatchvale':'play','Content-Type':'application/json'},body:'{}'});
        if(!res.ok) throw Error();
        return location.replace('/account');
      } catch { return toast('Reconnect to sign out.'); }
    }
    case 'reload':
      return location.reload();
    case 'guide':
      return guide();
    case 'close':
    case 'backout':
      return close();
    case 'incubate':
      return incubate();

    case 'keep':
      if (
        $('#newname').value !== get(n).name &&
        !(await move('rename', { id: n, name: $('#newname').value }))
      )
        return;
      close();
      home();
      play('chirp');
      if (openInvitation()) return;
      offerPublicName();
      if (modal) return;
      if (owned().length === 1) toast('Tap your pet to play together, or pick an adventure!');
      return;
    default:
      return interact(a, n, v, b, c, d, e, el);
  }
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const talk = (msg, x, y) => {
  const el = document.createElement('div');
  el.className = 'talk';
  el.innerHTML = msg;
  el.style.cssText = 'top:' + y + 'px;left:' + clamp(x, 85, innerWidth - 85) + 'px';
  $('#air').append(el);
  setTimeout(() => el.remove(), 1960);
};
const dock = [
  ['pets', 'Paw', 'Pets'],
  ['work', 'Map', 'Adventures'],
  ['eggs', 'Egg', 'Hatchery'],
  ['cup', 'Trophy', 'Sky Cup'],
  ['parade', 'Rosette', 'Pet Parade'],
  ['market', 'Shop', 'Market'],
  ['shop', 'Bag', 'Shop'],
];
let playing = 0;
// Each picture has its own shoreline and anchors. Keep the interaction tray intact on transient viewport changes.
const shoreTall = () => matchMedia('(max-aspect-ratio: 1/1)').matches;
function redrawDock() {
  const p = get(playing);
  const list = p
    ? [
        ['pet:' + p.id, 'Card', 'Pet card'],
        ['cuddle', 'Heart', 'Cuddle'],
        ['treats:' + p.id, 'Coconut', 'Treats'],
        ['swim', 'Float', 'Float'],
        ['style:' + p.id, 'Shirt', 'Dress up'],
        ...(U.bed
          ? [['nap:' + p.id, 'Bed', $('#buddy' + p.id)?.classList.contains('bedded') ? 'Wake' : 'Sleep']]
          : []),
        ['finishPlay', 'Close', 'Done'],
      ]
    : dock;
  const bar = $('.dock');
  if (!bar) return;
  bar.classList.toggle('playing', !!p);
  bar.setAttribute('aria-label', p ? 'Play with ' + p.name : 'Island menu');
  const colors = p
    ? ['#ffbd65', '#a4e987', '#74e3f7', '#ffce44', '#ff9483', '#b7a4ff', '#fffbed']
    : ['#ffbd65', '#a4e987', '#74e3f7', '#ffce44', '#ffa2d6', '#ff9483', '#b7a4ff'];
  bar.innerHTML = list
    .map(
      ([a, k, txt], i) =>
        `<button aria-label="${txt}" data-a="${a}" id="${a.split(':')[0]}Icon" style="--bg:${colors[i]}">${k === 'Bed' ? straw() : beachIcon(k)}<label>${txt}</label></button>`,
    )
    .join('');
  $('#paradeIcon')?.classList.toggle('notify', !!U.mail.length);
}
function buddySelect(id) {
  selected = id;
  const button = $('.sides button:last-child');
  if (button) button.dataset.a = 'style:' + id;
}
function focusPet(id) {
  const el = $('#buddy' + id);
  if (!el) return;
  if (el.classList.contains('bedded')) {
    stopActivity(el);
    play('chirp');
    redrawDock();
    return;
  }
  if (playing === id) return pet(id);
  buddySelect(id);
  playing = id;
  redrawDock();
  $$('.buddy').forEach((b) => b.toggleAttribute('data-playing', b === el));
  play('chirp', get(id).k % 6);
  cuddle(el);
}
function endPlay() {
  if (!playing) return;
  playing = 0;
  $$('.buddy[data-playing]').forEach((b) => b.removeAttribute('data-playing'));
  redrawDock();
}
function cuddle(el) {
  if (!el) return;
  if (el.classList.contains('bedded')) {
    stopActivity(el);
    redrawDock();
  }
  el.classList.remove('asleep');
  mood(el, 'happy', 1950);
  const box = el.getBoundingClientRect();
  for (let i = 0; i < 3; i++)
    setTimeout(() => {
      if (!modal && el.isConnected)
        talk(icon('Heart', i === 1 ? 35 : 23), box.x + box.width * (0.35 + i * 0.16), box.y + 12);
    }, i * 155);
}
function stopActivity(el) {
  if (!el) return;
  const from = el.classList.contains('floating') ? el.getBoundingClientRect() : null;
  clearTimeout(el.stopToy);
  el.classList.remove('drinking', 'floating', 'asleep', 'dance', 'walk', 'bedded', 'munching');
  el.snack = 0;
  el.querySelectorAll('.toy').forEach((x) => x.remove());
  if (from && el.isConnected) {
    el.style.setProperty('--walk', '0ms');
    beachHop(el, from);
  }
}
function beachHop(el, from) {
  if (document.body.classList.contains('calm')) return;
  const to = el.getBoundingClientRect();
  const dx = from.left + from.width / 2 - to.left - to.width / 2,
    dy = from.bottom - to.bottom;
  const scale = from.width / to.width;
  el.getAnimations()
    .filter((a) => a.id === 'shore-hop')
    .forEach((a) => a.cancel());
  el.animate(
    [
      { translate: dx + 'px ' + dy + 'px', scale },
      {
        translate: dx * 0.5 + 'px ' + (Math.min(0, dy) - innerHeight * 0.06) + 'px',
        scale: (scale + 1) * 0.51,
        offset: 0.45,
      },
      { translate: '0px 0px', scale: '1.06 .94', offset: 0.9 },
      { translate: '0px 0px', scale: 1 },
    ],
    { id: 'shore-hop', duration: 530, easing: 'ease-in-out' },
  );
}
function cafe(id) {
  const p = get(id);
  if (!p || p.o !== U.i || p.id === U.mine?.id) return collection();
  panel(
    'treats',
    'Beach café',
    `<div class="stack">
 <div class="row"><strong>For ${p.name}</strong>${walletCoin()}</div>
 <div class="snacks">${treats.map(([title, c], i) => `<button data-a="feed:${id}:${i}" ${U.coins < c ? 'disabled' : ''}><div>${goodie(i)}</div><strong>${title}</strong>${c ? coin(c, 18) : 'Free'}</button>`).join('')}</div>
 <div class="bedShop">${straw()}<div><strong>Straw bed</strong><small>${U.bed ? 'Shared by your pets' : 'Permanent · One pet at a time'}</small></div>
 ${U.bed ? btn('nap:' + id, $('#buddy' + id)?.classList.contains('bedded') ? 'Wake' : 'Sleep', 'teal sm') : btn('buyBed:' + id, 'Buy ' + coin(bedCost, 18), 'gold sm', U.coins < bedCost)}</div>
 <small class="center">Each serving is just for fun. No stat bonuses.</small>
 </div>`,
    'cafePanel',
  );
}
function goToSleep(id) {
  const el = $('#buddy' + id);
  if (!el || !U.bed) return;
  const wake = el.classList.contains('bedded');
  $$('.bedded').forEach(stopActivity);
  stopActivity(el);
  if (wake) {
    cuddle(el);
    play('chirp');
    redrawDock();
    return;
  }
  el.classList.remove('happy');
  el.classList.add('asleep', 'bedded');
  el.insertAdjacentHTML(
    'afterbegin',
    '<span class="toy snooze">' + straw() + '</span><span class="toy zz">Z z z</span>',
  );
  if (playing === id) redrawDock();
  play('nap');
}
function feed(id, k) {
  const el = $('#buddy' + id);
  if (!el) return;
  stopActivity(el);
  playing = id;
  buddySelect(id);
  redrawDock();
  el.setAttribute('data-playing', '');
  const chew = k >= 3;
  el.classList.add(chew ? 'munching' : 'drinking');
  el.classList.remove('dance');
  const tag = (el.snack = Date.now());
  el.querySelector('.bounce').insertAdjacentHTML(
    'beforeend',
    `<span class="toy serving ${chew ? 'edible' : 'sipCup'}">${goodie(k)}</span>`,
  );
  const serving = el.querySelector('.serving');
  for (let i = 0; i < 3; i++)
    setTimeout(
      () => {
        if (!el.isConnected || el.snack !== tag) return;
        play(chew ? 'bite' : 'sip', i * 2);
        mood(el, 'happy', 520);
        if (chew) {
          serving.style.clipPath = 'inset(' + [12, 34, 56][i] + '% 0 0 0 round 15%)';
          serving.style.marginBottom = 4 + i * 5 + '%';
        }
        const r = serving.getBoundingClientRect();
        if (!modal) sparkle(r.left + r.width / 3, r.top + r.height * 0.3, chew ? 5 : 3);
      },
      580 + i * 1100,
    );
  el.stopToy = setTimeout(() => {
    stopActivity(el);
    if (!modal && el.isConnected) cuddle(el);
  }, 3900);
}
function takeBreak() {
  const el = $('#buddy' + playing);
  if (!el) return endPlay();
  stopActivity(el);
  play('splash');
  $$('.buddy.floating').forEach(stopActivity);
  el.insertAdjacentHTML('afterbegin', '<span class="toy backTube">' + floatToy(false) + '</span>');
  el.insertAdjacentHTML(
    'beforeend',
    '<span class="toy frontTube">' + floatToy(true) + '</span><span class="toy ripples"></span>',
  );
  const from = el.getBoundingClientRect();
  el.classList.add('floating');
  redrawDock();
  beachHop(el, from);
  el.stopToy = setTimeout(() => {
    stopActivity(el);
    if (el.isConnected && !modal) play('splash');
  }, 12000);
}
const playEffects = { play, sparkle, mood, toast, wait, quiet: () => !!modal };
function toss() {
  return volley(playing, playEffects);
}
function playAt(k, el) {
  if (U.base.includes(k)) return visitProp(k, el, playing, playEffects);
}
function hud() {
  if (!$('#stats') || !U || !pets().length) return;
  const primary = pets().find((p) => p.id === U.portrait) || pets()[0];
  const signature = [
    U.name,
    U.coins,
    U.gems,
    trophyTotal(U),
    primary.id,
    primary.l,
    primary.hat,
    owned().length,
    U.cap,
    held(S, U.i),
  ].join('|');
  if ($('#stats').dataset.rendered !== signature) {
    const stats = $('#stats');
    const last = stats.dataset.funds?.split(',').map(Number),
      current = [U.coins, U.gems, trophyTotal(U)];
    stats.dataset.funds = current.join(',');
    $('#stats').dataset.rendered = signature;
    $('#stats').innerHTML =
      `<button class="profile ${S.test ? 'ownerButton' : ''}" data-a="${S.test ? 'admin' : 'profile'}"><div class="roundArt">${drake(primary.k, primary.l, primary.hat, false, true)}</div><span>${S.test ? 'Admin Mode' : U.name}<small>#${pad(U.i)} · ${owned().length + held(S, U.i)} / ${U.cap} slots</small></span></button>
 <button type="button" class="topstat coinReadout" data-a="coins" aria-label="${S.test ? 'Admin Mode · Unlimited coins' : 'Buy coins with gems · ' + num(U.coins) + ' coins'}" title="${S.test ? 'Admin Mode' : 'Buy coins with gems'}">${S.test ? infiniteBalance('Coin', 32) : coin(U.coins, 32)}<i aria-hidden="true">+</i></button><button class="topstat gemStat" data-a="gems" aria-label="Gem pouch">${S.test ? infiniteBalance('Gem', 31) : gem(U.gems, 31)}</button><button class="topstat trophyStat" data-a="leagues" title="${leagues[leagueFor(trophyTotal(U))][0]} League" aria-label="Trophy leagues · ${num(trophyTotal(U))} trophies">${icon('Trophy', 30)}${num(trophyTotal(U))}</button>`;
    if (last && !S.test && !document.body.classList.contains('calm')) {
      const counters = stats.querySelectorAll('.topstat');
      current.forEach((n, i) => {
        if (n === last[i]) return;
        const label = document.createElement('span');
        label.className = 'balanceChange' + (n > last[i] ? ' gain' : '');
        label.textContent = (n > last[i] ? '+' : '−') + num(Math.abs(n - last[i]));
        label.setAttribute('aria-hidden', 'true');
        counters[i].append(label);
        setTimeout(() => label.remove(), 1500);
      });
    }
  }
  const nestEgg = eggsOwned().sort((a, b) => a.ready - b.ready)[0];
  const nestSpot = $('#nestSpot');
  if (nestSpot && nestSpot.dataset.egg !== String(nestEgg?.ready || 0) + '-' + caveLevel(U)) {
    nestSpot.dataset.egg = String(nestEgg?.ready || 0) + '-' + caveLevel(U);
    nestSpot.innerHTML =
      landmark('cave', caveLevel(U)) +
      (nestEgg ? '<div class="nestEgg">' + egg(nestEgg.k) + '</div>' : '') +
      '<span class="outlined">' +
      (nestEgg
        ? timer(nestEgg.ready)
        : 'Incubation cave' + (caveLevel(U) > 1 ? ' · Lv. ' + caveLevel(U) : '')) +
      '</span>';
    nestSpot.classList.toggle('done', !!nestEgg && nestEgg.ready <= now());
  }
  const site = $('#mineSpot');
  if (site && site.dataset.level !== String(U.mineLevel)) {
    site.dataset.level = String(U.mineLevel);
    site.querySelector('.landmark')?.remove();
    site.insertAdjacentHTML('afterbegin', landmark('mine', U.mineLevel));
    if (!U.mine)
      $('#oreLabel').textContent = U.mineLevel > 1 ? 'Gold mine · Lv. ' + U.mineLevel : 'Gold mine';
  }
  const fr = $('[data-a="friends:0"]');
  if (fr) fr.classList.toggle('notify', incoming() > 0);
  $('#paradeIcon')?.classList.toggle('notify', !!U.mail.length);
}
let ticks;
function home() {
  islandSound(U.island);
  const art = islands[U.island][1];
  game.style.setProperty('--land', 'url(/' + art + '.png)');
  game.style.setProperty('--tall', 'url(/' + art + '-tall.png)');
  game.dataset.theme = art;
  const own = pets().filter((p) => p.id !== U.mine?.id);
  if (!pets().length) return;
  if (!own.find((p) => p.id === selected)) selected = (own[0] || pets()[0]).id;
  playing = 0;
  $('#scene').innerHTML = `<div id="home" data-a="call">${sea()}${alive(U.island)}${furnishings(U.base, true)}
 <button id="nestSpot" data-a="cave" aria-label="Incubation cave"></button>
 <button id="mineSpot" data-a="pit" aria-label="Gold mine">${pit(get(U.mine?.id), U.mine && now() < U.mine.t + shift)}<span class="outlined" id="oreLabel">Gold mine</span></button>
 ${own.length ? '<button data-a="ball" id="volley" aria-label="Play beach ball" title="Play beach ball">' + ball() + '</button>' : ''}
 </div>
 <div class="crest">${logo()}</div>
 <div id="stats"></div>
 <div class="sides">${ctrl('friends:0', 'Friends', 'Friends')}${ctrl('chat', 'Chat', 'Island chat')}${ctrl('dance', 'Heart', 'Dance together')}${ctrl('reg', 'Book', 'Registry')}</div>
 <nav class="dock"></nav>`;
  redrawDock();
  oreTick(now());
  const field = $('#home');
  clearInterval(ticks);
  hud();
  const count = own.length;
  const narrow = shoreTall();
  const pier = U.base.some((k) => [4, 5, 8].includes(k));
  field.dataset.pier = String(pier);
  const cols = count < 4 ? count : Math.ceil(count / 2);
  const rows = count ? Math.ceil(count / cols) : 0;
  field.dataset.rows = rows;
  field.dataset.count = count;
  field.dataset.ball = count < 2 ? (narrow ? 19 : 27) : narrow ? 13 : 18;
  const toy = $('#volley');
  if (toy) {
    toy.style.left = field.dataset.ball + '%';
    toy.style.top = count < 2 ? '76.1%' : narrow ? '80%' : '79.1%';
  }
  drawStar();
  field.dataset.tall = String(narrow);
  field.style.setProperty(
    '--pet',
    pier
      ? count === 1
        ? 'min(20vh,36vw,249px)'
        : count === 2
          ? 'min(19.2vh,26vw,234px)'
          : count === 3
            ? 'min(18.4vh,18vw,210px)'
            : count < 7
              ? 'min(11.8vh,17vw,160px)'
              : 'min(11.2vh,14vw,155px)'
      : count === 1
        ? narrow
          ? 'min(20vh,44vw)'
          : 'min(29vh,36vw,335px)'
        : count === 2
          ? 'min(24vh,29vw,288px)'
          : count === 3
            ? 'min(20vh,20vw,240px)'
            : count < 7
              ? 'min(14vh,19vw,176px)'
              : 'min(12.7vh,14vw,155px)',
  );
  for (const [i, p] of own.entries()) {
    let spot = petPos[p.id];
    if (!spot || spot.count !== count || spot.narrow !== narrow || spot.pier !== pier) {
      const row = Math.floor(i / cols),
        inRow = Math.min(cols, count - row * cols);
      spot = petPos[p.id] = {
        x: 50 + ((i % cols) - (inRow - 1) / 2) * Math.min((narrow ? 60 : 56) / inRow, 32),
        y: pier
          ? rows === 1
            ? 74
            : 64.2 + row * 13.3
          : rows === 1
            ? narrow
              ? 72
              : 70
            : (narrow ? 61 : 62) + row * 14,
        pier,
        count,
        narrow,
      };
    }
    field.insertAdjacentHTML(
      'beforeend',
      `<button data-a="play:${p.id}" aria-label="Play with ${p.name}" id="buddy${p.id}" class="buddy" style="left:${spot.x}%;top:${spot.y}%;z-index:${Math.round(spot.y / 12)};--t:-${i * 1.13}s;--growth:${p.l >= 45 ? 1.1 : p.l >= 15 ? 1.05 : 1}"><div class="shade"></div><div class="bounce">${drake(p.k, p.l, p.hat)}</div><span data-a="pet:${p.id}" class="dname">${p.name} <b>${p.l}</b></span></button>`,
    );
  }

  ticks = setInterval(() => {
    if (document.hidden || modal || document.body.classList.contains('calm') || !$('#home')) return;
    if (!own.length || playing || $('#volley')?.disabled) return;
    const list = own,
      p = list[Math.floor(Math.random() * list.length)],
      e = $('#buddy' + p.id);
    if (!e || e.classList.length > 1 || e.matches(':hover')) return;
    const r = Math.random(),
      box = e.getBoundingClientRect();
    if (r < 0.39) {
      roam(p.id, 24 + Math.random() * 52, 64 + Math.random() * 8);
    } else if (r < 0.66) {
      mood(e, 'dance', 2400);
    } else if (r < 0.85 && U.bed && !$('.bedded')) {
      goToSleep(p.id);
      e.stopToy = setTimeout(() => {
        stopActivity(e);
        if (playing === p.id) redrawDock();
      }, 6700);
      talk('Z z z', box.x + box.width * 0.83, box.y + 15);
    } else {
      mood(e, 'happy', 2200);
      talk(icon(dragons[p.k].type, 32), box.x + box.width / 2, box.y + 12);
      const friend = list.find((other) => other.id !== p.id);
      if (friend) setTimeout(() => mood($('#buddy' + friend.id), 'dance', 1550), 420);
    }
  }, 3100);
}
function mood(el, c, d) {
  el?.classList.add(c);
  setTimeout(() => el?.classList.remove(c), d);
}
function roam(id, x, y) {
  const el = $('#buddy' + id);
  if (!el) return;
  const origin = petPos[id];
  if (el.classList.contains('floating') || el.classList.contains('bedded')) return;
  const edge = shoreTall() ? 32 : 30;
  x = clamp(x, edge, 100 - edge);

  if (shoreTall() && +$('#home').dataset.count === 1) x = clamp(x, 39, 61);
  y = origin.pier
    ? clamp(y, origin.count > 3 ? 64 : 72, 74)
    : clamp(y, shoreTall() ? 70 : Math.abs(x - 50) < 14 ? 62 : 67, 73);
  const gap = Math.min(el.offsetWidth * 0.99, innerWidth * 0.34);
  if (
    pets().some((p) => {
      const o = petPos[p.id];
      return (
        p.id !== id &&
        p.id !== U.mine?.id &&
        o &&
        Math.hypot((innerWidth * (x - o.x)) / 100, (innerHeight * (y - o.y)) / 100) < gap
      );
    })
  )
    return;
  const ms = clamp(
    Math.hypot(((x - origin.x) * innerWidth) / 100, ((y - origin.y) * innerHeight) / 100) * 4,
    600,
    3200,
  );
  el.style.setProperty('--walk', ms + 'ms');
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.style.zIndex = Math.round(y / 12);
  if (el.classList.contains('bedded')) {
    stopActivity(el);
    redrawDock();
  }
  el.classList.remove('asleep');
  mood(el, 'walk', ms);
  Object.assign(origin, { x, y });
}
function drawStar() {
  const home = $('#home');
  if (!home) return;
  home.querySelector('.starPickup')?.remove();
  const k = U.garden?.d === S.round ? U.garden.found.length : 0;
  if (k >= 3) return;
  const [x, y] = [
    [10, 81],
    [89, 81],
    [62, 41],
  ][(k + S.round) % 3];
  const side = home.dataset.count > 1 && x !== 62;
  home.insertAdjacentHTML(
    'beforeend',
    '<button aria-label="Collect island star" class="starPickup" data-a="star:' +
      k +
      '" style="left:' +
      (side ? (x < 50 ? 37 : 63) : x) +
      '%;top:' +
      (side
        ? home.dataset.pier === 'true'
          ? 30
          : shoreTall()
            ? 39
            : 34
        : x === 62 && home.dataset.pier === 'true'
          ? 29
          : y) +
      '%">' +
      icon('Cosmic', 36) +
      '</button>',
  );
}
function dance() {
  play('dance');
  $$('.buddy').forEach((e, i) =>
    setTimeout(() => {
      if (e.classList.contains('bedded')) return;
      mood(e, 'dance', 3500);
      const r = e.getBoundingClientRect();
      talk(icon('Heart', 34), r.x + r.width / 2, r.y + 20);
    }, i * 90),
  );
}
function petRow(p, action = 'pet:' + p.id, right = age(p), sub = serial(p)) {
  return `<button class="item" data-a="${action}">${circle(p.k)}<div><strong>${p.name || dragons[p.k].name}</strong><small>${sub}</small></div><span class="end">${right}</span></button>`;
}
const purse = (target = 0) => '<div class="row"><strong>Balance</strong>' + walletCoin(target) + '</div>';
async function accountRequest(action, body) {
  const res = await fetch('/api/account/' + action, {
    method: 'POST',
    headers: { 'X-Hatchvale': 'play', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || 'Please sign in again.');
  return data;
}
// Prior registrations explicitly used a private username. Let the keeper confirm
// a public display name locally before sending any part of it to the island.
function offerPublicName() {
  if (!S.login || S.test || U.nameChosen || U.run || modal || !/^Keeper [0-9]+(?:-[0-9]+)?$/.test(U.name)) return;
  const p = pets().find((p) => p.id === U.portrait) || pets()[0];
  panel(
    'chooseName',
    'Your public name',
    `<div class="stack center">
      <div class="passport"><div class="avatarStamp">${drake(p.k, p.l, p.hat)}</div>
      <div><h2>Keeper #${pad(U.i)}</h2><b>Your number stays yours</b></div></div>
      <p>Choose the name players will see on your island, in chat and on the leaderboard. Your login stays the same.</p>
      <input id="alias" aria-label="Public name" placeholder="Choose a public name" maxlength="24" autocomplete="off" spellcheck="false">
      ${btn('alias', 'Save public name', 'gold wide')}
      ${btn('keepAlias', 'Keep current name', 'sm wide')}</div>`,
    'compact chooseName',
  );
  const input = $('#alias');
  accountRequest('details', {}).then(({ name }) => {
    if (input?.isConnected && !input.value && document.activeElement !== input) input.value = name;
  }).catch(() => {}); // A new name can still be typed if the suggestion failed.
}
async function loginSettings() {
  if (!S.login || S.test) return;
  panel('loginSettings','Email sign-in','<div id="loginDetails" class="stack loginSettings"><p>Checking your login…</p></div>','compact','profile');
  const box = $('#loginDetails');
  if (!box) return;
  try {
    const {name,hasEmail} = await accountRequest('details',{});
    if (!box.isConnected) return;
    const show = (remove = false) => {
      box.innerHTML = `<strong class="center">Username · <span class="privateName"></span></strong>
       <p>${remove ? 'Your username and password will still open this island.' : hasEmail ? 'Email sign-in is on. You can replace your linked address below.' : 'Use your email or username with the same password. Your email stays private.'}</p>
       <form method="post" class="stack">
       <input type="hidden" name="username" autocomplete="username">
       ${remove ? '' : `<label>${hasEmail?'New email':'Email'}<input type="email" required name="email" maxlength="254" placeholder="you@example.com" autocomplete="email" autocapitalize="none" spellcheck="false"></label>`}
       <label>Current password<input name="password" required type="password" autocomplete="current-password" minlength="4" maxlength="128"></label>
       <p role="alert"></p>
       <button class="btn wide ${remove?'red':'gold'}" type="submit">${remove?'Confirm removal':hasEmail?'Update email':'Link email'}</button>
       ${hasEmail? `<button type="button" class="btn sm wide" id="removeLogin">${remove?'Cancel':'Remove email'}</button>`:''}
       </form>`;
      box.querySelector('.privateName').textContent=name;
      const form=box.querySelector('form');
      form.elements.namedItem('username').value=name;
      if (hasEmail) box.querySelector('#removeLogin').onclick=()=>show(!remove);
      form.onsubmit=async event=>{
        event.preventDefault();
        const submit=form.querySelector('[type=submit]');
        if(submit.disabled) return;
        const body={password:form.elements.namedItem('password').value};
        if(!remove) body.email=form.elements.namedItem('email').value;
        const buttons=form.querySelectorAll('button');
        buttons.forEach(b=>b.disabled=true);
        const label=submit.textContent;
        submit.textContent='Saving…';
        const error=form.querySelector('[role=alert]');
        error.textContent='';
        try {
          await accountRequest(remove?'unlink':'email',body);
          if (!box.isConnected) return;
          play('chirp',2);
          box.innerHTML='<h3 class="center"></h3><p class="center"></p>'+btn('return:profile','Done','teal wide');
          box.querySelector('h3').textContent=remove?'Email removed':'Email linked';
          box.querySelector('p').textContent=remove?'Sign in with your username and password.':'You can now use either your username or email with your password.';
        } catch(e){
          error.textContent=e.message;
        } finally {
          form.elements.namedItem('password').value='';
          buttons.forEach(b=>b.disabled=false);
          submit.textContent=label;
        }
      };
    };
    show();
  } catch (e) {box.textContent=e.message;}
}

function saveCenter() {
  const install = installRequest
    ? btn('install', 'Install Hatchvale', 'teal wide')
    : matchMedia('(display-mode: standalone)').matches || navigator.standalone
      ? '<small>App mode · Connected to this island</small>'
      : '<small>On iPhone, use Share → Add to Home Screen in Safari. In Chrome or Edge, choose Install from the browser menu.</small>';
  panel(
    'saves',
    'Cloud save',
    `<div class="stack">
 <div class="savePass"><div>${icon('Cosmic', 44)}</div><div><b>${U.name} · #${pad(U.i)}</b><small>${S.login ? 'Hatchvale account' : 'Local preview'} · <span id="cloudLabel">${connected ? 'Synced' : 'Reconnect'}</span></small></div></div>
 ${U.founder ? `<div class="founderSeal">✦ Founder #${pad(U.founder)} / 1,000</div>` : ''}
 <div class="row"><strong>${owned().length} pets &amp; eggs</strong>${walletCoin()}</div>
 <small id="cloudLast">Last confirmed ${new Date(confirmedAt).toLocaleTimeString()} · Action ${U.rev || 0}</small>
 <p>Use this same Hatchvale account on every device. Check the keeper number before choosing an egg. Progress saves online after each confirmed action.</p>
 ${btn('walletHistory', 'Wallet history', 'gold wide')}
 ${btn('exportKeeper', 'Download collection record', 'sky wide')}
 <small>Your record includes serials and balances. Keep it for reference. Only the server can restore progress.</small>
 ${install}<small class="center">Hatchvale · Beta ${clientVersion}</small></div>`,
    'compact',
  );
}
async function walletHistory(before) {
  const initial = modal;
  const rows = await move('history', { before });
  if (!rows || modal !== initial) return;
  const amt = (n, t) => (n ? `${n > 0 ? '+' : '−'}${num(Math.abs(n))} ${t}` : '');
  panel(
    'walletHistory',
    'Wallet history',
    `<div class="stack">
 <small>Confirmed balance changes since the beta upgrade. Times are local.</small>
 ${
   rows
     .map(
       (
         r,
       ) => `<div class="receipt"><div><b>${ledgerNames[r.reason] || 'Island activity'}</b><strong>${[amt(r.delta_coins, 'coins'), amt(r.delta_gems, 'gems')].filter(Boolean).join(' · ') || 'Opening balance'}</strong></div>
 <small>${new Date(r.at_ms).toLocaleString()} · Receipt #${r.revision}${r.pet ? ' · Pet ID ' + r.pet : ''}</small>
 <small>Balance · ${num(r.coins)} coins · ${num(r.gems)} gems</small></div>`,
     )
     .join('') || '<p>No earlier receipts.</p>'
 }
 ${rows.length === 25 ? btn('walletHistory:' + rows.at(-1).revision, 'Older receipts', 'sky wide') : ''}
 ${before ? btn('walletHistory', 'Most recent', 'wide') : ''}</div>`,
    'passportPanel',
    'saves',
  );
}
function profile() {
  const p = pets().find((q) => q.id === U.portrait) || pets()[0];
  panel(
    'profile',
    'Keeper passport',
    `<div class="stack">
 <div class="passport"><div class="avatarStamp">${drake(p.k, p.l, p.hat)}</div><div><h2>${U.name}</h2><b>Keeper #${pad(U.i)} · ${islands[U.island][0]}</b></div></div>
 <div class="statRack">${[pets().length, U.friends.length, U.won, Math.max(U.high, U.entry?.score || 0)].map((n, j) => `<div>${icon(['Paw', 'Friends', 'Trophy', 'Cosmic'][j])}${n}<small>${['Pets', 'Friends', 'Parade wins', 'Best show'][j]}</small></div>`).join('')}</div>
 <button class="careerLink" data-a="board:1">${trophyLine()} <b>All-time standings</b></button>
 <div class="row"><strong>${S.login ? 'Signed in with Hatchvale' : 'Local preview'}</strong>${S.login ? '<button class="btn sm" data-a="logout">Sign out</button>' : ''}</div>
 ${U.founder ? `<div class="founderSeal">✦ Founder #${pad(U.founder)} / 1,000</div>` : ''}
 ${btn('friends:1', 'All keepers · ' + num(Object.keys(S.people).length), 'sky wide')}
 ${S.login && !S.test ? btn('loginSettings', 'Email sign-in', 'sky wide') : ''}
 ${btn('saves', 'Cloud save &amp; devices', 'teal wide')}
 <small class="center">Public name · Your sign-in stays the same</small>
 <div class="rename"><input maxlength="24" id="alias" value="${U.name}" aria-label="Public name" autocomplete="off" spellcheck="false"/>${btn('alias', 'Save name', 'teal sm')}</div>
 <strong>Profile pet</strong><div class="riders">${pets()
   .map(
     (q) =>
       `<button class="${p.id === q.id ? 'selected' : ''}" data-a="portrait:${q.id}">${circle(q.k)}${q.name}</button>`,
   )
   .join('')}</div>
 <div class="split">${btn('islands', 'Islands', 'gold sm') + btn('friends:0', 'Friends', 'sky sm') + btn('guide', 'Guide', 'sm')}</div>
 ${U.recent.length ? '<h3>Past sales</h3>' + U.recent.map(([t, id, n]) => petRow(get(id), 'record:' + id, coin(n), fmt(t))).join('') : ''}</div>`,
    'passportPanel',
  );
}
function collection() {
  panel(
    'pets',
    'My pets',
    `<div class="stack">
 <div class="row"><strong>${owned().length + held(S, U.i)} / ${U.cap} slots ${held(S, U.i) ? ' · ' + held(S, U.i) + ' held' : ''}</strong>${walletCoin()}</div>
 <div class="transferGrid binder">${pets()
   .map(
     (
       p,
     ) => `<button class="transfer tone${p.r + 1}" data-a="pet:${p.id}"><div class="stamp"><span>${icon(dragons[p.k].type, 23)} Lv. ${p.l}</span>#${pad(p.s)}</div>
 <div class="sketch">${drake(p.k, p.l, p.hat)}</div><h3>${p.name}</h3><small>${stage(p.l)} · ${dragons[p.k].type}</small><div class="collectionBand">${cc(p)}<b>${p.ask ? 'Listed' : p.id === U.mine?.id ? 'Mining' : p.busy ? 'In event' : p.r < 0 ? 'Permanent' : seasonName(p.n)}</b></div></button>`,
   )
   .join('')}
 ${eggsOwned()
   .map(
     (p) =>
       `<button class="transfer tone3" data-a="warm:${p.id}"><b data-eggstate="${p.ready}">${p.ready <= now() ? 'Ready to hatch' : 'Incubating'}</b><div class="sketch">${egg(p.k)}</div><h3>${packs[p.pack]}</h3>${timer(p.ready)}</button>`,
   )
   .join('')}
 ${S.pets
   .filter((q) => q.high?.i === U.i)
   .map(
     (q) =>
       `<button class="vacant heldSlot" data-a="listing:${q.id}">${circle(q.k)}<strong>Bid reserved</strong>${coin(q.high.price, 18)}${timer(q.until, 'Ended')}</button>`,
   )
   .join('')}
 ${Array.from({ length: slots() }, () => `<button class="vacant" data-a="eggs">${icon('Egg', 55)}<strong>Get an egg</strong></button>`).join('')}</div>
 ${U.cap < 8 ? btn('capacity', 'Get slot ' + (U.cap + 1) + ' · ' + coin(slot(U.cap)), 'gold wide') : ''}</div>`,
    'binderPanel',
  );
}
function capacity() {
  const amount = slot(U.cap);
  panel(
    'capacity',
    'More space',
    `<div class="stack">${purse(amount)}
 <div class="center">${Array.from({ length: 8 }, (_, i) => icon(i < U.cap ? 'Heart' : i === U.cap ? 'Plus' : 'Egg', 25)).join('')}</div>
 <p>Raise your permanent limit from ${U.cap} to ${U.cap + 1} pets. Your starter, eggs and listed pets take up space. Each leading bid reserves a slot.</p>
 ${btn('expand:' + U.cap, 'Unlock slot · ' + coin(amount), 'gold wide', U.coins < amount)}
 ${U.coins < amount ? '<small>Save another ' + num(amount - U.coins) + ' coins.</small>' : ''}</div>`,
    'compact',
    'pets',
  );
}
function pet(id) {
  const p = get(id);
  if (!p || p.o !== U.i || !p.l) return collection();
  buddySelect(id);
  const d = dragons[p.k];
  play('chirp', p.k % 6);
  buzz(10);
  const next = p.l < 15 ? 15 : p.l < 45 ? 45 : 99;
  panel(
    'pet',
    p.name,
    `<div class="stack">
 <div class="row">${cc(p)} ${walletCoin(!p.ask ? xp(p.l) : 0)}</div>
 <div class="duo"><button class="portrait" data-a="pat" aria-label="Pet ${p.name}">${drake(p.k, p.l, p.hat)}</button>
 <div class="details">${tag(p.k)}<h3>${age(p)}</h3>
 <small>${d.trait} ${d.name}</small><small>${serial(p)}</small>
 <div class="bar"><i style="width:${(100 * p.l) / next}%"></i></div><small>${p.l === 99 ? 'Master pet' : (next === 99 ? 'Master' : stage(next)) + ' at level ' + next}</small></div></div>
 ${
   p.ask
     ? btn('listing:' + id, 'View listing · ' + coin(p.ask), 'gold wide')
     : p.l < 99
       ? btn('level:' + id, 'Level up · ' + coin(xp(p.l)), 'gold wide', xp(p.l) > U.coins)
       : ''
 }
 <div class="split">${p.r >= 0 ? btn('price:' + id, 'Est. ' + coin(val(p).value), 'sm sky') : ''}${p.l < 99 && !p.ask ? btn('boost:' + id, 'Level up · ' + gem(gemCost(p.l)), 'sm') : ''}</div>
 <div class="split">${btn('style:' + id, icon('Shirt', 23) + ' Dress up', 'sky sm', !!p.ask)}${btn('growth:' + id, 'Life stages', 'teal sm')}</div>
 <div class="split">${btn('name:' + id, 'Rename', 'sm')}${btn('record:' + id, 'History', 'sm')}${p.r >= 0 && !p.ask ? btn('sell:' + id, 'Sell', 'sm', reserved(U, id)) : ''}</div>
 ${id !== U.mine?.id ? btn('treats:' + id, 'Treats & sleep', 'teal sm wide') : btn('pit:' + id, 'Visit gold mine', 'sm wide')}${reserved(U, id) ? '<small>Recall your miner or finish the event to trade.</small>' : p.r < 0 ? '<small>Permanent starter</small>' : ''}</div>`,
    'petCard',
    'pets',
  );
}
function growth(id, lv = get(id).l) {
  const p = get(id);
  panel(
    'growth',
    'Life stages',
    `<div class="portrait">${drake(p.k, lv, p.hat)}</div><div class="stack">
 <div class="center">${[1, 15, 45].map((l, j) => btn('growth:' + id + ':' + l, stage(l) + '<br>' + ['1–14', '15–44', '45–99'][j], (stage(lv) === stage(l) ? 'gold ' : '') + 'sm')).join('')}</div>
 <p class="fine">Preview ${p.name} at each age. Costs rise 7.5% per baby level, 5% per teen level and 2.5% per adult level.</p>
 ${[15, 45, 99].map((l) => '<div class="row"><strong>Level ' + l + '</strong>' + (p.l < l ? coin(cost(p.l, l)) + ' to go' : 'Reached') + '</div>').join('')}</div>`,
    'compact',
    'pet:' + id,
  );
}

let ride = null,
  group = 'All',
  arcadePet = 0,
  arcadeTop = 0;
const categories = ['All', 'Circuit', 'Land', 'Water', 'Sky', 'Arcade', 'Multiplayer'];
const bestText = (k) =>
  U.bests?.[recordKey(k)] != null ? 'Best · ' + displayScore(k, U.bests[recordKey(k)]) : '';
function sceneCard(k, p, large = false) {
  const width = large ? 960 : 416;
  return `<div class="arcPoster" data-poster="${k}" style="${backdrop(k)}"><canvas width="${width}" height="${(width * 9) / 16}"></canvas><div class="pilot">${adventurePet(p, k)}</div></div>`;
}
function adventureTabs() {
  return `<div class="arcTabs" role="group" aria-label="Adventure categories">${categories
    .map(
      (g) =>
        `<button data-a="group:${g}" aria-pressed="${group === g}"${g === 'Multiplayer' ? ' class="multiplayerTab"' : ''}>${g === 'Multiplayer' ? icon('Friends', 23) : g === 'Circuit' ? '★ ' : ''}${g}${g === 'All' ? ' ' + activeAdventures.length : ''}</button>`,
    )
    .join('')}</div>`;
}
const playerBadge = ({ players }) =>
  `<span class="playerBadge">${icon('Friends', 21)}${players}<span>players</span></span>`;
function multiplayerShelf(p) {
  return `<div class="arcIntro mpIntro"><strong>Online · Local · CPU</strong>${btn('cup', icon('Trophy', 20) + ' Sky Cup', 'sm gold')}</div>
    ${adventureTabs()}
    <div class="arcGallery">${multiplayerGames
      .map(
        (m) => `<button class="arcChoice mpChoice" data-a="modePreview:${m.k}">
      <div class="mpThumb">${sceneCard(m.k, p)}${playerBadge(m)}${m.k === 16 ? '<b class="esLive">2 vs 2</b>' : ''}</div>
      <div class="arcTitle"><div>${games[m.k]}</div><small>${m.mode}</small></div>
    </button>`,
      )
      .join('')}</div>`;
}
let cpuLevel = 1,
  guestPet = 0;
function openInvitation() {
  const invite = readInvite(location.hash);
  if (!invite || !U?.started || S.test || ride || U.run || locked || busy) return false;
  history.replaceState(null, '', location.pathname + location.search);
  group = 'Multiplayer';
  nextRoute = 'modePreview:' + invite.k;
  multiplayerPreview(invite.k, invite);
  return true;
}
function multiplayerPreview(k, invite) {
  const m = multiplayerGames.find((item) => item.k === k);
  if (!m || U.run) return work();
  if (k === 16) return openSplash(adventureRider()?.id, 1, null, invite);
  const p = adventureRider();
  if (!p) return toast('Choose an available pet to play.');
  const roster = pets().filter((q) => !q.ask);
  const other = roster.find((q) => q.id === guestPet) || roster.find((q) => q !== p) || p;
  const pick = (
    q,
    i,
  ) => `<button class="duelPick" data-a="duelPet:${k}:${i}" ${roster.length === 1 ? 'disabled' : ''}>
    ${circle(q.k)}<span><small>${i ? 'Local P2' : 'Your pet'}</small>${escapeText(q.name)}</span>${roster.length > 1 ? '›' : ''}</button>`;
  const friendOpen = invite || $('.friendRoom')?.open;
  const roomCode = invite?.code || $('.friendRoom input')?.value.toUpperCase().replace(/[^A-Z2-9]/g, '') || '';
  const playMode = (mode, label, style = 'sm') => btn('duel:' + k + ':' + mode, label, style);
  panel(
    'modePreview',
    games[k],
    `<div class="mpPreview duelLobby">
    <div class="duelPoster"><div class="mpScene">${sceneCard(k, p, true)}${playerBadge(m)}</div>
    <h3>${m.mode}</h3><p>${m.rules}</p>
    <div class="duelRow">${pick(p, 0)}${pick(other, 1)}</div></div>
    <div class="mpRules">
    ${
      S.test
        ? '<span class="mpStatus">Admin · Offline matches</span>'
        : `
    ${playMode('quick', icon('Cosmic', 25) + ' Find a player', 'gold wide')}
    <small>Play the CPU if nobody joins in ${searchMs / 1000} seconds</small>
    <details class="friendRoom" ${friendOpen?'open':''}>
      <summary class="btn sky wide">${icon('Friends',25)} Play a friend</summary>
      <small>${roomCode?'Invitation ready · Tap Join to play':'Host a private room or enter a friend’s code'}</small>
      <div class="duelRow">${playMode('host', 'Host room', 'sky sm')}<input aria-label="Room code" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="Code" value="${roomCode}">${playMode('join', 'Join', 'sm gold')}</div>
    </details>`
    }
    <div class="duelLevels" aria-label="CPU difficulty">${difficulties.map((level, i) => `<button data-a="duelLevel:${k}:${i}" aria-pressed="${cpuLevel === i}">${level}</button>`).join('')}</div>
    ${playMode('cpu', 'Play vs CPU', 'teal wide')}
    ${playMode('local', '2 players · Split screen', 'sky wide sm')}
    <small>Friendly matches · No coins or trophies${!adventures[k].seconds && !S.test ? ' · Online limit 3 min' : ''}</small>
    ${btn('intro:' + k + ':' + p.id, 'Solo & controls', 'sm wide')}
    </div></div>`,
    'mpPanel',
    'work',
  );
  poster($('.arcPoster'));
}
function circuitPage(p) {
  const dayScores = U.circuit?.scores,
    score = circuitTotal(S.round, dayScores),
    rank = S.circuitRanks?.find((q) => q.i === U.i)?.place;
  const last = U.lastCircuit;
  const leaders = (S.circuitRanks || []).filter((q, i) => i < 8 || q.i === U.i);
  return `${adventureTabs()}
 <div class="circuitHero"><div>${icon('Trophy', 42)}<div><h3>Daily Circuit</h3><small>${rank ? 'Rank #' + rank + ' · ' : ''}${timer((S.round + 1) * day)} left</small></div></div>
 <div><strong>${num(score)} / 3,000</strong></div></div>
 <div class="circuitCopy"><b>Three games, one leaderboard</b><small>Play in any order. Each best score adds up to 1,000 points. Free retries, no coins spent or earned.</small></div>
 <div class="circuitTracks">${circuitGames(S.round)
   .map((k) => {
     const a = adventures[k],
       raw = dayScores?.[k],
       points = circuitPoints(k, raw || 0);
     return `<button class="arcChoice" data-a="circuitPlay:${k}:${p?.id}" ${p ? '' : 'disabled'}>${sceneCard(k, p)}<div class="circuitName"><strong>${a.name}</strong>
 <span>${raw != null ? displayScore(k, raw) : a.control}</span>
 <progress value="${points}" max="1000"></progress>
 <div>${num(points)} pts <b>${raw != null ? 'Retry' : 'Play'} ▸</b></div></div></button>`;
   })
   .join('')}</div>
 <div class="circuitCopy"><b>Standings</b><small>${U.circuitsCompleted || 0} circuits completed${last ? ' · Last finish #' + last.place : ''}</small></div>
 <div class="circuitRanks">${leaders.map((q) => `<div class="${q.i === U.i ? 'mineRank' : ''}"><b>#${q.place}</b> <strong>${S.people[q.i]?.name || 'Keeper ' + q.i}</strong><span>${q.completed}/3</span><b>${num(q.score)} pts</b></div>`).join('') || '<p>Finish a game to set the first score.</p>'}</div>`;
}
const adventureRider = () =>
  pets().find((p) => p.id === (arcadePet || selected) && !p.ask) || pets().find((p) => !p.ask);
function work() {
  if (pendingReplay(pendingSave, U)) return retryPanel(false);
  if (U.run) return rideIntro(U.run.k, U.run.id, true);
  const left = Math.max(0, rewardRuns - U.lastRuns.length);
  const p = adventureRider();
  const list = activeAdventures.filter((a) => group === 'All' || group === a.group);
  const current = modal === 'work' && $('.scroll')?.scrollTop;
  panel(
    'work',
    'Adventures',
    group === 'Circuit'
      ? circuitPage(p)
      : group === 'Multiplayer'
        ? multiplayerShelf(p)
        : `
 <div class="arcIntro"><strong>${icon('Coin', 22)} ${left} / ${rewardRuns} reward runs</strong><span class="arcTally">★ ${totalStars(U.stars)} / ${skillTotal}</span><small>Reset in ${timer((S.round + 1) * day)}</small></div>
 ${adventureTabs()}
 <div class="arcGallery">${list
   .map(
     (a) => `<button class="arcChoice" data-a="intro:${a.k}:${p?.id}" ${!p ? 'disabled' : ''}>
 ${sceneCard(a.k, p)}${skills[a.k] ? stars(U.stars?.[a.k], 'shelfStars') : ''}
 <div class="arcTypes">${a.types.map((v) => icon(v, 24)).join('')}</div>
 <div class="arcTitle"><div>${a.name}</div><small>${bestText(a.k) || a.control}</small></div><i aria-hidden="true">▶</i></button>`,
   )
   .join('')}</div>
 <div class="arcLog">${U.lastRuns.map(logRide).join('')}</div>`,
    'arcadeLibrary',
  );
  $$('.arcPoster').forEach(poster);
  if (arcadeTop || current) {
    $('.scroll').scrollTop = arcadeTop || current;
    arcadeTop = 0;
  }
}
function logRide(r) {
  const old = r.loot === undefined,
    k = r.k,
    v = r.raw ?? r.score;
  const name = old && k === 10 ? 'Sled Sprint' : games[k];
  const score =
    r.score === null
      ? 'Left early'
      : (old && k === 16
          ? v + ' targets'
          : old && k === 11
            ? v + ' fish'
            : old && k === 12
              ? v + ' keys'
              : old && k === 2
                ? v + ' shells'
                : old && k === 9
                  ? (v / 10).toFixed(1) + ' s'
                  : old && k === 0
                    ? r.score + ' / 14'
                    : old && k === 3
                      ? v + ' hops'
                      : old && k === 10
                        ? v >= 1200
                          ? (45 - (v - 1200) / 10).toFixed(1) + ' s'
                          : v + ' m'
                        : k === 3 && r.top != null && r.springs == null
                          ? v + ' pts'
                          : displayScore(k, v)) +
        ' ' +
        coin(r.coins);
  return `<div class="row"><strong>${name}</strong>${score}</div>`;
}
function sledBoard() {
  const rows = S.sledRanks || [];
  panel(
    'sledTimes',
    'Daily downhill',
    `<div class="stack">
  <div class="row"><strong>1,200 m</strong><small>New course in ${timer((S.round + 1) * day)}</small></div>
  <div class="snowMedals"><b>Gold<br>≤ 20.60 s</b><b>Silver<br>≤ 23.60 s</b><b>Bronze<br>≤ 45 s</b></div>
  ${rows.map((r) => `<div class="row iceRow ${r.i === U.i ? 'myTime' : ''}"><strong>#${r.place} ${S.people[r.i]?.name || 'Keeper'}${r.i === U.i ? ' · You' : ''}</strong><span>${medal(2250 - r.pace)} · ${raceTime(2250 - r.pace)}</span></div>`).join('') || '<strong class="center">Set the first time today!</strong>'}
  <small class="center">Practice and reward runs count. Race your best finish and the fastest other keeper’s replay. Ghosts pass straight through you.</small></div>`,
    'compact',
    'intro:10:' + arcadePet,
  );
}
function raceClips() {
  return [U.dailySled, S.sledLead]
    .filter((q) => q?.version === sledVersion)
    .map((q) => ({
      name: q.i ? S.people[q.i]?.name || 'Rival' : 'Your best',
      route: q.route,
      art: adventurePet(q, 10),
    }));
}
function timesButton() {
  const rank = S.sledRanks?.find((r) => r.i === U.i);
  return btn(
    'sledTimes',
    'Daily times' + (rank ? ' · #' + rank.place + ' · ' + raceTime(2250 - rank.pace) : ''),
    'sky sm wide',
  );
}
function missionPanel(k) {
  if (!skills[k]) return work();
  const mask = U.stars?.[k] || 0;
  panel(
    'starGoals',
    games[k],
    `<div class="stack goalBook">
 ${sceneCard(k, get(arcadePet), true)}
 <h3>${stars(mask)} ${starCount(mask)} / 3 skill stars</h3>
 ${skillList(k, mask)}
 <small>Earn stars in any run, including practice. Collect all three for a golden trail.</small>
 ${btn('intro:' + k + ':' + arcadePet, 'Back to game', 'gold wide')}</div>`,
    'compact goalsPanel',
    'intro:' + k + ':' + arcadePet,
  );
  poster($('.arcPoster'));
}
function journalButton() {
  return btn(
    'catchBook',
    'Catch journal · ' + Object.keys(U.catchBook || {}).length + ' / ' + fishList.length,
    'sm wide',
  );
}
function catchJournal() {
  const log = U.catchBook || {};
  panel(
    'catchBook',
    'Catch journal',
    `<div class="catchIntro"><b>${Object.keys(log).length} / ${fishList.length} found</b> <span>Practice catches count too</span></div>
 <div class="catchGrid">${fishList
   .map(({ name, tier }, id) => {
     const entry = log[id];
     return `<div class="catchTile ${entry ? 'found' : ''}" style="--fish:${['#72e6d6', '#78edab', '#77c4ff', '#c5a0ff', '#ffda66'][tier]}">
    <small>${fishTiers[tier]}</small>
    <canvas width="216" height="124" aria-hidden="true"></canvas>
    <b>${entry ? name : '???'}</b>
    <small>${entry ? entry.best + ' cm · ×' + entry.count : id === 11 ? 'Chain 3 catches' : id < 3 ? 'Shallows' : id < 6 ? 'Reef' : id < 9 ? 'Reef or deep' : 'Deep at dusk'}</small>
   </div>`;
   })
   .join('')}</div>
 <div class="catchIntro"><span>Land the Crown koi by casting at the golden shoal.</span>${btn('intro:11:' + arcadePet, 'Go fishing', 'gold sm')}</div>`,
    '',
    'intro:11:' + arcadePet,
  );
  document.querySelectorAll('.catchTile canvas').forEach((canvas, id) => {
    const c = canvas.getContext('2d');
    fishArt(c, brushes(c), id, 121, 65, 1.45, 0.16);
  });
}
const runCount = (n, single, plural = single + 's') => n + ' ' + (n === 1 ? single : plural);
function recap(row) {
  const count = runCount;
  if (row.k === 11) {
    const big = row.basket.reduce((best, item) => (item.length > (best?.length || 0) ? item : best), null);
    return `<small>${row.basket.length} caught · ${row.loot}/24 coins · ${row.perfect} perfect${big ? '<br>Biggest · ' + fishList[big.id].name + ' · ' + big.length + ' cm' : ''}${row.discoveries ? '<br>' + row.discoveries + ' new in your journal' : row.records ? '<br>New length record!' : ''}</small>`;
  }
  if (row.k === 16)
    return `<small>${row.turns} throws · ${row.direct} direct · ${row.prizes} ${row.prizes === 1 ? 'balloon' : 'balloons'}<br>${row.loot}/24 battle coins</small>`;
  if (row.k === 12)
    return `<small>${row.loot}/24 coins · ${row.keys} blue key${row.keys === 1 ? '' : 's'}<br>${row.escapes} cleared · Best streak ${row.longest}</small>`;
  if (!isExpedition(row.k)) return '';
  const metrics = {
    6:
      count(row.clears, 'wheel') +
      ' cleared · ' +
      count(row.vaults || 0, 'high vault') +
      ' · Best streak ' +
      row.longest,
    7: (row.altitude || 0) + ' km · ' + count(row.perfect, 'bullseye') + ' · Best streak ' + row.longest,
    13: count(row.hits, 'fuel star') + ' · ' + row.blocks + ' smashed',
    14: count(row.hits, 'pickup') + ' · ' + row.blocks + ' cleared',
    15: row.hits + '/24 gates · ' + row.perfect + ' turbo',
    17: count(row.grazes, 'near miss', 'near misses') + ' · ' + row.blocks + ' blocked',
  };
  return `<small>${row.loot}/24 coins · ${metrics[row.k]}</small>`;
}
function openSplash(id, mode = 0, run = null, invite = null) {
  if (ride) return;
  if (S.test && mode === 1) {
    mode = 0;
    toast('Use CPU or local play on the test island.');
  }
  const roster = pets().filter((p) => !p.ask);
  if (!roster.length) return toast('Choose a pet first.');
  if (modal === 'work') arcadeTop = $('.scroll')?.scrollTop || 0;
  arcadePet = id;
  modal = 'arcade';
  $('#overlay').className = '';
  $('#overlay').innerHTML = '';
  ride = splashPlay({
    stageView,
    invite,
    keeper: U.i,
    pets: roster,
    id,
    mode,
    run,
    mastered: U.stars?.[16] || 0,
    best: U.bests?.[recordKey(16)],
    bonus: (p) => rideBoost(p, 16).total,
    remaining: Math.max(0, rewardRuns - U.lastRuns.length),
    toast,
    finish: finishRun,
    begin: async (pet, cpu, bay, practice) => {
      if (U.run || !(await move('begin', { k: 16, id: pet, cpu, bay, practice, d: S.round }))) return null;
      arcadePet = pet;
      return U.run;
    },
    exit: (chosen) => {
      arcadePet = chosen;
      ride = null;
      close();
      work();
    },
  });
}
function rideIntro(k, id, resume = false) {
  if (U.run && !resume) return work();
  if (k === 16 && !resume) return openSplash(id);
  const p = get(id);
  if (!p || p.o !== U.i || p.ask) {
    if (resume) return panel('intro', 'Run expired', btn('endRide', 'Leave run', 'gold wide'), 'compact');
    return work();
  }
  if (modal === 'work') arcadeTop = $('.scroll')?.scrollTop || 0;
  arcadePet = id;
  const a = adventures[k],
    practice = resume ? U.run.practice : U.lastRuns.length >= rewardRuns,
    boost = U.run?.boost || rideBoost(p, k);
  panel(
    'intro',
    games[k],
    `<div class="arcSetup">
 <div class="arcLeft">${sceneCard(k, p, true)}${skills[k] && !resume ? `<button class="goalButton" data-a="starGoals:${k}">${stars(U.stars?.[k])} Goals</button>` : ''}
 <div class="arcSummary"><strong>${a.seconds ? Math.ceil(a.seconds) + ' sec' : k === 16 ? '6 rounds' : 'Survival'}</strong>
 <span>${bestText(k) || 'Full meter · ' + a.goal + ' ' + a.unit}</span></div>
 <div class="arcHint"><h3>${a.control}</h3><p>${a.help}</p><small>${keyboardTips[a.input]} · Three hearts</small>${pickupGame(k) ? '<small class="railPay">Up to 24 ' + (k === 11 ? 'catch coins' : k === 16 ? 'battle coins' : 'pickups') + ' + 24 score coins before boosts</small>' : ''}</div></div>
 <div class="arcRight">
 <div class="arcMatch">${tracks[k].map((t) => icon(t, 24)).join('')} ${tracks[k].length === 3 ? tracks[k][0] + ', ' + tracks[k][1] + ' or ' + tracks[k][2] : tracks[k].join(' or ')} +100%</div>
 <div class="riders">${pets()
   .filter((q) => !q.ask && (!resume || q.id === id))
   .map(
     (q) =>
       `<button class="${q.id === id ? 'selected' : ''}" data-a="intro:${k}:${q.id}" ${resume ? 'disabled' : ''}>${circle(q.k)}${q.name}<small>+${rideBoost(q, k).total}%</small></button>`,
   )
   .join('')}</div>
 ${practice ? '<strong class="center">Practice · No rewards</strong>' : `<div class="statRack">${['type', 'level', 'rarity', 'style'].map((s, i) => '<div><small>' + ['Type', 'Level', 'Rarity', 'Outfit'][i] + '</small>+' + boost[s] + '%</div>').join('')}</div>`}
 <div class="arcActions">
 ${
   resume
     ? btn('launch:' + k + ':' + id, 'Restart this run', 'gold wide') +
       btn('endRide', 'Leave ' + (practice ? 'practice' : 'without reward'), 'sm wide')
     : (!practice
         ? btn('launch:' + k + ':' + id, 'Play for coins · +' + boost.total + '%', 'gold wide')
         : '') + btn('practiceRide:' + k + ':' + id, 'Free practice', practice ? 'gold wide' : 'sky wide')
 }
 ${!resume ? btn('modePreview:' + k, 'Multiplayer & CPU', 'sm teal') : ''}
 ${k === 11 && !resume ? journalButton() : ''}${k === 10 && !resume ? timesButton() : ''}</div></div></div>`,
    'arcSetupPanel',
    resume ? 'close' : 'work',
  );
  poster($('.arcPoster'));
  const tray = $('.arcRight .riders'),
    current = tray.querySelector('.selected');
  if (current) tray.scrollLeft = current.offsetLeft - (tray.clientWidth - current.offsetWidth) / 2;
}
async function launch(k, id, practice = false, retry = false, ranked = false, circuit = false) {
  if (ride) return;
  if (U.run && (U.run.k !== k || U.run.id !== id)) return work();
  const setup = k === 16 && retry ? { cpu: U.lastCourse?.cpu, bay: U.lastCourse?.bay } : {};
  if (!U.run && !(await move('begin', { k, id, d: S.round, practice, retry, ranked, circuit, ...setup })))
    return;
  if (k === 16) return openSplash(id, 0, U.run);
  const r = U.run,
    p = get(r.id);
  modal = 'arcade';
  $('#overlay').className = '';
  $('#overlay').innerHTML = '';
  ride = startSession(
    r,
    adventurePet(p, k),
    stageView,
    finishRun,
    k === 10 ? raceClips() : [],
    U.stars?.[k] || 0,
    U.bests?.[recordKey(k)] || 0,
    U.catchBook,
  );
}
let pendingSave;
function retryPanel(stored) {
  panel(
    'saveRun',
    'Score pending',
    `<div class="stack center"><h3>${games[U.run.k]}</h3>
 <p>We couldn’t confirm the result. ${stored ? 'Your replay is held in this tab.' : 'Keep this page open until the score saves.'}</p>
 ${btn('retrySave', 'Reconnect & save', 'gold wide')}
 ${btn('forgetReplay', 'Discard score…', 'sm')}</div>`,
    'compact',
  );
}
async function retrySave() {
  if (!pendingSave || busy || locked) return;
  if (!(await move('sync'))) return;
  if (!pendingReplay(pendingSave, U)) {
    pendingSave = null;
    remember(saveKey(U.i, testIsland), null);
    close();
    work();
    return toast('This run has closed. Your island is up to date.');
  }
  return finishRun(U.run, pendingSave.data, pendingSave);
}
async function finishRun(r, data, stored) {
  ride = null;
  const key = saveKey(U.i, testIsland);
  const entry = data.quit ? null : stored || makePending(U.i, r, data);
  pendingSave = entry;
  if (entry) remember(key, entry);
  const ok = await move(
    'finish',
    entry ? { ...entry.data, start: entry.start } : data,
    false,
    entry?.request,
  );
  if (locked) return;
  if (!ok) {
    close();
    if (entry && pendingReplay(entry, U)) return retryPanel(remember(key, entry));
    if (!(await move('sync'))) return;
    if (U) work();
    return;
  }
  remember(key, null);
  pendingSave = null;
  close();
  if (entry && U.latestRun?.start !== r.start) {
    work();
    return toast('Island synced. Check your latest results.');
  }
  if (data.quit) {
    if (r.ranked) return cup(r.id);
    if (r.circuit) group = 'Circuit';
    work();
    return;
  }
  const row = U.latestRun,
    p = get(r.id);
  if (row.pb) {
    play('newBest');
    buzz([16, 40, 32]);
    burst();
  } else if (r.k === 16 && row.victory) {
    play('eggWin');
    burst();
  } else if (row.newStars) {
    play('goalBell');
    burst();
  } else if (
    row.lives === 0 ||
    ([10, 3, 7, 15].includes(r.k) && row.reason === 'Time’s up') ||
    row.reason?.startsWith('Out of')
  )
    play('low');
  else {
    play('win');
    burst();
  }
  panel(
    'arcadeEnd',
    games[r.k],
    `<div class="arcResults">
 <div>${sceneCard(r.k, p, true)}<div class="arcSummary"><strong>${row.pb ? 'New best!' : 'Best'}</strong>${displayScore(r.k, U.bests[recordKey(r.k)])}</div>${skills[r.k] ? `<div class="goalRecap">${skillList(r.k, U.stars?.[r.k], row.newStars, row.progress)}<small class="skillTip">${nextTip(r.k, U.stars?.[r.k])}</small></div>` : ''}</div>
 <div class="arcRight"><div class="arcEndLine">${row.reason || 'Run complete'}${r.k === 5 ? ' · ' + row.trips + ' ' + (row.trips === 1 ? 'delivery' : 'deliveries') : ''}</div><h2>${r.k === 5 ? row.raw + ' delivered' : displayScore(r.k, row.raw)}</h2>
 ${recap(row)}
 ${r.k === 3 ? `<small>${row.landings} landings · ${row.loot}/24 coins<br>${row.sunGems || 0} sunstones · Best streak ${row.longest}${row.saves ? ' · ' + row.saves + ' saved' : ''}</small>` : ''}
 ${r.k === 10 ? `<small>${row.raw >= 1200 ? (['', '1st', '2nd', '3rd'][row.place] || 'Finished') + ' vs CPU · ' + medal(3450 - row.raw) + ' · ' : ''}${row.loot}/24 coins · ${row.peak} m/s peak<br>${row.cleared}/6 logs · ${row.ramps}/6 ramps · ${runCount(row.tricks, 'trick')} · ${row.doubles} × 720°</small>${timesButton()}` : ''}
 ${r.k === 2 ? `<small>${row.loot}/24 coins · ${row.pearls}/8 shells<br>${row.blocks} blocked · ${runCount(row.grazes, 'close call')} · Best streak ${row.longest}</small>` : ''}
 ${r.k === 9 ? `<small>${row.loot}/24 coins · ${runCount(row.tricks, 'trick')} · ${row.escapes}/9 dodged<br>${(row.deep / 50).toFixed(1)}s in the barrel · Best ${(row.maxTube / 50).toFixed(1)}s<br>${runCount(row.drops, 'power drop')} · ${row.bestSpeed} km/h top speed</small>` : ''}
 ${r.k === 0 ? `<small>${row.loot}/24 coins · ${runCount(row.tricks, 'trick')} · ${runCount(row.grinds, 'grind')}<br>${row.clears}/${row.obstacles} cleared · ${runCount(row.perfect, 'perfect bend')}<br>Best bank · ${row.bestLink} linked · ${num(row.bestLinkScore)} pts</small>` : ''}
 ${r.k === 4 ? `<small>${row.perfect} perfect · Best streak ${row.longest} · ${row.missed} missed<br>${row.dodges} dodged · ${runCount(row.nearMisses, 'close call')}${row.repairs ? ' · +' + row.repairs + ' ♥' : ''}</small>` : ''}
 ${r.k === 5 ? `<small>Largest load ${row.biggest}/6 · ${row.spilled} spilled · ${row.unbanked} left</small>` : ''}
 <div class="arcSteps">${Array.from({ length: 14 }, (_, i) => (i < row.score ? '<i class="filled"></i>' : '<i></i>')).join('')}</div>
 <h3>${r.circuit ? num(circuitTotal(S.round, U.circuit?.scores)) + ' / 3,000 · Circuit' : r.ranked ? (U.sky ? 'Sky Cup · #' + rankSky() : 'No score yet') : row.practice ? 'Practice complete' : '+' + coin(row.coins)}${row.gems ? ' + ' + gem(row.gems) : ''}</h3>
 ${row.practice ? '' : `<small>${row.base} base coins · +${row.boost.total}% pet bonus · ${Math.max(0, rewardRuns - U.lastRuns.length)} runs left</small>`}
 ${r.k === 11 ? journalButton() : ''}${r.k === 16 ? btn('intro:16:' + r.id, 'Battle menu', 'sky wide') : ''}
 ${r.circuit ? btn('circuit', 'Circuit standings', 'gold wide') + btn('circuitPlay:' + r.k + ':' + r.id, 'Try again', 'sky wide') : r.ranked ? btn('skyPlay:' + r.k + ':' + r.id, 'Try again', 'gold wide') + btn('cup:' + r.id, 'Cup standings', 'sky wide') : btn((skills[r.k] ? 'retryCourse:' : 'practiceRide:') + r.k + ':' + r.id, skills[r.k] ? 'Practise same course' : 'Practise again', 'gold wide') + btn('browseAll', 'All adventures', 'sky wide')}</div></div>`,
    'arcSetupPanel',
    'work',
  );
  poster($('.arcPoster'));
}

function stocks(n) {
  return [...new Set(S.pets.filter((p) => p.n === n).map((p) => p.k))].map((k) =>
    S.pets.filter((p) => p.n === n && p.k === k),
  );
}
let activePack = 0;
function foil(k) {
  const chars =
    S.release.n === 2
      ? k
        ? [16, 24, 19]
        : [3, 12, 4]
      : stocks(S.release.n)
          .map((set) => set[0])
          .filter((p) => p.pack === k && [0, 2, 4].includes(p.r))
          .map((p) => p.k);
  return `<div class="foil f${k}"><div class="packet"><i class="gleam"></i><div class="foilStars">✦　✧　✦</div>
 <div class="packArt">${chars.map((j) => drake(j, 1, 0, false, true)).join('')}</div>
 <div class="packName">${packs[k].split(' ')[0]}<span>PACK</span></div><div class="foilCount">${icon('Egg', 22)} 1 egg</div></div><div class="rip"></div></div>`;
}
const nextWeek = () => timer(S.release.t + cycle);
function limits(k) {
  if (S.test) return '<div class="limits"><strong>Test pack · Unlimited stock</strong></div>';
  const left = stock(k).length,
    remaining = Math.max(0, caps[k] - U.orders.used[k]);
  return `<div class="limits"><span>Global stock <b>${left} / ${S.release.counts[k]}</b></span><progress value="${left}" max="${S.release.counts[k]}"></progress><span>Your quota <b>${remaining} / ${caps[k]}</b></span><progress value="${remaining}" max="${caps[k]}"></progress></div>`;
}
const shortfall = (n) => num(n) + (n === 1 ? ' coin short' : ' coins short');
const statusOf = (k) => packStatus(stock(k).length, U.orders.used[k], caps[k], slots(), U.coins, prices[k]);
const contents = (k) =>
  `<button class="seeEggs" data-a="contents:${k}" aria-label="${packs[k]} contents and odds">${icon('Egg', 18)} Contents & odds</button>`;
function eggs() {
  const { n } = S.release;
  panel(
    'eggs',
    'Hatchery',
    `<div class="stack"><div class="row"><strong>${seasonName(n)} · Packs left</strong>${walletCoin()}</div>
 <div class="pair">${packs
   .map((name, k) => {
     const state = statusOf(k),
       closed = ['sold', 'limit'].includes(state);
     const label =
       state === 'sold'
         ? 'Sold out'
         : state === 'limit'
           ? 'Limit reached'
           : state === 'full'
             ? 'Slots full'
             : state === 'short'
               ? shortfall(prices[k] - U.coins)
               : '';
     return `<div class="packChoice"><button class="pickPack ${closed ? 'sold' : ''}" data-a="pack:${k}" aria-label="${name} · ${prices[k]} coins ${label}">${foil(k)}${limits(k)}
   ${closed ? '<strong>' + label + '</strong>' + nextWeek() : '<span class="btn gold sm packPrice">Buy ' + coin(prices[k]) + '</span>' + (label ? '<b class="shortLabel">' + label + '</b>' : '')}</button>${contents(k)}</div>`;
   })
   .join('')}</div>
 <div class="row"><small>Next release in ${nextWeek()}</small>${btn('cave', 'Cave' + (eggsOwned().length ? ' · ' + eggsOwned().length : ''), 'sm sky')}</div></div>`,
    'packPanel',
  );
}
let viewedOffer;
function showPack(k, sound = false) {
  activePack = k;
  const pool = stock(k),
    state = statusOf(k),
    price = prices[k],
    left = U.coins - price;
  viewedOffer = shelfKey(pool);
  const times = pool.map((p) => hatchDelay(p.k, caveLevel(U)));
  const range = times.length
    ? timeLabel(Math.min(...times)) +
      (Math.min(...times) === Math.max(...times) ? '' : ' – ' + timeLabel(Math.max(...times)))
    : '';
  const closed = state === 'sold' || state === 'limit';
  const title = {
    sold: 'Sold out',
    limit: 'Weekly limit reached',
    full: 'Your collection is full',
    short: 'Not enough coins',
    ready: 'Open this pack?',
  }[state];
  const action = closed
    ? '<strong>Next release in ' + nextWeek() + '</strong>'
    : state === 'full'
      ? btn('pets', 'Manage slots', 'gold wide')
      : state === 'short'
        ? `<div class="split">${btn('work', 'Earn coins', 'gold sm')}${btn('coins:' + price, 'Exchange gems', 'sky sm')}</div>`
        : btn('buyPack:' + k + ':' + S.release.n, 'Buy & open · ' + coin(price), 'gold wide');
  panel(
    'pack',
    packs[k],
    `<div class="buyScene ${state}">
 <div class="buyFoil">${foil(k)}${contents(k)}</div>
 <div class="buyDetails"><h2>${title}</h2>${closed ? '' : `<div class="bill"><span>Price ${coin(price)}</span><span>You have ${S.test ? infiniteBalance('Coin') : coin(U.coins)}</span></div>`}
 ${state === 'full' ? '<b>Free up a slot for your egg.</b>' : ''}
 ${left < 0 && !closed ? `<strong class="missingCoins" role="alert">${icon('Coin', 28)} ${num(-left)} more ${left === -1 ? 'coin' : 'coins'} needed</strong>` : ''}
 ${!closed ? `<small>One random egg · ${S.test?.fast ? '1 second' : range}${slots() === 1 ? ' · Last slot' : ''}</small>` : ''}
 ${
   state === 'ready'
     ? `<div class="odds">${odds(pool)
         .map((chance, r) => `<span class="badge r${r}">${tiers[r]} ${+chance.toFixed(2)}%</span>`)
         .join('')}</div>`
     : ''
 }
 ${action}${limits(k)}</div></div>`,
    'packPanel checkout',
    'eggs',
  );
  if (sound && state !== 'ready') {
    play('low');
    if (!document.body.classList.contains('calm'))
      $('.buyFoil .foil')?.animate(
        [
          { translate: '0' },
          { translate: '-9px' },
          { translate: '7px' },
          { translate: '-4px' },
          { translate: '0' },
        ],
        { duration: 330 },
      );
  }
}
function showContents(k) {
  activePack = k;
  const pool = stock(k),
    ch = odds(pool);
  const rows = stocks(S.release.n)
    .map((g) => g[0])
    .filter((p) => p.pack === k);
  panel(
    'contents',
    packs[k] + ' odds',
    `<div class="stack"><div class="odds">${ch.map((pct, r) => `<span class="badge r${r}">${tiers[r]} ${+pct.toFixed(2)}%</span>`).join('')}</div>
 <div class="packGrid">${rows.map((p) => `<button class="pickKind r${p.r}" data-a="specimen:${p.k}:${k}">${drake(p.k, 1, 0, false, true)}<small>${dragons[p.k].name}</small>${S.test ? '<small>Refills</small>' : pool.some((q) => q.k === p.k) ? '<small>' + pool.filter((q) => q.k === p.k).length + ' / ' + p.total + ' left</small>' : '<i>Sold out</i>'}</button>`).join('')}
  <button class="pickKind seeGrowth" data-a="gallery:${k}" aria-label="${packs[k]} growth gallery"><span>${egg(k ? 24 : 7)}<b>›</b>${drake(k ? 24 : 7, 45, 0, false, true)}</span><small>Growth gallery</small></button></div>
 <small class="center">Tap a pet to see its egg, hatch time and current odds.</small></div>`,
    'packPanel',
    'eggs',
  );
}

function specimen(k, pack) {
  const d = dragons[k],
    p = S.pets.find((v) => v.n === S.release.n && v.k === k);
  if (!p) return showPack(pack);
  const pool = stock(pack),
    group = pool.filter((q) => q.r === p.r);
  const left = group.filter((q) => q.k === k),
    count = left.length,
    ch = count ? (odds(pool)[p.r] * count) / group.length : 0;
  panel(
    'species',
    d.name,
    `<div class="hatchPair">${egg(k)}${drake(k)}</div><strong class="center">${S.test?.fast ? '1s test hatch' : timeLabel(hatchDelay(k, caveLevel(U)))} · Cave level ${caveLevel(U)}</strong><div class="center">${tag(k)}${cc(p)}</div><p class="bio">${d.bio}</p><div class="center"><strong>${S.test ? 'Test stock refills' : count + ' of ' + p.total + ' left'} · ${Number(ch.toFixed(2))}% chance</strong></div>${!S.test && count ? `<div class="sealNote">Next serial <strong>#${Math.min(...left.map((q) => q.s))} / ${p.total}</strong><small>Reserved at purchase if you draw ${d.name}.</small></div>` : ''}`,
    'compact',
    'contents:' + pack,
  );
}
async function openPack(k, n) {
  const id = await move('pack', { n, k, offer: viewedOffer, price: prices[k] });
  if (!id) {
    await move('sync');
    return showPack(k);
  }
  close();
  home();
  modal = 'unseal';
  play('open');
  stageView(
    `<div class="ritual opening"><h2 class="big">${packs[k]}</h2><div class="openArt"><i class="ray"></i>${foil(k)}<div class="popEgg">${egg(get(id).k)}</div></div><div class="nextStep"></div></div>`,
  );
  await wait(670);
  $('.opening').classList.add('torn');
  play('tear');
  await wait(490);
  play('hatch', 2);
  buzz([24, 44, 35]);
  burst();
  $('.opening h2').textContent = 'A new egg!';
  await wait(710);
  modal = 'gotEgg';
  $('.nextStep').innerHTML =
    '<div class="hint">In the cave · ' +
    timer(get(id).ready) +
    '</div>' +
    btn('close', 'Back to island', 'gold');
}
function cave() {
  const list = eggsOwned().sort((a, b) => a.ready - b.ready),
    level = caveLevel(U),
    cost = caveCosts[level - 1];
  const next = 100 - remainingPercent(level + 1);
  panel(
    'cave',
    'Incubation cave',
    `<div class="caveLayout">
 <div class="caveVista">${nest(list[0])}<div class="heatPips" aria-label="Cave level ${level} of 6">${Array.from({ length: 6 }, (_, i) => `<i class="${i < level ? 'hot' : ''}">${icon('Fire', 25)}</i>`).join('')}</div></div>
 <div class="stack"><div class="row"><h3>Level ${level}</h3>${walletCoin(cost || 0)}</div>
 ${S.test?.fast ? '<small>1 second test hatches are on. Switch to normal time in Admin Mode to test cave upgrades.</small>' : ''}
 <strong>${level === 1 ? 'Standard hatch time' : 100 - remainingPercent(level) + '% shorter hatch time'}</strong>
 ${
   !cost
     ? '<b>Fully upgraded</b>'
     : `<small>Level ${level + 1} · ${next}% shorter than base. Applies to remaining time and new eggs.</small>
 ${U.coins >= cost ? btn('upgradeCave:' + level, 'Upgrade · ' + coin(cost), 'gold wide') : `<b class="shortLabel">Upgrade ${coin(cost)} · ${shortfall(cost - U.coins)}</b>${btn('work', 'Earn coins', 'sm sky wide')}`}`
 }
 ${btn('eggs', 'Hatchery', 'sm sky wide')}</div>
 <div class="incubators">${list.map((p) => `<button class="item caveRow" data-a="warm:${p.id}">${egg(p.k)}<div><strong>${packs[p.pack]}</strong><small>${seasonName(p.n)} · #${pad(p.s)}</small></div><span class="end">${timer(p.ready, 'Hatch now')}</span></button>`).join('') || '<b class="center">Your nest is empty</b>'}</div></div>`,
    'cavePanel',
  );
}

function guide() {
  panel(
    'guide',
    'Keeper’s guide',
    `<div class="stack help">
 <h3>Cloud save</h3>Open your keeper passport to check your number and wallet receipts. Use one Hatchvale account across devices. Each founder place is claimed when a keeper chooses an egg.
 <h3>Beach</h3>Tap the ball for a rally. Tap a decoration to invite a pet to play, or choose a pet first. Tap a pet to cuddle it, give it a coconut, dress it up or open its card. Tap its name for a shortcut to the card. Tap sand to call it, the ocean for a float or the ball to play catch. Find three stars each day.
 <h3>Hatching</h3>One pack gives one egg. It uses a slot immediately and hatches in 3–14 hours, even offline. Upgrade the cave with coins to cut new and remaining wait times by up to half. Open the cave to meet your pet.
 <h3>Releases</h3>Each keeper can open two Dragon Packs and one Random Pack per week while supplies last. Weekly packs draw a rarity first, then a species weighted by its remaining stock. You get its lowest unclaimed number. Odds adjust when a tier sells out. Unclaimed stock expires when the next week starts.
 <h3>Adventures</h3>All ${activeAdventures.length} games share ${rewardRuns} reward runs per day. Earn up to 48 coins before pet bonuses. Games with pickups pay 6 coins plus up to 18 for the score meter and 24 for pickups. Other games pay 6 plus 3 per filled segment. Complete ${gemMilestone} reward runs for 2 gems once per day. Leaving early uses a run. Free practice counts towards personal bests and skill stars. Earn all three stars in a game for a golden trail. Choose Goals on a game’s cover for the challenges.
 <h3>Sky Cup</h3>Each day, everyone gets the same course. Try as often as you like. Your highest verified score earns league trophies at midnight UTC. Cup attempts are separate from coin runs.
 <h3>Pet Parade</h3>Enter a pet once per day. Level, featured type, rarity and outfit determine the score. Collect up to 900 coins after judging.
  <h3>Coin exchange</h3>Tap your coin balance to exchange gems. One gem buys ${coinsPerGem} coins. Check both balances before confirming. Coins cannot be exchanged back into gems.
 <h3>Trading</h3>Only real keepers can buy listings. A listing keeps its slot until sold. Outfits stay in your wardrobe. Your starter is permanent.
 <h3>Gold mine</h3>Assign one pet for eight hours. Collect whole coins as it works, including time offline. Spend coins on mine upgrades between shifts. Rarity and level set the rate when you send your pet.
 <h3>Market</h3>Star an edition to follow it. The top bid reserves coins and a slot. Outbid players get both back. The leading bid wins at expiry. Buy Now settles immediately.
 <h3>Friends</h3>Open a friend’s card to propose a one-for-one swap. Both pets retain their levels and serials. Starters cannot move.
 <h3>Growth</h3>Teen at 15. Adult at 45. Master at 99. The first upgrade costs 145 coins. Growth costs rise by 7.5% per level as a baby, 5% as a teen and 2.5% as an adult.</div>`,
  );
}

function registry(n = S.release.n) {
  const editions = [...new Set([S.release.n, ...S.pets.map((p) => p.n)])].sort((a, b) => b - a);
  const sets = stocks(n);
  const all = sets.flat(),
    total = supply(all);
  panel(
    'reg',
    'The registry',
    `<div class="stack">
 <div class="tabs">${editions.map((j) => btn('reg:' + j, j < 0 ? 'Starters' : seasonName(j), (j === n ? 'gold ' : '') + 'sm')).join('')}</div>
 <div class="row">${btn('friends:1', icon('Friends', 22) + ' All keepers · ' + num(Object.keys(S.people).length), 'sky sm')}${btn('market:1', 'Market · ' + S.pets.filter(p=>p.ask).length + ' listed','teal sm')}</div>
 ${n < 0 ? founderPanel() : ''}
 <div class="row"><h3>${total.live} circulating</h3><span class="badge">${n < 0 ? 'Starter series' : n === S.release.n && stock().length ? stock().length + ' available' : n === S.release.n ? 'Sold out' : 'Closed'}</span></div>
 ${
   n < 0
     ? ''
     : `<div class="stockRibbon" role="img" aria-label="${total.available} available, ${total.incubating} incubating, ${total.live} circulating, ${total.retired + total.expired} retired or expired">${[total.available, total.incubating, total.live, total.retired + total.expired].map((v, i) => (v ? `<span class="seg${i}" style="flex:${v}"></span>` : '')).join('')}</div>
 <div class="stockLegend">${[total.available + ' available', total.incubating + ' incubating', total.live + ' circulating', total.retired + ' retired · ' + total.expired + ' expired'].map((text, i) => `<small><i class="seg${i}"></i>${text}</small>`).join('')}</div>`
 }
 <div class="supplyLine"><span>${total.issued} issued</span>${n < 0 ? `<span>${total.incubating} incubating</span>` : ''}<span>${total.listed} listed</span><span>${total.keepers} keepers</span></div>
 <div class="transferGrid">${sets
   .map((set) => {
     const p = set[0],
       active = set.filter((v) => v.o > 0 && v.l).length,
       stock = set.filter((v) => !v.o).length,
       listed = set.filter((v) => v.ask).length;
     return `<button class="transfer tone${p.r + 1}" data-a="stock:${n}:${p.k}"><div class="stamp"><span>${icon(dragons[p.k].type, 20)} ${p.k === darkStarter ? 'Founder' : tiers[p.r] || 'Starter'}</span>${set.some((v) => v.o === U.i) ? '★' : ''}</div><div class="sketch">${drake(p.k, 1, 0, false, true)}</div><h3>${dragons[p.k].name}</h3><div class="tagprice"><small>In circulation</small><b>${active} / ${set.length}</b></div><div class="bidline">${p.k === darkStarter ? set.length + ' chosen' : n < 0 ? 'Open series' : stock + ' left · ' + listed + ' listed'}</div></button>`;
   })
   .join('')}</div>
 <small>Only hatched, owned pets circulate. Listed pets still count. A star marks a species you own.</small></div>`,
    'exchange',
  );
}
let serialView = { key: '', term: '', page: 0 };
function serialRows(arr) {
  const term = serialView.term.toLowerCase().trim();
  const matches = arr.filter((p) => {
    if (!term) return true;
    if (/^#?\d+$/.test(term)) return p.s === Number(term.replace('#', ''));
    return (S.people[p.o]?.name || '').toLowerCase().includes(term);
  });
  const size = 30, pages = Math.ceil(matches.length / size);
  serialView.page = Math.max(0, Math.min(serialView.page, pages - 1));
  const start = size * serialView.page;
  const nav = pages < 2 ? '' : `<div class="row">
    ${btn('serialPage:-1','Previous','sm',!start)}
    <small>${start+1}–${Math.min(matches.length,start+size)} of ${num(matches.length)}</small>
    ${btn('serialPage:1','Next','sm',serialView.page+1>=pages)}</div>`;
  $('#serialRows').innerHTML = nav + (matches.slice(start, start + size).map((p) =>
    `<button class="rowLine" data-a="record:${p.id}"><strong>#${pad(p.s)}</strong>
    <span>${who(p)}</span><span>${p.ask ? coin(p.ask) : p.o < 0 ? 'Closed' : p.l ? 'Lv. ' + p.l : p.ready ? 'Incubating' : 'Egg'}</span></button>`,
  ).join('') || '<small class="center">No serials match this search.</small>');
}
function ledger(n, k) {
  const key = 'stock:' + n + ':' + k;
  const focus = $('#serialSearch') === document.activeElement;
  if (serialView.key !== key || (modal !== 'stock' && restoreScroll === null))
    serialView = { key, term: '', page: 0 };
  const arr = S.pets.filter((p) => p.n === n && p.k === k).sort((a,b) => a.s-b.s);
  if (!arr.length) return registry();
  const counts = supply(arr),
    remaining = Math.max(0, founderCap - S.founders),
    limit = k !== darkStarter ? 'Open' : (remaining ? '≤ ' : '') + num(counts.issued + remaining),
    prices = arr.filter((p) => p.ask).map((p) => p.ask);
  const stat = (l, t) => '<div><strong>' + t + '</strong><small>' + l + '</small></div>';
  panel(
    'stock',
    dragons[k].name,
    `<div class="stack">
 <div class="row">${tag(k)}${cc(arr[0])}</div>
 <div class="numbers">${n === -1 ? stat(k === darkStarter && !remaining ? 'Final supply' : 'Series cap', limit) : stat('Total issue', counts.issued)}${stat('Circulating', counts.live)}${stat('Keepers', counts.keepers)}${n === -1 ? stat('Chosen', counts.issued) : stat('Available', counts.available)}${stat('Incubating', counts.incubating)}${stat('For sale', counts.listed)}${stat('Retired', counts.retired)}${stat('Expired', counts.expired)}</div>
 <div class="row"><strong>Lowest listing</strong>${prices.length ? coin(Math.min(...prices)) : 'None'}</div>
 ${k === darkStarter ? '<small>Only the first 1,000 starter choices are eligible. Eclipse serials count only the keepers who chose Eclipse.</small>' : ''}
 <small>${n < 0 ? 'Starters stay with their keeper. Eggs enter circulation when they hatch.' : 'Listings count in circulation. Expired eggs were never sold. Retired pets once hatched.'}</small>
 ${n >= 0 ? btn('price:' + arr[0].id, 'Price history', 'sky wide') : ''}<h3>Serial numbers</h3>
 <input type="search" id="serialSearch" aria-label="Find a serial" placeholder="Serial # or keeper name">
 <div class="rows" id="serialRows"></div></div>`,
    '',
    'reg:' + n,
  );
  currentRoute = key;
  const field = $('#serialSearch');
  field.value = serialView.term;
  field.oninput = () => {
    serialView.term = field.value;
    serialView.page = 0;
    serialRows(arr);
  };
  serialRows(arr);
  if (focus) field.focus({ preventScroll: true });
}
let origin;
function record(id) {
  const p = get(id);
  if (modal !== 'record')
    origin =
      modal === 'viewPet'
        ? 'visitorPet:' + id
        : modal === 'listing'
          ? 'listing:' + id
          : modal === 'pet'
            ? 'pet:' + id
            : modal === 'market'
              ? 'market'
              : modal === 'profile'
                ? 'profile'
                : 'stock:' + p.n + ':' + p.k;
  const mine = p.o === U.i;
  panel(
    'record',
    p.name || dragons[p.k].name,
    `<div class="stack"><div class="duo"><div class="portrait">${p.l ? drake(p.k, p.l, p.hat) : egg(p.k)}</div>
 <div class="details">${cc(p)}<strong>${p.o < 0 ? (p.l ? 'Retired at Lv. ' + p.l : 'Expired') : p.l ? age(p) : p.ready ? 'Incubating' : 'Available'}</strong><small>${serial(p)}</small>${p.o > 0 ? btn('keeper:' + p.o, who(p), 'sky sm') : '<small>' + who(p) + '</small>'}</div></div>
 <p class="fine">${dragons[p.k].bio}</p>
 ${mine ? (p.ready ? btn('warm:' + id, 'View egg', 'teal wide') : btn('pet:' + id, 'Open pet card', 'teal wide')) : p.ask ? btn('confirmBuy:' + id, 'Buy for ' + coin(p.ask), 'gold wide') : ''}
 ${p.r >= 0 ? btn('price:' + id, 'Price history', 'sky wide') : ''}<h3>History</h3>
 ${
   p.log.length
     ? p.log
         .slice()
         .reverse()
         .map(([t, m, ...ids]) => `<div class="keeperEvent"><small>${fmt(t)}</small>${m}
             ${ids.length ? '<div>' + ids.map(i=>btn('keeper:'+i,'Keeper #'+pad(i),'sm')).join(' → ') + '</div>' : ''}</div>`)
         .join('')
     : p.o < 0
       ? '<p>Edition closed.</p>'
       : '<p>Sealed in the hatchery.</p>'
 }
 </div>`,
    'compact',
    origin,
  );
}
let boardAll = false;
function careerBoard() {
  return rankBy(
    Object.values(S.people)
      .filter((q) => trophyTotal(q) > 0)
      .map((q) => ({ ...q, trophies: trophyTotal(q) })),
    'trophies',
  );
}
function leagueHall() {
  const n = trophyTotal(U),
    index = leagueFor(n),
    [name, min, light, base, dark] = leagues[index],
    next = leagues[index + 1];
  const place = careerBoard().find((q) => q.i === U.i)?.place;
  panel(
    'leagues',
    'Trophy leagues',
    `<div class="stack leagueHall">
 <div class="leagueHero" style="--hue:${dark};--gem:${base}">
 <div class="honour">${crest(index, 145)}</div>
 <div><h2>${name} League</h2><strong>${icon('Trophy', 25)} ${num(n)} trophies ${place ? ' · #' + place + ' overall' : ''}</strong>
 <div class="leagueBar"><i style="width:${next ? (100 * (n - min)) / (next[1] - min) : 100}%"></i></div>
 <b>${next ? num(next[1] - n) + ' to ' + next[0] + ' League' : 'Highest league reached!'}</b></div></div>
 <div class="leagueRoad">${leagues.map(([name, min], j) => `<div class="${j === index ? 'here' : j < index ? 'past' : 'future'}">${crest(j, 89)}<b>${name}</b><span>${icon('Trophy', 16)}${num(min)}</span></div>`).join('')}</div>
 <small class="center">Earn trophies from ranked Sky Cups. Leagues use your lifetime total and never reset.</small>
 <div class="split">${btn('board:1', 'Standings', 'sm sky')}${btn('cup', icon('Trophy', 21) + ' Sky Cup', 'sm gold')}</div></div>`,
    'leaguePanel',
  );
}

function trophyLine() {
  const standing = careerBoard().find((q) => q.i === U.i);
  return `<span class="careerTag">${badgeOf(trophyTotal(U), 26)} ${num(trophyTotal(U))} trophies · ${standing ? '#' + standing.place + ' overall' : 'Unranked'}</span>`;
}
function cupReward(score, place) {
  return coin(cupAward(score, place).amount);
}
const rank = (score) => 1 + S.ranks.filter((x) => x.score > score).length;
let listingId;
let page = 0,
  filter = { query: '', tier: '', order: 'new' },
  quoteOrigin = 'market',
  focusId;
const val = (p) => quote(S, p);
const listings = (p) => S.pets.filter((q) => q.ask && keyOf(q) === keyOf(p)).sort((a, b) => a.ask - b.ask);
const tickName = (p) => dragons[p.k].name;
const walletCoin = (target = 0) =>
  `<button type="button" class="walletLink" aria-label="${S.test ? 'Admin Mode · Unlimited coins' : 'Buy coins with gems · ' + num(U.coins) + ' coins'}" title="${S.test ? 'Admin Mode' : 'Buy coins with gems'}" data-a="coins:${target}">${S.test ? infiniteBalance('Coin') : coin(U.coins)}<i aria-hidden="true">+</i></button>`;
const balance = (target = 0) =>
  `<div class="money">${walletCoin(target)} ${S.test ? infiniteBalance('Gem') : gem(U.gems)}</div>`;
const slots = () => vacant(S, U);
function editions(query = '') {
  const groups = new Map();
  for (const p of S.pets)
    if (
      p.r >= 0 &&
      matchesCard(p, query) &&
      (p.n === S.release.n || p.o > 0 || valHistory(p).length || U.watch.includes(keyOf(p)))
    )
      groups.set(keyOf(p), p);
  return [...groups.values()].sort((a, b) => b.n - a.n || b.r - a.r);
}
const valHistory = (p) => S.sales[keyOf(p)] || [];
const binder = () => pets().reduce((sum, p) => sum + val(p).value, 0);
function delta(p) {
  const q = val(p),
    old = q.sales.at(-2)?.price ?? q.start;
  const diff = q.last - old;
  return q.last
    ? `<span class="change ${diff < 0 ? 'negative' : ''}">${diff > 0 ? '+' : ''}${((diff * 100) / old).toFixed(1)}%</span>`
    : '';
}
function transferCard(p, mode = 'tracking') {
  const track = mode === 'tracking',
    trade = mode === 'trade',
    list = mode === 'list',
    q = val(p);
  const asks = track ? listings(p) : [],
    low = asks[0]?.ask;
  const action = trade ? '' : track ? 'price:' + p.id : list ? 'listing:' + p.id : 'pet:' + p.id;
  const name = track ? tickName(p) : p.name;
  const main = track ? (q.last ?? q.start) : list ? p.ask : q.value;
  return `<${trade ? 'div' : 'button'} class="transfer tone${p.r + 1}" ${trade ? '' : 'data-a="' + action + '"'}><div class="stamp"><span>${icon(dragons[p.k].type, 20)} ${track ? tiers[p.r] : 'Lv. ' + p.l}</span>${track ? (U.watch.includes(keyOf(p)) ? '★' : '') : '#' + pad(p.s)}</div>
 <div class="sketch">${drake(p.k, track ? 1 : p.l, track ? 0 : p.hat, false, true)}</div><h3>${name}</h3>
 <small>${seasonName(p.n)}${track ? '' : ' · ' + (p.k === darkStarter ? 'Founder' : tiers[p.r] || 'Starter')}</small>
 <div class="tagprice"><small>${track ? (q.last ? 'Last sale' : 'Start est.') : list ? 'Buy Now' : p.r < 0 ? 'Permanent' : 'Est. value'}</small>${p.r < 0 ? '' : coin(main, 18)}</div>
 ${trade ? '' : track ? `<div class="bidline">${low ? 'Ask ' + num(low) : 'No listings'} ${delta(p)}</div>` : p.ask ? `<div class="bidline">${p.high ? 'Bid ' + num(p.high.price) : p.floor ? 'From ' + num(p.floor) : 'Fixed'} ${p.until ? timer(p.until, 'Ended') : ''}</div>` : '<div class="bidline">' + (p.busy ? 'Busy' : 'Unlisted') + '</div>'}
 </${trade ? 'div' : 'button'}>`;
}
const marketSummary = () =>
  `<div><small>Collection estimate</small><strong>${coin(binder(), 25)}</strong></div><div>${balance()}<small>${slots()} open slots · ${held(S, U.i)} held</small></div>`;
const marketNews = () =>
  U.news.map((x) => '<p class="fine">' + x + '</p>').join('') ||
  '<small>Your market activity will appear here.</small>';
const marketMenu = ['Tracker', 'Listings', 'Watchlist', 'My market'];
function market(i = page) {
  if (i !== page) {
    filter = { query: '', tier: '', order: 'new' };
    page = i;
  }
  panel(
    'market',
    'Pet market',
    `<div class="stack">
 <div class="row marketHeader">${marketSummary()}</div>
 <div class="marketTabs">${marketMenu.map((s, j) => btn('market:' + j, s, (page === j ? 'gold ' : '') + 'sm')).join('')}</div>
 <div class="searchbar"><input type="search" id="petsearch" placeholder="Search pets" aria-label="Search pets"><select id="rarity" aria-label="Rarity"><option value="">All rarities</option>${tiers.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select>
 <select id="sorting" aria-label="Sort cards"><option value="new">Newest</option><option value="cheap">Price low</option><option value="dear">Price high</option>${page === 1 || page === 3 ? '<option value="end">Ending soon</option>' : ''}<option value="name">Name A–Z</option></select>${btn('offer', 'Sell', 'teal sm')}</div>
 <div class="row marketStats">${btn('reg', 'Registry', 'sm')}<small></small>${btn('friends:1', 'Keepers', 'sm')}</div>
 <div id="quotes"></div>
 ${page === 3 ? `<h3>Activity</h3><div id="marketNews">${marketNews()}</div>` : '<small>Estimates use rarity and edition size. Only completed sales move the chart.</small>'}
 </div>`,
    'exchange',
  );
  for (const [name, key] of [
    ['petsearch', 'query'],
    ['rarity', 'tier'],
    ['sorting', 'order'],
  ]) {
    const el = $('#' + name);
    el.value = filter[key];
    el.oninput = () => {
      filter[key] = el.value;
      drawMarket();
    };
  }
  drawMarket();
}
function drawMarket() {
  const row = $('#quotes');
  if (!row) return;
  $('.marketHeader').innerHTML = marketSummary();
  const completed = Object.values(S.sales).reduce((n, rows) => n + rows.length, 0);
  $('.marketStats small').textContent =
    S.pets.filter((p) => p.ask).length + ' listed · ' + num(completed) + (completed === 1 ? ' sale' : ' sales');
  if ($('#marketNews')) $('#marketNews').innerHTML = marketNews();
  const match = (p) => (filter.tier === '' || p.r === +filter.tier) && matchesCard(p, filter.query);
  const order = (a, b) => {
    const price = (p) => (page === 1 ? p.ask : page === 3 ? val(p).value : (val(p).last ?? val(p).start));
    if (filter.order === 'end') return (a.until || Infinity) - (b.until || Infinity);
    if (filter.order === 'name') return tickName(a).localeCompare(tickName(b));
    if (filter.order === 'new')
      return page === 1
        ? askingOrder(a, b)
        : page === 3
          ? (b.born || 0) - (a.born || 0)
          : b.n - a.n || b.r - a.r;
    return (filter.order === 'cheap' ? 1 : -1) * (price(a) - price(b));
  };
  let list =
    page === 1
      ? S.pets.filter((p) => p.ask)
      : page === 3
        ? pets().filter((p) => p.r >= 0)
        : editions(filter.query).filter((p) => !page || U.watch.includes(keyOf(p)));
  const grid = (arr, mode) =>
    `<div class="transferGrid">${arr
      .filter(match)
      .sort(order)
      .map((p) => transferCard(p, mode))
      .join('')}</div>`;
  const bids = S.pets.filter((p) => p.high?.i === U.i);
  const empty = [
    'No matching pets',
    'No active listings',
    'Star a pet in Tracker to follow its price',
    'Your starter stays with you',
  ];
  row.innerHTML =
    (page === 3 && bids.length ? '<h3>Winning bids</h3>' + grid(bids, 'list') + '<h3>My pets</h3>' : '') +
    (list.some(match)
      ? grid(list, page === 1 ? 'list' : page === 3 ? 'owned' : 'tracking')
      : `<div class="emptyState">${icon(page === 2 ? 'Cosmic' : 'Shop', 58)}<h3>${list.length ? 'No matching pets' : empty[page]}</h3>${!list.length && page === 1 ? '<small>Only hatched pack pets can be listed. Starters stay with their keeper.</small>' : ''}${page === 1 || page === 2 ? btn('market:0', 'Browse tracker', 'sky sm') : ''}</div>`);
}
function graph(p) {
  const { sales, start } = val(p);
  if (!sales.length)
    return `<div class="emptyGraph"><strong>${coin(start)} starting estimate</strong><small>The first sale will start the chart.</small></div>`;
  const recent = sales.slice(-30),
    prices = recent.map((s) => s.price);
  const hi = Math.max(...prices),
    lo = Math.min(...prices);
  const dots = prices.map((x, i) => [
    prices.length === 1 ? 265 : 32 + (466 * i) / (prices.length - 1),
    hi === lo ? 70 : 112 - (90 * (x - lo)) / (hi - lo),
  ]);
  const path = 'M' + dots.map((pt) => pt.join(' ')).join(' L');
  return `<div class="chart"><div class="row"><small>Low ${num(lo)}</small><small>Last ${prices.length} sale${prices.length === 1 ? '' : 's'}</small><small>High ${num(hi)}</small></div>
 <svg viewBox="0 0 530 134" role="img" aria-label="Completed sales in coins, oldest first. ${prices.join(', ')}"><defs><linearGradient id="greenfill" x2="0" y2="1"><stop stop-color="#38ceb1" stop-opacity=".53"/><stop offset="1" stop-color="#64d9b8" stop-opacity=".03"/></linearGradient></defs>
 ${[20, 50, 80, 110].map((y) => `<path d="M8 ${y}H522" stroke="#b7d7d7" stroke-dasharray="5 5"/>`).join('')}
 <path d="${path} L${dots.at(-1)[0]} 134 H${dots[0][0]}Z" fill="url(#greenfill)"/><path d="${path}" fill="none" stroke="#118c7d" stroke-width="4" stroke-linejoin="round"/>
 ${dots.map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#117967" stroke-width="3"><title>${fmt(recent[j].t)} · ${num(prices[j])} coins</title></circle>`).join('')}</svg><div class="row"><small>${fmt(recent[0].t)}</small><small>${fmt(recent.at(-1).t)}</small></div></div>`;
}
function pricePage(id) {
  const p = get(id);
  if (!p || p.r < 0) return market();
  if (modal === 'pet') quoteOrigin = 'pet:' + id;
  else if (modal === 'stock') quoteOrigin = 'stock:' + p.n + ':' + p.k;
  else if (modal === 'record') quoteOrigin = 'record:' + id;
  else if (modal === 'listing') quoteOrigin = 'listing:' + id;
  else if (modal !== 'quote') quoteOrigin = 'market';
  focusId = id;
  const q = val(p),
    tracking = U.watch.includes(keyOf(p)),
    asks = listings(p),
    mine = pets().filter((z) => keyOf(z) === keyOf(p));
  const counts = supply(S.pets.filter((x) => keyOf(x) === keyOf(p)));
  panel(
    'quote',
    tickName(p),
    `<div class="stack">
 <div class="row">${circle(p.k)}<div><strong>${seasonName(p.n)} · ${tiers[p.r]}</strong><small>${counts.live} / ${counts.issued} circulating</small></div>${btn('watch:' + id, tracking ? '★ Watching' : '☆ Watch', tracking ? 'gold sm' : 'sm')}</div>
 <div class="numbers"><div><small>Start est.</small>${coin(q.start)}</div><div><small>Last sale</small>${q.last ? coin(q.last) : '—'} ${delta(p)}</div><div><small>Lowest ask</small>${asks.length ? coin(asks[0].ask) : '—'}</div></div>
 ${graph(p)}
 ${q.sales.length > 0 && q.sales.length < 5 ? `<small class="center">Estimate based on ${q.sales.length === 1 ? 'just one sale' : q.sales.length + ' sales'}. Prices may vary widely.</small>` : ''}
 ${mine.map((o) => petRow(o, 'pet:' + o.id, coin(val(o).value), 'Your estimate · Lv. ' + o.l)).join('')}
 <details><summary>How estimates work</summary><p>Starting estimates use a rarity multiplier on ${prices[p.pack || 0]} coins and a bonus for small editions. After a sale the guide uses the median of up to five sales, adjusting each price for training. Pets add 25% of their level costs. Starters and outfits are excluded. Change compares the last two sales, or the first with the starting estimate.</p></details>
 <div class="row"><strong>${asks.length} listed</strong>${btn('stock:' + p.n + ':' + p.k, 'Serials', 'sky sm')}</div>
 ${asks.map((o) => petRow(o, 'listing:' + o.id, coin(o.ask), '#' + pad(o.s) + ' · Lv. ' + o.l)).join('')}
 <h3>${q.sales.length > 30 ? 'Last 30 of ' + num(q.sales.length) : q.sales.length} completed sale${q.sales.length === 1 ? '' : 's'}</h3>
 ${q.sales
   .slice(-30)
   .reverse()
   .map(
     (s) =>
       `<div class="row"><small>${fmt(s.t)} · #${pad(s.s)} · Lv. ${s.l} · ${s.kind}${s.seller ? '<br>Keeper #' + pad(s.seller) + ' → #' + pad(s.buyer) : ''}</small>${coin(s.price)}</div>`,
   )
   .join('')}
 </div>`,
    '',
    quoteOrigin,
  );
}
function listing(id) {
  listingId = id;
  const p = get(id);
  if (!p?.ask) {
    if (modal === 'listing') {
      trail = [];
      currentRoute = '';
      toast('This listing has closed.');
    }
    return market(1);
  }
  const leading = p.high?.i === U.i,
    mine = p.o === U.i;
  const canBid = p.floor && !leading && nextBid(p) < p.ask && !mine;
  panel(
    'listing',
    p.name,
    `<div class="stack">
 <div class="row">${balance(leading ? p.ask - p.high.price : canBid ? nextBid(p) : p.ask)}${btn('price:' + id, 'Price history', 'sky sm')}</div>
 <div class="deal">${transferCard(p, 'trade')}<div class="stack"><div><small>Seller</small>${btn('keeper:'+p.o, who(p), 'sky sm')}</div><div><small>Buy Now</small>${coin(p.ask)}</div>
 ${p.floor ? '<div><small>' + (leading ? 'Your leading bid' : p.high ? 'Current bid' : 'Starting bid') + '</small>' + coin(p.high?.price || p.floor) + '</div>' : ''}
 ${p.until ? timer(p.until, 'Ended') : 'Fixed price'}</div></div>
 ${mine ? btn('cancel:' + id, p.high ? 'Bid received' : 'Withdraw listing', 'wide', !!p.high) : btn('confirmBuy:' + id, 'Buy Now · ' + coin(p.ask), 'wide gold')}
 ${canBid ? `<div class="rename"><input id="bidValue" type="number" aria-label="Bid price" min="${nextBid(p)}" max="${p.ask - 1}" value="${nextBid(p)}">${btn('bid:' + id + ':' + p.until, 'Bid', 'teal', !slots() || U.coins < nextBid(p))}</div><small>A winning bid holds one slot and the coins until outbid or sold.</small>` : ''}
 ${leading ? '<small>Your bid and slot are reserved. Buy Now credits your bid.</small>' : ''}
 ${!mine && p.hat ? '<small>The outfit stays with the seller.</small>' : ''}
 ${canBid && !slots() ? btn('pets', 'Manage slots to bid', 'sky sm') : canBid && nextBid(p) > U.coins ? '<small>You need ' + num(nextBid(p) - U.coins) + ' more coins to bid.</small>' : ''}
 ${btn('record:' + id, 'View serial', 'wide sm')}</div>`,
    '',
    'market:1',
  );
}
function sell(id) {
  const p = get(id);
  if (!p || p.o !== U.i) return market();
  if (p.ask) return listing(id);
  panel(
    'sell',
    'List ' + p.name,
    `<div class="stack">
 ${petRow(p, 'pet:' + id, coin(val(p).value), 'Estimated value · #' + pad(p.s))}
 <label>Buy Now<input id="price" type="number" min="1" max="99999999" value="${val(p).value}" aria-label="Listing price"></label>
 <label>Starting bid<input id="floor" type="number" min="0" placeholder="Optional · Leave blank for fixed price" aria-label="Starting bid"></label>
 <label>Duration<select id="hours" aria-label="Listing duration">${[1, 6, 12, 24].map((h) => `<option value="${h}" ${h === 24 ? 'selected' : ''}>${h} hour${h === 1 ? '' : 's'}</option>`).join('')}</select></label>
 <small>You keep the outfit. Buyers can win at the starting bid. A bid locks the sale. Listing cancels swap offers for this pet.</small>
 ${btn('list:' + id, 'List on market', 'wide gold')}
 ${btn('retire:' + id, 'Retire without selling', 'sm')}</div>`,
    'listForm',
    'market',
  );
}

let buddyPage = 0,
  visiting = 0,
  tradePick;
const theirPets = (i) => S.pets.filter((p) => p.o === i && p.l);
const readAt = {};
function unread(i) {
  const last = S.threads?.[i]?.at(-1);
  if (!last || last[0] !== i) return false;
  const key = 'hvRead:' + U.i + ':' + i;
  try {
    readAt[key] ??= Number(localStorage.getItem(key));
  } catch {}
  return last[2] > (readAt[key] || 0);
}
const incoming = () =>
  U.requests.length + S.trades.filter((q) => q.to === U.i).length + U.friends.filter(unread).length;
function postCard(q, link = true) {
  const group = theirPets(q.i),
    p = group.find((v) => v.id === q.portrait) || group[0],
    pending = S.trades.filter((v) => v.from === q.i).length;
  const tag = link ? 'button' : 'div';
  return `<${tag} class="friendCard" ${link ? 'data-a="contact:' + q.i + '"' : ''}><div class="photo" style="background-image:url(/${islands[q.island || 0][1]}.png)">${drake(p.k, p.l, p.hat, false, true)}${unread(q.i) ? '<em class="unread">New chat</em>' : ''}${pending ? '<em>' + pending + ' offer' + (pending > 1 ? 's' : '') + '</em>' : ''}</div>
 <div class="friendName"><strong>${q.name}</strong><small>#${pad(q.i)}</small></div><div class="friendData">${icon('Paw', 20)} ${group.length} ${badgeOf(trophyTotal(q), 25)} ${num(trophyTotal(q))} ${q.island != null ? islands[q.island][0] : ''}</div></${tag}>`;
}
// Search the in-game directory by permanent keeper number or public name.
// Reuse the server snapshot so guests, CPU opponents and login details never enter it.
let directoryTerm = '',
  directoryScope = 0,
  directoryPage = 0;
function founderPanel() {
  const eclipse = S.pets.filter((p) => p.n === -1 && p.k === darkStarter);
  const left = Math.max(0, founderCap - S.founders);
  return `<div class="founderMeter">
    <div class="founderArt">${drake(darkStarter, 1, 0, false, true)}</div>
    <div><div class="meterWord"><b>✦ Founders</b><span>${num(S.founders)} / ${num(founderCap)}</span></div>
    <div class="founderTrack"><i style="width:${(100 * S.founders) / founderCap}%"></i></div>
    <div class="meterWord"><span>${left ? num(left) + ' places left' : 'All places claimed'}</span><span>${num(eclipse.length)} Eclipse chosen</span></div></div>
  </div>`;
}
function directory() {
  const box = $('#keeperSearch'),
    scope = $('#keeperScope');
  const collections = new Map();
  for (const p of S.pets) {
    if (p.o <= 0) continue;
    if (!collections.has(p.o)) collections.set(p.o, []);
    collections.get(p.o).push(p);
  }
  const keepers = Object.values(S.people).map((q) => {
    const items = collections.get(q.i) || [],
      live = items.filter((p) => p.l);
    const star = live.find((p) => p.id === q.portrait) || live[0];
    return {
      q,
      star,
      count: live.length,
      incubating: items.length - live.length,
      eclipse: items.some((p) => p.k === darkStarter),
      listed: live.filter((p) => p.ask).length,
    };
  });
  function draw() {
    const term = directoryTerm.toLowerCase().trim();
    const id = /^#?\d+$/.test(term) ? Number(term.replace('#', '')) : null;
    const list = keepers
      .filter(({ q, eclipse, listed }) => {
        if (
          (directoryScope === 1 && !q.founder) ||
          (directoryScope === 2 && !eclipse) ||
          (directoryScope === 3 && !listed)
        )
          return false;
        return id !== null ? q.i === id : (q.name + ' #' + pad(q.i)).toLowerCase().includes(term);
      })
      .sort((a, b) => (directoryScope === 1 ? a.q.founder - b.q.founder : a.q.i - b.q.i));
    const size = 12,
      pages = Math.ceil(list.length / size);
    directoryPage = Math.max(0, Math.min(directoryPage, pages - 1));
    const start = size * directoryPage;
    const nav =
      pages > 1
        ? `<div class="row">${btn('keeperPage:-1', 'Previous', 'sm', !directoryPage)}<small>${start + 1}–${Math.min(start + size, list.length)} of ${num(list.length)}</small>${btn('keeperPage:1', 'Next', 'sm', directoryPage + 1 >= pages)}</div>`
        : '';
    $('#foundKeepers').innerHTML = list.length
      ? nav +
        '<div class="keeperGrid">' +
        list
          .slice(start, start + size)
          .map(({ q, star, count, listed, incubating }) => {
            const mark =
              q.i === U.i
                ? 'You'
                : U.friends.includes(q.i)
                  ? 'Friend'
                  : U.requests.includes(q.i)
                    ? 'Request'
                    : q.requested
                      ? 'Sent'
                      : '';
            const hero = star ? drake(star.k, star.l, star.hat, false, true) : icon('Egg', 44);
            return `<button class="keeperTile${q.i === U.i ? ' isMe' : ''}" data-a="keeper:${q.i}">
        <span class="keeperArt">${hero}</span>
        <span><span class="keeperTag">#${pad(q.i)}${mark ? ' · ' + mark : ''}</span>
        <strong>${q.name}</strong>
        <span class="keeperMeta">${star ? count + (count === 1 ? ' pet' : ' pets') + (listed ? ' · ' + listed + ' listed' : '') : incubating ? 'Hatching' : 'Choosing a starter'}</span></span>
        ${q.founder ? `<span class="founderTag">✦ Founder #${pad(q.founder)}</span>` : ''}</button>`;
          })
          .join('') +
        '</div>'
      : '<p class="fine center">No keepers match this search.</p>';
  }
  box.value = directoryTerm;
  scope.selectedIndex = directoryScope;
  box.oninput = scope.onchange = () => {
    directoryPage = 0;
    directoryTerm = box.value;
    directoryScope = scope.selectedIndex;
    draw();
  };
  draw();
}
function keeperCard(i) {
  const q = S.people[i];
  if (!q) return friends(1);
  const group = S.pets.filter((p) => p.o === i),
    live = group.filter((p) => p.l);
  const star = live.find((p) => p.id === q.portrait) || live[0];
  const listed = live.filter((p) => p.ask);
  const action =
    i === U.i
      ? btn('profile', 'My passport', 'teal wide')
      : q.starting
        ? '<small class="center">Friend requests open after their first hatch.</small>'
        : U.friends.includes(i)
          ? btn('contact:' + i, 'Visit, chat & trade', 'teal wide')
          : U.requests.includes(i)
            ? btn('answer:' + i + ':1', 'Accept friend request', 'gold wide')
            : q.requested
              ? btn('removeFriend:' + i, 'Cancel request', 'wide')
              : btn('friend:' + i, 'Add friend', 'teal wide');
  panel(
    'keeper',
    'Keeper #' + pad(i),
    `<div class="stack">
    <div class="passport publicKeeper"><div class="avatarStamp">${star ? drake(star.k, star.l, star.hat) : icon('Egg', 60)}</div>
    <div><h2>${q.name}</h2>${q.founder ? '<b>✦ Founder #' + pad(q.founder) + '</b>' : ''}<div class="keeperRank">${badgeOf(trophyTotal(q), 28)} ${num(trophyTotal(q))} trophies</div></div></div>
    ${action}
    ${listed.length ? '<h3>On the market</h3>' + listed.map((p) => petRow(p, 'listing:' + p.id, coin(p.ask))).join('') : ''}
    <h3>Collection · ${live.length} hatched · ${group.length - live.length} eggs</h3>
    ${
      group
        .map((p) =>
          p.l
            ? petRow(p, 'record:' + p.id, age(p))
            : `<button class="item" data-a="record:${p.id}">${icon('Egg', 36)}<div><strong>${dragons[p.k].name} egg</strong><small>${serial(p)}</small></div><span class="end">Incubating</span></button>`,
        )
        .join('') || '<p class="fine">Choosing a starter</p>'
    }
    ${btn('friends:1', 'All keepers', 'sky wide')}</div>`,
    'compact',
    'friends:1',
  );
  currentRoute = 'keeper:' + i;
}
function friends(i = buddyPage) {
  buddyPage = i;
  const person = (q) =>
    U.friends.includes(q.i)
      ? postCard(q)
      : `<div class="requestCard">${postCard(q, false)}<div class="split">${U.requests.includes(q.i) ? btn('answer:' + q.i + ':1', 'Accept', 'teal sm') + btn('answer:' + q.i + ':0', 'Decline', 'sm') : q.requested ? btn('removeFriend:' + q.i, 'Cancel request', 'sm') : btn('friend:' + q.i, 'Add friend', 'teal sm')}</div></div>`;
  const list = (arr, empty) =>
    arr.length
      ? '<div class="friendGrid">' + arr.map(person).join('') + '</div>'
      : `<div class="emptyState"><div class="handshake">${drake(19, 1, 9, false, true)}${drake(24, 1, 3, false, true)}</div><h3>${empty}</h3></div>`;
  panel(
    'friends',
    'Friends',
    `<div class="stack">
 <div class="split">${btn('friends:0', 'My friends · ' + U.friends.length, i ? 'sm' : 'gold sm') + btn('friends:1', 'All keepers · ' + num(Object.keys(S.people).length), i ? 'gold sm' : 'sm')}</div>
 ${
   i === 0
     ? (U.requests.length ? '<h3>Requests</h3>' + list(U.requests.map((j) => S.people[j])) : '') +
       (U.friends.length
         ? list(U.friends.map((j) => S.people[j]))
         : U.requests.length
           ? ''
           : list([], 'Who lives next door?') +
             '<small class="center">Add a keeper to visit their island, chat and trade pets.</small>' +
             btn('friends:1', 'Find a friend', 'teal wide'))
     : `${founderPanel()}<div class="keeperFilters"><input type="search" aria-label="Find a keeper" id="keeperSearch" placeholder="Name or keeper #">
        <select id="keeperScope" aria-label="Filter keepers"><option>Everyone</option><option>Founders</option><option>Eclipse</option><option>Selling</option></select></div>
        <div id="foundKeepers"></div>
        <small>Keeper numbers follow arrival order. The first 1,000 to choose a starter earn a founder number. Only those who pick Eclipse receive an Eclipse serial.</small>`
 }
 <div class="row"><b>${U.name} · #${pad(U.i)}</b>${btn('profile', 'My passport', 'sm')}</div></div>`,
    i ? 'friendsPanel directoryPanel' : 'friendsPanel',
  );
  if (i) directory();
}
function contact(i) {
  if (!U.friends.includes(i)) return friends(0);
  const q = S.people[i],
    offers = S.trades.filter((tr) => tr.to === i || tr.from === i);
  visiting = i;
  const offer = (tr) => {
    const sent = tr.from === U.i,
      give = get(sent ? tr.give : tr.take),
      take = get(sent ? tr.take : tr.give);
    return `<div class="offerCard stack"><div class="row"><strong>${sent ? 'Offer sent' : 'Trade request'}</strong>${timer(tr.end, 'Expired')}</div>${compare(give, take)}<div class="split">${sent ? '' : btn('resolve:' + tr.id + ':1', 'Accept swap', 'gold', !available(give) || !available(take))}${btn('resolve:' + tr.id + ':0', sent ? 'Cancel offer' : 'Decline', 'sm')}</div></div>`;
  };
  panel(
    'contact',
    q.name,
    `<div class="stack">${postCard(q, false)}<div class="split">${btn('visit:' + i, icon('Map') + ' Visit', 'teal sm') + btn('dm:' + i, icon('Chat') + ' Chat', 'sky sm') + btn('swap:' + i, icon('Paw') + ' Trade', 'gold sm')}</div>${offers.map(offer).join('')}${btn('unfriend:' + i, 'Remove friend', 'sm')}</div>`,
    'contactPanel',
    'friends:0',
  );
}
function tinyMeadow(base, animals, miner, previewOnly = false, theme = U.island, keeper = U, focus = -1) {
  const worker = miner ? get(miner) : null,
    group = animals.filter((p) => p.id !== miner);
  const cols = Math.min(4, group.length);
  return `<div class="tinyMeadow" style="background-image:url(/${islands[theme || 0][1]}.png)" ${previewOnly ? 'inert' : ''}>${landmark('cave', caveLevel(keeper))}${landmark('mine', keeper.mineLevel)}${furnishings(base, false, focus)}${worker ? '<div class="littleMine">' + pit(worker) + '</div>' : ''}
 ${group
   .map((p, j) => {
     const row = Math.floor(j / cols),
       n = Math.min(cols, group.length - row * cols);
     const x = 50 + ((j % cols) - (n - 1) / 2) * (62 / n);
     return `<button class="tinyPet" data-a="visitorPet:${p.id}" aria-label="Inspect ${p.name}" style="left:${x}%;bottom:${group.length > 4 && !row ? 25 : 5}%;width:${group.length > 4 ? 11 : group.length > 2 ? 14 : 21}%;animation-delay:-${j * 0.7}s">${drake(p.k, p.l, p.hat)}</button>`;
   })
   .join('')}
 </div>`;
}
function visit(i) {
  const q = S.people[i];
  if (!q?.base || !U.friends.includes(i)) return friends(0);
  visiting = i;
  panel(
    'visit',
    q.name + '’s island',
    `<div class="stack">${tinyMeadow(q.base, theirPets(i), q.miner, false, q.island, q)}
 <div class="row"><strong>${theirPets(i).length} pet${theirPets(i).length === 1 ? '' : 's'} · ${q.skyWins || 0} Cup wins · ${num(trophyTotal(q))} trophies</strong>${btn('swap:' + i, 'Trade pets', 'gold sm')}</div>
 ${theirPets(i)
   .map((p) => petRow(p, 'visitorPet:' + p.id, p.id === q.miner ? 'Mining' : age(p)))
   .join('')}
 ${btn('dm:' + i, 'Private chat', 'sm')}</div>`,
    'visitPanel',
    'contact:' + i,
  );
}
function visitorPet(id) {
  const p = get(id);
  if (!p || p.o !== visiting || !U.friends.includes(visiting)) return visit(visiting);
  panel(
    'viewPet',
    p.name,
    `<div class="stack"><div class="portrait">${drake(p.k, p.l, p.hat)}</div><div class="row">${cc(p)}${tag(p.k)}<strong>${age(p)}</strong></div>
 <p class="center">${serial(p)}</p>
 ${p.r >= 0 ? btn('swap:' + visiting + ':0:' + id, available(p) ? 'Offer a trade' : 'Unavailable', 'gold wide', !available(p)) : ''}
 ${btn('record:' + id, 'Serial history', 'wide sm')}</div>`,
    'compact',
    'visit:' + visiting,
  );
}
function compare(one, two) {
  return `<div class="pair"><div><h3 class="center">You give</h3>${transferCard(one, 'trade')}</div><div><h3 class="center">You get</h3>${transferCard(two, 'trade')}</div></div>`;
}
function trade(i, give = 0, take = 0) {
  if (!U.friends.includes(i)) return friends(0);
  const other = S.people[i],
    mine = pets().filter((p) => available(p) && !S.trades.some((t) => t.give === p.id)),
    theirs = theirPets(i).filter(available);
  if (!mine.some((p) => p.id === give)) give = 0;
  if (!theirs.some((p) => p.id === take)) take = 0;
  const choosing = !(give && take),
    list = !give ? mine : theirs;
  const selectedPet = get(give || take);
  tradePick = { k: i, id: give, take };
  panel(
    'trade',
    'Trade with ' + other.name,
    `<div class="stack">
 ${
   choosing
     ? `${selectedPet ? petRow(selectedPet, 'swap:' + i, give ? 'You give' : 'You get') : ''}
 <h3>${!give ? 'Choose a pet to give' : 'Choose a pet to receive'}</h3>
 ${list.map((p) => petRow(p, 'swap:' + i + ':' + (give || p.id) + ':' + (give ? p.id : take), coin(val(p).value), serial(p) + ' · Lv. ' + p.l)).join('') || '<small>No eligible pets. Starters, listings, miners, active entries and your pending offers are unavailable.</small>'}`
     : compare(get(give), get(take)) +
       btn('sendSwap', 'Send 24-hour offer', 'gold wide') +
       btn('swap:' + i, 'Change pets', 'sm')
 }
 <small>Both pets change hands together on acceptance. Each player keeps their outfit.</small></div>`,
    '',
    'contact:' + i,
  );
}

function retire(id) {
  const p = get(id);
  panel(
    'retire',
    'Retire ' + p.name + '?',
    `<div class="stack">${petRow(p)}
 <p>This permanently frees one slot. You earn no coins and can never recover this pet. Its serial stays in the registry.</p>
 <strong>Type ${p.name} to confirm</strong><input id="confirmName" aria-label="Confirm pet name" maxlength="14">
 ${btn('endPet:' + id, 'Retire forever', 'red wide')}</div>`,
    'compact',
    'sell:' + id,
  );
}
let confirmedListing;
const bidCredit = (p) => (p.high?.i === U.i ? p.high.price : 0);
const checkoutKey = (p) => [p.id, p.o, p.ask, p.until, bidCredit(p)].join('/');
function ask(p) {
  if (!p?.ask || p.o === U.i) return market();
  confirmedListing = checkoutKey(p);
  const leading = p.high?.i === U.i,
    full = slots() <= 0 && !leading;
  panel(
    'confirm',
    'Confirm purchase',
    `<div class="stack">${petRow(p, 'record:' + p.id)}${purse(full ? 0 : p.ask - (leading ? p.high.price : 0))}
 <p>Bring ${p.name} home from ${who(p)}?${p.hat ? ' The seller keeps the outfit.' : ''}</p>
 ${leading ? '<div class="row"><strong>Bid credit</strong>' + coin(p.high.price) + '</div><div class="row"><strong>Remaining cost</strong>' + coin(p.ask - p.high.price) + '</div>' : ''}
 ${full ? btn('pets', 'Manage slots', 'gold wide') : btn('buy:' + p.id + ':' + p.ask + ':' + (p.until || 0) + ':' + (p.ask - bidCredit(p)), (leading ? 'Pay remaining · ' : 'Buy · ') + coin(p.ask - (leading ? p.high.price : 0)), 'gold wide', U.coins + (leading ? p.high.price : 0) < p.ask)}
 </div>`,
    'compact',
    'market',
  );
}
let channel = 0;
const escapeText = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function lines() {
  let msgs = channel === 2 ? S.threads[visiting] || [] : channel ? S.clanMessages : S.messages;
  const box = $('#lines');
  if (!box) return;
  if (channel === 2 && msgs.length) {
    const key = 'hvRead:' + U.i + ':' + visiting;
    readAt[key] = msgs.at(-1)[2];
    try {
      localStorage.setItem(key, readAt[key]);
    } catch {}
    $('[data-a="friends:0"]')?.classList.toggle('notify', incoming() > 0);
  }
  const signature = JSON.stringify(msgs.map((m) => [...m, S.people[m[0]]?.name]));
  if (box.serialised === signature) return;
  box.serialised = signature;
  const end = box.scrollHeight - box.clientHeight - box.scrollTop < 32;
  box.innerHTML =
    msgs
      .map(
        ([i, text, t]) =>
          '<div class="message ' +
          (i === U.i ? 'mine' : '') +
          '"><strong>' +
          escapeText(S.people[i]?.name || 'Keeper ' + i) +
          '</strong><small>' +
          new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
          '</small>' +
          (i !== U.i
            ? `<button class="muteKeeper" aria-label="Mute keeper ${i}" data-a="quiet:${i}">Mute</button>`
            : '') +
          '<p>' +
          escapeText(text) +
          '</p></div>',
      )
      .join('') || '<div class="emptyState">' + icon('Chat', 60) + '<h3>Say hello</h3></div>';
  if (end) box.scrollTop = box.scrollHeight;
}
function chat(k = 0) {
  if (k === 2 && !U.friends.includes(visiting)) return friends(0);
  channel = k;
  const c = S.clans.find((x) => x.id === U.clan);
  const tabs =
    '<div class="split">' +
    btn('chat:0', 'Global', !k ? 'sky sm' : 'sm') +
    btn('chat:1', 'Clan', k ? 'sky sm' : 'sm') +
    (U.muted?.length ? btn('mutelist', 'Muted (' + U.muted.length + ')', 'sm') : '') +
    '</div>';
  const form =
    '<div class="lines" id="lines" aria-live="polite"></div><div class="rename chatbar"><input id="chatbox" autocomplete="off" maxlength="180" placeholder="Write a message…" aria-label="Message">' +
    btn('send', 'Send', 'teal sm') +
    '</div>';
  if (k === 2) {
    panel(
      'chat',
      S.people[visiting].name,
      `<div class="stack"><small class="center">Private chat · Last 60 messages</small>${U.muted?.includes(visiting) ? btn('unmute:' + visiting, 'Unmute keeper', 'sky') : form}</div>`,
      '',
      'contact:' + visiting,
    );
    lines();
    return;
  }
  panel(
    'chat',
    'Chat',
    '<div class="stack">' +
      tabs +
      (!k
        ? form
        : c
          ? '<div class="row"><strong>' +
            c.name +
            ' · ' +
            c.count +
            '/20</strong>' +
            btn('leave', 'Leave', 'sm') +
            '</div>' +
            form
          : '<div class="rename chatbar"><input id="clan" maxlength="20" placeholder="Clan name" aria-label="Clan name">' +
            btn('found', 'Create', 'teal sm') +
            '</div>' +
            S.clans
              .map(
                (x) =>
                  '<div class="row"><strong>' +
                  x.name +
                  ' · ' +
                  x.count +
                  '/20</strong>' +
                  btn('join:' + x.id, 'Join', 'sky sm', x.count >= 20) +
                  '</div>',
              )
              .join('')) +
      '</div>',
  );
  lines();
}
const gem = (n, size = 23) => `<span class="coins gems">${icon('Gem', size)}${num(n)}</span>`;
function mineScreen(id = selected) {
  const m = U.mine,
    list = pets().filter((p) => !p.ask);
  const p = m ? get(m.id) : list.find((p) => p.id === id) || list[0];
  if (!p) return collection();
  const l = U.mineLevel,
    cost = shaftCost(l),
    done = m && now() >= m.t + shift;
  const info = m || mining(p, l),
    speed = info.speed || m.rate * 300;
  const total = Math.floor((speed * 8) / 100);
  panel(
    'mine',
    'Gold mine',
    `<div class="stack">
 <div class="row">${walletCoin(m ? 0 : cost)}<strong>${m ? (done ? 'Shift complete' : timer(m.t + shift, 'Shift complete')) : '8-hour shift'}</strong></div>
 <div class="dugout"><div class="mineScene">${pit(p, !done, l)}</div><div class="stack">
 <div class="row"><h3>${p.name}</h3>${cc(p)}</div>
 <div class="yieldBox"><strong>${coin(speed / 100)} / hr</strong><small>${total} coins per shift</small></div>
 ${info.speed ? `<div class="row">Mine Lv. ${l}<b>+${info.shaft}%</b></div><div class="row">${m ? 'At dispatch' : 'Pet'} Lv. ${info.level ?? (m ? Math.round((info.growth * 98) / 200) + 1 : p.l)}<b>+${info.growth}%</b></div><div class="row">Rarity<b>+${info.rarity}%</b></div>` : '<small>Previous shift rate</small>'}</div></div>
 ${
   m
     ? `<strong id="oreCount" class="center"></strong><div class="bar"><i id="oreBar"></i></div><small class="center" id="oreTick"></small>
 <div class="split">${btn('collect:' + p.id, 'Collect coins', 'gold') + btn('recall:' + p.id, 'Collect & recall', 'sm')}</div>
 <small class="center" id="shiftNote">${info.level && p.l !== info.level ? 'Your new level applies on the next shift.' : 'Recall to upgrade the mine or change miners.'}</small>`
     : `<div class="riders">${list.map((v) => `<button class="${v.id === p.id ? 'selected' : ''}" data-a="pit:${v.id}">${circle(v.k)}${v.name}<small>${mining(v, l).speed / 100} / hr</small></button>`).join('')}</div>
 ${btn('startMine:' + p.id + ':1', 'Send ' + p.name + ' · Free', 'gold wide')}
 ${cost ? btn('shaft:' + l + ':' + p.id, 'Upgrade to Lv. ' + (l + 1) + ' · ' + coin(cost), 'teal wide', U.coins < cost) : '<b class="center">Mine at maximum level</b>'}
 <small class="center">${cost ? 'Next level · +' + (Math.floor((mining(p, l + 1).speed * 8) / 100) - total) + ' coins per full shift with ' + p.name + '. ' : ''}Rate locks at dispatch. Mining cancels open swap offers.</small>`
 }
 </div>`,
    'minePanel',
  );
}
function oreTick(t) {
  const m = U?.mine;
  if (!m) return;
  const earned = yieldAt(m, t),
    done = t >= m.t + shift,
    period = interval(m),
    next = Math.min(period - (Math.max(0, t - m.t) % period), Math.max(0, m.t + shift - t)),
    max = yieldAt(m, m.t + shift) + m.taken;
  const label = $('#oreLabel');
  if (label) {
    const progress = done ? 100 : 100 * (1 - next / period);
    if (label.dataset.earned !== String(earned) + '_' + done || !label.querySelector('i')) {
      label.dataset.earned = String(earned) + '_' + done;
      label.innerHTML = coin(earned, 20) + (done ? ' · Done' : '') + '<em><i></i></em>';
    }
    label.querySelector('i').style.width = progress + '%';
    label.title = done
      ? 'Ready to collect'
      : (m.taken + earned === max ? 'Shift ends in ' : 'Next +' + (m.rate || 1) + ' in ') + time(next);
  }
  if ($('#mineSpot .pit')) $('#mineSpot .pit').classList.toggle('working', !done);
  if ($('#oreBar')) {
    $('#oreBar').style.width = (done ? 100 : 100 * (1 - next / period)) + '%';
    $('#oreCount').innerHTML = coin(earned) + ' ready';
    $('#oreTick').textContent = done
      ? earned
        ? 'Shift complete · Collect to return home'
        : 'Shift complete · All coins collected'
      : (m.taken + earned === max ? 'Shift ends in ' : 'Next +' + (m.rate || 1) + ' in ') +
        time(next) +
        ' · ' +
        (m.taken + earned) +
        ' / ' +
        max +
        ' mined';
    const b = $('[data-a="collect:' + m.id + '"]');
    if (b) {
      b.disabled = !earned && !done;
      if (done) {
        b.textContent = earned ? 'Collect & return' : 'Return home';
        $('[data-a="recall:' + m.id + '"]').style.display = 'none';
        $('#shiftNote').textContent = 'Your pet can start another shift once home.';
      }
    }
    $('.mineScene .pit')?.classList.toggle('working', !done);
  }
}
let coinTarget = 0,
  coinPreview = null;
function coinShop(target = 0) {
  if (S.test) return adminPanel();
  coinTarget = target;
  const needed = Math.max(0, Math.ceil((target - U.coins) / coinsPerGem));
  const initial = needed > U.gems ? '' : needed || 1;
  const prev = U.lastExchange;
  panel(
    'coins',
    'Coin exchange',
    `<div class="bank">
 <div class="bankBanner">
 <div><small>Your gems</small><strong>${gem(U.gems, 32)}</strong></div>
 <div class="bankTreasure">${[31, 43, 59, 39, 29].map((n) => icon('Coin', n)).join('')}</div>
 <div><small>Your coins</small><strong>${S.test ? infiniteBalance('Coin', 32) : coin(U.coins, 32)}</strong></div>
 </div>
 <div class="bankRate"><span>${gem(1, 22)} gem</span><b>→</b><span>${coin(coinsPerGem, 23)} coins</span></div>
 ${needed ? `<div class="bankNote" aria-live="polite"></div>` : ''}
 <div class="bankSizes">${[1, 5, 10, 25]
   .map(
     (
       n,
       j,
     ) => `<button type="button" data-a="coinPreset:${n}" aria-label="${n * coinsPerGem} coins for ${n} gem${n === 1 ? '' : 's'}" ${n > U.gems ? 'disabled' : ''}>
 <div class="miniPile pile${j}">${Array.from({ length: j + 1 }, () => icon('Coin', 34)).join('')}</div><strong>${num(n * coinsPerGem)}</strong><small>${gem(n, 18)}</small></button>`,
   )
   .join('')}</div>
 <div class="bankCustom"><label for="gemQuantity">Gems to spend</label><div>
 <button class="btn sm" data-a="coinStep:-1" aria-label="One fewer gem">−</button>
 <input type="number" min="1" step="1" max="${U.gems}" inputmode="numeric" id="gemQuantity" ${U.gems ? '' : 'disabled'} />
 <button class="btn sm" data-a="coinStep:1" aria-label="One more gem">+</button></div></div>
 <div class="afterTrade" aria-live="polite" id="coinTotals"></div>
 ${btn('coinSpend', 'Exchange', 'gold wide', true)}
 <small class="bankFooter">${U.gems ? 'One-way exchange · No cash value' : 'Finish two daily reward runs to earn 2 gems.'}</small>
 ${prev ? `<small class="bankReceipt"><span>Last exchange · </span>${fmt(prev.t)} · −${num(prev.count)} gem${prev.count === 1 ? '' : 's'} · +${num(prev.coins)} coins</small>` : ''}
 </div>`,
    'bankPanel',
  );
  const input = $('#gemQuantity');
  input.oninput = () => updateCoinShop();
  input.onfocus = () => input.select();
  updateCoinShop(initial);
}
function updateCoinShop(set) {
  const input = $('#gemQuantity');
  if (!input) return;
  if (set != null) input.value = U.gems ? set : '';
  const n = input.valueAsNumber,
    q = coinQuote(U, n);
  coinPreview = q;
  const note = $('.bankNote');
  if (note) {
    const gap = coinTarget - U.coins;
    const remaining = gap - (q?.coins || 0);
    const required = Math.ceil(gap / coinsPerGem);
    const minGap = gap - U.gems * coinsPerGem;
    note.textContent =
      minGap > 0 && !q
        ? `Even with all your gems, you’d need ${num(minGap)} more coin${minGap === 1 ? '' : 's'}.`
        : remaining > 0
          ? `${num(remaining)} coin${remaining === 1 ? '' : 's'} still needed · ${num(required)} gem${required === 1 ? '' : 's'} total to cover it`
          : `Covers your ${num(gap)}-coin shortfall`;
  }
  for (const el of $$('.bankSizes button'))
    el.setAttribute('aria-pressed', String(q != null && +el.dataset.a.split(':')[1] === n));
  $('[data-a="coinStep:-1"]').disabled = !U.gems || !(n > 1);
  $('[data-a="coinStep:1"]').disabled = !U.gems || n >= U.gems;
  const button = $('[data-a="coinSpend"]');
  button.disabled = !q;
  if (q) button.setAttribute('aria-label', `Spend ${n} gem${n === 1 ? '' : 's'} for ${q.coins} coins`);
  else button.removeAttribute('aria-label');
  button.innerHTML = q
    ? 'Spend ' + gem(n) + ' for ' + coin(q.coins) + ' coins'
    : U.gems
      ? 'Choose an amount'
      : 'No gems available';
  $('#coinTotals').innerHTML = q
    ? `<b>After exchange</b><span>${gem(U.gems - n)} ${coin(U.coins + q.coins)}</span>`
    : !U.gems
      ? 'Earn a gem to use the exchange.'
      : n > U.gems
        ? 'You have ' + num(U.gems) + (U.gems === 1 ? ' gem.' : ' gems.')
        : 'Enter at least one whole gem.';
}
async function spendGems() {
  const q = coinPreview;
  if (!q || busy || modal !== 'coins') return;
  const b = $('[data-a="coinSpend"]');
  b.disabled = true;
  $('.bank').inert = true;
  const ok = await move('coins', q);
  if (!ok) {
    await move('sync');
    if (modal === 'coins') coinShop(coinTarget);
    return;
  }
  if (modal !== 'coins') return;
  play('coin');
  buzz(14);
  burst();
  panel(
    'coins',
    'Exchange complete',
    `<div class="stack bankDone"><div class="bankAward">${icon('Coin', 74)}<h2>+${num(q.coins)} coins</h2></div>
 <div class="row"><strong>Gems spent</strong>${gem(q.count)}</div>
 <div class="afterTrade"><b>New balance</b><span>${S.test ? infiniteBalance('Gem') : gem(U.gems)} ${S.test ? infiniteBalance('Coin') : coin(U.coins)}</span></div>
 ${btn(trail.length ? 'return:close' : 'close', trail.length ? 'Continue' : 'Back to island', 'gold wide')}
 </div>`,
    'compact',
  );
}
function gemsPage(bundle = 25) {
  if (S.test) return adminPanel();
  panel(
    'gems',
    'Gem shop',
    `<div class="stack"><div class="gemHero">${gem(U.gems, 54)}<small>Your gems</small></div><h3 class="center">In-app purchases</h3>
 <div class="bundles">${[25, 60, 150].map((n, k) => `<button class="bundle ${bundle === n ? 'chosen' : ''}" aria-pressed="${bundle === n}" data-a="bundle:${n}"><div>${Array.from({ length: k * 2 + 1 }, (_, i) => icon('Gem', i ? 29 : 48)).join('')}</div><h3>${n} gems</h3><small>${['Pouch', 'Satchel', 'Chest'][k]}</small></button>`).join('')}</div>
 ${btn('checkout', 'Buy ' + bundle + ' gems', 'gold wide', true)}
 <small class="center">Checkout is unavailable. Complete two daily reward runs to earn 2 gems.</small>${btn('coins', 'Exchange gems for coins', 'sky sm wide')}</div>`,
  );
}
function themeShop(k = U.island) {
  const [name, , price, gems] = islands[k],
    owned = U.islands.includes(k),
    active = k === U.island;
  panel(
    'islands',
    'Island atlas',
    `<div class="stack">
 <div class="row"><h3>${name}</h3>${balance(owned ? 0 : price)}</div>${tinyMeadow(U.base, pets(), U.mine?.id, true, k)}
 <div class="atlas">${islands.map(([title, image, coinPrice, g], i) => `<button class="${i === k ? 'highlight' : ''}" data-a="pickTheme:${i}"><img src="/${image}.png" alt=""><strong>${title}</strong>${i === U.island ? 'Home' : U.islands.includes(i) ? 'Owned' : g ? gem(g, 18) : coin(coinPrice, 18)}</button>`).join('')}</div>
 ${btn('changeTheme:' + k, active ? 'Current home' : owned ? 'Move here' : 'Buy & move · ' + (gems ? gem(gems) : coin(price)), 'gold wide', active || (!owned && (price > U.coins || gems > U.gems)))}
 <small class="center">Your pets, decorations, eggs and mine move with you.</small></div>`,
    'atlasPanel',
    'book:1',
  );
}
function boost(id) {
  const p = get(id);
  if (!p || p.o !== U.i || p.ask || p.l >= 99) return collection();
  const n = gemCost(p.l);
  panel(
    'boost',
    'Use gems?',
    `<div class="stack">${balance()}<div class="portrait">${drake(p.k, p.l + 1, p.hat)}</div>
 <h3 class="center">${p.name} · Level ${p.l} to ${p.l + 1}</h3>
 <small class="center">Level cost ${coin(xp(p.l), 18)} · ${coin(n * coinsPerGem, 18)} in gems</small>
 ${btn('payLevel:' + id + ':' + p.l, 'Spend ' + gem(n), 'gold wide', U.gems < n)}
 <small class="center">${U.gems < n ? 'You need ' + (n - U.gems) + ' more gems.' : n * coinsPerGem > xp(p.l) ? 'You get ' + num(n * coinsPerGem - xp(p.l)) + ' coins back in change.' : 'Exact price · Your coin balance stays the same.'}</small></div>`,
    'compact',
    'pet:' + id,
  );
}
let fitting,
  bookPet,
  bookPage = 0;
// Journal offsets distinguish decor from server-side outfit IDs.
const DECOR_PAGE = 100;
function wardrobe(id, k = get(id)?.hat || 0) {
  const choosing = modal === 'style';
  let p = get(id);
  if (!p || p.o !== U.i || !p.l) p = pets()[0];
  id = bookPet = p.id;
  const slot = S.release.stock,
    rare = k === 8;
  const outfits = [...new Set([0, ...Object.keys(slot).map(Number), ...U.ward, ...(rare ? [8] : [])])];
  const beach = outfits.filter((x) => x >= 9).sort((a, b) => a - b);
  if (k === -1) k = beach[0] || 0;
  if ((k >= DECOR_PAGE && !decor[k - DECOR_PAGE]) || (k < DECOR_PAGE && !outfits.includes(k))) k = p.hat || 0;
  bookPage = k >= DECOR_PAGE ? 1 : k >= 9 ? 2 : 0;
  const house = bookPage === 1;
  const items = house
    ? decor.map((_, j) => DECOR_PAGE + j)
    : bookPage === 2
      ? beach
      : outfits.filter((x) => x < 9);
  fitting = [id, k];
  const info = (x) => {
    const base = x >= DECOR_PAGE,
      i = base ? x - DECOR_PAGE : x,
      entry = base ? decor[i] : costumes[i];
    const [name, price, r, g] = base ? [entry[0], entry[2], entry[4], entry[3]] : entry;
    const owns = base ? U.decor.includes(i) : U.ward.includes(i);
    const wearing = base ? U.base.includes(i) : p.hat === i;
    const sold = !base && !owns && i !== 8 && !slot[i]?.left;
    return {
      name,
      price,
      r,
      g,
      owns,
      wearing,
      sold,
      label: wearing
        ? base
          ? 'Placed'
          : 'Equipped'
        : owns
          ? 'Owned'
          : sold
            ? 'Sold out'
            : g
              ? gem(g, 17)
              : coin(price, 17),
    };
  };
  const { name, price, r, g, owns, wearing, sold } = info(k);
  const holder = !house && k ? pets().find((q) => q.hat === k && q.id !== id) : null;
  const itemBtn = (x) => {
    const item = info(x);
    return `<button class="sample ${x === k ? 'chosen' : ''}" aria-label="${item.name}" data-a="style:${id}:${x}">
 <div>${house ? prop(x - DECOR_PAGE) : drake(p.k, p.l, x, false, true)}</div><small>${item.name}</small><span class="sticker">${item.label}</span></button>`;
  };
  const meadow = house ? placeDecor(U.base, k - DECOR_PAGE) : U.base;
  const locked = !house && p.ask,
    disabled = locked || (!house && wearing) || sold || (!owns && (g ? g > U.gems : price > U.coins));
  const action = house
    ? (wearing ? 'removeDecor:' : 'decorate:') + (k - DECOR_PAGE)
    : 'wear:' + id + ':' + k + ':' + S.release.n;
  const label = locked
    ? 'Withdraw listing first'
    : wearing
      ? house
        ? 'Put away'
        : 'Equipped'
      : owns
        ? house
          ? 'Place on island'
          : holder
            ? 'Move from ' + holder.name
            : 'Equip'
        : sold
          ? 'Sold out'
          : (house ? 'Buy & place ' : 'Buy & equip ') + (g ? gem(g) : coin(price));
  panel(
    'style',
    'Shop',
    `<div class="bookTop"><div class="split">${btn('book:0', 'Wardrobe', bookPage === 0 ? 'gold sm' : 'sm') + btn('book:2', 'Beachwear', bookPage === 2 ? 'gold sm' : 'sm') + btn('book:1', 'Decor', house ? 'gold sm' : 'sm') + btn('islands', 'Islands', 'teal sm')}</div>${balance(owns || sold || locked ? 0 : price)}</div>
 <div class="journal"><div class="folio"><div class="issueName">${seasonName(S.release.n)} <button data-a="secret" aria-label="Golden star">✦</button></div>
 <h2>${house ? 'Beach decor' : bookPage === 2 ? 'Beach days' : 'Dress up'}</h2>
 <div class="samples">${items.map(itemBtn).join('')}</div>
 <small class="folioEnd">${house ? 'Island collection' : 'New styles in ' + nextWeek()}</small></div>
 <div class="folio cover"><h2>${rare && !owns ? 'Secret find!' : name}</h2>
 <div class="previewPane">${house ? tinyMeadow(meadow, pets(), U.mine?.id, true, U.island, U, k - DECOR_PAGE) : drake(p.k, p.l, k)}</div>
 <div class="center">${r >= 0 ? cc({ r }) : ''}<strong>${house ? decor[k - DECOR_PAGE][5] + ' · ' + U.base.filter((j) => j != null).length + ' / ' + decor.length + ' placed' : p.name}</strong></div>
 <small class="center">${house ? (wearing ? 'Tap it on the island to play' : 'Each decoration has its own spot') : !k ? 'No accessory' : (owns ? (U.wardOrigins[k] ? seasonName(U.wardOrigins[k]) : 'Original release') : rare ? 'Hidden style · Sun halo' : (slot[k]?.left || 0) + ' left') + ' · +' + 15 * (r + 1) + ' Cup points'}</small>
 ${btn(action, label, 'gold wide', disabled)}
 ${
   !house
     ? '<div class="riders">' +
       pets()
         .map(
           (q) =>
             `<button class="${p.id === q.id ? 'selected' : ''}" data-a="style:${q.id}:${k}" aria-label="Preview on ${q.name}">${circle(q.k)}</button>`,
         )
         .join('') +
       '</div>'
     : ''
 }
 </div></div>`,
    'journalPanel',
  );
  if (choosing && innerWidth <= 760) $('#overlay .cover').scrollIntoView({ block: 'nearest' });
}

const rankSky = () => S.skyRanks.find((row) => row.i === U.i)?.place;
function cup(chosen = selected) {
  const k = skyGame(S.round),
    a = adventures[k],
    next = skyGame(S.round + 1);
  const roster = pets().filter((p) => !p.ask),
    p = roster.find((q) => q.id === chosen) || roster[0];
  const last = U.skyResult;
  panel(
    'cup',
    'Sky Cup',
    `<div class="dailyCup">
    <div class="cupCourse">
      <div class="cupPic">${sceneCard(k, p, true)}<strong>${icon('Trophy', 22)} Daily event</strong></div>
      <h2>${games[k]}</h2>
      <small>${a.control} · ${keyboardTips[a.input]}</small>
      <p>${a.help}</p>
      <div class="riders">${roster.map((q) => `<button class="${q === p ? 'selected' : ''}" data-a="cup:${q.id}">${circle(q.k)}${q.name}</button>`).join('')}</div>
      ${U.run ? btn('work', 'Resume active run', 'gold wide') : p ? btn('skyPlay:' + k + ':' + p.id, U.sky ? 'Beat your score' : 'Enter Sky Cup', 'gold wide') : btn('pets', 'Choose a pet', 'gold wide')}
      <small>Next up · ${games[next]} in ${timer((S.round + 1) * day)}</small>
    </div>
    <div class="cupRanks">
      ${btn('board:1', badgeOf(trophyTotal(U), 26) + ' League standings', 'sky sm wide')}
      ${last ? `<small>Last Cup · ${games[last.game]} · #${last.place} of ${last.total} · +${last.trophies} trophies</small>` : ''}
      <h3>${U.sky ? 'Your rank · #' + rankSky() : 'Daily standings'}</h3>
      <small>A different game each day. Play the same course as everyone else. Your best score counts, with unlimited tries.</small>
      <div class="rows">${S.skyRanks.map((r) => `<div class="flyRow ${r.i === U.i ? 'isMe' : ''}"><b class="skyPosition skyPosition${r.place}">#${r.place}</b>${circle(r.pet)}<div><b>${S.people[r.i]?.name || 'Keeper'}</b><small>${displayScore(k, r.score)}</small></div><strong>${icon('Trophy', 20)} ${skyTrophies(r.place)}</strong></div>`).join('') || `<div class="firstCup">${badgeOf(trophyTotal(U), 70)}<b>Set the first score</b></div>`}</div>
      <small>Trophies at midnight UTC · Ties share a place.</small>
      <div class="cupPayout">${['1st', '2nd', '3rd', '4–10', '11–25', '26+'].map((t, i) => `<div>${t}<b>+${skyTrophies([1, 2, 3, 4, 11, 26][i])}</b></div>`).join('')}</div>
    </div>
  </div>`,
    'dailyPanel',
  );
  poster($('.arcPoster'));
}
function duel(k, mode) {
  const pet = adventureRider();
  if (ride || !pet || U.run) return work();
  const code = mode === 'join' ? $('.duelLobby input')?.value.trim().toUpperCase() : '';
  if (mode === 'join' && !/^[A-Z2-9]{6}$/.test(code)) return toast('Enter the six-character room code.');
  const roster = pets().filter((q) => !q.ask);
  const other = roster.find((q) => q.id === guestPet) || roster.find((q) => q !== pet) || pet;
  modal = 'arcade';
  $('#overlay').className = '';
  $('#overlay').innerHTML = '';
  ride = startDuel({
    k,
    mode,
    code,
    level: cpuLevel,
    pet,
    other,
    stageView,
    keeper: U.i,
    exit: () => {
      ride = null;
      close();
      group = 'Multiplayer';
      nextRoute = 'modePreview:' + k;
      multiplayerPreview(k);
    },
  });
}
function parade(chosen = selected) {
  const m = U.mail[0],
    u = U.entry,
    el = element(S.round);
  const group = pets().filter((p) => !p.ask),
    p = group.find((p) => p.id === (u?.id || chosen)) || group[0];
  if (!p) return collection();
  const values = bonuses(p, S.round);
  const estimate = u ? cupReward(u.score, rank(u.score)) : cupReward(paradeScore(power(p, S.round)), 1);
  panel(
    'parade',
    'Pet Parade',
    `<div class="stack">
 ${m ? '<div class="row prize"><h3>Finished #' + m.pos + ' of ' + m.outOf + (m.trophies ? ' · +' + m.trophies + ' trophies' : '') + '</h3>' + btn('prize:' + m.d, 'Collect ' + coin(m.amount), 'gold sm') + '</div>' : ''}
 <div class="skyArena paradeStage"><div class="cupTitle">${beachIcon('Rosette')}<div><h2>${u ? 'Rank #' + rank(u.score) + ' of ' + S.ranks.length : el + ' Parade'}</h2><b>${u ? u.score + ' points' : el + ' pets +110'}</b><small>Results in ${timer((S.round + 1) * day)}</small><small>${u ? 'Entered for today' : 'Daily judging for coins'}</small></div></div><div class="wingmate">${drake(p.k, u?.level ?? p.l, u?.hat ?? p.hat)}</div></div>
 ${
   !u
     ? `<div class="riders">${group.map((q) => `<button class="${q === p ? 'selected' : ''}" data-a="parade:${q.id}">${circle(q.k)}${q.name}<small>+${power(q, S.round)} pts</small></button>`).join('')}</div>
 <div class="statRack">${values.map((v, j) => `<div class="${v ? 'earned' : ''}">${icon(['Paw', el, 'Cosmic', 'Shirt'][j], 23)}+${v}<small>${['Level', 'Type', 'Rarity', 'Outfit'][j]}</small></div>`).join('')}</div>
 <small class="cupCeiling"><span>First place ${estimate}</span>${paradeScore(power(p, S.round))} / 725 judging score${S.trades.some((o) => o.give === p.id || o.take === p.id) ? ' · Entering cancels pending swaps.' : ''}</small>
 ${btn('enterParade:' + p.id, 'Enter ' + p.name + ' · Once a day', 'gold wide')}`
     : (u.hits
         ? `<div class="statRack">${[...u.hits, u.bonus].map((v, i) => `<div>+${v}<small>${i === 3 ? 'Pet bonus' : 'Flap ' + (i + 1)}</small></div>`).join('')}</div>`
         : '') +
       `<div class="cupCeiling"><span>At this rank ${estimate}</span>Rewards lock at the daily reset.</div>`
 }
 ${btn('board', 'Parade standings', 'teal sm wide')}</div>`,
    'cupPanel',
  );
}
function standings(allTime = false) {
  boardAll = allTime;
  const rows = allTime ? careerBoard() : S.ranks;
  const me = rows.find((q) => q.i === U.i);
  const lead = me
    ? allTime
      ? num(me.trophies) + ' trophies'
      : me.score + ' points'
    : allTime
      ? 'Finish a ranked Cup to earn trophies.'
      : 'Enter Pet Parade to rank.';
  panel(
    'board',
    allTime ? 'Trophy standings' : 'Pet Parade standings',
    `<div class="stack ladder">
      ${allTime ? btn('leagues', badgeOf(trophyTotal(U), 28) + ' Leagues', 'sm sky wide') : ''}
      <div class="ladderTop">${allTime ? icon('Trophy', 45) : beachIcon('Rosette')}<div><h3>${me ? 'Your rank · #' + me.place : allTime ? 'Trophy standings' : element(S.round) + ' Parade'}</h3>${lead}</div></div>
      <div class="rows">${
        rows
          .map((r) => {
            const q = S.people[r.i];
            return `<div class="flyRow ${r.i === U.i ? 'isMe' : ''}"><b class="skyPosition skyPosition${r.place}">#${r.place}</b>${allTime ? badgeOf(r.trophies, 41) : circle(r.k)}
        <div><b>${q.name}${r.i === U.i ? ' · You' : ''}</b><small>${allTime ? leagues[leagueFor(r.trophies)][0] + ' · ' + q.skyWins + ' Cup ' + (q.skyWins === 1 ? 'win' : 'wins') : dragons[r.k].name + ' · ' + r.score + ' pts'}</small></div>
        ${allTime ? '<strong>' + num(r.trophies) + '</strong>' : cupReward(r.score, r.place)}</div>`;
          })
          .join('') ||
        '<div class="emptyState"><h3>' +
          (allTime ? 'No trophies awarded yet' : 'No entries yet') +
          '</h3></div>'
      }</div>
     <small class="center">${allTime ? 'Lifetime trophies · Tied totals share a rank.' : 'Today’s projected prizes · Final at midnight UTC'}</small>
     ${allTime ? btn('cup', 'Today’s Sky Cup', 'gold wide') : '<small class="center">Judging scales the four pet bonuses to 725 points. Ties share a place. Collect your coins in Pet Parade.</small>'}
    </div>`,
    'flightBoard',
    allTime ? 'cup' : 'parade',
  );
  currentRoute = allTime ? 'board:1' : 'board:0';
}

async function interact(a, n, v, b, c, d, e, el) {
  switch (a) {
    case 'play':
      return focusPet(n);
    case 'treats':
      return cafe(n);
    case 'feed':
      if (!v || (await move('treat', { id: n, k: v }))) {
        close();
        feed(n, v);
      }
      return;
    case 'buyBed':
      if (await move('bed')) {
        play('coin');
        buzz(14);
        cafe(n);
        burst();
      }
      return;
    case 'nap':
      if (modal) close();
      goToSleep(n);
      return;
    case 'critter': {
      const box = el.getBoundingClientRect();
      if (!document.body.classList.contains('calm'))
        el.querySelector('svg').animate(
          n === 1
            ? [{ translate: '0 0' }, { translate: '0 68%' }, { translate: '0 -15%' }, { translate: '0 0' }]
            : [
                { rotate: '0deg' },
                { translate: '0 -44%', rotate: n === 0 ? '16deg' : '-25deg' },
                { rotate: '12deg' },
                { rotate: '0deg' },
              ],
          { duration: 650 },
        );
      play(['boing', 'chirp', 'shell'][n], 3);
      sparkle(box.left + box.width / 2, box.top, 7);
      talk(n === 2 ? '♫' : icon('Heart', 22), box.left + box.width / 2, box.top);
      const pet = $('#buddy' + selected);
      if (pet && !pet.classList.contains('bedded')) mood(pet, n === 0 ? 'dance' : 'happy', 1700);
      return;
    }
    case 'cuddle':
      play('chirp', 4);
      return cuddle($('#buddy' + playing));
    case 'swim':
      return takeBreak();
    case 'toy':
      return playAt(n, el);
    case 'ball':
      return toss();
    case 'finishPlay': {
      if (!$('#buddy' + playing)?.classList.contains('bedded')) stopActivity($('#buddy' + playing));
      endPlay();
      return;
    }
    case 'pet':
      return pet(n);
    case 'pat': {
      const r = el.getBoundingClientRect();
      talk(icon('Heart', 38), r.left + r.width / 2, r.top + 10);
      mood(el, 'happy', 1800);
      play('chirp', 4);
      return;
    }
    case 'star': {
      if (await move('star', { k: n, d: S.round })) {
        const count = U.garden.found.length;
        play('coin');
        buzz(14);
        sparkle(e.clientX, e.clientY, 19);
        talk('+3', e.clientX, e.clientY - 10);
        toast(count === 3 ? 'All three island stars found!' : count + ' of 3 island stars found');
        roam(selected, (e.clientX / innerWidth) * 100, (e.clientY / innerHeight) * 100);
        drawStar();
      }
      return;
    }
    case 'call': {
      endPlay();
      if (!$('#buddy' + selected)) selected = pets().find((p) => p.id !== U.mine?.id)?.id || selected;
      if (!$('#buddy' + selected)) return mineScreen();
      if (
        e.clientY / innerHeight < (shoreTall() ? 0.46 : 0.5) &&
        Math.abs(e.clientX / innerWidth - 0.5) < 0.16
      ) {
        focusPet(selected);
        return takeBreak();
      }
      stopActivity($('#buddy' + selected));
      roam(selected, (e.clientX / innerWidth) * 100, (e.clientY / innerHeight) * 100);
      sparkle(e.clientX, e.clientY, 7);
      play('chirp', 2);
      return;
    }
    case 'dance':
      if (!$('.buddy')) return mineScreen();
      return dance();
    case 'portrait':
      if (await move('portrait', { id: n })) profile();
      return;
    case 'profile':
      return profile();
    case 'keepAlias':
    case 'alias':
      if (await move('alias', { name: a === 'keepAlias' ? U.name : $('#alias').value })) {
        if (modal === 'chooseName') close();
        else profile();
        toast('Public name saved');
      }
      return;
    case 'name':
      return panel(
        'name',
        'Rename pet',
        '<div class="rename"><input id="pname" maxlength="14" aria-label="Pet name" value="' +
          get(n).name +
          '"/>' +
          btn('rename:' + n, 'Save', 'teal') +
          '</div>',
        'compact',
        'pet:' + n,
      );
    case 'rename':
      if (await move('rename', { id: n, name: $('#pname').value })) {
        home();
        pet(n);
      }
      return;
    case 'pets':
      return collection();
    case 'capacity':
      return capacity();
    case 'expand':
      if (await move('expand', { cap: n })) {
        play('win');
        collection();
        burst();
      }
      return;
    case 'growth':
      return growth(n, v || get(n).l);
    case 'payLevel':
    case 'level': {
      const withGems = a === 'payLevel';
      const l = withGems ? v : get(n).l;
      const change = withGems ? gemCost(l) * coinsPerGem - xp(l) : 0;
      if (!(await move(withGems ? 'gemLevel' : 'level', { id: n, to: l + 1, from: l }))) return;
      if (change) toast('Level ' + (l + 1) + ' · ' + num(change) + ' coins back');
      home();
      pet(n);
      burst();
      play('win');
      if (stage(l + 1) !== stage(l) || l + 1 === 99) {
        const p = get(n);
        panel(
          'evolve',
          p.l === 99 ? 'Master pet!' : p.l === 15 ? 'Teen spirit!' : 'All grown up!',
          `<div class="stack"><div class="portrait happy transformed">${p.l === 45 ? drake(p.k, l, p.hat) : ''}${drake(p.k, p.l, p.hat)}</div><h3 class="center">${p.name} · ${age(p)}</h3>${btn('pet:' + n, 'Celebrate', 'gold wide')}</div>`,
          'compact',
        );
        play('hatch');
        buzz([28, 50, 48]);
      }
      return;
    }
    case 'shop':
      return wardrobe(selected);
    case 'style':
      return wardrobe(n, isNaN(v) ? get(n)?.hat || -1 : v);
    case 'wear':
      if (await move('wear', { id: n, k: v, n: +d })) {
        play('coin');
        buzz(14);
        home();
        wardrobe(n, v);
        burst();
      }
      return;
    case 'eggs':
      return eggs();
    case 'work':
      return work();
    case 'pack':
      return showPack(n, true);
    case 'gallery':
      return openGallery(false, n === 1 ? 1 : 0);
    case 'contents':
      return showContents(n);
    case 'leagues':
      return leagueHall();
    case 'upgradeCave': {
      if (await move('upgradeCave', { level: n })) {
        play('win');
        cave();
        burst();
        toast('Cave upgraded to level ' + caveLevel(U) + '!');
      } else if (modal === 'cave') cave();
      return;
    }
    case 'buyPack':
      return openPack(n, v);
    case 'cave':
      return cave();
    case 'specimen':
      return specimen(n, v);
    case 'retryEgg':
    case 'warm':
      close();
      return warm(n);
    case 'browseAll':
      close();
      group = 'All';
      arcadeTop = 0;
      return work();
    case 'group':
      if (!categories.includes(b)) return;
      group = b;
      arcadeTop = 0;
      $('.scroll').scrollTop = 0;
      work();
      $('.arcTabs button[aria-pressed="true"]')?.focus({ preventScroll: true });
      return;
    case 'modePreview':
      return multiplayerPreview(n);
    case 'starGoals':
      return missionPanel(n);
    case 'retryCourse':
      return launch(n, v, true, true);
    case 'catchBook':
      return catchJournal();
    case 'sledTimes':
      return sledBoard();
    case 'intro':
      return rideIntro(n, v);
    case 'launch':
      return launch(n, v);
    case 'practiceRide':
      return launch(n, v, true);
    case 'forgetReplay':
      panel(
        'discard',
        'Discard this score?',
        `<div class="stack center"><p>This clears the unsaved replay. You can restart the same open run.</p>${btn('discardReplay', 'Discard score', 'red wide')}${btn('retrySave', 'Retry save', 'teal wide')}</div>`,
        'compact',
      );
      return;
    case 'discardReplay':
      pendingSave = null;
      remember(saveKey(U.i, testIsland), null);
      close();
      return work();
    case 'endRide':
      if (U.run && (await move('finish', { seed: U.run.seed, quit: true }))) {
        close();
        work();
      }
      return;
    case 'reg':
      return registry(isNaN(n) ? S.release.n : n);
    case 'serialPage': {
      serialView.page += n;
      const [, edition, species] = serialView.key.split(':');
      ledger(+edition, +species);
      $('#serialSearch').scrollIntoView({ block: 'nearest' });
      return;
    }
    case 'stock':
      return ledger(n, v);
    case 'market':
      return market(Number.isInteger(n) ? n : page);
    case 'price':
      return pricePage(n);
    case 'watch':
      if (await move('watch', { id: n })) pricePage(n);
      return;
    case 'listing':
      return listing(n);
    case 'bid': {
      const price = +$('#bidValue').value;
      const input = $('#bidValue');
      if (!Number.isSafeInteger(price) || price < +input.min || price > +input.max || price > U.coins) {
        input.focus();
        return toast(
          'Bid between ' + num(+input.min) + ' and ' + num(Math.min(U.coins, +input.max)) + ' coins.',
        );
      }
      if (await move('bid', { id: n, price, until: v })) {
        play('coin');
        buzz(14);
        toast('Bid placed');
      } else await move('sync');
      return listing(n);
    }
    case 'contact':
      return contact(n);
    case 'dm':
      visiting = n;
      return chat(2);
    case 'keeperPage':
      directoryPage += n;
      return directory();
    case 'keeper':
      return keeperCard(n);
    case 'friends':
      if (restoreScroll == null) {
        directoryScope = directoryPage = 0;
        directoryTerm = '';
      }
      return friends(n || 0);
    case 'friend':
      if (await move('friend', { k: n })) {
        toast('Friend request sent');
        friends(1);
      }
      return;
    case 'answer':
      if (await move('answer', { k: n, yes: !!v })) {
        friends(0);
      }
      return;
    case 'unfriend':
      return panel(
        'removeFriend',
        'Remove friend?',
        `<div class="stack"><p>Remove ${S.people[n].name} and clear your private messages and pending trades together?</p>${btn('removeFriend:' + n, 'Remove friend', 'red wide')}</div>`,
        'compact',
        'visit:' + n,
      );
    case 'removeFriend':
      if (await move('removeFriend', { k: n })) {
        trail = [];
        currentRoute = '';
        friends(buddyPage);
      }
      return;
    case 'visit':
      return visit(n);
    case 'visitorPet':
      return visitorPet(n);
    case 'swap':
      return trade(n, v || 0, +d || 0);
    case 'sendSwap':
      visiting = tradePick.k;
      if (await move('swap', tradePick)) {
        contact(visiting);
        trail = trail.slice(0, 1);
        currentRoute = 'contact:' + visiting;
        toast('Offer sent');
      }
      return;
    case 'resolve': {
      const ok = await move('resolve', { id: n, yes: !!v });
      if (!ok) await move('sync');
      home();
      contact(visiting);
      trail = trail.slice(0, 1);
      currentRoute = 'contact:' + visiting;
      if (ok && v) {
        burst();
        play('win');
        toast('Trade complete');
      }
      return;
    }
    case 'book': {
      const p = get(bookPet || selected);
      return wardrobe(
        p?.id || selected,
        n === 2 ? -1 : n === 1 ? DECOR_PAGE + (U.base.find((j) => j != null) ?? 6) : p?.hat < 9 ? p.hat : 0,
      );
    }
    case 'secret':
      play('win');
      burst();
      return wardrobe(bookPet, 8);
    case 'decorate':
    case 'removeDecor': {
      if (await move(a === 'decorate' ? 'decor' : 'removeDecor', { k: n })) {
        home();
        wardrobe(bookPet, n + DECOR_PAGE);
        play('coin');
        buzz(14);
        toast(a === 'decorate' ? 'Placed on your island' : 'Put away');
      }
      return;
    }
    case 'coins':
      return coinShop(n || 0);
    case 'coinPreset':
      return updateCoinShop(n);
    case 'coinStep':
      return updateCoinShop(
        clamp(Math.trunc(Number($('#gemQuantity').value) || 0) + n, 1, Math.max(1, U.gems)),
      );
    case 'coinSpend':
      return spendGems();
    case 'bundle':
      return gemsPage(n);
    case 'gems':
      return gemsPage();
    case 'boost':
      return boost(n);
    case 'shaft':
      if (await move('shaft', { from: n })) {
        play('win');
        mineScreen(v);
        burst();
      }
      return;
    case 'pit':
      return mineScreen(n || selected);
    case 'islands':
      return themeShop();
    case 'pickTheme':
      return themeShop(n);
    case 'changeTheme':
      if (await move('island', { k: n })) {
        home();
        close();
        play('win');
        burst();
        toast('Welcome to ' + islands[n][0]);
      }
      return;
    case 'startMine':
      if (await move('mine', { id: n, k: v })) {
        close();
        home();
        play('open');
        toast(get(n).name + ' is mining');
      }
      return;
    case 'collect':
    case 'recall': {
      const money = U.coins;
      if (await move('collect', { id: n, stop: a === 'recall' })) {
        close();
        home();
        play('coin');
        buzz(14);
        toast(U.coins > money ? '+' + num(U.coins - money) + ' coins' : 'Welcome back, ' + get(n).name);
      }
      return;
    }

    case 'record':
      return record(n);
    case 'offer': {
      const list = pets().filter((p) => p.r >= 0 && !reserved(U, p.id));
      return panel(
        'offer',
        'Choose a pet',
        '<div class="stack">' +
          (list.map((p) => petRow(p, 'sell:' + p.id, p.ask ? 'Listed' : age(p))).join('') ||
            '<p>No tradable pets. Starters stay with you, and active entries are locked.</p>') +
          '</div>',
        '',
        'market',
      );
    }
    case 'sell':
      return sell(n);
    case 'retire':
      return retire(n);
    case 'endPet':
      if (await move('retire', { id: n, confirm: $('#confirmName').value })) {
        close();
        home();
        toast('Pet retired');
      }
      return;
    case 'confirmBuy':
      return ask(get(n));
    case 'buy':
      if (await move('buy', { id: n, price: v, until: +d || undefined, due: +el.dataset.a.split(':')[4] })) {
        home();
        close();
        play('coin');
        buzz(14);
        toast('Welcome home, ' + get(n).name + '!');
        burst();
      } else {
        await move('sync');
        listing(n);
      }
      return;
    case 'list':
      if (
        !Number.isSafeInteger(+$('#price').value) ||
        +$('#price').value < 1 ||
        +$('#price').value > 99999999
      ) {
        $('#price').focus();
        return toast('Set a whole coin price from 1 to 99,999,999.');
      }
      if (
        !Number.isSafeInteger(+$('#floor').value) ||
        +$('#floor').value < 0 ||
        +$('#floor').value >= +$('#price').value
      ) {
        $('#floor').focus();
        return toast('Enter a whole bid below Buy Now, or leave it blank.');
      }
      if (
        await move('list', {
          id: n,
          price: +$('#price').value,
          floor: +$('#floor').value,
          hours: +$('#hours').value,
        })
      ) {
        pet(n);
        toast('Listed for sale');
      }
      return;
    case 'cancel':
      if (await move('cancel', { id: n })) {
        pet(n);
        toast('Listing withdrawn');
      }
      return;
    case 'mutelist':
      panel(
        'muted',
        'Muted keepers',
        `<div class="stack"><p>These keepers’ messages are hidden in global, clan and private chat.</p>${U.muted.map((i) => `<div class="row"><strong>${escapeText(S.people[i]?.name || 'Keeper ' + i)}</strong>${btn('unmute:' + i, 'Unmute', 'sm teal')}</div>`).join('')}</div>`,
        'compact',
        'chat:0',
      );
      return;
    case 'quiet':
    case 'unmute':
      if (await move('mute', { k: n, hidden: a === 'quiet' })) {
        play('notice');
        chat(channel);
        toast(a === 'quiet' ? 'Keeper muted across chat.' : 'Keeper unmuted.');
      }
      return;
    case 'chat':
      return chat(n || 0);
    case 'found':
      if (await move('found', { name: $('#clan').value })) chat(1);
      return;
    case 'join':
      if (await move('join', { k: n })) chat(1);
      return;
    case 'leave':
      return panel(
        'leaving',
        'Leave clan?',
        '<div class="stack"><p>If you are the last member, the clan and its messages will be removed.</p>' +
          btn('leaveNow', 'Leave clan', 'red wide') +
          '</div>',
        'compact',
        'chat:1',
      );
    case 'leaveNow':
      if (await move('leave')) chat(1);
      return;
    case 'send': {
      const box = $('#chatbox');
      if (!box.value.trim()) return;
      const draft = box.value;
      if (
        await move('send', {
          k: channel,
          to: channel === 2 ? visiting : undefined,
          clan: U.clan,
          text: draft,
        })
      ) {
        if (box.value === draft) box.value = '';
        lines();
        box.focus();
        if ($('#lines')) $('#lines').scrollTop = $('#lines').scrollHeight;
      }
      return;
    }
    case 'cup':
      return cup(n || selected);
    case 'parade':
      return parade(n || selected);
    case 'enterParade':
      if (await move('parade', { id: n, d: S.round })) {
        play('win');
        burst();
        parade(n);
      }
      return;
    case 'circuit':
      close();
      group = 'Circuit';
      arcadeTop = 0;
      return work();
    case 'circuitPlay':
      if (U.run || !circuitGames(S.round).includes(n)) return work();
      return launch(n, v, true, false, false, true);
    case 'skyPlay':
      if (n !== skyGame(S.round)) return cup();
      if (U.run) return work();
      return launch(n, v, true, false, true);
    case 'duelPet': {
      const roster = pets().filter((q) => !q.ask);
      const p = adventureRider();
      const chosen = v ? roster.find((q) => q.id === guestPet) || roster.find((q) => q !== p) || p : p;
      const next = roster[(roster.indexOf(chosen) + 1) % roster.length];
      if (v) guestPet = next.id;
      else arcadePet = next.id;
      return multiplayerPreview(n);
    }
    case 'duelLevel':
      cpuLevel = v;
      $$('.duelLevels button').forEach((node, i) => node.setAttribute('aria-pressed', String(i === v)));
      return;
    case 'duel':
      return duel(n, c);
    case 'prize':
      if (await move('prize', { d: n })) {
        play('win');
        burst();
        parade();
      }
      return;
    case 'board':
      return standings(n === 1);
  }
}
