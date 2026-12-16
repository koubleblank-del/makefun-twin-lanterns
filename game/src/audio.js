// Tiny synthesized sound effects: no audio files, everything is WebAudio.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function soundFound(streak) {
  const base = 660 + Math.min(streak, 8) * 40;
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.15);
}

export function soundMiss() {
  tone(196, 0, 0.2, 'triangle', 0.14);
  tone(165, 0.09, 0.26, 'triangle', 0.12);
}

export function soundHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1174, 0.1, 0.22, 'sine', 0.09);
}

export function soundWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'sine', 0.16));
}

export function soundClick() {
  tone(440, 0, 0.08, 'triangle', 0.07);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
