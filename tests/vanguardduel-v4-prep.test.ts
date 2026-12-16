// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { BY_ID, HEROES } from '../public/games/vanguardduel/cards.js';
import { PREP_FILTERS, compatible, miniCard, synergy } from '../public/games/vanguardduel/collection.js';
import { rosterViews } from '../public/games/vanguardduel/roster.js';
import * as meta from '../public/games/vanguardduel/meta.js';

// Just enough of the dialog for the stage modal's render and in-place refresh.
function stageModal(p) {
  const deck = { innerHTML: '', querySelector: () => ({ scrollTop: 0 }) };
  const content = { scrollTop: 0 };
  const sheet = { dataset: {}, classes: new Set(), html: '', classList: { add: c => sheet.classes.add(c) },
    querySelector: sel => sel === '.prep-deck' ? deck : sel === '.content' ? content : null };
  vi.stubGlobal('document', { getElementById: () => sheet });
  const saved = [], toasts = [];
  const button = (action, label, style = '', disabled = false) => `<button data-do="${action}" class="${style}" ${disabled ? 'disabled' : ''}>${label}</button>`;
  const views = rosterViews(p, {
    button, badge: id => `<i>${id}</i>`, panel: (title, html) => { sheet.html = html; deck.innerHTML = html.split('<section class="prep-deck"')[1] ?? ''; },
    unit: (_, v) => String(v), wallet: () => '', toast: t => toasts.push(t), persist: () => saved.push(structuredClone(p.roster)), ad: () => {}, decks: () => {},
  }, () => '');
  return { views, sheet, deck, saved, toasts };
}
const offered = html => [...html.matchAll(/data-do="prep-equip:(card_[a-z_]+)"/g)].map(m => m[1]);

describe('Pre-battle stage modal with the inline deck editor', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('opens on the selected lane’s 4-card loadout with filters and the synergy summary', () => {
    const p = meta.newProfile(), { views, sheet } = stageModal(p);
    views.squad(meta.stageInfo(3));
    expect(sheet.dataset.roster).toBe('squad');
    expect(sheet.classes.has('prep-modal')).toBe(true);
    expect(sheet.html).toContain('data-do="lane:2" class="lane-pick chosen"');
    expect(sheet.html).toContain('Edit Loadout: Archer');
    expect(sheet.html.match(/data-do="prep-slot:\d"/g)).toHaveLength(4);
    for (const title of ['All Compatible', 'Signature', 'Class/Range', 'Universal']) expect(sheet.html).toContain(`>${title}<`);
    expect(sheet.html).toContain('Avg Energy: 0.50 | Total Deck ATK: 235 | Total Deck SHD: 125');
    expect(sheet.html).toContain('data-do="fight-stage"');
  });

  it('switches hero on a lane tap, marks a slot for replacement and equips with an immediate save', () => {
    const p = meta.newProfile(), { views, sheet, deck, saved, toasts } = stageModal(p);
    views.squad(meta.stageInfo(1));
    views.act('lane', '0');
    expect(sheet.html).toContain('Edit Loadout: Tank');
    expect(sheet.html).toContain('data-do="lane:0" class="lane-pick chosen"');
    views.act('prep-slot', '1');
    expect(deck.innerHTML).toContain('Slot 2 selected');
    meta.grant(p, 'card_mel_iron_guard');
    views.act('prep-equip', 'card_mel_iron_guard');
    expect(p.roster.tnk.cards[1]).toBe('card_mel_iron_guard');
    expect(saved).toHaveLength(1);
    expect(saved[0].tnk.cards[1]).toBe('card_mel_iron_guard');
    expect(toasts).toEqual(['Iron Guard equipped']);
    expect(deck.innerHTML).toContain(synergy(p, p.roster.tnk.cards).text);
    const before = p.roster.tnk.cards.slice();
    views.act('prep-equip', 'card_arc_quick_nock'); // Archer-only card, and not owned by the Tank's pool
    views.act('prep-equip', 'card_mel_mercy_killer'); // compatible, but not owned
    expect(p.roster.tnk.cards).toEqual(before);
    expect(saved).toHaveLength(1);
    views.act('prep-equip', before[0]); // an equipped card swaps into the selected slot
    expect(p.roster.tnk.cards.slice(0, 2)).toEqual([before[1], before[0]]);
    expect(saved).toHaveLength(2);
  });

  it('filters the owned inventory to cards the selected hero can equip', () => {
    const p = meta.newProfile();
    for (const id of ['card_uni_tactical_swap', 'card_uni_tactical_brace', 'card_arc_pinpoint_volley', 'card_cls_ballistic_foc', 'card_mel_iron_guard', 'card_hlr_life_link']) meta.grant(p, id);
    const { views, deck } = stageModal(p);
    views.squad(meta.stageInfo(1), 2);
    const shown = filter => { views.act('prep-filter', filter); return offered(deck.innerHTML); };
    expect(shown('signature').every(id => BY_ID[id].pool === 'arc')).toBe(true);
    expect(shown('signature')).toContain('card_arc_pinpoint_volley');
    expect(shown('universal').sort()).toEqual(['card_uni_tactical_brace', 'card_uni_tactical_swap']);
    expect(shown('kit').every(id => ['Ranged', 'Marksman & Arcane'].includes(BY_ID[id].pool))).toBe(true);
    expect(shown('kit')).toContain('card_cls_ballistic_foc');
    const all = shown('all');
    expect(all).not.toContain('card_mel_iron_guard');
    expect(all).not.toContain('card_hlr_life_link');
    expect(all.length).toBe(compatible(p, 'arc').length);
    expect(Object.keys(PREP_FILTERS)).toEqual(['all', 'signature', 'kit', 'universal']);
  });

  it('computes deck synergy from the star-scaled card numbers', () => {
    const p = meta.newProfile(), ids = p.roster.arc.cards;
    expect(synergy(p, ids)).toMatchObject({ avg: .5, atk: 235, shd: 125 });
    p.stars.card_rng_elevated_perch = 3;
    expect(synergy(p, ids)).toMatchObject({ atk: 245, shd: 129 });
    const html = miniCard(BY_ID.card_snp_orbital_railgun, 1, { action: 'prep-slot:0', chosen: true, caption: 'Slot 1' });
    for (const bit of ['Majestic', '>4<', 'Godslayer Piercing Shot', '280', 'data-rule="TARGET_FASTEST"', 'aria-pressed="true"']) expect(html).toContain(bit);
  });
});

