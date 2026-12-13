import { drake, icon, egg } from './art.js';
import { dragons, lineups, stage, tiers } from './catalog.js';

// The gallery is a read-only view. No preview creates a pet, draws an egg
// or uses an edition serial. Keep all three portraits at the same age.
const books = [
  [7, 4, 5, 6, 11, 3, 8, 9, 13, 12, 10],
  [24, 14, 21, 16, 18, 20, 22, 17, 19, 23, 25, 15],
  [0, 1, 2, 26],
];
const titles = ['Dragon Pack', 'Random Pack', 'Starters'];
const levels = [1, 15, 45];
const phase = (age) => (age === 3 ? 'Egg' : stage(levels[age]));
export function dragonTrio(index, age, book = 0) {
  const roster = books[book];
  const at = (off) => roster[(index + off + roster.length) % roster.length];
  const k = at(0),
    d = dragons[k],
    rarity =
      book === 2
        ? k === 26
          ? 'Founder'
          : 'Starter'
        : tiers[lineups[book].findIndex((group) => group.includes(k))];
  const pet = (off) => {
    const key = at(off);
    return `<button class="castPet ${off === 0 ? 'lead' : off < 0 ? 'before' : 'after'}" data-step="${off}" aria-label="${off ? 'Show ' + dragons[key].name : d.name + ', ' + phase(age) + '. Show ' + phase((age + 1) % 4) + ' stage'}">
   <span></span>${age === 3 ? egg(key) : drake(key, levels[age], 0, book === 2 && age === 0)}</button>`;
  };
  return `<div class="cast">${pet(-1)}${pet(0)}${pet(1)}</div>
 <div class="speciesCaption" aria-live="polite" aria-atomic="true"><strong>${icon(d.type, 32)}${d.name}</strong>
 <span>${d.type} · ${rarity} · ${index + 1} / ${roster.length}</span></div>`;
}
export function dragonGallery(logo = '', initial = 0) {
  const arrow = (dir) =>
    `<button data-step="${dir}" class="flipDragon btn sky" aria-label="${dir === 1 ? 'Next' : 'Previous'} pet"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20 6L10 16L20 26" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="7"/></svg></button>`;
  return `<section class="dragonDeck ${logo ? 'introDeck' : 'bookDeck'}" aria-label="Pet growth gallery" data-book="${initial}">
 ${logo}<div class="deckTitle">${titles.map((name, index) => `<button data-collection="${index}">${name}</button>`).join('')}</div>
 <div class="trioStage"></div>${arrow(-1)}${arrow(1)}
 <div class="ageStrip" role="group" aria-label="Growth stage"><button data-age="3" aria-label="Egg">Egg</button>${levels.map((lv, i) => `<button data-age="${i}" aria-label="${stage(lv)} level ${lv}">${stage(lv)}</button>`).join('')}</div>
 ${logo ? `<div class="startIsland"><a class="btn gold" target="_top" href="https://hatchvale-grove-eth.ethan-asscher.chatgpt.site/signin-with-chatgpt?return_to=/">Continue with ChatGPT</a><span>Sign in to choose a free starter and save your island</span></div>` : '<p class="breedBio"></p>'}
 </section>`;
}
export function mountGallery(root, chirp) {
  let book = Number(root.dataset.book),
    roster = books[book],
    index = 0,
    age = 0,
    touch;
  const gate = root.querySelector('.trioStage');
  const bio = root.querySelector('.breedBio');
  function paint() {
    gate.innerHTML = dragonTrio(index, age, book);
    root
      .querySelectorAll('[data-collection]')
      .forEach((el) => el.setAttribute('aria-pressed', String(+el.dataset.collection === book)));
    root
      .querySelectorAll('[data-age]')
      .forEach((el) => el.setAttribute('aria-pressed', String(+el.dataset.age === age)));
    if (bio) bio.textContent = dragons[roster[index]].bio;
  }
  function change(step, nextAge) {
    index = (index + step + roster.length) % roster.length;
    if (nextAge != null) age = nextAge;
    const focus = gate.contains(document.activeElement);
    paint();
    if (focus) gate.querySelector('.lead').focus({ preventScroll: true });
    chirp(roster[index]);
  }
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-collection')) {
      book = +button.dataset.collection;
      roster = books[book];
      index = 0;
      change(0);
      return;
    }
    if (button.hasAttribute('data-age')) change(0, +button.dataset.age);
    else if (button.dataset.step === '0') change(0, (age + 1) % 4);
    else change(+button.dataset.step);
  });
  gate.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  gate.addEventListener(
    'touchend',
    (e) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      touch = null;
      if (Math.abs(dx) > Math.max(36, 1.5 * Math.abs(dy))) {
        if (e.cancelable) e.preventDefault();
        change(dx < 0 ? 1 : -1);
      }
    },
    { passive: false },
  );
  paint();
}
