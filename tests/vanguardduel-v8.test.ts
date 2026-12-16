// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { BY_ID, CARDS, HEROES, REQUIRED_LEVEL, requiredLevel, starterDeck } from '../public/games/vanguardduel/cards.js';
import { HEX_MULT, MAX_LEVEL, TargetResolver, createBattle, damageFor, levelGrowth, resolveRound, turnOrder } from '../public/games/vanguardduel/engine.js';
import { explained } from '../public/games/vanguardduel/actions.js';
import { cardVisual, goldVisual } from '../public/games/vanguardduel/cardview.js';
import { gateMessage } from '../public/games/vanguardduel/collection.js';
import { healLabel, party, recovery, squadHeal } from '../public/games/vanguardduel/roster.js';
import * as meta from '../public/games/vanguardduel/meta.js';

const noon = Date.UTC(2026, 11, 16, 12);
const MIN = 60000;
const unit = (_, v) => `${v}g`;
// A profile with the spec's example wounds: Tank 333/558 and Archer 326/348 (Lv 2).
function wounded(gold = 1000) {
  const p = meta.newProfile();
  p.gold = gold;
  for (const [id, hp] of [['tnk', 333], ['arc', 326]]) {
    const f = p.roster[id];
    Object.assign(f, { level: 2, maxHp: meta.maxHealth(id, 2), currentHp: hp });
  }
  p.lastHpSyncTimestamp = noon;
  return p;
}
const knockOut = (f, until) => Object.assign(f, { status: 'DEFEATED_COOLDOWN', currentHp: 0, cooldownUntilTimestamp: until });

describe('v8.2 §1 passive HP regeneration (+50 HP / min, offline too)', () => {
  it('heals 50 HP per real minute from lastHpSyncTimestamp, capped at max', () => {
    const p = wounded();
    meta.regenerate(p, noon + MIN);
    expect([p.roster.tnk.currentHp, p.roster.arc.currentHp]).toEqual([383, 348]);
    meta.regenerate(p, noon + 4.5 * MIN);
    expect(p.roster.tnk.currentHp).toBe(558);
    expect(p.roster.swd.currentHp).toBe(430);
  });
  it('matches the spec timings: Archer 22 HP in about 27 s, Tank 225 HP in 4 min 30 s', () => {
    const p = wounded();
    expect(meta.fullAt(p, p.roster.arc, noon) - noon).toBe(26400);
    expect(meta.fullAt(p, p.roster.tnk, noon) - noon).toBe(270000);
    meta.regenerate(p, noon + 26399);
    expect(p.roster.arc.currentHp).toBe(347);
    meta.regenerate(p, noon + 26400);
    expect(p.roster.arc.currentHp).toBe(348);
    meta.regenerate(p, noon + 269999);
    expect(p.roster.tnk.currentHp).toBe(557);
  });
  it('loses no fraction to one-second ticks, and counts offline time on load', () => {
    const p = wounded();
    for (let s = 1; s <= 60; s++) meta.regenerate(p, noon + s * 1000);
    expect(p.roster.tnk.currentHp).toBe(383);
    const memory = new Map();
    vi.stubGlobal('localStorage', { getItem: k => memory.get(k), setItem: (k, v) => memory.set(k, v) });
    try {
      const q = wounded();
      q.lastHpSyncTimestamp = Date.now() - 3 * MIN;
      meta.save(q);
      const back = meta.load();
      expect(back.version).toBe(8);
      expect(back.roster.tnk.currentHp).toBe(483);
      expect(back.roster.arc.currentHp).toBe(348);
      // A v7 save has no clock, so its wounds start regenerating at load.
      const v7 = JSON.parse(memory.get('vanguardduel.v1'));
      delete v7.lastHpSyncTimestamp; v7.version = 7; v7.heroes.tnk.currentHp = 333;
      memory.set('vanguardduel.v1', JSON.stringify(v7));
      expect(meta.load().roster.tnk.currentHp).toBe(333);
    } finally { vi.unstubAllGlobals(); }
  });
  it('skips knocked-out heroes, who return at 50% after 30 minutes and regenerate from then', () => {
    const p = wounded();
    knockOut(p.roster.swd, noon + 30 * MIN);
    expect(meta.recover(p, noon + 30 * MIN - 1)).toBe(false);
    expect(p.roster.swd.currentHp).toBe(0);
    expect(meta.recover(p, noon + 32 * MIN)).toBe(true);
    expect(p.roster.swd).toMatchObject({ status: 'READY', currentHp: 215 + 100 });
  });
  it('returns an instant gem or Med-Bay revive at 50% HP too', () => {
    const p = wounded();
    p.gems = 50;
    knockOut(p.roster.swd, noon + 30 * MIN);
    expect(meta.revive(p, 'swd', 'gems', noon)).toBe(true);
    expect(p.roster.swd.currentHp).toBe(215);
    knockOut(p.roster.tnk, noon + 30 * MIN);
    expect(meta.revive(p, 'tnk', 'ad', noon)).toBe(true);
    expect(p.roster.tnk.currentHp).toBe(279);
    meta.regenerate(p, noon + MIN);
    expect(p.roster.swd.currentHp).toBe(265);
  });
  it('keeps the battle result for the squad and lets the bench regenerate through the battle', () => {
    const p = wounded();
    meta.recruit(p, 'spr');
    const m = meta.encounter(p, 1, 1); // syncs to the real clock first
    p.roster.spr.currentHp = 300;
    p.lastHpSyncTimestamp = noon;
    const end = { fighters: [{ side: 0, hero: 'tnk', hp: 200, fell: false }, { side: 0, hero: 'swd', hp: 430 }, { side: 0, hero: 'arc', hp: 100 }, { side: 1, hero: 'swd', hp: 0, fell: true }] };
    meta.reward(p, m, true, end, noon + 2 * MIN);
    expect(p.roster.spr.currentHp).toBe(400);
    expect([p.roster.tnk.currentHp, p.roster.arc.currentHp]).toEqual([200, 100]);
    meta.regenerate(p, noon + 3 * MIN);
    expect(p.roster.arc.currentHp).toBe(150);
  });
});

