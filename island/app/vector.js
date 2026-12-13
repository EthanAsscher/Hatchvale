const svg = (bits, w = 32, h = w, c = '') =>
  `<svg class="${c}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${bits}</svg>`;
const P = (d, f = 'none', s = '', w = 3) =>
  `<path d="${d}" fill="${f}" ${s ? 'stroke="' + s + '" stroke-width="' + w + '"' : ''}/>`;
const E = (x, y, r, ry, f, s = '', w = 3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}" ${s ? 'stroke="' + s + '" stroke-width="' + w + '"' : ''}/>`;
const g = (move, stuff, c = '') => `<g transform="${move}" class="${c}">${stuff}</g>`;
const both = (x) => x + g('translate(300 0) scale(-1 1)', x);
const star = (x, y, r, col) =>
  g(
    'translate(' + x + ' ' + y + ') scale(' + r / 10 + ')',
    P('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10', col),
  );
const gradient = (id, colors, x = 0) =>
  `<linearGradient id="${id}" x1="0" x2="${x}" y1="0" y2="1">${colors.map((v, j) => `<stop offset="${j / (colors.length - 1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
export { svg, P, E, g, both, star, gradient };
