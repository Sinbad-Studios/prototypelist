// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { describe, expect, it } from 'vitest';
import { ALLY_RULES, BY_ID, CARDS, TargetRule, canEquip, starterDeck, targetLabels } from '../public/games/vanguardduel/cards.js';
import { TargetResolver, createBattle, resolveRound } from '../public/games/vanguardduel/engine.js';
import * as meta from '../public/games/vanguardduel/meta.js';

const V4 = {
  ultimates: ['card_swd_excalibur_nova', 'card_arc_celestial_rain', 'card_tnk_titan_bastion', 'card_hlr_miracle_revival',
    'card_due_high_noon_storm', 'card_snp_orbital_railgun', 'card_asn_eclipse_phantom', 'card_mag_apocalypse_nova',
    'card_spr_heaven_splitter', 'card_xbow_ballista_barrage'],
  tactical: ['card_hlr_life_link', 'card_hlr_purifying_light', 'card_uni_tactical_swap', 'card_uni_energy_harvest',
    'card_mel_counter_stance', 'card_mel_blood_oath', 'card_rng_smoke_screen', 'card_rng_weakpoint_scan',
    'card_cls_vanguard_wall', 'card_cls_skirmish_feint'],
};
const deck = (hero, ids = []) => ({ hero, cards: [...new Set([...ids, ...starterDeck(hero)])].slice(0, 4) });
const spec = a => typeof a === 'string' ? { hero: a } : deck(a.hero, a.ids);
function arena({ allies, foes = ['tnk', 'swd', 'arc'], mine = [], theirs = [], seed = 115 }) {
  return createBattle({ seed, squads: [allies.map(spec), foes.map(spec)], opening: [mine, theirs] });
}
const keyOf = (b, side, id) => b.teams[side].hand.find(c => c.id === id).key;
const run = (b, mine = [], theirs = []) => resolveRound(b, [mine.map(id => keyOf(b, 0, id)), theirs.map(id => keyOf(b, 1, id))]);
const hits = (events, id) => events.filter(e => e.type === 'hit' && e.cardId === id);

