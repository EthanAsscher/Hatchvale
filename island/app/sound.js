let ctx,
  main,
  music,
  arcadeBus,
  fx,
  timer,
  when,
  step = 0;
export const audio = { music: true, fx: true, ambience: true, haptics: true, musicLevel: 80, fxLevel: 85 };
const level = (n) => Math.min(100, Math.max(0, Math.round(n)));
try {
  const saved = JSON.parse(localStorage.getItem('valeAudio')) || {};
  for (const key of Object.keys(audio)) {
    const n = saved[key];
    if (typeof audio[key] === 'boolean' && typeof n === 'boolean') audio[key] = n;
    if (key.endsWith('Level') && Number.isFinite(n)) audio[key] = level(n);
  }
} catch {}
let lastBuzz = -Infinity,
  motor;
export function activeController(pad) {
  motor = pad?.vibrationActuator;
}
export function buzz(pattern) {
  try {
    if (!pattern) {
      motor?.reset?.()?.catch?.(() => {});
      navigator.vibrate?.(0);
      return;
    }
    if (
      !audio.haptics ||
      document.hidden ||
      document.body.classList.contains('calm') ||
      navigator.userActivation?.hasBeenActive === false
    )
      return;
    const time = performance.now();
    if (time - lastBuzz < (Array.isArray(pattern) ? 45 : 110)) return;
    lastBuzz = time;
    if (motor?.playEffect && document.body.classList.contains('usingPad')) {
      const length = Array.isArray(pattern) ? pattern.reduce((a, b) => a + b, 0) : pattern;
      const duration = Math.min(150, Math.max(length, 30));
      motor
        .playEffect('dual-rumble', {
          duration,
          startDelay: 0,
          weakMagnitude: Math.min(0.7, length / 100),
          strongMagnitude: length > 40 ? 0.32 : 0,
        })
        .catch(() => {});
    } else navigator.vibrate?.(pattern);
  } catch {}
}
// A seamless bed of surf. Two swell periods meet at the loop boundary.
let shore,
  habitat = 0;
export function islandSound(index) {
  if (habitat === index) return;
  habitat = index;
  volume();
}
function shoreline() {
  const len = Math.round(ctx.sampleRate * 8);
  const buffer = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let side = 0; side < 2; side++) {
    const d = buffer.getChannelData(side);
    let water = 0;
    for (let j = 0; j < len; j++) {
      const angle = (j / len) * 2 * Math.PI;
      const crest = 0.5 - 0.5 * Math.cos(angle * 2 + Math.sin(angle) * 0.6 + side * 0.1);
      water += 0.09 * (2 * Math.random() - 1 - water);
      d[j] = water * (0.18 + 0.82 * crest ** 2) * Math.min(1, j / 400, (len - j - 1) / 400);
    }
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  shore = ctx.createGain();
  shore.gain.value = 0;
  const wind = ctx.createBiquadFilter();
  wind.type = 'lowpass';
  wind.Q.value = 0.2;
  shore.filterNode = wind;
  src.connect(wind).connect(shore).connect(main);
  src.start();
}
function tone(midi, dur, vol, offset = 0, type = 'sine', bus = fx, attack = 0.012, glide = 0) {
  if (!ctx || !bus) return;
  const t = ctx.currentTime + offset,
    f = 440 * 2 ** ((midi - 69) / 12),
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (glide) o.frequency.exponentialRampToValueAtTime(f * 2 ** (glide / 12), t + dur * 0.65);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + dur + 0.04);
}
const chords = [
  [50, 57, 62, 66, 69],
  [47, 54, 59, 62, 66],
  [43, 50, 59, 62, 66],
  [45, 52, 57, 61, 64],
  [50, 57, 61, 66, 69],
  [42, 49, 57, 61, 66],
  [43, 50, 55, 59, 62],
  [45, 52, 57, 62, 64],
];
const air = [
  [78, 0, 81, 0, 83, 81, 78, 0],
  [76, 0, 74, 0, 0, 69, 71, 0],
  [74, 0, 78, 81, 0, 78, 76, 0],
  [73, 0, 0, 0, 0, 0, 0, 0],
  [81, 0, 83, 0, 85, 83, 81, 78],
  [76, 0, 78, 0, 0, 0, 74, 0],
  [71, 0, 74, 78, 0, 74, 76, 0],
  [74, 0, 0, 0, 0, 0, 0, 0],
];
let gameTrack = -1,
  beat = 0,
  playAt = 0,
  rest = false,
  rush = 0;
