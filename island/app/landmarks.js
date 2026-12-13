import { P, E, g, star, gradient, both } from './vector.js';
let seq = 0;
const wood = '#572836',
  cream = '#fff8bd';
const path = (d, c, w = 3) => P(d, c, wood, w);
const line = (d, c, w = 3) => P(d, 'none', c, w);
const stud = (x, y, r, c) =>
  E(x, y, r, r, c, wood, 2.5) + E(x - r * 0.19, y - r * 0.36, r * 0.48, r * 0.31, cream);
const at = (x, y, part, z = 1, angle = 0) => g(`translate(${x} ${y}) rotate(${angle}) scale(${z})`, part);
const gear = (x, y, s, metal, alloy) =>
  at(
    x,
    y,
    g(
      '',
      Array.from({ length: 10 }, (_, i) =>
        g(`rotate(${i * 36})`, path('M-5 -22L-5 -32H5L6 -22Z', metal, 2)),
      ).join('') +
        E(0, 0, 24, 24, metal, wood, 3) +
        E(0, 0, 17, 17, '#583446', wood, 2) +
        Array.from({ length: 6 }, (_, i) => g(`rotate(${i * 60})`, line('M0 -16V-4', alloy, 4))).join('') +
        stud(0, 0, 7, alloy),
      'cogSpin',
    ),
    s,
  );
const lamp = (x, y, metal, z = 1) =>
  at(
    x,
    y,
    line('M0 -3V19', wood, 4) +
      g(
        '',
        path('M-11 25H11L8 47H-8Z', '#ffb427') +
          path('M-16 25L-6 15H6L16 25Z M-9 47H9L11 52H-11Z', metal) +
          P('M-5 28H5L4 44H-4Z', cream) +
          g('', E(0, 36, 20, 22, '#ffdc6744') + star(0, 36, 10, 'white'), 'lampGlow'),
        'lampSwing',
      ),
    z,
  );
function shard(x, y, size, angle, glaze, shine) {
  return at(
    x,
    y,
    path('M-13 -3L-17 -44L0 -71L15 -46L12 -4L-2 3Z', glaze) +
      P('M-14 -44L-1 -65L-4 -35L-9 -8Z', '#fffe') +
      P('M1 -64L12 -45L0 -33Z', shine) +
      P('M12 -44L8 -5L0 -2L0 -33Z', '#37176944') +
      line('M-14 -44L0 -32L12 -45M0 -32L-2 -2', '#ffe6df99', 2) +
      g('', star(-8, -51, 10, 'white'), 'lampGlow'),
    size,
    angle,
  );
}
const bloom = (x, y, z) =>
  at(
    x,
    y,
    Array.from({ length: 5 }, (_, i) => g(`rotate(${i * 72})`, E(0, -9, 6, 9, '#ff85be', wood, 1.7))).join(
      '',
    ) + stud(0, 0, 6, 'gold'),
    z,
  );
