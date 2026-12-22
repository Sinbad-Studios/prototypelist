// Tiny WebAudio synth for meows, barks and squeaks. Throttled per sound so swarms stay readable.
let ctx = null;
let master = null;
const last = {};
const store = typeof localStorage !== 'undefined' ? localStorage : null;
export const audio = { muted: store?.getItem('pd-muted') === '1' };

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}
export function setMuted(m) { audio.muted = m; store?.setItem('pd-muted', m ? '1' : '0'); }

function tone({ type = 'sine', f0, f1 = f0, dur = 0.12, vol = 0.4, delay = 0 }) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}
function noise(dur = 0.1, vol = 0.3, hp = 800) {
  const t = ctx.currentTime;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
  s.connect(f).connect(g).connect(master);
  s.start(t);
}

const SOUNDS = {
  meow: () => { tone({ type: 'triangle', f0: 700, f1: 980, dur: 0.12, vol: 0.25 }); tone({ type: 'triangle', f0: 980, f1: 520, dur: 0.22, vol: 0.25, delay: 0.1 }); },
  bark: () => { tone({ type: 'square', f0: 260, f1: 170, dur: 0.1, vol: 0.18 }); noise(0.08, 0.15, 400); },
  woof: () => { tone({ type: 'square', f0: 220, f1: 150, dur: 0.08, vol: 0.1 }); },
  pew: () => tone({ type: 'sine', f0: 1200, f1: 600, dur: 0.06, vol: 0.08 }),
  swipe: () => noise(0.06, 0.12, 2000),
  squeak: () => tone({ type: 'sine', f0: 1800, f1: 2600, dur: 0.06, vol: 0.06 }),
  split: () => { for (let i = 0; i < 4; i++) tone({ type: 'sine', f0: 1600 + i * 200, f1: 2200, dur: 0.05, vol: 0.08, delay: i * 0.04 }); },
  upgrade: () => { tone({ type: 'triangle', f0: 520, dur: 0.08, vol: 0.2 }); tone({ type: 'triangle', f0: 780, dur: 0.12, vol: 0.2, delay: 0.07 }); },
  sell: () => tone({ type: 'triangle', f0: 600, f1: 300, dur: 0.15, vol: 0.15 }),
  wave: () => { tone({ type: 'triangle', f0: 440, dur: 0.1, vol: 0.2 }); tone({ type: 'triangle', f0: 660, dur: 0.16, vol: 0.2, delay: 0.1 }); },
  boss: () => { tone({ type: 'sawtooth', f0: 110, f1: 80, dur: 0.6, vol: 0.2 }); tone({ type: 'sawtooth', f0: 165, f1: 120, dur: 0.6, vol: 0.12 }); },
  hurt: () => tone({ type: 'sawtooth', f0: 300, f1: 120, dur: 0.18, vol: 0.15 }),
  hiss: () => noise(0.25, 0.15, 3000),
  magic: () => { for (let i = 0; i < 5; i++) tone({ type: 'sine', f0: 400 + i * 150, dur: 0.15, vol: 0.1, delay: i * 0.05 }); },
  howl: () => tone({ type: 'triangle', f0: 400, f1: 700, dur: 0.6, vol: 0.18 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.2, vol: 0.2, delay: i * 0.12 })),
  lose: () => [392, 330, 262].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.25, vol: 0.2, delay: i * 0.18 })),
  click: () => tone({ type: 'sine', f0: 900, dur: 0.04, vol: 0.1 }),
};
const GAP = { pew: 0.07, swipe: 0.08, squeak: 0.09, woof: 0.12, hurt: 0.15 };

export function sfx(name) {
  if (audio.muted || !ctx || !SOUNDS[name]) return;
  const now = ctx.currentTime;
  if (now - (last[name] || 0) < (GAP[name] || 0.05)) return;
  last[name] = now;
  SOUNDS[name]();
}
