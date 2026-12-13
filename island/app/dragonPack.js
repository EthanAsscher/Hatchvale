import { maturePortrait } from './adult.js';
import { petInk, white, night, vanilla, coral, aqua, lemon, move, run, twinkle } from './petInk.js';
import { dragons } from './catalog.js';
import { P, E, g, both, star } from './vector.js';

export const isReleaseDragon = (k) => k >= 3 && k <= 13;
const outline = [
  '#243663',
  '#461b32',
  '#632040',
  '#392754',
  '#201946',
  '#672235',
  '#422731',
  '#123756',
  '#312351',
  '#371c54',
  '#241537',
];
// One model per species. Crown, skull, wing and tail are reused when the
// pet turns around. The profile has its own jaw and eye position.
export function dragonModel(k, s, uid) {
  const [light, base, dark, accent] = dragons[k].pal,
    ink = outline[k - 3];
  const art = petInk(uid, ink),
    {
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
      tufts,
    } = art;
  let crown = '',
    sides = '',
    skull = '',
    forelock = '',
    face = '',
    wing = '',
    tail = '',
    body = '',
    hands = '',
    feet = '',
    ruff = '',
    air = '',
    over = '',
    back = '',
    jaw = '',
    pupil = [178, 122, 20, 25, accent, ''],
    wingGain = 0.1,
    wide = 1;
  // Sorbet • a swimming ice drake with a snowy hood and ice skates.
  if (k === 3) {
    ramp('#efffff', '#86fffb', '#529aec');
    crown = both(
      path('M97 83L55 53L59 16L93 37L108 72Z', plane) +
        P('M63 25L71 53L96 74L89 42Z', white) +
        line('M57 53L71 53L91 38', '#3c91de', 2),
    );
    sides = both(
      run(
        'ear',
        path('M80 96L19 68L30 105L46 116L32 122L67 155Z', plane) + P('M31 80L43 103L75 119Z', white),
      ),
    );
    skull = head('M54 133Q40 50 145 47Q245 43 246 135Q245 197 148 194Q49 197 54 133Z', 'M71 97Q85 64 122 61');
    forelock =
      path('M62 143Q63 80 122 101Q148 119 172 102Q226 76 238 140Q240 190 149 194Q58 189 62 143Z', milk, 3) +
      path('M112 62Q91 34 135 33Q156 32 146 11Q188 12 179 38Q209 39 190 62Q156 86 112 62Z', milk) +
      line('M133 50Q169 57 164 32', '#8dd9f7') +
      gem(150, 86, 0.91, plane);
    face =
      blush(103, 130, 16, 19, '#47cfff') +
      dot(150, 155, 24, 13, white, 2.6) +
      path('M142 150Q150 144 158 150Q154 158 150 158Q145 158 142 150', ink, 1) +
      smile(161, 0.88);
    wing =
      path('M109 210L24 146L24 180L40 196L26 196L44 227L81 238Z', plane) +
      P('M31 158L34 178L74 203Z M44 204L51 218L79 226Z', white);
    tail =
      path(
        'M157 239Q242 284 238 216L213 189Q230 183 247 200Q267 178 287 190L269 222Q258 289 170 276Z',
        plane,
      ) + glint('M232 261Q253 249 253 220');
    body = dot(150, 227, 80, 59) + E(150, 238, 58, 45, milk) + gem(150, 240, 0.85, plane);
    ruff = path(
      'M70 167Q89 183 150 188Q221 182 230 163Q252 201 222 202Q222 225 187 214Q166 239 143 219Q108 237 96 211Q59 212 70 167',
      milk,
      4,
    );
    hands = both(run('hand', path('M98 193Q52 180 41 251Q81 260 107 216', skin) + glint('M55 233L64 214')));
    feet = both(
      run('foot', path('M129 274Q95 242 64 271Q71 297 124 288Z', plane) + line('M79 272L98 271', white)),
    );
    air = twinkle(54, 50, 13) + twinkle(258, 96, 9) + twinkle(231, 236, 8);
    jaw =
      path('M211 121Q270 112 267 147Q260 175 212 175L190 164', milk) +
      dot(254, 132, 8, 6, ink, 1) +
      line('M224 152Q242 160 254 145');
  }
  // Cinder • a compact lava furnace with a heavy jaw, charcoal gauntlets and spiral horns.
  if (k === 4) {
    ramp('#91506a', '#422339', '#241830');
    skull = head(
      'M52 126Q47 56 115 56H185Q255 56 248 127L249 160Q230 206 149 199Q60 207 50 159Z',
      'M78 93L111 74',
    );
    crown = both(
      path(
        'M100 82C79 66 37 91 51 111C57 123 75 113 61 101Q87 99 80 127C63 163 5 134 14 84C17 42 61 19 110 56Z',
        gold,
      ) + line('M54 44L66 68M26 64L50 79M16 102L47 101M40 136L52 119', '#a54a29', 4),
    );
    forelock =
      path('M113 71Q99 53 127 29L130 44Q146 41 143 8Q172 20 172 51L186 35Q201 63 177 79L151 96Z', '#ff6428') +
      run('furnace', P('M128 68L147 41L151 58L165 38L176 69L153 86Z', '#ffed55'));
    face =
      both(eye(103, 124, 21, 20, '#ffa52d') + path('M73 92L99 93L129 118Q97 110 81 105Z', plane, 3)) +
      path('M74 165Q93 142 150 145Q215 141 226 165L209 190Q197 204 150 204Q99 204 86 186Z', '#ffb26b') +
      nostrils(135, 156) +
      line('M91 171Q126 183 189 174L210 168', ink, 5) +
      both(path('M100 175L102 150L119 178Z', vanilla, 3));
    wing =
      path('M92 228L16 202L6 145L45 178L39 143L112 198Z', plane) +
      P('M29 180L70 207L24 194Z M55 172L85 199L59 189Z', '#ff8029');
    body =
      path('M61 195L129 170L232 184L240 253L194 275H101L64 249Z', plane) +
      path('M106 206Q150 221 194 206L172 261H128Z', '#ff6b29', 3) +
      P('M119 223L150 236L181 223L150 255Z', lemon);
    hands = both(
      run(
        'hand',
        path('M100 205L82 196L51 207L42 237L62 256L104 255L115 240Z', plane) +
          line('M50 220L75 230L107 215M75 231L72 246', '#ff8631', 5) +
          P('M56 209L77 204L69 215Z', '#bd8190'),
      ),
    );
    feet = boot(96, 270, plane);
    tail = path('M194 238L242 234L267 203L274 243L260 264L203 275Z', skin);
    air = run(
      'emberLift',
      star(119, 24, 8, lemon) + star(182, 16, 9, '#ff9233') + E(106, 42, 4, 6, '#ff932d'),
    );
    jaw =
      path('M211 112L264 114L276 148L260 184H199L186 165', '#ffa56a') +
      line('M201 152L273 145', ink, 5) +
      path('M215 151L220 128L234 149Z', white, 3) +
      E(255, 128, 6, 4, ink);
    pupil = [173, 123, 20, 21, '#ffab37'];
  }
  // Peony • a heart-shaped flower with a fizzy berry held between her paws.
  if (k === 5) {
    ramp('#fff3f4', '#ff86ad', '#e23779');
    const petal =
      path('M0 0C-24 -17 -57 -65 -26 -90Q-9 -102 0 -84Q11 -102 29 -86C50 -56 25 -9 0 0Z', plane, 4) +
      glint('M-20 -82Q-29 -71 -25 -55');
    crown = [-94, 94, -53, 53, 0].map((n, i) => move(150, 137 + (i < 2 ? 5 : 0), petal, 1.33, n)).join('');
    sides = both(
      run(
        'ear',
        path('M96 103Q42 80 33 33Q60 25 85 53L88 36L108 71Z', '#60c879') + line('M51 51L94 91', '#ccff90', 4),
      ),
    );
    skull = head(
      'M150 80C99 36 48 93 60 149Q67 187 150 204Q231 188 240 149C251 93 201 36 150 80Z',
      'M85 104Q99 76 120 85',
      milk,
    );
    forelock = both(path('M100 80Q72 56 91 29Q102 53 128 59L136 77Z', gold, 3)) + heart(150, 86, '#ff6797');
    face = blush(111, 133, 18, 23, '#ff82bf', 'lash') + smile(169, 0.8) + both(E(96, 158, 3, 2, white));
    wing =
      path('M105 222Q56 139 15 160Q13 201 50 223L28 230Q52 268 98 239Z', '#65ce69') +
      line('M30 174L91 225M42 231L82 228', '#d7ff8e', 5);
    body = dot(150, 225, 58, 59) + E(150, 234, 35, 42, '#fff5de');
    ruff = both(path('M150 201Q129 175 74 184Q85 221 150 205Z', '#6ade83', 3));
    feet = boot(110, 267, white);
    hands = both(run('hand', paw(107, 222, milk, 1, 32)));
    over = move(
      150,
      228,
      path('M0 21C-71 -14 -22 -47 0 -23C28 -50 66 -12 0 21Z', '#fa366a', 3) +
        path('M0 -22Q-20 -46 -24 -34Q-16 -19 0 -22Q28 -16 20 -43Q2 -39 0 -22Z', '#64d14f', 3) +
        E(-17, -11, 7, 5, '#ffb9ac'),
    );
    air = flow(212, 73, 0.88) + flow(234, 86, 0.53);
    jaw =
      path('M220 126Q257 121 255 148Q251 172 211 174', white) +
      line('M229 153Q240 158 246 147') +
      spot(209, 144);
    pupil = [178, 127, 20, 23, '#ff82bf', 'lash'];
    wide = 0.88;
  }

  // Zephyr • a long, drowsy wind dragon with feather ears and a cloud for a tail.
  if (k === 6) {
    ramp('#fff', '#e7faff', '#9fbcff');
    sides = both(
      run(
        'ear',
        path('M103 104Q42 101 12 34Q5 80 32 94L12 89Q20 123 48 121Q48 139 84 130Z', milk) +
          line('M32 72Q59 105 90 114M39 104L63 111', '#84bae9', 4),
      ),
    );
    crown = both(path('M111 81Q68 72 72 24L91 42L97 26L113 55L120 84Z', gold));
    skull = head(
      'M77 133Q65 71 127 64L173 64Q240 70 224 139Q219 185 150 194Q74 189 77 133Z',
      'M88 113Q93 87 122 82',
    );
    forelock =
      path(
        'M99 105Q56 87 79 56Q94 39 116 48C111 9 174 2 184 34Q207 15 234 32Q211 34 212 55Q245 97 190 104Q161 90 145 101Q113 116 99 105Z',
        plane,
      ) +
      line('M125 96C183 96 185 40 153 50Q127 58 149 71', '#94afe2', 5) +
      glint('M134 40Q146 20 169 32');
    face =
      both(
        run('blink', line('M98 119Q109 140 129 122', ink, 6) + line('M99 121L94 120', ink, 4)) +
          run('joy', line('M98 125Q113 106 129 125', ink, 6)) +
          spot(104, 141),
      ) +
      dot(150, 155, 30, 21, white, 3) +
      nostrils(143, 145) +
      smile(159, 0.75);
    ruff = tufts + path('M121 176Q100 198 136 213Q126 234 172 238Q158 223 179 204Q194 179 162 171Z', milk, 3);
    over = both(
      run(
        'breeze',
        line('M134 153C95 174 28 110 18 152C12 182 53 186 52 164', ink, 9) +
          line('M134 153C95 174 28 110 18 152C12 182 53 186 52 164', lemon, 4),
      ),
    );
    wing = path('M103 216Q47 209 35 159Q16 182 35 204L17 201Q33 231 60 224Q75 242 105 229Z', milk);
    tail =
      path(
        'M134 237C182 207 220 283 229 230Q200 217 222 197Q225 169 252 179Q291 177 284 212Q305 241 264 248Q232 311 121 274Z',
        plane,
      ) + line('M234 209Q253 185 267 208Q272 224 253 226M231 256Q200 276 178 259', '#8eacf1', 5);
    body =
      path('M161 163C216 219 90 239 181 256Q220 282 165 286C28 285 145 191 120 170Z', skin) +
      line('M159 197C151 220 93 262 170 276', white, 15);
    hands = both(run('hand', paw(99, 212, milk, 0.79, 38)));
    feet = both(run('foot', paw(80, 257, gold, 0.66, 50)));
    jaw =
      path('M216 125Q264 113 266 146Q266 170 195 175', white) +
      line('M223 152Q246 166 255 151') +
      line('M223 145Q145 200 92 144', '#e6ab43', 6);
    pupil = [175, 126, 20, 23, accent, 'wink'];
    wide = 0.76;
  }
  // Nova • the rings pass behind the body and reappear across the tail.
  if (k === 7) {
    ramp('#352166', '#472893', '#832cf7', '#3adcf4');
    crown = both(path('M107 88Q34 85 36 13Q63 49 98 40L94 20L125 54Z', gold) + glint('M50 42Q58 58 75 59'));
    sides = both(
      run('ear', path('M89 124L11 76L56 84L38 59L107 90Z', plane) + P('M33 84L77 96L66 104Z', aqua)),
    );
    skull = head(
      'M150 50L182 48Q248 75 228 158L236 164Q205 189 150 196Q95 189 64 164L72 158Q52 75 118 48Z',
      'M91 92L117 69',
      plane,
    );
    forelock =
      path('M150 11L162 48L191 56L160 70L150 104L139 70L109 56L139 47Z', gold) +
      P('M150 35L156 55L150 79L143 55Z', white) +
      both(twinkle(97, 89, 8) + E(117, 96, 3, 3, aqua) + E(85, 103, 3, 3, lemon));
    face =
      both(eye(108, 128, 23, 25, aqua, 'star') + star(78, 149, 10, '#ff99dc')) +
      nostrils(144, 151) +
      laugh(150, 166, 0.86);
    wing =
      path('M118 201Q62 100 17 108L36 138L6 134L36 172L12 164Q24 221 107 226Z', plane) +
      path('M86 203L24 148L57 161L43 133L107 207Z', aqua, 2) +
      star(45, 193, 12, lemon);
    body =
      path('M106 169Q73 237 136 268Q184 291 212 252Q162 245 192 183Z', plane) +
      P('M142 183Q199 188 166 225Q165 244 189 253Q140 245 134 210Z', aqua) +
      gem(150, 211, 0.69, gold);
    tail =
      path('M130 237C99 275 244 294 240 201Q285 214 245 267Q196 321 99 270Z', plane) + twinkle(234, 251, 10);
    const ring = 'M28 254C54 290 279 217 272 182';
    ruff = run(
      'orbit',
      line(ring, ink, 13) +
        line(ring, '#ffce5b', 7) +
        line(ring, lemon, 3) +
        dot(56, 263, 13, 13, plane) +
        star(57, 261, 7, white),
    );
    air =
      run(
        'orbit',
        line('M28 254Q12 209 191 171Q266 160 272 182', ink, 11) +
          line('M28 254Q12 209 191 171Q266 160 272 182', lemon, 5),
      ) +
      twinkle(21, 44, 12) +
      twinkle(258, 99, 18, lemon);
    hands = both(run('hand', paw(98, 202, skin, 0.86, 36)));
    feet = both(run('foot', paw(110, 237, gold, 0.54, 20)));
    jaw =
      path('M210 127Q268 111 269 145Q267 173 200 173', plane) +
      laugh(239, 149, 0.8) +
      star(205, 149, 11, lemon);
    pupil = [172, 120, 23, 26, aqua, 'star'];
    wide = 0.73;
  }
  // Mango • crested little fruit wyvern, two legs and a broad hooked bill.
  if (k === 8) {
    ramp('#ffcc38', '#ff7435', '#ee3655');
    crown = path('M92 95Q31 70 37 24Q76 61 100 47L82 22Q113 11 151 53L147 75Z', plane);
    sides = both(
      run(
        'ear',
        path('M91 100L22 79L42 105L23 113Q46 139 89 133Z', plane) + P('M42 92L82 107L76 118Z', lemon),
      ),
    );
    skull = head(
      'M64 147Q53 86 124 58Q168 38 218 84Q227 99 223 117L249 147L226 150Q206 201 148 200Q68 192 58 163L47 147Z',
      'M83 111Q88 92 123 75',
    );
    forelock =
      path(
        'M126 66Q102 36 148 9L151 41Q179 9 207 22L186 56Q209 37 230 52Q194 69 189 91L170 73L165 92L154 76L133 88Z',
        plane,
      ) + line('M145 56L140 42M172 56L189 33', lemon, 5);
    face =
      both(P('M65 134Q101 83 146 122L151 179Q90 203 65 134Z', vanilla)) +
      eye(102, 125, 20, 26, '#ffad28') +
      eye(197, 124, 19, 23, accent, 'wink') +
      both(spot(84, 152)) +
      path('M119 150Q156 177 185 146Q152 211 119 150Z', '#841d33') +
      P('M139 170Q156 163 167 171Q153 188 139 170Z', coral) +
      path('M106 148Q152 111 195 149Q165 149 157 167Q139 151 106 148Z', '#ff8d1d', 4) +
      glint('M135 140L151 136') +
      nostrils(141, 141);
    wing =
      path('M103 189Q35 179 13 124Q5 169 26 189L10 183Q22 225 60 228L42 236Q84 261 116 208Z', plane) +
      P('M26 166Q46 200 91 204Q56 211 26 166M35 204L84 222L63 224Z', lemon);
    body =
      dot(150, 217, 56, 55) +
      E(150, 222, 41, 41, vanilla) +
      both(P('M127 219L150 231L150 242L132 233Z', accent));
    hands = both(run('hand', paw(106, 200, skin, 0.62, 55)));
    feet = run('foot', paw(108, 264, plane, 0.87, 58)) + run('foot', paw(176, 266, plane, 1, -36));
    tail =
      path('M162 244Q204 214 234 224L239 207L278 212L220 263L224 278Q178 274 162 244Z', plane) +
      P('M197 250L258 219L213 253Z', lemon);
    jaw =
      path('M203 100Q289 97 273 163Q249 140 210 164Z', plane) +
      dot(238, 120, 4, 3, ink, 1) +
      line('M210 147L257 137');
    pupil = [171, 122, 19, 25, '#ff9920'];
  }
  // Bramble • heavy bark plates, living antlers and a moss garden.
  if (k === 9) {
    ramp('#c8f05c', '#67bb40', '#297644');
    crown = both(
      path('M99 90L37 64L25 28L50 49L58 16L67 55L87 48L96 20L108 52L100 65L115 72Z', '#945430') +
        line('M44 58L75 71L95 66', '#efb260', 4) +
        path('M59 36Q52 3 25 14Q25 36 59 36Z', plane, 3),
    );
    sides = both(
      run('ear', path('M83 103L20 69Q18 112 43 130L74 128Z', skin) + P('M32 86L63 108L53 122Z', '#fda67c')),
    );
    skull = head(
      'M53 118Q60 69 98 65L201 65Q244 70 249 133L237 167Q214 196 149 193Q78 197 55 164Z',
      'M63 120L69 106',
    );
    forelock =
      path(
        'M62 108Q29 77 70 62Q74 36 111 40Q131 17 154 39Q196 15 212 54Q257 45 241 95Q206 80 183 101L172 88Q127 119 100 91Z',
        plane,
      ) +
      line('M87 65Q95 50 116 56M137 64Q142 52 158 63', '#e8ff91', 5) +
      flow(186, 62, 0.96) +
      flow(206, 76, 0.57);
    face =
      both(
        eye(101, 126, 14, 17, '#f9ac6b') +
          line('M84 105Q100 98 111 104', ink, 5) +
          E(81, 149, 8, 5, '#ffc698'),
      ) +
      path('M89 163Q99 131 147 137Q215 133 212 165Q207 193 150 197Q97 196 89 163Z', '#ffe5ac', 4) +
      nostrils(133, 151) +
      line('M121 169Q150 180 179 169');
    wing =
      path('M120 228Q46 124 7 142Q21 210 71 224L50 233L98 254Z', plane) +
      line('M26 163L91 217M40 186L43 162M66 198L32 194', '#ccff65', 4);
    tail =
      path('M167 205Q247 94 279 180Q311 253 218 263L164 244Z', '#95634c') +
      line('M237 238L249 202L221 182M248 203L282 192', '#583d3e', 5) +
      path('M212 175C207 140 236 109 258 142Q290 133 288 170Q271 188 255 168Q240 187 212 175', plane, 4) +
      flow(267, 148, 0.68);
    body =
      path('M67 193L164 159L231 186L246 243L208 267L87 260L52 239Z', skin) +
      dot(148, 224, 53, 37, '#ffdb99') +
      line('M118 225L150 233L184 222', '#c98652', 4);
    feet = boot(63, 249, dark);
    hands = both(
      run(
        'hand',
        path('M87 210Q113 195 129 222L127 280Q104 293 74 279Z', skin) +
          path('M74 267L100 260L128 268L126 283Q109 294 74 282Z', '#634142', 3) +
          line('M94 286L96 276M109 287L111 278', '#ddaf75', 3),
      ),
    );
    jaw =
      path('M210 117Q265 104 277 139L271 163Q239 189 183 166', '#ffdda4') +
      E(260, 134, 5, 4, ink) +
      line('M205 151Q230 165 260 150');
    pupil = [175, 122, 15, 18, '#e19b51'];
    wide = 1.1;
  }

  // Taffy • reef dragon with a swimming ribbon tail and six fan gills.
  if (k === 10) {
    ramp('#fff18e', '#ff99b1', '#ed4c98');
    const gill = path('M0 0Q-91 11 -76 -23Q-60 -42 0 0Z', plane, 4) + line('M-58 -16L-17 -4', '#ffefde', 4);
    sides = both(
      run('ear', move(77, 110, gill, 1, 39) + move(80, 120, gill, 0.97, -3) + move(82, 122, gill, 0.92, -42)),
    );
    crown = both(path('M106 81Q64 60 85 29Q89 52 112 50Z', vanilla, 4));
    skull = head('M55 118C57 21 241 19 245 118Q277 193 150 195Q22 191 55 118Z', 'M75 100Q84 73 120 65');
    forelock =
      path('M118 74Q96 45 135 25L132 11Q167 11 164 45Q174 35 197 41Q185 50 179 68Q156 81 118 74Z', skin) +
      glint('M129 53L146 31') +
      both(E(93, 93, 7, 4, white) + E(110, 87, 4, 3, white) + E(79, 98, 3, 3, white));
    face =
      both(eye(98, 125, 19, 23, '#4dfaf7') + spot(86, 153)) +
      nostrils(143, 139) +
      path('M117 152Q150 166 183 149Q174 185 146 179Q121 177 117 152Z', '#6c1639', 3) +
      path('M131 164Q147 155 159 161Q160 184 144 184Q129 183 131 164Z', '#ff7286', 3);
    wing =
      path('M95 223Q34 214 15 173Q40 173 51 160Q91 160 95 223Z', plane) +
      line('M78 199L41 183M67 174L77 191', '#fff7ce');
    tail =
      path('M147 243Q256 283 231 191Q236 175 248 181Q307 238 232 279Q184 304 147 270Z', skin) +
      path('M247 206Q200 197 221 164Q245 168 247 188Q256 163 290 161Q287 209 247 206Z', plane) +
      glint('M238 264Q264 246 256 219');
    body =
      path('M106 166Q54 231 99 259Q139 288 214 268Q181 257 195 174Z', skin) +
      P('M129 192Q102 245 179 264Q142 268 117 251Q90 230 129 192Z', milk);
    hands = both(
      run('hand', path('M97 190Q54 211 67 236L77 231L82 243L93 235L103 241Q115 214 97 190Z', skin)),
    );
    feet = run('foot', paw(100, 263, skin, 0.8, 54)) + run('foot', paw(163, 272, skin, 0.77, -54));
    air = run(
      'foamDrift',
      dot(243, 38, 12, 12, '#abfcff88', 2) + E(240, 34, 4, 4, white) + dot(267, 21, 6, 6, '#a6e9ff99', 2),
    );
    jaw =
      path('M200 123Q281 116 269 149Q258 182 193 167', skin) + laugh(241, 147, 0.87) + E(251, 135, 4, 2, ink);
    pupil = [174, 121, 20, 24, '#42efde'];
  }
  // Bolt • sprinter with forked ears, lightning mask and a live tail.
  if (k === 11) {
    ramp('#7254e3', '#453290', '#281e55');
    crown = both(
      path('M105 86L64 69L70 55L36 12L93 35L89 49L127 63Z', plane) +
        P('M58 30L90 59L82 62L100 75L73 65L81 56Z', lemon),
    );
    sides = both(
      run(
        'ear',
        path('M95 118L23 54L35 97L15 94L62 143L85 144Z', skin) + path('M41 82L71 108L67 128Z', plane, 2),
      ),
    );
    skull = head(
      'M150 47Q222 50 228 114L254 110L235 142L251 146L196 185L150 198L103 185L48 146L66 142L48 110L72 114Q78 52 150 47Z',
      'M87 97Q102 74 120 69',
    );
    forelock =
      path('M127 64L147 14L191 12L161 46L183 48L135 103L147 66Z', skin) +
      P('M150 28L171 23L150 52L162 54L145 79L155 53L139 53Z', white);
    face =
      both(
        path('M151 129L72 94L81 124L59 121L88 153L80 155L119 168L151 143Z', plane, 2) +
          eye(109, 130, 17, 21, aqua) +
          line('M89 111L126 120', ink, 5) +
          P('M73 135L91 146L85 136Z', lemon),
      ) +
      nostrils(143, 151) +
      line('M128 163Q157 180 174 156', ink, 4) +
      path('M161 167L171 163L168 175Z', white, 2);
    wing =
      path('M105 224L33 213L48 197L7 150L60 168L54 149L112 187Z', plane) +
      P('M29 170L77 189L64 191L94 217L53 193L64 191Z', lemon);
    tail =
      path('M190 237L236 220L229 187L286 152L268 211L256 206L271 238L200 259Z', skin) +
      path('M256 193L285 154L269 210Z', plane, 3);
    body =
      path('M112 164L147 190L190 163Q236 248 158 269Q78 254 112 164Z', plane) +
      path('M145 177L128 219H150L142 248L178 201H155L165 181Z', gold, 3);
    hands = run('hand', paw(93, 219, skin, 0.99, 29)) + run('hand', paw(203, 212, skin, 0.85, -65));
    feet = run('foot', paw(126, 267, skin, 1.12, 80)) + run('foot', paw(210, 250, skin, 1, -36));
    air = run(
      'arcFlash',
      line('M19 129L9 113L21 118L9 95M238 67L257 47L253 63L279 42', '#6a42e6', 9) +
        line('M19 129L9 113L21 118L9 95M238 67L257 47L253 63L279 42', lemon, 4),
    );
    jaw =
      path('M139 88L240 112L232 142L150 154L121 124L146 126Z', plane, 3) +
      path('M210 129L269 131L254 158L208 175', skin) +
      line('M215 149Q230 159 245 145');
    pupil = [181, 116, 19, 23, aqua];
  }
  // Orchid • moon orchid moth with twin antennae, long wing tails and a fur collar.
  if (k === 12) {
    ramp('#ffbed9', '#ff7fd0', '#a358e3', '#402479');
    wing =
      path(
        'M136 187C115 103 66 79 17 60Q-3 80 18 140L9 143Q11 194 54 208Q11 239 42 287Q79 277 83 250L104 268L135 223Z',
        '#432273',
        5,
      ) +
      path('M116 185Q96 121 26 77Q9 144 52 164L26 161Q34 201 112 196Z', plane, 2) +
      P('M66 208Q30 232 48 274Q78 258 76 226L94 245L118 205Z', plane) +
      E(51, 141, 21, 25, '#602787') +
      E(51, 139, 15, 18, '#ffdd93') +
      E(53, 137, 11, 14, '#ab54d8') +
      star(52, 137, 12, white) +
      gem(61, 229, 0.7, lemon) +
      line('M38 106L30 94M48 112L53 111M45 178L67 184', white, 4);
    wingGain = 0.05;
    crown = both(
      run(
        'ear',
        line('M126 85C122 29 87 12 64 28', ink, 7) +
          path('M54 18Q89 9 75 45Q53 52 54 18Z', gold, 4) +
          star(65, 29, 9, white),
      ),
    );
    sides = both(path('M117 100Q69 44 46 57Q47 113 102 136Z', plane));
    skull = head('M150 57C61 35 35 173 149 191C258 174 248 42 150 57Z', 'M89 110Q93 85 114 78');
    forelock =
      path('M150 101Q107 85 111 50L134 62Q118 33 149 16Q179 36 166 62L189 50Q194 82 150 101Z', plane, 3) +
      gem(150, 72, 0.9, gold);
    face =
      both(
        P('M150 184Q82 165 86 117Q117 97 151 138Z', '#ffe6f9') +
          eye(117, 131, 17, 23, '#e78bf2', 'lash') +
          spot(104, 156),
      ) + smile(156, 0.61);
    ruff =
      path(
        'M104 168Q65 182 108 198L101 213L126 208L150 229L173 208L199 213L192 198Q235 182 196 168Q154 193 104 168Z',
        milk,
        4,
      ) + gem(150, 202, 0.83, plane);
    body =
      path('M121 174Q98 227 150 281Q202 227 179 174Z', plane) +
      line('M132 230Q150 246 168 230M138 247L150 257L162 247', lemon, 4);
    hands = both(run('hand', paw(111, 208, milk, 0.7, -18)));
    feet = both(run('foot', paw(124, 254, skin, 0.58, -12)));
    air = twinkle(30, 45, 13, lemon) + twinkle(267, 82, 16) + twinkle(260, 257, 11, white);
    jaw = path('M205 117Q254 109 240 148Q228 173 193 166', '#ffe6f9') + line('M211 149Q219 157 229 147');
    pupil = [171, 125, 20, 26, '#f689fa', 'lash'];
    wide = 0.65;
  }
  // Onyx • black glass, a split gold visor and narrow, ember-lit eyes.
  if (k === 13) {
    ramp('#fff27e', '#ffa72c', '#ef552a');
    wing =
      path('M92 223L30 258L37 211L6 215L19 123L57 77L78 167Z', skin) +
      path('M74 204L45 231L48 191L20 202L26 140L50 108Z', plane, 3) +
      line('M45 193L33 131M25 146L53 98', ink, 4) +
      path('M18 134L23 88L39 104Z', gold, 3);
    crown = both(
      path('M113 83L57 63L50 8L87 41L89 20L120 50Z', plane) +
        P('M60 25L65 53L106 66L84 48Z', lemon) +
        line('M72 63L80 42M95 72L101 48', '#b34b2a', 3),
    );
    sides = both(
      run(
        'ear',
        path('M86 105L24 54L36 103L20 101L69 146L102 144Z', skin) + P('M40 77L82 107L64 119Z', '#ff952a'),
      ),
    );
    skull = head('M73 84L150 37L224 84L235 121L218 175L150 200L81 175L65 120Z', 'M78 99L86 85L120 66');
    forelock =
      path('M149 13L182 66L210 60L166 103L150 124L132 101L90 59L118 65Z', dark) +
      gem(150, 72, 1.13, plane) +
      both(P('M74 115L132 133L113 162L88 161Z', '#211737'));
    face =
      both(
        eye(105, 129, 22, 19, lemon, 'cat') +
          path('M68 96L123 108L145 131L95 115Z', skin, 3) +
          P('M87 155L103 159L88 167Z', accent),
      ) +
      path('M112 146L150 138L189 146L181 178L150 191L114 178Z', '#797c9e', 3) +
      nostrils(140, 151) +
      line('M126 170L150 166L178 170') +
      both(path('M124 170L136 168L130 181Z', white, 2));
    body =
      path('M88 174L150 188L212 174L236 250L151 284L64 250Z', dark) +
      path('M99 187L150 212L201 187L180 256L150 274L120 256Z', plane) +
      line('M110 213L150 236L191 212M117 235L150 255L182 235', ink, 4);
    hands = both(
      run(
        'hand',
        path('M104 197L82 183L48 207L67 244L101 250L114 236Z', skin) +
          path('M52 205L73 201L101 213L92 221L62 218Z', plane, 3) +
          line('M73 235L96 240', light, 4),
      ),
    );
    feet = boot(94, 267, dark);
    tail = path('M184 246L251 230L268 209L281 239L237 269L179 274Z', skin);
    air = run('arcFlash', star(50, 20, 14, lemon) + star(248, 18, 17, white));
    pupil = [172, 125, 23, 21, lemon, 'cat'];
    jaw =
      path('M212 124L276 136L253 166L198 175', skin) +
      line('M213 151L267 146', ink, 5) +
      path('M228 150L242 148L235 164Z', white, 3);
  }
  const style = dragons[k].name.toLowerCase();
  // Age-dependent anatomy and markings. No stat or serial is inferred here.
  if (s) {
    // First moult. Fins and horns grow outward even before the final crest.
    const grow = (parts, amount) =>
      g(`translate(150 81) scale(${1 + amount * s} 1) translate(-150 -81)`, parts);
    crown = grow(crown, k === 4 ? 0.026 : 0.046);
    sides = grow(sides, 0.025);
    back = both(path('M117 170L92 163L101 183L82 183L110 211Z', accent, 3));
    if (s === 2) {
      const plume = (d, col, inner = '') => {
        forelock += both(path(d, col, 3.6) + (inner ? line(inner, white, 3) : ''));
      };
      const fleck = (x, y, color, r = 8) => {
        forelock += both(twinkle(x, y, r, color));
      };
      switch (k) {
        case 3: // Ice crown
          crown += both(
            path('M129 68L98 44L92 5L125 27L138 61Z', plane, 4) + P('M99 17L119 30L123 56Z', white),
          );
          fleck(61, 100, white, 11);
          break;
        case 4: // Horns crack open to reveal molten lines
          forelock += both(
            path(
              'M95 79L59 60L61 74L33 64L49 90L45 84L18 76L38 113L29 87L62 100L49 76L73 90L69 74Z',
              '#fa471e',
              2.6,
            ) + line('M31 85L54 94L45 71L68 82', lemon, 3),
          );
          air += run('emberLift', both(star(75, 33, 11, '#ffc936') + star(55, 51, 6, lemon)));
          break;
        case 5: {
          // A small blossom opens beside each horn
          const bloom =
            [0, 72, 144, 216, 288].map((a) => move(0, 0, dot(0, -10, 9, 11, '#fff4ef', 2.4), 1, a)).join('') +
            dot(0, 0, 7, 7, gold, 2);
          forelock += both(move(74, 68, bloom, 0.96) + move(49, 85, bloom, 0.57));
          break;
        }
        case 6: // Extended cloud whiskers
          crown += both(path('M82 82Q36 71 30 21Q43 42 70 36Q47 25 57 6Q67 33 94 36L104 60Z', gold, 4));
          forelock += both(line('M73 82C97 88 93 57 82 67Q77 72 84 74', white, 4));
          break;
        case 7: // One little satellite on each side of the north star
          forelock += both(gem(103, 67, 0.91, gold) + gem(78, 79, 0.5, aqua));
          air += both(twinkle(49, 164, 11, lemon));
          break;
        case 8:
          plume('M117 90Q67 98 27 44Q50 51 55 48Q28 32 26 11Q79 38 89 55L83 37Z', '#ff6b2e', 'M46 54L90 78');
          break;
        case 9: // New leaves and fruit in the antlers
          forelock += both(
            path('M71 43Q10 50 12 8Q52 5 71 43Z', '#88d947', 4) +
              line('M31 20L74 46', '#357535', 3) +
              dot(49, 51, 11, 12, '#ff4953', 3) +
              E(46, 47, 4, 3, white),
          );
          break;
        case 10:
          plume('M87 88C69 79 30 60 37 23Q57 55 65 49L62 19Q93 39 87 88Z', plane, 'M49 49L78 77');
          forelock += both(dot(77, 81, 11, 11, milk, 3) + dot(62, 92, 6, 6, milk, 2));
          break;
        case 11:
          forelock += both(
            path('M97 82L56 46L85 54L56 8L104 40L95 45L119 62L95 61Z', aqua, 4) +
              P('M74 28L97 42L87 44L101 54Z', white),
          );
          break;
        case 12:
          wing +=
            path('M95 143Q24 119 29 83Q77 96 95 143Z', '#9bf5ff', 3) +
            gem(51, 104, 0.53, white) +
            gem(53, 246, 0.88, lemon);
          forelock += both(gem(84, 62, 0.64, lemon) + gem(70, 80, 0.42, white));
          break;
        case 13:
          crown += both(
            path('M79 83L29 61L3 11L57 49L69 32L90 77Z', gold, 4) + P('M17 28L49 59L62 62Z', white),
          );
          forelock += both(gem(112, 82, 0.65, gold) + gem(94, 73, 0.42, coral));
          break;
      }
    }
  }
  return {
    defs: art.defs,
    style,
    crown,
    sides,
    skull,
    forelock,
    face,
    wing,
    tail,
    body,
    hands,
    feet,
    ruff,
    air,
    over,
    back,
    jaw,
    pupil,
    wide,
    wingGain,
    eye,
  };
}

