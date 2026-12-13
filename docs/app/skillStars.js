// Each bit represents a separate feat. Rules are shared by the HUD and the server replay.
export const skills = {
  0: [
    ['Grind 3 bends', 'grinds', 3],
    ['Land 3 different tricks', 'variety', 3],
    ['Clear 21 obstacles in a row', 'longest', 21],
  ],
  2: [
    ['Find 4 pink shells', 'pearls', 4],
    ['Block a hazard just as you dash', 'parries', 1],
    ['Chain 24 pickups', 'longest', 24],
  ],
  3: [
    ['Skip a ledge with a double jump', 'skips', 1],
    ['Centre 8 landings in a row', 'longest', 8],
    ['Reach ledge 36', 'top', 36],
  ],
  4: [
    ['Fly through 10 rings', 'raw', 10],
    ['Centre 4 rings in a row', 'bullseyes', 4],
    ['Chain 25 rings', 'longest', 25],
  ],
  5: [
    ['Deliver 8 coconuts', 'raw', 8],
    ['Deliver a full basket of 6', 'biggest', 6],
    ['Deliver 18 before your first spill', 'cleanLoad', 18],
  ],
  6: [
    ['Collect 8 sparks', 'raw', 8],
    ['Jump 5 wheels', 'clears', 5],
    ['Chain 16 sparks', 'longest', 16],
  ],
  7: [
    ['Reach 4 planets', 'raw', 4],
    ['Score 8 bullseyes', 'perfect', 8],
    ['Reach all 12 without a miss', 'longest', 12],
  ],
  9: [
    ['Jump over 2 sharks', 'sharkJumps', 2],
    ['Land a double trick', 'doubles', 1],
    ['Take off after 1s in the barrel and land a trick', 'tubeTricks', 1],
  ],
  10: [
    ['Clear 3 logs', 'cleared', 3],
    ['Spin over 4 logs', 'spinClears', 4],
    ['Finish in 21s or less', 'raw', 2400],
  ],
  12: [
    ['Hide past 4 hazards', 'hides', 4],
    ['Collect 3 blue keys', 'keys', 3],
    ['Escape for 1,000 m', 'raw', 1000],
  ],
  13: [
    ['Reach 500 m', 'raw', 500],
    ['Smash 3 hazards using Boost', 'blocks', 3],
    ['Chain 15 fuel stars', 'longest', 15],
  ],
  14: [
    ['Dive 450 m', 'raw', 450],
    ['Clear 8 creatures with sonar', 'blocks', 8],
    ['Dive 1,500 m', 'raw', 1500],
  ],
  15: [
    ['Clear 8 gates', 'hits', 8],
    ['Jump all 7 barriers', 'clears', 7],
    ['Turbo through 18 gates', 'perfect', 18],
  ],
  11: [
    ['Chain 3 catches', 'combo', 3],
    ['Time 4 perfect hooks', 'perfect', 4],
    ['Land a Crown koi', 'crowns', 1],
  ],
  16: [
    ['Land 2 direct hits', 'direct', 2],
    ['Win a raft battle', 'victory', 1],
    ['Win with 2 hearts left or more', 'clean', 1],
  ],
  17: [
    ['Survive 12s', 'raw', 120],
    ['Graze 8 stars', 'grazes', 8],
    ['Survive 40s', 'raw', 400],
  ],
};
export const skillTotal = Object.keys(skills).length * 3;
export const skillMask = (k, state) =>
  skills[k]?.reduce(
    (bits, [, key, threshold], i) => ((state[key] || 0) >= threshold ? bits | (1 << i) : bits),
    0,
  ) || 0;