describe('v4 catalog', () => {
  it('adds ten 3–4 energy Majestic ultimates and ten 0–2 energy tactical cards with the printed numbers', () => {
    const printed = {
      card_swd_excalibur_nova: ['swd', 3, 210, 70, 'TARGET_FRONT'], card_arc_celestial_rain: ['arc', 3, 115, 40, 'ALL_ENEMIES'],
      card_tnk_titan_bastion: ['tnk', 3, 60, 240, 'SELF_AND_ALLIES'], card_hlr_miracle_revival: ['char_healer', 3, 0, 110, 'ALLY_LOWEST_HP'],
      card_due_high_noon_storm: ['due', 3, 45, 30, 'TARGET_LOWEST_HP'], card_snp_orbital_railgun: ['snp', 4, 280, 0, 'TARGET_FASTEST'],
      card_asn_eclipse_phantom: ['asn', 3, 195, 25, 'TARGET_REAR'], card_mag_apocalypse_nova: ['mag', 4, 165, 50, 'ALL_ENEMIES'],
      card_spr_heaven_splitter: ['spr', 3, 185, 65, 'TARGET_MIDDLE'], card_xbow_ballista_barrage: ['xbow', 3, 225, 35, 'TARGET_FRONT'],
      card_hlr_life_link: ['char_healer', 1, 65, 45, 'TARGET_MIDDLE', 'Unique'], card_hlr_purifying_light: ['char_healer', 1, 0, 75, 'ALLY_LOWEST_HP', 'Rare'],
      card_uni_tactical_swap: ['Universal', 1, 40, 75, 'TARGET_FRONT', 'Unique'], card_uni_energy_harvest: ['Universal', 0, 0, 25, 'SELF', 'Rare'],
      card_mel_counter_stance: ['Melee', 1, 50, 100, 'TARGET_FRONT', 'Rare'], card_mel_blood_oath: ['Melee', 1, 95, 30, 'TARGET_LOWEST_HP', 'Unique'],
      card_rng_smoke_screen: ['Ranged', 1, 55, 60, 'TARGET_FASTEST', 'Unique'], card_rng_weakpoint_scan: ['Ranged', 1, 80, 30, 'TARGET_MIDDLE', 'Rare'],
      card_cls_vanguard_wall: ['Vanguard', 2, 75, 125, 'TARGET_FRONT', 'Rare'], card_cls_skirmish_feint: ['Skirmisher', 1, 90, 35, 'TARGET_REAR', 'Rare'],
    };
    for (const [id, [pool, cost, attack, shield, targetRule, rarity = 'Majestic']] of Object.entries(printed)) {
      expect(BY_ID[id], id).toMatchObject({ pool, cost, energy_cost: cost, attack, shield, targetRule, rarity });
      expect(targetLabels[targetRule], id).toBeDefined();
    }
    expect(CARDS.filter(c => c.cost >= 3).map(c => c.id).sort()).toEqual([...V4.ultimates].sort());
  });

  it('wires the v4 target names into TargetResolver', () => {
    const b = arena({ allies: ['tnk', 'char_healer', 'arc'] });
    const [, healer] = b.fighters;
    b.fighters[0].hp = 200; b.fighters[5].hp = 100;
    const ids = id => TargetResolver.resolve(b, healer, BY_ID[id]).map(f => f.id);
    expect(ids('card_xbow_ballista_barrage')).toEqual([3]);
    expect(ids('card_hlr_life_link')).toEqual([4]);
    expect(ids('card_asn_eclipse_phantom')).toEqual([5]);
    expect(ids('card_due_high_noon_storm')).toEqual([5]);
    expect(ids('card_snp_orbital_railgun')).toEqual([5]);
    expect(ids('card_mag_apocalypse_nova')).toEqual([3, 4, 5]);
    expect(ids('card_hlr_purifying_light')).toEqual([0]);
    expect(ids('card_tnk_titan_bastion')).toEqual([0, 1, 2]);
    expect(ids('card_uni_energy_harvest')).toEqual([1]);
    expect([TargetRule.all, TargetRule.self, TargetRule.allies]).toEqual(['ALL_ENEMIES', 'SELF', 'SELF_AND_ALLIES']);
    expect(ALLY_RULES.has('SELF_AND_ALLIES') && !ALLY_RULES.has('ALL_ENEMIES')).toBe(true);
  });

  it('offers the new cards in the skill market and the five-card victory draft', () => {
    const p = meta.newProfile(), market = new Set(), draft = new Set();
    for (let i = 0; i < 300; i++) {
      meta.clock(p, Date.UTC(2026, 11, 15) + i * 43_200_000);
      for (const o of p.market.offers) market.add(o.id);
      const offer = meta.reward(p, { level: 9, boss: false, elite: true, difficulty: 'Nightmare', path: null, title: 't', squads: [[]] }, true);
      for (const c of offer.offeredCards) draft.add(c.id);
      // Each pass is a fresh first clear; a recorded clear would be a replay.
      p.pendingDraft = null;
      p.stageRecords = {};
    }
    const fresh = [...V4.ultimates, ...V4.tactical];
    expect(fresh.filter(id => market.has(id)).length).toBeGreaterThan(10);
    expect(fresh.filter(id => draft.has(id)).length).toBeGreaterThan(10);
  });
});

