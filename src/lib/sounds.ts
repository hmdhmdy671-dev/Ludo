let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(v: boolean) {
  enabled = v;
}

function ac(): AudioContext {
  if (!ctx) {
    const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
    const AC = w.AudioContext ?? w.webkitAudioContext;
    ctx = new AC!();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0, freqEnd?: number) {
  if (!enabled) return;
  try {
    const a = ac();
    const t0 = a.currentTime + when;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(a.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  } catch {
    // audio unavailable — stay silent
  }
}

export const sounds = {
  diceRoll() {
    if (!enabled) return;
    try {
      const a = ac();
      const now = a.currentTime;
      for (let i = 0; i < 7; i++) {
        const t = now + i * 0.09 + Math.random() * 0.04;
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(180 + Math.random() * 420, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        o.connect(g);
        g.connect(a.destination);
        o.start(t);
        o.stop(t + 0.08);
      }
    } catch {
      // ignore
    }
  },
  step() {
    tone(620 + Math.random() * 90, 0.06, 'square', 0.045);
  },
  six() {
    tone(880, 0.12, 'sine', 0.12);
    tone(1174, 0.22, 'sine', 0.12, 0.11);
  },
  capture() {
    tone(520, 0.4, 'sawtooth', 0.13, 0, 110);
  },
  reachHome() {
    tone(720, 0.14, 'sine', 0.1);
    tone(960, 0.2, 'sine', 0.1, 0.12);
  },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, i * 0.16));
  },
};
