const $ = (s) => document.querySelector(s),
  cv = $('#c'),
  g = cv.getContext('2d');
const F = getComputedStyle(document.body).fontFamily;
let W = 360,
  H = 640,
  D = 1,
  U = 1,
  mode = 'home',
  P = null,
  E = [],
  B = [],
  GM = [],
  PT = [],
  run = null,
  shake = 0,
  last = 0,
  pool = [],
  jid = null,
  jx = 0,
  jy = 0,
  jx0 = 0,
  jy0 = 0;
const keys = {},
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  rnd = () => {
    if (!run?.seed) return Math.random();
    run.seed = (Math.imul(run.seed, 1664525) + 1013904223) >>> 0;
    return run.seed / 4294967296;
  };
/* ---------- save ---------- */
const KEY = 'blobblitz_v1';
let S = {},
  resetting = false;
try {
  S = JSON.parse(localStorage.getItem(KEY)) || {};
} catch (e) {}
function save() {
  if (resetting) return;
  S.last = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
}
// A second open tab must not restore the previous campaign after a reset.
addEventListener('storage', (e) => {
  if (e.key !== KEY || !e.newValue) return;
  let next;
  try {
    next = JSON.parse(e.newValue);
  } catch {
    return;
  }
  if (next?.resetId && next.resetId !== S.resetId) {
    resetting = true;
    location.reload();
  }
});
/* ---------- audio ---------- */
let AC;
function au() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
  }
  if (AC && AC.state === 'suspended') AC.resume();
}
let vc = 0;
function tone(f, d = 0.1, t = 'square', v = 0.08, sl = 0, dl = 0) {
  if (!AC || (musicPlaying ? S.musicOff : S.mute) || vc > 14) return;
  vc++;
  const o = AC.createOscillator(),
    n = AC.createGain(),
    s = AC.currentTime + dl;
  o.type = t;
  o.frequency.setValueAtTime(f, s);
  if (sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + sl), s + d);
  n.gain.setValueAtTime(v, s);
  n.gain.exponentialRampToValueAtTime(0.001, s + d);
  o.connect(n).connect(AC.destination);
  o.onended = () => vc--;
  o.start(s);
  o.stop(s + d + 0.03);
}
let NB = null;
function noise(d = 0.1, v = 0.08) {
  if (!AC || (musicPlaying ? S.musicOff : S.mute) || vc > 14) return;
  if (!NB) {
    NB = AC.createBuffer(1, AC.sampleRate * 0.3, AC.sampleRate);
    const a = NB.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (rnd() * 2 - 1) * (1 - i / a.length);
  }
  vc++;
  const s = AC.createBufferSource(),
    n = AC.createGain(),
    t = AC.currentTime;
  s.buffer = NB;
  n.gain.setValueAtTime(v, t);
  n.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(n).connect(AC.destination);
  s.onended = () => vc--;
  s.start();
  s.stop(t + d);
}
let lh = 0;
const SFX = {
  click: () => tone(660, 0.06, 'square', 0.06, 200),
  no: () => tone(150, 0.12, 'square', 0.06, -50),
  shoot: () => tone(520 + rnd() * 90, 0.07, 'square', 0.025, -300),
  hit: () => {
    const n = performance.now();
    if (n - lh > 45) {
      lh = n;
      tone(220, 0.06, 'sawtooth', 0.05, -100);
    }
  },
  kill: (s) => {
    tone(300 + s * 35, 0.12, 'triangle', 0.09, 300);
    noise(0.08, 0.04);
  },
  gem: (s) => tone(700 + s * 45, 0.07, 'sine', 0.05, 400),
  coin: () => {
    tone(988, 0.06, 'square', 0.04);
    tone(1319, 0.12, 'square', 0.04, 0, 0.06);
  },
  hurt: () => {
    tone(170, 0.25, 'sawtooth', 0.12, -120);
    noise(0.2, 0.1);
  },
  lvl: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.07, 0, i * 0.08)),
  buy: () => {
    tone(880, 0.08, 'square', 0.06);
    tone(1175, 0.08, 'square', 0.06, 0, 0.07);
    tone(1568, 0.14, 'square', 0.06, 0, 0.14);
  },
  over: () => [400, 320, 240, 160].forEach((f, i) => tone(f, 0.25, 'sawtooth', 0.09, -40, i * 0.15)),
  boss: () => {
    tone(90, 0.7, 'sawtooth', 0.14, -30);
    tone(95, 0.7, 'square', 0.08, -30, 0.05);
  },
};
const NT = [0, 3, 7, 10, 12, 10, 7, 3],
  BS = [110, 110, 130.8, 98];
let mi = 0,
  musicPlaying = false;
setInterval(() => {
  if (!AC || S.musicOff || document.hidden || mode === 'over' || mode === 'paused' || mode === 'dead')
    return;
  musicPlaying = true;
  const boss = run?.boss,
    frenzy = run && run.frenzy > run.t;
  const melody = frenzy ? [0, 7, 12, 16, 19, 16, 12, 7] : boss ? [0, 1, 7, 6, 3, 1, -2, -5] : NT;
  if (mi % 2 === 0) tone((boss ? 0.65 : 1) * BS[((mi / 8) | 0) % 4], 0.28, 'triangle', 0.05);
  if (boss || frenzy) noise(0.055, 0.025);
  tone(
    (boss ? 220 + boss.id * 8 : 440) * 2 ** (melody[mi % 8] / 12),
    0.14,
    frenzy ? 'square' : 'sine',
    0.022,
  );
  musicPlaying = false;
  mi++;
}, 230);
const vib = (p) => {
  try {
    !S.vibrationOff && navigator.vibrate && navigator.vibrate(p);
  } catch (e) {}
};
const pos = (e) => {
  const r = cv.getBoundingClientRect();
  return [e.clientX - r.left, e.clientY - r.top];
};
cv.addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || jid !== null) return;
  [jx, jy] = pos(e);
  jx0 = jx;
  jy0 = jy;
  jid = e.pointerId;
  cv.setPointerCapture(jid);
});
cv.addEventListener('pointermove', (e) => {
  if (e.pointerId !== jid) return;
  [jx, jy] = pos(e);
  const dx = jx - jx0,
    dy = jy - jy0,
    m = Math.hypot(dx, dy),
    mx = 60 * U;
  if (m > mx) {
    jx0 = jx - (dx / m) * mx;
    jy0 = jy - (dy / m) * mx;
  }
});
const pu = (e) => {
  if (e.pointerId === jid) jid = null;
};
cv.addEventListener('pointerup', pu);
cv.addEventListener('pointercancel', pu);
addEventListener('keydown', (e) => (keys[e.key.toLowerCase()] = 1));
addEventListener('keyup', (e) => (keys[e.key.toLowerCase()] = 0));
function rs() {
  const r = cv.getBoundingClientRect();
  W = r.width;
  H = r.height;
  U = W / 360;
  D = Math.min(devicePixelRatio || 1, 1.5);
  cv.width = W * D;
  cv.height = H * D;
}
addEventListener('resize', rs);
