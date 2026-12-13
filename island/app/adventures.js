import { isExpedition } from './expeditions.js';
// Stable ids. Active saves and best scores use these indices.
export const adventures = [
  // Title, matching types, collection, backdrop, time limit (0 = survival), full reward target, unit, hint, input
  [
    'Rail Riot',
    'Fire Earth',
    'Land',
    'trails0',
    45,
    9500,
    'pts',
    'Hold left or right to lean into green, even in midair. Tap to roll. Duck on bends to grind or under beams at the last second to link. Jump and mix rolls, tucks and flips for up to ×8. Let the bar drain to bank. Crash and lose the combo.',
    'Lean · Duck · Jump',
    'cart',
  ],
  // Historical slots stay readable in today's log, but cannot launch.
  ['Snow Slalom', '', 'Retired', '', '', 14, 'gates'],
  [
    'Reef Rush',
    'Water Nature',
    'Water',
    'tide0',
    45,
    3600,
    'pts',
    'Hold anywhere to swim up. Release early to glide down. Skim past creatures for +35 or dash through them. Pink shells recharge your dash.',
    'Hold to rise · Tap Dash',
    'reef',
  ],
  [
    'Lava Leap',
    'Fire Earth',
    'Land',
    'lava',
    0,
    36,
    'ledges',
    'Climb as high as you can. Jump again to skip a ledge or recover. Green arrows launch you higher, cracked rock rebounds early and sunstones slow the lava. Lava ends your run.',
    'Drag to steer · Double jump',
    'lava',
  ],
  [
    'Cloud Glider',
    'Air Cosmic',
    'Sky',
    'wild1',
    42,
    21,
    'rings',
    'Hold to rise, release to dive. Dodge kites and rotors. Slip through the glowing gates. A hit or two missed hoops costs a heart. Chain five hoops to heal.',
    'Hold to climb',
    'glide',
  ],
  [
    'Coconut Catch',
    'Nature Earth',
    'Land',
    'wild2',
    45,
    18,
    'coconuts',
    'Tap or drag to catch up to six. Each one slows you down. Run left to the bear to score. Bananas and anvils spill the basket and cost a heart.',
    'Catch · Deliver left',
    'x',
  ],
  [
    'Thunder Run',
    'Storm Fire',
    'Land',
    'wild3',
    42,
    17,
    'sparks',
    'Chase sparks. Leave red lanes before lightning hits and jump the charged roof. Vault wheels at your peak for a coin. Five sparks heal.',
    'Steer · Jump wheels',
    'storm',
  ],
  [
    'Star Hopper',
    'Cosmic Air',
    'Sky',
    'orbit0',
    35,
    12,
    'jumps',
    'Climb 12 worlds. Launch on green or gold for a safe landing. Gold earns two coins. Avoid the red asteroid arc and launch before your orbit runs out.',
    'Tap to launch',
    'tap',
  ],
  ['Mine Cart Surfer', '', 'Retired', '', '', 17, 'tricks'],
  [
    'Surfing',
    'Water Air',
    'Water',
    'tide1',
    45,
    3600,
    'pts',
    'Climb high, then carve down for speed. Stay inside the curl for up to ×3. Dodge fins or jump sharks. Tap in the air to spin, or steer and tap to flip.',
    'Drag to surf · Tap Jump',
    'surf',
  ],
  [
    'Sled Racers',
    'Ice Water Earth',
    'Land',
    'sled',
    45,
    1200,
    'metres',
    'Hit blue boosts and ride snow ramps. Jump striped logs and snowdrifts. Tap Jump in the air for a 360° speed boost. On ramps, tap twice for a 720°.',
    'Switch lanes · Jump',
    'sled',
  ],
  [
    'Fishing',
    'Water Nature',
    'Water',
    'tide2',
    60,
    950,
    'pts',
    'Tap a shoal. Wait for BITE, then hold to reel. Release on a tug, then hold again. Chain 3 catches for a Crown koi.',
    'Cast · Wait · Reel',
    'hold',
  ],
  [
    'Most Wanted',
    'Storm Cosmic',
    'Arcade',
    'dock',
    0,
    800,
    'metres',
    'Tap when the button lights up. Hide from patrols, drones and high lasers. Jump over dogs, gaps and low lasers. Three blue keys give a heart or shield.',
    'Tap left to hide · Right to jump',
    'pier',
  ],
  [
    'Rocket Rise',
    'Air Fire',
    'Sky',
    'orbit1',
    0,
    1000,
    'metres',
    'Catch fuel stars to stay airborne. Slip through laser gaps. Boost through rocks and satellites to smash them and save fuel.',
    'Steer · Boost',
    'rocket',
  ],
  [
    'Sea Sink',
    'Water Ice',
    'Water',
    'orbit2',
    0,
    900,
    'metres',
    'Catch air bubbles and blue jets. Sonar pulls bubbles in and clears sea creatures. Watch the current as you dive deeper.',
    'Steer · Sonar',
    'dive',
  ],
  [
    'Boat Race',
    'Water Storm',
    'Water',
    'tide3',
    45,
    1000,
    'metres',
    'Race through 24 gates in 45 seconds. Aim for the centre for turbo. Jump the striped barriers as they reach the boat.',
    'Steer · Jump',
    'speedboat',
  ],
  [
    'Egg Splash',
    'Nature Fire',
    'Arcade',
    'bay',
    0,
    800,
    'pts',
    'Drag to change angle and power. Tap Throw to launch. Break crates, pop balloons and knock the other crew overboard.',
    'Drag to aim · Tap Throw',
    'duel',
  ],
  [
    'Pet Dodge',
    'Cosmic Storm',
    'Arcade',
    'orbit3',
    0,
    40,
    'seconds',
    'Avoid the stars and slip through gaps in the laser walls. Dash through danger. Near misses and coins recharge your dash.',
    'Drag · Dash',
    'dodge',
  ],
].map(([name, types, group, scene, seconds, goal, unit, help, control, input], k) => ({
  k,
  name,
  types: types.split(' '),
  group,
  scene,
  seconds,
  goal,
  unit,
  help,
  control,
  input,
}));
export const games = adventures.map((a) => a.name);
export const tracks = adventures.map((a) => a.types);
export const validGame = (k) => Number.isInteger(k) && !!adventures[k] && adventures[k].group !== 'Retired';
export const activeAdventures = [
  adventures[0],
  adventures[10],
  ...adventures.filter((a) => a.k !== 0 && a.k !== 10 && validGame(a.k)),
];
export const pickupGame = (k) => isExpedition(k) || [0, 2, 3, 9, 10, 11, 12, 16].includes(k);
export const livesPerRun = 3;
// Keep the old gate counts and tenths of seconds separate from the new point records.
export const recordKey = (k) =>
  k === 11
    ? 'jettyPoints'
    : k === 16
      ? 'splashDuel'
      : k === 12
        ? 'pierDistance'
        : isExpedition(k)
          ? 'course' + k
          : k === 3
            ? 'lavaHeight'
            : k === 10
              ? 'sledRace'
              : k === 2
                ? 'reefPoints'
                : k === 0
                  ? 'railPoints'
                  : k === 9
                    ? 'surfPoints'
                    : k;
export const displayScore = (k, raw) => {
  const { unit, goal } = adventures[k];
  if (unit === 'pts') return raw.toLocaleString('en-US') + ' pts';
  if (k === 1) return raw + ' / 14';
  if (unit === 'seconds') return (raw / 10).toFixed(1) + ' s';
  if (k === 10 && raw >= goal) return ((2250 - raw + goal) / 50).toFixed(2) + ' s · Finish';
  if (unit === 'metres')
    return k === 15 && raw >= goal
      ? (45 - (raw - goal) / 10).toFixed(1) + ' s · Finish'
      : Math.floor(raw) + ' m';
  return raw + ' ' + (raw === 1 && unit.endsWith('s') ? unit.slice(0, -1) : unit);
};
export const medalScore = (k, raw) =>
  Math.min(14, Math.floor((14 * raw) / ((adventures[k].unit === 'seconds' ? 10 : 1) * adventures[k].goal)));