describe('v8.2 §1.2 instant Gold healing', () => {
  it('costs 0.5 gold per missing HP, rounded up, 10 minimum, nothing at full HP', () => {
    const p = wounded();
    expect([meta.healCost(p.roster.tnk), meta.healCost(p.roster.arc), meta.healCost(p.roster.swd)]).toEqual([113, 11, 0]);
    p.roster.swd.currentHp = 425;
    expect(meta.healCost(p.roster.swd)).toBe(10);
    knockOut(p.roster.swd, noon + MIN);
    expect(meta.healCost(p.roster.swd)).toBe(0);
  });
  it('gets cheaper as the hero regenerates', () => {
    const p = wounded();
    meta.regenerate(p, noon + 2400);
    expect(meta.healCost(p.roster.tnk)).toBe(112);
    meta.regenerate(p, noon + MIN);
    expect(meta.healCost(p.roster.tnk)).toBe(88);
  });
  it('heals one hero to full for its price, or refuses without enough gold', () => {
    const p = wounded(120);
    expect(meta.healHero(p, 'tnk', noon)).toBe(true);
    expect([p.gold, p.roster.tnk.currentHp]).toEqual([7, 558]);
    expect(meta.healHero(p, 'arc', noon)).toBe(false);
    expect([p.gold, p.roster.arc.currentHp]).toEqual([7, 326]);
    expect(meta.healHero(p, 'swd', noon)).toBe(false);
  });
  it('heals every injured squad hero with Heal All for 15% off, rounded up', () => {
    const p = wounded();
    meta.recruit(p, 'spr');
    p.roster.spr.currentHp = 300;
    expect(meta.squadHealCost(p)).toBe(Math.ceil((113 + 11) * .85));
    expect(meta.squadHealCost(p)).toBe(106);
    expect(meta.healSquad(p, noon)).toBe(true);
    expect([p.gold, p.roster.tnk.currentHp, p.roster.arc.currentHp, p.roster.spr.currentHp]).toEqual([894, 558, 348, 300]);
    expect(meta.healSquad(p, noon)).toBe(false);
  });
  it('renders the live pill, the heal button and Heal All in the squad modal', () => {
    const p = wounded(1000);
    const button = (action, label, style = '') => `<button data-do="${action}" class="${style}">${label}</button>`;
    const html = party(p, button, id => `<i>${id}</i>`, 0, id => recovery(p, id, unit, noon));
    expect(html).toContain('<b data-hp="tnk">333/558</b>');
    expect(html).toContain('+50 HP/min (Full in <time data-full="tnk">04:30</time>)');
    expect(html).toContain('<time data-full="arc">00:27</time>');
    expect(html).toMatch(/data-do="heal:tnk" class="heal" data-heal="tnk" data-cost="113" >.*Heal \(113g\)/);
    expect(html).not.toContain('data-do="heal:swd"');
    expect(squadHeal(p, unit)).toContain('Heal All Squad (106g)</span><small>15% off</small>');
    p.gold = 50;
    expect(recovery(p, 'tnk', unit, noon)).toMatch(/disabled><span>Not enough Gold \(113g\)/);
    expect(healLabel(11, 50, unit)).toContain('Heal (11g)');
  });
});

