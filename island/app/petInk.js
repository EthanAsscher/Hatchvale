import { P, E, g, both, star, gradient } from './vector.js';
const white = '#fffef8',
  night = '#241630',
  vanilla = '#fff2cc',
  coral = '#ff7e91',
  aqua = '#55ffff',
  lemon = '#fff490';
const move = (x, y, v, scale = 1, angle = 0) => g(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`, v);
const run = (name, parts) => g('', parts, name);
const pulse = (v) => run('packSpark', v);
const twinkle = (x, y, r, col = white) => move(x, y, pulse(star(0, 0, r, col)));
export { white, night, vanilla, coral, aqua, lemon, move, run, twinkle };
export function petInk(uid, ink) {
  const paint = (t) => 'url(#' + uid + t + ')';
  const skin = paint('a'),
    gold = paint('b'),
    milk = paint('m'),
    plane = paint('p');
  const path = (d, c = skin, w = 4.6) => P(d, c, ink, w),
    line = (d, c = ink, w = 3.5) => P(d, 'none', c, w),
    dot = (x, y, r, h, c = skin, w = 4) => E(x, y, r, h, c, ink, w),
    gem = (x, y, r, c) => move(x, y, path('M0 -17L13 0L0 17L-13 0Z', c, 3) + P('M0 -11L-7 0L0 4Z', white), r);
  const glint = (d) => line(d, '#ffffffad', 5);
  let defs = gradient(uid + 'm', [white, white, '#c0dffc'], 0.2);
  const ramp = (...c) => {
    defs += gradient(uid + 'p', c, 0.25);
  };
  const head = (d, lit = '', c = skin) => path(d, c, 5) + (lit ? glint(lit) : '');
  const spot = (x, y, c = coral) => E(x, y, 12, 6, c) + E(x - 3, y - 2, 3, 1.6, '#ffdfd9');
  const eye = (x, y, rx, ry, shine, style = '') => {
    const cat = style === 'cat',
      starry = style === 'star',
      narrow = style === 'slit';
    const surface = cat ? '#ffc353' : night;
    const open =
      E(0, 0, 19, 22, white, ink, 3.5) +
      E(1, 1, 17.7, 20.5, surface) +
      (cat ? E(1, 0, 5, 17, ink) : P('M-14 8Q0 18 16 5Q11 23 -4 20Q-12 18 -14 8', shine)) +
      (narrow ? E(0, 2, 3, 14, white) : starry ? star(0, -1, 16, lemon) : E(-5, -8, 6.8, 7.5, white)) +
      E(9, 6, 3.7, 3.7, white) +
      E(-8, 11, 1.8, 1.8, white);
    const shut = line('M-16 3Q0 -16 16 3', ink, 6);
    return g(
      `translate(${x} ${y}) scale(${rx / 20} ${ry / 23})`,
      (style === 'wink' ? shut : run('blink', open) + run('joy', shut)) +
        (style === 'lash' ? path('M-13 -13Q-20 -12 -24 -19Q-23 -7 -16 -4', ink, 2.5) : ''),
    );
  };
  const blush = (x, y, r, h, c, a = '') => both(eye(x, y, r, h, c, a) + spot(x - 13, y + h - 1));
  const nostrils = (x, y) => both(E(x, y, 2.5, 3.5, ink));
  const smile = (y, w = 1) => move(150, y, line('M-17 -2Q-9 8 0 0Q8 8 17 -2', ink, 3.7), w);
  const laugh = (x, y, r = 1) =>
    move(
      x,
      y,
      path('M-19 -6Q0 0 19 -6Q17 16 0 16Q-16 15 -19 -6Z', '#751939', 3.7) +
        P('M-12 8Q0 0 12 8Q1 19 -12 8', coral) +
        P('M-14 -3L-7 -2L-11 4Z', white),
      r,
    );
  const paw = (x, y, c = skin, z = 1, rot = 0) =>
    move(
      x,
      y,
      dot(0, 0, 20, 23, c) + line('M-6 20L-5 13M6 20L6 14', ink, 2.7) + E(-7, -10, 5, 3, '#fff5'),
      z,
      rot,
    );
  const heart = (x, y, c) =>
    move(
      x,
      y,
      path('M0 11Q-22 -4 -11 -11Q-5 -16 0 -9Q6 -16 12 -10Q20 -3 0 11Z', c, 2.6) + E(-7, -7, 3, 2, white),
    );
  const flow = (x, y, z = 1) =>
    move(
      x,
      y,
      [0, 72, 144, 216, 288].map((a) => g('rotate(' + a + ')', dot(0, -10, 8, 9, white, 2.5))).join('') +
        dot(0, 0, 7, 7, '#ffbe27', 2.5),
      z,
    );
  const boot = (x = 94, y = 265, c = skin) =>
    both(run('foot', dot(x, y, 28, 20, c) + line(`M${x - 14} ${y + 14}q-1 -6 2 -8m10 12l1 -9`, ink, 3)));
  const tufts = both(path('M111 159Q74 157 59 183L80 182L74 200Q92 200 113 186Z', milk));
  return {
    get defs() {
      return defs;
    },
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
  };
}
