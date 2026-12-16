// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BY_ID, starterDeck } from '../public/games/vanguardduel/cards.js';
import { createBattle, resolveRound } from '../public/games/vanguardduel/engine.js';
import { PACE, SLOW_MO, SPEEDS, cinematic, dashEase, popup, roundLength, timeAt, timeline, wallLength } from '../public/games/vanguardduel/animator.js';
import { BOSS, COMBAT, CROSSFADE, MENU, NONE, PERCUSSION, STINGERS, SoundtrackManager, TAVERN, TRACKS, VOICES, stepSeconds } from '../public/games/vanguardduel/sound.js';
import * as meta from '../public/games/vanguardduel/meta.js';

const deck = (hero, ids = []) => ({ hero, cards: [...new Set([...ids, ...starterDeck(hero)])].slice(0, 4) });
function round(hero, ids, foes = ['tnk', 'swd', 'arc'], tweak = () => {}) {
  const b = createBattle({ seed: 115, squads: [['tnk', deck(hero, ids), 'arc'].map(s => typeof s === 'string' ? { hero: s } : s), foes.map(hero => ({ hero }))],
    opening: [ids.map(id => ({ id, hero }))] });
  b.teams[0].energy = 10;
  tweak(b);
  return resolveRound(b, [ids.map(id => b.teams[0].hand.find(c => c.id === id).key), []]).events;
}
const close = (a, b) => expect(a).toBeCloseTo(b, 6);