describe('v8.2 §2 four-slot victory loot', () => {
  afterEach(() => vi.restoreAllMocks());
  const first = p => meta.reward(p, meta.encounter(p, 1, 7), true, undefined, noon);
  it('deals four slots of unowned cards and 200–1,000 gold pouches, about 30% gold', () => {
    let gold = 0, slots = 0;
    for (let i = 0; i < 250; i++) {
      const p = meta.newProfile(), owned = meta.ownedCards(p), offer = first(p);
      expect(offer.offeredCards).toHaveLength(4);
      const ids = offer.offeredCards.filter(s => s.kind === 'card').map(s => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const s of offer.offeredCards) {
        expect(meta.validSlot(s)).toBe(true);
        if (s.kind === 'gold') { gold++; expect(Number.isInteger(s.gold) && s.gold >= 200 && s.gold <= 1000).toBe(true); }
        else expect(owned.has(s.id), s.id).toBe(false);
      }
      slots += 4;
    }
    expect(gold / slots).toBeGreaterThan(.24);
    expect(gold / slots).toBeLessThan(.36);
  });
  it('rolls each slot independently: 0.7+ is gold (Math.floor(r × 801) + 200), below is a card', () => {
    vi.spyOn(Math, 'random').mockReturnValue(.99);
    expect(first(meta.newProfile()).offeredCards).toEqual(Array(4).fill({ kind: 'gold', gold: 992 }));
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(first(meta.newProfile()).offeredCards.every(s => s.kind === 'card')).toBe(true);
  });
  it('never offers an owned card, and falls back to gold when nothing is left', () => {
    const p = meta.newProfile();
    const left = CARDS.filter(c => !meta.ownedCards(p).has(c.id)).slice(0, 2).map(c => c.id);
    for (const c of CARDS) if (!left.includes(c.id)) meta.grant(p, c.id);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const offer = first(p);
    expect(offer.offeredCards.filter(s => s.kind === 'card').map(s => s.id).sort()).toEqual(left.sort());
    expect(offer.offeredCards.filter(s => s.kind === 'gold')).toHaveLength(2);
    const q = meta.newProfile();
    for (const c of CARDS) meta.grant(q, c.id);
    expect(first(q).offeredCards.every(s => s.kind === 'gold')).toBe(true);
  });
  it('claims 1 slot, or 3 after the ad, paying pouches and granting cards', () => {
    const p = meta.newProfile();
    meta.clock(p, noon); // the day's bounties and market are rolled before the mock
    vi.spyOn(Math, 'random').mockReturnValueOnce(.9).mockReturnValueOnce(.5).mockReturnValue(.1);
    const offer = first(p);
    vi.restoreAllMocks();
    expect(offer.offeredCards[0]).toEqual({ kind: 'gold', gold: 600 });
    expect(meta.claimDraft(p, 0)).toBe(true);
    expect(meta.claimDraft(p, 1)).toBe(false);
    expect(meta.extraPicks(p)).toBe(true);
    expect(meta.claimDraft(p, 1)).toBe(true);
    expect(meta.claimDraft(p, 2)).toBe(true);
    expect(meta.claimDraft(p, 3)).toBe(false);
    const gold = p.gold, picked = [1, 2].map(i => offer.offeredCards[i]);
    expect(meta.pickedGold(offer)).toBe(600 + picked.filter(s => s.kind === 'gold').reduce((t, s) => t + s.gold, 0));
    expect(meta.proceed(p)).toBe(2);
    expect(p.gold - gold).toBe(meta.pickedGold(offer));
    for (const s of picked) if (s.kind === 'card') expect(p.inventoryCards[s.id]).toBe(1);
  });
  it('keeps the boss crate Rare+, Nightmare free of Commons and a v7 draft loadable', () => {
    const p = meta.newProfile();
    p.frontier = 10; p.routes[1] = 'ambush';
    for (let i = 0; i < 20; i++) {
      p.pendingDraft = null;
      const crate = meta.reward(p, meta.encounter(p, 10, i), true, undefined, noon);
      expect(crate.offeredCards[0].kind).toBe('card');
      expect(['Rare', 'Majestic']).toContain(crate.offeredCards[0].rarity);
    }
    const n = meta.newProfile();
    n.difficulty = 'Nightmare';
    for (let i = 0; i < 20; i++) {
      n.pendingDraft = null;
      expect(meta.reward(n, meta.encounter(n, 1, i), true, undefined, noon).offeredCards.every(s => s.rarity !== 'Common')).toBe(true);
    }
    const memory = new Map();
    vi.stubGlobal('localStorage', { getItem: k => memory.get(k), setItem: (k, v) => memory.set(k, v) });
    try {
      const old = meta.newProfile();
      old.frontier = 2;
      old.pendingDraft = { level: 1, first: true, offeredCards: CARDS.slice(0, 5).map(({ id, name, rarity }) => ({ id, name, rarity })),
        selectedIndices: [], maxPicks: 1, picksRemaining: 1, hasWatchedAd: false, defeated: [], trained: [] };
      meta.save(old);
      expect(meta.load().pendingDraft.offeredCards).toHaveLength(5);
    } finally { vi.unstubAllGlobals(); }
  });
  it('renders a gold pouch as a gold-framed card the draft can select', () => {
    const html = goldVisual(640, { action: 'claim:2', cls: 'prize', pressed: false, caption: 'Pick 3' });
    expect(html).toMatch(/^<button type="button" class="bcard gold-pouch prize"/);
    for (const part of ['data-do="claim:2"', 'aria-label="Gold pouch, 640 gold"', '+640 Gold', 'Treasure', 'Pick 3']) expect(html).toContain(part);
    const ui = readFileSync(new URL('../public/games/vanguardduel/ui.js', import.meta.url), 'utf8');
    expect(ui).toMatch(/LOOT_DEAL = Object\.freeze\(\{ duration: 450, stagger: 110, scale: \.3 \}\)/);
    expect(ui).toContain('Watch Ad to Pick 3 Rewards');
  });
});

