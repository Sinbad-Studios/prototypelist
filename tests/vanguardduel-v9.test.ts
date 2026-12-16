// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
// v9.0: mobile layout and touch play, hold-to-inspect, layered combat
// sound, and signature moves for every Unique and Majestic card.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { BY_ID, CARDS, starterDeck } from '../public/games/vanguardduel/cards.js';
import { createBattle, planningView, resolveRound } from '../public/games/vanguardduel/engine.js';
import { MAJESTIC_ZOOM, PACE, SLOW_MO, timeline } from '../public/games/vanguardduel/animator.js';
import { EFFECTS, LANDING, RELEASE, SoundtrackManager, VARIATION, hz, midi } from '../public/games/vanguardduel/sound.js';
import { HOLD, holdStep, inspectorBox, inspectorHtml } from '../public/games/vanguardduel/inspect.js';
import { EFFECTS as SIG_FX, MOVES, SIGNATURES, bodyAt, signatureOf } from '../public/games/vanguardduel/signature.js';
import * as meta from '../public/games/vanguardduel/meta.js';

const dir = new URL('../public/games/vanguardduel/', import.meta.url);
const read = name => readFileSync(new URL(name, dir), 'utf8');
const deck = (hero, ids = []) => ({ hero, cards: [...new Set([...ids, ...starterDeck(hero)])].slice(0, 4) });
function round(hero, ids, foes = ['tnk', 'swd', 'arc']) {
  const b = createBattle({ seed: 115, squads: [['tnk', deck(hero, ids), 'arc'].map(s => typeof s === 'string' ? { hero: s } : s), foes.map(h => ({ hero: h }))],
    opening: [ids.map(id => ({ id, hero }))] });
  b.teams[0].energy = 10;
  return resolveRound(b, [ids.map(id => b.teams[0].hand.find(c => c.id === id).key), []]).events;
}

// A recording Web Audio stand-in, as in v4-presentation.
class Param {
  constructor(value = 0) { this.value = value; this.calls = []; }
  setValueAtTime(v, t) { this.value = v; this.calls.push(['set', v, t]); }
  linearRampToValueAtTime(v, t) { this.calls.push(['linear', v, t]); }
  exponentialRampToValueAtTime(v, t) { this.calls.push(['exp', v, t]); }
  setTargetAtTime(v, t) { this.calls.push(['target', v, t]); }
  cancelScheduledValues() { this.calls.push(['cancel']); }
}
class Node {
  constructor(kind) { this.kind = kind; }
  connect(n) { return n; }
  disconnect() {}
}
class FakeContext {
  constructor() { this.currentTime = 0; this.state = 'running'; this.sampleRate = 4000; this.destination = new Node('out'); this.made = []; }
  param(node, ...names) { for (const n of names) node[n] = new Param(1); this.made.push(node); return node; }
  source(kind, ...names) { const n = this.param(new Node(kind), ...names); n.start = () => {}; n.stop = () => {}; return n; }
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
  const settings = meta.audioSettings(), audio = new SoundtrackManager(() => {});
  audio.bind(settings);
  audio.init();
  clearInterval(audio.timer);
  return audio;
}
// Effect keys played by one call, via a spy on EFFECTS.
function played(audio, fn) {
  const keys = [], originals = { ...EFFECTS };
  for (const k of Object.keys(EFFECTS)) EFFECTS[k] = (...args) => { keys.push(k); return originals[k](...args); };
  try { fn(); } finally { Object.assign(EFFECTS, originals); }
  return keys;
}