describe('CombatAnimator pacing (1.0×)', () => {
  it('uses the v5 kinematic beats, the v4 banner and pause, and the cubic-bezier(0.22, 1, 0.36, 1) dash', () => {
    expect(PACE).toMatchObject({ reveal: .65, crouch: .12, dash: .32, swing: .24, contact: .45, flip: .3, draw: .28, flight: .26,
      recoil: .18, flash: .15, breathe: .35 });
    expect(SLOW_MO).toMatchObject({ rate: .35, wall: .65, zoom: 1.4, hitstop: .15, crit: 150 });
    expect(SPEEDS).toEqual([1, 1.5]);
    expect([dashEase(0), dashEase(1)]).toEqual([0, 1]);
    expect(dashEase(.5)).toBeGreaterThan(.85);
    for (let x = 0; x < 1; x += .05) expect(dashEase(x + .05)).toBeGreaterThanOrEqual(dashEase(x));
  });

  it('reveals, crouches, dashes, swings to contact, flips home and breathes for one melee card', () => {
    const clips = timeline(round('swd', ['card_swd_pommel_bash']));
    expect(clips[0].stage).toBe('shields');
    const hit = clips.find(c => c.type === 'hit');
    expect(hit).toMatchObject({ stage: 'lead', first: true, last: true, melee: true, reveal: .65 });
    close(hit.motion, .12 + .32 + .24 * .45);
    close(hit.impact, .65 + .548);
    close(hit.length, hit.impact + .24 * .55 + .3 + .35);
    expect(['reveal', 'approach', 'impact', 'settle'].map((p, i) => timeAt(hit, [.3, .9, 1.25, 1.6][i]).phase)).toEqual(['reveal', 'approach', 'impact', 'settle']);
  });

  it('draws for 280 ms, flies a 260 ms projectile and lets the target recoil for 180 ms', () => {
    const hit = timeline(round('arc', ['card_arc_quick_nock'])).find(c => c.type === 'hit');
    expect(hit).toMatchObject({ melee: false, ranged: true });
    close(hit.motion, .28 + .26);
    close(hit.length, .65 + .54 + .18 + .35);
  });

  it('groups a multi-hit or area card under one reveal and staggers its later hits', () => {
    const shots = timeline(round('due', ['card_due_twin_tap'])).filter(c => c.type === 'hit');
    expect(shots.map(c => [c.stage, c.reveal, c.first, c.last])).toEqual([['lead', .65, true, false], ['follow', 0, false, true]]);
    close(shots[1].motion, PACE.burst);
    const rain = timeline(round('arc', ['card_arc_celestial_rain'])).filter(c => c.type === 'hit');
    expect(rain.map(c => c.targetId)).toEqual([3, 4, 5]);
    expect(rain.slice(1).map(c => c.motion)).toEqual([PACE.spread, PACE.spread]);
    expect(rain.map(c => c.targets)).toEqual(Array(3).fill([3, 4, 5]));
  });

  it('triggers 0.35× slow motion for Majestic cards, crits of 150+ and knockouts by a strike', () => {
    expect(cinematic({ type: 'hit', cardId: 'card_swd_pommel_bash', isCrit: true, damage: 150 })).toBe(true);
    expect(cinematic({ type: 'hit', cardId: 'card_swd_pommel_bash', isCrit: true, damage: 149 })).toBe(false);
    expect(cinematic({ type: 'hit', cardId: 'card_swd_pommel_bash', isKilled: true, damage: 20 })).toBe(true);
    expect(cinematic({ type: 'counter', isKilled: true, damage: 20 })).toBe(true);
    expect(cinematic({ type: 'dot', isKilled: true, damage: 20 })).toBe(false);
    expect(cinematic({ type: 'hit', cardId: 'card_swd_lionheart_exec', damage: 90 })).toBe(true);
    // Only the lead strike of a Majestic area card goes slow unless a later hit is itself big.
    const rain = timeline(round('arc', ['card_arc_celestial_rain'])).filter(c => c.type === 'hit');
    expect(rain[0].cinematic).toBe(true);
    expect(rain.slice(1).every(c => c.cinematic === (c.isKilled || (c.isCrit && c.damage >= 150)))).toBe(true);
  });

  it('maps wall time through the v7 0.65 s of 0.35× motion, a 150 ms hit-stop, then normal speed', () => {
    const hit = timeline(round('swd', ['card_swd_lionheart_exec'])).find(c => c.type === 'hit');
    expect(hit.cinematic).toBe(true);
    const scene = .35 * .65, from = hit.impact - scene;
    close(hit.slow.from, from);
    expect(timeAt(hit, from - .01)).toMatchObject({ phase: 'approach' });
    const mid = timeAt(hit, from + .5);
    expect(mid.phase).toBe('slow');
    close(mid.time, from + .5 * .35);
    expect(timeAt(hit, from + .7)).toEqual({ time: hit.impact, phase: 'hitstop' });
    expect(timeAt(hit, from + .65 + .15 + .2).time).toBeCloseTo(hit.impact + .2, 6);
    close(wallLength(hit), hit.length + scene * (1 / .35 - 1) + .15);
    expect(hit.ring).toBe(hit.isKilled ? 'crimson' : 'gold');
  });

  it('keeps the full 0.65 s of slow motion when a quick follow-up hit is the knockout', () => {
    const [clip] = timeline([{ type: 'hit', play: 1, attackerId: 1, targetId: 4, cardId: 'card_due_twin_tap', damage: 60, isKilled: true,
      units: [{}, { range: 'Ranged' }, {}, {}, { shield: 0 }] }]).filter(c => c.type === 'hit');
    clip.impact = .15; clip.reveal = 0; clip.length = .15 + clip.tail;
    clip.slow = { from: 0, to: .15, after: .35 * .65 - .15 };
    let slow = 0;
    for (let t = 0; t < wallLength(clip); t += .001) if (timeAt(clip, t).phase === 'slow') slow += .001;
    expect(slow).toBeCloseTo(.65, 2);
    expect(timeAt(clip, .15 / .35 + .07).phase).toBe('hitstop');
    close(timeAt(clip, wallLength(clip)).time, clip.length);
  });

  it('slows the first super-effective hit of a play, but not weak or neutral ones', () => {
    expect(cinematic({ type: 'hit', cardId: 'card_arc_quick_nock', damage: 60, matchup: 'strong' })).toBe(true);
    expect(cinematic({ type: 'hit', cardId: 'card_arc_quick_nock', damage: 60, matchup: 'strong' }, false)).toBe(false);
    expect(cinematic({ type: 'hit', cardId: 'card_arc_quick_nock', damage: 60, matchup: 'weak' })).toBe(false);
    expect(cinematic({ type: 'hit', cardId: 'card_arc_quick_nock', damage: 60, matchup: 'neutral' })).toBe(false);
    const flurry = timeline(round('due', ['card_due_twin_tap'], ['arc', 'swd', 'tnk'])).filter(c => c.type === 'hit');
    expect(flurry.map(c => c.matchup)).toEqual(['strong', 'strong']);
    expect(flurry.map(c => c.cinematic)).toEqual([true, Boolean(flurry[1].isKilled || (flurry[1].isCrit && flurry[1].damage >= 150))]);
  });

  it('scales a whole round by the 1.5× battle speed', () => {
    const clips = timeline(round('swd', ['card_swd_pommel_bash', 'card_swd_blade_flurry']));
    close(roundLength(clips, 1.5) * 1.5, roundLength(clips));
    expect(roundLength(clips)).toBeGreaterThan(3);
  });

  it('formats readable popups and detects a shield break', () => {
    expect(popup({ type: 'hit', damage: 145 })).toBe('-145!');
    expect(popup({ type: 'hit', damage: 290, isCrit: true })).toBe('CRIT! -290');
    expect(popup({ type: 'heal', healed: 85 })).toBe('+85 HEAL');
    expect(popup({ type: 'dot', damage: 30 })).toBe('-30');
    expect(popup({ type: 'miss' })).toBe('MISS');
    const broken = timeline(round('swd', ['card_swd_pommel_bash'], undefined, b => { b.fighters[3].shield = 20; })).find(c => c.type === 'hit');
    expect(broken.shatter).toBe(true);
  });
});