describe('v8.2 §3 hero XP, levels and card level gates', () => {
  it('uses XP_To_Next(L) = 100 + (L−1)×45 + ⌊(L−1)²×4⌋', () => {
    expect([1, 2, 4, 7, 11].map(meta.xpToNext)).toEqual([100, 149, 271, 514, 950]);
  });
  it('pays Stage_XP = round((60 + (C−1)×35 + (S−1)×12) × difficulty × replay)', () => {
    expect([meta.stageXp(1, 1), meta.stageXp(1, 2), meta.stageXp(2, 5, 'Hard'), meta.stageXp(3, 10, 'Nightmare', true)]).toEqual([60, 72, 193, 208]);
    expect(meta.XP_DIFFICULTY).toEqual({ Normal: 1, Hard: 1.35, Nightmare: 1.75 });
  });
  it('gives survivors full XP, knocked-out heroes half, a loss nothing, and reports each bar', () => {
    const p = meta.newProfile();
    p.roster.tnk.xp = 95;
    p.frontier = 2;
    const m = meta.encounter(p, 2, 5);
    const end = { fighters: [{ side: 0, hero: 'tnk', hp: 300 }, { side: 0, hero: 'swd', hp: 0, fell: true }, { side: 0, hero: 'arc', hp: 200 }, { side: 1, hero: 'swd', hp: 0 }] };
    const loot = meta.reward(p, m, true, end, noon);
    expect(loot.xp).toBe(72);
    expect(loot.heroes.map(h => [h.hero, h.gained, h.fell, h.levels])).toEqual([['tnk', 72, false, 1], ['swd', 36, true, 0], ['arc', 72, false, 0]]);
    expect(loot.heroes[0]).toMatchObject({ from: { level: 1, xp: 95 }, to: { level: 2, xp: 67 } });
    expect(p.roster.tnk).toMatchObject({ level: 2, maxHp: 558, currentHp: 318 });
    const q = meta.newProfile();
    const lost = meta.reward(q, meta.encounter(q, 1, 1), false, undefined, noon);
    expect([lost.xp, lost.heroes, q.roster.tnk.xp]).toEqual([0, [], 0]);
  });
  it('stops at level 30', () => {
    const f = { heroId: 'tnk', level: 29, xp: 0, maxHp: meta.maxHealth('tnk', 29), currentHp: 10, status: 'READY' };
    expect(meta.addXp(f, 1e6)).toBe(1);
    expect(f).toMatchObject({ level: MAX_LEVEL, xp: 0, maxHp: 540 + 29 * 18 });
    expect(meta.addXp(f, 500)).toBe(0);
    expect(f.xp).toBe(0);
    const p = meta.newProfile();
    Object.assign(p.roster.tnk, { level: 30 });
    p.gold = 1e6;
    expect(meta.train(p, 'tnk')).toBe(false);
  });
  it('grows Speed and Morale +1 every 2 levels and Skill +1.5 per level for player heroes only', () => {
    expect(levelGrowth(10)).toEqual({ speed: 4, skill: 13, morale: 4 });
    expect(meta.heroStats('tnk', 10)).toEqual({ hp: 702, speed: 32, skill: 43, morale: 51 });
    const p = meta.newProfile();
    Object.assign(p.roster.tnk, { level: 10, maxHp: 702, currentHp: 702 });
    const b = createBattle(meta.encounter(p, 1, 3, true));
    expect(b.fighters[0]).toMatchObject({ hero: 'tnk', level: 10, speed: 32, skill: 43, morale: 51, maxHp: 702 });
    const enemy = meta.stageInfo(30).enemies[0], rival = createBattle({ seed: 1, squads: [[{ hero: 'tnk' }, { hero: 'swd' }, { hero: 'arc' }], [enemy, { hero: 'swd' }, { hero: 'arc' }]] }).fighters[3];
    expect(rival.speed).toBe(Math.round(HEROES[enemy.hero].speed * enemy.mult * enemy.speedMult));
  });
  it('gates equips by rarity: Common Lv 1, Unique Lv 3, Rare Lv 6, Majestic Lv 10', () => {
    expect(REQUIRED_LEVEL).toEqual({ Common: 1, Unique: 3, Rare: 6, Majestic: 10 });
    for (const hero of Object.keys(HEROES)) expect(starterDeck(hero).every(id => requiredLevel(BY_ID[id]) === 1)).toBe(true);
    const p = meta.newProfile();
    meta.grant(p, 'card_tnk_absolute_bulwark');
    expect(meta.levelGate(p, 'tnk', 'card_tnk_absolute_bulwark')).toEqual({ need: 6, have: 1, hero: 'Tank' });
    expect(gateMessage(meta.levelGate(p, 'tnk', 'card_tnk_absolute_bulwark'))).toBe('Requires Tank Level 6 (Current: Lv 1)');
    expect(meta.equip(p, 'tnk', 0, 'card_tnk_absolute_bulwark')).toBe(false);
    expect(meta.swapOrEquip(p, 'tnk', 0, 'card_tnk_absolute_bulwark')).toBe(false);
    p.roster.tnk.level = 6;
    expect(meta.equip(p, 'tnk', 0, 'card_tnk_absolute_bulwark')).toBe(true);
    // A card already in the deck keeps working and can still change slots.
    p.roster.tnk.level = 1;
    expect(meta.swapOrEquip(p, 'tnk', 3, 'card_tnk_absolute_bulwark')).toBe(true);
    expect(p.roster.tnk.cards[3]).toBe('card_tnk_absolute_bulwark');
  });
  it('shows REQ: LV X on a locked card face', () => {
    const html = cardVisual(BY_ID.card_tnk_absolute_bulwark, { lock: 6, action: 'equip:x' });
    expect(html).toContain('bcard Rare tnk locked');
    expect(html).toContain('data-lock="6"');
    expect(html).toContain('REQ: LV 6</span>');
    expect(html).not.toContain('disabled');
  });
});