describe('v4 ultimates resolve their printed mechanics', () => {
  it('Dawnbreaker pierces half the shield and buffs Attack and Speed by 25%', () => {
    const id = 'card_swd_excalibur_nova';
    const b = arena({ allies: ['tnk', { hero: 'swd', ids: [id] }, 'arc'], mine: [{ id, hero: 'swd' }] });
    b.teams[0].energy = 10; b.fighters[3].shield = 100;
    const { events, battle } = run(b, [id]);
    expect(hits(events, id)[0]).toMatchObject({ targetId: 3, absorbed: 50 });
    for (const kind of ['Attack Up', 'Speed Up']) expect(battle.fighters[1].status).toContainEqual(expect.objectContaining({ kind, value: 25 }));
  });

  it('Celestial Rain hits every enemy and slows each by 20%', () => {
    const id = 'card_arc_celestial_rain';
    const b = arena({ allies: ['tnk', { hero: 'arc', ids: [id] }, 'swd'], mine: [{ id, hero: 'arc' }] });
    b.teams[0].energy = 10;
    const { events, battle } = run(b, [id]);
    expect(hits(events, id).map(e => e.targetId)).toEqual([3, 4, 5]);
    for (const f of battle.fighters.slice(3)) expect(f.status).toContainEqual(expect.objectContaining({ kind: 'Speed Down', value: 20 }));
  });

  it('Titan’s Citadel shields every ally, taunts, reflects 35% and still strikes the front enemy', () => {
    const id = 'card_tnk_titan_bastion', bash = 'card_swd_pommel_bash';
    const b = arena({ allies: ['swd', { hero: 'tnk', ids: [id] }, 'arc'], mine: [{ id, hero: 'tnk' }], theirs: [{ id: bash, hero: 'swd' }] });
    b.teams[0].energy = 10;
    const { events, battle } = run(b, [id], [bash]);
    const lock = events.find(e => e.type === 'shield' && e.cardId === id);
    expect([lock.units[0].shield, lock.units[1].shield, lock.units[2].shield]).toEqual([90, 264, 90]);
    expect(hits(events, id)[0].targetId).toBe(3);
    const blow = hits(events, bash)[0];
    expect(blow.targetId).toBe(1);
    expect(events.find(e => e.type === 'counter' && e.label === 'Reflect')).toMatchObject({ attackerId: 1, targetId: 4, damage: Math.round(blow.damage * .35) });
    expect(battle.fighters[1].status.map(s => s.kind)).toEqual(expect.arrayContaining(['Taunt', 'Reflect']));
  });

  it('Seraphic Miracle cleanses and heals every ally, then revives the fallen at 40% (still injured)', () => {
    const id = 'card_hlr_miracle_revival';
    const b = arena({ allies: ['tnk', { hero: 'char_healer', ids: [id] }, 'arc'], mine: [{ id, hero: 'char_healer' }] });
    b.teams[0].energy = 10;
    Object.assign(b.fighters[0], { hp: 0, fell: true });
    b.fighters[2].hp = 100;
    b.fighters[2].status.push({ kind: 'Poison', value: 2, turns: Infinity, bad: true });
    const { events, battle } = run(b, [id]);
    expect(events.find(e => e.type === 'shield' && e.cardId === id)).toMatchObject({ targetId: 2, amount: 121 });
    expect(battle.fighters[2]).toMatchObject({ hp: 220, status: [] });
    expect(battle.fighters[0]).toMatchObject({ hp: 216, fell: true });
    expect(events.some(e => e.type === 'revive' && e.targetId === 0)).toBe(true);
  });

  it('High Noon fires six shots and retargets the next lowest HP after a knockout', () => {
    const id = 'card_due_high_noon_storm';
    const b = arena({ allies: ['tnk', { hero: 'due', ids: [id] }, 'arc'], mine: [{ id, hero: 'due' }] });
    b.teams[0].energy = 10; b.fighters[5].hp = 30; b.fighters[4].hp = 120;
    const shots = hits(run(b, [id]).events, id);
    expect(shots).toHaveLength(6);
    expect(shots[0].targetId).toBe(5);
    const down = shots.findIndex(e => e.isKilled);
    expect(down).toBeGreaterThanOrEqual(0);
    expect(shots[down + 1].targetId).toBe(4);
    expect(shots.slice(down + 1).every(e => e.targetId !== 5)).toBe(true);
  });

  it('Godslayer ignores shield and Evade, with a guaranteed crit only after a round without Sniper cards', () => {
    const id = 'card_snp_orbital_railgun';
    function shot(playedLast, round = 2) {
      const b = arena({ allies: ['tnk', { hero: 'snp', ids: [id] }, 'arc'], mine: [{ id, hero: 'snp' }], seed: 9 });
      b.teams[0].energy = 10; b.round = round;
      Object.assign(b.fighters[1], { playedLast, morale: 0 });
      b.fighters[5].shield = 200;
      b.fighters[5].status.push({ kind: 'Evade', value: 1, turns: Infinity, bad: false });
      return run(b, [id]);
    }
    const forced = shot(0);
    expect(hits(forced.events, id)[0]).toMatchObject({ targetId: 5, isCrit: true, absorbed: 0 });
    expect(forced.events.some(e => e.type === 'miss')).toBe(false);
    expect(hits(shot(1).events, id)[0].isCrit).toBe(false);
    expect(hits(shot(null, 1).events, id)[0].isCrit).toBe(false);
    const b = arena({ allies: ['tnk', 'snp', 'arc'] });
    expect(resolveRound(b, [[], []]).battle.fighters[1].playedLast).toBe(0);
    expect(resolveRound(b, [[b.teams[0].hand.find(c => c.owner === 1).key], []]).battle.fighters[1].playedLast).toBe(1);
  });

  it('Thousand-Shadow teleports to the rear for +40% and Stealth against Poison or Bleed', () => {
    const id = 'card_asn_eclipse_phantom';
    function strike(afflicted) {
      const b = arena({ allies: ['tnk', { hero: 'asn', ids: [id] }, 'arc'], mine: [{ id, hero: 'asn' }], seed: 4 });
      b.teams[0].energy = 10;
      Object.assign(b.fighters[5], { hp: 5000, maxHp: 5000 });
      if (afflicted) b.fighters[5].status.push({ kind: 'Bleed', value: 25, turns: 2, bad: true });
      return run(b, [id]);
    }
    for (const afflicted of [false, true]) {
      const { events, battle } = strike(afflicted), hit = hits(events, id)[0];
      expect(hit.targetId).toBe(5);
      expect(hit.damage).toBe(Math.round(195 * 1.38 * 1.1 * (afflicted ? 1.4 : 1) * (hit.isCrit ? 2 : 1)));
      expect(battle.fighters[1].status.some(s => s.kind === 'Stealth')).toBe(afflicted);
    }
  });

  it('Astral Supernova hits all, strips buffs only and destroys 2 enemy energy', () => {
    const id = 'card_mag_apocalypse_nova';
    const b = arena({ allies: ['tnk', { hero: 'mag', ids: [id] }, 'arc'], mine: [{ id, hero: 'mag' }] });
    b.teams[0].energy = 10;
    b.fighters[3].status.push({ kind: 'Attack Up', value: 20, turns: 3, bad: false }, { kind: 'Poison', value: 1, turns: Infinity, bad: true });
    const { events, battle } = run(b, [id]);
    expect(hits(events, id).map(e => e.targetId)).toEqual([3, 4, 5]);
    expect(battle.fighters[3].status.map(s => s.kind)).toEqual(['Poison']);
    expect(battle.teams[1].energy).toBe(3); // 3 − 2, then +2 for the new round
    expect(resolveRound(b, [[], []]).battle.teams[1].energy).toBe(5);
  });

  it('Dragon-King’s Halberd strikes the middle and splashes 110 into front and rear', () => {
    const id = 'card_spr_heaven_splitter';
    const b = arena({ allies: ['tnk', { hero: 'spr', ids: [id] }, 'arc'], mine: [{ id, hero: 'spr' }] });
    b.teams[0].energy = 10;
    const strikes = hits(run(b, [id]).events, id), base = e => e.damage / (e.isCrit ? 2 : 1);
    expect(strikes.map(e => e.targetId)).toEqual([4, 3, 5]);
    // The rear Archer splash is a weak Vanguard-into-Marksman hit: 110 × 0.68 × 1.1.
    expect(strikes.map(base)).toEqual([204, 121, 82]);
  });

  it('Siege-Engine Hellstorm shatters the whole shield, then stuns and applies Vulnerable', () => {
    const id = 'card_xbow_ballista_barrage';
    const b = arena({ allies: ['tnk', { hero: 'xbow', ids: [id] }, 'arc'], mine: [{ id, hero: 'xbow' }] });
    b.teams[0].energy = 10; b.fighters[3].shield = 300;
    const { events, battle } = run(b, [id]);
    expect(hits(events, id)[0]).toMatchObject({ targetId: 3, absorbed: 0 });
    expect(battle.fighters[3].status).toContainEqual(expect.objectContaining({ kind: 'Stun' }));
    expect(battle.fighters[3].status).toContainEqual(expect.objectContaining({ kind: 'Vulnerable', value: 25 }));
  });
});

