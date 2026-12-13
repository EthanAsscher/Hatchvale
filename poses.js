import { evolution } from './adult.js';
import { islandModel } from './islandPets.js';
import { gradient } from './vector.js';
import { dragonModel, isReleaseDragon } from './dragonPack.js';
import { dragons } from './catalog.js';
import { accessory, islandSuit, drake } from './art.js';

let travelSerial = 0;
// Separate silhouettes for travel. All pose anchors use the same 300 x 308 space as the portrait.
const ink = '#321e3e',
  vanilla = '#fff2b6',
  snow = '#fffdf6',
  rose = '#ff8090',
  amber = '#ffb731',
  jade = '#66ead5';
const path = (d, f = 'none', w = 6, o = ink) =>
  `<path d="${d}" fill="${f}" stroke="${o}" stroke-width="${w}"/>`;
const oval = (x, y, r, h, f, w = 5, o = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${f}" stroke="${o}" stroke-width="${w}"/>`;
const dot = (x, y, r, h, c) => oval(x, y, r, h, c, 0);
const g = (transform, body, cls = '') => `<g class="${cls}" transform="${transform}">${body}</g>`;
const mirror = (v) => g('translate(300 0) scale(-1 1)', v);
const pair = (v) => v + mirror(v);
const star = (x, y, r, f = snow) =>
  g(
    `translate(${x} ${y}) scale(${r / 12})`,
    path('M0 -15 Q2 -2 13 0 Q2 3 0 15 Q-2 2 -13 0 Q-3 -2 0 -15', f, 0),
  );
const isDragon = (k) => k < 14 || k === 20 || k === 21 || k === 26;
export const lift = (k, level = 1) =>
  isDragon(k) || (k === 22 && level >= 45) || k === 19 || k === 14
    ? 'wings'
    : k === 18
      ? 'magic'
      : 'balloons';
export const direction = (k) =>
  [0, 15].includes(k) ? 'back' : [2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 14, 16].includes(k) ? 'side' : 'front';

function gear(h, back) {
  if (!h) return '';
  if ([3, 10, 11, 13].includes(h)) {
    const arm = path(back ? 'M56 128 Q150 155 244 128' : 'M77 122 L172 117', 'none', 13);
    if (back) return arm + (h === 11 ? path('M79 153L70 55H57', 'none', 14, jade) : '');
    const lens = h === 11 ? '#6afffb77' : ink;
    return (
      arm +
      g(
        'translate(79 8)',
        path(
          'M79 96Q130 88 161 94L156 127Q139 161 103 143Q83 134 79 96Z',
          lens,
          h === 11 ? 10 : 6,
          h === 11 ? '#ff683e' : ink,
        ) +
          path('M92 102L125 100L100 125Z M130 102L142 102L106 132Z', '#aaf8ff', 0) +
          (h === 13 ? path('M80 94Q80 60 112 79Q135 49 148 83Q177 80 169 108', 'none', 14, rose) : '') +
          (h === 11 ? path('M33 137L30 33H14', 'none', 14, jade) : ''),
      )
    );
  }
  if (h === 1 && !back) return g('translate(49 0)', accessory(h));
  if (h === 4) return g(back ? 'translate(0 0)' : 'translate(-99 -4)', accessory(h));
  return g('translate(0 -4)', accessory(h));
}
function balloons() {
  return g(
    '',
    path('M106 -50 L97 186 M191 -57 L182 186', 'none', 5) +
      [
        [184, -75, '#ff5266', '#d42460'],
        [106, -75, '#36dbf8', '#2f77d6'],
        [144, -111, '#ffdb33', '#ff9230'],
      ]
        .map(([x, y, f, b]) =>
          g(
            `translate(${x} ${y})`,
            path('M0 55 L-11 70H11Z', f) +
              path('M0 56 C-51 35 -58 -26 -27 -45 Q0 -62 27 -45 C58 -21 50 36 0 56Z', b) +
              path('M-5 36 C-45 19 -52 -26 -22 -43 Q8 -57 30 -34 Q41 12 -5 36', f, 0) +
              dot(-17, -26, 9, 12, snow) +
              dot(-26, -9, 4, 5, snow),
          ),
        )
        .join('') +
      path('M143 -56L163 120', 'none', 4),
    'airBags',
  );
}
export function travelPet(p, mode = 'side', moving = 'ride') {
  const k = p.k,
    hat = p.hat || 0,
    age = p.l >= 45 ? 2 : p.l >= 15 ? 1 : 0;
  if (mode === 'front') return drake(k, p.l, hat, false, true);
  const [light, base, dark, accent] = dragons[k].pal;
  const back = mode === 'back',
    dragon = isDragon(k),
    duck = k === 14 || k === 19,
    bird = duck || k === 25,
    panda = k === 24;
  const fly = moving === 'fly',
    walking = moving === 'carry',
    air = lift(k, p.l),
    skin = panda ? snow : base;
  const foot = bird ? amber : panda || k === 17 || k === 15 ? ink : dark,
    bodyFill = panda ? ink : skin;
  let rear = '',
    top = '',
    face = '',
    extra = '',
    arms = '',
    farArm = '',
    tail = '',
    wings = '',
    feet = '',
    torso = '',
    glow = '';
  const pitch = age * 5;
  if (fly && air === 'balloons') rear += balloons();
  if (fly && air === 'magic')
    glow += g('', star(3, 187, 20, '#ffed7e') + star(47, 233, 22, jade) + star(13, 251, 13), 'magicTrail');
  const uid = 'travelBreed' + ++travelSerial;
  const released = isReleaseDragon(k);
  const model = released ? dragonModel(k, age, uid) : islandModel(k, age, uid);
  const defs =
    '<defs>' +
    gradient(uid + 'a', [light, base, base, dark], 0.15) +
    gradient(uid + 'b', ['#fffbd4', '#ffdb79', '#ee8d3a'], 0.25) +
    model.defs +
    '</defs>';
  const head = model.skull;
  if (released) {
    rear += model.crown + model.sides;
    top += back
      ? model.forelock +
        path('M130 112L150 95L170 112L150 137Z M137 150L150 140L163 150L150 163Z', accent, 3) +
        path('M137 112L150 101L150 120Z', light, 0)
      : g('translate(-11 -6)', model.forelock);
    if (!back) face += model.jaw + model.eye(...model.pupil) + dot(143, 151, 11, 5, rose);
    glow += model.air;
  } else {
    rear += k === 25 && !back ? mirror(model.crest) : model.crest;
    top += back
      ? (k === 14 || k === 23 ? '' : model.trim) + model.nape
      : g('translate(-9 -2)', model.trim) + model.side;
    glow += model.aura + (!back || k !== 23 ? model.rear : '');
  }
  if (model.wing) {
    const size = fly ? '1.02 .93' : '.83 .64';
    const wing = g(`translate(109 202) scale(${size}) translate(-104 -201)`, model.wing);
    const flap = g('', wing, 'flap');
    wings = back ? pair(flap) : flap;
    if (k === 7) wings += model.ruff;
  }
  tail = back ? g('translate(-32 31) scale(.93)', model.tail) : mirror(model.tail);
  const step = oval(104, 256, 34, 22, foot) + dot(89, 250, 10, 6, bird ? vanilla : light);
  feet = k === 18 ? '' : g('', step, 'jogA') + g('', mirror(step), 'jogB');
  torso = back
    ? model.backBody ||
      (k === 18 ? model.body : oval(150, 208, 62 * model.wide, 57 + pitch, 'url(#' + uid + 'a)'))
    : model.body;
  if (!released && !back && k !== 23) torso += model.bib;
  if (!released && k === 23 && back) extra += g('translate(15 29) scale(.9)', model.backBody);
  const hand = walking
    ? path('M118 200 Q59 186 50 100 Q26 75 28 49 Q43 22 64 44 Q78 62 74 83 Q94 141 131 154Z', bodyFill)
    : oval(109, 215, 23, 28, bodyFill);
  if (walking) {
    arms += g('translate(-19 -16)', hand);
    farArm = mirror(g('translate(-23 -16)', hand));
  } else if (!duck && !dragon && k !== 18)
    arms += back ? pair(oval(86, 205, 22, 35, bodyFill)) : model.sideArm || hand;
  if (fly && air === 'wings') {
    feet = g('translate(-74 49) rotate(-26 123 210) scale(.91 .81)', feet, 'trailingFeet');
    if (dragon)
      arms += g('rotate(-22 174 218)', oval(190, 222, 38, 17, base, 5) + dot(210, 217, 9, 5, light));
  }
  if (moving === 'sledder') {
    feet = g('translate(25 -19) rotate(-24 185 225)', feet);
    if (!bird) arms = g('rotate(-22 117 190)', oval(144, 217, 44, 19, bodyFill));
    rear =
      g(
        '',
        path('M122 162Q67 180 17 143L2 156L14 164L-3 171Q48 206 119 183Z', '#ff415f', 5) +
          path('M29 155L22 180M42 160L35 186', 'none', 6, vanilla),
        'wool',
      ) + rear;
    extra += path('M67 155Q90 194 208 183L206 204Q114 222 71 181Z', '#fd4967', 5);
  }
  if (moving === 'leaper') {
    feet = g('', feet, 'kickUp');
    if (!bird)
      arms = g('', path('M116 191Q83 190 66 151Q45 123 35 155Q31 212 105 229Z', bodyFill), 'leapArm');
  }
  if (moving === 'diver') {
    // Turn the body into the current. The head and worn items stay upright.
    const fin =
      path('M84 181Q32 143 10 171L25 186L8 203Q42 220 85 201Z', '#30ecc9', 5) +
      path('M27 184L62 195', 'none', 4, '#137fa2');
    feet =
      g('translate(0 -18)', g('', fin, 'swimKick')) + g('translate(-5 24)', g('', fin, 'swimKick second'));
    torso = g('translate(-48 -12) rotate(17 140 204)', torso);
    arms = g('', path('M130 187Q207 198 198 229Q185 245 116 219Z', bodyFill), 'paddle');
    if (wings) wings = g('translate(-2 2) scale(.85)', wings);
    tail = g('translate(-4 -16)', tail);
  }
  if (moving === 'surfer') {
    feet =
      g('translate(-9 0) rotate(7 140 240)', step) + g('translate(37 -2) rotate(-9 221 256)', mirror(step));
    if (!duck && !dragon) {
      arms = g(
        'rotate(-16 110 182)',
        path('M124 179 Q92 172 39 138 Q12 128 13 158 Q28 208 108 217Z', bodyFill),
        'surfArm',
      );
      farArm = mirror(arms);
    } else wings = g('rotate(13 95 184)', wings, 'surfArm');
  }
  const grown = age === 2 ? evolution(k, uid) : null;
  if (grown) {
    // Keep the action-specific limbs and adapt the adult outline to the viewing angle.
    const mantle = g(
      back ? 'translate(6 4) scale(.96)' : 'translate(40 3) skewX(-8) scale(.9 .97)',
      grown.mantle,
    );
    glow = (grown.winged ? g('', mantle, 'flap') : mantle) + (k === 21 || k === 7 ? '' : glow);
    if (grown.winged) wings = '';
    if ([22, 23, 24, 25, 26, 1, 15, 17, 18].includes(k)) tail = '';
    rear += grown.brow;
    if (!hat) top += grown.over;
    if (!back && moving !== 'diver' && k !== 18) torso = g('translate(-4 0)', grown.frame + grown.plate);
    if (back && [15, 16, 17, 18, 19, 22, 24, 25, 26].includes(k)) torso = grown.frame;
    if ([1, 6, 15, 21].includes(k) && !walking && !['surfer', 'diver', 'sledder'].includes(moving)) feet = '';
  }
  const headScale = grown ? Math.max(0.75, grown.size) : 1 - age * 0.065;
  const outfit = hat === 1 || hat === 2 ? gear(hat, back) : islandSuit(hat, age);
  const headGroup = g(
    `translate(150 ${grown ? Math.max(22, Math.min(48, grown.rise)) : 6 + age * 7}) scale(${headScale}) translate(-150 0)`,
    rear + head + top + extra + face + (hat > 2 ? gear(hat, back) : ''),
    'travelHead',
  );
  const body =
    glow +
    (!back ? g('', tail, 'wag') : '') +
    feet +
    torso +
    outfit +
    farArm +
    headGroup +
    wings +
    (back ? g('', tail, 'wag') : '') +
    arms;
  return `<svg class="drake trip ${mode} ${moving} ${air} breed ${model.style}" viewBox="0 0 300 308" fill="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">${defs}${body}</svg>`;
}
export function adventurePet(p, k) {
  if (k === 0) {
    const rider = p || { k: 0, l: 1 };
    return travelPet(rider, 'back', 'cartRider') + travelPet(rider, 'front');
  }
  return travelPet(
    p || { k: 0, l: 1 },
    direction(k),
    k === 10
      ? 'sledder'
      : k === 3
        ? 'leaper'
        : k === 9
          ? 'surfer'
          : k === 2
            ? 'diver'
            : k === 4
              ? 'fly'
              : k === 5
                ? 'carry'
                : k === 14
                  ? 'swim'
                  : k === 13
                    ? 'ascent'
                    : 'ride',
  );
}
