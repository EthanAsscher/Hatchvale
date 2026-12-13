import { islandPortrait } from './islandPets.js';
import { dragons, stage } from './catalog.js';
import { isReleaseDragon, releasePortrait } from './dragonPack.js';
import { svg, P, E, g, both, star, gradient } from './vector.js';
let seq = 0;
export function icon(k, n = 26) {
  const set = {
    Fire: 'M16 2C19 10 9 9 10 17Q7 15 7 11C-3 31 22 36 27 23Q30 15 23 9Q22 13 20 13Q23 5 16 2Z',
    Water: 'M16 2C13 8 5 14 5 20A11 10 0 1 0 27 20C27 14 19 8 16 2Z',
    Nature: 'M28 3C17 9 2 4 5 22Q6 26 11 27C27 30 28 13 28 3Z',
    Air: 'M8 25C-1 25 0 13 7 14C6 2 23 3 23 12C32 10 34 25 24 25Z',
    Ice: 'M16 2L27 13L23 24L16 30L5 17L8 7Z',
    Earth: 'M2 24L11 6L16 14L21 9L30 24Z',
    Cosmic: 'M16 2L20 11L30 12L23 20L25 30L16 25L7 30L9 20L2 12L12 11Z',
    Storm: 'M14 2H26L19 13H26L8 30L13 18H6Z',
    Trophy: 'M8 5H24V12Q24 19 18 20V24H22L24 28H8L10 24H14V20Q8 19 8 12Z',
    Egg: 'M16 2C7 2 -4 30 16 30S25 2 16 2Z',
    Book: 'M3 6Q9 3 16 8Q23 3 29 6V27Q23 24 16 28Q9 24 3 27Z',
    Bag: 'M5 10H27L29 28H3Z',
    Arrow: 'M10 5L21 16L10 27',
    Coin: 'M16 2A14 14 0 1 0 16.01 2Z',
    Map: 'M2 7L11 4L21 7L30 4V25L21 28L11 25L2 28Z',
    Sound: 'M4 12H9L16 6V26L9 20H4Z',
    Mute: 'M4 12H9L16 6V26L9 20H4Z',
    Shirt: 'M10 4Q16 12 22 4L30 10L25 17L22 15V28H10V15L7 17L2 10Z',
    Heart: 'M16 28C12 24 1 18 2 11A7 7 0 0 1 16 9A7 7 0 0 1 30 11C31 18 20 24 16 28Z',
    Shop: 'M3 14H29V28H3Z',
    Paw: 'M16 14C10 14 4 22 6 26Q8 30 16 28Q24 30 26 26C28 22 22 14 16 14Z',
    Friends: 'M2 26Q2 15 12 15Q21 15 21 26Z',
    Gem: 'M2 12L8 4H24L30 12L16 29Z',
    Chat: 'M3 6Q3 3 7 3H25Q29 3 29 7V20Q29 24 25 24H15L7 30V24Q3 24 3 20Z',
  };
  const X = '#392644',
    W = '#fffdf1',
    Y = '#ffce38',
    F = {
      Fire: '#ff672a',
      Water: '#2fcafa',
      Nature: '#78da37',
      Air: W,
      Ice: '#6be2ff',
      Earth: '#c68548',
      Cosmic: Y,
      Storm: Y,
      Egg: W,
      Map: '#ffecac',
      Trophy: Y,
      Bag: '#f29a42',
      Book: '#6adaef',
      Coin: Y,
      Heart: '#ff6385',
      Paw: '#ffb860',
      Shop: '#fff0b0',
      Shirt: '#f781aa',
      Chat: W,
      Friends: '#5ad8eb',
      Gem: '#bc59ff',
    };
  const decor = {
    Fire: P('M16 27Q10 25 16 16Q18 20 20 22Q21 26 16 27', '#ffec62'),
    Water: P('M10 19Q9 23 14 25', 'none', W, 3),
    Nature: P('M3 29L19 14', 'none', '#246330', 2.4),
    Egg: E(12, 13, 3, 4, '#f59038') + E(20, 22, 4, 4, '#f59038'),
    Book: P('M16 8V28M7 11L12 12M24 11L20 12', 'none', X, 2),
    Shop:
      P('M5 4H27L31 14Q28 20 24 15Q20 20 16 15Q12 20 8 15Q4 20 1 14Z', '#ff7663', X, 2) +
      P('M13 28V20H19V28', '#b2775b', X, 2) +
      P('M10 6L8 13M22 6L24 13', 'none', W, 3),
    Map: P('M11 4V25M21 7V28', 'none', '#ca9060', 1.8) + P('M14 13L21 20M14 20L21 13', 'none', '#ef5151', 3),
    Coin:
      E(16, 16, 10.5, 10.5, '#ed9922', '#fffa85', 1.5) +
      P('M16 7L19 13L25 16L19 19L16 25L13 19L7 16L13 13Z', '#fff07a'),
    Trophy: P('M8 8H2Q2 18 10 16M24 8H30Q30 18 22 16', 'none', X, 2.5) + star(16, 12, 5, W),
    Paw: [
      [5, 13],
      [12, 7],
      [21, 7],
      [28, 13],
    ]
      .map(([x, y]) => E(x, y, 3, 4, '#ffb860', X, 2))
      .join(''),
    Friends:
      E(12, 10, 6, 6, '#5ad8eb', X, 2.2) +
      E(23, 13, 5, 5, '#ffba54', X, 2.2) +
      P('M16 27Q16 18 23 18Q30 18 30 27Z', '#ffba54', X, 2.2),
    Gem:
      P('M3 12L9 5H23L29 12Z', '#f8b1ff') +
      P('M9 12L16 5L23 12L16 28Z', '#ee75ff') +
      P('M9 12L16 5L23 12Z', '#fff2ff') +
      P('M23 12H29L16 27Z', '#7937df') +
      P('M4 12H28', 'none', '#9026bb', 1.2) +
      star(9, 10, 5, W),
    Chat: [10, 16, 22].map((x) => E(x, 14, 1.7, 1.7, X)).join(''),
    Bag: P('M10 13V8A6 6 0 0 1 22 8V13', 'none', X, 2.5),
    Close: P('M8 8L24 24M24 8L8 24', 'none', 'currentColor', 4.5),
    Plus: P('M6 16H26M16 6V26', 'none', 'currentColor', 4),
    Edit: P('M6 19L21 4L28 11L13 26L5 27ZM19 7L26 14M7 18L14 25', 'none', 'currentColor', 3),
    Mute: P('M21 12L29 20M29 12L21 20', 'none', 'currentColor', 3),
    Sound: P('M21 11Q26 16 21 21M26 7Q34 16 26 25', 'none', 'currentColor', 2.7),
    Settings:
      P(
        'M16 3V6M16 26V29M3 16H6M26 16H29M6 6L9 9M23 23L26 26M6 26L9 23M23 9L26 6',
        'none',
        'currentColor',
        5,
      ) + E(16, 16, 9, 9, 'none', 'currentColor', 5),
    Check: P('M5 16L13 24L28 8', 'none', 'currentColor', 4),
  };
  const path = set[k]
    ? P(set[k], F[k] || 'currentColor', F[k] ? X : 'currentColor', k === 'Coin' ? 1.7 : 2.4)
    : '';
  return svg(path + (decor[k] || '')).replace('<svg ', '<svg width="' + n + '" height="' + n + '" ');
}
export function egg(k, crack = 0, shellID = '') {
  const [a, b, c, d, e] = dragons[k].pal,
    uid = shellID || 'e' + seq++,
    ink = '#392641',
    ivory = '#fff6d6',
    gold = '#ffcf4a';
  const shape = [15, 19, 22, 23, 24].includes(k)
    ? 'M100 25C29 25 -21 203 100 203S171 25 100 25Z'
    : [4, 11, 13, 17, 26].includes(k)
      ? 'M100 12Q142 27 167 112C189 201 111 203 100 204C89 203 11 201 33 112Q58 27 100 12Z'
      : 'M100 16C45 16 -21 204 100 204S155 16 100 16Z';
  const flip = (s) => s + g('translate(200 0) scale(-1 1)', s);
  const ray = (n, design) =>
    Array.from({ length: n }, (_, i) => g('rotate(' + (i * 360) / n + ' 100 117)', design)).join('');
  const gems = (n, col) => ray(n, P('M100 67L110 86L100 102L90 86Z', col, e, 3));
  const gem = (color = d) =>
    P('M100 80L126 111L100 152L74 111Z', color, ink, 4) +
    P('M100 80L100 123L74 111Z', '#fff9') +
    P('M100 123L126 111L100 152Z', '#34204b44');
  const disc = (color = d) => E(100, 117, 28, 28, color, e, 4) + E(91, 107, 8, 6, '#fffa');
  const leaf =
    P('M99 43Q61 36 65 5Q97 5 99 43Z', '#8ce84f', ink, 4) +
    P('M99 43Q105 8 140 8Q137 41 99 43Z', '#45ce80', ink, 4);
  const fins = flip(
    P('M46 112Q29 84 9 90L18 110L7 119L25 131L22 148L47 144Z', d, ink, 4) +
      P('M20 111L40 122L24 130', 'none', e, 3),
  );
  const horns = flip(P('M55 86Q24 62 45 29Q51 57 78 51Z', ivory, ink, 5));
  const swirl = P(
    'M-5 137Q38 165 87 130C129 96 162 107 211 126L210 153Q155 131 115 159T-5 160Z',
    ivory,
    e,
    3,
  );
  const band = P('M19 137Q97 181 181 137V169Q97 214 19 163Z', d, e, 4);
  const fire =
    P('M57 202Q38 153 63 113Q64 133 78 133Q71 98 108 68Q100 97 124 114L133 92Q162 142 135 194Z', d, e, 3) +
    P('M73 190Q59 155 95 133L98 149L113 138Q137 171 117 190Z', ivory);
  const heart = P('M100 154C23 108 77 62 100 96C123 62 177 108 100 154Z', d, e, 4);
  const dots = [
    [56, 87],
    [115, 60],
    [71, 167],
    [151, 133],
    [120, 183],
    [124, 98],
    [85, 105],
    [55, 134],
  ]
    .map(([x, y], i) => E(x, y, 7 + (i % 3) * 4, 7 + (i % 3) * 4, i % 2 ? d : a, e, 2))
    .join('');
  const motifs = [
    () => fire,
    () => swirl + P('M101 62Q61 108 100 113Q135 111 101 62Z', '#bfffff', e, 4) + E(94, 96, 5, 7, 'white'),
    () =>
      ray(3, P('M100 118Q53 86 79 76Q94 71 100 87Q125 57 131 89Q127 107 100 118', '#edff89', e, 3)) +
      E(100, 117, 10, 10, gold, e, 3),
    () =>
      ray(6, P('M100 118V74M87 83L100 95L113 83', 'none', e, 9)) +
      ray(6, P('M100 118V74M87 83L100 95L113 83', 'none', ivory, 5)) +
      E(100, 117, 11, 11, a, e),
    () =>
      P('M25 78L58 114L72 91L90 157L114 111L140 143L171 83L197 198H21Z', '#651e3e', gold, 6) +
      P('M79 138L70 168L87 190M124 130L119 168L140 194', 'none', d, 5),
    () => ray(6, E(100, 91, 17, 23, ivory, e, 3)) + disc(gold),
    () =>
      flip(
        P('M104 156Q39 143 36 76Q67 76 99 116Z', ivory, e, 4) +
          P('M46 108L88 130M66 135L98 140', 'none', b, 6),
      ) + star(100, 87, 31, gold),
    () =>
      P('M-6 167Q89 101 182 93M21 181Q109 122 190 121', 'none', '#90fff4', 7) +
      E(98, 112, 31, 31, '#3a2871', d, 3) +
      star(98, 112, 31, ivory) +
      star(65, 156, 11, gold) +
      star(129, 72, 14, gold),
    () => dots + P('M23 182Q111 161 119 88Q135 136 180 134L170 205H49Z', '#fb7557', e, 3),
    () =>
      P('M51 192Q113 171 128 77L143 42M139 196Q118 139 60 96', 'none', e, 10) +
      flip(P('M104 146Q76 109 42 144Q61 173 104 146Z', d, e, 4)),
    () => [-74, -22, 30].map((y) => g('translate(0 ' + y + ')', swirl)).join('') + heart,
    () => band + P('M115 54L56 128H92L78 176L148 93H111Z', '#fffbea', e, 5),
    () => gems(6, d) + disc('#673eb9') + star(100, 117, 28, ivory),
    () => band + P('M95 27L81 81L107 106L82 149L111 168L98 208', 'none', '#ff8246', 9) + gem(gold),
    () =>
      ray(3, P('M94 96L76 77Q100 60 124 77L106 96Z', '#4b216a', e, 3)) + E(100, 117, 14, 14, '#4b216a', d, 3),
    () =>
      flip(E(81, 114, 15, 22, ivory, '#211330', 3) + E(85, 120, 8, 12, '#24182b')) +
      star(132, 68, 11, d) +
      star(55, 146, 9, d),
    () => band + flip(P('M61 164L70 133L85 166Z', ivory, ink, 3)) + E(100, 162, 13, 12, gold, ink),
    () => P('M10 79L100 139L190 79L179 112L100 171L21 115Z', e, d, 4) + gem(),
    () =>
      P('M43 185L72 103H128L157 185M80 197L93 132M117 197L109 133', 'none', e, 6) +
      P('M23 88Q91 117 175 84L187 117Q100 151 14 117Z', d, e, 4) +
      star(112, 112, 19, ivory),
    () =>
      P('M5 141Q100 102 195 141V224H4Z', ivory) +
      E(100, 125, 36, 16, d, e, 4) +
      P('M67 126Q98 132 133 126', 'none', e, 3) +
      flip(E(75, 96, 7, 10, ink)),
    () => gems(10, ivory) + disc(d) + star(100, 117, 26, ivory),
    () => band + P('M115 68A51 51 0 1 0 147 145Q75 139 115 68Z', ivory, e, 3) + star(125, 105, 29, gold),
    () => dots + flip(P('M15 104Q59 125 65 199', 'none', '#177748', 12)),
    () =>
      P('M28 62L76 77H124L172 62M24 170L74 155H125L176 170M100 77V22M100 155V209', 'none', '#f6dc81', 8) +
      P('M100 63L144 89V140L100 168L56 140V89Z', e, ivory, 5) +
      P('M100 82L128 98V131L100 149L72 131V98Z', '#71c989'),
    () =>
      flip(g('rotate(28 70 111)', E(70, 111, 18, 26, d) + E(74, 110, 5, 6, '#fff'))) +
      E(100, 134, 10, 7, d) +
      P('M20 139Q100 213 180 139V216H20Z', d),
    () =>
      P('M21 111Q100 69 179 111L190 131Q100 111 10 131Z', ivory) +
      flip(P('M60 95L91 105Q77 129 60 95Z', ink)) +
      P('M18 131Q100 142 180 125L174 147Q99 166 15 151Z', d, ink, 3) +
      star(140, 143, 13, gold),
    () =>
      P('M26 145Q100 192 174 145M36 73Q96 40 162 75', 'none', gold, 4) +
      E(100, 111, 39, 39, '#15142e', d, 4) +
      P('M107 82A29 29 0 1 0 130 120Q89 126 107 82Z', gold) +
      star(120, 101, 12, e) +
      star(53, 130, 7, ivory) +
      star(142, 80, 5, e),
  ];
  const ears = flip(E(53, 59, 22, 23, '#302639', ink, 4));
  const crown =
    P('M68 47L58 11L83 28L100 3L117 28L142 11L132 47Q102 58 68 47Z', gold, ink, 4) +
    E(100, 32, 9, 11, '#fa5558', ink, 3);
  const stud = (x, y, r, color) =>
    E(x, y, r, r, color, ink, 3) + E(x - 2, y - 2, r * 0.38, r * 0.35, '#fffc');
  const crystal = (x, y, angle, scale = 1, col = a) =>
    g(
      `translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      P('M0 -38L14 -18L9 14L-8 14L-14 -18Z', col, ink, 4) +
        P('M0 -36V12L-12 -17Z', '#fffa') +
        P('M0 -34L11 -18L0 -11Z', d),
    );
  const plumage = (fill, edge) =>
    flip(
      P('M60 116Q30 110 6 78Q4 108 18 119L9 119Q13 133 28 138L17 143Q24 159 56 157Z', fill, ink, 4) +
        P('M13 95L48 129M19 123L48 140', 'none', edge, 4),
    );
  const flame =
    P('M57 59Q31 40 53 23L62 38Q74 35 75 8Q102 18 97 50L82 77Z', d, ink, 4) + P('M60 57L77 31L86 56Z', ivory);
  const sprig = g('translate(1 0)', leaf);
  const orb = flip(P('M55 96Q34 46 12 60Q0 80 34 81L44 102Z', b, ink, 4) + stud(21, 67, 11, d));
  const ear = flip(P('M65 106Q12 94 5 51L76 78Z', b, ink, 4) + P('M17 65L58 84L50 92Z', d));
  const flare = flip(
    P('M56 155Q15 142 8 175Q11 147 18 132L6 123Q10 93 32 72L70 109Z', c, ink, 4) +
      P('M18 117L31 87L44 138L26 124L26 111Z', d),
  );
  const leafpair = flip(
    P('M65 178Q15 181 9 112Q50 124 65 178Z', '#6bcd44', ink, 4) + P('M53 167L24 137', 'none', '#dbff76', 4),
  );
  const cloud = flip(
    P('M63 162Q6 169 10 137Q13 117 32 123Q37 95 67 118Z', ivory, ink, 4) +
      P('M22 148Q7 123 32 126Q44 135 30 141', 'none', b, 4),
  );
  const trims = [
    () => flare + horns,
    () => fins + flip(stud(22, 67, 9, '#93f6ff') + stud(32, 48, 5, ivory)),
    () => leafpair,
    () => flip(crystal(42, 96, -31, 1.07) + crystal(42, 116, -63, 0.83)),
    () => flip(P('M68 64Q15 65 28 10L47 34L75 38Z', '#573752', ink, 4) + P('M32 21L47 34L61 38L42 47Z', d)),
    () => flip(P('M45 152C-32 127 31 69 62 123Z', '#ff8aa4', ink, 4)),
    () => plumage('#fffce2', d) + cloud,
    () => flip(P('M53 126L7 83L19 125L11 141L52 152Z', '#5e51bd', ink, 4) + star(24, 111, 10, '#ffdf68')),
    () => plumage('#fd705a', gold),
    () => flip(P('M57 83Q23 63 31 16L43 39L63 23L55 53L74 72Z', '#aa6636', ink, 4)),
    () => orb + fins,
    () => flip(P('M46 156L6 121L22 119L8 70L54 111L36 114L65 145Z', gold, ink, 4)),
    () =>
      flip(
        P('M54 114C9 16 -12 69 28 116Q-14 153 54 160Z', c, ink, 4) +
          E(26, 82, 7, 15, d) +
          star(26, 138, 10, a),
      ),
    () => flip(crystal(45, 100, -42, 1.18, c) + crystal(34, 131, -62, 0.77, c)),
    () => orb + flip(stud(22, 161, 8, '#ddff57') + stud(11, 141, 4, b)),
    () =>
      flip(
        [46, 64, 95, 125].map((y, j) => stud([55, 41, 30, 28][j], y, 12 + (j % 2) * 3, c)).join('') +
          star(20, 48, 10, gold),
      ),
    () => ear + flip(stud(27, 85, 7, gold)),
    () => ear + flip(crystal(28, 94, 0, 0.53, d)),
    () => flip(P('M50 183L12 193L32 152L18 164L43 103Z', b, ink, 4) + P('M26 180L50 145', 'none', d, 3)),
    () => plumage('#ffe257', ivory),
    () => flip(crystal(45, 96, -46, 1, gold) + crystal(42, 126, -63, 0.94, b)) + horns,
    () => cloud + flip(P('M53 84Q19 49 48 18Q44 45 74 52Z', ivory, ink, 4)),
    () => flip(P('M75 52L60 15', 'none', ink, 6) + stud(60, 16, 10, d)) + leafpair,
    () => flip(E(45, 154, 34, 15, b, ink, 4) + P('M40 153L23 146', 'none', a, 3)),
    () => ears,
    () => P('M146 134L191 108L186 135L196 154L150 146Z', d, ink, 4),
    () => flare + flip(P('M72 71Q21 52 54 8Q53 41 85 37Z', gold, ink, 4)),
  ];
  const tips = [
    () => g('translate(38 -3) scale(.8)', flame),
    () => P('M76 28Q95 -10 134 15Q109 11 117 37Q99 20 76 28Z', b, ink, 4),
    () => leaf + flower(99, 38, 0.83),
    () => crystal(100, 34, 0, 0.8),
    () => g('translate(43 -3) scale(.76)', flame),
    () => flower(100, 31, 1.42),
    () => flip(stud(71, 44, 7, gold)),
    () => star(100, 28, 26, '#fff9ae'),
    () => g('translate(37 0) scale(.73)', sprig),
    () => leaf + stud(91, 39, 9, '#f44462') + stud(109, 37, 7, '#ff8a53'),
    () => stud(118, 30, 10, '#ff9bc3') + stud(102, 25, 9, '#f7da69'),
    () => P('M113 7L72 37H98L92 55L134 23H110Z', gold, ink, 4),
    () => crystal(100, 37, 0, 0.85, d),
    () => flip(crystal(70, 54, -28, 1.02, c)),
    () =>
      P(
        'M48 69Q59 22 86 24Q100 -2 114 27Q143 24 150 70Q126 48 121 77Q107 89 101 67Q94 46 78 69Q62 89 48 69Z',
        '#c3fa28',
        ink,
        4,
      ) + stud(101, 40, 11, '#d263f5'),
    () => P('M61 53Q47 31 87 25Q89 12 82 7Q131 7 141 52Q105 28 61 53Z', b, ink, 4),
    () =>
      g(
        'rotate(-9 100 47)',
        P('M46 65Q61 9 107 14L167 8L148 41L151 55Z', '#db5841', ink, 4) +
          P('M46 65Q90 46 151 55', 'none', ink, 10) +
          stud(74, 58, 9, gold),
      ),
    () => crystal(100, 39, 0, 0.75, d),
    () => P('M82 43L93 23L81 8L101 5L115 27L110 41Z', '#986044', ink, 4),
    () => P('M90 36L70 19Q98 9 102 23Q127 2 140 17L115 35Z', b, ink, 4),
    () => crown,
    () => crystal(100, 39, 0, 0.64, a),
    () => flower(102, 33, 0.92),
    () => g('translate(38 9) scale(.6)', leaf),
    () => g('translate(83 4) rotate(12) scale(.54)', leaf),
    () => P('M71 44Q40 32 42 13L71 24L74 8Q106 16 104 39Z', b, ink, 4),
    () => crystal(100, 36, 0, 0.83, '#65fff4'),
  ];
  const glaze =
    P('M20 118Q51 221 133 181Q167 154 170 98L184 220H18Z', '#31134137') +
    P('M46 166Q84 217 149 164Q89 230 46 166', '#33153733') +
    P('M44 103Q47 56 78 35Q46 102 48 121Z', '#fffc') +
    P('M116 30Q148 60 154 102', 'none', '#fffa', 3);
  const texture = flip(
    E(56, 151, 4, 5, '#fff9') + E(63, 163, 2.5, 3, '#fff9') + E(70, 174, 3, 3, c) + E(75, 51, 5, 6, '#fff6'),
  );
  const crackline =
    'M33 125L62 103L83 130L106 102L124 117M62 103L74 86L65 79' +
    (crack > 1 ? 'M124 117L144 95L168 110M106 102L96 84L117 60L111 44M84 130L90 149L71 167' : '');
  const pattern = motifs[k]();
  if (shellID) {
    const lip = 'M43 190L68 208L91 192L123 219L152 193L178 213L205 185L227 207L257 188';
    const bowl = lip + 'C257 336 43 336 43 190Z';
    const marks = k === 0 ? fire : k === 1 ? swirl + disc('#85f8ff') : pattern;
    return {
      shellback: P('M43 190Q150 142 257 188L227 236H70Z', e, ink, 5),
      shellfront:
        gradient(uid + 'shell', [a, b, c], 0.22) +
        `<clipPath id="${uid}rim">${P(bowl, 'white')}</clipPath>` +
        P(bowl, `url(#${uid}shell)`) +
        `<g clip-path="url(#${uid}rim)">` +
        flipShell() +
        g('translate(78 164) scale(.72)', marks) +
        P('M44 211Q145 332 257 211V323H40Z', '#230d372d') +
        P(lip, 'none', ink, 19) +
        P(lip, 'none', '#fffae4', 13) +
        P('M62 224Q71 249 96 261', 'none', '#fffb', 7) +
        '</g>' +
        P(bowl, 'none', ink, 5) +
        star(220, 236, 10, 'white'),
    };
  }
  function flipShell() {
    return both(E(93, 232, 12, 13, a, e, 2) + E(81, 213, 6, 7, a) + E(105, 267, 6, 8, d, e, 2));
  }
  return svg(
    gradient(uid, [a, b, b, c], 0.29) +
      `<clipPath id="${uid}edge">${P(shape, 'white')}</clipPath>` +
      trims[k]() +
      P(shape, `url(#${uid})`) +
      `<g clip-path="url(#${uid}edge)">` +
      texture +
      pattern +
      glaze +
      '</g>' +
      P(shape, 'none', ink, 5) +
      tips[k]() +
      g(
        '',
        P('M65 81Q69 65 82 54', 'none', '#ffffffcd', 9) +
          E(61, 96, 4, 5, '#fffd') +
          star(139, 142, 9, '#fffdf1'),
        'shellShine',
      ) +
      (crack ? P(crackline, 'none', ink, 9) + P(crackline, 'none', '#fffb9d', 4) : ''),
    200,
    215,
    'wholeEgg egg' + k,
  );
}