function cave(level, { gold, silver, gem, leaf }) {
  let art = both(
    shard(34, 204, 1.02, -17, gem, '#7effff') +
      shard(53, 206, 0.77, 16, gem, '#95ffff') +
      shard(16, 208, 0.55, -18, gem, '#ffffff') +
      bloom(36, 209, 0.66) +
      bloom(58, 201, 0.45),
  );
  if (level >= 3) {
    art += both(
      path('M32 133Q44 49 130 37L124 59Q68 62 48 145Z', leaf) +
        [0, 1, 2, 3, 4]
          .map((i) =>
            at(
              45 + 10 * i,
              124 - 20 * i,
              path('M-3 0Q-30 -9 -21 -40Q8 -19 -3 0Z', leaf, 2) + line('M-19 -35L-5 -4', '#dfff8a', 2),
              0.87,
              7 - i * 12,
            ),
          )
          .join('') +
        lamp(91, 65, gold, 0.84) +
        bloom(68, 77, 0.92) +
        bloom(42, 121, 0.83),
    );
  }
  if (level >= 4) {
    art = both(shard(85, 75, 0.92, -36, gem, cream) + shard(100, 62, 0.85, -18, gem, '#66ffff')) + art;
    art += both(
      path('M43 145Q62 53 141 41L139 61Q86 70 64 157Z', gold) +
        line('M51 143Q70 64 132 52', cream, 4) +
        path('M33 131L51 114L70 139L48 172Z', gold) +
        shard(51, 153, 0.43, -4, gem, cream) +
        stud(78, 89, 5, gem),
    );
    art +=
      path('M113 43L150 16L187 43L180 63L150 78L120 66Z', gold) +
      path('M126 45L150 26L174 45L150 68Z', gem) +
      star(150, 46, 16, white);
  }
  if (level >= 5) {
    art += both(
      path('M54 177L66 162L86 189L81 219L58 224L44 206Z', silver) +
        path('M42 174L85 169L80 184L48 191Z M44 205L82 200L90 214L45 220Z', gold) +
        stud(63, 195, 7, gem) +
        bloom(82, 215, 0.66),
    );
    art +=
      path('M68 204Q150 233 232 204L213 226Q150 248 87 226Z', gold) +
      line('M88 219Q150 237 212 219', cream, 4) +
      [107, 132, 168, 193].map((x) => stud(x, Math.abs(x - 150) < 22 ? 228 : 223, 4, gem)).join('');
  }
  if (level >= 6) {
    art +=
      both(
        path('M142 49Q121 17 60 7L72 27L57 24Q64 44 89 45L79 51Q87 69 136 61Z', gold) +
          path('M132 47L78 15L94 36L78 31Q84 45 112 46L98 51L134 56Z', cream, 1.5),
      ) +
      path('M149 9C118 11 101 76 149 78C197 76 182 11 149 9Z', gold) +
      path('M149 17C127 18 115 69 149 70C183 69 174 17 149 17Z', gem) +
      star(149, 44, 20, cream) +
      both(g('', star(117, 92, 13, cream) + star(86, 149, 7, cream) + star(45, 56, 11, white), 'lampGlow'));
  }
  return art;
}
const white = '#fffef2';
function mine(level, { gold, silver, gem, timber }) {
  const metal = level >= 7 ? gold : silver;
  const mirror = (body) => g('translate(32 0)', both(body));
  let art = mirror(
    path('M36 186L59 83L83 86L65 190Z', timber) +
      line('M42 167L60 98', '#ffb968', 3) +
      path('M39 161L74 165L68 195L33 192Z M54 89L60 63H92L88 94Z', metal) +
      stud(54, 176, 6, metal) +
      stud(73, 79, 5, metal),
  );
  if (level >= 3) art += mirror(lamp(94, 77, metal, 0.88));
  if (level >= 4)
    art +=
      shard(26, 201, 0.89, -13, gold, cream) +
      shard(37, 201, 0.66, 20, gold, cream) +
      shard(10, 205, 0.47, -25, gold, cream) +
      path('M4 207L9 190L35 188L50 207Z', gold) +
      path('M43 205L54 187L77 205Z', gold);
  if (level >= 5)
    art +=
      path('M33 80L46 47H252L267 78L170 88Z', timber) +
      path('M34 60L42 46H246L259 61H167L140 74Z', metal) +
      line('M48 54L139 59H242', cream, 3) +
      [54, 90, 199, 238].map((x) => stud(x, 62, 5, metal)).join('') +
      gear(57, 138, 1, metal, gold);
  if (level >= 6) {
    art =
      at(
        79,
        69,
        path('M-19 -5L-14 -63H14L19 -5Z', timber) +
          path('M-20 -54V-67H20V-54Z M-20 -28H20V-14H-20Z', metal) +
          line('M-10 -48L-11 -34', '#ffbd70', 4) +
          [0, 1, 2]
            .map(
              (i) =>
                `<ellipse cx="0" cy="-67" rx="10" ry="8" class="forgePuff" style="animation-delay:-${i * 1.1}s" fill="#fff4e1"/>`,
            )
            .join(''),
      ) + art;
    art += gear(87, 159, 0.62, gold, silver);
  }
  if (level >= 7)
    art += mirror(
      path('M54 91L81 85L133 85L80 137L58 130Z', metal) +
        path('M83 95L110 94L78 123Z', timber) +
        stud(70, 101, 6, '#5ac2e9'),
    );
  if (level >= 8)
    art +=
      path('M35 63L63 29L132 13L225 38L269 64L138 49Z', '#6e4960') +
      path('M24 59L59 22L134 4L226 24L275 58L261 59L222 38L134 20L64 35L37 64Z', metal) +
      [64, 87, 110, 152, 178, 204, 229]
        .map((x) => line(`M${x} ${26 + Math.abs(134 - x) * 0.18}l-8 13`, '#bd95ac', 4))
        .join('');
  if (level >= 9)
    art += mirror(
      path('M33 72L7 96L21 100L29 137L54 109L58 78Z', '#aa294f') +
        path('M32 75L14 95L26 94L33 126L49 101L52 78Z', '#f95142', 2) +
        star(34, 97, 10, cream),
    );
  if (level >= 10)
    art +=
      gear(168, 51, 1.54, gold, '#fff2a8') +
      shard(169, 79, 0.86, 0, gem, white) +
      g('', star(196, 45, 15, cream) + star(147, 34, 11, white) + star(42, 183, 12, cream), 'lampGlow');
  return art;
}
export function landmark(kind, level = 1) {
  if (level < 2) return '';
  const id = 'upgrade' + ++seq;
  const ramps = {
    gold: ['#fff893', '#ffa710', '#ce610e'],
    silver: ['#faffff', '#82b6d4', '#6976a4'],
    gem: level >= 5 ? ['#fff6f8', '#69fdff', '#6475f6', '#ed91fe'] : ['#ffe1ff', '#ff8edf', '#9842ed'],
    timber: ['#ffbb68', '#ac5426', '#6d3422'],
    leaf: ['#fcff72', '#6ddd2c', '#12824b'],
  };
  const fills = Object.fromEntries(Object.keys(ramps).map((key) => [key, 'url(#' + id + key + ')']));
  const defs = Object.entries(ramps)
    .map(([key, colors]) => gradient(id + key, colors, 0.15))
    .join('');
  const art = kind === 'cave' ? cave(level, fills) : mine(level, fills);
  return `<svg class="landmark ${kind}Frame" data-level="${level}" viewBox="0 0 300 240" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs>${defs}</defs>${art}</svg>`;
}
