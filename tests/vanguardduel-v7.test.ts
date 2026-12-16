// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { BY_ID, CARDS, HEROES, starterDeck, targetLabels } from '../public/games/vanguardduel/cards.js';
import { BEATS, MATCHUP, advantage, createBattle, damageFor, matchup, quote, resolveRound, suddenDeath } from '../public/games/vanguardduel/engine.js';
import { explain, explained } from '../public/games/vanguardduel/actions.js';
import { artHero, cardBack, cardVisual, targetBadge } from '../public/games/vanguardduel/cardview.js';
import { DEAL, EXEC_ZOOM } from '../public/games/vanguardduel/animator.js';
import { injuryOptions } from '../public/games/vanguardduel/roster.js';
import * as meta from '../public/games/vanguardduel/meta.js';

const css = name => readFileSync(new URL(`../public/games/vanguardduel/${name}`, import.meta.url), 'utf8');
const fighter = role => ({ role, status: [], skill: 0 });
const ROLES = ['Vanguard', 'Skirmisher', 'Marksman', 'Arcane'];

describe('v7 class matchups', () => {
  it('uses the four-way table: Vanguard > Skirmisher > Marksman, Arcane; Marksman > Arcane, Vanguard; Arcane > Vanguard', () => {
    expect(BEATS).toEqual({ Vanguard: ['Skirmisher'], Skirmisher: ['Marksman', 'Arcane'], Marksman: ['Arcane', 'Vanguard'], Arcane: ['Vanguard'] });
    const table = Object.fromEntries(ROLES.map(a => [a, ROLES.map(b => matchup(a, b)[0]).join('')]));
    expect(table).toEqual({ Vanguard: 'nsww', Skirmisher: 'wnss', Marksman: 'swns', Arcane: 'swwn' });
    for (const a of ROLES) for (const b of ROLES) {
      const pair = [matchup(a, b), matchup(b, a)].sort().join();
      expect(['neutral,neutral', 'strong,weak'], `${a}/${b}`).toContain(pair);
    }
    expect(Object.values(HEROES).every(h => ROLES.includes(h.role))).toBe(true);
  });
  it('multiplies 20% out and 15% in: ×1.38 strong, ×0.68 weak, ×1 neutral', () => {
    expect(MATCHUP.strong).toEqual({ out: 1.2, in: 1.15, net: 1.38 });
    expect(MATCHUP.weak).toEqual({ out: .8, in: .85, net: .68 });
    expect(+(MATCHUP.strong.out * MATCHUP.strong.in).toFixed(4)).toBe(1.38);
    expect(+(MATCHUP.weak.out * MATCHUP.weak.in).toFixed(4)).toBe(.68);
    expect([advantage('Vanguard', 'Skirmisher'), advantage('Skirmisher', 'Vanguard'), advantage('Arcane', 'Arcane')]).toEqual([1.38, .68, 1]);
    expect(damageFor(100, fighter('Marksman'), fighter('Vanguard'), false, 0, false)).toBe(138);
    expect(damageFor(100, fighter('Arcane'), fighter('Marksman'), false, 0, false)).toBe(68);
    expect(damageFor(100, fighter('Skirmisher'), fighter('Skirmisher'), false, 0, false)).toBe(100);
  });
  it('tags every hit event with its matchup and card key', () => {
    // Archer (Marksman) into a Tank (Vanguard) front line is strong.
    const b = createBattle({ seed: 7, squads: [[{ hero: 'arc' }, { hero: 'swd' }, { hero: 'tnk' }], [{ hero: 'tnk' }, { hero: 'due' }, { hero: 'mag' }]] });
    const card = b.teams[0].hand.find(c => b.fighters[c.owner].hero === 'arc' && BY_ID[c.id].attack > 0) || b.teams[0].hand.find(c => BY_ID[c.id].attack > 0);
    const { events } = resolveRound(b, [[card.key], []]);
    const hits = events.filter(e => e.type === 'hit');
    expect(hits.length).toBeGreaterThan(0);
    for (const e of hits) expect(e.matchup).toBe(matchup(b.fighters[e.attackerId].role, b.fighters[e.targetId].role));
    expect(hits.filter(e => e.attackerId === card.owner).every(e => e.key === card.key)).toBe(true);
  });
  it('keeps Bloodmoon Fatigue on the old sudden-death numbers', () => {
    expect([8, 9, 10, 11, 12].map(suddenDeath)).toEqual([0, 0, 20, 40, 60]);
  });
});

