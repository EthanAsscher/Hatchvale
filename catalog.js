// The colour ramp runs from specular light to shadow, then the membrane and iris.
export const dragons = [
  [
    'Ember',
    'Fire',
    'Spirited',
    'flame',
    'ffbc46 ff792a e83427 ffca39 962d15',
    'Races the sunrise up the tallest cliff. Sneezes sparks when excited.',
  ],
  [
    'Ripple',
    'Water',
    'Curious',
    'fin',
    '7bf9ff 1ec3ef 356ede 89b1ff 1855b4',
    'Blows a bubble for every new friend. Sometimes gets carried away inside one.',
  ],
  [
    'Clover',
    'Nature',
    'Gentle',
    'leaf',
    'cdff66 78d946 20a961 ffe264 086345',
    'Plants tiny gardens in the clouds. A flower opens whenever someone says hello.',
  ],
  [
    'Sorbet',
    'Ice',
    'Playful',
    'crystal',
    'f3ffff 8de3ff 848ae9 b5fff8 6958c1',
    'Loves to slide down frozen waterfalls on a belly made for speed.',
  ],
  [
    'Cinder',
    'Fire',
    'Brave',
    'ram',
    'ffab6d ff5045 a32352 ffbb49 9d2140',
    'Collects warm stones and shares them on cold nights.',
  ],
  [
    'Peony',
    'Nature',
    'Shy',
    'leaf',
    'ffdeec ff8bb7 c84e9c fff68a 612060',
    'Tends a hidden orchard of heart-shaped berries.',
  ],
  [
    'Zephyr',
    'Air',
    'Dreamy',
    'feather',
    'ffffff d4dcff 9281d7 ffdd7e 684aac',
    'The little hum in a summer breeze comes from a passing Zephyr.',
  ],
  [
    'Nova',
    'Cosmic',
    'Dazzling',
    'star',
    'eda4fc 9761fb 4d359c 45f5ed 2b336f',
    'Carries a pocket of stardust gathered at the edge of the sky.',
  ],
  [
    'Mango',
    'Air',
    'Bouncy',
    'feather',
    'fff98d ffc12a f08019 fb7959 793613',
    'Bounces from cloud to cloud in search of perfectly ripe fruit.',
  ],
  [
    'Bramble',
    'Earth',
    'Steady',
    'ram',
    'ffe1a5 ca8756 81524b 94e38a 563947',
    'Hides shiny pebbles under the roots of ancient trees.',
  ],
  [
    'Taffy',
    'Water',
    'Cheeky',
    'fin',
    'd6ffed 52edb1 22a2c2 ff91b3 215b91',
    'Paints the horizon with the colours of the reef.',
  ],
  [
    'Bolt',
    'Storm',
    'Restless',
    'flame',
    'fff49b ffce30 ed8621 9186ff 422885',
    'Dances to the beat of distant thunder.',
  ],
  [
    'Orchid',
    'Cosmic',
    'Quiet',
    'crystal',
    'ffc5fe b479ff 5c39b9 fe9dcc 3f2a82',
    'Keeps a collection of moonbeams in a crystal den.',
  ],
  [
    'Onyx',
    'Storm',
    'Fierce',
    'star',
    '8f95b3 454668 27203f ffa339 fe6337',
    'Its golden horns light the way through the darkest storm.',
  ],
  [
    'Radquack',
    'Storm',
    'Unstable',
    'mutant',
    'f7ff51 a5e923 4dad36 9435ca 8a2688',
    'After a swim in a glowing pond, a third eye opened. All three blink at different times.',
  ],
  [
    'Soot',
    'Cosmic',
    'Timid',
    'soot',
    '736c87 373249 17152a d9c8ff 7878cd',
    'Hides in cold fireplaces. A tiny star follows it home every night.',
  ],
  [
    'Goblin',
    'Earth',
    'Crafty',
    'goblin',
    'caf861 78ca43 388452 ff9869 285332',
    'Has a very particular taste in shiny buttons.',
  ],
  [
    'Dark Elf',
    'Cosmic',
    'Watchful',
    'elf',
    'cebafb 9984de 57328c 84e4fa a134fb',
    'Can hear moonflowers blooming through the trees.',
  ],
  [
    'Broom',
    'Air',
    'Restless',
    'broom',
    'ffde81 eca043 964728 60d4fa 693c55',
    'Sweeps up fallen stars and leaves a trail of glitter behind.',
  ],
  [
    'Duck',
    'Water',
    'Friendly',
    'duck',
    'fff985 ffd438 f69814 f9872d 352440',
    'Loves a puddle big enough for two.',
  ],
  [
    'Aurex',
    'Fire',
    'Regal',
    'star',
    'fff7ab f9b520 d36718 de3156 a3381f',
    'The legendary sun dragon. Its wings turn the sky gold at dusk.',
  ],
  [
    'Sage',
    'Air',
    'Wise',
    'ram',
    'e6fff7 71c2b4 337a89 fff4cb 134762',
    'An ancient dragon with a story for every cloud.',
  ],
  [
    'Pip',
    'Nature',
    'Happy',
    'bug',
    'e2ff84 95df36 39ac68 fbd04a 307d52',
    'Hums a tiny tune for every step. With that many feet, it never stops singing.',
  ],
  [
    'Wise Turtle',
    'Water',
    'Patient',
    'turtle',
    'daff86 7ccc91 399d87 976b36 337367',
    'Knows the way home from every island.',
  ],
  [
    'Big Panda',
    'Earth',
    'Sleepy',
    'panda',
    'fffdf2 fff5de e2cdb5 2f2942 543b34',
    'Saves the best bamboo shoot for a midnight snack.',
  ],
  [
    'Ninja Penguin',
    'Ice',
    'Silent',
    'penguin',
    '556384 323858 181933 e93a42 354a8b',
    'Can skate along a frozen lake without leaving a single mark.',
  ],
  [
    'Eclipse',
    'Cosmic',
    'Watchful',
    'crystal',
    '9679dc 413761 231934 ffda71 83f2ff',
    'A moonlit dragon from the first thousand islands. Tiny stars gather between its horns.',
  ],
].map(([name, type, trait, shape, pal, bio], i) => ({
  name,
  type,
  trait,
  shape,
  pal: pal.split(' ').map((s) => '#' + s),
  bio,
  i,
}));
export const tiers = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const packs = ['Dragon Pack', 'Random Pack'];
export const lineups = [
  [[3, 8, 9], [4, 5, 10], [6, 11], [12, 13], [7]],
  [[19, 22, 15], [16, 18, 24], [14, 23, 25], [17, 21], [20]],
];
export const weights = [55, 25, 13, 5.5, 1.5];
export function odds(pool) {
  const active = weights.map((x, r) => (pool.some((p) => p.r === r) ? x : 0));
  const total = active.reduce((a, b) => a + b, 0);
  return active.map((x) => (total ? (x * 100) / total : 0));
}
export const costumes = [
  ['Bare', 0, -1],
  ['Berry bow', 320, 0],
  ['Sky scarf', 550, 1],
  ['Sun specs', 1200, 2],
  ['Meadow daisy', 650, 1],
  ['Sea captain', 1850, 3],
  ['Star crown', 4800, 4],
  ['Moon mage', 2700, 3],
  ['Sun halo', 0, 3, 8],
  ['Beachcomber', 0, 1, 5],
  ['Aloha', 460, 2],
  ['Reef diver', 0, 2, 12],
  ['First mate', 880, 3],
  ['Flower pop', 0, 3, 19],
  ['Sunny days', 290, 1],
];
export const day = 86400000,
  cycle = day * 7;
