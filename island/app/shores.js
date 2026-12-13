import { coconut } from './meadow.js';
const pic = (content, view = '0 0 100 100') =>
  `<svg viewBox="${view}" fill="none" stroke="#48273c" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" aria-hidden="true">${content}</svg>`;
const dot = (x, y, r, c = '#45253d') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`;
const drops = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
export function goodie(k) {
  if (!k) return coconut();
  if (k <= 2)
    return pic(`<path d="M25 33H79L72 89Q50 97 32 89Z" fill="#e8fbff"/>
 <path d="M29 42Q40 49 53 43T76 42L70 87Q51 94 34 87Z" stroke="none" fill="${k === 1 ? '#fb7bb4' : '#ffb724'}"/>
 ${drops(9, (i) => dot(38 + (i % 4) * 9, 81 - 9 * Math.floor(i / 4), 3.7, k === 1 ? '#542744' : '#ff7825'))}
 <path d="M36 61L34 45" stroke="white"/>
 <path d="M25 33Q30 4 53 12T79 33Z" fill="#fff9e5"/>
 <path d="M48 28L43 4 29 4" stroke-width="10"/><path d="M48 28L43 4 29 4" stroke="#37dfd5" stroke-width="5"/>
 <rect x="20" y="29" width="64" height="10" rx="4" fill="#b2f4fe"/>
 <circle fill="${k === 1 ? '#f73964' : '#ff9d10'}" cx="72" cy="23" r="13"/><path d="M71 13Q59 12 60 4Q69 3 72 10Q81 0 87 6Q86 14 71 13" fill="#78e646"/>${dot(67, 21, 3, 'white')}`);
  if (k === 3)
    return pic(
      `<path fill="#61cc51" d="M51 9L94 72Q55 109 6 72Z"/><path d="M50 9L88 64Q56 95 12 64Z" stroke="#fff5a9" fill="#ff4664"/>${[
        [50, 34],
        [38, 52],
        [60, 53],
        [48, 65],
        [70, 63],
        [25, 62],
      ]
        .map(([x, y]) => dot(x, y, 3))
        .join('')}<path d="M19 73Q33 84 48 84" stroke="#bcff6c"/>`,
    );
  if (k === 4)
    return pic(
      `<path d="M26 47L49 96 74 47Z" fill="#ffb14c"/><path stroke-width="2" stroke="#a94822" d="M34 56L56 79M48 55L63 69M60 55L42 74M48 56L36 67"/><path d="M21 44C23 16 75 16 79 43Q87 61 68 57Q62 68 53 58Q42 65 39 55Q15 65 21 44" fill="#62f0d8"/><path d="M28 29Q31 4 55 10T72 36Q69 53 55 37Q47 48 41 37Q20 45 28 29" fill="#ff91be"/><path d="M35 26L41 20M52 30L57 34" stroke="#fffca0"/><circle cx="56" cy="10" r="7" fill="#ff3655"/>`,
    );
  return pic(
    `<path d="M10 43Q8 31 22 24Q26 11 42 12Q54 4 68 14Q82 14 86 33Q98 43 88 58Q95 74 74 81Q66 95 51 89Q36 98 26 83Q10 81 12 67Q4 59 10 43Z" fill="#e48b39"/><circle stroke="none" cx="49" cy="46" r="35" fill="#ffc464"/><path fill="#7f4135" d="M32 63Q31 56 42 48Q49 40 59 49T65 66Q60 69 51 66Q33 71 32 63Z"/>${[
      [29, 42],
      [41, 29],
      [56, 28],
      [70, 41],
    ]
      .map(([x, y]) => dot(x, y, 6, '#743031'))
      .join('')}${dot(29, 69, 3, '#ffeba4')}`,
  );
}
export const straw = () =>
  pic(
    `<path d="M6 29Q-3 12 21 11L16 5 42 10 55 4 65 10 88 6 83 13Q108 15 93 31L98 37 76 36Q49 45 25 37L4 38Z" fill="#f6ad38"/><ellipse cx="50" cy="22" rx="36" ry="10" fill="#af5824"/><path d="M10 26L24 32 19 25 39 33 34 28 57 35 54 29 75 33 70 27 91 25" stroke="#ffe986" stroke-width="5"/>`,
    '0 0 100 44',
  );
function crab() {
  const side = `<g><path d="M31 67Q18 65 12 75M35 70Q18 71 20 83M42 72Q31 79 30 86M34 61L18 52" stroke-width="5"/><path d="M9 29Q-4 46 14 55Q29 60 28 38L18 43Z" fill="#ff5031"/>${dot(13, 46, 3, '#ffad78')}</g>`;
  return pic(
    `<ellipse cx="50" cy="85" rx="37" ry="6" stroke="none" fill="#833c3855"/><g class="crabFidget">${side}<g transform="translate(100) scale(-1 1)">${side}</g><ellipse cx="50" cy="60" rx="29" ry="20" fill="#ff6335"/><path d="M29 67Q48 84 70 67" stroke="#ffa746" stroke-width="6"/><circle cx="38" cy="41" r="10" fill="#fff"/><circle cx="62" cy="41" r="10" fill="#fff"/>${dot(40, 43, 5)}${dot(61, 43, 5)}<path d="M44 58Q50 67 57 58" stroke-width="3"/></g>`,
  );
}
function shell() {
  return pic(
    `<ellipse cx="50" cy="80" rx="39" ry="8" stroke="none" fill="#94443f50"/><path d="M35 80Q7 65 8 49Q6 38 17 36Q12 20 31 23Q33 11 49 17Q66 10 72 24Q90 21 86 39Q100 43 88 60L66 79Z" fill="#ffb1ca"/><path d="M16 40L39 70 33 26 49 67 52 23 58 66 74 28 66 68 85 47" stroke="#fff1c7" stroke-width="6"/><path d="M36 76Q51 63 64 77L69 85H32Z" fill="#ff8997"/>`,
  );
}
function worm() {
  return pic(
    `<ellipse cx="50" cy="82" rx="35" ry="9" fill="#c5783f" stroke="#efad54"/><g class="peeking"><path d="M37 83C63 60 8 28 46 14C77 5 82 40 62 48Q76 69 61 84" fill="#ffac78"/><path d="M40 55L59 52M45 69L64 68" stroke="#c7514d" stroke-width="3"/>${dot(44, 32, 4)}${dot(63, 31, 4)}<path d="M49 39Q53 44 57 39" stroke-width="2"/></g><path d="M19 86Q39 78 55 87Q66 78 83 85" stroke="#ffcc78" stroke-width="7"/>`,
  );
}
export function alive(k) {
  const leaf = k === 2 ? '#eb3a1a' : k === 1 ? '#1eaba7' : '#84ce2c';
  const tuft = pic(
    `${drops(7, (i) => `<path style="--lag:-${i * 0.43}s" d="M50 92 Q${18 + i * 9} 65 ${4 + i * 15} ${46 - Math.sin(i / 2) * 30} Q${44 + i * 4} 48 57 92" fill="${i % 2 ? leaf : k === 2 ? '#ffba20' : k === 1 ? '#d8f6ff' : '#bada27'}" stroke="#34381d" stroke-width="1.8"/>`)}`,
  );
  const palm = pic(
    `${drops(5, (i) => `<g style="--lag:-${i * 0.5}s"><path d="M0 0 Q${45 - i * 9} ${-3 + i * 12} ${99 - 16 * i} ${14 + i * 18} L${63 - i * 10} ${8 + i * 12} l-5 -4 2 5Q23 ${9 + i * 12} 0 0Z" stroke-width="1.6" stroke="#323c2b" fill="${i % 2 ? leaf : k === 2 ? '#ff8820' : '#47ae45'}"/></g>`)}`,
  );
  return `<div class="islandAir" aria-hidden="true">
 ${k === 3 ? '' : `<svg class="tides" viewBox="0 0 400 40" preserveAspectRatio="none">${drops(2, (i) => `<path style="animation-delay:-${3 * i}s" d="M0 9Q25 22 50 10T103 9T150 12T200 11T250 10T300 11T350 10T400 9V-30H0Z" fill="#75e7ff33" stroke="#fff" stroke-width="2"/>`)}</svg>`}
 ${[0, 1].map((i) => `<div class="grass side${i}">${tuft}</div><div class="palms side${i}">${k === 0 || k === 2 ? palm : ''}</div>`).join('')}
 <svg class="gust" viewBox="0 0 160 60"><path d="M5 48Q58 42 82 28C128 1 75 -8 85 21Q96 42 155 9M49 54Q100 51 130 36" stroke="#fff" stroke-width="2" fill="none"/></svg>
 ${drops(k ? 15 : 5, (i) => `<i class="mote" style="left:${(i * 37 + 5) % 98}%;animation-delay:-${i * 1.73}s;animation-duration:${8 + (i % 6)}s"></i>`)}
 </div>
 <button class="critter sandCrab" data-a="critter:0" aria-label="Tickle the crab">${crab()}</button>
 <button class="critter sandWorm" data-a="critter:1" aria-label="Say hello to the sand worm">${worm()}</button>
 <button class="critter seashell" aria-label="Listen to the shell" data-a="critter:2">${shell()}</button>`;
}