export const starCount = (mask) => (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
export const totalStars = (progress) =>
  Object.keys(skills).reduce((total, k) => total + starCount(progress?.[k]), 0);
export const stars = (mask, extra = '') =>
  '<span class="skillStars ' +
  extra +
  '" aria-label="' +
  starCount(mask) +
  ' of 3 stars">' +
  [1, 2, 4].map((x) => '<b class="' + (mask & x ? 'lit' : '') + '">★</b>').join('') +
  '</span>';

export const goalProgress = (k, s) => skills[k].map(([, field, n]) => Math.min(s[field] || 0, n));
export function skillList(k, mask, lit = 0, progress) {
  return skills[k]
    .map(([label, field, n], j) => {
      const earned = !!((1 << j) & mask),
        fresh = !!((1 << j) & lit);
      const a = progress?.[j] || 0,
        units = k === 17 && field === 'raw' ? 10 : 1;
      const counter =
        progress && !earned && n > 1 && (k !== 10 || field !== 'raw')
          ? '<span class="skillFraction">' + Math.floor(a / units) + '/' + n / units + '</span>'
          : '';
      return (
        '<div class="skillItem ' +
        (fresh ? 'fresh' : '') +
        '"><b aria-label="' +
        (earned ? 'Earned' : 'Unfinished') +
        '" class="' +
        (earned ? 'lit' : '') +
        '">★</b>' +
        label +
        counter +
        '</div>'
      );
    })
    .join('');
}
export const skillTips = {
  0: [
    'Hold duck while leaning into a bend to grind.',
    'In the air, use left or right to roll, down to tuck and jump to backflip. Mix moves for bigger combos.',
    'Lean through the bend. Your wheels lift at the red ends of the gauge. Ease off or counter-steer.',
  ],
  2: [
    'Follow the coin path to find pink shells.',
    'Dash just before contact for a perfect block.',
    'Keep the coin trail in sight. Save a dash for tight gaps.',
  ],
  3: [
    'Use your second jump at the top of the bounce.',
    'Aim for the middle of the next ledge as it moves.',
    'Use updrafts to get ahead. Land in the centre of a sunstone to slow the lava.',
  ],
  4: [
    'Take the gate first. You can miss a hoop and keep flying.',
    'Line up early, then coast through the centre.',
    'When a kite dives, get clear of its red target.',
  ],
  5: [
    'Run left to the bear to bank your basket.',
    'Move early as your basket gets heavier.',
    'Try smaller deliveries. Dodge the red rings before chasing the next coconut.',
  ],
  6: [
    'Head towards the next spark while it charges.',
    'Jump early enough to cross the wheel at your highest point.',
    'Move out of the red lane first. Sparks stay until collected.',
  ],
  7: [
    'Wait for the arrow to line up with the bright arc.',
    'Launch in the narrow gold part of the arc.',
    'Watch for the red asteroid arc and changes in spin.',
  ],
  9: [
    'Jump as the fin closes in on your board.',
    'Tap twice early in flight, with a pause between tricks.',
    'When the tube bonus reaches ×2, jump and tap again to spin.',
  ],
  10: [
    'Move into the marked lane early, then jump at the log.',
    'Tap again soon after jumping a log to spin.',
    'Tap twice in the air after a snow ramp to land a 720°.',
  ],
  12: [
    'Tap Hide when the purple button lights up. Your box lasts through the patrol.',
    'Jump when the green button lights up to catch blue keys. Three keys restore a heart or add a shield.',
    'Tap Hide in midair to drop quickly. Jump straight out of the box when a dog follows a light.',
  ],
  13: [
    'Chase the gold stars. Boost saves fuel.',
    'Boost just before impact to smash a rock or satellite.',
    'Aim for every star, even while boosting.',
  ],
  14: [
    'Steer into bubbles and blue jets to keep breathing.',
    'Wait for a cluster to get close before using sonar.',
    'Alternate sonar and steering. Catch the blue jets to dive faster.',
  ],
  15: [
    'Aim between the red and green buoys.',
    'Jump just before the striped bar reaches your bow.',
    'Cut through the middle of each gate for turbo.',
  ],
  11: [
    'Go for the little fish close to the pier to build a streak.',
    'Hook within 0.38 seconds of the big splash.',
    'Chain three catches and choose the golden shoal. Release on every tug.',
  ],
  16: [
    'Try a 40° arc. Add power into a headwind.',
    'Pop a balloon for a refill or a guard point.',
    'Use Bubble before the rival launches Comet.',
  ],
  17: [
    'Change direction after the warning lines appear.',
    'Skim past the edges of stars without dashing.',
    'Fly through gaps and save your dash for crossed paths.',
  ],
};
export function nextTip(k, mask) {
  const j = skills[k].findIndex((_, i) => !(mask & (1 << i)));
  return j === -1 ? 'Golden trail unlocked!' : skillTips[k][j];
}