// The 24 v8.2 cards: [name, pool, rarity, cost, ATK, SHD, target, level].
const SPEC = [
  ['Absolute Bulwark', 'tnk', 'Rare', 1, 0, 100, 'SELF', 6], ['Vanguard Intercept', 'Melee', 'Unique', 1, 40, 85, 'TARGET_FRONT', 3],
  ['Bastion Challenge', 'tnk', 'Common', 1, 50, 75, 'TARGET_FRONT', 1], ['Arrow Shower', 'arc', 'Rare', 2, 65, 25, 'ALL_ENEMIES', 6],
  ['Skyfall Hail', 'Ranged', 'Majestic', 2, 85, 30, 'ALL_ENEMIES', 10], ['Heartseeker Arrow', 'arc', 'Unique', 1, 95, 20, 'TARGET_LOWEST_HP', 3],
  ['Death Sentence', 'Universal', 'Rare', 1, 45, 25, 'TARGET_FRONT', 6], ['Cursed Hourglass', 'Arcane', 'Majestic', 2, 70, 35, 'TARGET_LOWEST_HP', 10],
  ['Expose Vitals', 'Skirmisher', 'Unique', 1, 60, 20, 'TARGET_REAR', 3], ["Predator's Lunge", 'Melee', 'Common', 1, 85, 20, 'TARGET_LOWEST_HP', 1],
  ["Reaper's Coup de Grace", 'Universal', 'Majestic', 2, 135, 20, 'TARGET_LOWEST_HP', 10], ['Mid-Lane Cleave', 'Melee', 'Common', 1, 85, 25, 'TARGET_MIDDLE', 1],
  ['Arcane Mortar', 'Ranged', 'Unique', 1, 90, 25, 'TARGET_MIDDLE', 3], ['Cross-Lane Barrage', 'Universal', 'Rare', 1, 95, 30, 'TARGET_MIDDLE', 6],
  ['Backline Ambush', 'Melee', 'Unique', 1, 90, 20, 'TARGET_REAR', 3], ['Longbow Snipe', 'Ranged', 'Common', 1, 85, 20, 'TARGET_REAR', 1],
  ['Phantom Sabotage', 'Universal', 'Rare', 1, 90, 25, 'TARGET_REAR', 6], ['Blitz Intercept', 'Melee', 'Unique', 1, 90, 30, 'TARGET_FASTEST', 3],
  ['Homing Seeker', 'Ranged', 'Unique', 1, 90, 25, 'TARGET_FASTEST', 3], ['Chrono Anchor', 'Universal', 'Rare', 1, 80, 35, 'TARGET_FASTEST', 6],
  ['Iron Will Tonic', 'Universal', 'Common', 1, 0, 65, 'SELF', 1], ['Tactical Focus', 'Universal', 'Common', 0, 30, 25, 'TARGET_FRONT', 1],
  ['Vanguard Rally', 'Universal', 'Unique', 1, 40, 50, 'SELF_AND_ALLIES', 3], ['Aegis Override', 'Universal', 'Majestic', 2, 110, 90, 'TARGET_FRONT', 10],
];
const card = (name, pool) => CARDS.find(c => c.name === name && (!pool || c.pool === pool));
const deckWith = (hero, ids) => ({ hero, cards: [...new Set([...ids, ...starterDeck(hero)])].slice(0, 4) });
// sides: [[hero, [card ids]] × 3] each; the listed cards are dealt into the opening hand.
function duel(ours, theirs, seed = 11) {
  const sides = [ours, theirs];
  return createBattle({ seed, squads: sides.map(s => s.map(([hero, ids = []]) => deckWith(hero, ids))),
    opening: sides.map(s => s.flatMap(([hero, ids = []]) => ids.map(id => ({ id, hero })))) });
}
const key = (b, side, id) => b.teams[side].hand.find(c => c.id === id).key;
const hitsBy = (events, id) => events.filter(e => e.type === 'hit' && e.attackerId === id);

