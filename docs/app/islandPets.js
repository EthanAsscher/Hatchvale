import { dragons } from './catalog.js';
import { P, E, g, both, star } from './vector.js';
import { maturePortrait } from './adult.js';
import { petInk, white, night, vanilla, coral, aqua, lemon, move, run, twinkle } from './petInk.js';

const outlines = {
  0: '#582338',
  1: '#1e336b',
  2: '#214034',
  26: '#201733',
  14: '#372039',
  15: '#211830',
  16: '#4c2731',
  17: '#302048',
  18: '#542a37',
  19: '#6b332a',
  20: '#622639',
  21: '#22394c',
  22: '#2a4533',
  23: '#283b40',
  24: '#2b213a',
  25: '#201b37',
};
const mirror = (v) => g('translate(300 0) scale(-1 1)', v);
const resize = (x, y, z, v) => g(`translate(${x} ${y}) scale(${z}) translate(${-x} ${-y})`, v);
const orbit = (x, y, spin, v) => g(`rotate(${spin} ${x} ${y})`, v);

// The same anatomy supplies the island, the egg reveal and all travel views.
// Keep ears and crest behind the skull. Profile and nape are drawn separately.
export function islandModel(k, s, uid) {
  const d = dragons[k],
    [light, base, dark, accent] = d.pal;
  const ink = outlines[k],
    art = petInk(uid, ink);
  const {
    skin,
    gold,
    milk,
    plane,
    path,
    line,
    dot,
    gem,
    glint,
    ramp,
    head,
    spot,
    eye,
    blush,
    nostrils,
    smile,
    laugh,
    paw,
    heart,
    flow,
    boot,
  } = art;
  const adult = s === 2,
    teen = s > 0;
  const curve = (d, c = white, w = 3) => line(d, c, w);
  const orb = (x, y, r = 12) =>
    move(
      x,
      y,
      dot(0, 0, 12, 12, '#a3faff90', 2.5) + curve('M-7 -2Q-6 -8 0 -8', white, 3) + E(5, 6, 3, 2, '#65eeff'),
      r / 12,
    );
  const plume = (x, y, z, ang, col) =>
    move(x, y, path('M0 2Q-32 -17 -11 -58Q23 -35 0 2Z', col, 3.6) + curve('M0 0L-8 -41', '#fff8', 3), z, ang);
  const moon = (x, y, z = 1, c = gold, angle = 0) =>
    move(x, y, path('M10 -23A23 23 0 1 0 22 12Q-9 14 10 -23Z', c, 3), z, angle);
  const held = (x, y, z = 1, a = 0, c = skin) => both(run('hand', paw(x, y, c, z, a)));
  const closeEye = (x, y) => move(x, y, line('M-15 -4Q-1 10 15 -4', ink, 5.5));
  const eggBody = (w, c = skin) => dot(150, 216, w, 62, c, 5);
  let crest = '',
    skull = '',
    trim = '',
    face = '',
    side = '',
    nape = '',
    wing = '',
    tail = '',
    body = '',
    hands = '',
    feet = '',
    aura = '',
    over = '',
    rear = '',
    bib = '',
    sideArm = '',
    backBody = '',
    wide = 1;
  // Ember • a hot-footed cliff racer whose mane ignites in three stages.
  if (k === 0) {
    ramp('#fff776', '#ffbd32', '#f34119');
    const coal =
      path(
        'M-29 10Q-42 -10 -13 -35L-17 -13Q0 -20 -5 -55Q18 -43 17 -19L29 -29Q37 -2 18 10Q-3 17 -29 10Z',
        plane,
        4,
      ) + P('M-16 8L-8 -10L-3 -2L8 -26Q11 -8 17 0L12 9Z', lemon);
    crest = both(
      path('M101 82Q53 79 35 19Q62 40 87 33L101 66Z', gold) +
        line('M53 50L70 42M71 66L87 52', '#c06038', 3) +
        run(
          'ear',
          path('M88 97L14 66L35 107L22 108L75 147Z', skin) + path('M74 107L39 91L68 127Z', plane, 2.6),
        ),
    );
    skull = head(
      'M56 119C55 66 88 45 143 45Q225 40 240 104L254 138Q247 199 150 198Q42 195 47 135Z',
      'M81 87Q93 65 120 64',
    );
    trim = run('furnace', move(150, 67, coal, 1 + s * 0.08, 10));
    if (teen) trim += both(move(103, 67, coal, adult ? 0.69 : 0.47, -36));
    if (adult) crest += both(path('M70 98L15 45L44 52L29 23L82 66Z', plane, 4));
    face =
      both(eye(100, 124, 22, 24, '#ff783a') + line('M79 91L113 100', ink, 6) + spot(82, 149)) +
      path('M110 148Q150 129 190 148Q180 192 150 189Q120 189 110 148Z', vanilla, 3.4) +
      nostrils(138, 148) +
      laugh(150, 163, 1.12);
    side =
      eye(179, 122, 22, 25, '#ff9942') +
      line('M154 92L188 103', ink, 6) +
      spot(156, 151) +
      path('M209 137Q283 101 270 151Q264 184 198 182', vanilla) +
      line('M220 153Q240 170 264 149') +
      dot(251, 135, 4, 3, ink, 1);
    nape = both(path('M93 122L136 143L120 151L142 172L92 147L111 142Z', plane, 3));
    wing =
      path('M94 230L52 210L23 221L24 185L7 185L25 127L72 158Z', plane) +
      path('M13 181L25 128L82 167L89 187L31 149Z', skin, 3) +
      line('M32 150L47 211L50 165');
    tail = path('M167 262Q233 282 248 234L266 221Q263 293 180 280Z', skin) + move(260, 228, coal, 0.78, 28);
    body =
      path('M82 247L102 157L195 157L224 244L191 272L108 272Z', skin) +
      path('M116 177H184L193 247L150 267L107 247Z', vanilla, 3) +
      line('M112 219L150 228L188 219M112 238L150 246L188 238', '#e89851', 3);
    hands = held(92, 211, 1, -28);
    feet = both(
      run(
        'foot',
        path('M116 234Q71 221 61 264Q57 290 94 287L132 278Z', dark) +
          path('M69 281L76 264L84 285L95 264L103 284Z', vanilla, 2.8),
      ),
    );
    aura = run('emberLift', star(73, 39, 10, lemon) + star(205, 34, 12, '#ff7925') + star(226, 28, 7, lemon));
  }
  // Ripple • translucent wave fins, a split tail and a pearl under the chin.
  if (k === 1) {
    ramp('#e7feff', '#77edea', '#7091ff', '#674dd2');
    crest = both(
      run(
        'ear',
        path('M78 80Q33 38 13 62Q45 79 13 88Q38 102 12 125Q36 158 81 131Z', plane) +
          line('M72 119L22 89M69 121L23 123M76 104L35 73', '#234ea7', 3),
      ),
    );
    skull = head('M46 130Q49 54 143 48Q241 41 253 130C273 210 26 219 46 130Z', 'M72 101Q81 79 109 76');
    trim =
      path('M98 65Q114 11 171 12Q212 14 199 40Q184 57 174 35Q156 38 173 60L149 83L126 61Z', plane) +
      glint('M123 41L149 26');
    if (teen) crest += both(plume(105, 80, 1.19 + s * 0.15, -42, plane));
    if (adult) trim += both(orb(87, 76, 12) + orb(73, 87, 6) + gem(113, 80, 0.69, milk));
    const muzzle = path(
      'M81 157Q93 145 113 149Q151 113 187 149Q214 143 221 158Q211 192 150 194Q83 188 81 157Z',
      milk,
      3,
    );
    face =
      muzzle +
      both(
        eye(102, 121, 22, 26, '#25dfff') + spot(82, 148) + E(78, 97, 5, 4, white) + E(91, 89, 3, 3, white),
      ) +
      nostrils(142, 145) +
      dot(150, 164, 8, 9, night, 3) +
      orb(164, 178, 9);
    side =
      path('M196 155Q232 125 255 141Q276 163 240 174Q208 190 190 176', milk, 3) +
      eye(179, 122, 24, 27, '#36dcff') +
      dot(252, 159, 5, 6, ink, 2) +
      orb(272, 151, 11) +
      spot(153, 150);
    nape = both(curve('M81 95Q87 112 104 106Q118 127 148 119', aqua, 6) + E(115, 139, 6, 5, light));
    wing =
      path('M104 203Q21 126 9 176Q48 182 15 221Q49 202 65 241Q73 211 92 235Z', plane) +
      curve('M39 182L85 219L47 209');
    tail =
      path('M148 245Q223 276 247 225L266 238Q246 302 149 277Z', skin) +
      path('M252 242Q210 236 219 192Q251 194 257 222Q251 182 287 170Q302 217 252 242Z', plane);
    body =
      path('M92 167Q49 245 128 274Q166 293 230 253Q193 214 207 167Z', skin) +
      path('M122 172Q82 273 192 261Q166 227 184 172Z', milk, 3);
    hands = both(run('hand', path('M105 184C31 194 48 266 74 241L106 216Z', skin) + curve('M70 223L88 202')));
    bib = dot(148, 210, 14, 14, milk) + E(144, 205, 5, 4, white);
    aura = run('foamDrift', orb(254, 40, 14) + orb(280, 60, 8) + orb(45, 25, 9));
    wide = 0.84;
  }
  // Clover • a garden dragon with folded leaf ears and a sprouting clover.
  if (k === 2) {
    ramp('#fcff9d', '#b3f250', '#23974f');
    const leaf =
      path('M0 0Q-60 -12 -78 -80Q-11 -90 0 0Z', plane) +
      line('M-4 -4L-60 -62M-29 -29L-31 -51M-45 -46L-61 -46', '#28744b', 3);
    crest = both(run('ear', move(86, 124, leaf, 0.94, -11)));
    skull = head(
      'M52 107Q61 48 145 47Q225 39 243 96L261 142L246 141L254 157Q220 191 150 194Q74 194 46 159L57 146L39 143Z',
      'M76 93Q87 69 106 71',
    );
    const clover = [0, 90, 180, 270]
      .map((a) =>
        move(0, 0, path('M0 0Q-32 -13 -19 -27Q-12 -38 0 -29Q13 -39 20 -25Q27 -12 0 0Z', plane, 3), 0.92, a),
      )
      .join('');
    trim = move(149, 52, clover, 1 + s * 0.1, 14) + flow(149, 51, 0.72);
    if (teen) trim += both(flow(95, 73, adult ? 0.79 : 0.58));
    if (adult) crest += both(path('M118 90L63 64L53 12L76 39L84 15L91 52L108 32Z', gold));
    face =
      blush(100, 122, 18, 23, '#78d666', 'lash') +
      both(E(76, 118, 3, 4, white) + E(83, 108, 3, 3, white)) +
      path('M112 157Q134 132 150 146Q172 133 188 157Q184 184 150 188Q114 184 112 157Z', vanilla, 2.8) +
      nostrils(141, 151) +
      smile(165, 0.93);
    side =
      eye(180, 122, 20, 23, '#72de52', 'lash') +
      path('M207 141Q263 123 264 152Q266 182 192 179', vanilla, 3) +
      line('M223 155Q235 165 255 152') +
      spot(151, 149);
    nape = both(move(150, 142, leaf, 0.45) + flow(90, 123, 0.62));
    wing = move(112, 234, leaf, 0.9, -27) + move(103, 214, leaf, 1.02, 10);
    tail =
      path('M182 248Q260 297 254 203Q291 303 174 274Z', dark) +
      move(256, 233, leaf, 0.63, 30) +
      flow(262, 207, 0.86);
    body = eggBody(76) + dot(150, 224, 47, 49, vanilla, 3);
    bib = both(move(153, 224, leaf, 0.64, -18)) + flow(150, 218, 0.58);
    feet = boot(97, 264);
    hands = held(102, 226, 0.89, 36);
    aura = run('foamDrift', flow(43, 47, 0.45) + twinkle(246, 29, 12));
  }
  // Eclipse • the founder dragon has a double crescent and four night-sky sails.
  if (k === 26) {
    ramp('#372762', '#6747b4', '#2465dc', '#63ffe5');
    crest = both(
      path('M117 75Q57 49 66 7Q37 17 32 53Q33 103 114 109Z', gold) +
        line('M68 76L50 60L57 44', white, 4) +
        run('ear', path('M91 117L17 73L26 109L9 107L70 149Z', dark) + P('M63 125L28 97L65 110Z', aqua)),
    );
    skull = head(
      'M46 133Q57 33 150 47Q245 30 254 133L238 165Q207 190 150 194Q86 190 62 162Z',
      'M83 86L107 70',
    );
    trim =
      path('M104 65L122 31L136 51L150 16L166 51L178 31L196 65L150 98Z', dark) +
      moon(150, 64, 0.82) +
      twinkle(164, 55, 10);
    if (teen) trim += both(gem(105, 83, 0.61, aqua));
    if (adult) crest += both(path('M120 63L83 47L94 7L109 36L126 22Z', plane));
    face =
      both(
        eye(101, 121, 21, 26, aqua, 'slit') +
          curve('M64 130L77 143L64 141L83 154', aqua, 3) +
          E(116, 148, 3, 3, lemon),
      ) +
      nostrils(140, 147) +
      curve('M130 164Q150 178 170 164', white, 4) +
      P('M134 166L140 177L144 168Z', white);
    side =
      eye(182, 121, 22, 26, aqua, 'slit') +
      path('M210 137L271 130L261 164L213 180', dark) +
      curve('M233 155L264 150') +
      twinkle(149, 147, 8, aqua);
    nape = moon(150, 127, 1.35) + twinkle(175, 115, 15);
    wing =
      path('M101 220Q71 263 18 246L49 217L11 214Q42 194 7 94Q89 118 101 220Z', plane) +
      line('M22 118Q66 139 90 210L48 166L66 213', gold, 4) +
      twinkle(46, 188, 11, lemon);
    tail = path('M165 239Q238 294 258 213Q274 286 224 288L147 268Z', dark) + moon(264, 225, 1, gold, -34);
    body =
      path('M107 160L193 160Q238 255 150 284Q63 255 107 160Z', plane) +
      path('M125 186L150 204L175 186L150 259Z', dark, 3);
    bib = gem(150, 218, 1.15, gold);
    feet = boot(101, 267, dark);
    hands = held(95, 207, 0.87, -26);
    aura = twinkle(26, 28, 13, lemon) + twinkle(265, 41, 12) + twinkle(253, 66, 7, aqua);
    if (adult)
      aura += run('lunarPath', both(line('M82 29Q22 61 20 151', lemon, 3) + star(20, 89, 11, white)));
  }

  // Radquack • an asymmetric mutant with three independent blinking eyes.
  if (k === 14) {
    ramp('#e3acff', '#ab56fa', '#6826b1');
    const stalk = (x, y, l, r) =>
      move(x, y, line(`M0 0Q-5 -30 -5 ${-l}`, ink, 6) + dot(-5, -l, r, r, plane), 1, x < 150 ? -37 : 31);
    crest = stalk(83, 83, 51, 11) + stalk(209, 100, 71, 15);
    skull = head(
      'M46 137Q62 76 106 72L87 44L119 50L114 24L152 46L182 27L175 60Q246 74 240 137Q259 189 186 189Q93 218 57 176L39 187Z',
      'M74 112L89 98',
    );
    const third = dot(150, 82, 20, 20, plane, 3) + run('oddBlink', eye(150, 82, 11, 14, lemon, 'cat'));
    trim = third + E(88, 90, 6, 5, dark) + E(77, 99, 3, 3, dark);
    if (teen) crest += stalk(177, 70, 58, 9);
    if (adult)
      trim +=
        path('M57 143L72 123L78 128L69 143L83 145L50 177L63 149Z', plane, 3) + dot(217, 106, 6, 6, plane, 2);
    const bill =
      path('M102 159L123 154Q133 134 162 149Q176 143 196 158Q177 187 143 184L113 180Z', '#ff8636', 4) +
      line('M108 165Q132 165 148 169L185 161') +
      E(138, 154, 3, 2, ink) +
      E(152, 155, 3, 2, ink) +
      path('M163 166Q184 159 178 180Q174 193 164 180Z', coral, 2);
    face =
      dot(100, 131, 30, 33, milk) +
      eye(107, 132, 17, 23, '#c561ff') +
      run('lateBlink', dot(195, 125, 18, 19, plane) + eye(192, 124, 9, 12, lemon)) +
      bill;
    side =
      eye(181, 122, 24, 27, '#ca64f4') +
      path('M212 135Q251 129 267 142L283 144Q277 182 210 171Z', '#ff8439') +
      line('M219 151L273 151') +
      dot(246, 144, 3, 2, ink);
    nape = both(dot(102, 115, 9, 8, plane, 2) + dot(83, 123, 4, 4, plane, 1));
    wing =
      path('M98 189L61 169L65 192L24 185Q24 208 44 212L34 232Q71 247 95 211Z', skin) +
      path('M68 211L42 201L50 219L66 221Z', plane, 3);
    tail = path('M184 226Q244 245 248 187L274 200L280 181Q301 226 206 266Z', plane);
    body = path('M76 204L112 161L195 161Q225 186 225 241Q204 278 148 269Q67 279 76 204Z', skin);
    const hazard =
      dot(150, 222, 30, 30, lemon, 3) +
      dot(150, 222, 4, 4, ink, 2) +
      [0, 120, 240]
        .map((a) => orbit(150, 222, a, path('M146 214L138 202Q150 195 162 202L154 214Z', ink, 1)))
        .join('');
    bib = hazard;
    feet = both(run('foot', path('M91 248Q121 236 138 277L101 286L80 279L62 282L78 265Z', '#ff9739')));
    aura = run(
      'mutagen',
      dot(39, 107, 7, 7, lemon, 2) + dot(251, 87, 6, 6, lemon, 2) + dot(57, 67, 5, 5, plane, 2),
    );
  }
  // Soot • a soft little cloud of ash, a coal curl and a stray star.
  if (k === 15) {
    ramp('#8f87ca', '#534972', '#363055');
    const puff = path(
      'M54 155Q12 134 55 111Q27 78 73 76Q63 34 114 48Q124 23 149 49Q188 21 197 51Q242 35 229 78Q274 77 247 112Q289 137 247 156L253 176Q229 196 211 183Q195 212 169 192Q150 212 128 192Q98 208 88 184Q48 201 54 155Z',
      skin,
      5,
    );
    skull = puff + glint('M82 70Q82 55 105 61');
    trim = path('M119 59C106 16 167 42 150 8Q197 25 161 47L177 51Z', plane, 3.5);
    const dust = (x, y, z) => move(x, y, dot(0, 0, 19, 18, skin, 3) + glint('M-12 -4Q-10 -12 0 -12'), z);
    crest = both(dust(57, 64, 0.56) + dust(37, 87, 0.35));
    if (teen) crest += both(dust(102, 39, 0.7) + dust(75, 35, 0.35));
    if (adult)
      trim +=
        both(path('M74 103Q43 77 57 45Q74 68 99 71L122 80Z', plane, 3.6) + twinkle(76, 75, 10, lemon)) +
        gem(150, 76, 0.61, gold);
    const stare =
      dot(103, 124, 31, 33, milk, 3) + eye(110, 125, 17, 23, '#867bfd') + spot(79, 155, '#db91e1');
    face = both(stare) + curve('M139 162Q149 173 160 162', white, 4);
    side = g('translate(77 0)', stare) + curve('M216 154Q224 162 234 154', white, 4);
    nape = twinkle(147, 130, 19, '#c4adff') + twinkle(172, 114, 9, lemon);
    body = path(
      'M83 148Q47 166 67 194Q36 219 79 238Q72 272 123 253Q150 271 184 252Q238 273 224 227Q260 193 224 178L212 142Z',
      skin,
    );
    hands = held(109, 201, 0.86, 33, plane);
    feet = both(run('foot', dot(111, 257, 21, 21, dark) + dot(109, 255, 9, 8, plane, 1)));
    over = run(
      'sootStar',
      move(
        149,
        209,
        path('M0 -28L9 -9L28 -7L15 8L17 27L0 17L-17 27L-15 8L-28 -7L-9 -9Z', gold, 3.5) +
          E(-6, -5, 5, 4, white),
      ),
    );
    aura = run(
      'cinderTrail',
      dust(48, 202, 0.48) + dust(247, 202, 0.39) + twinkle(44, 157, 11) + twinkle(247, 58, 16, lemon),
    );
    wide = 0.86;
  }
  // Goblin • a button collector. A loose cap, brass studs and a patched satchel.
  if (k === 16) {
    ramp('#ffa565', '#d75439', '#7d3136');
    const ear =
      path('M80 104Q59 116 11 65Q8 146 80 145Z', skin) +
      path('M66 131Q49 123 31 103Q35 128 66 131Z', '#ff9e76', 2);
    const button = (x, y, z) =>
      move(
        x,
        y,
        dot(0, 0, 24, 24, gold) +
          dot(0, 0, 16, 16, '#ffcf57', 2) +
          E(-6, 0, 3, 4, ink) +
          E(6, 0, 3, 4, ink) +
          curve('M-14 -12Q-3 -22 10 -16'),
        z,
      );
    crest = both(run('ear', ear + dot(42, 141, 8, 12, gold, 3)));
    skull = head(
      'M68 82Q62 44 156 50Q242 50 230 124Q261 146 217 173L190 188L112 193Q44 163 60 132Z',
      'M83 96L92 89',
    );
    trim =
      path('M60 90Q75 21 129 24Q175 3 227 48L253 34L227 64L222 80Q180 48 60 90Z', plane) +
      path('M56 78Q139 42 220 66L229 87Q135 66 61 103Z', '#633546') +
      button(88, 76, 0.67) +
      line('M119 69L122 79M129 67L132 76', '#edc27d', 3);
    if (teen) trim += plume(197, 65, adult ? 1.17 : 0.86, 43, lemon);
    if (adult) trim += button(66, 86, 0.42) + plume(211, 70, 0.81, 63, '#62dce3');
    const grin =
      path('M116 158Q160 174 196 146Q175 190 136 175Z', '#752839', 3) +
      path('M175 159L183 143L188 154Z', white, 2.5);
    face =
      eye(102, 124, 16, 18, '#91e839') +
      eye(196, 115, 19, 22, '#92de42') +
      line('M81 104L117 114M175 102Q191 83 206 93', ink, 6) +
      dot(146, 142, 21, 11, skin, 3) +
      grin +
      both(E(90, 150, 3, 3, '#456627') + E(81, 144, 2, 2, '#456627'));
    side =
      eye(181, 122, 17, 21, '#9cde51') +
      line('M163 102L193 95', ink, 6) +
      path('M218 123L258 128Q248 149 209 144', skin, 4) +
      line('M204 152Q214 164 230 149');
    nape = button(151, 127, 0.59);
    body =
      path('M112 158L191 160L225 254L187 266L153 249L123 264L73 253Z', '#874033') +
      path('M97 185L199 225L188 246L81 202Z', '#ff9452', 3);
    bib = button(143, 218, 0.5);
    hands = held(94, 218, 0.94, 13);
    feet = both(run('foot', path('M138 248L138 280Q57 292 62 252Q92 273 87 240Z', '#53303a')));
    tail = path('M189 190L217 177L253 196L242 244L199 243Z', plane) + button(228, 212, 0.46);
    wide = 0.89;
  }
  // Dark Elf • a midnight cape and a moonflower that unfolds with age.
  if (k === 17) {
    ramp('#694f99', '#342659', '#241633');
    const hair =
      path(
        'M70 101Q150 0 230 90Q227 205 277 240L251 241L261 262Q193 255 149 213Q106 255 39 262L49 241L23 240Q75 196 70 101Z',
        plane,
      ) + both(curve('M70 168Q83 207 57 232', '#957cdf', 4));
    rear = hair;
    crest = both(
      run(
        'ear',
        path('M75 101L12 61Q29 151 76 139Z', skin) +
          line('M38 91L63 119', '#8441ac', 4) +
          run('chime', gem(43, 146, 0.73, aqua)),
      ),
    );
    skull = head(
      'M59 117Q52 48 147 37Q239 28 241 113L225 155Q201 180 150 194Q60 171 59 117Z',
      'M90 77L98 68',
    );
    trim =
      path(
        'M56 151Q10 24 143 17C224 1 275 89 238 149L215 96L202 109L199 78Q184 95 150 98L163 76Q143 99 92 98L86 133L75 111Z',
        plane,
      ) +
      curve('M77 74Q108 25 184 40', '#a28adb', 6) +
      moon(176, 60, 0.8, milk, -22);
    if (teen) trim += gem(191, 69, 0.64, aqua);
    if (adult)
      trim += both(plume(79, 95, 1, -46, milk) + plume(76, 88, 0.94, -14, skin) + gem(76, 91, 0.86, aqua));
    const elfEye =
      eye(104, 124, 18, 22, '#ea7cff', 'lash') +
      line('M80 103L120 112', ink, 4) +
      spot(88, 148, '#d97fcd') +
      gem(117, 151, 0.32, aqua);
    face = both(elfEye) + smile(161, 0.79);
    side = g('translate(73 0)', elfEye) + line('M210 155Q215 160 221 154');
    nape =
      path('M58 120Q143 23 242 122L234 184L209 172L212 201Q150 166 94 198L88 170L65 183Z', plane) +
      both(line('M93 111L111 170L118 154', '#624699', 5)) +
      moon(150, 124, 0.9, milk);
    body =
      path('M116 151L186 151L227 263L157 277L74 263Z', plane) +
      both(path('M95 180L148 219L101 258L81 254L127 221Z', '#8497de', 3)) +
      gem(150, 219, 1.12, aqua);
    hands = both(
      run('hand', path('M106 192Q62 180 64 228L90 245L111 202Z', plane) + paw(84, 229, skin, 0.64, 28)),
    );
    feet = boot(112, 269, dark);
    wide = 0.84;
    aura = twinkle(28, 174, 11, aqua) + twinkle(249, 36, 14);
  }
  // Broom • a little star sweeper with a bent handle and a fan of straw.
  if (k === 18) {
    ramp('#946047', '#703e35', '#4c2930');
    const ribbon = path('M96 88L182 72Q219 76 235 156Q191 189 89 176L64 159Z', skin, 5);
    crest =
      path('M131 103L139 42L124 24Q125 4 149 13L166 26L162 103Z', plane) +
      line('M139 20L155 31L149 61', '#de9860', 4);
    skull = ribbon + line('M81 152L94 123M216 122L232 149', '#bd6131', 4);
    trim =
      path('M77 102L96 75Q155 54 204 72L221 99Z', plane) +
      path('M70 117L76 89Q151 66 221 83L231 108Q154 92 70 117Z', accent) +
      curve('M89 96L161 84') +
      star(111, 92, 16, lemon);
    if (teen) trim += path('M191 74L206 49L220 75L232 62L231 90Z', gold, 3);
    if (adult) trim += gem(214, 81, 0.59, plane) + both(twinkle(68, 118, 10, lemon));
    face = blush(112, 135, 13, 15, '#ff9645') + smile(152, 0.83);
    side = eye(187, 129, 14, 18, '#ff8643') + line('M205 146Q211 154 219 145');
    nape = both(line('M107 115L89 160M122 123L109 166', dark, 4));
    body =
      path(
        'M80 134L217 116L248 183L237 179Q262 227 274 250L215 246L221 265L164 259L137 278L102 255L45 271L53 244L20 245L65 169L54 173Z',
        skin,
        5,
      ) +
      both(
        line('M74 205L61 235M108 200L93 243M130 219L124 252', '#a75a2e', 4) +
          line('M92 204L76 242', vanilla, 4),
      );
    bib =
      path('M61 174Q140 194 234 168L243 190Q141 220 51 193Z', plane) +
      path('M58 179Q151 196 236 172L239 182Q152 206 55 186Z', accent, 2.5) +
      gem(144, 190, 1.15, gold);
    aura = run(
      'dustDance',
      twinkle(26, 224, 17, lemon) +
        twinkle(257, 134, 17) +
        twinkle(58, 148, 12, white) +
        twinkle(219, 267, 13, lemon),
    );
    if (adult) over = both(star(82, 216, 13, white) + star(96, 234, 9, lemon));
    wide = 1.12;
  }
  // Duck • a sun-yellow duckling sporting a sailor's knot and a curled tuft.
  if (k === 19) {
    ramp('#ffbb41', '#ff8b2f', '#ea5424');
    crest =
      path('M117 76Q123 45 88 41Q120 16 144 46C135 22 169 -1 204 23Q169 21 165 63Z', skin) +
      line('M155 41L176 22', lemon, 4);
    skull = head('M58 117Q62 48 146 47Q230 39 241 120C294 216 11 216 58 117Z', 'M78 97Q88 75 114 69');
    trim = both(E(85, 109, 5, 3, lemon) + E(76, 117, 3, 3, white));
    if (teen) crest += plume(127, 67, 0.92, -55, milk);
    if (adult) trim += flow(85, 79, 0.89) + plume(80, 83, 0.74, -69, '#7ac760');
    const bill =
      path(
        'M110 150Q121 134 142 139Q155 141 166 138Q191 136 193 150Q191 179 149 180Q100 175 110 150Z',
        plane,
      ) +
      line('M110 153Q147 166 192 152', ink, 3) +
      curve('M124 146L135 144', lemon);
    face = blush(101, 125, 14, 18, '#aa5631') + bill;
    side =
      eye(178, 122, 16, 21, '#924321') +
      spot(164, 147) +
      path('M216 137Q234 123 252 139L282 140Q282 175 213 167Z', plane) +
      line('M226 150Q254 158 277 149');
    nape = both(path('M150 146Q126 146 116 111L147 123L150 106Z', light, 2));
    wing =
      path('M115 208Q72 159 24 173Q25 190 41 200L25 204Q33 226 63 231L54 239Q90 256 115 208Z', skin) +
      line('M52 198L80 213M58 218L76 222', '#ec9821', 4);
    tail = path('M184 221Q224 235 250 184L248 210L277 196Q283 260 173 264Z', skin);
    body = eggBody(78) + dot(149, 225, 59, 47, vanilla, 2);
    feet = both(
      run(
        'foot',
        path('M119 251Q109 238 95 254L67 272L89 277L95 290L129 281Z', plane) + curve('M99 267L92 274', lemon),
      ),
    );
    bib =
      path('M91 184L150 203L209 184L193 213L150 231L108 215Z', '#3087df') +
      path('M150 211L168 242L153 242L145 233L131 240L142 212Z', '#f04a3c', 3) +
      dot(148, 212, 10, 8, '#ff684e', 3);
    aura = run('foamDrift', orb(250, 81, 8) + orb(233, 51, 11));
  }
  // Aurex • a sun lion dragon with a mantle of rays and a bright solar disk.
  if (k === 20) {
    ramp('#ff8150', '#df3151', '#96224b');
    const mane =
      path(
        'M162 60L105 14L100 38L51 21L61 62L11 55L35 106L9 119L45 154L19 175L69 183L47 214L114 203L150 223Z',
        plane,
      ) + P('M105 72L64 42L82 93L40 74L63 117L29 120L73 155L48 169L116 185Z', gold);
    crest = both(
      mane +
        path('M110 87Q18 86 19 8Q36 48 84 40L104 63Z', gold) +
        line('M33 40L42 31M44 58L58 42M65 69L72 46', '#b7552d', 3),
    );
    skull = head(
      'M59 115Q61 53 153 55Q248 55 240 130L254 151L223 153L231 169L151 195L68 170L77 154L47 153Z',
      'M79 103L99 82',
    );
    trim =
      path('M72 69L86 26L124 50L149 9L177 50L219 26L222 73L186 66L150 108L112 66Z', gold) +
      gem(150, 59, 1.43, plane) +
      both(gem(101, 57, 0.54, lemon));
    if (teen) trim += both(curve('M65 67L44 56', lemon, 6) + gem(57, 80, 0.59, lemon));
    if (adult) trim += both(path('M83 86L50 91L53 115L77 104Z', gold, 3) + twinkle(55, 91, 12));
    const sunEye = eye(102, 124, 21, 24, '#ff561e', 'cat') + path('M71 95L119 110L125 100L75 85Z', plane, 3);
    face =
      both(sunEye) +
      path('M101 151L131 138L150 146L171 138L198 150Q197 181 150 188Q105 184 101 151Z', vanilla, 3.6) +
      nostrils(139, 150) +
      smile(163, 1.13) +
      both(path('M119 164L127 179L135 167Z', white, 2.5));
    side =
      g('translate(76 0)', sunEye) +
      path('M203 138L266 133L278 147L252 175L198 175Z', vanilla, 3.5) +
      line('M211 152Q243 163 272 150') +
      path('M234 158L243 172L249 158Z', white, 2);
    nape = both(plume(150, 180, 1.31, -36, plane)) + gem(150, 128, 1.33, gold);
    wing =
      path('M110 213L26 113L11 105L7 169L20 183L10 214L31 204L43 241L55 221L96 246Z', plane) +
      path('M101 231L43 201L38 172L17 158L13 117L34 130Z', gold, 3) +
      line('M50 172L39 202M62 191L57 217', '#ffaf32', 5);
    tail = path('M189 241Q255 271 249 186Q300 273 195 277Z', skin) + gem(253, 210, 1.35, plane);
    body =
      path('M82 245L99 152H200L218 245L150 280Z', plane) +
      both(path('M109 168L82 184L102 232L150 256V180Z', gold, 3) + line('M98 206L148 234', ink, 3));
    bib = gem(150, 211, 1.22, plane);
    hands = both(
      run('hand', path('M71 190L113 208L99 255L52 235Z', skin) + line('M63 203L101 222', lemon, 4)),
    );
    feet = boot(90, 264, gold);
    aura = run(
      'sunWheel',
      dot(150, 138, 126, 126, '#ffbc372a', 4) +
        dot(150, 138, 120, 120, 'none', 6) +
        E(150, 138, 123, 123, 'none', '#ffe56f', 5) +
        Array.from({ length: 12 }, (_, i) =>
          orbit(150, 138, i * 30, gem(150, 16, adult ? 1.2 : 0.69, gold)),
        ).join(''),
    );
  }
  // Sage • a jade cloud dragon. The whiskers lengthen into a forked beard.
  if (k === 21) {
    ramp('#fffff6', '#fff5d6', '#c2dede');
    crest = both(
      path('M107 88L43 59L22 21L52 38L58 7L73 41L91 25L91 56L121 73Z', gold) +
        run('ear', path('M95 112L12 61Q10 114 72 137Z', skin) + line('M35 86L75 117', dark, 4)),
    );
    skull = head(
      'M62 123Q57 54 150 47Q243 53 237 123L252 158L212 187L150 193L86 186L45 155Z',
      'M99 80L117 68',
    );
    const lock =
      path(
        'M95 81Q70 62 86 36Q97 48 111 45Q119 3 175 16L158 27Q206 19 211 52Q226 77 197 84L167 74L145 94L132 77Z',
        plane,
      ) + curve('M118 58Q135 31 155 48Q172 70 142 66', '#75bbb5', 4);
    trim = lock;
    if (teen) trim += gem(150, 86, adult ? 0.98 : 0.66, skin);
    if (adult) crest += both(plume(89, 97, 1.26, -39, plane));
    face =
      both(
        eye(101, 128, 13, 13, '#44bc9d') +
          path('M127 114Q115 83 47 91L66 105L52 108Q64 123 127 114Z', plane, 3) +
          line('M88 142L109 144', dark, 2.5),
      ) +
      dot(150, 149, 34, 16, skin, 3) +
      nostrils(139, 146);
    const beard =
      path(
        'M115 161C89 196 150 199 117 227Q148 226 161 205Q185 213 184 231C211 188 146 181 183 159Z',
        plane,
      ) + line('M148 179Q138 198 142 207', '#71bbb2', 3);
    face +=
      resize(150, 163, 0.65 + s * 0.22, beard) +
      both(
        run(
          'breeze',
          path('M149 160C119 128 81 187 26 138C34 172 67 190 108 175L92 185Q137 188 149 160Z', plane, 3.6),
        ),
      );
    side =
      eye(180, 121, 14, 14, aqua) +
      path('M148 111Q161 82 210 100L199 111L213 114Z', plane) +
      path('M211 127Q270 112 272 148Q260 177 208 170', skin) +
      g('translate(88 1)', resize(150, 163, 0.8, beard)) +
      path('M253 149Q178 185 151 139Q170 202 253 149Z', plane, 3);
    nape = both(path('M151 168Q82 123 104 80L121 105L134 97L152 121Z', plane, 3));
    wing =
      path('M99 230Q52 258 23 223Q-4 214 14 185Q3 153 38 160Q40 131 70 157L92 188Z', plane) +
      line('M76 216Q28 234 30 194Q50 167 59 192Q50 205 45 192', dark, 3);
    tail =
      path('M142 257Q251 276 228 223C216 188 281 171 281 220Q292 305 149 277Z', skin) +
      path('M244 208Q219 176 276 158L269 177Q300 197 278 213Z', plane);
    body =
      path('M116 156L177 168C259 209 112 241 189 281C56 283 112 212 116 156Z', skin) +
      path('M157 173C218 208 92 241 182 279C66 270 199 184 136 180Z', vanilla, 3);
    hands = held(97, 220, 0.81, 40);
    wide = 0.73;
  }
  // Pip • a caterpillar growing a pair of musical antennae and a budding tail.
  if (k === 22) {
    ramp('#ffff95', '#ffc745', '#fe7932');
    const bead = (x, y, r, c) =>
      dot(x, y, r, r, c, 4) + E(x - r * 0.36, y - r * 0.56, r * 0.24, r * 0.13, '#fff9');
    crest = both(run('feelers', line('M103 82Q113 11 62 32', ink, 7) + bead(60, 33, 16, plane)));
    skull = head(
      'M50 120Q55 53 120 59Q161 30 193 58Q254 65 246 132Q237 199 141 191Q43 192 50 120Z',
      'M74 99Q84 75 105 79',
    );
    trim = plume(143, 65, 0.84, -35, skin) + flow(160, 58, 1.12);
    if (teen) trim += flow(193, 69, 0.71);
    if (adult) trim += flow(126, 68, 0.73) + plume(179, 60, 0.9, 41, light);
    face =
      blush(100, 120, 20, 23, '#76e452') +
      laugh(150, 151, 1.52) +
      both(E(74, 129, 4, 5, lemon) + E(82, 109, 2, 3, white));
    side = eye(176, 123, 19, 22, '#76e452') + spot(164, 149) + laugh(215, 151);
    nape = flow(150, 127, 0.9) + both(plume(150, 129, 0.67, -62, light));
    tail = [
      [255, 203, 31, skin],
      [232, 229, 37, plane],
      [183, 235, 43, skin],
    ]
      .map(([x, y, r, col]) => bead(x, y, r, col) + dot(x + 9, y + r - 3, 17, 12, plane, 3))
      .join('');
    body = bead(130, 221, 55, skin) + dot(120, 222, 34, 38, vanilla, 3);
    hands = run('hand', paw(83, 209, skin, 0.79, 43) + paw(153, 216, skin, 0.68, -25));
    feet = run('foot', dot(93, 267, 24, 16, plane) + dot(145, 270, 22, 14, plane));
    if (adult) tail += flow(264, 175, 0.9);
    aura = run(
      'hum',
      path('M226 41L226 15L251 8L251 34L245 34L245 18L232 21L232 42Z', gold, 3) +
        dot(222, 43, 8, 6, gold, 3) +
        dot(242, 37, 8, 6, gold, 3),
    );
    wide = 0.82;
  }
  // Wise Turtle • an old tide map on a shell and brass reading glasses.
  if (k === 23) {
    ramp('#ffb55d', '#b66b3c', '#6b3639');
    const shield =
      dot(150, 193, 118, 78, vanilla, 5) +
      dot(150, 189, 112, 70, plane) +
      both(
        path('M43 175L79 152L95 182L76 218L44 209Z', plane, 3) +
          line('M53 182L72 169L81 182L68 201', '#ffd781', 3),
      ) +
      path('M109 172L150 152L192 172L183 217L150 236L116 217Z', plane, 4) +
      line('M133 214L122 186L148 171L177 192L152 211L142 196L150 191', lemon, 4);
    rear = shield;
    backBody = shield;
    skull = head('M52 124C41 22 248 12 246 120L238 143Q249 179 152 186Q61 191 55 155Z', 'M80 88L101 71');
    trim = both(E(126, 83, 9, 6, dark) + E(108, 92, 4, 4, dark)) + E(150, 72, 12, 9, dark);
    const lens =
      eye(104, 129, 13, 16, '#66c6ab') +
      dot(104, 134, 31, 28, '#a7eaff30', 7) +
      E(104, 134, 31, 28, 'none', '#ffcb5a', 3) +
      curve('M81 130L98 115M81 140L89 133', '#ffffffaa', 3);
    const beard = path('M117 167Q137 180 181 166Q188 199 148 217L140 202L130 204Z', milk, 3);
    face =
      both(lens + path('M73 105Q92 76 126 99L121 107Q91 98 73 105Z', milk, 3)) +
      line('M135 132Q150 120 165 132', ink, 5) +
      resize(150, 170, 0.61 + s * 0.16, beard) +
      dot(150, 157, 28, 16, skin, 3) +
      nostrils(143, 150) +
      smile(159, 0.87);
    side =
      g('translate(81 -4)', lens) +
      line('M60 121L154 125', ink, 4) +
      path('M217 139Q263 109 274 138Q282 164 200 169', skin) +
      line('M223 152L261 145');
    nape = dot(150, 102, 11, 9, dark, 2) + both(E(131, 118, 9, 6, dark) + E(112, 117, 5, 4, dark));
    if (teen) trim += run('ear', plume(156, 62, 0.86, 28, dark));
    if (adult) trim += flow(145, 51, 0.9) + plume(143, 57, 0.72, -40, skin);
    body =
      path('M96 166L196 163Q243 209 196 263Q152 290 104 262Q68 234 96 166Z', vanilla) +
      line('M99 210Q150 225 205 210M99 230Q139 245 202 231M104 251L191 251', '#be7944', 4);
    hands = both(
      run(
        'hand',
        path('M88 184C24 203 31 252 54 251L78 238L73 251Q126 218 88 184Z', skin) + E(63, 222, 6, 8, dark),
      ),
    );
    feet = boot(89, 263);
    wide = 0.92;
  }
  // Big Panda • soft paws wrapped round a bamboo snack.
  if (k === 24) {
    ramp('#d4fb64', '#85c33c', '#468343');
    crest = both(
      run(
        'ear',
        dot(68, 64, 40, 39, accent, 5) + dot(69, 65, 21, 19, '#815365', 2) + glint('M42 54Q50 37 65 37'),
      ),
    );
    skull = head('M48 106C51 35 240 4 250 114Q291 202 154 198Q6 197 48 106Z', 'M74 88L99 70');
    const patch = move(100, 122, dot(0, 0, 33, 38, accent, 3) + E(-13, -26, 9, 4, '#645872'), 1, 32);
    const muzzle =
      dot(150, 149, 36, 26, white, 1.5) +
      path('M137 139Q149 133 163 139Q164 145 150 151Q136 146 137 139Z', accent, 2) +
      smile(155, 0.81);
    face = both(patch + eye(106, 120, 13, 17, '#b47651') + spot(78, 156)) + muzzle;
    side =
      g('translate(72 0)', patch + eye(105, 122, 14, 17, '#da8151')) +
      spot(143, 153) +
      g('translate(90 0)', muzzle);
    trim = path('M129 60L119 33L144 40L160 24L166 39L191 36L169 57', skin, 3);
    if (teen) trim += plume(101, 63, 0.87, -38, plane);
    if (adult) trim += plume(106, 59, 0.96, 3, plane) + flow(100, 66, 0.55);
    body = dot(150, 217, 91, 64, accent) + dot(150, 235, 62, 45, skin, 3);
    hands = both(run('hand', paw(98, 207, accent, 1.22, 37)));
    feet = both(
      run(
        'foot',
        move(
          78,
          260,
          dot(0, 0, 34, 31, accent) +
            dot(0, 7, 14, 12, '#cb8f96', 2) +
            [-15, 0, 15].map((x) => E(x, x === 0 ? -16 : -10, 5, 6, '#fdc8be')).join(''),
          1,
          -24,
        ),
      ),
    );
    const stick =
      path('M75 187L223 191L222 208L74 207Z', plane) +
      line('M108 188L107 207M175 191L175 206M204 193L203 206', '#355125', 3) +
      plume(215, 200, 0.89, 59, plane) +
      plume(226, 199, 0.71, 101, skin);
    over = run('bamboo', orbit(150, 200, -10, stick));
    sideArm = run('hand', paw(107, 215, accent, 1.27, -39));
    backBody = dot(150, 216, 83, 63, accent) + dot(149, 259, 22, 15, skin, 3);
    wide = 1.12;
  }
  // Ninja Penguin • swept ice blades and a trailing red scarf.
  if (k === 25) {
    ramp('#ff7053', '#f13345', '#a0214c');
    const scarf = run(
      'silk',
      path('M208 75Q274 29 292 64L271 72L280 93Q251 71 218 105L246 100L273 149L238 132L221 140Z', plane) +
        line('M230 79L262 65M227 99L251 125', '#9f1d3f', 4),
    );
    crest = scarf;
    skull = head(
      'M55 116Q67 34 154 30Q243 31 244 122L239 158Q217 174 149 190Q42 170 55 116Z',
      'M83 70Q101 51 126 48',
    );
    const band =
      path('M57 84Q132 82 237 60L243 88Q151 112 53 110Z', plane) + line('M73 93L123 89', '#ffaba3', 3);
    trim = band + gem(147, 88, 1.05, milk);
    if (teen) trim += both(gem(102, 93, 0.5, aqua));
    if (adult) crest += both(plume(115, 68, 1.4, -41, milk) + plume(121, 61, 1, -15, skin));
    face =
      path('M70 111L144 122L152 134L164 122L228 98Q239 167 152 178Q59 166 70 111Z', milk, 4) +
      both(eye(109, 136, 14, 13, '#5ab6f1') + line('M88 118L126 132', ink, 6)) +
      path('M130 151L151 142L170 150L150 166Z', gold, 3);
    side =
      path('M142 103L229 97L235 128L219 166L174 166L155 148Z', milk, 3) +
      eye(185, 126, 16, 17, '#35cde1') +
      line('M160 106L197 120', ink, 6) +
      path('M228 131L271 145L228 155Z', gold, 3);
    nape = dot(150, 87, 20, 14, plane);
    body =
      path('M82 177L187 146L231 246Q198 293 111 267L65 249Z', skin) +
      path('M124 179L181 183L202 238Q170 266 97 239Z', milk, 3);
    bib = path('M89 196L189 234L211 213L185 242L94 213Z', plane, 3);
    hands = run(
      'hand',
      path('M88 175Q60 223 11 216Q55 268 108 209Z', skin) +
        path('M190 181Q237 206 260 172Q252 233 195 232Z', skin),
    );
    feet = both(
      run(
        'foot',
        path('M126 247Q55 249 49 270L131 273Z', gold) +
          path('M62 271V277H124L117 286L61 284L41 269Z', milk, 3),
      ),
    );
    aura = run('iceFleck', twinkle(56, 171, 12) + twinkle(255, 247, 13, aqua) + twinkle(267, 218, 9));
  }
  // Each stage has its own proportions. Preserve the face and hat anchors.
  const depth = s * 0.044;
  return {
    defs: art.defs,
    style: d.name.toLowerCase().replaceAll(' ', ''),
    skull,
    crest: resize(150, 108, 1 + depth * 0.72, crest),
    trim,
    face,
    side,
    nape,
    wing,
    tail,
    body,
    hands,
    feet,
    aura,
    over,
    rear,
    bib,
    wide,
    sideArm,
    backBody,
  };
}

