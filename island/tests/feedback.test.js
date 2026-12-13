import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeAdventures } from '../app/adventures.js';

// A strict Web Audio stand-in exercises the scheduler without requiring a device.
test('sixteen music tracks schedule finite notes, mixer survives older preferences and stopping haptics works', async (t) => {
  let starts = 0,
    pulses = 0,
    calm = false,
    scheduler,
    context;
  const check = (...xs) => assert.ok(xs.every(Number.isFinite));
  const param = () => ({
    value: 0,
    linearRampToValueAtTime: check,
    exponentialRampToValueAtTime: check,
    setValueAtTime: check,
    setTargetAtTime: check,
  });
  const node = () => ({
    frequency: param(),
    gain: param(),
    Q: param(),
    threshold: param(),
    knee: param(),
    ratio: param(),
    attack: param(),
    release: param(),
    connect: (x) => x,
    start: (at = 0) => {
      check(at);
      starts++;
    },
    stop: check,
  });
  class Context {
    constructor() {
      context = this;
    }
    sampleRate = 8000;
    destination = {};
    currentTime = 0;
    state = 'running';
    createOscillator = node;
    createGain = node;
    createBufferSource = node;
    createBiquadFilter = node;
    createDynamicsCompressor = node;
    createConvolver = node;
    createBuffer = (n, size) => ({ getChannelData: () => new Float32Array(size) });
  }
  const env = {
    window: { AudioContext: Context },
    document: {
      hidden: false,
      addEventListener() {},
      body: { classList: { contains: (k) => (k === 'calm' ? calm : k === 'usingPad') } },
    },
    localStorage: { getItem: () => '{"fx":true,"music":false}', setItem() {} },
    navigator: { vibrate: () => pulses++ },
    setInterval: (fn) => {
      scheduler = fn;
    },
  };
  for (const [k, value] of Object.entries(env)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, k);
    Object.defineProperty(globalThis, k, { value, configurable: true });
    t.after(() => (old ? Object.defineProperty(globalThis, k, old) : delete globalThis[k]));
  }
  const s = await import('../app/sound.js?test');
  s.unlock();
  assert.equal(s.audio.music, false);
  assert.equal(s.audio.fxLevel, 85);
  s.mix('music', 100);
  s.mix('fx', 170);
  assert.equal(s.audio.fxLevel, 100);
  for (const { k } of activeAdventures) {
    const before = starts;
    s.adventureMusic(k);
    for (let i = 0; i < 50; i++) {
      context.currentTime += 0.2;
      scheduler();
    }
    assert.ok(starts > before, 'Music ' + k);
    s.adventureMusic(k, true);
    const paused = starts;
    context.currentTime += 1;
    scheduler();
    assert.equal(starts, paused);
  }
  s.adventureMusic(-1);
  for (const key of ['newBest', 'hatch', 'notice', 'coin', 'crack', 'goalBell']) s.play(key);
  s.activeController({
    playEffect: async (mode, p) => {
      assert.equal(mode, 'dual-rumble');
      check(p.duration);
      pulses++;
    },
  });
  calm = true;
  s.buzz(60);
  assert.equal(pulses, 0);
  calm = false;
  s.buzz([50, 30, 20]);
  assert.equal(pulses, 1);
  s.toggle('haptics');
  s.buzz([50, 25, 20]);
  assert.equal(pulses, 2);
  s.mix('fx', 0);
  s.mix('music', 0);
  const silent = starts;
  s.countdown(0);
  scheduler();
  assert.equal(starts, silent);
});
