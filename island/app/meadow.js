import { landmark } from './landmarks.js';
import { decor } from './exchange.js';
import { drake } from './art.js';
const paint = (d, c, w = 3) => `<path d="${d}" fill="${c}" stroke="#442c44" stroke-width="${w}"/>`;
const oval = (x, y, r, h, c, w = 3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="#442c44" stroke-width="${w}"/>`;
const line = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const sun = (x, y, r, c) => oval(x, y, r, r, c);
const palette = ['#f75e68', '#ffd75e', '#41d6c7', '#8e80ef', '#ff88cb'];
const smallFlower = (x, y, j) =>
  `<g transform="translate(${x} ${y})">${Array.from({ length: 5 }, (_, i) => `<g transform="rotate(${i * 72})">${oval(0, -6, 5, 5, palette[j % 5], 1.5)}</g>`).join('')}${oval(0, 0, 4, 4, '#fff9ab', 1.5)}</g>`;
const rot = (n, fn) =>
  Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n})">${fn(i)}</g>`).join('');
const svg = (art, box = '0 0 200 170') =>
  `<svg viewBox="${box}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg>`;
export function prop(i) {
  if (i === null || i === undefined) return '';
  if (i < 2) {
    let wire = line('M0 0 Q200 102 400 0', '#513042', 3);
    for (let j = 0; j < 11; j++) {
      const a = (j + 1) / 12;
      const item =
        i === 0
          ? paint('M-14 0H14L0 32Z', palette[j % 5], 2.3) + line('M-8 5H7', '#ffffff94')
          : line('M0 0V12', '#392338', 2) +
            paint(
              'M0 7L6 17L17 20L9 28L10 40L0 34L-10 40L-9 28L-17 20L-6 17Z',
              j % 2 ? '#ffaf2c' : '#ffea59',
              2,
            ) +
            line('M-6 23L0 19', '#fff4ae');
      wire += `<g transform="translate(${400 * a} ${204 * a * (1 - a)}) rotate(${(0.5 - a) * 56})"><g class="chime" style="animation-delay:${-j * 0.31}s">${item}</g></g>`;
    }
    return svg(wire, '-2 -4 404 110');
  }
  const jetty = [4, 5, 8].includes(i)
    ? oval(100, 174, 104, 9, '#20668845', 0) +
      line('M1 176h36M169 177h29', '#eeffff', 3) +
      paint('M21 147v26q9 6 18 0v-26M161 147v26q9 6 18 0v-26', '#a15a40') +
      paint('M2 146v11q98 18 196 0v-11Z', '#bc6843') +
      paint('M19 130q81 -8 162 0l17 16q-96 17-196 0Z', '#ffcb83') +
      line('M38 135l-11 14M71 133l-6 20M100 131v21M129 133l6 20M162 135l11 14', '#b66d44', 2) +
      line('M10 149q88 13 180 0', '#fff3ad', 2)
    : '';
  const grass = jetty + oval(100, 148, 91, 15, '#244c5533', 0);
  if (i >= 6) return beachDecor(i, grass);
  let art = '';
  if (i === 2) {
    art =
      paint('M11 115Q12 155 101 155T189 115Z', '#8071bc') +
      oval(100, 115, 89, 24, '#e9dffc') +
      oval(100, 116, 79, 18, '#49cdf8', 2) +
      line('M35 120Q54 131 88 130M139 127L155 124', '#c4ffff', 4) +
      paint('M80 64Q95 100 66 116Q100 131 134 116Q105 100 120 64Z', '#a49ad6') +
      paint('M47 61Q57 100 100 95Q143 98 153 61Z', '#9986cc') +
      oval(100, 61, 53, 14, '#dddafa') +
      oval(100, 61, 44, 9, '#36d8f5', 1.4);
    const water =
      'M101 56C98 16 56 18 58 46M102 55C99 23 137 11 141 46M95 69Q68 60 53 115M112 68Q138 67 145 111';
    art +=
      line(water, '#1679be', 9) +
      line(water, '#71f7ff', 5) +
      `<g class="drops">${[52, 65, 130, 147].map((x, j) => oval(x, j % 2 ? 16 : 25, 3, 5, '#a4faff', 1)).join('')}</g>` +
      paint('M101 27L108 39L122 42L112 52L114 66L101 58L88 66L90 52L80 42L94 39Z', '#ffd649');
  } else if (i === 3) {
    art =
      line('M45 103H16M51 88V47M157 96V43', '#532c39', 8) +
      paint('M33 88H181L164 133H46Z', '#ee9252') +
      line('M47 107H163', '#ffc678', 6);
    for (let j = 0; j < 10; j++) {
      const x = 40 + j * 14;
      art += line('M' + x + ' 91l6 -20', '#41924c', 7) + smallFlower(x, j % 2 ? 68 : 77, j);
    }
    art += line('M32 91H180', '#51253d', 9) + line('M32 90H180', '#ffdf91', 4);
    for (let j = 0; j < 6; j++)
      art += paint(
        `M${44 + 20 * j} 18h20l${(j - 2) * 7} 26q-13 24 -27 0Z`,
        j % 2 ? '#fff9db' : '#ff6979',
        2.4,
      );
    for (const x of [62, 151])
      art += sun(x, 137, 21, '#8a543a') + sun(x, 137, 14, '#fbd988') + sun(x, 137, 6, '#d98b35');
  } else {
    const mill = i === 5;
    art =
      paint(
        mill ? 'M59 145L74 55H126L141 145Q100 155 59 145Z' : 'M30 77H170V143Q100 159 30 143Z',
        '#ffe5a6',
      ) +
      line(mill ? 'M68 129L78 61' : 'M39 131V75', '#fffadd', 8) +
      paint('M82 147V121A18 18 0 0 1 118 121V147Z', '#a36151') +
      sun(109, 131, 3, '#ffc444');
    if (mill) {
      art +=
        paint('M58 57Q71 16 100 12Q132 19 142 57Q100 65 58 57Z', '#55bcdf') +
        `<g transform="translate(100 67)"><g class="spinning">${rot(4, () => paint('M-3 -6V-69L22 -67L16 -24L5 -17L5 -6Z', '#fff9d4', 2.5) + line('M2 -56H17M2 -44H14M2 -32H11', '#de9f61'))}</g>${sun(0, 0, 12, '#ffa34b')}</g>`;
    } else {
      art +=
        paint('M126 52V18H151V69Z', '#b47557') +
        paint(
          'M14 84Q38 32 101 14Q157 29 186 84Q160 98 137 85Q118 99 100 85Q78 99 59 85Q39 101 14 84Z',
          '#e85672',
        ) +
        line('M30 76Q46 47 86 32', '#ff9fa3', 7) +
        oval(100, 57, 16, 16, '#aefbff') +
        line('M100 42V72M86 57H114', '#754151', 3);
      for (const x of [55, 145]) art += sun(x, 115, 13, '#91e3eb') + line('M' + x + ' 102V128', '#714854');
    }
    art += [31, 48, 62, 141, 157, 170].map((x, j) => smallFlower(x, j % 2 ? 137 : 146, j + 3)).join('');
  }
  return svg(grass + art);
}
export function furnishings(base, live = false, focus = -1) {
  return base
    .filter((k) => k != null && decor[k])
    .map((k) => {
      const tag = live ? 'button' : 'div';
      const action = live
        ? `data-a="toy:${k}" title="${decor[k][0]}" aria-label="Play at ${decor[k][0]}"`
        : '';
      return `<${tag} ${action} class="islandProp item${k} ${k === focus ? 'lookHere' : ''}">${prop(k)}</${tag}>`;
    })
    .join('');
}
export function pit(p, working = true, level = 1) {
  const tool = svg(
    paint('M117 30L155 141Q150 152 139 148L101 38Z', '#d8894a', 5) +
      paint('M47 89Q65 10 181 24Q141 37 115 48L102 53Q78 62 47 89Z', '#acc5dd', 5) +
      line('M72 58L101 41L137 32', '#f3fcff', 5),
  );
  return `<div class="pit ${p && working ? 'working' : ''}">${landmark('mine', level)}${p ? `<div class="digger">${drake(p.k, p.l, p.hat)}</div><div class="pick">${tool}</div><div class="strike">✦</div>` : ''}</div>`;
}

