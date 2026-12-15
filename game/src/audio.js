// Tiny WebAudio bleeps — no audio files, everything is synthesised on tap.

let context = null;

function ensureContext() {
  if (context) return context;
  const Factory = window.AudioContext || window.webkitAudioContext;
  if (!Factory) return null;
  context = new Factory();
  return context;
}

export function tone(freq, seconds, kind = "sine", delay = 0) {
  try {
    const ctx = ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.11, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  } catch (err) {
    // Sound is decoration; a blocked AudioContext must never break play.
  }
}

export const sfx = {
  found() {
    tone(880, 0.12);
    tone(1318, 0.16, "sine", 0.07);
  },
  wrong() {
    tone(185, 0.18, "square");
  },
  hint() {
    tone(523, 0.12);
    tone(784, 0.14, "sine", 0.09);
  },
  levelDone() {
    tone(659, 0.15);
    tone(880, 0.2, "sine", 0.14);
    tone(1175, 0.26, "sine", 0.3);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, "triangle", i * 0.13));
  },
  lose() {
    tone(330, 0.25, "sawtooth");
    tone(220, 0.4, "sawtooth", 0.18);
  },
};