describe('v4 tactical cards', () => {
  it('Soul Tether heals the weakest ally for the HP damage it dealt', () => {
    const id = 'card_hlr_life_link';
    const b = arena({ allies: ['tnk', { hero: 'char_healer', ids: [id] }, 'arc'], mine: [{ id, hero: 'char_healer' }] });
    b.fighters[0].hp = 200;
    const { events, battle } = run(b, [id]), hit = hits(events, id)[0];
    expect(hit.targetId).toBe(4);
    expect(battle.fighters[0].hp).toBe(200 + hit.damage - hit.absorbed);
  });

  it('Purifying Hymn shields and cleanses the weakest ally, paying 1 energy only below 50% HP', () => {
    const id = 'card_hlr_purifying_light';
    function hymn(hp) {
      const b = arena({ allies: ['tnk', { hero: 'char_healer', ids: [id] }, 'arc'], mine: [{ id, hero: 'char_healer' }] });
      b.fighters[0].hp = hp;
      b.fighters[0].status.push({ kind: 'Weak', value: 20, turns: 2, bad: true });
      return run(b, [id]);
    }
    const low = hymn(200), high = hymn(300);
    expect(low.events.find(e => e.type === 'shield' && e.cardId === id).targetId).toBe(0);
    expect(low.battle.fighters[0].status.some(s => s.kind === 'Weak')).toBe(false);
    expect([low.battle.teams[0].energy, high.battle.teams[0].energy]).toEqual([5, 4]);
  });

  it('Vanguard Pivot steps in front of a weaker ally and keeps the new lanes', () => {
    const id = 'card_uni_tactical_swap';
    function pivot(frontHp) {
      const b = arena({ allies: ['tnk', { hero: 'swd', ids: [id] }, 'arc'], mine: [{ id, hero: 'swd' }] });
      b.fighters[0].hp = frontHp;
      return run(b, [id]);
    }
    const { battle, events } = pivot(100);
    expect(events.some(e => e.swapped)).toBe(true);
    expect(battle.fighters[1]).toMatchObject({ slot: 0, home: 0, origin: 1 });
    expect(battle.fighters[0]).toMatchObject({ slot: 1, home: 1, origin: 0 });
    expect(TargetResolver.resolve(battle, battle.fighters[3], BY_ID['card_swd_pommel_bash'])[0].id).toBe(1);
    const next = resolveRound(battle, [[], []]).battle;
    expect(next.fighters[1].slot).toBe(0);
    expect(pivot(540).battle.fighters[1].slot).toBe(1);
  });

  it('Arcane Siphon Stone banks 2 extra energy only when 2+ remain at cleanup', () => {
    const id = 'card_uni_energy_harvest';
    const b = arena({ allies: ['tnk', { hero: 'swd', ids: [id] }, 'arc'], mine: [{ id, hero: 'swd' }] });
    expect(run(b, [id]).battle.teams[0].energy).toBe(7);
    b.teams[0].energy = 1;
    expect(run(b, [id]).battle.teams[0].energy).toBe(3);
    expect(resolveRound(b, [[], []]).battle.teams[0].energy).toBe(3);
  });

  it('Iron Mirror returns 85% of the next enemy hit, once', () => {
    const id = 'card_mel_counter_stance', bash = 'card_swd_pommel_bash', flurry = 'card_swd_blade_flurry';
    const b = arena({ allies: [{ hero: 'swd', ids: [id] }, 'tnk', 'arc'], mine: [{ id, hero: 'swd' }],
      theirs: [{ id: bash, hero: 'swd' }, { id: flurry, hero: 'swd' }] });
    const { events, battle } = run(b, [id], [bash, flurry]);
    const enemy = events.filter(e => e.type === 'hit' && e.attackerId === 4);
    const mirrored = events.filter(e => e.type === 'counter' && e.label === 'Reflect');
    expect(enemy.length).toBeGreaterThanOrEqual(2);
    expect(mirrored).toHaveLength(1);
    expect(mirrored[0]).toMatchObject({ attackerId: 0, targetId: 4, damage: Math.round(enemy[0].damage * .85) });
    expect(battle.fighters[0].status.some(s => s.kind === 'Mirror')).toBe(false);
  });

  it('Crimson Momentum refunds 1 energy when its target falls at any point that round', () => {
    const id = 'card_mel_blood_oath';
    function oath(hp) {
      const b = arena({ allies: ['tnk', { hero: 'swd', ids: [id] }, 'arc'], mine: [{ id, hero: 'swd' }] });
      b.fighters[5].hp = hp;
      return run(b, [id]);
    }
    const outright = oath(20), late = oath(50), safe = oath(330);
    expect(hits(outright.events, id)[0].targetId).toBe(5);
    expect(late.events.some(e => e.type === 'collapse' && e.targetId === 5)).toBe(true); // Last Stand runs out at cleanup.
    for (const out of [outright, late]) {
      expect(out.battle.fighters[5].hp).toBe(0);
      expect(out.battle.teams[0].energy).toBe(5);
    }
    expect(safe.battle.teams[0].energy).toBe(4);
  });

  it('Tactical Smoke Flare slows the fastest enemy and grants Evade', () => {
    const id = 'card_rng_smoke_screen';
    const b = arena({ allies: ['tnk', { hero: 'arc', ids: [id] }, 'swd'], mine: [{ id, hero: 'arc' }] });
    const { events, battle } = run(b, [id]);
    expect(hits(events, id)[0].targetId).toBe(5);
    expect(battle.fighters[5].status).toContainEqual(expect.objectContaining({ kind: 'Speed Down', value: 20 }));
    expect(battle.fighters[1].status.some(s => s.kind === 'Evade')).toBe(true);
  });

  it('Weakpoint Telemetry blocks the middle enemy’s shields for the next round', () => {
    const id = 'card_rng_weakpoint_scan', guard = 'card_mel_shoulder_check';
    const b = arena({ allies: ['tnk', { hero: 'arc', ids: [id] }, 'swd'], mine: [{ id, hero: 'arc' }], theirs: [{ id: guard, hero: 'swd' }] });
    const first = run(b, [id]);
    expect(hits(first.events, id)[0].targetId).toBe(4);
    const next = state => resolveRound(state, [[], [keyOf(state, 1, guard)]]).events.filter(e => e.cardId === guard && e.type === 'shield');
    expect(next(first.battle)).toHaveLength(0);
    expect(next(resolveRound(b, [[], []]).battle)[0].amount).toBe(55);
  });

  it('Shield-Brother Phalanx takes half of a strike on the rear-lane ally, shields first', () => {
    const id = 'card_cls_vanguard_wall', step = 'card_asn_shadow_step';
    const b = arena({ allies: ['swd', { hero: 'tnk', ids: [id] }, 'arc'], foes: ['tnk', { hero: 'asn', ids: [step] }, 'arc'],
      mine: [{ id, hero: 'tnk' }], theirs: [{ id: step, hero: 'asn' }] });
    const { events } = run(b, [id], [step]);
    const hit = hits(events, step)[0], shared = events.find(e => e.type === 'guard');
    expect(hit.targetId).toBe(2);
    expect(hit.shared).toBe(Math.round((hit.damage + hit.shared) * .5));
    expect(shared).toMatchObject({ attackerId: 4, targetId: 1, damage: hit.shared, absorbed: hit.shared });
    expect(canEquip('tnk', BY_ID[id]) && !canEquip('arc', BY_ID[id])).toBe(true);
  });

  it('Phantom Step strikes the rear twice only as the fighter’s 2nd or 3rd card', () => {
    const id = 'card_cls_skirmish_feint', flick = 'card_asn_serrated_flick';
    const b = arena({ allies: ['tnk', { hero: 'asn', ids: [flick, id] }, 'arc'], mine: [{ id: flick, hero: 'asn' }, { id, hero: 'asn' }] });
    expect(hits(run(b, [flick, id]).events, id).map(e => e.targetId)).toEqual([5, 5]);
    expect(hits(run(b, [id]).events, id)).toHaveLength(1);
  });
});
