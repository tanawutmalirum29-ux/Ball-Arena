// Each layer specifies waveform, start/end frequency (Hz), duration, gain and delay.
const arenaSoundLayers = {
  stickWind: [['noise',700,2700,.11,.064],['triangle',230,470,.085,.032]],
  stickSlap: [['noise',3200,1000,.045,.15],['triangle',240,85,.075,.075]],
  ranatCharge: [['triangle',440,440,.18,.075],['triangle',587,587,.17,.078,.095],['sine',784,784,.18,.06,.19]],
  ranatWave: [['triangle',392,392,.20,.12],['sine',784,784,.14,.06],['sine',1568,1568,.06,.035],['noise',900,550,.10,.042]],
  chalk: [['noise',3600,1250,.045,.067],['triangle',940,420,.055,.035]],
  quizBell: [['sine',880,880,.14,.09],['triangle',1175,1175,.2,.045,.1]],
  quizPaper: [['noise',2100,900,.09,.045]],
  quizImpact: [['noise',1400,440,.10,.10],['sine',240,85,.16,.08]],
  lunge: [['noise',600,2400,.115,.075],['triangle',220,510,.105,.055]],
  directionTick: [['triangle',1450,780,.035,.065],['noise',3100,1900,.022,.025]],
  directionLock: [['sine',740,740,.12,.085],['triangle',1109,1109,.17,.055,.055]],
  fightStart: [['triangle',440,660,.12,.085],['sine',880,880,.21,.09,.08]],
  rim: [['sine',310,150,.065,.08]],
  impact: [['sine',182,67,.095,.13],['noise',1800,620,.035,.06]],
  guard: [['triangle',870,730,.09,.07],['sine',1460,1400,.13,.035]],
  ko: [['triangle',230,54,.27,.10],['noise',2300,420,.16,.07]],
  bite: [['noise',3100,960,.048,.13],['triangle',250,110,.055,.06]],
  build: [['triangle',440,420,.08,.055],['sine',660,650,.12,.05,.05]],
  wood: [['noise',1050,510,.065,.15],['sine',145,85,.09,.09]],
  house: [['noise',1650,300,.23,.18],['sine',152,48,.29,.19]],
  heart: [['sine',523,540,.18,.08],['sine',784,798,.19,.045,.07]],
  sparkle: [['sine',784,960,.12,.06],['sine',1175,1180,.10,.025,.035]],
  bloom: [['triangle',390,260,.16,.06],['sine',660,522,.17,.045]],
  hook: [['noise',800,2800,.09,.085],['triangle',720,380,.12,.05,.045]],
  dive: [['noise',1250,360,.21,.11],['sine',220,95,.20,.075]],
  snap: [['noise',2600,550,.085,.15],['triangle',195,60,.14,.10]],
  bell: [['sine',659,657,.30,.075],['sine',1319,1314,.17,.027],['sine',523,521,.23,.065,.13]],
  wave: [['noise',450,1600,.19,.10],['sine',180,86,.23,.085]],
  frog: [['triangle',260,590,.068,.065],['sine',520,410,.063,.035,.045]],
  bounce: [['sine',730,450,.075,.07]],
  shot: [['noise',1550,680,.05,.07],['triangle',390,260,.06,.04]],
  victory: [['triangle',392,392,.14,.075],['triangle',494,494,.15,.07,.10],['sine',587,587,.29,.10,.21]],
  draw: [['sine',392,392,.19,.09],['sine',330,330,.26,.085,.14]],
  motor: [['sawtooth',85,135,.15,.04]]
};

// Short, fixed-pitch wooden-bar synthesis (ranat-ek-inspired, not a recording).
// Modal frequencies are deliberately inharmonic; the brighter modes decay
// quickly after the mallet strike while the fundamental rings out.
const ranatPitches = Object.freeze({ranatDo:523.2511306,ranatMi:659.2551138}); // C5, E5
function createRanatStrike(context, hz) {
  const duration = .360, sr = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(duration * sr), sr);
  const data = buffer.getChannelData(0);
  const modes = [[1,.88,.086],[2.76,.47,.035],[5.40,.22,.017],[8.93,.09,.008]];
  let seed = 1729, previous = 0, peak = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / sr;
    let value = 0;
    for (const [ratio, gain, decay] of modes) {
      const f = hz * ratio;
      if (f < sr * .46) value += gain * Math.exp(-t / decay) * Math.sin(2 * Math.PI * f * t);
    }
    // Soft mallet-on-wood transient, independent of the game random seed.
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const white = seed / 2147483648 - 1;
    const tap = (white - previous) * .045 * Math.exp(-t / .0035);
    previous = white;
    const attack = Math.min(1, t / .0018);
    const tail = Math.min(1, (duration - t) / .035);
    data[i] = (value + tap) * attack * tail;
    peak = Math.max(peak, Math.abs(data[i]));
  }
  const normalise = .88 / Math.max(peak, 1e-6);
  for (let i = 0; i < data.length; i++) data[i] *= normalise;
  return buffer;
}
function createArenaSounds(context, output) {
  const mix = context.createGain();
  mix.gain.value = .78;
  mix.connect(output);
  const noise = context.createBuffer(1, Math.ceil(context.sampleRate * .35), context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const ranatBuffers = new Map(Object.entries(ranatPitches).map(([name, hz]) => [name, createRanatStrike(context, hz)]));
  const lastPlayed = new Map();
  let voices = 0;
  return function play(name, pitch = 1, level = 1) {
    if (context.state !== 'running') return;
    const now = context.currentTime;
    // One buffer voice per strike, with two distinct notes and no per-note
    // debounce: two SIRAT fighters can strike at the same instant.
    if (ranatBuffers.has(name)) {
      if (voices >= 28 || level <= 0) return;
      const source = context.createBufferSource();
      const envelope = context.createGain();
      source.buffer = ranatBuffers.get(name);
      envelope.gain.value = .26 * level;
      source.connect(envelope);
      envelope.connect(mix);
      voices++;
      source.onended = () => { source.disconnect(); envelope.disconnect(); voices--; };
      source.start(now);
      return;
    }
    const layers = arenaSoundLayers[name];
    if (!layers) return;
    if (now - (lastPlayed.get(name) ?? -1) < .055 || voices + layers.length > 24) return;
    lastPlayed.set(name, now);
    for (const [wave, from, to, duration, volume, delay = 0] of layers) {
      const start = now + delay;
      const end = start + duration;
      const envelope = context.createGain();
      const noisy = wave === 'noise';
      const source = noisy ? context.createBufferSource() : context.createOscillator();
      const filter = noisy ? context.createBiquadFilter() : null;
      if (noisy) {
        source.buffer = noise;
        filter.type = 'bandpass';
        filter.Q.value = .75;
        source.connect(filter).connect(envelope);
      } else {
        source.type = wave;
        source.connect(envelope);
      }
      const frequency = (filter || source).frequency;
      frequency.setValueAtTime(from * pitch, start);
      frequency.exponentialRampToValueAtTime(to * pitch, end);
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.exponentialRampToValueAtTime(volume * level, start + .005);
      envelope.gain.exponentialRampToValueAtTime(.0001, end);
      envelope.connect(mix);
      voices++;
      source.onended = () => {
        source.disconnect();
        filter?.disconnect();
        envelope.disconnect();
        voices--;
      };
      source.start(start);
      source.stop(end);
    }
  };
}
