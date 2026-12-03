// Run with node --test tests/theme-audio-test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../game');
const source = fs.readFileSync(path.join(root, 'js/soundtrack.js'), 'utf8');
const nextTick = () => new Promise(resolve => setImmediate(resolve));

function rig() {
  const voices = [], output = {}, loads = [];
  let decoded, stateChange;
  const context = {
    currentTime: 0, state: 'running',
    decodeAudioData() { return new Promise(resolve => { decoded = resolve; }); },
    addEventListener(name, cb) { if (name === 'statechange') stateChange = cb; },
    createBufferSource() {
      const source = {
        connect(node) { this.output = node; return node; },
        start(when, offset) { this.when = when; this.offset = offset; },
        stop(when) { this.stopped = when; }, disconnect() {}
      };
      voices.push(source);
      return source;
    },
    createGain() {
      return {
        gain: {value: 1, cancelScheduledValues() {}, setTargetAtTime(value) { this.target = value; }},
        connect(node) { this.destination = node; return node; }, disconnect() {}
      };
    }
  };
  const fetch = async url => {
    loads.push(url);
    return {ok: true, arrayBuffer: async () => new ArrayBuffer(1)};
  };
  const create = Function('fetch', source + '\nreturn createArenaTheme;')(fetch);
  const music = create(context, output, {src: 'packaged-track'});
  return {
    context, music, voices, output, loads, stateChange: state => { context.state = state; stateChange(); },
    decode: async () => { await nextTick(); decoded({duration: 32}); await nextTick(); }
  };
}

test('the shipped stereo loop has exactly sixteen bars at 120 BPM', () => {
  const flac = fs.readFileSync(path.join(root, 'assets/audio/orbit-rally.flac'));
  assert.equal(flac.toString('ascii', 0, 4), 'fLaC');
  assert.equal(flac[4] & 127, 0); // The first FLAC block is STREAMINFO.
  const format = flac.readBigUInt64BE(18);
  assert.equal(Number(format >> 44n), 44100);
  assert.equal(Number((format >> 41n) & 7n) + 1, 2);
  assert.equal(Number(format & 0xfffffffffn), 44100 * 32);
});

test('late loading, browser unlock, pause, volume and mute use one shared transport', async () => {
  const r = rig();
  r.music.preload(); r.music.set(true, 55); r.music.set(false, 55);
  await r.decode();
  assert.equal(r.loads.length, 1);
  assert.equal(r.voices.length, 0, 'decoding during a pause must stay silent');
  r.stateChange('suspended'); r.music.set(true, 55);
  assert.equal(r.voices.length, 0);
  r.stateChange('running');
  const first = r.voices[0];
  assert.ok(first.loop); assert.equal(first.loopStart, 0); assert.equal(first.loopEnd, 32);
  assert.equal(first.offset, 0); assert.equal(first.output.destination, r.output);

  r.context.currentTime = 33.5;
  r.music.set(true, 25);
  assert.equal(r.voices.length, 1);
  assert.equal(first.output.gain.target, .58 * .25);
  r.music.set(false, 25);
  assert.ok(first.stopped > r.context.currentTime && first.stopped < r.context.currentTime + .05);
  r.context.currentTime = 40;
  r.music.set(true, 25);
  assert.equal(r.voices[1].offset, 1.5);
  r.context.currentTime = 41;
  r.music.set(true, 0);
  r.context.currentTime = 50;
  r.music.set(true, 80);
  assert.equal(r.voices[2].offset, 2.5);
  r.context.currentTime = 51;
  r.stateChange('suspended'); r.stateChange('running');
  assert.equal(r.voices[3].offset, 3.5);
  assert.equal(r.loads.length, 1);
});
