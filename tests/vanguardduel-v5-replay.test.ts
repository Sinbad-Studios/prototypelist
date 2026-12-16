// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as meta from '../public/games/vanguardduel/meta.js';

const noon = Date.UTC(2026, 11, 16, 12);
// End-of-battle snapshot: who fell (and stayed down), who fell and was
// revived, and who finished in Last Stand at 1 HP.
const final = (p, { lost = [], revived = [], stand = [] } = {}) => ({ fighters: [
  ...p.squad.map(hero => ({ side: 0, hero, fell: lost.includes(hero) || revived.includes(hero), ticks: stand.includes(hero) ? 2 : 0,
    hp: lost.includes(hero) ? 0 : stand.includes(hero) ? 1 : 100 })),
  { side: 1, hero: 'swd', hp: 0, fell: true }] });
const ready = p => { for (const f of Object.values(p.roster)) Object.assign(f, { status: 'READY', currentHp: f.maxHp, cooldownUntilTimestamp: null }); p.squad = ['tnk', 'swd', 'arc']; };
function clear(p, level, outcome = {}) {
  ready(p);
  if (meta.forkStage((level - 1) % 10 + 1)) meta.selectRoute(p, 'ambush');
  const offer = meta.reward(p, meta.encounter(p, level, level), true, final(p, outcome), noon);
  meta.claimDraft(p, 0);
  meta.proceed(p);
  return offer;
}
const base = (p, level) => meta.replayInfo(p, level).base;

describe('v5 star rating', () => {
  it('rates 3, 2 or 1 stars by heroes lost, with a one-star floor on any win', () => {
    const p = meta.newProfile();
    expect(meta.starsEarned(final(p))).toBe(3);
    expect(meta.starsEarned(final(p, { lost: ['arc'] }))).toBe(2);
    expect(meta.starsEarned(final(p, { lost: ['arc', 'tnk'] }))).toBe(1);
    expect(meta.starsEarned(final(p, { lost: ['arc', 'tnk'], revived: ['swd'] }))).toBe(1);
    expect(meta.starsEarned(undefined)).toBe(1);
  });
  it('counts Last Stand at the end as surviving and an in-battle revive as lost', () => {
    const p = meta.newProfile();
    expect(meta.starsEarned(final(p, { stand: ['swd', 'arc'] }))).toBe(3);
    expect(meta.starsEarned(final(p, { revived: ['tnk'] }))).toBe(2);
  });
  it('multiplies first-clear gold by 1.5, 1.2 or 1.0 and still offers the four-slot draft', () => {
    for (const [outcome, stars, mult] of [[{}, 3, 1.5], [{ lost: ['arc'] }, 2, 1.2], [{ lost: ['arc', 'swd'] }, 1, 1]]) {
      const p = meta.newProfile(), gold = base(p, 1);
      const offer = meta.reward(p, meta.encounter(p, 1, 3), true, final(p, outcome), noon);
      expect(offer).toMatchObject({ stars, replay: false, first: true, gold: Math.round(gold * mult) });
      expect(offer.offeredCards).toHaveLength(4);
      expect(p.gold).toBe(Math.round(gold * mult));
      expect(p.stageRecords.ch1_node_1).toMatchObject({ completed: true, bestStars: stars, clears: 1 });
    }
  });
  it('keeps the training bonus and the boss crate on first clears only', () => {
    const p = meta.newProfile();
    clear(p, 1); clear(p, 2);
    const third = clear(p, 3);
    expect(third.welcome).toBe(true);
    const goldBefore = p.gold;
    ready(p);
    const again = meta.reward(p, meta.encounter(p, 3, 4), true, final(p), noon);
    expect(again).toMatchObject({ welcome: false, crate: false, gems: 0, replay: true });
    expect(p.gold - goldBefore).toBe(again.gold);
  });
});

