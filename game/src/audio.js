// audio.js — THROUGH: procedural sound, no audio files.
//
// A whistle (two-tone, for kickoff / full time) and a crowd cheer
// (filtered noise that swells and fades, for a goal) — both synthesised
// with Web Audio at run time, so the game loads nothing over the network
// and ships no audio assets. Created lazily on the first user gesture:
// browsers block audio before one.

export function createAudio() {
  const audio = { ctx: null, enabled: true };

  audio.ensure = function ensure() {
    if (!audio.ctx) {
      try {
        audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (err) {
        audio.ctx = null;
        audio.enabled = false;
      }
    }
    if (audio.ctx && audio.ctx.state === "suspended") audio.ctx.resume();
    return audio.ctx;
  };

  // Two short blasts: peep — peep.
  audio.whistle = function whistle() {
    const ctx = audio.ensure();
    if (!ctx || !audio.enabled) return;
    for (const [start, length] of [[0, 0.22], [0.3, 0.4]]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = 2350;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + length);
    }
  };

  // A crowd: white noise through a band-pass, swelling up and fading over
  // two seconds. No recording, no file.
  audio.cheer = function cheer() {
    const ctx = audio.ensure();
    if (!ctx || !audio.enabled) return;
    const duration = 2.0;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 900;
    filter.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
  };

  // A soft thump for a kicked ball: a low sine that drops in pitch.
  audio.kick = function kick() {
    const ctx = audio.ensure();
    if (!ctx || !audio.enabled) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  };

  return audio;
}
