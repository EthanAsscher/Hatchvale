import { icon } from './art.js';
import { coconut, ringLayer } from './meadow.js';
const white = '#fff9dc',
  gold = '#ffbd2d',
  d = '#412538',
  blue = '#4ccfef',
  red = '#ff6257';
const art = (shapes) =>
  `<svg aria-hidden="true" viewBox="0 0 64 64" stroke="${d}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">${shapes}</svg>`;
const path = (p, c = 'none', s = d, w = 2.8) =>
  `<path d="${p}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
const dot = (x, y, r, c, s = d, w = 2.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" stroke="${s}" stroke-width="${w}" fill="${c}"/>`;
const star = (x, y, n, c) =>
  `<g transform="translate(${x} ${y})scale(${n})">${path('M0 -10L3 -4L10 -3L5 2L6 9L0 6L-6 9L-5 2L-10 -3L-3 -4Z', c, d, 2)}</g>`;
const stripe = (p, c = white, w = 3) => path(p, 'none', c, w);
export function beachIcon(k) {
  switch (k) {
    case 'Bag':
      return art(
        stripe('M21 28V16C21 1 43 1 43 16V29', d, 9) +
          stripe('M21 28V16C21 1 43 1 43 16V29', '#ffdf78', 4) +
          path('M11 20H51L60 52Q61 57 53 58H10Q4 58 5 52Z', '#ed6389') +
          path('M11 20H45L50 57H10Q5 57 5 53Z', '#ff9960') +
          stripe('M16 26L12 46', '#ffe3ac', 4) +
          stripe('M52 44L55 51', '#b93168', 3) +
          dot(29, 39, 13, white) +
          star(29, 39, 0.92, gold),
      );
    case 'Book':
      return art(
        path('M10 12L43 4L55 11V55L21 61Q10 60 10 52Z', '#a65341') +
          path('M18 15L52 9V52L19 57Q14 56 15 50V19Z', white) +
          path('M14 12L45 6Q50 6 53 10V45L18 51Q12 51 10 54V17Q10 13 14 12', '#27bfd3') +
          stripe('M19 15L48 10', '#7cfff5') +
          path('M45 47V60L40 56L35 61V49', red, d, 2) +
          path('M18 12V50', 'none', d, 2) +
          dot(36, 29, 13, '#ffe699') +
          star(36, 29, 0.9, gold),
      );
    case 'Paw':
      return art(
        path('M18 57C-7 53 15 27 29 26C44 23 71 52 47 58Q32 54 18 57Z', '#ffae4c') +
          path('M13 44Q28 24 38 34', 'none', '#ffde8e', 5) +
          path('M26 34Q32 39 38 34Q49 32 43 42L33 50Q30 52 21 42Q18 33 26 34Z', '#ff6967', d, 2) +
          [
            [10, 25],
            [23, 13],
            [41, 13],
            [54, 25],
          ]
            .map(([x, y]) => dot(x, y, 7, '#ffa638') + dot(x - 2, y - 2, 2, '#fff4ad', 'none'))
            .join(''),
      );
    case 'Egg':
      return art(
        path('M32 4C17 4 3 55 32 55S47 4 32 4Z', '#fff5cf') +
          dot(25, 26, 6, blue, d, 1.5) +
          dot(42, 32, 5, blue, d, 1.5) +
          dot(36, 16, 3, blue, d, 1.5) +
          stripe('M22 19L26 13', 'white') +
          path('M5 41L18 45L14 40Q31 46 49 40L45 46L59 41Q56 59 32 59T5 41Z', '#e19032') +
          stripe('M19 50Q26 54 38 52M42 51L51 47', '#ffde69', 3) +
          star(50, 15, 0.73, gold),
      );
    case 'Map':
      return art(
        path('M7 14L24 6L43 12L57 7L61 49L44 55L24 49L4 57Z', '#ffe096') +
          path('M24 6L22 50L44 55L43 12Z', '#ffbf5b', d, 1.7) +
          path('M11 41Q11 26 29 30Q47 32 49 19', 'none', d, 2.6).replace(
            '<path',
            '<path stroke-dasharray="3 5"',
          ) +
          stripe('M9 22L18 29M10 30L17 21', red, 4) +
          dot(46, 45, 15, gold) +
          dot(46, 45, 11, white, d, 1.5) +
          path('M52 36L49 47L40 54L43 43Z', red, d, 1.5),
      );
    case 'Rosette':
      return art(
        path('M18 31L8 58L20 54L26 62L33 35L40 62L46 54L57 58L46 30Z', '#df3873') +
          stripe('M21 40L17 50M43 40L47 50', '#ff93ac', 3) +
          path(
            'M23 7Q32 -4 41 7Q55 6 53 18Q64 27 53 35Q54 48 41 46Q32 57 23 46Q10 48 11 35Q0 27 11 18Q9 6 23 7Z',
            '#ff7296',
          ) +
          dot(32, 26, 17.5, gold) +
          dot(32, 25, 14, '#ffe58b', 'none') +
          stripe('M19 20Q22 13 30 12', '#fff7c3', 3) +
          path('M24 32Q32 18 40 32Q41 37 35 36Q32 35 29 36Q23 37 24 32Z', d, d, 1) +
          dot(23.5, 24, 2.8, d, 'none') +
          dot(32, 20, 3.2, d, 'none') +
          dot(40.5, 24, 2.8, d, 'none'),
      );
    case 'Trophy':
      return art(
        path('M15 10H5Q3 32 24 33M49 10H59Q61 32 40 33', 'none', d, 8) +
          stripe('M15 10H5Q3 32 24 33M49 10H59Q61 32 40 33', gold, 3) +
          path('M14 9H50Q50 35 37 38L36 44L44 49H20L28 44L27 38Q14 35 14 9Z', gold) +
          path('M12 6H52V12H12Z', '#ffea80') +
          stripe('M20 17L22 26', '#fff5ae') +
          path('M19 48H45L48 58H16Z', '#c66135') +
          stripe('M27 53H37', '#ffe874') +
          star(33, 23, 0.88, '#fff49b'),
      );
    case 'Shop':
      return art(
        path('M10 18H54V56H10Z', '#ffce78') +
          path('M4 25L13 7H51L60 25Z', red) +
          path('M15 25L22 7H29L26 25M38 25L36 7H44L49 25', white, d, 1.5) +
          path('M17 32H47V45H17Z', '#6b4241') +
          dot(25, 40, 5, '#9be249') +
          dot(36, 40, 6, red) +
          path('M7 45H57V51H7Z', '#ff9c47') +
          Array.from({ length: 5 }, (_, i) =>
            path('M' + (4 + i * 11.2) + ' 25q5.6 15 11.2 0Z', i % 2 ? white : red, d, 2),
          ).join(''),
      );
    case 'Coconut':
      return coconut();
    case 'Float':
      return art(
        path('M4 41Q32 32 60 41M9 53Q23 48 33 52T59 52', 'none', '#0485cd', 4) +
          `<svg x="1" y="9" width="62" height="47" viewBox="0 0 200 85">${ringLayer(false) + ringLayer(true)}</svg>`,
      );
    case 'Card':
      return art(
        path('M10 5H54V59H10Z', '#ffa946') +
          path('M16 11H48V43H16Z', '#fff3bb') +
          star(32, 27, 1.22, red) +
          stripe('M21 51H42', white, 4),
      );
    default:
      return icon(k, 42);
  }
}
