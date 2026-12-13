// Tiny WebAudio synth for casts, bites, reel clicks and the catch jingle.
// No audio files, no network; silent until the first user gesture unlocks it.
let ctx = null;

function ensure() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function playSfx(name) {
  switch (name) {
    case 'cast': tone(620, 0.28, 'sine', 0.05, 180); break;
    case 'plop': tone(240, 0.16, 'sine', 0.09, 90); break;
    case 'bite':
      tone(880, 0.1, 'square', 0.045);
      tone(1174, 0.12, 'square', 0.045, null, 0.09);
      break;
    case 'hook':
      tone(392, 0.12, 'triangle', 0.09);
      tone(587, 0.16, 'triangle', 0.09, null, 0.08);
      break;
    case 'reel': tone(1500, 0.03, 'square', 0.018); break;
    case 'run': tone(196, 0.3, 'sawtooth', 0.05, 130); break;
    case 'snap': tone(1200, 0.2, 'sawtooth', 0.08, 140); break;
    case 'escape': tone(523, 0.25, 'sine', 0.07, 262); break;
    case 'catch':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, null, i * 0.11));
      break;
    case 'buy':
      tone(987, 0.12, 'triangle', 0.08);
      tone(1318, 0.18, 'triangle', 0.08, null, 0.09);
      break;
    case 'deny': tone(220, 0.18, 'square', 0.05, 185); break;
    default: break;
  }
}

export function unlockAudio() {
  ensure();
}

// Event names are queued by world.js (w.sfx) and drained by the main loop,
// keeping the rules module free of any audio dependency.