function flower(x, y, s = 1) {
  return g(
    'translate(' + x + ' ' + y + ') scale(' + s + ')',
    [0, 72, 144, 216, 288]
      .map((n) => g('rotate(' + n + ')', E(0, -9, 7, 10, '#fff7eb', '#9d5628', 1.8)))
      .join('') + E(0, 0, 7, 7, '#ffc52d', '#b66927', 2),
  );
}
export function accessory(k) {
  if (k >= 9) return islandWear(k);
  const d = '#39233d',
    starry = star(150, 33, 12, '#ffec80');
  return (
    [
      '',
      P('M150 184Q102 150 114 203Q122 213 150 194Q182 216 186 202Q195 151 150 184Z', '#fa3f62', d, 4) +
        E(150, 189, 10, 11, '#ff8391', d, 3),
      P('M121 190L99 223L124 232L142 200Z', '#137bbb', d, 4) +
        P('M96 171Q150 189 204 171Q213 191 197 197Q150 210 103 197Q87 185 96 171Z', '#29cbea', d, 4) +
        P('M112 190Q141 197 171 192', 'none', '#76f5ff', 4),
      both(
        P('M73 117Q106 109 144 120Q139 170 100 153Q86 149 73 117Z', '#282044', d, 5) +
          P('M87 120L116 119L98 134Z', '#a2dafa'),
      ) + P('M144 123Q150 119 156 123', 'none', d, 6),
      flower(206, 81, 1.4),
      P('M106 65Q86 49 122 30Q150 13 191 37Q207 43 194 64Z', '#fffaf0', d, 4) +
        P('M107 58Q150 47 193 58L191 71Q150 65 109 71Z', '#193d71', d, 4) +
        star(150, 44, 12, '#ffb615'),
      P('M111 68L103 24L130 42L150 13L170 42L197 24L189 68Q150 59 111 68Z', '#ffc635', d, 4) +
        P('M110 55Q150 47 190 55', 'none', '#fff495', 5) +
        P('M150 35L159 46L150 58L141 46Z', '#fe426f', d, 2),
      P('M101 59Q147 -3 190 24L170 33L196 60Q243 79 150 76Q50 76 101 59Z', '#8855c1', d, 4) +
        P('M110 52Q150 41 186 50L194 61Q150 55 102 63Z', '#e76563', d, 3) +
        starry,
      g(
        'translate(150 34) rotate(-6)',
        E(0, 0, 70, 16, 'none', d, 13) +
          E(0, 0, 70, 16, 'none', '#ffbe20', 9) +
          E(0, 0, 70, 16, 'none', '#fff5a3', 4) +
          star(-62, 0, 22, '#fff7a6') +
          star(65, 6, 15, 'white'),
      ),
    ][k] || ''
  );
}
export function drake(k, lv = 1, hat = 0, shell = false, still = false) {
  const { pal } = dragons[k],
    [light, col, shade, accent, iris] = pal;
  const uid = 'd' + seq++,
    s = lv >= 45 ? 2 : lv >= 15 ? 1 : 0;
  const defs =
    gradient(uid + 'a', [light, col, col, shade], 0.15) +
    gradient(uid + 'b', ['#fffbd4', '#ffdb79', '#ee8d3a'], 0.25) +
    gradient(uid + 'c', ['#fffde2', '#ffecaa', '#eeb978']) +
    gradient(uid + 'i', ['#120e24', '#1b1530', iris, col]) +
    gradient(uid + 's', ['#ffffed', '#fff4d6', '#ebc992', '#bb7b51'], 0.12);
  const { shellback, shellfront } = shell ? egg(k, 0, uid) : { shellback: '', shellfront: '' };
  const portrait = isReleaseDragon(k) ? releasePortrait : islandPortrait;
  const m = portrait(k, s, uid, hat, shell, {
    suit: islandSuit(hat, s),
    wear: accessory(hat),
    shellfront,
    shellback,
  });
  return svg(
    '<defs>' + defs + m.defs + '</defs>' + m.form,
    300,
    308,
    'drake breed ' + m.style + ' ' + (still ? 'still ' : '') + stage(lv),
  );
}

