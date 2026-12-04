// Tiny WebAudio synth for WORDSMITH. No audio files, no network:
// every sound is an oscillator envelope built at runtime.

let ctx = null;
let muted = false;

try {
  muted = localStorage.getItem('wordsmith-muted') === '1';
} catch {
  muted = false;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = !!value;
  try {
    localStorage.setItem('wordsmith-muted', muted ? '1' : '0');
  } catch {
    // Private mode etc. — sound preference just does not persist.
  }
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, startIn, dur, type = 'sine', vol = 0.12) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + startIn;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() {
    tone(660, 0, 0.06, 'triangle', 0.06);
  },
  type() {
    tone(520, 0, 0.05, 'sine', 0.07);
  },
  target() {
    // Rising major arpeggio: a found target word.
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(f, i * 0.07, 0.16, 'triangle', 0.11),
    );
  },
  bonus() {
    tone(784, 0, 0.1, 'triangle', 0.09);
    tone(988, 0.06, 0.12, 'triangle', 0.09);
  },
  miss() {
    tone(196, 0, 0.16, 'sawtooth', 0.05);
    tone(147, 0.08, 0.2, 'sawtooth', 0.05);
  },
  combo() {
    [659.25, 830.61, 987.77, 1318.5].forEach((f, i) =>
      tone(f, i * 0.05, 0.14, 'square', 0.05),
    );
  },
  roundClear() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, i * 0.09, 0.22, 'triangle', 0.1),
    );
  },
  timeout() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.12, 0.2, 'sine', 0.09));
  },
  tick() {
    tone(880, 0, 0.04, 'sine', 0.04);
  },
};
