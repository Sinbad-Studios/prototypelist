// Procedural soundtrack and effects. Every note is synthesized with Web Audio
// from the score tables below, so the offline review file loads no audio and
// makes no network requests. Tracks are original compositions.
export const NONE = 'NONE', MENU = 'THEME_ADVENTURE_MENU', TAVERN = 'THEME_TAVERN',
  COMBAT = 'THEME_BATTLE_COMBAT', BOSS = 'THEME_BOSS_FIGHT';
export const CROSSFADE = .4, LOOKAHEAD = .12;
export const PERCUSSION = new Set(['kick', 'snare', 'hat', 'shaker', 'frame', 'tom', 'cymbal']);

const letters = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const pitchClass = name => (letters[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12) % 12;
export function midi(note) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(note);
  if (!m) throw new Error(`Bad note ${note}`);
  return 12 * (+m[2] + 1) + pitchClass(m[1]);
}
export const hz = n => 440 * 2 ** ((n - 69) / 12);
const scale = text => new Set(text.split(' ').map(pitchClass));

function chord(symbol) {
  const m = /^([A-G][#b]?)(m?)(?:\/([A-G][#b]?))?$/.exec(symbol);
  const root = pitchClass(m[1]);
  return { root, third: m[2] ? 3 : 4, bass: m[3] ? pitchClass(m[3]) : root };
}
const progression = text => text.trim().split(/\s+/).map(chord);
// Root, third, fifth, octave and tenth above the root in one octave.
function tones(ch, octave) {
  const r = 12 * (octave + 1) + ch.root;
  return [r, r + ch.third, r + 7, r + 12, r + 12 + ch.third];
}
const low = pc => 36 + pc; // octave 2

// A loop of 16th-note steps. Each step lists the notes that start on it.
function score(bars, meter = 16) {
  const steps = Array.from({ length: bars * meter }, () => []);
  const put = (step, ev) => steps[step % steps.length].push(ev);
  return {
    steps,
    // "C5:4 F5:4 -:2 …": note names with lengths in 16ths; "-" rests, "|" reads as a bar line.
    line(text, voice, bar, vel, part = 'melody') {
      let step = bar * meter;
      for (const token of text.trim().split(/\s+/)) {
        if (token === '|') continue;
        const [note, len] = token.split(':');
        if (note !== '-') put(step, { voice, notes: [midi(note)], len: +len, vel, part });
        step += +len;
      }
    },
    // One bar of rhythm: 'x' accent, 'o' softer, '.' rest.
    beat(bar, pattern, ev) {
      [...pattern].forEach((c, i) => {
        if (c !== '.') put(bar * meter + i, { len: 1, notes: [], part: 'drums', ...ev, vel: ev.vel * (c === 'x' ? 1 : .55) });
      });
    },
    at(bar, step, ev) { put(bar * meter + step, { part: 'band', ...ev }); },
  };
}

function harbor() {
  const s = score(16);
  s.line(`C5:4 F5:4 A5:6 G5:2 | G5:4 E5:4 C5:8 | D5:4 F5:4 A5:4 D6:4 | C6:6 Bb5:2 A5:4 G5:4 |
    A5:4 C6:4 F6:6 E6:2 | D6:4 C6:4 G5:8 | Bb5:4 A5:4 G5:4 F5:4 | E5:4 G5:4 C6:8`, 'flute', 0, .15);
  s.line(`-:8 A5:4 D6:4 | F6:6 E6:2 D6:4 C6:4 | A5:8 C6:4 A5:4 | G5:12 -:4 |
    D6:4 E6:4 F6:4 D6:4 | Bb5:4 D6:4 F6:8 | G6:4 F6:4 E6:4 D6:4 | E6:8 C6:8`, 'flute', 8, .15);
  progression('F C/E Dm Bb F C Bb C Dm Bb F C Dm Bb Gm C').forEach((ch, bar) => {
    const mid = tones(ch, 4), under = tones(ch, 3);
    [0, 1, 2, 3, 2, 1, 0, 2].forEach((k, i) => s.at(bar, i * 2, { voice: 'marimba', notes: [mid[k]], len: 2, vel: i % 2 ? .09 : .13 }));
    [[0, 0], [6, 2], [8, 1], [12, 2]].forEach(([step, k]) => s.at(bar, step, { voice: 'pizz', notes: [under[k]], len: 2, vel: .09 }));
    s.at(bar, 0, { voice: 'bass', notes: [low(ch.bass)], len: 7, vel: .2 });
    s.at(bar, 8, { voice: 'bass', notes: [low(ch.root + 7)], len: 7, vel: .15 });
    s.beat(bar, 'x.......x.......', { voice: 'frame', vel: .26 });
    s.beat(bar, '..o...o...o...o.', { voice: 'shaker', vel: .08 });
  });
  return s.steps;
}

function trade() {
  const s = score(16), tune = `D5:2 E5:2 F5:4 A5:4 G5:2 F5:2 | G5:6 B5:2 D6:4 B5:4 | A5:2 G5:2 F5:4 E5:4 D5:4 |
    B4:4 D5:4 G5:8 | A5:4 C6:4 A5:4 F5:4 | G5:6 E5:2 C5:8 | B5:4 A5:4 G5:4 B5:4 | A5:12 -:4`;
  s.line(tune, 'pluck', 0, .19);
  s.line(tune, 'flute', 8, .15);
  progression('Dm G Dm G F C G Dm Dm G Dm G F C G Dm').forEach((ch, bar) => {
    const mid = tones(ch, 4);
    s.at(bar, 0, { voice: 'pad', notes: mid.slice(0, 3), len: 16, vel: .045 });
    if (bar >= 8) [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, i) => s.at(bar, i * 2, { voice: 'marimba', notes: [mid[k]], len: 2, vel: .09 }));
    else [0, 1, 2, 3].forEach((k, i) => s.at(bar, i * 4 + 2, { voice: 'pluck', notes: [mid[k] - 12], len: 2, vel: .07 }));
    s.at(bar, 0, { voice: 'bass', notes: [low(ch.bass)], len: 6, vel: .18 });
    s.at(bar, 10, { voice: 'bass', notes: [low(ch.root + 7)], len: 4, vel: .13 });
    s.beat(bar, 'x.......x.......', { voice: 'frame', vel: .25 });
    s.beat(bar, 'o.o.o.o.o.o.o.o.', { voice: 'shaker', vel: .06 });
  });
  return s.steps;
}

function tavern() {
  const s = score(16, 12), tune = `D5:4 G5:4 B5:4 | C6:6 B5:2 A5:4 | A5:4 F#5:4 D5:4 | G5:8 B5:4 |
    E5:4 G5:4 B5:4 | C6:4 E6:4 C6:4 | B5:4 A5:4 F#5:4 | G5:12`;
  s.line(tune, 'flute', 0, .15);
  s.line(tune, 'pluck', 8, .18);
  progression('G C D G Em C D G G C D G Em C D G').forEach((ch, bar) => {
    const mid = tones(ch, 4);
    s.at(bar, 0, { voice: 'pizz', notes: [low(ch.root)], len: 3, vel: .2 });
    s.at(bar, 4, { voice: 'marimba', notes: [mid[1], mid[2]], len: 2, vel: .08 });
    s.at(bar, 8, { voice: 'marimba', notes: [mid[0], mid[2]], len: 2, vel: .07 });
    s.beat(bar, 'x...o...o...', { voice: 'frame', vel: .22 });
    s.beat(bar, '....o...o..o', { voice: 'shaker', vel: .08 });
  });
  return s.steps;
}

function shieldwall() {
  const s = score(16);
  s.line(`D5:4 A4:2 D5:2 F5:4 E5:2 D5:2 | F5:6 D5:2 Bb4:8 | C5:4 E5:2 G5:2 C6:4 Bb5:2 A5:2 | A5:8 E5:4 C#5:4 |
    D5:4 F5:4 A5:4 D6:4 | D6:6 C6:2 Bb5:4 F5:4 | G5:4 Bb5:4 A5:4 G5:4 | E5:4 C#5:4 A4:8`, 'horn', 0, .14, 'lead');
  s.line(`A5:6 G5:2 F5:4 C6:4 | G5:8 E5:4 C5:4 | F5:4 E5:4 D5:4 A5:4 | Bb5:8 F5:8 |
    G5:4 A5:4 Bb5:4 D6:4 | F6:8 D6:8 | E6:4 C#6:4 A5:4 E5:4 | A5:16`, 'horn', 8, .14, 'lead');
  progression('Dm Bb C A Dm Bb Gm A F C Dm Bb Gm Dm A A').forEach((ch, bar) => {
    const under = tones(ch, 3), mid = tones(ch, 4);
    [0, 0, 2, 0, 0, 0, 2, 3].forEach((k, i) => s.at(bar, i * 2, { voice: 'strings', notes: [under[k]], len: 1, vel: i % 4 ? .07 : .1 }));
    s.at(bar, 0, { voice: 'brass', notes: mid.slice(0, 3), len: 6, vel: .085 });
    s.at(bar, 10, { voice: 'brass', notes: mid.slice(0, 3), len: 2, vel: .07 });
    s.at(bar, 0, { voice: 'bass', notes: [low(ch.root)], len: 4, vel: .2 });
    s.at(bar, 8, { voice: 'bass', notes: [low(ch.root)], len: 4, vel: .16 });
    s.beat(bar, 'x.......x.......', { voice: 'kick', vel: .5 });
    s.beat(bar, 'x..ox.o.x..oxoxo', { voice: 'snare', vel: .15 });
    s.beat(bar, 'o.o.o.o.o.o.o.o.', { voice: 'hat', vel: .05 });
    if (bar % 2 === 0) s.at(bar, 0, { voice: 'timpani', notes: [low(ch.root)], len: 8, vel: .3 });
    if (bar % 8 === 7) s.beat(bar, '............oooo', { voice: 'timpani', notes: [low(ch.root)], vel: .24 });
  });
  return s.steps;
}

function ford() {
  const s = score(16);
  s.line(`A4:2 Bb4:2 A4:4 F#4:4 G4:2 A4:2 | Bb4:4 A4:2 G4:2 Bb4:8 | A4:4 F#4:4 D4:8 | C5:4 Bb4:4 G4:8 |
    A4:2 Bb4:2 C5:4 D5:4 C5:2 Bb4:2 | Bb4:6 G4:2 Eb5:8 | D5:4 Bb4:4 G4:4 Bb4:4 | A4:16`, 'brass', 0, .1, 'lead');
  s.line(`D5:4 Eb5:4 D5:4 Bb4:4 | C5:4 Eb5:4 G5:8 | F#5:4 D5:4 A4:8 | G4:4 Bb4:4 Eb5:8 |
    D5:2 C5:2 Bb4:4 G4:4 Bb4:4 | C5:4 Eb5:4 C5:4 G4:4 | Bb4:4 C5:4 Eb5:4 G5:4 | F#5:8 D5:8`, 'brass', 8, .1, 'lead');
  progression('D Eb D Cm D Eb Gm D Gm Cm D Eb Gm Cm Eb D').forEach((ch, bar) => {
    const under = tones(ch, 3);
    [0, 0, 3, 0, 2, 0, 3, 2, 0, 0, 3, 0, 2, 1, 2, 3].forEach((k, i) => s.at(bar, i, { voice: 'strings', notes: [under[k]], len: 1, vel: i % 4 ? .05 : .085 }));
    s.at(bar, 0, { voice: 'pad', notes: tones(ch, 4).slice(0, 3), len: 16, vel: .03 });
    s.at(bar, 0, { voice: 'bass', notes: [low(ch.root)], len: 3, vel: .2 });
    s.at(bar, 6, { voice: 'bass', notes: [low(ch.root)], len: 2, vel: .15 });
    s.at(bar, 10, { voice: 'bass', notes: [low(ch.root + 7)], len: 2, vel: .14 });
    s.beat(bar, 'x..x..x...x..x..', { voice: 'tom', vel: .28 });
    s.beat(bar, 'x.........x.....', { voice: 'kick', vel: .42 });
    s.beat(bar, '....x.......x...', { voice: 'snare', vel: .19 });
    s.beat(bar, 'oooooooooooooooo', { voice: 'hat', vel: .035 });
    if (bar % 4 === 3) s.at(bar, 14, { voice: 'brass', notes: tones(ch, 4).slice(0, 3), len: 2, vel: .08 });
  });
  return s.steps;
}

function warden() {
  const s = score(16), chords = progression('Cm Ab Fm G Cm Ab Bb G Ab Eb Fm G Ab Bb G G');
  s.line(`C5:8 Eb5:4 D5:4 | C5:4 Ab4:4 Eb5:8 | F5:4 Ab5:4 C6:4 F5:4 | D5:8 B4:8 |
    C5:4 D5:4 Eb5:4 G5:4 | Ab5:8 Eb5:8 | F5:4 D5:4 Bb4:4 D5:4 | B4:8 G4:8`, 'horn', 0, .13, 'lead');
  s.line(`Eb5:4 C5:4 Ab4:4 C5:4 | Bb4:4 Eb5:4 G5:8 | Ab5:4 G5:4 F5:4 C5:4 | B4:4 D5:4 G5:8 |
    C6:8 Ab5:8 | Bb5:4 F5:4 D5:4 Bb4:4 | B4:4 D5:4 F5:4 B5:4 | G5:16`, 'horn', 8, .13, 'lead');
  chords.forEach((ch, bar) => {
    const under = tones(ch, 3), mid = tones(ch, 4);
    s.at(bar, 0, { voice: 'choir', notes: [under[0], under[2], under[3]], len: 16, vel: .05 });
    [0, 3, 6, 10].forEach(step => s.at(bar, step, { voice: 'brass', notes: mid.slice(0, 3), len: 2, vel: step ? .065 : .09 }));
    [0, 0, 3, 0, 0, 3, 0, 2, 0, 0, 3, 0, 2, 0, 3, 2].forEach((k, i) => s.at(bar, i, { voice: 'strings', notes: [under[k]], len: 1, vel: .05 }));
    s.at(bar, 0, { voice: 'bass', notes: [low(ch.root)], len: 6, vel: .22 });
    s.at(bar, 8, { voice: 'bass', notes: [low(ch.root)], len: 6, vel: .18 });
    s.beat(bar, 'x.....x.x.......', { voice: 'kick', vel: .5 });
    s.beat(bar, '....x.......x..o', { voice: 'snare', vel: .19 });
    s.beat(bar, 'o.o.o.o.o.o.o.o.', { voice: 'hat', vel: .045 });
    s.beat(bar, 'x.......x.......', { voice: 'timpani', notes: [low(ch.root)], vel: .3 });
    if (bar % 4 === 3) s.beat(bar, '........oooooooo', { voice: 'timpani', notes: [low(chords[(bar + 1) % 16].root)], vel: .2 });
  });
  return s.steps;
}

const track = (id, name, scene, bpm, key, notes, meter, build) => ({ id, name, scene, bpm, key, scale: scale(notes), meter, steps: build() });
export const TRACKS = Object.fromEntries([
  track('harbor', 'Harbor Dawn', MENU, 118, 'F major', 'F G A Bb C D E', 16, harbor),
  track('trade', 'Trade Winds', MENU, 118, 'D Dorian', 'D E F G A B C', 16, trade),
  track('tavern', 'Lantern Tavern', TAVERN, 132, 'G major, 3/4', 'G A B C D E F#', 12, tavern),
  track('shieldwall', 'Shieldwall March', COMBAT, 140, 'D minor', 'D E F G A Bb C C#', 16, shieldwall),
  track('ford', 'Skirmish at the Ford', COMBAT, 140, 'D Phrygian dominant', 'D Eb F# G A Bb C', 16, ford),
  track('warden', 'Warden of the Keep', BOSS, 152, 'C minor', 'C D Eb F G Ab Bb B', 16, warden),
].map(t => [t.id, t]));
export const DEFAULT_TRACKS = { [MENU]: 'harbor', [TAVERN]: 'tavern', [COMBAT]: 'shieldwall', [BOSS]: 'warden' };
export const stepSeconds = t => 60 / t.bpm / 4;

const cue = (voice, notes, at, len, vel) => ({ voice, notes: notes.split(' ').map(midi), at, len, vel });
export const STINGERS = {
  victory: { name: 'Victory fanfare', length: 2.7, notes: [
    ...'C4 E4 G4 C5 E5 G5 C6'.split(' ').map((n, i) => cue('pluck', n, i * .07, 1.3, .2)),
    cue('brass', 'C4 E4 G4 C5', .52, 1.5, .12), cue('timpani', 'C2', .52, 1.1, .38),
    cue('flute', 'G5', .52, .45, .14), cue('flute', 'C6', 1, 1.3, .16), cue('pad', 'C4 E4 G4', .52, 1.8, .05),
  ] },
  defeat: { name: 'Defeat', length: 3.6, notes: [
    cue('pad', 'C4 Eb4 G4', 0, .75, .06), cue('pad', 'Ab3 C4 F4', .7, .75, .06), cue('pad', 'G3 C4 Eb4', 1.4, .75, .06),
    cue('pad', 'G3 B3 D4', 2.1, .6, .06), cue('pad', 'C3 G3 C4 Eb4', 2.6, 1.5, .07),
    cue('horn', 'G4', 0, .7, .1), cue('horn', 'F4', .7, .7, .1), cue('horn', 'Eb4', 1.4, .7, .1),
    cue('horn', 'D4', 2.1, .5, .09), cue('horn', 'C4', 2.6, 1.3, .1), cue('bass', 'C2', 2.6, 1.4, .2),
  ] },
};

// Synthesis primitives. Each voice wires short-lived nodes into `out`.
// v9: s.cents shifts the pitch of every oscillator, noise source and filter
// in one call (detune works on top of frequency sweeps), for the ±6% hit
// variation.
function osc(s, type, f, t, end, detune = 0) {
  const o = s.ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (detune || s.cents) o.detune.setValueAtTime(detune + (s.cents || 0), t);
  o.start(t);
  o.stop(end + .05);
  return o;
}
function noise(s, t, end) {
  const n = s.ctx.createBufferSource();
  n.buffer = s.noise;
  n.loop = true;
  if (s.cents) n.detune?.setValueAtTime(s.cents, t);
  n.start(t, Math.random() * .5);
  n.stop(end + .05);
  return n;
}
function filter(s, type, f, q = .7) {
  const b = s.ctx.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  if (s.cents && b.detune) b.detune.value = s.cents;
  return b;
}
// Plucked or struck: fast attack, exponential decay.
function hit(s, t, attack, peak, end) {
  const g = s.ctx.createGain(), p = g.gain;
  p.setValueAtTime(.0001, t);
  p.linearRampToValueAtTime(Math.max(.0002, peak), t + attack);
  p.exponentialRampToValueAtTime(.0001, end);
  return g;
}
// Held: attack, sustain for the note, then release.
function held(s, t, d, attack, peak, release) {
  const g = s.ctx.createGain(), p = g.gain, off = t + Math.max(attack, d);
  p.setValueAtTime(.0001, t);
  p.linearRampToValueAtTime(Math.max(.0002, peak), t + attack);
  p.setValueAtTime(Math.max(.0002, peak), off);
  p.exponentialRampToValueAtTime(.0001, off + release);
  return g;
}
function wire(s, src, chain, out, pan = 0, echo = 0) {
  let node = src;
  for (const n of chain) { node.connect(n); node = n; }
  if (pan && s.ctx.createStereoPanner) {
    const p = s.ctx.createStereoPanner();
    p.pan.value = pan;
    node.connect(p);
    node = p;
  }
  node.connect(out);
  if (echo && s.echo) {
    const send = s.ctx.createGain();
    send.gain.value = echo;
    node.connect(send);
    send.connect(s.echo);
  }
}
function vibrato(s, o, f, t, end, depth = .006, rate = 5.3) {
  const lfo = osc(s, 'sine', rate, t, end), g = s.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(f * depth, t + .25);
  lfo.connect(g);
  g.connect(o.frequency);
}
function sweep(param, from, to, t, length) {
  param.setValueAtTime(from, t);
  param.exponentialRampToValueAtTime(to, t + length);
}

export const VOICES = {
  marimba(s, t, fs, d, v, out) {
    for (const f of fs) {
      wire(s, osc(s, 'sine', f, t, t + .75), [hit(s, t, .003, v, t + .75)], out, -.2, .22);
      wire(s, osc(s, 'sine', f * 3.93, t, t + .13), [hit(s, t, .002, v * .28, t + .13)], out, -.2);
    }
  },
  pluck(s, t, fs, d, v, out) {
    for (const f of fs) {
      const lp = filter(s, 'lowpass', 3200);
      sweep(lp.frequency, 3200, 900, t, .4);
      wire(s, osc(s, 'triangle', f, t, t + .95), [lp, hit(s, t, .004, v, t + .95)], out, .25, .3);
      wire(s, osc(s, 'sine', f * 2, t, t + .35), [hit(s, t, .003, v * .3, t + .35)], out, .25);
    }
  },
  pizz(s, t, fs, d, v, out) {
    for (const f of fs) {
      const lp = filter(s, 'lowpass', 1600, 1.2);
      sweep(lp.frequency, 1600, 480, t, .16);
      wire(s, osc(s, 'sawtooth', f, t, t + .3), [lp, hit(s, t, .004, v, t + .3)], out, .15);
    }
  },
  flute(s, t, fs, d, v, out) {
    for (const f of fs) {
      const end = t + d + .16, body = osc(s, 'sine', f, t, end);
      vibrato(s, body, f, t + .18, end);
      wire(s, body, [held(s, t, d, .06, v, .15)], out, .05, .14);
      wire(s, osc(s, 'triangle', f * 2, t, end), [held(s, t, d, .08, v * .1, .12)], out, .05);
      wire(s, noise(s, t, t + .14), [filter(s, 'bandpass', f * 2, 2), hit(s, t, .02, v * .18, t + .14)], out, .05);
    }
  },
  bass(s, t, fs, d, v, out) {
    for (const f of fs) wire(s, osc(s, 'triangle', f, t, t + d + .12), [filter(s, 'lowpass', 700), held(s, t, d, .012, v, .12)], out);
  },
  pad(s, t, fs, d, v, out) {
    fs.forEach((f, i) => {
      for (const cents of [-7, 7]) {
        wire(s, osc(s, 'sawtooth', f, t, t + d + .55, cents), [filter(s, 'lowpass', 600, .6), held(s, t, d, .35, v, .5)], out, (i % 2 ? .3 : -.3) * Math.sign(cents));
      }
    });
  },
  brass(s, t, fs, d, v, out) {
    for (const f of fs) {
      for (const cents of [-6, 6]) {
        const lp = filter(s, 'lowpass', 350, 1.1);
        lp.frequency.setValueAtTime(350, t);
        lp.frequency.linearRampToValueAtTime(2300, t + .05);
        lp.frequency.exponentialRampToValueAtTime(1250, t + .28);
        wire(s, osc(s, 'sawtooth', f, t, t + d + .14, cents), [lp, held(s, t, d, .025, v * .7, .12)], out, -.12);
      }
    }
  },
  horn(s, t, fs, d, v, out) {
    for (const f of fs) {
      const end = t + d + .2, body = osc(s, 'sawtooth', f, t, end);
      vibrato(s, body, f, t + .25, end, .005, 5);
      const lp = filter(s, 'lowpass', 400, .9);
      lp.frequency.setValueAtTime(400, t);
      lp.frequency.linearRampToValueAtTime(1700, t + .07);
      lp.frequency.exponentialRampToValueAtTime(1100, t + .4);
      wire(s, body, [lp, held(s, t, d, .05, v, .18)], out, .1, .12);
      wire(s, osc(s, 'triangle', f, t, end), [held(s, t, d, .05, v * .5, .18)], out, .1);
    }
  },
  strings(s, t, fs, d, v, out) {
    for (const f of fs) {
      for (const cents of [-5, 5]) wire(s, osc(s, 'sawtooth', f, t, t + .17, cents), [filter(s, 'lowpass', 1500), hit(s, t, .004, v * .6, t + .17)], out, .2);
    }
  },
  choir(s, t, fs, d, v, out) {
    fs.forEach((f, i) => {
      const end = t + d + .75;
      for (const [type, formant, q] of [['sawtooth', 700, 3], ['triangle', 1150, 4]]) {
        const o = osc(s, type, f, t, end);
        vibrato(s, o, f, t + .4, end, .005, 4.8);
        wire(s, o, [filter(s, 'bandpass', formant, q), held(s, t, d, .5, v * 1.6, .7)], out, i % 2 ? .25 : -.25, .1);
      }
    });
  },
  kick(s, t, fs, d, v, out) {
    const o = osc(s, 'sine', 150, t, t + .36);
    sweep(o.frequency, 150, 42, t, .13);
    wire(s, o, [hit(s, t, .002, v, t + .36)], out);
  },
  snare(s, t, fs, d, v, out) {
    wire(s, noise(s, t, t + .18), [filter(s, 'highpass', 1100), hit(s, t, .002, v, t + .18)], out, .05);
    wire(s, osc(s, 'triangle', 190, t, t + .1), [hit(s, t, .002, v * .6, t + .1)], out);
  },
  hat(s, t, fs, d, v, out) {
    wire(s, noise(s, t, t + .05), [filter(s, 'highpass', 7500), hit(s, t, .001, v, t + .05)], out, .25);
  },
  shaker(s, t, fs, d, v, out) {
    wire(s, noise(s, t, t + .08), [filter(s, 'bandpass', 5600, 1.2), hit(s, t, .012, v, t + .08)], out, -.25);
  },
  frame(s, t, fs, d, v, out) {
    const o = osc(s, 'sine', 130, t, t + .32);
    sweep(o.frequency, 130, 70, t, .1);
    wire(s, o, [hit(s, t, .003, v, t + .32)], out);
    wire(s, noise(s, t, t + .07), [filter(s, 'lowpass', 500), hit(s, t, .002, v * .5, t + .07)], out);
  },
  tom(s, t, fs, d, v, out) {
    const o = osc(s, 'sine', 160, t, t + .42);
    sweep(o.frequency, 160, 92, t, .08);
    wire(s, o, [hit(s, t, .003, v, t + .42)], out, -.1);
    wire(s, noise(s, t, t + .08), [filter(s, 'lowpass', 900), hit(s, t, .002, v * .4, t + .08)], out);
  },
  timpani(s, t, fs, d, v, out) {
    for (const f of fs) {
      const end = t + Math.min(1.4, d + .4), o = osc(s, 'sine', f * 1.12, t, end);
      sweep(o.frequency, f * 1.12, f, t, .06);
      wire(s, o, [hit(s, t, .004, v, end)], out);
      wire(s, osc(s, 'triangle', f * 2.01, t, t + .36), [hit(s, t, .004, v * .25, t + .36)], out);
      wire(s, noise(s, t, t + .06), [filter(s, 'lowpass', 260), hit(s, t, .002, v * .4, t + .06)], out);
    }
  },
  cymbal(s, t, fs, d, v, out) {
    wire(s, noise(s, t, t + 1.2), [filter(s, 'highpass', 6000), hit(s, t, .003, v, t + 1.2)], out, .3);
  },
};

// Interface and combat effects. Tonal chimes and clanks, not noise beds.
function blip(s, t, f, length, v, out, type = 'sine') {
  wire(s, osc(s, type, f, t, t + length), [hit(s, t, .002, v, t + length)], out);
}
export const EFFECTS = {
  select(s, t, out) { blip(s, t, 1250, .05, .08, out); blip(s, t + .012, 2500, .03, .03, out); },
  hover(s, t, out) { blip(s, t, 2600, .03, .025, out); },
  energy(s, t, out) { blip(s, t, hz(88), .6, .09, out); blip(s, t + .07, hz(95), .7, .07, out); },
  slash(s, t, out) {
    const bp = filter(s, 'bandpass', 3500, 1.4);
    sweep(bp.frequency, 3500, 700, t, .16);
    wire(s, noise(s, t, t + .18), [bp, hit(s, t, .01, .3, t + .18)], out);
    blip(s, t + .03, 1900, .14, .03, out, 'triangle');
  },
  release(s, t, out) {
    const bp = filter(s, 'bandpass', 4200, 2);
    sweep(bp.frequency, 4200, 1400, t, .12);
    wire(s, noise(s, t, t + .13), [bp, hit(s, t, .005, .22, t + .13)], out);
    const o = osc(s, 'sine', 220, t, t + .09);
    sweep(o.frequency, 220, 110, t, .08);
    wire(s, o, [hit(s, t, .002, .12, t + .09)], out);
  },
  burst(s, t, out) {
    wire(s, noise(s, t, t + .14), [filter(s, 'lowpass', 2800), hit(s, t, .001, .45, t + .14)], out);
    const o = osc(s, 'sine', 140, t, t + .13);
    sweep(o.frequency, 140, 60, t, .12);
    wire(s, o, [hit(s, t, .001, .3, t + .13)], out);
  },
  magic(s, t, out) {
    const o = osc(s, 'sine', 320, t, t + .38);
    sweep(o.frequency, 320, 1250, t, .3);
    wire(s, o, [hit(s, t, .02, .12, t + .38)], out);
    blip(s, t + .05, 1660, .3, .04, out, 'triangle');
    wire(s, noise(s, t, t + .36), [filter(s, 'bandpass', 1800, 4), hit(s, t, .05, .08, t + .36)], out);
  },
  impact(s, t, out) {
    const o = osc(s, 'sine', 120, t, t + .5);
    sweep(o.frequency, 120, 34, t, .45);
    wire(s, o, [hit(s, t, .003, .55, t + .5)], out);
    wire(s, noise(s, t, t + .16), [filter(s, 'lowpass', 300), hit(s, t, .002, .3, t + .16)], out);
  },
  shatter(s, t, out) {
    wire(s, noise(s, t, t + .26), [filter(s, 'highpass', 4000), hit(s, t, .002, .2, t + .26)], out);
    blip(s, t, 2900, .2, .04, out); blip(s, t + .02, 4100, .18, .03, out);
  },
  whoosh(s, t, out) {
    const bp = filter(s, 'bandpass', 900, 1.5);
    sweep(bp.frequency, 900, 2400, t, .2);
    wire(s, noise(s, t, t + .22), [bp, hit(s, t, .05, .14, t + .22)], out);
  },
  // v9 layered combat effects. Melee: a steel whoosh as the swing starts,
  // then on contact a sub-bass thump (80 → 35 Hz) and a 2.4 kHz blade ring.
  swing(s, t, out) {
    const bp = filter(s, 'bandpass', 900, 1.1);
    sweep(bp.frequency, 900, 3800, t, .14);
    wire(s, noise(s, t, t + .17), [bp, hit(s, t, .04, .2, t + .17)], out);
  },
  cleave(s, t, out) {
    const sub = osc(s, 'sine', 80, t, t + .32);
    sweep(sub.frequency, 80, 35, t, .28);
    wire(s, sub, [hit(s, t, .003, .5, t + .32)], out);
    wire(s, noise(s, t, t + .09), [filter(s, 'lowpass', 1400), hit(s, t, .001, .32, t + .09)], out);
    for (const [k, v, d] of [[1, .07, .45], [2.71, .03, .25], [4.1, .015, .16]]) blip(s, t + .004, 2400 * k, d, v, out);
  },
  // Warhammer, tower shield and cleavers: more thump, a duller ring.
  heavy(s, t, out) {
    const sub = osc(s, 'sine', 70, t, t + .45);
    sweep(sub.frequency, 70, 30, t, .4);
    wire(s, sub, [hit(s, t, .003, .62, t + .45)], out);
    wire(s, noise(s, t, t + .2), [filter(s, 'lowpass', 600), hit(s, t, .002, .45, t + .2)], out);
    blip(s, t + .01, 1150, .3, .04, out, 'triangle');
    blip(s, t + .01, 1730, .22, .025, out);
  },
  // Spear: a short rising hiss, a thump and the ring.
  thrust(s, t, out) {
    const bp = filter(s, 'bandpass', 2600, 2.2);
    sweep(bp.frequency, 1600, 4200, t, .06);
    wire(s, noise(s, t, t + .08), [bp, hit(s, t, .002, .28, t + .08)], out);
    const sub = osc(s, 'sine', 95, t, t + .22);
    sweep(sub.frequency, 95, 40, t, .2);
    wire(s, sub, [hit(s, t, .002, .38, t + .22)], out);
    blip(s, t + .006, 2400, .3, .05, out);
    blip(s, t + .006, 3550, .18, .02, out);
  },
  // Daggers: two quick slices.
  stab(s, t, out) {
    for (const d of [0, .055]) {
      const bp = filter(s, 'bandpass', 4200, 2);
      sweep(bp.frequency, 5200, 2200, t + d, .05);
      wire(s, noise(s, t + d, t + d + .06), [bp, hit(s, t + d, .001, .24, t + d + .06)], out);
      blip(s, t + d + .004, 3100, .12, .025, out);
    }
    const sub = osc(s, 'sine', 110, t, t + .16);
    sweep(sub.frequency, 110, 50, t, .14);
    wire(s, sub, [hit(s, t, .002, .25, t + .16)], out);
  },
  // Bow: a taut string twang, then a high air whistle while the arrow flies.
  twang(s, t, out) {
    const o = osc(s, 'triangle', 196, t, t + .22);
    sweep(o.frequency, 240, 150, t, .2);
    wire(s, o, [filter(s, 'lowpass', 2200), hit(s, t, .001, .26, t + .22)], out);
    wire(s, noise(s, t, t + .05), [filter(s, 'highpass', 2500), hit(s, t, .001, .12, t + .05)], out);
    EFFECTS.whistle(s, t + .02, out);
  },
  whistle(s, t, out) {
    const bp = filter(s, 'bandpass', 3200, 6);
    sweep(bp.frequency, 4800, 2400, t, .24);
    wire(s, noise(s, t, t + .25), [bp, held(s, t, .12, .04, .09, .12)], out);
  },
  // Crossbow: a mechanical trigger click and a heavier string.
  trigger(s, t, out) {
    wire(s, noise(s, t, t + .025), [filter(s, 'highpass', 3000), hit(s, t, .0005, .3, t + .025)], out);
    blip(s, t, 2900, .03, .05, out, 'square');
    const o = osc(s, 'triangle', 130, t + .015, t + .2);
    sweep(o.frequency, 170, 95, t + .015, .18);
    wire(s, o, [filter(s, 'lowpass', 1600), hit(s, t + .015, .001, .3, t + .2)], out);
    EFFECTS.whistle(s, t + .03, out);
  },
  // An arrow or bolt landing: a fletching thud.
  thud(s, t, out) {
    wire(s, noise(s, t, t + .07), [filter(s, 'bandpass', 900, 1.2), hit(s, t, .001, .34, t + .07)], out);
    const o = osc(s, 'sine', 160, t, t + .14);
    sweep(o.frequency, 160, 70, t, .12);
    wire(s, o, [hit(s, t, .001, .32, t + .14)], out);
    blip(s, t + .01, 520, .08, .03, out, 'triangle');
  },
  // Pistol: a punchy crack with a short echo tail. `pan` places the shooter.
  pistol(s, t, out, pan = 0) {
    wire(s, noise(s, t, t + .09), [filter(s, 'highpass', 900), hit(s, t, .0005, .55, t + .09)], out, pan, .32);
    const o = osc(s, 'sine', 180, t, t + .12);
    sweep(o.frequency, 180, 55, t, .1);
    wire(s, o, [hit(s, t, .001, .42, t + .12)], out, pan);
    blip(s, t, 1900, .04, .04, out, 'square');
  },
  // Sniper: a supersonic crack over a heavy boom.
  rifle(s, t, out) {
    wire(s, noise(s, t, t + .05), [filter(s, 'highpass', 2500), hit(s, t, .0003, .6, t + .05)], out, 0, .38);
    wire(s, noise(s, t, t + .32), [filter(s, 'lowpass', 900), hit(s, t + .004, .002, .45, t + .32)], out);
    const o = osc(s, 'sine', 120, t, t + .4);
    sweep(o.frequency, 120, 32, t, .36);
    wire(s, o, [hit(s, t, .002, .55, t + .4)], out);
  },
  // A round landing.
  bullet(s, t, out) {
    wire(s, noise(s, t, t + .05), [filter(s, 'bandpass', 1800, 1.5), hit(s, t, .0005, .3, t + .05)], out);
    const o = osc(s, 'sine', 140, t, t + .1);
    sweep(o.frequency, 140, 60, t, .09);
    wire(s, o, [hit(s, t, .001, .28, t + .1)], out);
  },
  // Holy light: a bell stack and a high shimmer.
  holy(s, t, out) {
    for (const [f, v, d] of [[1047, .06, .7], [1568, .035, .55], [2637, .02, .4]]) blip(s, t, f, d, v, out);
    wire(s, noise(s, t, t + .4), [filter(s, 'bandpass', 7000, 5), held(s, t, .15, .05, .05, .2)], out);
  },
  // Shields: a resonant crystal chime as they rise, a heavy clang when one
  // soaks a hit.
  shield(s, t, out) {
    for (const [f, v, d] of [[523, .07, .9], [784, .04, .7], [1307, .045, .6], [2149, .035, .45], [3177, .025, .3]]) blip(s, t, f, d, v, out);
    wire(s, noise(s, t, t + .45), [filter(s, 'bandpass', 6000, 4), held(s, t, .2, .05, .05, .25)], out);
    wire(s, noise(s, t, t + .1), [filter(s, 'bandpass', 3000, 3), hit(s, t, .002, .12, t + .1)], out);
  },
  clang(s, t, out) {
    for (const [f, v, d] of [[311, .14, .55], [741, .09, .42], [1187, .07, .34], [1834, .05, .26], [2771, .035, .18]]) blip(s, t, f, d, v, out, 'triangle');
    wire(s, noise(s, t, t + .06), [filter(s, 'bandpass', 2400, 1.5), hit(s, t, .0005, .4, t + .06)], out);
    const o = osc(s, 'sine', 90, t, t + .25);
    sweep(o.frequency, 90, 45, t, .22);
    wire(s, o, [hit(s, t, .002, .35, t + .25)], out);
  },
  // Heals and buffs: a harp/bell arpeggio C5–E5–G5–B5 over a warm pad swell.
  heal(s, t, out) {
    ['C5', 'E5', 'G5', 'B5', 'C6'].forEach((n, i) => {
      const f = hz(midi(n));
      blip(s, t + i * .06, f, .9, .06, out, 'triangle');
      blip(s, t + i * .06, f * 2, .5, .025, out);
    });
    for (const [n, detune] of [['C4', -6], ['G4', 6], ['E5', -4]]) {
      wire(s, osc(s, 'sawtooth', hz(midi(n)), t, t + 1.1, detune), [filter(s, 'lowpass', 900, .5), held(s, t, .5, .35, .018, .5)], out);
    }
  },
  // Crits and super-effective hits: a bass drop and a glassy, electric crackle.
  boom(s, t, out) {
    const o = osc(s, 'sine', 95, t, t + .9);
    sweep(o.frequency, 95, 26, t, .8);
    wire(s, o, [hit(s, t, .004, .7, t + .9)], out);
    wire(s, noise(s, t, t + .35), [filter(s, 'lowpass', 220), hit(s, t, .003, .45, t + .35)], out);
    for (let i = 0; i < 7; i++) {
      const at = t + .02 + i * .028 + Math.random() * .015;
      wire(s, noise(s, at, at + .03), [filter(s, 'highpass', 5000 + i * 700), hit(s, at, .0005, .16, at + .03)], out);
    }
    blip(s, t + .01, 3700, .3, .03, out);
    blip(s, t + .03, 5300, .22, .02, out);
  },
  // Card interactions: a magnetic snap-lock when a card is queued, a soft
  // reverse whoosh when one is undone.
  snap(s, t, out) {
    wire(s, noise(s, t, t + .03), [filter(s, 'highpass', 2600), hit(s, t, .0005, .28, t + .03)], out);
    const o = osc(s, 'sine', 640, t, t + .12);
    sweep(o.frequency, 260, 880, t, .05);
    wire(s, o, [hit(s, t, .001, .12, t + .12)], out);
    const low = osc(s, 'sine', 120, t + .01, t + .12);
    sweep(low.frequency, 120, 70, t + .01, .1);
    wire(s, low, [hit(s, t + .01, .001, .22, t + .12)], out);
  },
  unsnap(s, t, out) {
    const bp = filter(s, 'bandpass', 2400, 1.4);
    sweep(bp.frequency, 2400, 700, t, .2);
    const g = s.ctx.createGain(), p = g.gain;
    p.setValueAtTime(.0001, t);
    p.exponentialRampToValueAtTime(.16, t + .17);
    p.exponentialRampToValueAtTime(.0001, t + .21);
    wire(s, noise(s, t, t + .22), [bp, g], out);
  },
  // v7 card deal: a short papery flick per card.
  flick(s, t, out) {
    const bp = filter(s, 'bandpass', 4200, 1.3);
    sweep(bp.frequency, 5600, 2300, t, .07);
    wire(s, noise(s, t, t + .08), [bp, hit(s, t, .002, .17, t + .08)], out);
    blip(s, t + .012, 1700, .05, .022, out, 'triangle');
  },
  // Victory stars: a bell partial stack per star (E6, G6, C7), then a bright
  // C-major run and shimmer when all three are earned.
  chime(s, t, out, i = 0) {
    const f = hz(midi(['E6', 'G6', 'C7'][i] || 'C7'));
    for (const [k, v, d] of [[1, .09, 1.1], [2.76, .035, .5], [5.4, .018, .25]]) blip(s, t, f * k, d, v, out);
    wire(s, noise(s, t, t + .08), [filter(s, 'highpass', 6000), hit(s, t, .002, .05, t + .08)], out);
  },
  fanfare(s, t, out) {
    ['C6', 'E6', 'G6', 'C7', 'E7'].forEach((n, i) => blip(s, t + i * .055, hz(midi(n)), .9, .055, out, 'triangle'));
    for (const n of ['C5', 'G5', 'C6']) blip(s, t + .3, hz(midi(n)), 1.4, .04, out);
    wire(s, noise(s, t + .28, t + 1.2), [filter(s, 'bandpass', 7200, 5), hit(s, t + .28, .2, .05, t + 1.2)], out);
  },
};

const icons = {
  music: on => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0${on ? '' : 'M2 2l20 20'}"/></svg>`,
  sfx: on => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z${on ? 'M16 9q3 3 0 6M19 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6'}"/></svg>`,
};
const groups = [[MENU, 'Adventure · menu & map'], [TAVERN, 'Barracks & market'], [COMBAT, 'Battle'], [BOSS, 'Boss']];

class Player {
  constructor(manager, id) {
    const { ctx } = manager;
    this.track = TRACKS[id];
    this.step = 0;
    this.length = this.track.steps.length;
    this.dur = stepSeconds(this.track);
    this.gain = ctx.createGain();
    this.lead = ctx.createGain();
    this.gain.connect(manager.music);
    this.lead.connect(this.gain);
    this.lead.gain.value = manager.intensity || manager.tense ? 1 : .3;
    this.until = null;
  }
}

// v9: what lands on contact and what leaves the weapon, by hero.
export const VARIATION = .06;
export const LANDING = { swd: 'cleave', spr: 'thrust', asn: 'stab', tnk: 'heavy', arc: 'thud', xbow: 'thud', due: 'bullet', snp: 'bullet', mag: 'burst', char_healer: 'holy' };
export const RELEASE = { arc: 'twang', xbow: 'trigger', due: 'pistol', snp: 'rifle', mag: 'magic', char_healer: 'holy' };

export class SoundtrackManager {
  constructor(save) {
    this.save = save;
    this.ducked = false;
    this.players = [];
    this.intensity = 0;
    this.lastHover = 0;
    this.theme = NONE;
    this.current = null;
    this.manual = null;
    this.cue = null;
  }
  bind(settings) {
    this.settings = settings;
    settings.tracks ||= {};
    for (const [scene, id] of Object.entries(settings.tracks)) if (TRACKS[id]?.scene !== scene) delete settings.tracks[scene];
    this.theme = NONE;
    this.scene(MENU);
  }
  trackFor(theme) {
    return theme === NONE ? null : this.manual || this.settings.tracks[theme] || DEFAULT_TRACKS[theme];
  }
  init() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!this.ctx) {
      try { this.ctx = new Context(); } catch { return; }
      const ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.connect(ctx.destination);
      this.limiter = ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -14;
      this.limiter.ratio.value = 6;
      this.limiter.connect(this.master);
      this.music = ctx.createGain();
      // v9: crits briefly pull the music down through this gain.
      this.dipper = ctx.createGain();
      this.music.connect(this.dipper);
      this.dipper.connect(this.limiter);
      this.fx = ctx.createGain();
      this.fx.connect(this.master);
      // v9: a short slap-back echo for gunshots, on the effects bus.
      const slap = ctx.createDelay(.5), back = ctx.createGain(), wet = ctx.createGain();
      slap.delayTime.value = .11;
      back.gain.value = .25;
      wet.gain.value = .35;
      slap.connect(back);
      back.connect(slap);
      slap.connect(wet);
      wet.connect(this.fx);
      const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.synth = { ctx, noise };
      this.sfx = { ctx, noise, echo: slap };
      this.space();
      this.mix();
      this.timer = setInterval(() => this.tick(), 25);
      ctx.onstatechange = () => this.paint();
      this.start(this.trackFor(this.theme));
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {});
    this.paint();
  }
  // Hall reverb plus a ping-pong delay for plucked parts.
  space() {
    const ctx = this.ctx, length = Math.floor(ctx.sampleRate * 2.2);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = impulse.getChannelData(c);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    }
    const hall = ctx.createConvolver(), send = ctx.createGain();
    hall.buffer = impulse;
    send.gain.value = .2;
    this.music.connect(send);
    send.connect(hall);
    hall.connect(this.limiter);
    const input = ctx.createGain(), left = ctx.createDelay(1), right = ctx.createDelay(1);
    const feedback = ctx.createGain(), wet = ctx.createGain();
    left.delayTime.value = right.delayTime.value = .34;
    feedback.gain.value = .3;
    wet.gain.value = .5;
    input.connect(left);
    left.connect(right);
    right.connect(feedback);
    feedback.connect(left);
    if (ctx.createChannelMerger) {
      const merge = ctx.createChannelMerger(2);
      left.connect(merge, 0, 0);
      right.connect(merge, 0, 1);
      merge.connect(wet);
    } else { left.connect(wet); right.connect(wet); }
    wet.connect(this.music);
    this.synth.echo = input;
  }
  scene(theme) {
    if (theme !== this.theme) this.manual = null;
    if (theme !== COMBAT && theme !== BOSS) this.tense = false;
    const changed = this.settings.currentTheme !== theme;
    this.theme = theme;
    this.settings.currentTheme = theme;
    if (theme !== NONE) this.cue = null;
    this.start(this.trackFor(theme));
    this.paint();
    if (changed) this.save();
  }
  // Pick from the dropdown: play now, and remember it for its own context.
  pick(id) {
    const t = TRACKS[id];
    if (!t) return;
    this.settings.tracks[t.scene] = id;
    this.manual = t.scene === this.theme ? null : id;
    this.cue = null;
    this.start(id);
    this.paint();
    this.save();
  }
  start(id) {
    if (id === this.current && (this.players.some(p => !p.until) || !this.ctx)) return;
    this.current = id;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const p of this.players) {
      if (p.until) continue;
      p.until = now + CROSSFADE;
      p.gain.gain.cancelScheduledValues(now);
      p.gain.gain.setValueAtTime(p.gain.gain.value, now);
      p.gain.gain.linearRampToValueAtTime(.0001, now + CROSSFADE);
    }
    if (!id) return;
    const p = new Player(this, id);
    p.gain.gain.setValueAtTime(.0001, now);
    p.gain.gain.linearRampToValueAtTime(1, now + CROSSFADE);
    p.next = now + .05;
    this.players.push(p);
  }
  tick(now = this.ctx?.currentTime) {
    if (!this.ctx) return;
    for (const p of this.players) {
      if (p.next < now - .05) {
        // A suspended or throttled tab skips ahead rather than piling notes up.
        const missed = Math.ceil((now - p.next) / p.dur);
        p.step = (p.step + missed) % p.length;
        p.next += missed * p.dur;
      }
      while (p.next < now + LOOKAHEAD && (!p.until || p.next < p.until)) {
        for (const ev of p.track.steps[p.step]) this.render(ev, p.next, p.dur, ev.part === 'lead' ? p.lead : p.gain);
        if (this.tense && !p.until && (p.track.scene === COMBAT || p.track.scene === BOSS)) this.tension(p);
        p.step = (p.step + 1) % p.length;
        p.next += p.dur;
      }
    }
    const done = this.players.filter(p => p.until && now > p.until + 1.5);
    for (const p of done) p.gain.disconnect();
    if (done.length) this.players = this.players.filter(p => !done.includes(p));
  }
  render(ev, time, dur, out) {
    VOICES[ev.voice](this.synth, time, ev.notes.map(hz), ev.len * dur, ev.vel, out);
  }
  // The battle lead line rises while fighters clash and settles in planning.
  clash(on) {
    this.intensity = on ? 1 : 0;
    if (!this.ctx) return;
    for (const p of this.players) p.lead.gain.setTargetAtTime(on || this.tense ? 1 : .3, this.ctx.currentTime, .15);
  }
  // v7: while any fighter is below 30% HP, battle and boss tracks keep the
  // full lead line and add driving eighth-note hats, a tom pulse and a fill.
  danger(on) {
    on = Boolean(on);
    if (this.tense === on) return;
    this.tense = on;
    if (this.ctx) for (const p of this.players) p.lead.gain.setTargetAtTime(on || this.intensity ? 1 : .3, this.ctx.currentTime, .3);
    this.paint();
  }
  tension(p) {
    const s = p.step, t = p.next, d = p.dur;
    if (s % 2 === 0) VOICES.hat(this.synth, t, [8000], d, s % 4 ? .035 : .055, p.gain);
    if (s % 8 === 6) VOICES.tom(this.synth, t, [hz(43)], d * 2, .16, p.gain);
    if (s % 16 === 14) VOICES.snare(this.synth, t, [190], d, .08, p.gain);
  }
  stinger(won) {
    const s = STINGERS[won ? 'victory' : 'defeat'];
    this.scene(NONE);
    this.cue = s.name;
    clearTimeout(this.cueTimer);
    this.cueTimer = setTimeout(() => { this.cue = null; this.paint(); }, s.length * 1000);
    this.paint();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + .05;
    for (const n of s.notes) VOICES[n.voice](this.synth, t + n.at, n.notes.map(hz), n.len, n.vel, this.music);
  }
  mix() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime, s = this.settings;
    const fade = (param, value, speed = .05) => param.setTargetAtTime(value, now, speed);
    fade(this.master.gain, document.hidden ? 0 : 1);
    fade(this.music.gain, s.isMusicMuted ? 0 : s.musicVolume * (this.ducked ? .08 : 1), .08);
    fade(this.fx.gain, s.isSfxMuted || this.ducked ? 0 : s.sfxVolume);
  }
  duck(on) { this.ducked = on; this.mix(); this.paint(); }
  // vary: ±6% pitch and gain, so repeated hits never sound identical.
  play(key, { vary = false, arg } = {}) {
    if (!this.ctx || this.settings.isSfxMuted || document.hidden || this.ducked || !EFFECTS[key]) return;
    const now = this.ctx.currentTime;
    if (key === 'hover') {
      if (now - this.lastHover < .09) return;
      this.lastHover = now;
    }
    if (!vary) return EFFECTS[key](this.sfx, now, this.fx, arg);
    const out = this.ctx.createGain();
    out.gain.value = 1 + (Math.random() * 2 - 1) * VARIATION;
    out.connect(this.fx);
    EFFECTS[key]({ ...this.sfx, cents: 1200 * Math.log2(1 + (Math.random() * 2 - 1) * VARIATION) }, now, out, arg);
  }
  // Hit-stop audio dip: the music drops to 30% and comes back over 0.45 s.
  dip() {
    if (!this.ctx || !this.dipper) return;
    const g = this.dipper.gain, now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(.3, now);
    g.linearRampToValueAtTime(1, now + .45);
  }
  // Chimes timed to the victory stars as they pop in (see STAR_POP in art.js).
  stars(count, start = .45, gap = .32) {
    if (!this.ctx || this.settings.isSfxMuted || document.hidden || this.ducked) return 0;
    const t = this.ctx.currentTime + start;
    for (let i = 0; i < count; i++) EFFECTS.chime(this.synth, t + i * gap, this.fx, i);
    if (count === 3) EFFECTS.fanfare(this.synth, t + 3 * gap - .06, this.fx);
    return count;
  }
  // One landed beat of combat playback (v9: layered and varied per weapon).
  // The swing or shot that led to it was cued earlier (cue below).
  action(c) {
    if (c.braced) return this.play('shield');
    if (c.healed) return this.play('heal', { vary: true });
    if (c.type === 'miss') return this.play('whoosh', { vary: true });
    if (c.shatter) this.play('shatter', { vary: true });
    else if (c.absorbed > 0) this.play('clang', { vary: true });
    if (c.isCrit || c.matchup === 'strong') {
      this.play('boom', { vary: true });
      this.dip();
    } else if (c.isKilled || c.cinematic) this.play('impact');
    if (c.type === 'hit' || c.type === 'counter') this.play(LANDING[c.units[c.attackerId]?.hero] || 'cleave', { vary: true });
  }
  // A melee swing starting (kind 'swing') or a shot leaving the weapon
  // ('fire'). A Duelist card with one hit fires both pistols: bang-bang.
  strike(c, kind) {
    const unit = c.units?.[c.attackerId], hero = unit?.hero, pan = unit ? (unit.side ? .22 : -.22) : 0;
    const key = kind === 'swing' ? 'swing' : RELEASE[hero];
    if (!key) return;
    this.play(key, { vary: true, arg: pan });
    if (hero === 'due' && kind === 'fire' && c.stage === 'lead' && c.last && this.ctx) {
      setTimeout(() => this.play('pistol', { vary: true, arg: -pan }), 70);
    }
  }
  label() {
    const s = this.settings;
    if (this.ducked) return 'Ad · audio lowered';
    if (!this.ctx || this.ctx.state !== 'running') return 'Tap for audio';
    if (s.isMusicMuted || !s.musicVolume) return 'Music off';
    if (this.cue) return `♪ ${this.cue}`;
    return this.current ? `♪ Now playing: ${TRACKS[this.current].name}${this.tense ? ' · Intense' : ''}` : '♪ Quiet';
  }
  controls() {
    const s = this.settings;
    const options = groups.map(([scene, title]) => `<optgroup label="${title}">${Object.values(TRACKS).filter(t => t.scene === scene)
      .map(t => `<option value="${t.id}">${t.name} · ${t.bpm} BPM</option>`).join('')}</optgroup>`).join('');
    return `<div class="audio-bar"><span class="brand-mini">Vanguard <b>Duel</b></span>
      <button data-sound="mix" class="playing" aria-haspopup="true" aria-expanded="false"></button>
      <button data-sound="music" aria-label="Music"></button><button data-sound="sfx" aria-label="Sound effects"></button>
      <div class="audio-panel" hidden><label>Track<select data-track aria-label="Choose a track">${options}</select></label>
      ${['musicVolume', 'sfxVolume'].map((key, i) => `<label>${i ? 'SFX' : 'Music'}<input data-volume="${key}" type="range" min="0" max="100" value="${Math.round(s[key] * 100)}"><output></output></label>`).join('')}</div></div>`;
  }
  paint() {
    const s = this.settings, label = this.label();
    for (const bar of document.querySelectorAll('.audio-bar')) {
      const pill = bar.querySelector('.playing');
      if (pill.textContent !== label) pill.textContent = label;
      for (const [id, active, text] of [['music', !s.isMusicMuted, 'Music'], ['sfx', !s.isSfxMuted, 'SFX']]) {
        const b = bar.querySelector(`[data-sound=${id}]`);
        if (b.getAttribute('aria-pressed') === String(active)) continue;
        b.setAttribute('aria-pressed', active);
        b.innerHTML = icons[id](active) + text;
      }
      const select = bar.querySelector('[data-track]');
      if (select && this.current && select.value !== this.current) select.value = this.current;
      for (const slider of bar.querySelectorAll('input')) {
        slider.value = Math.round(100 * s[slider.dataset.volume]);
        slider.nextElementSibling.textContent = slider.value + '%';
      }
    }
  }
  attach() {
    const control = e => {
      const b = e.target.closest('[data-sound]');
      if (!b) {
        if (!e.target.closest('.audio-panel')) for (const panel of document.querySelectorAll('.audio-panel')) {
          panel.hidden = true; panel.parentElement.querySelector('.playing').setAttribute('aria-expanded', false);
        }
        return;
      }
      if (b.dataset.sound === 'mix') {
        const box = b.parentElement.querySelector('.audio-panel');
        box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); return;
      }
      const prop = b.dataset.sound === 'music' ? 'isMusicMuted' : 'isSfxMuted';
      this.settings[prop] = !this.settings[prop];
      this.mix(); this.paint(); this.save();
    };
    document.addEventListener('click', control);
    document.addEventListener('pointerdown', () => this.init(), true);
    document.addEventListener('keydown', () => this.init(), true);
    document.addEventListener('input', e => {
      if (!e.target.dataset.volume) return;
      this.settings[e.target.dataset.volume] = +e.target.value / 100;
      this.mix(); this.paint(); this.save();
    });
    document.addEventListener('change', e => { if (e.target.matches?.('[data-track]')) this.pick(e.target.value); });
    document.addEventListener('visibilitychange', () => {
      this.mix();
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend?.().catch(() => {});
      else this.ctx.resume().catch(() => {});
    });
    document.addEventListener('pointerover', e => {
      if (e.pointerType === 'mouse' && e.target.closest('button:enabled') && !e.target.closest('button').contains(e.relatedTarget)) this.play('hover');
    });
  }
}