describe('v5 replays of cleared stages', () => {
  it('pays half gold × stars with no draft, no gems and no 2× gold ad', () => {
    const p = meta.newProfile();
    clear(p, 1); clear(p, 2);
    for (const [outcome, mult] of [[{}, 1.5], [{ lost: ['arc'] }, 1.2], [{ lost: ['arc', 'tnk'] }, 1]]) {
      ready(p);
      const cards = structuredClone(p.inventoryCards), before = p.gold, m = meta.encounter(p, 1, 9);
      expect(m.replay).toBe(true);
      const loot = meta.reward(p, m, true, final(p, outcome), noon);
      expect(loot).toMatchObject({ replay: true, first: false, gems: 0, gold: Math.round(base(p, 1) * .5 * mult) });
      expect(loot.offeredCards).toBeUndefined();
      expect(p.pendingDraft).toBeNull();
      expect(p.inventoryCards).toEqual(cards);
      expect(p.gold - before).toBe(loot.gold);
      expect(meta.doubleGold(p, loot, noon)).toBe(false);
      expect(p.frontier).toBe(3);
    }
  });
  it('awards the one-time +50% base bonus when a 1★ or 2★ clear first reaches 3★', () => {
    for (const first of [{ lost: ['arc', 'swd'] }, { lost: ['arc'] }]) {
      const p = meta.newProfile();
      clear(p, 1, first); clear(p, 2);
      ready(p);
      const before = p.gold, gold = base(p, 1);
      const up = meta.reward(p, meta.encounter(p, 1, 5), true, final(p), noon);
      expect(up).toMatchObject({ stars: 3, newBest: true, starBonus: Math.round(gold * .5), gold: Math.round(gold * .75) });
      expect(p.gold - before).toBe(Math.round(gold * .75) + Math.round(gold * .5));
      expect(p.stageRecords.ch1_node_1).toMatchObject({ bestStars: 3, upgrades: 1, clears: 2 });
      ready(p);
      expect(meta.reward(p, meta.encounter(p, 1, 6), true, final(p), noon).starBonus).toBe(0);
    }
  });
  it('pays the v7 record bonus for every new best, 1★ → 2★ and then 2★ → 3★, never for a tie', () => {
    const p = meta.newProfile();
    clear(p, 1, { lost: ['arc', 'swd'] }); clear(p, 2);
    const gold = base(p, 1), bonus = Math.round(gold * .5);
    const replay = (outcome, seed) => { ready(p); return meta.reward(p, meta.encounter(p, 1, seed), true, final(p, outcome), noon); };
    expect(replay({ lost: ['arc'] }, 11)).toMatchObject({ stars: 2, newBest: true, starBonus: bonus });
    expect(replay({ lost: ['arc'] }, 12)).toMatchObject({ stars: 2, newBest: false, starBonus: 0 });
    expect(replay({ lost: ['arc', 'tnk'] }, 13).starBonus).toBe(0);
    expect(replay({}, 14)).toMatchObject({ stars: 3, starBonus: bonus });
    expect(replay({}, 15).starBonus).toBe(0);
    expect(p.stageRecords.ch1_node_1).toMatchObject({ bestStars: 3, upgrades: 2, clears: 6 });
    expect(meta.replayInfo(p, 1).bonus).toBe(0);
  });
  it('gives no upgrade bonus when the first clear was already 3★, and never lowers a best', () => {
    const p = meta.newProfile();
    clear(p, 1); clear(p, 2);
    ready(p);
    expect(meta.reward(p, meta.encounter(p, 1, 5), true, final(p), noon).starBonus).toBe(0);
    ready(p);
    const low = meta.reward(p, meta.encounter(p, 1, 7), true, final(p, { lost: ['arc', 'tnk'] }), noon);
    expect(low).toMatchObject({ stars: 1, newBest: false });
    expect(p.stageRecords.ch1_node_1).toMatchObject({ bestStars: 3, lastStars: 1, clears: 3 });
  });
  it('keeps losses, XP, injuries and bounties working on replays', () => {
    const p = meta.newProfile();
    clear(p, 1); clear(p, 2);
    ready(p);
    const xp = p.roster.swd.xp, gold = p.gold;
    const loss = meta.reward(p, meta.encounter(p, 1, 8), false, final(p, { lost: ['tnk'] }), noon);
    expect(loss).toMatchObject({ gold: 15, stars: 0, replay: false });
    expect(p.gold - gold).toBe(15);
    expect(p.roster.tnk.status).toBe('DEFEATED_COOLDOWN');
    expect(p.stageRecords.ch1_node_1.clears).toBe(1);
    ready(p);
    const win = meta.reward(p, meta.encounter(p, 1, 9), true, final(p), noon);
    expect(p.roster.swd.xp).toBeGreaterThan(xp);
    // v8.2: stage 1-1 pays 60 XP, halved on a replay.
    expect(win.xp).toBe(30);
  });
});