describe('v7 drag forecast (preview rounds)', () => {
  const battle = seed => createBattle({ seed, squads: [[{ hero: 'swd' }, { hero: 'due' }, { hero: 'arc' }], [{ hero: 'due' }, { hero: 'swd' }, { hero: 'arc' }]] });
  // Affordable attack plays with a fixed target, so the only dice are crits.
  const RANDOM = ['TARGET_RANDOM', 'TARGET_PAIR', 'TARGET_BOUNCE'];
  const attacks = (b, n) => b.teams[0].hand.filter(c => BY_ID[c.id].attack > 0 && !RANDOM.includes(BY_ID[c.id].targetRule)).map(c => c.key)
    .reduce((keys, k) => keys.length < n && quote(b, 0, [...keys, k]).valid ? [...keys, k] : keys, []);
  it('never rolls a crit, leaves the battle untouched and repeats exactly', () => {
    let realCrits = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle(seed), before = structuredClone(b), keys = attacks(b, 2);
      const a = resolveRound(b, [keys, []], true, { preview: true }), again = resolveRound(b, [keys, []], true, { preview: true });
      expect(a.events.some(e => e.isCrit), `seed ${seed}`).toBe(false);
      expect(again.events.map(e => [e.type, e.targetId, e.damage])).toEqual(a.events.map(e => [e.type, e.targetId, e.damage]));
      expect(b).toEqual(before);
      realCrits += resolveRound(b, [keys, []]).events.filter(e => e.isCrit).length;
    }
    expect(realCrits, 'the same plays do crit in real rounds').toBeGreaterThan(0);
  });
  it('matches the real round when no crit lands', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const b = battle(seed), keys = attacks(b, 1);
      const real = resolveRound(b, [keys, []]).events, preview = resolveRound(b, [keys, []], true, { preview: true }).events;
      if (real.some(e => e.isCrit)) continue;
      expect(preview.map(e => [e.type, e.targetId, e.damage])).toEqual(real.map(e => [e.type, e.targetId, e.damage]));
    }
  });
});

describe('v7 card action text', () => {
  it('has a written sentence for all 180 cards, with live ATK and SHD numbers and no placeholders', () => {
    expect(CARDS).toHaveLength(180);
    for (const c of CARDS) {
      expect(explained(c.id), c.id).toBe(true);
      const text = explain(c, { html: false, atk: 987, shd: 654 });
      expect(text, c.id).not.toMatch(/[{}]|undefined|NaN/);
      expect(text.startsWith(`${HEROES[c.pool]?.name || 'Fighter'} `), c.id).toBe(true);
      if (c.attack > 0) expect(text, c.id).toContain('987');
      if (c.shield > 0) expect(text, c.id).toContain('654');
      expect(text.length, c.id).toBeLessThan(200);
      expect(c.text, c.id).toBeTruthy();
    }
  });
  it('leads with the shield when the sentence does not mention it, and names the playing hero', () => {
    const perch = CARDS.find(c => c.name === 'Elevated Perch');
    expect(explain(perch, { html: false, who: 'Archer', atk: 95, shd: 40 })).toMatch(/^Archer gains 40 Shield, then .*Frontline enemy for 95 dmg/);
    expect(explain(perch, { atk: 95, shd: 40, who: 'Archer' })).toContain('<b>95</b>');
    const noShield = CARDS.find(c => c.attack > 0 && !c.shield);
    expect(explain(noShield, { html: false })).not.toContain(' Shield, then ');
  });
  it('uses the v7 target badge names', () => {
    expect(Object.values(targetLabels).map(l => l[1])).toEqual(expect.arrayContaining(['Frontline', 'Lowest HP', 'Rear Enemy', 'Middle Enemy',
      'Lowest HP Ally', 'All Allies', 'All Enemies', 'Two Enemies', 'Top Shield', 'Top ATK', 'Front + Middle']));
    for (const l of Object.values(targetLabels)) expect(l).toHaveLength(3);
  });
});