describe('v9 combat sound', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  it('has layered effects for every weapon, shields, heals, crits and card handling', () => {
    for (const key of ['swing', 'cleave', 'heavy', 'thrust', 'stab', 'twang', 'whistle', 'trigger', 'thud', 'pistol', 'rifle', 'bullet',
      'holy', 'shield', 'clang', 'heal', 'boom', 'snap', 'unsnap', 'flick']) expect(EFFECTS[key], key).toBeTypeOf('function');
    expect(Object.keys(LANDING).sort()).toEqual(['arc', 'asn', 'char_healer', 'due', 'mag', 'snp', 'spr', 'swd', 'tnk', 'xbow']);
    expect(RELEASE).toMatchObject({ arc: 'twang', xbow: 'trigger', due: 'pistol', snp: 'rifle' });
  });

  it('builds the melee hit from a sub-bass drop 80 → 35 Hz and a 2.4 kHz ring', () => {
    const audio = manager(), ctx = audio.ctx;
    ctx.made.length = 0;
    audio.play('cleave');
    const oscs = ctx.made.filter(n => n.kind === 'osc');
    const freqs = oscs.map(o => o.frequency.calls.find(c => c[0] === 'set')?.[1]);
    expect(freqs).toContain(2400);
    const sub = oscs.find(o => o.frequency.calls.some(c => c[0] === 'exp' && c[1] === 35));
    expect(sub.frequency.calls.find(c => c[0] === 'set')[1]).toBe(80);
  });

  it('plays the heal as a C5–E5–G5–B5 arpeggio over a pad', () => {
    const audio = manager(), ctx = audio.ctx;
    ctx.made.length = 0;
    audio.play('heal');
    const freqs = ctx.made.filter(n => n.kind === 'osc').map(o => o.frequency.calls[0][1]);
    for (const note of ['C5', 'E5', 'G5', 'B5']) expect(freqs).toContainEqual(hz(midi(note)));
  });

  it('varies pitch and gain by up to ±6% on varied plays', () => {
    const audio = manager(), ctx = audio.ctx, limit = 1200 * Math.log2(1 + VARIATION);
    expect(VARIATION).toBe(.06);
    const gains = [], cents = [];
    for (let i = 0; i < 40; i++) {
      ctx.made.length = 0;
      audio.play('cleave', { vary: true });
      gains.push(ctx.made.find(n => n.kind === 'gain').gain.value);
      cents.push(ctx.made.find(n => n.kind === 'osc').detune.calls[0][1]);
    }
    expect(Math.min(...gains)).toBeGreaterThanOrEqual(.94);
    expect(Math.max(...gains)).toBeLessThanOrEqual(1.06);
    // A pitch ratio of 0.94 to 1.06 is −107 to +101 cents.
    expect(Math.min(...cents)).toBeGreaterThanOrEqual(1200 * Math.log2(1 - VARIATION) - 1e-9);
    expect(Math.max(...cents)).toBeLessThanOrEqual(limit + 1e-9);
    expect(new Set(cents.map(c => c.toFixed(3))).size).toBeGreaterThan(10);
  });

  it('maps landed beats: shields chime, blocks clang, crits boom and dip the music, weapons land by hero', () => {
    const audio = manager(), units = { 0: { hero: 'swd', side: 0 }, 1: { hero: 'snp', side: 1 } };
    expect(played(audio, () => audio.action({ braced: new Set([0]), units }))).toEqual(['shield']);
    expect(played(audio, () => audio.action({ type: 'hit', attackerId: 0, units, absorbed: 30, damage: 30 }))).toEqual(['clang', 'cleave']);
    expect(played(audio, () => audio.action({ type: 'hit', attackerId: 1, units, isCrit: true, damage: 200 }))).toEqual(['boom', 'bullet']);
    expect(audio.dipper.gain.calls.some(c => c[0] === 'set' && c[1] === .3)).toBe(true);
    expect(played(audio, () => audio.action({ type: 'hit', attackerId: 0, units, matchup: 'strong', damage: 80 }))).toEqual(['boom', 'cleave']);
    expect(played(audio, () => audio.action({ type: 'heal', healed: 40, attackerId: 0, units }))).toEqual(['heal']);
  });

  it('cues the swing whoosh and the shot before impact, and fires both pistols on a one-hit Duelist card', () => {
    vi.useFakeTimers();
    const audio = manager();
    expect(played(audio, () => audio.strike({ attackerId: 0, units: { 0: { hero: 'swd', side: 0 } } }, 'swing'))).toEqual(['swing']);
    expect(played(audio, () => audio.strike({ attackerId: 0, units: { 0: { hero: 'arc', side: 0 } } }, 'fire'))).toEqual(['twang', 'whistle']);
    const keys = played(audio, () => {
      audio.strike({ attackerId: 0, stage: 'lead', last: true, units: { 0: { hero: 'due', side: 0 } } }, 'fire');
      vi.advanceTimersByTime(80);
    });
    expect(keys).toEqual(['pistol', 'pistol']);
  });

  it('snaps a card into the queue and reverse-whooshes it back out', () => {
    const ui = read('ui.js');
    expect(ui).toMatch(/audio\.play\(proposed\.length > plan\.length \? 'snap' : 'unsnap'\)/);
    expect(read('render3d.js')).toMatch(/this\.cue\?\.\(c, c\.melee \? 'swing' : 'fire'\)/);
  });
});