describe('v5 replay access, records and the map', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('opens only cleared nodes, never the bypassed fork side, and not while a draft waits', () => {
    const p = meta.newProfile();
    for (let level = 1; level <= 5; level++) clear(p, level);
    expect(meta.routeOf(p, 1)).toBe('ambush');
    expect([1, 2, 3, 4, 5].map(l => meta.canReplay(p, l))).toEqual([true, true, true, true, true]);
    expect(meta.canReplay(p, 6)).toBe(false);
    expect(meta.canReplay(p, 4, 'ambush')).toBe(true);
    expect(meta.canReplay(p, 4, 'fortified')).toBe(false);
    expect(() => meta.encounter(p, 7, 1)).toThrow('Locked stage');
    expect(meta.encounter(p, 2, 1)).toMatchObject({ replay: true, guide: false });
    expect(meta.encounter(p, 6, 1).replay).toBe(false);
    ready(p);
    meta.reward(p, meta.encounter(p, 6, 1), true, final(p), noon);
    expect(meta.canReplay(p, 1)).toBe(false);
    expect(() => meta.encounter(p, 1, 1)).toThrow('Collect the draft');
  });
  it('shows best stars on cleared nodes and counts them per chapter and overall', () => {
    const p = meta.newProfile();
    clear(p, 1); clear(p, 2, { lost: ['arc'] }); clear(p, 3, { lost: ['arc', 'tnk'] });
    const nodes = meta.campaignNodes(p, 1);
    expect(nodes.filter(n => n.stage <= 3).map(n => [n.stars, n.completed])).toEqual([[3, true], [2, true], [1, true]]);
    expect(nodes.filter(n => n.stage > 3).every(n => n.stars === 0)).toBe(true);
    expect(meta.chapterStars(p, 1)).toEqual({ earned: 6, max: 30 });
    expect(meta.campaignStars(p)).toEqual({ earned: 6, max: 30 });
    const info = meta.replayInfo(p, 2);
    expect(info).toMatchObject({ best: 2, bonus: Math.round(info.base * .5) });
    expect(info.gold).toEqual([1, 1.2, 1.5].map(m => Math.round(info.base * .5 * m)));
    expect(meta.replayInfo(p, 1).bonus).toBe(0);
  });
  it('rates every stage of an older save at 1★ and keeps records through a save', () => {
    const old = meta.newProfile();
    Object.assign(old, { version: 4, frontier: 14, routes: { 1: 'fortified', 2: 'ambush' } });
    delete old.stageRecords;
    const memory = new Map([['vanguardduel.v1', JSON.stringify(old)]]);
    vi.stubGlobal('localStorage', { getItem: k => memory.get(k), setItem: (k, v) => memory.set(k, v) });
    const p = meta.load();
    expect(Object.keys(p.stageRecords)).toHaveLength(13);
    expect(p.stageRecords.ch1_node_4b).toMatchObject({ completed: true, bestStars: 1 });
    expect(p.stageRecords.ch1_node_4a).toBeUndefined();
    expect(meta.campaignStars(p)).toEqual({ earned: 13, max: 60 });
    p.stageRecords.ch1_node_2.bestStars = 3;
    p.stageRecords.bogus = { completed: true, bestStars: 9 };
    p.stageRecords.ch1_node_3 = { completed: true, bestStars: 7, clears: -2 };
    p.stageRecords.ch1_node_4b = { completed: true, bestStars: 3, starBonusClaimed: true };
    meta.save(p);
    const again = meta.load();
    expect(again.version).toBe(8);
    expect(again.stageRecords.ch1_node_4b).toMatchObject({ bestStars: 3, upgrades: 1 });
    expect('starBonusClaimed' in again.stageRecords.ch1_node_4b).toBe(false);
    expect(again.stageRecords.ch1_node_2.bestStars).toBe(3);
    expect(again.stageRecords.ch1_node_3).toMatchObject({ bestStars: 3, clears: 1 });
    expect(again.stageRecords.bogus).toBeUndefined();
  });
});