export function islandPortrait(k, s, uid, hat, shell, parts) {
  const m = islandModel(k, s, uid),
    { wear, suit, shellfront, shellback } = parts;
  if (s === 2 && !shell) return maturePortrait(k, uid, m, hat, parts);
  const hs = 1 - s * 0.062;
  const head = g(
    `translate(150 ${s * 1.6}) scale(${hs}) translate(-150 0)`,
    run('head', m.crest + m.skull + m.trim + m.face + (hat > 2 ? wear : '')),
  );
  const wings = m.wing
    ? both(
        g(
          `translate(100 201) scale(${1 + s * 0.021} ${1 + s * 0.09}) translate(-100 -201)`,
          run('wing', m.wing),
        ),
      )
    : '';
  const hands = g(`translate(0 ${-s * 5})`, m.hands);
  const top = !shell && (!hat || (hat >= 3 && hat <= 8)) ? m.over : '';
  const wrapped =
    m.rear +
    (shell ? shellback : run('tail', m.tail)) +
    m.aura +
    wings +
    m.body +
    (shell
      ? ''
      : m.feet +
        g(`translate(0 ${-s * 6})`, m.bib) +
        g(`translate(150 0) scale(${m.wide} 1) translate(-150 0)`, suit)) +
    head +
    (shell ? shellfront : top) +
    hands +
    (hat <= 2 ? g(`translate(0 ${-s * 9})`, wear) : '');
  return { defs: m.defs, form: run('breathe', run('packMotion', wrapped)), style: m.style };
}
