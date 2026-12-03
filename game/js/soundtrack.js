// One transport feeds both the speakers and the Studio recording mix.
function createArenaTheme(context, destination, asset) {
  let buffer, loading, voice;
  let playing = false, level = 0, offset = 0;
  const fade = .035;

  function sync() {
    if (!playing || !buffer || context.state !== 'running' || !level) {
      if (!voice) return;
      const now = context.currentTime;
      offset = (voice.offset + now - voice.started) % buffer.duration;
      const gain = voice.envelope.gain;
      gain.cancelScheduledValues(now);
      gain.setTargetAtTime(0, now, fade / 6);
      voice.source.stop(now + fade);
      voice = null;
      return;
    }

    const now = context.currentTime;
    if (!voice) {
      const source = context.createBufferSource();
      const envelope = context.createGain();
      envelope.gain.value = 0;
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = 0;
      source.loopEnd = buffer.duration;
      source.connect(envelope).connect(destination);
      source.onended = () => { source.disconnect(); envelope.disconnect(); };
      source.start(now, offset);
      voice = {source, envelope, started: now, offset};
    }
    voice.envelope.gain.setTargetAtTime(level, now, .025);
  }

  function load() {
    if (buffer || loading || !asset.src) return;
    loading = fetch(asset.src)
      .then(response => {
        if (!response.ok) throw Error('HTTP ' + response.status);
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(decoded => { buffer = decoded; sync(); })
      .catch(error => console.warn('Orbit Rally audio unavailable', error))
      .finally(() => { loading = null; });
  }

  context.addEventListener('statechange', sync);
  return {
    // A late decode or unlock always observes the latest pause/mute/scene state.
    set(active, volume) {
      playing = active;
      level = .58 * volume / 100;
      if (active && level) load();
      sync();
    },
    preload: load
  };
}