export function releasePortrait(k, s, uid, hat, shell, art) {
  const m = dragonModel(k, s, uid),
    { suit, wear, shellfront, shellback } = art;
  if (s === 2 && !shell) return maturePortrait(k, uid, m, hat, art);
  const headScale = 1 - s * 0.084;
  const head = g(
    `translate(150 ${s * 2}) scale(${headScale}) translate(-150 0)`,
    run('head', m.crown + m.sides + m.skull + m.forelock + m.face + (hat > 2 ? wear : '')),
  );
  const z = 1 + s * m.wingGain;
  const wings = both(
    g(
      `translate(101 201) scale(${1 + s * m.wingGain * 0.28} ${z + s * 0.055}) translate(-101 -201)`,
      run('wing', m.wing),
    ),
  );
  const arms = g(
    'translate(0 ' + -s * 7 + ')',
    m.hands + (k === 6 || ((!hat || (hat > 2 && hat < 9)) && !shell) ? m.over : ''),
  );
  const upper = g('translate(0 ' + -s * 10 + ')', m.ruff);
  const clothing = g(`translate(150 0) scale(${m.wide} 1) translate(-150 0)`, suit);
  const form =
    (shell ? shellback : run('tail', m.tail)) +
    (k === 7 ? g('translate(0 ' + -s * 10 + ')', m.air) : m.air) +
    wings +
    m.back +
    m.body +
    (shell ? shellfront : m.feet) +
    upper +
    (shell ? '' : clothing) +
    head +
    arms +
    (hat <= 2 ? g('translate(0 ' + -s * 12 + ')', wear) : '');
  return { defs: m.defs, form: run('breathe', run('packMotion', form)), style: m.style };
}