// Beach outfits share the animated head transform. Layers on the torso stay behind the paws.
function islandWear(k) {
  const ink = '#39243b',
    white = '#fffdeb',
    rose = '#ff5263',
    yellow = '#ffc340',
    aqua = '#38e4e3',
    line = (d, c, w = 3) => P(d, 'none', c, w),
    seam = (d, c, w = 4) => P(d, c, ink, w);
  if (k === 9 || k === 14) {
    const band = k === 9 ? rose : '#399de9';
    return g(
      'rotate(-7 150 62)',
      seam('M80 68Q84 9 144 11Q216 9 221 68Z', '#ffda79') +
        line('M96 39Q127 13 197 32M91 48Q147 25 211 45', '#dda147', 3) +
        line('M119 22L134 19', white, 4) +
        seam('M84 49Q142 28 217 49L222 69L79 71Z', band, 3) +
        seam('M29 74Q33 49 148 54Q268 51 271 74Q273 90 219 90Q150 77 81 90Q27 92 29 74Z', '#ffe694') +
        line('M39 73Q58 62 99 63M191 62Q238 63 260 72', white, 4) +
        line('M41 79Q106 55 259 78', '#e7a53e') +
        (k === 9
          ? seam('M192 57Q195 23 220 23L208 57L232 34Q240 70 192 57Z', '#35c48b', 3) + flower(203, 54, 1.15)
          : star(187, 49, 10, white)),
    );
  }
  if (k === 10)
    return (
      both(
        seam('M54 110Q95 101 143 110L145 127Q139 161 110 160Q79 161 73 130L68 122H56Z', '#173453') +
          P('M77 115L115 114L85 139Q80 131 77 115M122 114L133 115L96 149L89 145Z', '#74dbf1') +
          line('M82 116L97 115', '#e4fcff', 4),
      ) + seam('M140 112Q150 107 160 112V124Q150 118 140 124Z', ink, 1)
    );
  if (k === 11)
    return (
      line('M202 153Q247 180 247 136V46Q247 35 235 34', ink, 19) +
      line('M202 153Q247 180 247 136V46Q247 35 235 34', aqua, 11) +
      seam('M224 24H239V44H224Z', rose) +
      seam('M47 116Q72 102 90 111V139L47 133Z M253 116Q228 102 210 111V139L253 133Z', yellow) +
      seam(
        'M69 122Q73 96 103 98Q150 101 199 98Q236 96 230 134Q226 169 178 158L151 150L119 158Q65 169 69 122Z',
        '#5be1f144',
      ) +
      line(
        'M69 122Q73 96 103 98Q150 101 199 98Q236 96 230 134Q226 169 178 158L151 150L119 158Q65 169 69 122Z',
        ink,
        11,
      ) +
      line(
        'M69 122Q73 96 103 98Q150 101 199 98Q236 96 230 134Q226 169 178 158L151 150L119 158Q65 169 69 122Z',
        '#ff834a',
        6,
      ) +
      both(
        seam('M81 123Q82 107 98 108L132 110Q152 111 137 142Q88 165 81 123Z', '#64daff66', 3) +
          line('M94 126L106 114M103 130L117 116', white, 4),
      ) +
      star(226, 105, 11, white)
    );
  if (k === 12)
    return g(
      'rotate(7 150 65)',
      seam('M80 61Q60 36 100 30Q147 -8 202 30Q247 36 218 63Z', white) +
        P('M81 46Q109 61 218 44L216 59L85 59Z', '#aadef8') +
        seam('M84 52Q150 41 216 52L217 73Q150 64 83 73Z', '#225696') +
        line('M94 63Q150 54 207 63', '#87f5ff', 3) +
        E(150, 48, 21, 21, yellow, ink, 3) +
        line('M150 43V60M141 48H159M137 53Q150 68 163 53', ink, 3.5) +
        E(150, 40, 4, 4, 'none', ink, 3),
    );
  if (k === 13)
    return (
      line('M61 127Q154 109 239 127', ink, 7) +
      both(
        g(
          'translate(106 129)',
          Array.from({ length: 9 }, (_, i) =>
            g('rotate(' + i * 40 + ')', E(0, -28, 12, 13, '#ff80ab', ink, 2.7)),
          ).join('') +
            E(0, 0, 26, 26, yellow, ink, 3) +
            E(0, 0, 21, 21, '#482445', ink, 2) +
            P('M-17 -8Q-12 -20 6 -17L-15 3Z', '#ffc5e0') +
            star(11, 5, 6, white),
        ),
      )
    );
  return '';
}
export function islandSuit(k, s) {
  if (k < 9) return '';
  const ink = '#3b253b',
    suit = (d, c, t = 3.5) => P(d, c, ink, t),
    stitch = (d, c, t = 3) => P(d, 'none', c, t);
  const shirt = (c) =>
    suit('M99 182Q150 200 201 182Q231 200 227 218L208 227V253Q150 271 92 253V227L73 218Q69 200 99 182Z', c);
  let art = '';
  if (k === 9)
    art =
      suit('M108 192Q149 203 191 192Q171 215 152 223Q128 218 108 192Z', '#ff5263') +
      stitch('M139 207L152 214L168 204', '#ffeeb8', 3);
  if (k === 10)
    art =
      shirt('#18c0b8') +
      stitch('M150 207V258', '#19627d', 3) +
      both(
        suit('M104 190L128 222L150 205L135 194Z', '#85f6c7', 3) +
          flower(120, 238, 0.58) +
          flower(164, 249, 0.39),
      ) +
      [227, 244].map((y) => E(150, y, 3, 3, '#ffdb6e', ink, 1)).join('');
  if (k === 11)
    art =
      suit('M79 229Q150 251 221 229L219 253Q150 275 81 253Z', '#575487') +
      suit('M129 232H171V265H129Z', '#ff9337') +
      E(150, 248, 10, 10, '#53eaf0', ink, 2);
  if (k === 12)
    art =
      shirt('#fffdf1') +
      both(
        suit('M96 190L128 234L151 216L138 195L97 184Z', '#2465a4') +
          stitch('M109 200L130 224L147 211', '#fff7c7', 3) +
          suit('M151 216L121 244L134 251L156 224Z', '#ff5561', 3),
      ) +
      E(150, 220, 9, 10, '#ff6767', ink, 3);
  if (k === 13)
    art = Array.from({ length: 9 }, (_, i) =>
      g(
        'translate(' + (96 + i * 13.5) + ' ' + (198 + 27 * Math.sin((i * Math.PI) / 8)) + ')',
        Array.from({ length: 5 }, (_, j) =>
          g('rotate(' + 72 * j + ')', E(0, -6, 5, 6, ['#ff619d', '#fffbdc', '#ff9847'][i % 3], ink, 1.3)),
        ).join('') + E(0, 0, 4, 4, '#ffdf4a', ink, 1),
      ),
    ).join('');
  if (k === 14)
    art =
      shirt('#fff6d3') +
      suit(
        'M89 229L110 227L102 186L120 189L128 218H172L180 189L198 186L190 227L211 229L206 258Q150 279 94 258Z',
        '#319bee',
      ) +
      both(E(120, 220, 6, 6, '#ffcc42', ink, 2)) +
      suit('M130 232H170V245Q150 263 130 245Z', '#67cbff', 2.7) +
      star(150, 241, 8, '#fffce4');
  return g('translate(0 ' + -s * 8 + ')', art);
}