// A syncopated two-bar call & response over an eight-bar bass cycle.
const marimba = [
  [76, 0, 79, 81, 0, 79, 76, 0],
  [0, 72, 74, 0, 76, 0, 0, 0],
  [77, 0, 81, 84, 0, 81, 79, 0],
  [0, 76, 72, 0, 74, 0, 0, 0],
  [79, 0, 83, 84, 0, 88, 84, 0],
  [81, 0, 76, 0, 79, 0, 72, 74],
  [77, 0, 81, 0, 0, 79, 76, 0],
  [74, 71, 0, 67, 0, 71, 72, 0],
];
const roots = [48, 45, 41, 43, 48, 45, 41, 43];
function shaker(at, duration, freq, level, bus) {
  const count = Math.ceil(duration * ctx.sampleRate),
    buf = ctx.createBuffer(1, count, ctx.sampleRate),
    data = buf.getChannelData(0);
  for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / count) ** 4;
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    g = ctx.createGain();
  source.buffer = buf;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  g.gain.value = level;
  source.connect(filter).connect(g).connect(bus);
  source.start(ctx.currentTime + at);
}
// Cloud Glider. The same eight bars grow from airy bells into a driving final flight.
const skyChords = [
  [50, 57, 62, 66, 69],
  [49, 57, 61, 64, 69],
  [47, 54, 59, 62, 66],
  [43, 50, 55, 59, 62],
  [50, 57, 62, 66, 69],
  [52, 59, 64, 67, 71],
  [43, 50, 55, 59, 62],
  [45, 52, 57, 61, 64],
];
const windSong = [
  [78, 0, 81, 0, 86, 0, 85, 81],
  [76, 0, 73, 0, 76, 81, 0, 0],
  [78, 0, 74, 78, 83, 0, 81, 78],
  [79, 0, 0, 0, 74, 0, 71, 0],
  [74, 76, 78, 0, 81, 0, 86, 0],
  [88, 0, 86, 83, 79, 0, 76, 0],
  [79, 0, 83, 0, 86, 0, 83, 79],
  [81, 0, 76, 0, 73, 76, 81, 0],
];
function skyMusic(i, bar, t) {
  const chord = skyChords[bar],
    bpm = [102, 118, 138][rush],
    unit = 30 / bpm;
  if (i === 0) {
    for (const note of chord) tone(note, unit * 8.3, 0.05, t, 'sine', arcadeBus, 0.16);
    tone(chord[0] - 12, unit * 4, 0.16, t, 'triangle', arcadeBus, 0.04);
  }
  const m = windSong[bar][i];
  if (m) {
    const len = windSong[bar][(i + 1) % 8] ? unit : unit * 1.96;
    tone(m, len + 0.12, 0.103, t, 'sine', arcadeBus, 0.03);
    tone(m + 12, 0.23, 0.024, t, 'triangle', arcadeBus, 0.005);
    tone(m, len, 0.032, t + unit * 0.74, 'sine', arcadeBus, 0.05);
  }
  if (i % 2 || rush)
    tone(chord[[0, 2, 1, 3, 2, 4, 3, 1][i]] + 12, 0.33, 0.05, t, 'triangle', arcadeBus, 0.005);
  if (rush > 0 && (i === 0 || i === 4 || i === 7)) tone(55, 0.24, 0.14, t, 'sine', arcadeBus, 0.003, -19);
  if (rush === 2) {
    shaker(t, 0.12, i % 4 === 2 ? 1150 : 8300, i % 4 === 2 ? 0.1 : 0.074, arcadeBus);
    if (i === 3 || i === 6) tone(chord[0] - 12, 0.33, 0.13, t, 'triangle', arcadeBus, 0.025);
  }
  return unit;
}
// Rail Riot. A plucked minor-key riff with a second answer on the upper
// octave. The bass follows the rails and the percussion builds in each shaft.
const railRiff = [
  [76, 0, 79, 83, 0, 79, 76, 0],
  [71, 74, 76, 0, 0, 71, 74, 0],
  [72, 0, 76, 79, 0, 83, 81, 79],
  [78, 0, 74, 0, 69, 71, 74, 0],
  [76, 83, 0, 86, 0, 83, 79, 76],
  [74, 0, 71, 74, 0, 79, 78, 0],
  [76, 0, 72, 76, 81, 0, 79, 76],
  [75, 78, 83, 0, 78, 0, 75, 0],
];
function mineMusic(i, b, t) {
  const pulse = 30 / [117, 131, 148][rush],
    root = [40, 43, 36, 38, 40, 43, 45, 35][b];
  const m = railRiff[b][i];
  if (i === 0 || i === 3 || i === 4 || i === 6) {
    const bass = root + (i === 3 ? 7 : i === 6 ? 12 : 0);
    tone(bass, pulse * 1.5, 0.154, t, 'triangle', arcadeBus, 0.006);
    tone(bass + 12, pulse * 0.7, 0.045, t, 'sine', arcadeBus, 0.004);
  }
  if (m) {
    tone(m, pulse * 1.36, 0.092, t, 'triangle', arcadeBus, 0.009);
    tone(m + 12, pulse * 0.8, 0.029, t, 'sine', arcadeBus, 0.003);
    tone(m + 19, pulse * 0.51, 0.015, t, 'sine', arcadeBus, 0.002, -0.3);
    if (i % 2 === 0) tone(m, pulse, 0.029, t + pulse * 1.5, 'triangle', arcadeBus, 0.015);
  }
  if (i === 0 || i === 4 || (i === 7 && rush)) tone(53, 0.24, 0.18, t, 'sine', arcadeBus, 0.003, -21);
  if (i % 4 === 2) {
    shaker(t, 0.16, 1700, 0.16, arcadeBus);
    tone(61, 0.1, 0.082, t, 'triangle', arcadeBus, 0.002, -5);
  }
  if (i % 2 || rush) shaker(t, 0.064, 6200, 0.077, arcadeBus);
  if (rush && i % 2) {
    for (const diff of [12, 19, 24]) tone(root + diff, 0.11, 0.035, t, 'triangle', arcadeBus, 0.004);
  }
  if (rush === 2) {
    shaker(t + pulse / 2, 0.062, 8200, 0.063, arcadeBus);
    if (i === 5 || i === 7) tone(root + 31, 0.18, 0.058, t + pulse / 2, 'sine', arcadeBus, 0.002);
  }
  return pulse + (i % 2 ? -0.008 : 0.008);
}
// Surfing: bright offbeat guitar chords, syncopated bass and a high echo.
const beachHook = [
  [81, 0, 78, 76, 0, 73, 76, 0],
  [78, 0, 81, 0, 85, 81, 0, 78],
  [76, 0, 0, 74, 0, 69, 71, 74],
  [76, 0, 71, 0, 68, 0, 71, 0],
  [81, 0, 85, 88, 0, 85, 81, 0],
  [78, 0, 81, 0, 78, 76, 0, 73],
  [74, 0, 78, 81, 83, 0, 81, 78],
  [76, 0, 71, 76, 0, 80, 81, 0],
];
function beachMusic(i, b, t) {
  const unit = 30 / [109, 123, 139][rush];
  const root = [45, 42, 38, 40][b % 4];
  if (i === 0 || i === 3 || i === 4 || i === 7)
    tone(root + (i === 3 ? 7 : i === 7 ? 12 : 0), unit * 1.52, 0.14, t, 'sine', arcadeBus, 0.011);
  if (i % 2)
    for (const [j, interval] of [12, b % 4 === 1 ? 15 : 16, 19, 24].entries()) {
      tone(root + interval, 0.17, 0.047, t + 0.009 * j, 'triangle', arcadeBus, 0.005);
    }
  const note = beachHook[b][i];
  if (note) {
    tone(note, 0.38, 0.094, t, 'triangle', arcadeBus, 0.016, -0.11);
    tone(note + 12, 0.17, 0.031, t, 'sine', arcadeBus, 0.008);
    tone(note, 0.35, 0.032, t + unit * 1.46, 'triangle', arcadeBus, 0.02);
  }
  if (i % 4 === 0 || (rush && i === 3)) tone(53, 0.23, 0.16, t, 'sine', arcadeBus, 0.003, -18);
  if (i % 4 === 2) {
    tone(69, 0.112, 0.062, t, 'triangle', arcadeBus, 0.003, -5);
    shaker(t, 0.12, 2200, 0.103, arcadeBus);
  }
  if (i % 2 || rush) shaker(t, 0.1, 7500, 0.071, arcadeBus);
  if (rush === 2 && i % 2 === 0) tone(root + 24, 0.093, 0.059, t + unit / 2, 'triangle', arcadeBus, 0.005, 8);
  if (i === 0) shaker(t, 1.75, 740, 0.054, arcadeBus);
  return unit;
}
// A lilting glass-and-marimba phrase turns into a fast sonar ostinato in the caves.
function reefMusic(i, b, t) {
  const root = [45, 41, 48, 43, 45, 41, 38, 40][b];
  const chord = [3, 7, 10].map((note, j) => note + ([1, 2, 3, 5, 7].includes(b) && j === 0 ? 1 : 0));
  const unit = 30 / [100, 116, 134][rush],
    bus = arcadeBus;
  if (i === 0) {
    for (const d of [0, ...chord]) tone(root + d + 12, unit * 8, 0.039, t, 'sine', bus, 0.16);
    shaker(t, unit * 6, 670, 0.043, bus);
  }
  if (i === 0 || i === 5 || (i === 3 && rush)) {
    tone(root + (i === 3 ? 7 : 0) - 12, 0.45, 0.174, t, 'sine', bus, 0.021);
    tone(45, 0.13, 0.092, t, 'sine', bus, 0.003, -14);
  }
  const riff = [
    [0, 7, 12, 15, 19, 15, 12, 7],
    [12, 7, 4, 7, 12, 14, 16, 19],
    [19, 16, 12, 16, 19, 24, 19, 16],
    [14, 16, 19, 14, 12, 7, 12, 14],
  ][b % 4];
  const note = root + 12 + riff[i];
  if (i % 2 === 0 || i === 5 || (rush > 0 && i === 3) || rush === 2) {
    tone(note, 0.35, 0.079, t, 'sine', bus, 0.005);
    tone(note + 12, 0.11, 0.037, t, 'triangle', bus, 0.006);
    tone(note + 7, 0.34, 0.023, t + unit * 1.48, 'sine', bus, 0.025);
  }
  if (i === 2 || i === 6) {
    shaker(t, 0.12, 1820, 0.074, bus);
    tone(61, 0.08, 0.058, t, 'triangle', bus, 0.004, -5);
  }
  if (i % 2) shaker(t, 0.064, 6400, 0.043 + 0.01 * rush, bus);
  if (rush === 2 && i === 0) tone(root + 36, 1.2, 0.036, t, 'sine', bus, 0.062, 3);
  return unit + (i % 2 ? -0.014 : 0.014);
}
// These scores use independent motifs and envelopes. The clock advances only during play.
const bells = [
  [74, 78, 81, 0, 86, 85, 81, 0],
  [83, 81, 78, 74, 76, 78, 0, 0],
  [79, 83, 86, 90, 88, 86, 83, 0],
  [81, 85, 88, 0, 85, 81, 76, 0],
  [78, 81, 86, 0, 90, 88, 86, 81],
  [83, 86, 90, 0, 86, 83, 78, 76],
  [79, 83, 86, 0, 88, 86, 81, 79],
  [81, 0, 76, 78, 81, 85, 86, 0],
];
function sledMusic(i, b, t) {
  const root = [50, 47, 43, 45][b % 4],
    unit = 30 / [126, 140, 153][rush],
    note = bells[b][i],
    bus = arcadeBus;
  if (i % 4 === 0 || (i === 7 && rush)) {
    tone(root - 12 + (i === 4 ? 7 : 0), 0.31, 0.165, t, 'triangle', bus, 0.007);
    tone(51, 0.126, 0.123, t, 'sine', bus, 0.003, -17);
  }
  if (i % 4 === 2)
    for (const j of [0, 7, b % 4 === 1 ? 3 : 4]) tone(root + 12 + j, 0.16, 0.075, t, 'triangle', bus, 0.003);
  if (note) {
    tone(note, 0.27, 0.098, t, 'sine', bus, 0.006);
    tone(note + 12, 0.19, 0.031, t, 'triangle', bus, 0.003);
    if (rush) tone(note - 12, 0.16, 0.042, t + unit * 0.28, 'triangle', bus, 0.01);
  }
  if (i % 2 || rush === 2) {
    shaker(t, 0.131, 8900, 0.078, bus);
    tone(100 + (i % 2), 0.066, 0.021, t, 'sine', bus, 0.003, -1);
  }
  if (rush === 2 && i % 2 === 0)
    tone(root + 24 + (i === 4 ? 9 : 7), 0.125, 0.047, t + unit * 0.5, 'sine', bus);
  return unit + (i % 2 ? -0.019 : 0.019);
}
function lavaMusic(i, b, t) {
  const root = [45, 45, 41, 43, 45, 48, 41, 40][b],
    unit = 30 / [111, 129, 151][rush],
    bus = arcadeBus;
  const m = [0, 12, 7, 15, 19, 12, 7, 10][i] + ([2, 3, 5, 6, 7].includes(b) && i === 3 ? 1 : 0);
  if (i === 0 || i === 3 || i === 6 || (rush === 2 && i === 5)) {
    tone(root - 12 + (i === 6 ? 7 : 0), 0.43, 0.19, t, 'sine', bus, 0.005);
    tone(48, 0.21, 0.138, t, 'triangle', bus, 0.003, -21);
  }
  if (i === 0) for (const j of [0, 7, 12]) tone(root + j, unit * 7.9, 0.046, t, 'triangle', bus, 0.083);
  if (i % 2 === 0 || i === 3 || rush) {
    tone(root + m + 12, 0.28, 0.078, t, 'triangle', bus, 0.005);
    tone(root + m + 24, 0.11, 0.03, t, 'sine', bus, 0.003, -2);
  }
  if (i === 2 || i === 6) {
    shaker(t, 0.14, 1560, 0.135, bus);
    tone(63, 0.145, 0.091, t, 'sine', bus, 0.005, -10);
  }
  if (rush && i % 2) shaker(t, 0.09, 4900, 0.128, bus);
  if (rush === 2 || i === 7)
    tone(root + 24 + (i % 2 ? 7 : 0), 0.114, 0.049, t + unit * 0.52, 'sine', bus, 0.004, 2);
  return unit;
}
// Each course has its own eight-bar progression, melody, bass rhythm and instrumentation.
const themes = {
  6: [132, [45, 45, 41, 43, 45, 48, 40, 43], [12, 0, 19, 15, 12, 10, 0, 7], [0, 3, 4, 7]],
  7: [94, [48, 52, 53, 55, 57, 55, 53, 50], [16, 19, 24, 0, 19, 0, 14, 12], [0, 4]],
  13: [141, [43, 46, 48, 50, 43, 46, 53, 50], [12, 19, 24, 27, 24, 19, 15, 19], [0, 2, 4, 6]],
  14: [78, [50, 48, 46, 45, 43, 45, 48, 45], [19, 0, 15, 0, 12, 22, 19, 0], [0, 5]],
  15: [119, [48, 45, 41, 43, 48, 52, 53, 55], [16, 0, 19, 21, 0, 19, 12, 14], [0, 3, 6]],
  17: [146, [42, 42, 45, 40, 42, 49, 47, 45], [24, 19, 0, 15, 24, 0, 27, 22], [0, 2, 3, 6]],
};
function courseScore(k, i, b, t) {
  const [bpm, base, melody, drum] = themes[k],
    r = base[b],
    bus = arcadeBus;
  const water = k === 14,
    quiet = water || k === 7,
    rhythm = k === 6 || k === 17;
  const step = 30 / (bpm + rush * (quiet ? 7 : 11));
  if (!i) for (const n of [0, 7, 12]) tone(r + n, step * 7.2, quiet ? 0.04 : 0.023, t, 'sine', bus, 0.12);
  if (drum.includes(i)) {
    tone(r - 12 + (i === 6 ? 7 : 0), step * 1.94, 0.15, t, 'sine', bus, 0.009);
    if (!quiet) tone(k === 6 ? 51 : 45, 0.17, 0.128, t, 'triangle', bus, 0.003, -20);
  }
  if (i === 2 || i === 6) {
    shaker(t, quiet ? 0.23 : 0.13, quiet ? 2450 : rhythm ? 1700 : 5000, quiet ? 0.043 : 0.116, bus);
    if (rhythm) tone(68, 0.09, 0.062, t, 'triangle', bus, 0.003, -15);
  }
  if (!quiet && (i % 2 || rush === 2)) shaker(t, 0.063, 7200, 0.076, bus);
  const m = melody[(i + (b === 3 || b === 7 ? 4 : 0)) % 8];
  if (m) {
    const pitch = r + m + (b === 7 && i > 5 ? -5 : 0);
    tone(
      pitch,
      step * (quiet ? 2.15 : 1.08),
      0.098,
      t,
      quiet || k === 15 ? 'sine' : 'triangle',
      bus,
      water ? 0.06 : 0.006,
    );
    if (quiet) tone(pitch + 12, step * 1.66, 0.037, t + step * 0.51, 'sine', bus, 0.01, water ? 1 : 0);
    if (k === 15) tone(pitch + 7, 0.115, 0.043, t + 0.016, 'triangle', bus, 0.003, -1);
    if (k === 6 || k === 17) tone(pitch - 12, 0.09, 0.027, t, 'square', bus, 0.004);
  }
  if (rush > 0 && (i % 2 === 1 || rush === 2)) {
    tone(
      r + [12, 19, 24, 19][(i + b) % 4],
      step * 0.67,
      0.043,
      t + step * 0.52,
      'triangle',
      bus,
      0.004,
      k === 13 ? 4 : 0,
    );
  }
  return step + ([7, 14, 15].includes(k) ? (i % 2 ? -0.024 : 0.024) : 0);
}
// Syncopated minor bass line, muted plucks and harbour bells. The same motif
// keeps playing as the docks change, with an extra layer in each district.
function pierMusic(i, b, t) {
  const bus = arcadeBus,
    unit = 30 / (112 + 10 * rush);
  const root = [38, 38, 34, 36, 38, 41, 36, 33][b];
  const low = [0, null, 12, 7, null, 0, 10, 12][i];
  if (low !== null) {
    tone(root + low, 0.235, 0.125, t, 'triangle', bus, 0.005, -0.32);
    tone(root + low + 12, 0.091, 0.026, t, 'sine', bus, 0.002);
  }
  const hook = [
    [24, 0, 27, 29, 0, 31, 0, 29],
    [0, 22, 0, 24, 0, 0, 19, 0],
    [0, 28, 0, 26, 28, 0, 31, 0],
    [0, 26, 0, 24, 0, 19, 0, 0],
    [24, 0, 27, 29, 0, 34, 0, 31],
    [0, 26, 28, 0, 0, 24, 0, 0],
    [0, 24, 28, 0, 31, 0, 26, 0],
    [0, 31, 0, 28, 0, 24, 28, 0],
  ][b][i];
  if (hook) {
    tone(root + hook, 0.29, 0.075, t, 'triangle', bus, 0.007, -0.18);
    tone(root + hook + 12, 0.19, 0.032, t, 'sine', bus, 0.002);
    tone(root + hook, 0.32, 0.019, t + unit * 1.5, 'sine', bus, 0.017);
  }
  if (i === 0 || i === 4 || (rush >= 2 && i === 3)) tone(46, 0.22, 0.151, t, 'sine', bus, 0.002, -17);
  if (i === 2 || i === 6) {
    shaker(t, 0.105, 2050, 0.111, bus);
    tone(58, 0.076, 0.052, t, 'triangle', bus, 0.002, -11);
  }
  if (i % 2 || rush > 1) shaker(t, 0.062, 6650, 0.055, bus);
  if (rush && i === 0) for (const v of [12, 19, 26]) tone(root + v, unit * 7, 0.023, t, 'sine', bus, 0.23);
  if (rush >= 2 && i % 2 === 0) tone(root + 19, 0.092, 0.043, t + unit * 0.52, 'triangle', bus, 0.002);
  if (rush === 3 && (i === 7 || i === 1)) shaker(t + 0.5 * unit, 0.053, 4070, 0.07, bus);
  return unit;
}
const notes = {
  eggPrize: [76, 79, 84, 91],
  eggSplit: [68, 75, 82],
  eggTurn: [74, 79],
  eggWin: [67, 72, 76, 79, 84, 88, 91],
  bayStart: [60, 67, 72, 76, 79],
  pierRecord: [69, 74, 77, 81, 86],
  dockKey: [83, 88, 95],
  pierShield: [74, 81, 86, 90, 93],
  pierZone: [62, 69, 74, 77],
  token: [79, 86],
  orbitWin: [71, 78, 83],
  arcReady: [76],
  sunGem: [72, 79, 84, 88, 91],
  peakVault: [74, 78, 85],
  overtake: [66, 71, 78],
  skySkim: [79, 86],
  reefSkim: [77, 81],
  newRegion: [62, 69, 76],
  clean: [71, 76],
  buoy: [74, 78],
  turbo: [66, 73, 78],
  routeWin: [67, 71, 74, 79, 86],
  goalBell: [76, 83, 88, 95],
  repairArc: [69, 76, 81],
  graze: [84, 91],
  laserWarn: [61, 61, 68],
  boomWarn: [72, 79],
  sparkGet: [83, 88],
  fuelGet: [68, 75],
  wakeJump: [74, 81, 86],
};
const sweeps = {
  dockHop: [53, 17, 0.195],
  pierSweep: [62, 8, 0.31],
  shieldPop: [87, -19, 0.32],
  burn: [44, 24, 0.49],
  blink: [94, -24, 0.19],
  vault: [54, 19, 0.23],
  launchArc: [71, 21, 0.35],
  thunder: [48, -24, 0.39],
  chargeUp: [59, 12, 0.34],
  impactArc: [59, -23, 0.29],
  splashHit: [52, -14, 0.27],
  lostOrbit: [82, -31, 0.47],
  ping: [89, -2, 0.34],
  bubblePop: [67, 11, 0.12],
  breath: [60, 14, 0.2],
  current: [68, 17, 0.29],
  crush: [50, -10, 0.21],
};
// A call and response between steel pans and muted guitar over a skanking
// offbeat. More percussion enters in round three and on the final heart.
// A soft eight-note ostinato over eight chords, with extra plucked
// counterpoint at dusk and a higher bell response after moonrise.
function jettyMusic(i, b, t) {
  const gap = 30 / (86 + 7 * rush),
    bus = arcadeBus;
  const root = [50, 47, 43, 45, 50, 47, 43, 45][b];
  const third = root === 47 ? 3 : 4;
  const notes = [0, 7, 12 + third, 7, 14, 7, 12 + third, 7];
  const melody = [
    [78, 0, 0, 81, 0, 78, 76, 0],
    [74, 0, 0, 0, 71, 0, 0, 0],
    [71, 0, 74, 0, 79, 0, 78, 0],
    [76, 0, 0, 0, 0, 0, 73, 0],
    [74, 0, 78, 0, 81, 0, 85, 0],
    [83, 0, 0, 81, 0, 78, 0, 0],
    [79, 0, 78, 0, 74, 0, 71, 0],
    [73, 0, 76, 0, 0, 0, 0, 0],
  ][b][i];
  const pluck = (pitch, when, vol) => {
    tone(pitch, 0.68, vol, when, 'sine', bus, 0.006, -0.15);
    tone(pitch + 12, 0.25, vol * 0.45, when, 'triangle', bus, 0.004);
    tone(pitch + 19, 0.126, vol * 0.26, when, 'sine', bus, 0.002);
  };
  pluck(root + notes[i], t, 0.048);
  if (i % 4 === 0) tone(root - 12 + (i ? 7 : 0), 0.94, 0.088, t, 'sine', bus, 0.055);
  if (melody) {
    pluck(melody, t, 0.069);
    tone(melody, 0.53, 0.017, t + 0.5, 'sine', bus, 0.035);
    if (rush === 2 && !(i % 3)) pluck(melody + 12, t + 0.18, 0.026);
  }
  if (rush && i % 2) pluck(root + 12 + third, t + 0.17, 0.021);
  if (!i) shaker(t, 0.74, 460, 0.084, bus);
  if (i % 4 === 2) shaker(t, 0.115, 3950, 0.043, bus);
  return gap;
}
function bayMusic(i, bar, t) {
  const bus = arcadeBus,
    unit = 30 / (108 + rush * 9);
  const root = [48, 45, 41, 43, 48, 45, 41, 43][bar];
  const chord = bar % 4 === 1 ? [0, 3, 7] : [0, 4, 7];
  const line = [
    [76, 0, 79, 81, 0, 79, 76, 0],
    [72, 0, 0, 76, 0, 69, 0, 0],
    [69, 72, 0, 74, 0, 76, 77, 0],
    [0, 74, 0, 71, 0, 67, 69, 71],
    [72, 76, 0, 79, 81, 0, 84, 0],
    [0, 81, 0, 76, 0, 72, 69, 0],
    [77, 0, 76, 0, 72, 0, 69, 72],
    [74, 0, 0, 71, 0, 69, 67, 0],
  ][bar][i];
  const half = unit * 0.52;
  if (line) {
    tone(line, 0.31, 0.066, t, 'sine', bus, 0.003, -0.22);
    tone(line + 12, 0.175, 0.034, t, 'sine', bus, 0.003, 0.11);
    tone(line + 19, 0.068, 0.016, t, 'triangle', bus, 0.003);
    tone(line, 0.22, 0.013, t + unit * 1.5, 'sine', bus, 0.009);
  }
  if (i % 2 === 1)
    for (const [j, offset] of chord.entries())
      tone(root + 12 + offset, 0.117, 0.041, t + 0.012 * j, 'triangle', bus, 0.003, -0.12);
  if ([0, 3, 4, 6].includes(i)) {
    const bass = root - 12 + (i === 3 ? 7 : i === 6 ? 12 : 0);
    tone(bass, 0.32, 0.155, t, 'triangle', bus, 0.007, -0.18);
    tone(bass + 12, 0.15, 0.039, t, 'sine', bus, 0.003);
  }
  if (i % 4 === 0 || (rush === 2 && i === 7)) tone(49, 0.19, 0.162, t, 'sine', bus, 0.002, -19);
  if (i % 4 === 2) {
    shaker(t, 0.089, 2380, 0.134, bus);
    tone(53, 0.105, 0.055, t, 'triangle', bus, 0.002, -7);
  }
  if (i % 2 || rush) shaker(t + half, 0.07, 6710, 0.061, bus);
  if (rush && [1, 4, 7].includes(i)) {
    tone(i === 4 ? 57 : 62, 0.126, 0.054, t + half, 'sine', bus, 0.004, -3);
    shaker(t + half, 0.065, 980, 0.088, bus);
  }
  if (rush === 2 && i % 2 === 0) tone(80, 0.066, 0.033, t + half, 'triangle', bus, 0.004, -3);
  return unit;
}
function arcadeScore() {
  if (rest || !audio.music) return;
  const tropics = gameTrack === 5;
  if (playAt < ctx.currentTime) playAt = ctx.currentTime + 0.04;
  while (playAt < ctx.currentTime + 0.25) {
    const i = beat % 8,
      b = (beat >> 3) % 8,
      x = beat % 128 >= 64,
      offset = tropics ? 0 : (gameTrack % 3) * 2 - 5;
    const t = Math.max(0, playAt - ctx.currentTime),
      chord = roots[b] + offset;
    if (gameTrack === 11) {
      playAt += jettyMusic(i, b, t);
      beat++;
      continue;
    }
    if (gameTrack === 16) {
      playAt += bayMusic(i, b, t);
      beat++;
      continue;
    }
    if (gameTrack === 12) {
      playAt += pierMusic(i, b, t);
      beat++;
      continue;
    }
    if (themes[gameTrack]) {
      playAt += courseScore(gameTrack, i, b, t);
      beat++;
      continue;
    }
    if (gameTrack === 10 || gameTrack === 3) {
      playAt += (gameTrack === 10 ? sledMusic : lavaMusic)(i, b, t);
      beat++;
      continue;
    }
    if (gameTrack === 2) {
      playAt += reefMusic(i, b, t);
      beat++;
      continue;
    }
    if (gameTrack === 9) {
      playAt += beachMusic(i, b, t);
      beat++;
      continue;
    }
    if (gameTrack === 0) {
      playAt += mineMusic(i, b, t);
      beat++;
      continue;
    }
    if (gameTrack === 4) {
      playAt += skyMusic(i, b, t);
      beat++;
      continue;
    }
    if (i === 0 || i === 3 || i === 6)
      tone(chord + (i === 3 ? 7 : 0) - 12, 0.38, 0.19, t, 'sine', arcadeBus, 0.012);
    if (tropics) {
      shaker(t, 0.075, i % 2 ? 9500 : 6100, i % 2 ? 0.13 : 0.06, arcadeBus);
      if ([0, 4, 7].includes(i)) tone(i === 7 ? 65 : 52, 0.16, 0.16, t, 'sine', arcadeBus, 0.003, -14);
      if ([2, 6].includes(i)) {
        shaker(t, 0.09, 1350, 0.085, arcadeBus);
        tone(75, 0.09, 0.046, t, 'triangle', arcadeBus, 0.002, -9);
      }
      if (i === 1 || i === 5)
        for (const d of [12, 19, 24]) tone(chord + d, 0.17, 0.039, t, 'triangle', arcadeBus, 0.005);
    } else if (i % 2 === 0) tone(51, 0.17, 0.13, t, 'sine', arcadeBus, 0.003, -15);
    const m = marimba[b][i];
    if (m && (!x || i % 2 === 0 || b === 7)) {
      const n = m + offset - (x ? 12 : 0);
      tone(n, 0.37, 0.116, t, tropics ? 'sine' : 'triangle', arcadeBus, 0.005);
      tone(n + 12, 0.2, 0.041, t + 0.001, 'sine', arcadeBus, 0.002);
      tone(n + 19, 0.09, 0.018, t + 0.002, 'sine', arcadeBus, 0.002);
    }
    beat++;
    playAt += 30 / (tropics ? 108 + 12 * rush : 117) + (i % 2 ? -0.012 : 0.012);
  }
}
export function adventureMusic(k, paused = false, phase = 0) {
  const changed = gameTrack !== k;
  if (changed) {
    gameTrack = k;
    beat = 0;
  }
  rest = paused;
  rush = phase;
  if (!ctx) return;
  if (changed || paused) {
    playAt = ctx.currentTime + 0.03;
    when = ctx.currentTime + 0.04;
  }
  volume();
  if (k >= 0) arcadeScore();
}
function score() {
  if (ctx.state !== 'running' || !audio.music || !audio.musicLevel) return;
  if (gameTrack >= 0) return arcadeScore();
  if (when < ctx.currentTime) when = ctx.currentTime + 0.06;
  while (when < ctx.currentTime + 0.45) {
    const t = when - ctx.currentTime,
      j = step % 8,
      b = Math.floor(step / 8) % 8,
      c = chords[b],
      v = Math.floor(step / 64) % 4;
    if (j === 0) {
      for (let n of c.slice(0, 4)) tone(n, 4.4, 0.062, t, 'sine', music, 0.38);
      tone(c[0] - 12, 3.3, 0.105, t, 'sine', music, 0.18);
    }
    const note = c[[1, 2, 3, 4, 3, 2, 4, 3][j]] + (v === 2 ? 12 : 0);
    if ((j !== 7 && v !== 3) || j % 2 === 0) {
      tone(note, 1.1, j % 2 ? 0.045 : 0.068, t, 'triangle', music, 0.022);
      tone(note + 12, 1.7, 0.019, t, 'sine', music, 0.01);
    }
    let m = air[(b + (v === 2 ? 4 : 0)) % 8][j];
    if (m && v !== 1) {
      if (v === 3) m -= 12;
      tone(m, 1.8, 0.063, t, 'sine', music, 0.075);
      tone(m + 0.04, 1.95, 0.023, t, 'triangle', music, 0.12);
      tone(m, 1.3, 0.014, t + 0.51, 'sine', music, 0.09);
    }
    when += 0.37 + (j % 2 ? -0.022 : 0.022);
    step++;
  }
}
export function unlock() {
  const Sound = window.AudioContext || window.webkitAudioContext;
  if (!Sound) return;
  if (!ctx) {
    try {
      ctx = new Sound({ latencyHint: 'interactive' });
    } catch {
      return;
    }
    main = ctx.createGain();
    music = ctx.createGain();
    arcadeBus = ctx.createGain();
    arcadeBus.connect(main);
    fx = ctx.createGain();
    main.gain.value = 0.62;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -9;
    limiter.knee.value = 7;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.18;
    main.connect(limiter).connect(ctx.destination);
    music.connect(main);
    fx.connect(main);
    const rev = ctx.createConvolver(),
      imp = ctx.createBuffer(2, ctx.sampleRate * 1.6, ctx.sampleRate);
    for (let i = 0; i < 2; i++) {
      let d = imp.getChannelData(i);
      for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * (1 - j / d.length) ** 3;
    }
    rev.buffer = imp;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    music.connect(rev).connect(wet).connect(main);
    when = ctx.currentTime + 0.05;
    volume();
    timer = setInterval(score, 120);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) buzz(0);
      (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
    });
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  return ctx;
}
function volume() {
  if (ctx) {
    const m = audio.music ? audio.musicLevel / 100 : 0,
      f = audio.fx ? audio.fxLevel / 100 : 0;
    const coast = audio.ambience && gameTrack < 0 ? f * ([0.094, 0.053, 0.043, 0.047][habitat] ?? 0.094) : 0;
    if (coast && !shore) shoreline();
    if (shore) {
      shore.gain.setTargetAtTime(coast, ctx.currentTime, 0.23);
      shore.filterNode.frequency.setTargetAtTime(
        [5200, 2400, 530, 1350][habitat] || 5200,
        ctx.currentTime,
        0.3,
      );
    }
    music.gain.setTargetAtTime(gameTrack < 0 ? m * 0.62 : 0, ctx.currentTime, 0.075);
    arcadeBus.gain.setTargetAtTime(gameTrack >= 0 && !rest ? m * 0.76 : 0, ctx.currentTime, 0.045);
    fx.gain.setTargetAtTime(f * 0.9, ctx.currentTime, 0.02);
  }
}
function saveMix() {
  volume();
  try {
    localStorage.setItem('valeAudio', JSON.stringify(audio));
  } catch {}
}
export function mix(key, value) {
  if (!['music', 'fx'].includes(key) || !Number.isFinite(value)) return;
  audio[key + 'Level'] = level(value);
  audio[key] = value > 0;
  saveMix();
}
export function toggle(key) {
  if (!Object.hasOwn(audio, key) || typeof audio[key] !== 'boolean') return;
  audio[key] = !audio[key];
  if (audio[key] && audio[key + 'Level'] === 0) audio[key + 'Level'] = 80;
  if (key === 'haptics') buzz(audio.haptics ? [18, 36, 14] : 0);
  saveMix();
}
export function countdown(n) {
  play(n ? 'raceTick' : 'raceGo', n);
  if (!n) buzz(22);
}
export function play(k = 'tap', up = 0) {
  if (!ctx || !audio.fx || !audio.fxLevel || document.hidden) return;
  if (k === 'searchPing') {
    const pitch = up > 3 ? 69 : 76 - up;
    tone(pitch, 0.22, 0.044, 0, 'sine', fx, 0.004, 1);
    return tone(pitch + 12, 0.18, 0.02, 0.085);
  }
  if (k === 'matchFound') {
    shaker(0, 0.24, 3700, 0.05, fx);
    return [62, 69, 74, 78, 81].forEach((pitch,i) =>
      tone(pitch, 0.29, 0.07, i * 0.049, 'triangle'));
  }
  if (k === 'notice') {
    tone(74, 0.16, 0.074);
    return tone(81, 0.25, 0.055, 0.08);
  }
  if (k === 'raceTick') {
    tone(77 - up * 2, 0.115, 0.135, 0, 'triangle', fx, 0.004);
    return tone(89 - up * 2, 0.08, 0.044);
  }
  if (k === 'raceGo') {
    shaker(0, 0.19, 4600, 0.072, fx);
    return [69, 76, 81].forEach((p, i) => tone(p, 0.37, 0.093, i * 0.028, 'triangle'));
  }
  if (k === 'newBest') {
    return [74, 78, 81, 86].forEach((p, i) => {
      tone(p, 0.32, 0.102, i * 0.054);
      tone(p + 12, 0.21, 0.031, i * 0.054);
    });
  }
  if (k === 'castLine') {
    shaker(0, 0.22, 2600, 0.14, fx);
    return tone(71, 0.21, 0.074, 0, 'sine', fx, 0.009, -14);
  }
  if (k === 'plop' || k === 'nibble') {
    const big = k === 'plop';
    if (big) shaker(0, 0.17, 1100, 0.16, fx);
    tone(big ? 47 : 68, 0.1, big ? 0.14 : 0.077, 0, 'sine', fx, 0.004, 12);
    return tone(big ? 58 : 74, 0.092, 0.062, 0.07, 'sine', fx, 0.003, 7);
  }
  if (k === 'biteFish') {
    shaker(0, 0.23, 1600, 0.215, fx);
    return [71, 83, 86].forEach((p, i) => tone(p, 0.21, 0.128, i * 0.055, 'sine', fx, 0.003, 1));
  }
  if (k === 'setLine') {
    shaker(0, 0.076, 2000, 0.12, fx);
    return tone(up ? 81 : 72, 0.15, 0.12, 0, 'triangle', fx, 0.003, 5);
  }
  if (k === 'reel') {
    shaker(0, 0.032, 2400, 0.09, fx);
    return tone(53 + up, 0.047, 0.059, 0, 'triangle', fx, 0.004, 2);
  }
  if (k === 'tug') {
    shaker(0.02, 0.18, 640, 0.12, fx);
    return [0, 0.08].forEach((d) => tone(44, 0.19, 0.13, d, 'triangle', fx, 0.03, -7));
  }
  if (k === 'lineSnap') {
    shaker(0, 0.104, 4400, 0.19, fx);
    return tone(72, 0.31, 0.11, 0, 'triangle', fx, 0.005, -27);
  }
  if (['tide', 'royal', 'landFish'].includes(k)) {
    if (k === 'landFish') shaker(0, 0.32, 1250, 0.18, fx);
    const notes =
      k === 'tide' ? [74, 81] : k === 'royal' || up === 4 ? [66, 69, 74, 78, 81, 86, 90] : [74, 78, 81, 86];
    return notes.forEach((p, i) => {
      tone(p, 0.5, 0.1, i * 0.083, 'sine', fx, 0.004);
      tone(p + 12, 0.23, 0.035, i * 0.083, 'sine', fx, 0.004);
    });
  }
  if (k === 'eggFly') {
    shaker(0, 0.26, 1200, 0.15, fx);
    tone(55, 0.205, 0.112, 0, 'triangle', fx, 0.004, 16);
    tone(78, 0.42, 0.042, 0.112, 'sine', fx, 0.04, -11);
    if (up === 3) for (let i = 0; i < 9; i++) shaker(i * 0.07, 0.183, 735 + i * 141, 0.129, fx);
    return;
  }
  if (k === 'eggSwap') {
    tone(65 + up * 4, 0.142, 0.084, 0, 'sine', fx, 0.004, 5);
    return;
  }
  if (k === 'eggDip' || k === 'eggHit') {
    const dip = k === 'eggDip';
    for (let i = 0; i < (dip ? 9 : 5); i++) {
      shaker(i * 0.037, 0.197, (dip ? 780 : 1560) + i * 235, 0.151, fx);
      tone(61 + (i % 3) * 7, 0.137, 0.043, i * 0.049, 'sine', fx, 0.009, dip ? 11 : -12);
    }
    tone(dip ? 47 : 56, 0.233, 0.17, 0, 'triangle', fx, 0.002, -15);
    if (!dip) tone(74 + up * 3, 0.192, 0.059, 0.103, 'sine', fx, 0.004, 5);
    return;
  }
  if (k === 'eggBlock' || k === 'eggCrate') {
    for (let i = 0; i < 4; i++) {
      if (k === 'eggBlock') tone(84 - i * 5, 0.273, 0.076, 0.045 * i, 'sine', fx, 0.004, 6);
      else {
        shaker(i * 0.049, 0.131, 1030 + i * 170, 0.18, fx);
        tone(64 - i * 4, 0.162, 0.086, i * 0.05, 'triangle', fx, 0.004, -8);
      }
    }
    return;
  }
  if (k === 'pierBark') {
    for (const at of [0, 0.206]) {
      shaker(at, 0.147, 757, 0.175, fx);
      tone(54, 0.164, 0.112, at, 'sawtooth', fx, 0.013, -10);
      tone(61, 0.108, 0.07, at, 'triangle', fx, 0.008, -9);
    }
    return;
  }
  if (k === 'dockAlarm' || k === 'pierWhistle' || k === 'pierLaser') {
    const alarm = k === 'dockAlarm',
      laser = k === 'pierLaser';
    if (alarm) shaker(0, 0.19, 940, 0.182, fx);
    for (const j of [0, 1]) {
      const note = alarm ? 62 : laser ? 78 : 87;
      tone(
        note - (alarm ? j * 5 : j * 2),
        laser ? 0.108 : 0.17,
        alarm ? 0.113 : 0.041,
        j * (laser ? 0.108 : 0.145),
        alarm ? 'triangle' : 'sine',
        fx,
        0.012,
        laser ? -6 : j ? -3 : 4,
      );
    }
    return;
  }
  if (['dockLand', 'boxFold', 'pierCreak'].includes(k)) {
    const creak = k === 'pierCreak',
      fold = k === 'boxFold';
    for (const j of fold || creak ? [0, 1] : [0]) {
      const at = j * (creak ? 0.12 : 0.064);
      shaker(at, 0.093, creak ? 1300 : 710, fold ? 0.162 : 0.09, fx);
      tone(
        (creak ? 63 : 50) + j * 3,
        creak ? 0.17 : 0.108,
        creak ? 0.047 : 0.075,
        at,
        'triangle',
        fx,
        0.004,
        creak ? 5 : -9,
      );
    }
    return;
  }
  if (k === 'pierPrompt' || k === 'dockClear') {
    const cue = k === 'pierPrompt';
    tone(
      cue ? (up ? 69 : 78) : 74 + (up % 5),
      0.102,
      cue ? 0.052 : 0.032,
      0,
      'sine',
      fx,
      0.002,
      cue && up ? -3 : 2,
    );
    if (!cue && up % 5 === 0) tone(86, 0.23, 0.045, 0.076, 'sine', fx, 0.008);
    return;
  }
  if (k === 'dockPulse') {
    for (const t of [0, 0.16]) tone(41, 0.168, 0.11, t, 'sine', fx, 0.003, -6);
    return;
  }
  if (k === 'thunder') {
    shaker(0, 0.083, 4230, 0.115, fx);
    shaker(0.018, 0.46, 510, 0.26, fx);
    shaker(0.16, 0.52, 236, 0.13, fx);
    tone(48, 0.41, 0.134, 0, 'triangle', fx, 0.004, -25);
    return tone(38, 0.5, 0.11, 0.137, 'sine', fx, 0.024, -14);
  }
  if (k === 'roofLand' || k === 'skid' || k === 'reefKick' || k === 'powerDrop') {
    const hard = k === 'roofLand',
      long = k === 'powerDrop',
      dip = k === 'reefKick';
    shaker(0, long ? 0.49 : hard ? 0.077 : 0.145, dip ? 479 : hard ? 1430 : 2110, long ? 0.157 : 0.092, fx);
    if (long) tone(72, 0.26, 0.081, 0.075, 'sine', fx, 0.018, 12);
    return tone(
      hard ? 51 : dip ? 56 : 63,
      hard ? 0.115 : long ? 0.38 : 0.14,
      hard ? 0.104 : 0.045,
      0,
      'sine',
      fx,
      0.006,
      hard ? -20 : dip ? 9 : long ? 15 : -6,
    );
  }
  if (k === 'rollIn' || k === 'quickWheel' || k === 'skyDive') {
    const pitch = k === 'skyDive' ? 80 : k === 'quickWheel' ? 66 : 53;
    shaker(0, 0.32, 790, 0.084, fx);
    for (const a of [0, 0.115, 0.23])
      tone(pitch + a * 36, 0.118, 0.064, a, 'triangle', fx, 0.009, k === 'skyDive' ? -16 : 5);
    return;
  }
  if (['tipAlarm', 'lavaAlert', 'boltTick', 'skyWarn'].includes(k)) {
    const pitch = { tipAlarm: 71, lavaAlert: 52, boltTick: 88, skyWarn: 64 }[k];
    for (const a of [0, 0.116]) tone(pitch + a * 25, 0.085, 0.076, a, 'triangle', fx, 0.004, -4);
    return;
  }
  if (notes[k]) {
    const pace = k === 'token' ? 0.034 : k === 'routeWin' || k === 'goalBell' ? 0.088 : 0.055;
    notes[k].forEach((n, j) =>
      tone(n + (k === 'token' ? Math.min(up % 5, 4) : 0), pace * 3.3, 0.072, j * pace, 'sine', fx, 0.006),
    );
    if (k === 'turbo' || k === 'wakeJump') shaker(0.02, 0.21, 1450, 0.135, fx);
    return;
  }
  if (sweeps[k]) {
    const [pitch, glide, time] = sweeps[k];
    tone(pitch, time, 0.115, 0, pitch > 60 ? 'sine' : 'triangle', fx, 0.004, glide);
    if (['thunder', 'burn', 'impactArc', 'splashHit', 'crush', 'blink'].includes(k))
      shaker(0, time, k === 'thunder' ? 470 : k === 'splashHit' ? 1580 : 3190, 0.225, fx);
    if (k === 'ping' || k === 'breath') tone(pitch + 4, time, 0.052, 0.137, 'sine', fx, 0.004, glide);
    return;
  }
  if (k === 'emberCoin' || k === 'snowCoin') {
    const n = (k === 'emberCoin' ? 76 : 81) + [0, 2, 4, 7, 9, 12][(up - 1) % 6];
    tone(n, 0.16, 0.087, 0, 'sine', fx, 0.005, 1);
    tone(n + 7, 0.23, 0.065, 0.042, 'sine', fx, 0.005);
    return;
  }
  if (k === 'lavaLand' || k === 'lavaHop') {
    const launch = k === 'lavaHop';
    tone(launch ? 59 : 49, 0.132, launch ? 0.063 : 0.09, 0, 'triangle', fx, 0.003, launch ? 7 : -9);
    if (!launch) shaker(0, 0.112, 515, 0.16, fx);
    if (up >= 2 && launch) tone(72 + Math.min(up, 9), 0.16, 0.041, 0.02, 'sine', fx, 0.012, 2);
    return;
  }
  if (k === 'snowCrash' || k === 'melt') {
    const burn = k === 'melt';
    shaker(0, 0.65, burn ? 740 : 2300, 0.25, fx);
    shaker(0.044, 0.34, 370, 0.29, fx);
    tone(57, 0.319, 0.16, 0, 'triangle', fx, 0.005, -18);
    if (burn)
      for (let i = 0; i < 5; i++) tone(50 + (i % 3) * 4, 0.101, 0.093, i * 0.063, 'sine', fx, 0.005, 7);
    return;
  }
  if (['sledJump', 'snowLand', 'sledSpin', 'carve', 'flareJump', 'iceRush'].includes(k)) {
    const flare = k === 'flareJump',
      boost = k === 'iceRush' || flare;
    shaker(0, boost ? 0.54 : 0.32, k === 'carve' ? 3620 : 1230, boost ? 0.204 : 0.139, fx);
    if (k !== 'carve')
      tone(
        k === 'sledSpin' ? 68 : 55,
        boost ? 0.39 : 0.218,
        0.106,
        0,
        flare ? 'triangle' : 'sine',
        fx,
        0.01,
        k === 'snowLand' ? -12 : boost ? 21 : 9,
      );
    if (boost) tone(67, 0.27, 0.067, 0.095, 'sine', fx, 0.016, 15);
    return;
  }
  if (k === 'logWarn') {
    for (const i of [0, 1]) tone(70 - i * 3, 0.135, 0.092, i * 0.11, 'triangle', fx, 0.01, -1);
    return;
  }
  const alpine = {
    crystalOn: [74, 81, 86, 90],
    crystalBreak: [86, 81, 78, 74],
    caldera: [57, 60, 64, 69, 76],
    hillLaunch: [62, 69, 74],
    snowZone: [74, 78, 81, 86],
    snowClear: [78, 86],
    sledTrick: up === 20 ? [76, 81, 85, 88, 93] : [81, 85, 90],
    sledFinish: [74, 78, 81, 86, 90, 93],
    peakWin: [69, 72, 76, 81, 84, 88],
  }[k];
  if (alpine) {
    alpine.forEach((n, i) => tone(n, 0.39, 0.084, i * 0.072, 'sine', fx, 0.005));
    if (k === 'crystalBreak') shaker(0, 0.29, 6900, 0.18, fx);
    return;
  }
  if (k === 'reefCoin') {
    const note = 76 + [0, 3, 5, 7, 10, 12][(up - 1) % 6];
    tone(note, 0.185, 0.109, 0, 'sine', fx, 0.003, 2);
    tone(note + 7, 0.265, 0.061, 0.047, 'sine', fx, 0.003);
    return;
  }
  if (k === 'reefFin') {
    tone(42, 0.36, 0.117, 0, 'triangle', fx, 0.025, 3);
    tone(47, 0.21, 0.1, 0.17, 'triangle', fx, 0.015, -5);
    return;
  }
  if (k === 'reefHit' || k === 'squirt' || k === 'surge' || k === 'deflect') {
    const bad = k === 'reefHit',
      ink = k === 'squirt';
    shaker(0, bad ? 0.52 : 0.36, ink ? 850 : bad ? 1300 : 2900, ink ? 0.067 : 0.13, fx);
    tone(
      bad ? 57 : ink ? 54 : 67,
      bad ? 0.35 : 0.24,
      bad ? 0.16 : 0.1,
      0,
      'triangle',
      fx,
      0.004,
      bad ? -20 : ink ? -10 : 14,
    );
    for (let j = 0; j < 4; j++)
      tone((bad ? 49 : ink ? 54 : 67) + j * 3, 0.11, 0.055, j * 0.06, 'sine', fx, 0.005, 7);
    return;
  }
  if (k === 'pearl' || k === 'deeper' || k === 'charged') {
    const motif = k === 'pearl' ? [76, 79, 83, 88] : k === 'charged' ? [76, 83] : [62, 69, 74, 77, 81];
    motif.forEach((n, i) =>
      tone(
        n,
        k === 'deeper' ? 0.82 : 0.32,
        k === 'charged' ? 0.052 : 0.095,
        i * (k === 'deeper' ? 0.114 : 0.064),
        'sine',
        fx,
        0.011,
      ),
    );
    return;
  }
  if (k === 'seaCoin') {
    const key = [81, 85, 88][up % 3];
    tone(key, 0.23, 0.097, 0, 'sine', fx, 0.003);
    tone(key + 7, 0.17, 0.054, 0.067, 'triangle', fx, 0.004);
    return;
  }
  if (k === 'fin' || k === 'undertow') {
    const note = k === 'fin' ? 48 : 57;
    for (const [i, n] of [note, note + 1, note + 8].entries()) {
      tone(n, 0.23, 0.177, 0.116 * i, 'triangle', fx, 0.005, -1);
      tone(n + 12, 0.19, 0.055, 0.116 * i, 'sine', fx, 0.006);
    }
    return;
  }
  if (['takeoff', 'spray', 'biteWave', 'wipeout', 'surfSpin'].includes(k)) {
    const hit = k === 'wipeout' || k === 'biteWave';
    shaker(0, hit ? 0.71 : 0.44, hit ? 651 : 1510, hit ? 0.46 : 0.18, fx);
    shaker(0.08, 0.49, 4330, hit ? 0.24 : 0.1, fx);
    if (hit) {
      tone(58, 0.28, 0.17, 0.08, 'triangle', fx, 0.007, -23);
      if (k === 'wipeout')
        for (let j = 0; j < 6; j++) tone(60 - j * 2, 0.14, 0.087, j * 0.06, 'sine', fx, 0.01, 9);
    } else if (k !== 'spray') tone(k === 'surfSpin' ? 72 : 58, 0.25, 0.082, 0, 'triangle', fx, 0.018, 15);
    return;
  }
  if (['rideOut', 'swell', 'tube', 'surfSafe', 'overFin'].includes(k)) {
    if (k === 'rideOut') play('spray');
    const notes =
      k === 'swell'
        ? [69, 73, 76, 81, 85]
        : k === 'tube'
          ? [69, 73, 76].map((m) => m + up * 2)
          : k === 'surfSafe'
            ? [73, 76]
            : [76, 81, 85, 88];
    for (const [i, note] of notes.entries()) {
      tone(note, 0.41, 0.082, i * 0.057, 'sine', fx, 0.012);
      tone(note + 12, 0.18, 0.028, i * 0.057, 'triangle', fx, 0.003);
    }
    return;
  }
  if (k === 'rail' || k === 'land') {
    const land = k === 'land',
      v = land ? 0.16 : 0.039;
    for (const at of [0, 0.042]) {
      shaker(at, 0.102, 560 + up * 80, v, fx);
      tone(land ? 52 : 54 + up, 0.104, v, at, 'triangle', fx, 0.002, -7);
      tone(80, 0.063, v * 0.29, at, 'sine', fx, 0.002, -2);
    }
    return;
  }
  if (k === 'riotLink' || k === 'riotBank') {
    const note = [53, 64, 67, 69, 71, 74, 76, 79, 81][Math.min(8, up)];
    const cash = k === 'riotBank';
    shaker(0, 0.095, cash ? 3200 : 950, 0.095, fx);
    tone(48, 0.13, 0.12, 0, 'triangle', fx, 0.002, -12);
    (cash ? [69, 76, 81, 88] : [note, note + 7]).forEach((pitch, i) =>
      tone(pitch, cash ? 0.31 : 0.145, 0.09, 0.044 * i, 'triangle', fx, 0.003),
    );
    return;
  }
  if (k === 'launchCart' || k === 'whirl') {
    const jump = k === 'launchCart';
    shaker(0, 0.29, jump ? 580 : 1650, 0.16, fx);
    tone(jump ? 48 : 74, 0.21, 0.08, 0, 'triangle', fx, 0.01, jump ? 14 : 9);
    if (!jump) tone(83, 0.18, 0.06, 0.17, 'sine', fx, 0.015, -13);
    return;
  }
  if (k === 'signal') {
    tone(70 + up * 4, 0.113, 0.062, 0, 'sine', fx, 0.004);
    tone(77 + up * 4, 0.152, 0.071, 0.086, 'sine', fx, 0.005);
    return;
  }
  if (k === 'pickupRail') {
    const m = [83, 86, 88][up % 3];
    tone(m, 0.21, 0.093, 0, 'sine', fx, 0.002);
    tone(m + 7, 0.22, 0.061, 0.043, 'sine', fx, 0.002);
    tone(m + 12, 0.065, 0.032, 0, 'triangle', fx, 0.002);
    return;
  }
  if (k === 'derail') {
    for (let j = 0; j < 6; j++) {
      tone([60, 44, 86, 73, 68, 47][j], 0.43, 0.09, j * 0.032, 'triangle', fx, 0.002, -15);
      shaker(j * 0.04, 0.31, 2200 - j * 340, 0.24, fx);
    }
    return;
  }
  if (['grind', 'passRail', 'stunt', 'cartRush', 'shaft'].includes(k)) {
    if (k === 'grind') {
      for (let j = 0; j < 8; j++) shaker(j * 0.041, 0.136, 2000 + j * 410, 0.13, fx);
      tone(85, 0.35, 0.048, 0.02, 'triangle', fx, 0.04, -12);
    }
    if (k === 'stunt') play('land');
    const arp =
      k === 'shaft'
        ? [52, 59, 64, 71, 76]
        : k === 'cartRush'
          ? [71, 76, 79, 83, 88]
          : k === 'passRail'
            ? [71, 76]
            : [76, 79, 83];
    arp.forEach((m, i) => {
      tone(m, 0.34, 0.076, i * 0.052, 'triangle', fx, 0.004);
      tone(m + 12, 0.16, 0.026, i * 0.052, 'sine', fx, 0.003);
    });
    return;
  }
  if (k === 'flap' || k === 'windShift') {
    shaker(0, k === 'flap' ? 0.17 : 0.63, k === 'flap' ? 650 : 980, k === 'flap' ? 0.075 : 0.16, fx);
    if (k === 'windShift')
      for (const [i, n] of [69, 74, 78, 81, 86].entries()) tone(n, 0.56, 0.083, i * 0.085, 'sine', fx, 0.022);
    return;
  }
  if (k === 'chime' || k === 'restore' || k === 'sweet') {
    if (k === 'restore')
      for (const [i, n] of [78, 81, 86, 90].entries())
        tone(n, 0.43, 0.096, 0.04 + i * 0.084, 'sine', fx, 0.012);
    if (k === 'sweet') tone(98, 0.192, 0.035, 0.059, 'sine', fx, 0.009);
    if (k === 'chime') {
      const n = [74, 76, 78, 81, 86][(up - 1) % 5];
      tone(n, 0.39, 0.13, 0, 'sine', fx, 0.005);
      tone(n + 12, 0.16, 0.053, 0, 'sine', fx, 0.003);
      tone(n + 7, 0.36, 0.071, 0.067, 'sine', fx, 0.012);
      shaker(0.01, 0.19, 2400, 0.057, fx);
    }
    return;
  }
  if (k === 'shock') {
    for (const [i, n] of [55, 52, 47].entries()) {
      tone(n, 0.18, 0.11, 0.055 * i, 'triangle', fx, 0.003, -17);
      shaker(i * 0.072, 0.2, 2600 - i * 950, 0.2, fx);
    }
    return;
  }
  if (k === 'missHoop' || k === 'edge') {
    tone(71, 0.16, 0.08, 0, 'sine', fx, 0.012, -5);
    tone(64, 0.24, 0.095, 0.08, 'triangle', fx, 0.007, -4);
    return;
  }
  if (k === 'alarm' || k === 'tick') {
    tone(k === 'alarm' ? 91 : 81, 0.11, 0.104, 0, 'sine', fx, 0.002, -3);
    if (k === 'alarm') tone(96, 0.094, 0.085, 0.09, 'sine', fx, 0.002, -2);
    return;
  }
  if (k === 'laugh') {
    for (let i = 0; i < 3; i++) {
      const at = i * 0.118,
        n = 84 - i * 3 + up;
      tone(n, 0.11, 0.095, at, 'triangle', fx, 0.008, -7);
      tone(n - 12, 0.105, 0.084, at, 'sine', fx, 0.01, -5);
      shaker(at, 0.079, 1150, 0.09, fx);
    }
    return;
  }
  if (k === 'catch' || k === 'throw' || k === 'full') {
    const n = k === 'throw' ? 59 : k === 'full' ? 54 : 68 + up;
    tone(n, 0.132, k === 'throw' ? 0.063 : 0.16, 0, 'sine', fx, 0.003, -10);
    if (k === 'catch') tone(n + 12, 0.23, 0.093, 0.043, 'triangle', fx, 0.004, 2);
    if (k === 'throw') shaker(0, 0.11, 2250, 0.104, fx);
    return;
  }
  if (k === 'clang' || k === 'slip') {
    if (k === 'clang')
      for (const n of [47, 67, 76, 87, 91]) tone(n, 0.46, 0.07, 0, 'triangle', fx, 0.003, -2);
    else {
      tone(76, 0.31, 0.093, 0, 'triangle', fx, 0.007, 10);
      tone(86, 0.38, 0.11, 0.17, 'sine', fx, 0.007, -28);
    }
    shaker(0.025, 0.22, 1900, 0.19, fx);
    return;
  }
  if (k === 'deliver' || k === 'wave') {
    const notes = k === 'wave' ? [79, 84, 88] : [72, 76, 79, 84, 88, 91].slice(0, Math.min(6, up + 2));
    notes.forEach((n, i) => {
      tone(n, 0.38, 0.11, i * 0.067, 'triangle', fx, 0.002);
      tone(n + 12, 0.29, 0.039, i * 0.067, 'sine', fx, 0.002);
    });
    return;
  }
  if (k === 'bite') {
    for (let i = 0; i < 5; i++) tone(62 + up + i * 4, 0.06, 0.04, i * 0.024, 'triangle', fx, 0.002, -19);
    return;
  }
  if (k === 'nap' || k === 'shell') {
    (k === 'nap' ? [71, 69, 66, 62] : [74, 81, 86, 88, 93]).forEach((n, i) =>
      tone(n, 0.8, 0.06, i * 0.18, 'sine', fx, 0.03),
    );
    return;
  }
  if (k === 'tap') {
    tone(72, 0.112, 0.12, 0, 'sine', fx, 0.004, -8);
    tone(84, 0.07, 0.04);
    return;
  }
  if (k === 'chirp') {
    tone(71 + up, 0.19, 0.11, 0, 'sine', fx, 0.022, 9);
    tone(80 + up, 0.25, 0.08, 0.108, 'sine', fx, 0.02, -5);
    return;
  }
  if (k === 'boing') {
    tone(55 + up, 0.17, 0.13, 0, 'sine', fx, 0.005, -15);
    tone(64 + up, 0.18, 0.047, 0.04, 'triangle', fx, 0.006, 7);
    return;
  }
  if (k === 'splash' || k === 'sip') {
    const surf = k === 'splash';
    for (let i = 0; i < (surf ? 8 : 4); i++)
      tone((surf ? 63 : 69) + (i % 3) * 4, 0.13, 0.055, i * (surf ? 0.045 : 0.125), 'sine', fx, 0.009, 11);
    return;
  }
  if (k === 'jump') {
    tone(56, 0.21, 0.14, 0, 'triangle', fx, 0.005, 17);
    tone(76, 0.12, 0.055, 0.1, 'sine', fx, 0.02, 6);
    return;
  }
  if (k === 'ski' || k === 'tear') {
    const rip = k === 'tear',
      len = rip ? 0.33 : 0.18;
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let j = 0; j < data.length; j++) {
      const f = j / data.length;
      data[j] =
        (Math.random() * 2 - 1) * Math.sin(f * Math.PI) * (rip ? 0.6 + 0.4 * Math.sin(f * 120) : 0.52);
    }
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = buf;
    filter.type = 'bandpass';
    filter.frequency.value = rip ? 1300 : 2900;
    filter.frequency.exponentialRampToValueAtTime(rip ? 5500 : 700, ctx.currentTime + len);
    gain.gain.value = rip ? 0.28 : 0.19;
    src.connect(filter).connect(gain).connect(fx);
    src.start();
    if (rip) tone(64, 0.15, 0.12, 0.22, 'triangle', fx, 0.003, -12);
    return;
  }
  if (k === 'crack') {
    tone(50 + up, 0.23, 0.16, 0, 'triangle', fx, 0.002, -13);
    for (let j = 0; j < 8; j++)
      tone(84 + Math.random() * 20, 0.024, 0.053, Math.random() * 0.07, 'triangle', fx, 0.002, -4);
    return;
  }
  const melody = {
    hatch: [62, 69, 74, 78, 81, 86, 90],
    win: [74, 78, 81, 86],
    coin: [81, 86, 93],
    hit: [74, 81],
    open: [69, 76],
    low: [62, 57],
    dance: [74, 76, 78, 81, 83, 81, 78, 74],
  }[k] || [74];
  melody.forEach((n, i) => {
    let t = i * (k === 'dance' ? 0.19 : k === 'hatch' ? 0.116 : 0.075);
    tone(n + up, 0.84, 0.12, t, 'sine');
    tone(n + up + 12, 0.4, 0.024, t, 'triangle');
  });
}
