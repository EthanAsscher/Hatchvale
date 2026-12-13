import { dragons } from './catalog.js';
import { P, E, g, both, star } from './vector.js';
import { move, run, twinkle } from './petInk.js';
// The same silhouette layers sit behind the adult in the gallery and in travel poses.
// All heads retain their juvenile facial rig, so hats, blinks and smiles keep working.
export function evolution(k, uid) {
  const [light, , d, a] = dragons[k].pal,
    ink = '#30203f',
    gold = 'url(#' + uid + 'b)',
    skin = 'url(#' + uid + 'a)',
    ivory = '#fff2ca',
    white = '#fffff8',
    aqua = '#66f5ec';
  const path = (p, color = skin, w = 4.4) => P(p, color, ink, w);
  const dot = (x, y, r, h, color, sw = 4) => E(x, y, r, h, color, ink, sw);
  const line = (p, f, w = 3) => P(p, 'none', f, w);
  const eye = (x, y, r, f) =>
    dot(x, y, r, r, f, 3) + E(x - r * 0.28, y - r * 0.38, r * 0.35, r * 0.35, 'white');
  const gem = (x, y, r, color) =>
    move(
      x,
      y,
      path('M0 -18L14 0L0 18L-14 0Z', color, 3) +
        P('M0 -14L-10 0H0Z', white) +
        P('M0 1L10 0L1 13Z', '#6722594a'),
      r,
    );
  const flower = (x, y, r, color) =>
    move(
      x,
      y,
      Array.from({ length: 5 }, (_, i) => g('rotate(' + i * 72 + ')', dot(0, -12, 10, 12, color, 2))).join(
        '',
      ) + dot(0, 0, 7, 7, gold, 2),
      r,
    );
  const plume = (x, y, rot, s, color) =>
    move(x, y, path('M0 0Q-39 -33 0 -97Q39 -41 0 0Z', color, 3.5) + line('M0 -7V-70', ivory, 3), s, rot);
  const claw = (x, y, size, f) =>
    move(
      x,
      y,
      path('M-31 13Q-35 -17 -11 -24Q22 -37 32 5Q36 24 -22 21Q-32 20 -31 13Z', f) +
        [-20, -2, 16].map((x) => path(`M${x - 6} 20q5 -21 12 -1l-4 6Z`, ivory, 2)).join(''),
      size,
    );
  const blade = (x, y, rot, s, f) =>
    move(
      x,
      y,
      path('M0 0L-22 -53L-2 -112L20 -65L16 -19Z', f) +
        P('M0 -4L-2 -102L-19 -53Z', light) +
        P('M0 -42L14 -62L-1 -96Z', white),
      s,
      rot,
    );
  const silk = (f, b) =>
    both(
      path('M113 144Q40 134 41 206Q35 246 9 265Q38 279 62 265L54 286Q97 283 132 240Z', f) +
        line('M99 157Q64 171 60 220Q54 255 26 263', b, 7),
    );

  const curl = (f, b) =>
    both(
      path('M78 211C5 223 -5 157 33 146C60 139 71 167 52 177Q36 186 33 163Q22 198 73 186', f) +
        line('M59 203Q23 208 18 177', b, 4),
    );
  const scaleChest = (top, base) =>
    path('M88 142Q51 212 89 258Q140 300 211 258Q249 207 212 142Z', base) +
    path('M94 159Q151 188 206 159L189 245Q150 285 111 245Z', top) +
    [192, 214, 236]
      .map((y, j) => line(`M${107 + j * 5} ${y}Q150 ${y + 31} ${193 - j * 5} ${y}`, ink, 3))
      .join('');
  const crest = (x, y, s, f) =>
    move(
      x,
      y,
      path('M0 2Q-32 -37 -8 -56L-11 -31Q14 -38 10 -80Q49 -25 0 2Z', f) +
        P('M0 -4L-7 -19L4 -16L13 -47Q24 -18 0 -4Z', ivory),
      s,
    );
  const capeWing = (f, b) =>
    path('M94 185Q38 184 13 76Q49 83 87 118Q53 76 58 19Q103 40 120 137Z', f) +
    path('M101 171Q18 105 7 153Q34 163 30 216Q64 204 81 233Z', b);
  const fist = (x, y, f, b) =>
    move(
      x,
      y,
      path('M-29 -21L-14 -47L20 -60L37 -26L30 17L2 34L-31 16Z', f) +
        path('M-31 -22L4 -6L34 -22L31 -1L3 11L-31 -2Z', b) +
        gem(2, 1, 0.68, gold),
    );
  const robe = (f, trim) =>
    path('M110 143Q78 202 67 269Q144 304 233 269Q212 190 185 143Z', f) +
    both(path('M150 214L106 156L91 168L139 223L105 278L123 282L150 236Z', trim, 3)) +
    path('M84 215Q150 236 216 215L220 236Q150 255 80 236Z', d) +
    gem(150, 232, 1, trim);
  let mantle = '',
    frame = '',
    plate = '',
    sleeves = '',
    brow = '',
    feet = '',
    feature = '',
    size = 0.76,
    rise = 20,
    over = '',
    winged = false;
  switch (k) {
    case 0: // Ember, furnace wyvern
      winged = true;
      mantle = both(
        path('M112 185Q40 180 17 139L10 39Q42 68 66 68L39 9Q111 32 129 125Z', '#cc3741') +
          path('M91 185Q40 167 8 195Q25 169 11 124L45 149L24 80Q82 98 97 159Z', '#ff791d') +
          path('M85 168L35 165L46 152L34 120L67 137L60 99Z', gold, 3) +
          line('M102 148L55 60L64 78L62 47', gold, 6),
      );
      frame = scaleChest(gold, '#512f44');
      feet = both(claw(86, 265, 1.17, skin));
      sleeves = both(
        path('M92 159L51 171L68 182L43 193L62 204L61 229L99 217L115 173Z', '#602f48') +
          crest(70, 204, 0.56, '#ff4d2d') +
          claw(68, 231, 0.82, skin),
      );
      plate = gem(150, 190, 1.4, '#fd493b');
      brow = both(path('M106 80L75 36L82 70L46 61L87 97Z', gold));
      break;
    case 1: // Ripple, a coiled tide serpent
      mantle =
        both(plume(94, 177, -53, 1.12, '#66fbea') + plume(86, 195, -76, 0.81, skin)) +
        path('M184 242C283 251 217 189 257 135Q260 182 286 197Q306 280 190 276Z') +
        path('M252 156Q206 122 236 79Q273 119 252 156Q263 100 293 96Q302 155 252 156Z', aqua) +
        line('M253 151L239 103M254 149L284 113', d, 3);
      frame =
        path('M83 140C135 188 0 220 70 275C114 310 256 285 245 243C238 216 129 231 189 136Z') +
        path('M114 160Q151 182 188 153Q126 216 177 231Q98 230 94 256Q74 223 114 160Z', ivory) +
        line('M110 188L148 197M100 205L142 215', ink) +
        path('M66 266Q111 210 212 235Q176 249 166 278Q109 296 66 266Z', '#42bffc') +
        line('M87 265Q127 235 183 244', '#c6ffff', 6);
      sleeves = both(plume(112, 174, -126, 0.68, aqua));
      plate = eye(150, 178, 14, '#ffb8d4');
      feature = both(eye(33, 99, 9, aqua) + eye(17, 126, 5, aqua));
      break;
    case 2:
      mantle = both(
        path('M103 101Q12 98 25 14L47 57L54 13L71 58L95 28L85 78Z', '#906033') +
          plume(93, 181, -59, 1, '#b4ee3a') +
          plume(112, 162, -33, 1.37, '#00b875') +
          plume(85, 203, -92, 0.82, '#64d760') +
          flower(39, 134, 0.88, '#ff94ad') +
          flower(21, 180, 0.56, white),
      );
      frame = scaleChest('#cdf45e', '#168762');
      feet = both(claw(87, 264, 1.16, '#83543e'));
      sleeves = both(plume(113, 180, -131, 0.91, '#72d953') + flower(91, 189, 0.8, ivory));
      plate = flower(150, 192, 1.19, '#ff7399');
      brow = both(plume(91, 75, -43, 0.9, '#abfa55'));
      break;
    case 3:
      mantle = both(
        blade(100, 191, -30, 1.45, '#4ecfff') +
          blade(110, 196, -54, 1.14, '#5694f3') +
          blade(96, 215, -82, 0.78, '#4bd8fb'),
      );
      frame = scaleChest(white, '#4582dc');
      feet = both(claw(97, 267, 1.05, skin));
      sleeves = both(fist(67, 224, '#99f4ff', '#4278df'));
      plate = gem(150, 205, 1.43, '#5f95ff');
      brow = both(blade(91, 91, -19, 0.77, '#50cafa'));
      break;
    case 4:
      mantle = both(
        blade(101, 184, -32, 1.24, '#762d44') +
          blade(79, 181, -46, 0.81, '#64253c') +
          crest(40, 169, 1.47, '#ff7332'),
      );
      frame = scaleChest('#e34225', '#40273f');
      plate = path('M96 164L150 196L204 164L182 215L150 239L116 216Z', gold) + gem(150, 206, 1, '#ff4914');
      sleeves = both(fist(52, 216, '#44233d', '#ff6030') + claw(54, 247, 0.88, '#662943'));
      feet = both(claw(108, 269, 0.98, '#452239'));
      break;
    case 5:
      mantle = both(
        [-37, -73, -108, -145]
          .map((v, j) => plume(100, 177, v, j % 2 ? 0.92 : 1.09, j % 2 ? '#f75a88' : '#ffb2cf'))
          .join('') + plume(65, 223, -156, 0.79, '#54c84f'),
      );
      frame =
        path('M125 122L76 209L109 212L75 257Q150 303 225 257L191 212L224 209L175 122Z', '#65bd44') +
        both(path('M146 187Q197 174 181 263Q160 293 125 290Q106 212 146 187Z', '#ff74a0'));
      plate = flower(150, 191, 1.24, ivory);
      sleeves = both(plume(114, 161, -120, 0.65, '#b4ef55'));
      brow = both(flower(73, 68, 1.25, '#ff8db1'));
      break;
    case 6:
    case 21: {
      const sage = k === 21;
      mantle =
        both(
          [0, 1, 2]
            .map((i) => plume(96, 213, -31 - i * 21, 1.52 - i * 0.33, sage ? '#94eacc' : '#ede1ff'))
            .join(''),
        ) + curl(white, aqua);
      frame =
        path('M99 124C135 174 52 208 75 253C97 309 238 295 234 238Q232 211 192 219Q226 180 185 124Z') +
        path('M127 145Q154 172 186 145Q115 204 181 232Q123 263 105 230Q141 173 127 145Z', ivory) +
        line('M89 249Q99 284 163 274Q210 260 193 242Q173 231 163 252', light, 9);
      sleeves = both(plume(121, 165, -132, 0.66, white));
      plate = gem(150, 189, 1, sage ? '#1bc3b3' : gold);
      if (sage) {
        feature =
          path('M79 209Q150 191 221 209V258Q150 244 79 258Z', ivory) +
          both(path('M68 204Q74 198 85 204V263Q74 269 68 263Z', gold)) +
          line('M102 224L123 221M177 221L198 224M102 237L123 234M177 234L198 237', '#ad7045', 4) +
          gem(150, 225, 1, '#26b697');
      } else {
        winged = true;
        feature = both(
          path('M110 162Q39 166 70 204C91 246 6 227 29 283Q17 232 70 228Q117 225 110 162Z', gold, 3),
        );
      }
      break;
    }
    case 7:
    case 26: {
      const night = k === 26;
      winged = true;
      mantle = both(
        capeWing(night ? '#231856' : '#402290', night ? '#684eca' : '#af67fa') +
          path('M96 218Q38 186 11 222Q31 225 23 276L60 247L58 282L117 236Z', night ? '#27ddde' : '#614bd7') +
          P('M22 99L57 129L87 176L51 157Z', night ? aqua : '#ff9bf6') +
          star(45, 143, 11, 'white') +
          twinkle(75, 75, 13, ivory),
      );
      if (night) mantle += path('M199 5A129 129 0 1 0 272 188A114 114 0 1 1 199 5Z', gold, 3);
      frame = robe(night ? '#252157' : '#54379f', night ? aqua : gold);
      feature = night
        ? path('M142 178A28 28 0 1 0 173 214Q135 218 142 178Z', gold, 3) + star(171, 205, 15, aqua)
        : g(
            'rotate(-12 150 222)',
            E(150, 222, 128, 29, 'none', ink, 11) +
              E(150, 222, 128, 29, 'none', gold, 6) +
              eye(242, 243, 14, '#ff8bdc'),
          );
      sleeves = both(dot(87, 199, 18, 22, skin));
      plate = gem(150, 181, 1, gold);
      brow = both(blade(98, 88, -32, 0.72, night ? aqua : gold));
      break;
    }
    case 8:
      winged = true;
      mantle = both(
        [0, 1, 2, 3]
          .map((i) =>
            plume(107 - i * 7, 191 + i * 9, -28 - i * 16, 1.84 - 0.38 * i, i % 2 ? gold : '#f85d3a'),
          )
          .join('') +
          plume(125, 209, -145, 1, '#ff9b2f') +
          plume(109, 210, -126, 1.04, '#ff473c'),
      );
      frame = dot(150, 201, 52, 77, skin) + plume(150, 266, 0, 0.95, ivory);
      feet = both(claw(121, 267, 0.62, gold));
      plate = crest(150, 208, 0.67, '#ff7a29');
      break;
    case 9:
      mantle = both(
        path('M102 169L35 112L13 59L42 82L46 28L75 74L100 55Z', '#714431') +
          dot(48, 118, 37, 39, '#47b43d') +
          dot(31, 148, 22, 20, '#8bdb3e') +
          eye(48, 107, 9, '#ed5638'),
      );
      frame = scaleChest('#f9c57a', '#713943');
      sleeves = both(fist(55, 222, '#975a3d', '#59c646') + plume(53, 190, -24, 0.54, '#79dc35'));
      feet = both(claw(95, 265, 1.1, skin));
      plate = plume(150, 234, 0, 0.61, '#67cf32');
      break;
    case 10:
      mantle = both(
        [0, 1, 2, 3].map((i) => plume(89, 172, -39 - 26 * i, 0.96, i % 2 ? '#ff85ca' : '#51e9d5')).join('') +
          eye(38, 197, 9, '#ff85ca') +
          eye(21, 161, 6, '#fae27f'),
      );
      frame = dot(150, 206, 67, 71, skin) + dot(150, 219, 43, 51, ivory);
      feet = both(dot(99, 265, 29, 19, aqua));
      sleeves = both(curlArm());
      function curlArm() {
        return (
          path('M106 177Q73 158 66 205C62 243 3 224 22 253C67 283 123 238 106 177Z', '#3bd5bd') +
          eye(42, 250, 8, '#ff87af') +
          eye(66, 242, 6, '#ffedab')
        );
      }
      plate = flower(150, 193, 1, '#ff8abd');
      break;
    case 11:
      mantle = both(
        path('M98 112L13 33L31 102L8 95L83 215L56 137L92 155Z', gold) +
          path('M55 173L13 152L40 225L13 212L75 279L57 236L95 246Z', '#7c58ed') +
          P('M27 117L80 179L52 131L66 138Z', white),
      );
      frame = scaleChest('#7446c8', '#252055');
      plate = path('M156 156L111 221H143L134 263L191 193H159L181 156Z', gold);
      feet = both(claw(101, 267, 0.93, '#342569'));
      sleeves = both(fist(68, 206, '#492685', gold));
      break;
    case 12:
    case 22: {
      const pip = k === 22;
      winged = true;
      size = pip ? 0.65 : 0.7;
      rise = pip ? 46 : 36;
      mantle = both(
        path('M134 173C17 202 8 65 12 22Q108 12 134 173Z', pip ? '#164f61' : '#502060') +
          path('M119 164Q30 169 25 41Q94 48 119 164Z', pip ? '#ffba1d' : '#e663ea') +
          path('M118 170C-30 147 18 271 58 286Q104 271 118 170Z', pip ? '#1d716d' : '#642683') +
          path('M102 183Q41 176 58 266Q89 254 102 183Z', pip ? '#46e8bd' : '#cf69f7') +
          dot(52, 95, 17, 26, pip ? '#ff702d' : '#8f41dc', 3) +
          eye(48, 89, 9, ivory) +
          gem(54, 207, 1.04, pip ? gold : '#9fefff') +
          star(48, 54, 9, white),
      );
      frame = pip
        ? [0, 1, 2, 3]
            .map((i) => dot(150, 258 - i * 24, 25 + i * 5, 25, i % 2 ? '#c6ef36' : '#62db7b'))
            .join('')
        : robe('#6032b1', '#ff92e9');
      plate = pip ? flower(150, 199, 0.85, white) : gem(150, 200, 1.58, aqua);
      sleeves = both(dot(110, 213, 14, 17, skin));
      brow = pip ? '' : both(plume(110, 81, -37, 1, '#fc98e0'));
      break;
    }
    case 13:
      mantle = both(
        blade(109, 164, -26, 1.5, '#292440') +
          blade(106, 180, -47, 1.05, '#342755') +
          blade(86, 186, -67, 0.74, '#282241') +
          path('M91 157L40 168L10 275L94 227Z', '#281d3e') +
          P('M53 185L25 247L50 224Z', a),
      );
      frame = scaleChest('#b3462a', '#24203b');
      sleeves = both(fist(65, 224, '#312947', '#ce6229'));
      feet = both(claw(101, 264, 1, '#282441'));
      plate = gem(150, 195, 1.45, gold);
      break;

    case 14: {
      rise = 4;
      size = 0.73;
      const side =
        path('M101 236C32 219 78 163 32 155C63 139 35 233 63 255Z') +
        dot(50, 150, 39, 38, skin) +
        eye(39, 142, 12, '#b76afa') +
        E(38, 142, 4, 7, ink) +
        path('M49 156Q-1 148 4 167Q7 181 52 171Z', '#ff872f') +
        path('M33 115L19 82L54 108L64 89L67 128Z', d) +
        E(66, 156, 7, 6, '#bd65ef');
      mantle = both(side + eye(20, 214, 9, '#dbff40') + eye(33, 233, 6, '#b85ffe'));
      frame = dot(150, 209, 77, 68, skin) + dot(150, 211, 57, 53, '#fff892');
      plate = mSign();
      function mSign() {
        return (
          [0, 120, 240]
            .map((i) => g(`rotate(${i} 150 212)`, P('M142 199L127 187Q150 166 173 187L158 199Z', '#66267a')))
            .join('') + dot(150, 212, 10, 10, '#a560e9')
        );
      }
      feet = both(path('M73 249L31 285L83 278L132 288L114 250Z', '#ff9338'));
      break;
    }
    case 15:
      mantle = both(
        path('M143 197Q25 196 15 65L52 97Q22 39 90 15Q70 37 132 94Z', '#453765') +
          path('M75 132Q26 88 40 51Q-5 94 18 150L10 180L81 208Z', '#6652ab') +
          star(36, 144, 14, '#ffcd51') +
          twinkle(21, 68, 16, '#ffeb78'),
      );
      frame = path(
        'M91 142C5 276 209 235 97 288Q238 302 196 215C221 259 234 248 249 242L229 200Q267 207 202 132Z',
        '#30223f',
      );
      plate = star(150, 210, 44, gold) + star(150, 210, 21, ivory);
      sleeves = both(dot(104, 204, 20, 22, skin));
      feature = both(eye(41, 234, 13, '#493069') + twinkle(66, 262, 11, gold));
      break;
    case 16:
      mantle = both(
        dot(80, 202, 62, 62, '#984731') +
          path('M41 160L27 95L56 106L72 83L91 165Z', '#ae6641') +
          line('M26 150L83 135', gold, 11) +
          dot(41, 178, 15, 16, gold),
      );
      frame = robe('#934439', '#ffb031');
      feet = both(dot(95, 274, 36, 17, '#4d2938'));
      sleeves = both(dot(83, 209, 22, 25, skin) + eye(75, 217, 17, gold));
      brow = both(plume(89, 87, -38, 1.02, '#ffb843'));
      plate = eye(150, 194, 16, '#6feabe');
      break;
    case 17:
      mantle =
        silk('#42235e', '#24d0c6') +
        both(blade(96, 151, -28, 1.3, '#513994') + plume(109, 174, -52, 1.2, '#7144ab'));
      frame = robe('#442473', '#68e5e4');
      plate = gem(150, 187, 1.31, '#d687ff');
      sleeves = both(
        path('M100 164Q68 171 46 241L102 222L114 168Z', '#6646ac') + gem(76, 218, 0.76, '#73f3ea'),
      );
      feature =
        line('M232 89L253 270', ink, 13) +
        line('M232 89L253 270', gold, 7) +
        path('M239 53A35 35 0 1 0 265 107Q226 104 239 53Z', gold) +
        star(252, 80, 19, aqua);
      break;
    case 18:
      mantle = silk('#56308a', gold) + both(plume(104, 196, -45, 1.23, '#ad7de3'));
      frame =
        path(
          'M116 129Q79 207 28 259L71 256L63 282L116 272L150 293L194 267L234 280L225 258L274 265Q213 217 180 129Z',
        ) + both(line('M122 183L81 241M138 187L118 259', '#89482b', 6));
      plate = path('M82 165Q150 206 218 165L226 201Q150 247 74 201Z', '#57347c') + gem(150, 201, 1.26, gold);
      over =
        path('M59 102Q105 6 137 13L235 42L175 52L205 91Q264 119 145 118Q45 127 59 102Z', '#5940a9') +
        path('M81 66Q143 95 191 69L203 88Q126 108 70 88Z', '#39cbdf') +
        star(149, 77, 23, gold);
      break;
    case 19:
      mantle =
        silk('#20518a', gold) + both(plume(82, 199, -50, 0.86, white) + plume(73, 199, -85, 0.69, gold));
      frame = robe('#174884', white);
      feet = both(path('M86 252L49 283L108 277L133 286L117 253Z', '#ff9622'));
      plate =
        both(dot(119, 223, 5, 5, gold, 2) + dot(119, 244, 5, 5, gold, 2)) +
        path('M137 177H163L175 210L150 201L125 210Z', '#e94339');
      sleeves = both(path('M98 168Q46 153 41 218L54 211L73 227L95 202Z') + line('M56 180L82 199', gold, 7));
      over =
        path('M85 81Q53 73 60 49Q125 -2 213 37Q242 64 209 76L172 97Z', white) +
        path('M83 66Q144 42 217 62Q225 89 170 92L93 87Z', '#204073') +
        eye(150, 62, 16, gold);
      break;
    case 20:
      mantle =
        Array.from({ length: 12 }, (_, i) =>
          g(
            'rotate(' + i * 30 + ' 150 150)',
            path('M112 101L121 48L150 5L179 48L188 101Z', '#c02e38', 4) +
              path('M130 75L150 12L173 72Z', gold, 3),
          ),
        ).join('') + dot(150, 150, 104, 104, '#eb602c');
      frame = scaleChest('#ca3638', gold);
      plate = gem(150, 207, 1.55, gold);
      sleeves = both(fist(65, 211, '#fa8131', gold));
      feet = both(claw(90, 262, 1.28, skin));
      break;
    case 23:
      rise = 74;
      size = 0.69;
      mantle =
        dot(150, 178, 129, 102, '#176557') +
        dot(150, 172, 116, 93, '#49af75') +
        both(
          path('M15 188L56 140L71 74L121 32L154 145L129 187Z', '#658396') +
            P('M43 169L82 74L105 86L90 130Z', '#abd9de') +
            path('M57 112L73 67L121 32L123 70L107 64L87 86L81 81Z', white) +
            dot(53, 126, 28, 24, '#8aca42') +
            dot(86, 94, 20, 18, '#4fb350'),
        ) +
        path('M119 78L151 7L192 78Z', '#4c77a1') +
        path('M127 57L151 7L178 55L151 44L137 59Z', white);
      frame =
        dot(150, 228, 102, 59, ivory) + line('M57 240Q150 272 243 240M86 267Q149 285 214 267', '#aa763d', 4);
      sleeves = both(path('M91 200Q24 189 13 263L53 249L42 268Q105 265 106 217Z') + gem(60, 230, 1, gold));
      feet = both(claw(105, 278, 0.71, skin));
      break;
    case 24:
      rise = 11;
      size = 0.71;
      mantle =
        both(
          line('M62 280L41 54', ink, 16) +
            line('M62 280L41 54', '#75c92e', 10) +
            plume(48, 121, -24, 0.93, '#63c047') +
            plume(48, 115, 22, 1, '#a1da35'),
        ) + silk('#ac2836', gold);
      frame = robe(white, '#d73d30') + path('M69 202Q150 214 231 202L233 224Q150 244 67 224Z', ink);
      feet = both(dot(91, 271, 38, 20, ink));
      sleeves = both(dot(78, 189, 33, 43, ink) + path('M44 194L105 208L99 222L41 210Z', gold));
      feature = eye(150, 219, 17, gold) + P('M148 229L139 214L148 216L158 206L157 219Z', '#43884e');
      break;
    case 25:
      mantle =
        both(blade(95, 207, -27, 1.37, '#4edcf2') + blade(99, 197, -64, 0.83, '#0086c9')) +
        path('M107 168Q18 157 11 17L41 59L53 33Q47 101 138 122Z', '#f3384c');
      frame = robe('#212948', '#dffaff');
      sleeves = both(
        path('M103 158Q83 139 8 181Q29 186 60 214Q85 218 104 183Z', '#273552') + gem(70, 183, 0.79, aqua),
      );
      feet = both(
        path('M112 249Q22 271 28 286L131 277Z', '#ffd644') +
          line('M38 294L129 284', ink, 8) +
          line('M38 294L129 284', white, 4),
      );
      plate = path('M77 151Q153 191 223 151L204 188L150 207L96 187Z', '#ec384e') + gem(150, 186, 1, aqua);
      break;
  }
  return { mantle, frame, plate, sleeves, feet, brow, feature, over, size, rise, winged };
}
export function maturePortrait(k, uid, m, hat, { suit, wear }) {
  const { mantle, frame, plate, sleeves, feet, brow, feature, over, size, rise, winged } = evolution(k, uid);
  const head =
    (m.crown || m.crest || '') +
    (m.sides || '') +
    brow +
    m.skull +
    (m.forelock || m.trim || '') +
    m.face +
    (!hat ? over : '') +
    (hat > 2 ? wear : '');
  const body =
    run(winged ? 'wing adultFan' : 'adultFan', mantle) +
    feet +
    frame +
    plate +
    suit +
    g(`translate(150 ${rise}) scale(${size}) translate(-150 0)`, run('head', head)) +
    sleeves +
    (!hat || hat < 9 ? feature : '') +
    (hat < 3 ? g('translate(0 -12)', wear) : '');
  return { defs: m.defs, form: run('breathe', run('packMotion', body)), style: m.style + ' evolved' };
}