describe('v8.2 §4 tactical card pool', () => {
  it('adds the 24 cards with the spec stats, level gates and a written action line', () => {
    expect(CARDS).toHaveLength(180);
    for (const [name, pool, rarity, cost, attack, shield, targetRule, level] of SPEC) {
      const c = card(name, pool);
      expect(c, name).toMatchObject({ pool, rarity, cost, attack, shield, targetRule });
      expect(requiredLevel(c), name).toBe(level);
      expect(explained(c.id), name).toBe(true);
    }
    // The Ranged Backline Ambush from v3 stays; the v8.2 one is All Melee.
    expect(CARDS.filter(c => c.name === 'Backline Ambush').map(c => c.pool).sort()).toEqual(['Melee', 'Ranged']);
  });
  it('Absolute Taunt pulls every enemy attack except a full-team area hit onto the Tank', () => {
    const snipe = 'card_rng_longbow_snipe', bulwark = 'card_tnk_absolute_bulwark';
    let b = duel([['tnk'], ['swd'], ['arc', [snipe]]], [['tnk'], ['due'], ['arc']]);
    expect(hitsBy(resolveRound(b, [[key(b, 0, snipe)], []]).events, 2).map(e => e.targetId)).toEqual([5]);
    b = duel([['tnk'], ['swd'], ['arc', [snipe]]], [['tnk', [bulwark]], ['due'], ['arc']]);
    expect(hitsBy(resolveRound(b, [[key(b, 0, snipe)], [key(b, 1, bulwark)]]).events, 2).map(e => e.targetId)).toEqual([3]);
    // With the middle enemy taunting, even Unstoppable Charge and random,
    // pair, bounce and splash cards hit it alone.
    b.fighters[4].status.push({ kind: 'Absolute Taunt', turns: 1, value: 1, next: false });
    const aim = name => TargetResolver.resolve(b, b.fighters[1], card(name, name === 'Longbow Snipe' ? 'Ranged' : undefined)).map(f => f.id);
    for (const name of ['Longbow Snipe', "Predator's Lunge", 'Mid-Lane Cleave', 'Homing Seeker', 'Volley Barrage', 'Mid-Line Barrage', 'Unstoppable Charge', 'Ricochet Shot']) {
      expect(aim(name), name).toEqual([4]);
    }
    expect(aim('Arrow Storm')).toEqual([3, 4, 5]);
  });
  it('Bastion Challenge taunts single-target attacks, including rear, middle, lowest-HP and fastest snipes', () => {
    const b = duel([['tnk'], ['swd'], ['arc']], [['tnk'], ['due'], ['arc']]);
    b.fighters[3].status.push({ kind: 'Taunt', turns: 1, value: 1, next: false });
    const aim = name => TargetResolver.resolve(b, b.fighters[1], card(name, name === 'Backline Ambush' ? 'Melee' : undefined)).map(f => f.id);
    for (const name of ['Backline Ambush', 'Mid-Lane Cleave', "Predator's Lunge", 'Blitz Intercept']) expect(aim(name), name).toEqual([3]);
    expect(aim('Arrow Storm')).toEqual([3, 4, 5]);
    expect(card('Bastion Challenge').guard).toBeTypeOf('function');
  });
  it('Vanguard Intercept takes single-target hits aimed at the rear-lane ally for the round', () => {
    const snipe = 'card_rng_longbow_snipe', intercept = 'card_mel_vanguard_intercept';
    const b = duel([['tnk'], ['swd', [intercept]], ['arc']], [['tnk'], ['due'], ['arc', [snipe]]]);
    const { events } = resolveRound(b, [[key(b, 0, intercept)], [key(b, 1, snipe)]]);
    expect(hitsBy(events, 5).map(e => e.targetId)).toEqual([1]);
  });
  it('Death Sentence and Cursed Hourglass double the damage the target takes next round only', () => {
    const sentence = 'card_uni_death_sentence';
    const b = duel([['swd', [sentence]], ['tnk'], ['arc']], [['tnk'], ['due'], ['arc']]);
    const r1 = resolveRound(b, [[key(b, 0, sentence)], []]);
    expect(hitsBy(r1.events, 0).map(e => [e.targetId, e.damage / (e.isCrit ? 2 : 1)])).toEqual([[3, 45]]);
    const doom = r1.battle.fighters[3].status.find(s => s.kind === 'Doom');
    expect(doom).toMatchObject({ next: false, turns: 1, bad: true });
    const attack = r1.battle.teams[0].hand.find(c => r1.battle.fighters[c.owner].hero === 'swd' && BY_ID[c.id].targetRule === 'TARGET_FRONT' && BY_ID[c.id].attack);
    const clean = structuredClone(r1.battle);
    clean.fighters[3].status = [];
    const dmg = battle => hitsBy(resolveRound(battle, [[attack.key], []], true, { preview: true }).events, 0).find(e => e.targetId === 3).damage;
    expect(Math.abs(dmg(r1.battle) - 2 * dmg(clean))).toBeLessThanOrEqual(1);
    expect(resolveRound(r1.battle, [[], []]).battle.fighters[3].status.some(s => s.kind === 'Doom')).toBe(false);
    expect(card('Cursed Hourglass').hit).toBeTypeOf('function');
    expect(damageFor(100, { role: 'Vanguard', status: [], skill: 0 }, { role: 'Vanguard', status: [{ kind: 'Doom' }, { kind: 'Exposed' }] }, false, 0, false)).toBe(100 * HEX_MULT);
  });
  it('Expose Vitals marks the rear enemy for x2, and a heal removes the mark', () => {
    const expose = 'card_cls_expose_vitals', tonic = 'card_uni_iron_will_tonic';
    let b = duel([['tnk'], ['due', [expose]], ['arc']], [['tnk'], ['swd'], ['arc']]);
    let r = resolveRound(b, [[key(b, 0, expose)], []]);
    expect(hitsBy(r.events, 1).map(e => e.targetId)).toEqual([5]);
    expect(r.battle.fighters[5].status.some(s => s.kind === 'Exposed')).toBe(true);
    b = duel([['tnk'], ['due', [expose]], ['arc']], [['tnk'], ['swd'], ['arc', [tonic]]]);
    b.fighters[5].hp -= 100;
    r = resolveRound(b, [[key(b, 0, expose)], [key(b, 1, tonic)]]);
    expect(r.events.some(e => e.type === 'heal' && e.targetId === 5 && e.healed === 35)).toBe(true);
    expect(r.battle.fighters[5].status.some(s => s.kind === 'Exposed')).toBe(false);
  });
  it('resolves the volleys, snipes and utilities as written', () => {
    // Arrow Shower: every enemy, each slowed 15%.
    let b = duel([['arc', ['card_arc_arrow_shower']], ['tnk'], ['swd']], [['tnk'], ['due'], ['arc']]);
    let r = resolveRound(b, [[key(b, 0, 'card_arc_arrow_shower')], []]);
    expect(hitsBy(r.events, 0).map(e => e.targetId)).toEqual([3, 4, 5]);
    expect(r.battle.fighters.slice(3).every(f => f.status.some(s => s.kind === 'Speed Down' && s.value === 15))).toBe(true);
    // Skyfall Hail strips 35 shield before each hit.
    b = duel([['arc', ['card_rng_skyfall_hail']], ['tnk'], ['swd']], [['tnk'], ['swd'], ['spr']]);
    for (const f of b.fighters.slice(3)) f.shield = 100;
    r = resolveRound(b, [[key(b, 0, 'card_rng_skyfall_hail')], []]);
    expect(hitsBy(r.events, 0).map(e => e.absorbed)).toEqual([65, 65, 65]);
    // Heartseeker: +30 crit chance against a target under half HP.
    expect(card('Heartseeker Arrow').power({ target: { hp: 49, maxHp: 100 } }).crit).toBe(30);
    expect(card('Heartseeker Arrow').power({ target: { hp: 50, maxHp: 100 } }).crit).toBe(0);
    // Arcane Mortar: the middle lane plus 30 splash either side.
    b = duel([['arc', ['card_rng_arcane_mortar']], ['tnk'], ['swd']], [['due'], ['due'], ['due']]);
    r = resolveRound(b, [[key(b, 0, 'card_rng_arcane_mortar')], []], true, { preview: true });
    expect(hitsBy(r.events, 0).map(e => e.targetId)).toEqual([4, 3, 5]);
    // Phantom Sabotage steals 1 energy from a Ranged or Arcane rear target only.
    const steal = (rear, ours = []) => {
      const d = duel([['swd', ['card_uni_phantom_sabotage', ...ours]], ['tnk'], ['arc']], [['tnk'], ['due'], [rear]]);
      return resolveRound(d, [[key(d, 0, 'card_uni_phantom_sabotage')], []]).battle.teams.map(t => t.energy);
    };
    expect(steal('arc')).toEqual([3 - 1 + 1 + 2, 3 - 1 + 2]);
    expect(steal('spr')).toEqual([3 - 1 + 2, 3 + 2]);
    // Chrono Anchor: the fastest enemy acts last next round.
    b = duel([['swd', ['card_uni_chrono_anchor']], ['tnk'], ['arc']], [['tnk'], ['asn'], ['arc']]);
    r = resolveRound(b, [[key(b, 0, 'card_uni_chrono_anchor')], []]);
    expect(hitsBy(r.events, 0).map(e => e.targetId)).toEqual([4]);
    expect(turnOrder(r.battle).at(-1).id).toBe(4);
    // Reaper's Coup de Grace: a kill refunds 1 energy.
    const reap = hp => {
      const d = duel([['swd', ['card_uni_reapers_coup']], ['tnk'], ['arc']], [['tnk'], ['due'], ['arc']]);
      d.fighters[5].hp = hp;
      return resolveRound(d, [[key(d, 0, 'card_uni_reapers_coup')], []]).battle.teams[0].energy;
    };
    expect(reap(1) - reap(300)).toBe(1);
    // Iron Will Tonic heals 35; Tactical Focus draws 1 in a combo.
    b = duel([['swd', ['card_uni_iron_will_tonic']], ['tnk'], ['arc']], [['tnk'], ['due'], ['arc']]);
    b.fighters[0].hp -= 100;
    expect(resolveRound(b, [[key(b, 0, 'card_uni_iron_will_tonic')], []]).battle.fighters[0].hp).toBe(430 - 65);
    const focus = combo => {
      const d = duel([['swd', ['card_uni_tactical_focus', 'card_swd_blade_flurry']], ['tnk'], ['arc']], [['tnk'], ['due'], ['arc']]);
      const plan = [key(d, 0, 'card_uni_tactical_focus'), ...(combo ? [key(d, 0, 'card_swd_blade_flurry')] : [])];
      return resolveRound(d, [plan, []]).battle.teams[0].hand.length + plan.length;
    };
    expect(focus(true) - focus(false)).toBe(1);
  });
  it('Vanguard Rally shields the other allies for 35 and Aegis Override cleanses and banks 1 energy', () => {
    let b = duel([['swd', ['card_uni_vanguard_rally']], ['tnk'], ['arc']], [['tnk'], ['due'], ['arc']]);
    const rally = key(b, 0, 'card_uni_vanguard_rally');
    let r = resolveRound(b, [[rally], []]);
    const shields = r.events.filter(e => e.type === 'shield' && e.key === rally).map(e => [e.targetId, e.amount]).sort();
    expect(shields).toEqual([[0, 50], [1, 35], [2, 35]]);
    const buffs = r.events.filter(e => e.key === rally).flatMap(e => e.appliedBuffs).filter(s => s.kind === 'Attack Up' && s.value === 10);
    expect([...new Set(buffs.map(s => s.targetId))].sort()).toEqual([0, 1, 2]);
    const aegis = clean => {
      const d = duel([['swd', ['card_uni_aegis_override']], ['tnk'], ['arc']], [['tnk'], ['due'], ['arc']]);
      d.fighters[0].status.push({ kind: 'Poison', turns: 9, value: 1, next: false, bad: true });
      const out = resolveRound(d, [clean ? [key(d, 0, 'card_uni_aegis_override')] : [], []]).battle;
      return { poisoned: out.fighters[0].status.some(s => s.kind === 'Poison'), energy: out.teams[0].energy };
    };
    expect(aegis(true)).toEqual({ poisoned: false, energy: 3 - 2 + 2 + 1 });
    expect(aegis(false).poisoned).toBe(true);
  });
});

describe('v8.2 §5 loadout drag-and-drop', () => {
  it('ships a shared drag for both editors: card ghost, slot reorder, hover label, live summary and touch hold', () => {
    const src = readFileSync(new URL('../public/games/vanguardduel/collection.js', import.meta.url), 'utf8');
    for (const part of ["closest('[data-gear], [data-slot]')", 'Drop to swap with slot ', 'Drop to equip in slot ', 'Requires Lv ', 'loadout-ghost',
      'drag-armed', 'd.preview?.(deck)', 'setTimeout(() => { if (drag && !drag.ghost) lift(drag.cx, drag.cy); }, 300)', "{ passive: false }"]) {
      expect(src, part).toContain(part);
    }
    const css = readFileSync(new URL('../public/games/vanguardduel/cards.css', import.meta.url), 'utf8');
    expect(css).toMatch(/#sheet\.drag-armed \[data-slot\] \{ animation:slot-pulse/);
    expect(css).toMatch(/#sheet \[data-slot\]\[data-drop\]::after \{ content:attr\(data-drop\)/);
  });
});