function beachDecor(i, grass) {
  let art = '';
  if (i === 6) {
    art =
      line('M101 20L81 145', '#45273b', 11) +
      line('M101 20L81 145', '#f5aa54', 6) +
      paint(
        'M8 58Q85 -39 192 84Q178 103 158 82Q139 100 116 73Q98 94 76 68Q56 89 38 62Q19 76 8 58Z',
        '#ff645c',
      ) +
      paint(
        'M38 62Q71 17 108 17Q93 17 76 68Q56 89 38 62Z M116 73Q117 23 108 17Q145 32 158 82Q139 100 116 73Z',
        '#fff9dc',
        2,
      ) +
      line('M12 57Q77 48 186 82', '#923b4666', 3) +
      sun(107, 14, 6, '#ffdc5c') +
      line('M53 144L145 114M137 143L66 122', '#473043', 9) +
      line('M53 144L145 114M137 143L66 122', '#ffb961', 4) +
      paint('M33 80L91 84L117 113H165L153 127H58Z', '#45cdea') +
      paint('M50 83L66 84L89 124L76 125Z M83 85H91L117 113H165L160 119H105Z', '#f5fff7', 0) +
      line('M33 80L58 127H154', '#532c3c', 6) +
      line('M33 80L58 127H154', '#ffc674', 3) +
      oval(143, 135, 15, 13, '#86c736') +
      oval(143, 129, 15, 6, '#ffe286', 2) +
      line('M143 128L148 111L159 111', '#43253a', 5) +
      line('M143 128L148 111L159 111', '#fff8eb', 2);
  } else if (i === 7) {
    const tower = (x, y, s) =>
      `<g transform="translate(${x} ${y}) scale(${s})">` +
      paint('M-29 0L-22 -64H22L29 0Q0 13 -29 0Z', '#eaa14a') +
      paint('M-29 -80H-15V-70H-7V-80H7V-70H15V-80H29V-55Q0 -49 -29 -55Z', '#ffdc77') +
      paint('M-7 -23V-36Q0 -50 7 -36V-23Z', '#b96038', 2) +
      line('M-16 -45L-18 -14', '#ffe393', 5) +
      '</g>';
    art =
      line('M100 62V9', '#612d31', 5) +
      paint('M101 10L147 19L101 34Z', '#fa5665') +
      tower(100, 107, 0.94) +
      paint('M45 97H153V150H45Z', '#ffc35b') +
      paint('M83 149V127Q99 99 117 127V149Z', '#93472e') +
      tower(49, 143, 0.79) +
      tower(151, 143, 0.79) +
      smallFlower(66, 148, 0) +
      smallFlower(148, 143, 3);
  } else {
    art =
      paint('M40 57H161V146H40Z', '#f3af5f') +
      paint('M51 70H150V104H51Z', '#704149') +
      line('M55 124H146M55 137H147', '#c17646') +
      paint(
        'M21 85Q35 36 102 14Q172 30 182 85Q163 79 153 71Q138 84 126 72Q113 83 99 73Q84 84 74 72Q54 86 48 74Z',
        '#ffc150',
      ) +
      line('M55 65L84 33M94 66L100 31M143 65L116 34', '#fff088', 6) +
      paint('M45 99H158V112H45Z', '#fa6969') +
      `<g transform="rotate(17 165 100)">` +
      paint('M164 153Q128 72 162 37Q202 73 181 153Z', '#33dfdf') +
      line('M160 53L173 151', '#fff9b7', 6) +
      '</g>' +
      smallFlower(53, 80, 0) +
      smallFlower(131, 76, 3);
  }
  return svg(grass + art);
}
const toy = (s) => svg(s, '0 0 100 100');
export function ball() {
  return toy(
    sun(50, 50, 45, '#fff7db', 4) +
      paint(
        'M40 32Q58 3 83 21Q60 -3 30 10Q24 21 40 32M40 34Q4 47 10 69Q3 57 6 41Q11 28 40 34M40 33Q86 36 84 79Q96 66 94 47Q79 30 40 33',
        '#ff5262',
        0,
      ) +
      paint(
        'M39 32Q66 74 39 93Q56 98 72 89Q82 66 39 32M40 33Q39 18 58 6Q42 3 30 10Q25 21 40 33M39 32Q11 27 7 39Q12 20 30 10Z',
        '#2fc9eb',
        0,
      ) +
      paint('M40 33Q32 74 16 79L29 90Q49 71 40 33M40 33Q69 5 86 24Q91 30 94 46Q71 26 40 33', '#ffbe21', 0) +
      paint('M7 59Q31 92 66 78Q86 71 94 45Q95 89 56 95Q15 96 7 59', '#69448030', 0) +
      oval(39, 32, 9, 7, '#fffdee', 1.5) +
      line('M23 27Q26 21 34 18', '#fff', 6),
  );
}
export function coconut() {
  return toy(
    line('M7 8L33 12L46 47', '#4b2935', 8) +
      line('M7 8L33 12L46 47', '#ff7085', 4) +
      paint('M14 41Q36 22 80 37Q102 61 82 83Q54 102 21 83Q1 68 14 41Z', '#91d63f', 4) +
      paint('M11 62Q32 92 65 74Q83 65 83 42Q106 86 60 89Q19 95 11 62', '#4faf45', 0) +
      line('M23 53L22 61', '#edffab', 6) +
      oval(48, 41, 35, 11, '#fff3c6') +
      oval(49, 40, 20, 5, '#b3723d', 1.7) +
      line('M36 21L44 41', '#4b2935', 7) +
      line('M36 21L44 41', '#ff7085', 3) +
      paint('M59 35Q51 15 71 6Q85 20 59 35M61 36Q78 11 94 26Q87 42 61 36Z', '#1ec48c', 2.5) +
      smallFlower(71, 38, 0),
  );
}
export function floatToy(front) {
  return svg(ringLayer(front), '0 -5 200 85');
}
export function ringLayer(front) {
  return front
    ? paint('M7 24C27 51 172 51 193 24Q205 74 100 73Q-3 74 7 24Z', '#ffe04b', 4) +
        paint('M8 34Q26 61 103 60Q176 60 192 33Q184 70 103 71Q15 71 8 34Z', '#ffa52c', 0) +
        paint('M35 38L52 41L47 67L30 61Z M142 42L162 38L171 61L155 67Z', '#fff7e4', 0) +
        line('M75 49H118', '#fff8ad', 5) +
        sun(170, 18, 19, '#ffdd47') +
        sun(163, 14, 3, '#332034', 1) +
        oval(149, 22, 10, 5, '#ff8936', 2) +
        oval(173, 25, 5, 3, '#fe924e', 0)
    : oval(100, 31, 93, 27, '#ffbe36', 4) + oval(100, 31, 72, 15, '#fb884b', 3);
}
export function sea() {
  const glints = [
    [36, 32],
    [52, 36],
    [61, 41],
    [45, 45],
    [57, 29],
    [33, 41],
    [64, 34],
    [48, 31],
    [40, 38],
    [53, 43],
    [27, 44],
    [16, 41],
    [90, 43],
    [86, 37],
    [79, 47],
    [8, 43],
  ];
  return (
    '<div class="seaFX">' +
    glints
      .map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--lag:${-i * 0.7}s;--gl:${(i % 3) + 1}"></i>`)
      .join('') +
    '<div class="surf">' +
    svg(
      '<path d="M0 20 Q40 42 91 32T222 28T349 24T467 19T573 26T685 26" stroke="#fff" fill="none" stroke-width="7"/>',
      '0 0 680 45',
    ) +
    '</div></div>'
  );
}
