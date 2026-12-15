// audio.js — tiny synthesized sound effects, no audio files.
// Every sound is a short oscillator envelope made on the spot.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, startIn, dur, type = 'sine', gainPeak = 0.16) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + startIn;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

// A bright two-note chime; pitch climbs with the player's streak.
export function playFound(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.1);
}

export function playWrong() {
  tone(196, 0, 0.2, 'square', 0.07);
  tone(147, 0.09, 0.28, 'square', 0.07);
}

export function playHint() {
  tone(880, 0, 0.16, 'triangle', 0.12);
  tone(1175, 0.1, 0.22, 'triangle', 0.12);
}

export function playClick() {
  tone(520, 0, 0.08, 'triangle', 0.08);
}

export function playTick() {
  tone(1046, 0, 0.07, 'sine', 0.09);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.15));
}

export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, 'sine', 0.13));
}