describe('v7 shared card face', () => {
  const perch = CARDS.find(c => c.name === 'Elevated Perch');
  it('renders rarity frame, cost, art, name, ATK/SHD, target badge and action text in one button', () => {
    const html = cardVisual(perch, { action: 'card:3', atk: 95, shd: 40, cost: 1, who: 'Archer', hero: 'arc', tagline: 'Archer', pressed: false });
    expect(html).toMatch(/^<button type="button" class="bcard Common arc /);
    for (const part of ['data-do="card:3"', `data-card="${perch.id}"`, 'aria-pressed="false"', '<span class="cost">1</span>', 'class="bc-rarity">Common',
      '<b class="bc-name">Elevated Perch</b>', 'class="bc-atk">', '95</span>', '40</span>', 'data-rule="TARGET_FRONT"', 'Frontline</span>', 'class="bc-text">Archer gains <b>40</b> Shield']) {
      expect(html, part).toContain(part);
    }
    expect(html).not.toContain('disabled');
    expect(cardVisual(perch, { disabled: true, caption: 'Owned ×2' })).toMatch(/ disabled[ >][\s\S]*<small class="bc-cap">Owned ×2<\/small>/);
    expect(cardVisual(perch, { label: 'Say "hi" & <go>' })).toContain('aria-label="Say &quot;hi&quot; &amp; &lt;go&gt;"');
    expect(targetBadge(perch)).toContain('Frontline');
    expect(cardBack()).toContain('class="card-back');
  });
  it('picks art from the card pool, then a squad member who can equip it', () => {
    expect(artHero(BY_ID.card_arc_quick_nock, ['tnk'])).toBe('arc');
    expect(perch.pool).toBe('Ranged');
    expect(artHero(perch, ['tnk', 'xbow'])).toBe('xbow');
    expect(artHero(CARDS.find(c => c.pool === 'Universal'), ['mag', 'tnk'])).toBe('mag');
  });
  it('styles two-tone rarity frames, a prismatic Majestic border and a text-free tiny slot', () => {
    const cards = css('cards.css');
    for (const r of ['Common', 'Unique', 'Rare', 'Majestic']) expect(cards).toMatch(new RegExp(`\\.${r} \\{ --rarity: #\\w+; --accent: #\\w+; \\}`));
    expect(cards).toMatch(/\.bcard\.Majestic::before \{[^}]*conic-gradient[^}]*animation: prism/);
    expect(cards).toMatch(/@container \(max-width: 112px\) \{\s*\.bc-text, \.bc-tag, \.bc-rarity \{ display: none; \}/);
    expect(cards).toMatch(/:is\(#hand, \.deal-face, \.card-ghost-host\) \.bcard, \.bcard\.card-ghost \{ --lines: 7; \}/);
  });
  it('keeps the drag copy fixed to the viewport above the shared face rules', () => {
    // .bcard sets position: relative in cards.css, which loads later; the
    // ghost needs the higher-specificity selector to stay position: fixed.
    expect(css('style.css')).toMatch(/\.bcard\.card-ghost \{ position: fixed;/);
    expect(css('index.html').indexOf('cards.css')).toBeGreaterThan(css('index.html').indexOf('style.css'));
  });
});

describe('v7 Med-Bay ad and motion constants', () => {
  const hurt = () => {
    const p = meta.newProfile(), f = p.roster.tnk;
    Object.assign(f, { status: 'DEFEATED_COOLDOWN', currentHp: 0, cooldownUntilTimestamp: Date.UTC(2026, 11, 16, 13) });
    return p;
  };
  const button = (action, label, cls, disabled) => `<button data-do="${action}"${disabled ? ' disabled' : ''}>${label}</button>`;
  const unit = (kind, n) => `${n} ${kind}`;
  it('runs a 15-second ad that revives once per hour; gems still work while it cools down', () => {
    expect(meta.MEDBAY_AD).toEqual({ seconds: 15, cooldown: 3600000 });
    const p = hurt(), noon = Date.UTC(2026, 11, 16, 12);
    expect(injuryOptions('tnk', p, button, unit, noon)).toContain('Med-Bay ad · 15s</button>');
    expect(meta.revive(p, 'tnk', 'ad', noon)).toBe(true);
    expect(p.medbayAdAt).toBe(noon);
    Object.assign(p.roster.tnk, { status: 'DEFEATED_COOLDOWN', currentHp: 0, cooldownUntilTimestamp: noon + 30 * 60000 });
    const waiting = injuryOptions('tnk', p, button, unit, noon + 60000);
    expect(waiting).toMatch(/data-do="restore:tnk:ad" disabled>Next Med-Bay ad <time data-recover="\d+" data-refresh>59:00<\/time>/);
    expect(meta.revive(p, 'tnk', 'ad', noon + 60000)).toBe(false);
    p.gems = 50;
    expect(meta.revive(p, 'tnk', 'gems', noon + 60000)).toBe(true);
    expect(p.gems).toBe(0);
    Object.assign(p.roster.tnk, { status: 'DEFEATED_COOLDOWN', currentHp: 0, cooldownUntilTimestamp: noon + 90 * 60000 });
    expect(meta.revive(p, 'tnk', 'ad', noon + 3600000)).toBe(true);
  });
  it('deals cards over 380 ms with a 90 ms stagger and zooms 1.25× for strikes', () => {
    expect(DEAL).toEqual({ duration: 380, stagger: 90, scale: .35 });
    expect(EXEC_ZOOM).toBe(1.25);
    expect(starterDeck('arc')).toHaveLength(4);
  });
});