describe('v4 save and tutorial rules', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
  function loadFrom(save) {
    const memory = new Map([['vanguardduel.v1', JSON.stringify(save)]]);
    vi.stubGlobal('localStorage', { getItem: k => memory.get(k), setItem: (k, v) => memory.set(k, v) });
    return { p: meta.load(), memory };
  }

  it('upgrades a v3.1 save without re-running the 5-stage migration', () => {
    const old = meta.newProfile();
    Object.assign(old, { version: 3.1, frontier: 14, rate: 2, audioSettings: { isAmbienceMuted: true, ambienceVolume: .3, sfxVolume: .4, currentTheme: 'THEME_ADVENTURE_MENU' } });
    const { p } = loadFrom(old);
    expect(p).toMatchObject({ version: 8, frontier: 14, rate: 1.5 });
    expect(p.audioSettings).toMatchObject({ isMusicMuted: true, musicVolume: .3, sfxVolume: .4 });
    expect('ambienceVolume' in p.audioSettings).toBe(false);
    const again = loadFrom({ ...old, version: 4, rate: 1.5 }).p;
    expect([again.frontier, again.rate]).toEqual([14, 1.5]);
  });

  it('still migrates pre-3.1 five-stage saves', () => {
    const old = meta.newProfile();
    delete old.version;
    old.frontier = 5;
    expect(loadFrom(old).p.frontier).toBe(10);
  });

  it('runs training on chapter 1 nodes 1–3 with the starters in any lane order', () => {
    const p = meta.newProfile();
    p.squad = ['arc', 'tnk', 'swd'];
    expect(meta.encounter(p, 1, 3).guide).toBe(true);
    p.roster.char_healer = structuredClone(p.roster.tnk);
    p.roster.char_healer.heroId = 'char_healer';
    p.roster.char_healer.cards = ['card_hlr_mending_pulse', 'card_hlr_radiant_bolt', 'card_rng_elevated_perch', 'card_rng_suppress_fire'];
    p.squad = ['char_healer', 'swd', 'arc'];
    expect(meta.encounter(p, 1, 3).guide).toBe(false);
    expect(meta.stageInfo(4).enemies.every(e => e.atkMult === 1)).toBe(true);
    expect(meta.stageInfo(3).enemies.every(e => e.atkMult === .4)).toBe(true);
  });

  it('offers 1× and 1.5× battle speeds and reports 10-node levels to the playtest wrapper', () => {
    expect(meta.BATTLE_SPEEDS).toEqual([1, 1.5]);
    const html = readFileSync(new URL('../public/games/vanguardduel/index.html', import.meta.url), 'utf8');
    expect(html).toContain('(chapter - 1) * 10 + stage');
    expect(HEROES.char_healer.name).toBe('Healer');
  });
});