// Records every node and scheduled start without real audio hardware.
class Param {
  constructor(value = 0) { this.value = value; this.calls = []; }
  setValueAtTime(v, t) { this.value = v; this.calls.push(['set', v, t]); }
  linearRampToValueAtTime(v, t) { this.calls.push(['linear', v, t]); }
  exponentialRampToValueAtTime(v, t) { this.calls.push(['exp', v, t]); }
  setTargetAtTime(v, t) { this.target = v; this.calls.push(['target', v, t]); }
  cancelScheduledValues() {}
}
class Node {
  constructor(kind) { this.kind = kind; }
  connect(n) { return n; }
  disconnect() { this.gone = true; }
}
class FakeContext {
  constructor() { this.currentTime = 0; this.state = 'running'; this.sampleRate = 4000; this.destination = new Node('out'); this.starts = 0; }
  param(node, ...names) { for (const n of names) node[n] = new Param(1); return node; }
  source(kind, ...names) {
    const n = this.param(new Node(kind), ...names);
    n.start = () => { this.starts++; };
    n.stop = () => {};
    return n;
  }
  createGain() { return this.param(new Node('gain'), 'gain'); }
  createOscillator() { return this.source('osc', 'frequency', 'detune'); }
  createBufferSource() { return this.source('noise'); }
  createBiquadFilter() { return this.param(new Node('filter'), 'frequency', 'Q'); }
  createStereoPanner() { return this.param(new Node('pan'), 'pan'); }
  createDynamicsCompressor() { return this.param(new Node('comp'), 'threshold', 'ratio'); }
  createConvolver() { return new Node('hall'); }
  createDelay() { return this.param(new Node('delay'), 'delayTime'); }
  createChannelMerger() { return new Node('merge'); }
  createBuffer(channels, length) { const data = Array.from({ length: channels }, () => new Float32Array(length)); return { getChannelData: i => data[i] }; }
  resume() { return Promise.resolve(); }
  suspend() { return Promise.resolve(); }
}
function manager() {
  vi.stubGlobal('window', { AudioContext: FakeContext });
  vi.stubGlobal('document', { hidden: false, querySelectorAll: () => [], addEventListener() {} });
  const saves = [], settings = meta.audioSettings(), audio = new SoundtrackManager(() => saves.push(structuredClone(settings)));
  audio.bind(settings);
  audio.init();
  clearInterval(audio.timer);
  return { audio, settings, saves, ctx: audio.ctx };
}
function advance(audio, seconds) {
  for (let i = 0; i < seconds / .025; i++) { audio.ctx.currentTime += .025; audio.tick(); }
}
function onsets(audio, voice, seconds) {
  const times = [], original = VOICES[voice];
  VOICES[voice] = (s, t, ...rest) => { times.push(t); return original(s, t, ...rest); };
  try { advance(audio, seconds); } finally { VOICES[voice] = original; }
  return times;
}

