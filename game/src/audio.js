// Tiny WebAudio synth: every sound is generated, no audio files, no network.
// The context is created lazily on the first user gesture.

let ctx = null;
let muted = false;

export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch { /* audio is cosmetic; never break the game */ }
}

function noise(dur, gain, low) {
  if (!ctx || muted) return;
  try {
    const t = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low || 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t);
  } catch { /* cosmetic */ }
}

export const sfx = {
  swing() { noise(0.09, 0.10, 2400); },
  hit() { noise(0.12, 0.28, 700); tone(160, 0.10, 'square', 0.14, 70); },
  heavyHit() { noise(0.18, 0.34, 500); tone(110, 0.16, 'square', 0.18, 45); },
  block() { tone(520, 0.06, 'triangle', 0.12, 380); },
  jump() { tone(280, 0.12, 'sine', 0.10, 520); },
  special() { tone(660, 0.22, 'sawtooth', 0.10, 180); noise(0.2, 0.10, 1600); },
  ko() { noise(0.5, 0.4, 300); tone(90, 0.5, 'sawtooth', 0.2, 30); },
  round() { tone(440, 0.09, 'square', 0.12); setTimeout(() => tone(660, 0.14, 'square', 0.12), 100); },
  win() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.14), i * 130)); },
};
