// Original WebAudio synth for TWINLIGHT ATELIER — no audio files, no network.
// A soft gallery hush under the hunt: plucked notes for finds (rising with
// the streak), a dull thud for wrong marks, a chime arpeggio when a painting
// is restored. Everything is created lazily on the first user gesture.

let context = null;
let master = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.16;
  master.connect(context.destination);
  return context;
}

function tone(freq, start, length, type = 'sine', volume = 1) {
  if (!ensureContext() || muted) return;
  const at = context.currentTime + start;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(master);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

/** Call from any click/keypress so the browser unlocks audio. */
export function unlockAudio() {
  if (ensureContext() && context.state === 'suspended') context.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

/** A find plucks higher the longer the streak burns. */
export function playFind(streak) {
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const note = scale[Math.min(streak - 1, scale.length - 1)] || scale[0];
  tone(note, 0, 0.34, 'triangle', 0.9);
  tone(note * 2, 0.02, 0.2, 'sine', 0.35);
}

export function playWrong() {
  tone(146.83, 0, 0.22, 'sawtooth', 0.32);
  tone(110, 0.03, 0.26, 'triangle', 0.5);
}

export function playHint() {
  tone(987.77, 0, 0.3, 'sine', 0.55);
  tone(1318.51, 0.12, 0.34, 'sine', 0.45);
}

export function playSceneDone() {
  [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => tone(note, i * 0.11, 0.5, 'triangle', 0.8));
}

export function playLose() {
  [392, 329.63, 261.63].forEach((note, i) => tone(note, i * 0.18, 0.55, 'triangle', 0.7));
}

export function playClick() {
  tone(739.99, 0, 0.12, 'triangle', 0.5);
}