describe('SoundtrackManager: synthesized music, stingers and HUD state', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('ships six original tracks, every melodic note inside its declared key', () => {
    const list = Object.values(TRACKS);
    expect(list.map(t => [t.id, t.scene, t.bpm])).toEqual([
      ['harbor', MENU, 118], ['trade', MENU, 118], ['tavern', TAVERN, 132],
      ['shieldwall', COMBAT, 140], ['ford', COMBAT, 140], ['warden', BOSS, 152]]);
    for (const t of list) {
      expect(t.steps).toHaveLength(16 * t.meter);
      const tones = t.steps.flat().filter(ev => !PERCUSSION.has(ev.voice) && ev.voice !== 'timpani');
      expect(tones.length, t.id).toBeGreaterThan(60);
      for (const ev of tones) for (const n of ev.notes) expect(t.scale.has(n % 12), `${t.id} ${ev.voice} ${n}`).toBe(true);
      expect(t.steps.flat().some(ev => ev.part === 'drums'), t.id).toBe(true);
    }
    const melody = t => t.steps.flat().filter(ev => ev.part === 'melody' || ev.part === 'lead').map(ev => ev.notes[0]).join();
    expect(new Set(list.map(melody)).size).toBe(6);
    for (const id of ['shieldwall', 'ford', 'warden']) expect(TRACKS[id].steps.flat().some(ev => ev.part === 'lead')).toBe(true);
    const voices = t => new Set(t.steps.flat().map(ev => ev.voice));
    expect([...voices(TRACKS.harbor)]).toEqual(expect.arrayContaining(['marimba', 'pizz', 'flute', 'frame']));
    expect([...voices(TRACKS.shieldwall)]).toEqual(expect.arrayContaining(['brass', 'snare', 'kick', 'horn']));
    expect([...voices(TRACKS.warden)]).toEqual(expect.arrayContaining(['choir', 'timpani', 'brass']));
  });

  it('plays a bright ascending victory arpeggio and a descending defeat line', () => {
    const harp = STINGERS.victory.notes.filter(n => n.voice === 'pluck').map(n => n.notes[0]);
    expect(harp.every((n, i) => !i || n > harp[i - 1])).toBe(true);
    expect(new Set(harp.map(n => n % 12))).toEqual(new Set([0, 4, 7]));
    const horn = STINGERS.defeat.notes.filter(n => n.voice === 'horn').map(n => n.notes[0]);
    expect(horn.every((n, i) => !i || n < horn[i - 1])).toBe(true);
  });

  it('waits for a gesture, then plays the menu theme at its tempo', () => {
    vi.stubGlobal('window', {});
    vi.stubGlobal('document', { hidden: false, querySelectorAll: () => [] });
    const idle = new SoundtrackManager(() => {});
    idle.bind(meta.audioSettings());
    expect(idle.label()).toBe('Tap for audio');
    const { audio } = manager();
    expect(audio.label()).toBe('♪ Now playing: Harbor Dawn');
    const drums = onsets(audio, 'frame', 6);
    close(drums[1] - drums[0], 2 * 60 / 118);
    expect(audio.ctx.starts).toBeGreaterThan(100);
  });

  it('crossfades over 400 ms to the battle, boss and tavern themes at their tempos', () => {
    const { audio, ctx } = manager();
    advance(audio, 1);
    const before = audio.players[0];
    audio.scene(COMBAT);
    const now = ctx.currentTime, next = audio.players.at(-1);
    expect(CROSSFADE).toBe(.4);
    expect(before.gain.gain.calls).toContainEqual(['linear', .0001, now + .4]);
    expect(next.gain.gain.calls).toContainEqual(['linear', 1, now + .4]);
    expect(audio.label()).toBe('♪ Now playing: Shieldwall March');
    const kicks = onsets(audio, 'kick', 4);
    close(kicks[1] - kicks[0], 2 * 60 / 140);
    expect(before.gain.gone).toBe(true);
    audio.scene(BOSS);
    const hits = onsets(audio, 'timpani', 3);
    close(hits[1] - hits[0], 2 * 60 / 152);
    audio.scene(TAVERN);
    const pulse = onsets(audio, 'frame', 3);
    close(pulse[1] - pulse[0], 60 / 132);
    expect(stepSeconds(TRACKS.tavern) * 12).toBeCloseTo(3 * 60 / 132, 9);
  });

  it('raises the battle lead while fighters clash', () => {
    const { audio } = manager();
    audio.scene(COMBAT);
    audio.clash(true);
    expect(audio.players.map(p => p.lead.gain.target)).toEqual(audio.players.map(() => 1));
    audio.clash(false);
    expect(audio.players.at(-1).lead.gain.target).toBe(.3);
  });

  it('v7: plays danger music while a fighter is below 30% HP, in battles only', () => {
    const { audio } = manager();
    audio.scene(COMBAT);
    advance(audio, 1);
    let layered = 0;
    const tension = audio.tension.bind(audio);
    audio.tension = p => { layered++; tension(p); };
    advance(audio, 2);
    expect(layered).toBe(0);
    audio.danger(true);
    expect(audio.label()).toBe('♪ Now playing: Shieldwall March · Intense');
    expect(audio.players.at(-1).lead.gain.target).toBe(1);
    // 2 s at 140 BPM is about 18 sixteenth steps, each one layered.
    advance(audio, 2);
    expect(layered).toBeGreaterThanOrEqual(17);
    // Per bar: a hat on every other step, a tom pulse and one snare fill.
    const hits = [], kept = {};
    for (const v of ['hat', 'tom', 'snare']) { kept[v] = VOICES[v]; VOICES[v] = () => hits.push(v); }
    try { for (let step = 0; step < 16; step++) tension({ step, next: step, dur: .1, gain: null }); } finally { Object.assign(VOICES, kept); }
    expect(['hat', 'tom', 'snare'].map(v => hits.filter(h => h === v).length)).toEqual([8, 2, 1]);
    audio.danger(false);
    expect(audio.label()).toBe('♪ Now playing: Shieldwall March');
    expect(audio.players.at(-1).lead.gain.target).toBe(.3);
    audio.danger(true);
    audio.scene(MENU);
    expect(audio.tense).toBe(false);
    expect(audio.label()).toBe('♪ Now playing: Harbor Dawn');
  });

  it('ducks music and silences effects during an ad, then restores the saved mix', () => {
    const { audio, settings } = manager();
    audio.duck(true);
    expect(audio.label()).toBe('Ad · audio lowered');
    expect(audio.music.gain.target).toBeCloseTo(settings.musicVolume * .08, 9);
    expect(audio.fx.gain.target).toBe(0);
    audio.duck(false);
    expect([audio.music.gain.target, audio.fx.gain.target]).toEqual([.5, .7]);
    expect(audio.current).toBe('harbor');
  });

  it('saves mute and volume, and remembers a picked track for its context', () => {
    const { audio, settings, saves } = manager();
    settings.isMusicMuted = true;
    audio.mix();
    expect(audio.music.gain.target).toBe(0);
    expect(audio.label()).toBe('Music off');
    settings.isMusicMuted = false; settings.musicVolume = .25;
    audio.mix();
    expect(audio.music.gain.target).toBe(.25);
    audio.pick('trade');
    expect(settings.tracks[MENU]).toBe('trade');
    expect(saves.at(-1).tracks[MENU]).toBe('trade');
    audio.scene(COMBAT);
    expect(audio.current).toBe('shieldwall');
    audio.scene(MENU);
    expect(audio.current).toBe('trade');
    audio.pick('warden');
    expect([audio.current, settings.tracks[BOSS], settings.tracks[MENU]]).toEqual(['warden', 'warden', 'trade']);
    audio.scene(TAVERN);
    expect(audio.current).toBe('tavern');
  });

  it('cuts to the victory or defeat stinger and stays quiet until Proceed', () => {
    const { audio } = manager();
    audio.scene(COMBAT);
    const notes = [], original = VOICES.pluck;
    VOICES.pluck = (s, t, fs, ...rest) => { notes.push(fs[0]); return original(s, t, fs, ...rest); };
    try { audio.stinger(true); } finally { VOICES.pluck = original; }
    clearTimeout(audio.cueTimer);
    expect(notes).toHaveLength(7);
    expect([audio.theme, audio.current, audio.label()]).toEqual([NONE, null, '♪ Victory fanfare']);
    expect(audio.players.every(p => p.until)).toBe(true);
    audio.scene(MENU);
    expect(audio.label()).toBe('♪ Now playing: Harbor Dawn');
    audio.stinger(false);
    clearTimeout(audio.cueTimer);
    expect(audio.label()).toBe('♪ Defeat');
  });

  it('migrates v3.1 ambience settings to the music mix', () => {
    expect(meta.audioSettings({ isAmbienceMuted: true, ambienceVolume: .3, sfxVolume: 2, currentTheme: 'THEME_BOSS_FIGHT' }))
      .toEqual({ isMusicMuted: true, isSfxMuted: false, musicVolume: .3, sfxVolume: 1, currentTheme: 'NONE', tracks: {} });
    expect(meta.audioSettings({ isMusicMuted: false, isAmbienceMuted: true, musicVolume: 0 })).toMatchObject({ isMusicMuted: false, musicVolume: 0 });
    expect(BY_ID.card_hlr_miracle_revival.text).toMatch(/revive/);
  });
});