export const eggCost = 450;
export const bonuses = (p, d) => [
  Math.round(140 * Math.sqrt(p.l / 99)),
  dragons[p.k].type === element(d) ? 110 : 0,
  Math.max(0, p.r) * 25,
  p.hat ? 15 * (costumes[p.hat][2] + 1) : 0,
];
export const power = (p, d) => bonuses(p, d).reduce((x, y) => x + y, 0);
export const seasonName = (n) =>
  n < 0
    ? 'Starter'
    : n === 0
      ? 'First Light'
      : n === 1
        ? 'Skybloom'
        : 'Week ' + String(n - 1).padStart(2, '0');
export const reserved = (u, id) => u.entry?.id === id || u.run?.id === id || u.mine?.id === id;

export const stage = (l) => (l >= 45 ? 'Adult' : l >= 15 ? 'Teen' : 'Baby');
// Each transition raises the base price. Taper growth as the pet matures.
export function xp(l) {
  if (l >= 99) return 0;
  const baby = Math.min(l - 1, 14);
  const teen = Math.min(Math.max(l - 15, 0), 30);
  const adult = Math.max(l - 45, 0);
  return Math.round(145 * 1.075 ** baby * 1.05 ** teen * 1.025 ** adult);
}
export function cost(l, to) {
  let a = 0;
  for (let i = l; i < to; i++) a += xp(i);
  return a;
}
export const slot = (n) => 3000 * 2 ** (n - 2);
export const num = (n) => Number(n).toLocaleString('en-AU');
export const pad = (n, d = 3) => String(n).padStart(d, '0');
export const element = (d) => ['Fire', 'Water', 'Nature', 'Air', 'Ice', 'Earth', 'Storm', 'Cosmic'][d % 8];