describe('v9 hold-to-inspect', () => {
  it('opens after 220 ms within 10 px, cancels on a bigger move, and turns into a drag on an 18 px slide up', () => {
    expect(HOLD).toEqual({ delay: 220, slop: 10, lift: 18 });
    expect(holdStep({ held: 150 })).toBe('wait');
    expect(holdStep({ held: 220, dx: 4, dy: -6 })).toBe('inspect');
    expect(holdStep({ held: 100, dx: 11 })).toBe('move');
    expect(holdStep({ inspecting: true, dx: 30, dy: 5 })).toBe('inspect');
    expect(holdStep({ inspecting: true, dy: -18 })).toBe('inspect');
    expect(holdStep({ inspecting: true, dy: -19 })).toBe('drag');
  });

  it('shows name, rarity, cost, class tag, the action sentence, target, ATK, SHD, matchup and combo', () => {
    const b = createBattle({ seed: 7, squads: [[{ hero: 'tnk' }, { hero: 'due', cards: ['card_due_twin_tap', ...starterDeck('due')].slice(0, 4) }, { hero: 'arc' }],
      [{ hero: 'arc' }, { hero: 'swd' }, { hero: 'tnk' }]], opening: [[{ id: 'card_due_twin_tap', hero: 'due' }]] });
    const view = planningView(b, 0), entry = view.hand.find(c => c.id === 'card_due_twin_tap');
    const html = inspectorHtml(entry, { queued: [], enemies: view.enemies });
    for (const part of ['Twin Tap', 'Unique', `>${entry.cost}<`, 'Duelist', 'Target', '⚔️ Attack', `${entry.attack} × 2 hits`, '🛡️ Shield', 'Class', 'Combo',
      'Release to close']) expect(html, part).toContain(part);
    expect(html).toMatch(/Skirmisher vs \w+ \([^)]+\): (STRONG ×1\.38|WEAK ×0\.68|neutral ×1)/);
    expect(html).toContain('Queue another Duelist card for a Skill combo');
    const other = view.hand.find(c => c.owner === entry.owner && c.key !== entry.key);
    expect(inspectorHtml(entry, { queued: [other], enemies: view.enemies })).toContain('On: 2 cards on the Duelist add Skill damage');
  });

  it('sits above the hand, or beside it on a short landscape screen, inside the viewport', () => {
    const portrait = inspectorBox({ left: 0, top: 557, width: 390, height: 219 }, { width: 380, height: 300 }, { width: 390, height: 844 });
    expect(portrait).toMatchObject({ place: 'above', top: 247, left: 8, width: 374 });
    const landscape = inspectorBox({ left: 477, top: 104, width: 367, height: 220 }, { width: 380, height: 318 }, { width: 844, height: 390 });
    expect(landscape.place).toBe('beside');
    expect(landscape.left + landscape.width).toBeLessThanOrEqual(477);
    expect(landscape.top).toBeGreaterThanOrEqual(8);
    expect(landscape.top + 318).toBeLessThanOrEqual(390);
    expect(inspectorBox({ left: 0, top: 120, width: 390, height: 200 }, { width: 380, height: 300 }, { width: 390, height: 500 }).place).toBe('top');
  });

  it('wires the hold into the battle hand without the browser menu', () => {
    const ui = read('ui.js');
    expect(ui).toMatch(/holdTimer = setTimeout\(\(\) => \{ if \(drag === d && !d\.ghost && !d\.moved\) openInspector\(d\); \}, HOLD\.delay\)/);
    expect(ui).toMatch(/hand\.addEventListener\('contextmenu'/);
    expect(read('index.html')).toContain('<div id="inspector" role="tooltip" hidden></div>');
    expect(read('cards.css')).toMatch(/#hand \.bcard \{ -webkit-touch-callout: none;/);
  });
});

describe('v9 mobile layout and touch play', () => {
  it('sizes to the small and dynamic viewport and pads every notch', () => {
    const css = read('style.css');
    expect(css).toMatch(/#game \{ height: 100vh; height: 100svh; height: 100dvh;/);
    expect(css).toMatch(/padding: env\(safe-area-inset-top\) env\(safe-area-inset-right\) env\(safe-area-inset-bottom\) env\(safe-area-inset-left\)/);
    expect(css).toMatch(/#home \{ padding-left: env\(safe-area-inset-left\); padding-right: env\(safe-area-inset-right\); \}/);
  });

  it('locks the battle screen, keeps the hand and tips scrollable, and gives menus contained momentum scrolling', () => {
    const css = read('style.css');
    expect(css).toMatch(/touch-action: none; overflow: hidden;/);
    expect(css).toMatch(/scrollbar-width: none; touch-action: pan-x; \}/);
    expect(css).toMatch(/\.tips > div \{[^}]*touch-action: pan-y; overscroll-behavior: contain;/);
    expect(css).toMatch(/\.world, dialog \.content, \.prep-inventory, \.inventory, \.gear-slots, \.lobby-foot, \.camp-panel \{\s*-webkit-overflow-scrolling: touch; overscroll-behavior: contain; \}/);
    expect(css).toMatch(/dialog \.content, \.prep-inventory, \.inventory, \.lobby-foot, \.camp-panel \{ touch-action: pan-y pinch-zoom; \}/);
  });

  it('puts the energy orb bottom-left and Fight bottom-right, with 44 px rows and buttons', () => {
    const css = read('style.css'), ui = read('ui.js');
    expect(css).toMatch(/#command \.orb \{ order: 0; \}/);
    expect(css).toMatch(/#command \.primary \{ order: 2; flex: 1; min-height: clamp\(48px/);
    expect(css).toMatch(/minmax\(0, 1fr\) 46px clamp/);
    expect(css).toMatch(/min-height: 44px; min-width: 44px;/);
    expect(ui).toMatch(/\$\('command'\)\.innerHTML = `\$\{orb\(\)\}/);
  });

  it('fits a whole number of hand cards under 900 px', () => {
    const ui = read('ui.js');
    expect(ui).toMatch(/fitted = innerWidth < 900 && cards\.length > 0/);
    expect(read('style.css')).toMatch(/#hand\.fitted \.bcard \{ width: var\(--card-w\);/);
  });

  it('lets a touch tap arm a card, then a tap on its hero queue it', () => {
    const ui = read('ui.js');
    expect(ui).toContain("`Tap an Ally Hero to Equip · ${entry.user.name}`");
    expect(ui).toMatch(/clickKind !== 'touch' && clickKind !== 'pen'/);
    expect(ui).toMatch(/case 'unit': if \(armed != null && !playing\) tapHero\(\+value\); else inspect\(\+value\);/);
    expect(ui).toMatch(/\$\('arena'\)\.addEventListener\('click'/);
    expect(read('cards.css')).toMatch(/#hand \.bcard\.armed \{ outline: 3px solid #ffd76a;/);
  });
});

describe('v9 signature moves', () => {
  const special = CARDS.filter(c => c.rarity === 'Unique' || c.rarity === 'Majestic');

  it('gives each of the 92 Unique and Majestic cards its own move, and none to Common or Rare cards', () => {
    expect(special).toHaveLength(92);
    for (const c of special) expect(signatureOf(c.id), c.id).toBeTruthy();
    for (const c of CARDS.filter(c => c.rarity === 'Common' || c.rarity === 'Rare')) expect(signatureOf(c.id), c.id).toBeNull();
    const combos = new Set(Object.values(SIGNATURES).map(s => JSON.stringify([s.move, s.windup, s.release, s.impact])));
    expect(combos.size).toBe(92);
    for (const s of Object.values(SIGNATURES)) {
      expect(MOVES).toContain(s.move);
      for (const fx of [...s.windup, ...s.release, ...s.impact]) expect(SIG_FX).toContain(fx);
      expect(s.impact.length).toBeGreaterThan(0);
    }
  });

  it('choreographs the spec\'s Majestic ultimates', () => {
    const is = (id, move, fx) => {
      const s = SIGNATURES[id], all = [...s.windup, ...s.release, ...s.impact];
      expect(s.move, id).toBe(move);
      for (const f of fx) expect(all, `${id} ${f}`).toContain(f);
    };
    is('card_swd_lionheart_exec', 'leap', ['aura', 'crescent', 'shockwave']);
    for (const id of ['card_arc_arrow_storm', 'card_arc_gale_quiver']) is(id, 'backflip', ['skyArrow', 'rain', 'vortex']);
    for (const id of ['card_tnk_earthshatter', 'card_tnk_unyielding_fort']) is(id, 'slam', ['spikes', 'dome']);
    for (const id of ['card_spr_dragon_fang', 'card_spr_valkyrie_descent']) is(id, 'spiral', ['aura', 'lightning']);
    for (const id of ['card_xbow_siege_arbalest', 'card_xbow_repeating_mech']) is(id, 'brace', ['charge', 'muzzle', 'explosion']);
    is('card_xbow_siege_arbalest', 'brace', ['flame', 'shockwave']);
    for (const id of ['card_due_bullet_ballet', 'card_due_showdown_noon']) is(id, 'spin', ['muzzle', 'tracer']);
    for (const id of ['card_asn_phantom_guil', 'card_asn_nightfall_mass']) is(id, 'vanish', ['smoke', 'afterimages']);
    for (const id of ['card_snp_one_shot', 'card_snp_orbital_spotter']) is(id, 'kneel', ['laser', 'muzzle']);
    is('card_snp_one_shot', 'kneel', ['tracer', 'shockRing']);
    is('card_mag_cataclysm', 'float', ['runes', 'meteor']);
    is('card_mag_singularity', 'float', ['runes', 'singularity']);
    for (const id of ['card_hlr_divine_resurrection', 'card_hlr_wrath_of_dawn']) is(id, 'ascend', ['beamSelf', 'beamDown']);
    is('card_hlr_divine_resurrection', 'ascend', ['motes']);
  });

  it('gives the spec\'s Unique cards their stylized moves', () => {
    expect(SIGNATURES.card_asn_shadow_step.move).toBe('vanish');
    for (const id of ['card_swd_riposte_stance', 'card_spr_brace_pike']) expect(SIGNATURES[id].move).toBe('guard');
    expect(SIGNATURES.card_due_twin_tap.move).toBe('strafe');
    expect(SIGNATURES.card_due_smoke_bomb.impact).toContain('smoke');
    expect(SIGNATURES.card_mag_chain_lightning.impact).toContain('chain');
    expect(SIGNATURES.card_hlr_judgement_beam.impact).toContain('beamDown');
    expect(SIGNATURES.card_hlr_soothing_mist.impact).toContain('mist');
    expect(SIGNATURES.card_arc_heartseeker_arrow.release).toContain('spiral');
    expect(SIGNATURES.card_xbow_incendiary.release).toContain('flame');
    expect(SIGNATURES.card_xbow_incendiary.impact).toContain('ignite');
  });

  it('moves the body: leaps land on contact, spirals turn twice, vanishes reappear behind, snipers kneel', () => {
    const clip = { reveal: .65, impact: 1.2, rarity: 'Majestic', melee: true, last: true, shot: 0 };
    const leap = SIGNATURES.card_swd_lionheart_exec;
    expect(bodyAt(leap, clip, .5).lift).toBe(0);
    expect(bodyAt(leap, clip, .95).lift).toBeGreaterThan(1);
    expect(bodyAt(leap, clip, 1.21).lift).toBe(0);
    expect(bodyAt(SIGNATURES.card_spr_dragon_fang, clip, .65 + .55 * .7).spin).toBeCloseTo(Math.PI * 4, 5);
    const step = SIGNATURES.card_asn_shadow_step, uclip = { ...clip, rarity: 'Unique' };
    expect(bodyAt(step, uclip, .65 + .55 * .6).hide).toBe(1);
    expect(bodyAt(step, uclip, 1.18).hide).toBe(0);
    expect(bodyAt(step, uclip, 1.18).behind).toBe(1);
    expect(bodyAt(SIGNATURES.card_snp_one_shot, { ...clip, melee: false }, 1.1).kneel).toBeGreaterThan(.85);
    const tap = SIGNATURES.card_due_twin_tap;
    expect(Math.sign(bodyAt(tap, { ...uclip, shot: 0 }, .9).strafe)).toBe(1);
    expect(Math.sign(bodyAt(tap, { ...uclip, shot: 1 }, .9).strafe)).toBe(-1);
    expect(bodyAt(SIGNATURES.card_mag_cataclysm, { ...clip, melee: false }, 1.15).lift).toBeGreaterThan(.7);
  });

  it('slows Majestic plays at 0.35× (casts included) and punches the camera in to 1.35×', () => {
    expect(MAJESTIC_ZOOM).toBe(1.35);
    expect(SLOW_MO.rate).toBe(.35);
    const oath = timeline(round('swd', ['card_swd_sovereign_oath'])).filter(c => c.card === 'card_swd_sovereign_oath');
    expect(oath.length).toBeGreaterThan(0);
    expect(oath[0].cinematic).toBe(true);
    expect(oath[0].slow).toBeTruthy();
    expect(oath.slice(1).every(c => !c.cinematic || c.isKilled)).toBe(true);
    const lion = timeline(round('swd', ['card_swd_lionheart_exec'])).find(c => c.type === 'hit');
    expect(lion.cinematic).toBe(true);
    expect(lion.impact).toBeCloseTo(PACE.reveal + PACE.crouch + PACE.dash + PACE.swing * PACE.contact, 6);
    const r3d = read('render3d.js');
    expect(r3d).toMatch(/const zoom = cinematic \? SLOW_MO\.zoom : majestic \? MAJESTIC_ZOOM : busy \? EXEC_ZOOM : 1;/);
    expect(r3d).toMatch(/this\.impactFx\(c, signatureOf\(c\.card\)\)/);
  });

  it('keeps every card id in the signature table real', () => {
    for (const id of Object.keys(SIGNATURES)) expect(BY_ID[id], id).toBeTruthy();
  });
});
