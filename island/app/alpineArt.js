// Shared vector paint for the mountain adventures. All artwork scales with the 16:9 playfield.
export const loop = (x, n) => ((x % n) + n) % n;
export const ink = '#202047',
  white = '#fffefa',
  gold = '#ffe660',
  ice = '#8dfdff';
export function blend(palette, t) {
  const part = Math.min(palette.length - 2, Math.floor(t)),
    u = Math.min(1, t - part);
  return palette[part].map((a, k) => {
    if (!u) return a;
    const b = palette[part + 1][k];
    return (
      'rgb(' +
      [1, 3, 5]
        .map((i) =>
          Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u),
        )
        .join(',') +
      ')'
    );
  });
}
export function gradient(c, y, h, ...colors) {
  const fill = c.createLinearGradient(0, y, 0, h);
  colors.forEach((v, i) => fill.addColorStop(i / (colors.length - 1), v));
  return fill;
}
const strokes = new Map();
export function path(c, d, fill, stroke = ink, width = 4) {
  if (!strokes.has(d)) strokes.set(d, new Path2D(d));
  const shape = strokes.get(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(shape);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(shape);
  }
}
export function light(c, x, y, r, hue) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hue);
  g.addColorStop(1, hue.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function coin(c, b, x, y, size, t) {
  const rx = 17 + 4 * Math.cos(t * 6);
  b.at(x, y, size, 0, () => {
    light(c, 0, 0, 42, '#ffc522a8');
    b.oval(-2, 3, rx, 22, '#df6210', '#6a3222', 3);
    b.oval(1, 0, rx, 22, '#ffbf25', '#a94a10', 3);
    b.oval(1, -1, rx - 4, 17, '#f28912', '#fff898', 3);
    b.star(1, -1, 14, '#fffb96', 5, 0, null);
    b.star(rx - 3, -16, 5 + 2 * Math.sin(t * 8), white, 4, 0.24, null);
  });
}
export function coinBank(ctx, b, s) {
  b.box(17, 16, 152, 53, '#181e48e8', 22, white, 3);
  coin(ctx, b, 48, 42, 0.8, 0);
  b.label(111, 45, s.loot + '/24', gold, 30);
}
export function sparks(f, x, y, age, color, calm) {
  if (calm || age > 22) return;
  for (let j = 0; j < 10; j++) {
    const a = j * 2.4,
      m = ((j % 4) + 2) * age;
    f.star(
      x + Math.sin(a) * m,
      y + Math.cos(a) * m - age * 3 + age * age * 0.14,
      9 - age * 0.36,
      color,
      j % 2 ? 4 : 5,
      a + age * 0.13,
      null,
    );
  }
}
export function pulse(events, n, ev) {
  while (events.length && n - events[0].n > 39) events.shift();
  if (ev) events.push({ ...ev, n });
}
