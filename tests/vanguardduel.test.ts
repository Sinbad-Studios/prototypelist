// @vitest-environment node
import { describe, expect, it } from 'vitest';
// These are the very same unbundled ES modules served to the iframe. The
// app excludes public/ and has allowJs disabled.
// @ts-expect-error Static game module without declarations.
import { advantage, compareOrder, createBattle, critChance, damageFor, focusPart, lastStandTicks, planningView, quote, resolveRound, secondChance, turnOrder } from '../public/games/vanguardduel/engine.js';
// @ts-expect-error Static game module without declarations.
import { BY_ID, CARDS, HEROES, canEquip, starterDeck, validDeck } from '../public/games/vanguardduel/cards.js';
// @ts-expect-error Static game module without declarations.
import { choosePlan } from '../public/games/vanguardduel/ai.js';
// @ts-expect-error Static game module without declarations.
import * as meta from '../public/games/vanguardduel/meta.js';

type Card = { id: string; pool: string; attack: number; rarity: string; cost: number; shield: number };
type Copy = { key: number; id: string; owner: number };
type Action = { type: string; attackerId: number; targetId: number; cardId: string; isCrit: boolean; damage: number; label: string };
const cards: Card[] = CARDS;
const heroes = Object.keys(HEROES);
const pools: Record<string, string[]> = {
  Melee: ['swd', 'tnk', 'spr', 'asn'], Ranged: ['arc', 'xbow', 'due', 'snp', 'mag', 'char_healer'],
  Vanguard: ['swd', 'tnk', 'spr'], Skirmisher: ['due', 'asn'], 'Marksman & Arcane': ['arc', 'xbow', 'snp', 'mag', 'char_healer'],
  Arcane: ['mag', 'char_healer'],
  Universal: heroes,
};

// Deal specific legal copies without bypassing deck validation, costs or turn order.
function duel(hero: string, keys: string[], other = 'tnk', replies: string[] = [], seed = 31) {
  const deck = (h: string, ids: string[]) => ({ hero: h, cards: [...new Set([...ids, ...starterDeck(h)])].slice(0, 4) });
  const battle = createBattle({ seed, squads: [[deck(hero, keys)], [deck(other, replies)]], opening: [keys, replies] });
  const plans = [keys, replies].map((ids, side) => battle.teams[side].hand.slice(0, ids.length).map((c: Copy) => c.key));
  return { battle, plans };
}

describe('Vanguard Duel • catalog and effects', () => {
  it('keeps all 180 card entries, their rarities and every legal equip pool', () => {
    expect(heroes).toHaveLength(10);
    expect(cards).toHaveLength(180);
    expect(new Set(cards.map(c => c.id)).size).toBe(180);
    // v4 adds 10 Majestic ultimates, 4 Unique and 6 Rare tactical cards;
    // v8.2 adds 6 Common, 8 Unique, 6 Rare and 4 Majestic.
    expect(['Common', 'Unique', 'Rare', 'Majestic'].map(r => cards.filter(c => c.rarity === r).length)).toEqual([38, 49, 50, 43]);
    for (const hero of heroes) {
      // Eight signatures plus one v4 ultimate; Healer also gains Soul Tether and Purifying Hymn,
      // and v8.2 gives the Tank and the Archer two more each.
      expect(cards.filter(c => c.pool === hero)).toHaveLength(['char_healer', 'tnk', 'arc'].includes(hero) ? 11 : 9);
      expect(validDeck(hero, starterDeck(hero))).toBe(true);
    }
    for (const c of cards) {
      const allowed = pools[c.pool] || [c.pool];
      expect(heroes.filter(h => canEquip(h, c)).sort(), c.id).toEqual([...allowed].sort());
    }
  });

  it.each(cards)('resolves $id in a real queue', c => {
    const h = heroes.find(id => canEquip(id, c))!;
    const follow = starterDeck(h).find((id: string) => id !== c.id && BY_ID[id].cost === 0) ?? 'card_uni_tactical_brace';
    const { battle, plans } = duel(h, [c.id, follow], 'tnk', ['card_tnk_bulwark_slam']);
    battle.teams[0].energy = Math.max(battle.teams[0].energy, c.cost); // 4-energy ultimates need a banked pool.
    const { events, battle: after } = resolveRound(battle, plans);
    const own = events.filter((e: Action) => e.cardId === c.id && e.attackerId === 0);
    expect(own.some((e: Action) => e.type === (c.attack ? 'hit' : 'cast'))).toBe(true);
    expect(after.fighters[0].hp).toBeGreaterThanOrEqual(0);
    expect(after.fighters[1].hp).toBeGreaterThanOrEqual(0);
    expect(events.every((e: Action) => Number.isFinite(e.damage))).toBe(true);
  });
});

describe('Vanguard Duel • resolution', () => {
  it('frontloads shields, charges energy, emits actions in order and clears shields', () => {
    const { battle, plans } = duel('swd', ['card_swd_pommel_bash', 'card_swd_blade_flurry'], 'tnk', ['card_tnk_bulwark_slam']);
    const { battle: next, events } = resolveRound(battle, plans);
    expect(events.slice(0, 3).map((e: { amount: number }) => e.amount)).toEqual([44, 17, 94]);
    expect(events[3].cardId).toBe('card_swd_pommel_bash');
    expect(events[4].cardId).toBe('card_swd_blade_flurry');
    expect(events[5].cardId).toBe('card_swd_blade_flurry');
    expect(events[3].absorbed).toBe(94);
    expect(next.fighters[1].shield).toBe(0);
    expect(next.teams[0].energy).toBe(4);
    expect(battle.fighters[1].hp).toBe(540);
    expect(battle.teams[0].energy).toBe(3);
  });

  it('adds Skill after advantage, signature, Attack Up, Vulnerable and crit', () => {
    const { battle } = duel('swd', [], 'asn');
    const [a, b] = battle.fighters;
    a.status.push({ kind: 'Attack Up', value: 20 });
    b.status.push({ kind: 'Vulnerable', value: 25 });
    // v7: 100 × 1.38 strong × 1.10 × 1.2 × 1.25 × 2 + (100 × 40 / 500) = 463.4
    expect(damageFor(100, a, b, true, 2, true)).toBe(463);
    expect(advantage('Skirmisher', 'Vanguard')).toBe(.68);
    expect(advantage('Arcane', 'Marksman')).toBe(.68);
    expect(advantage('Marksman', 'Arcane')).toBe(1.38);
    expect(advantage('Arcane', 'Vanguard')).toBe(1.38);
    expect(advantage('Arcane', 'Arcane')).toBe(1);
  });

  it('clamps crit chance to 2–65% except explicit guarantees', () => {
    expect(critChance(43, 56)).toBeCloseTo(10.95);
    expect(critChance(10, 90)).toBe(2);
    expect(critChance(55, 28, 60)).toBe(65);
    const { battle, plans } = duel('arc', ['card_rng_deadeye_proto'], 'tnk', ['card_tnk_bulwark_slam']);
    // 135 × 1.38 (Marksman into Vanguard) × 2 = 372.6
    expect(resolveRound(battle, plans).events.find((e: Action) => e.type === 'hit')).toMatchObject({ isCrit: true, damage: 373, absorbed: 0, matchup: 'strong' });
  });

  it('orders Speed, lower HP, Skill, Morale, front slot, then player; Stasis overrides speed for one turn', () => {
    const a = { status: [], speed: 42, hp: 400, skill: 40, morale: 43, slot: 0, side: 0 };
    const b = { ...a, side: 1 };
    expect(compareOrder(a, b)).toBeLessThan(0);
    expect(compareOrder({ ...a, slot: 1 }, b)).toBeGreaterThan(0);
    expect(compareOrder({ ...a, morale: 42 }, b)).toBeGreaterThan(0);
    expect(compareOrder({ ...a, skill: 39, morale: 55 }, b)).toBeGreaterThan(0);
    expect(compareOrder({ ...a, hp: 401, skill: 50 }, b)).toBeGreaterThan(0);
    expect(compareOrder({ ...a, speed: 41, hp: 1 }, b)).toBeGreaterThan(0);
    const { battle, plans } = duel('mag', ['card_mag_temporal_stasis'], 'asn');
    expect(turnOrder(battle)[0].hero).toBe('asn');
    const next = resolveRound(battle, plans).battle;
    expect(turnOrder(next)[0].hero).toBe('mag');
    expect(turnOrder(resolveRound(next, [[], []]).battle)[0].hero).toBe('asn');
  });

  it('uses strict excess, 1 HP and floor(morale/20) Last Stand ticks, then consumes one at cleanup and two per hit', () => {
    expect(lastStandTicks(40, 60)).toBe(0);
    expect(lastStandTicks(40, 59)).toBe(2);
    const { battle, plans } = duel('swd', ['card_swd_pommel_bash', 'card_swd_pommel_bash']);
    battle.fighters[1].hp = 100;
    const { events } = resolveRound(battle, plans);
    const hits = events.filter((e: Action) => e.type === 'hit');
    expect(hits[0].units[1]).toMatchObject({ hp: 1, ticks: 2 });
    expect(hits[1].isKilled).toBe(true);
    const single = resolveRound(battle, [plans[0].slice(0, 1), []]);
    expect(single.battle.fighters[1]).toMatchObject({ hp: 1, ticks: 1 });
  });

  it('charges a tick for playing a card and honors Phoenix once at cleanup', () => {
    const { battle, plans } = duel('swd', ['card_uni_phoenix_rebirth']);
    Object.assign(battle.fighters[0], { ticks: 1, hp: 1 });
    const next = resolveRound(battle, plans).battle;
    expect(next.fighters[0]).toMatchObject({ hp: 151, reborn: true, ticks: 0 });
  });

  it('starts Sudden Death after round 9 at 20, 40, 60 true damage; carries resources with hard caps', () => {
    let b = createBattle(meta.encounter(meta.newProfile(), 4, 11, true));
    expect(b.teams[0].hand).toHaveLength(6);
    expect(b.teams[0].pile).toHaveLength(18);
    for (let i = 0; i < 9; i++) b = resolveRound(b, [[], []]).battle;
    expect(b.fighters[0].hp).toBe(540);
    expect(b.teams[0].hand).toHaveLength(12);
    expect(b.teams[0].energy).toBe(10);
    for (const hp of [520, 480, 420]) {
      b.fighters[0].shield = b.fighters[0].carry = 200;
      b = resolveRound(b, [[], []]).battle;
      expect(b.fighters[0].hp).toBe(hp);
    }
  });

  it('rejects duplicate keys, a fifth card and overspend; reshuffles spent copies', () => {
    const { battle } = duel('swd', ['card_uni_phoenix_rebirth', 'card_uni_phoenix_rebirth']);
    const keys = planningView(battle, 0).hand.map((c: Copy) => c.key);
    expect(quote(battle, 0, [keys[0], keys[0]]).valid).toBe(false);
    expect(quote(battle, 0, keys.slice(0, 2)).valid).toBe(false);
    battle.teams[0].energy = 10;
    expect(quote(battle, 0, keys.slice(0, 5)).valid).toBe(false);
    const next = resolveRound(battle, [keys.slice(0, 3), []]).battle;
    expect(next.teams[0].hand).toHaveLength(6);
    expect(next.teams[0].pile).toHaveLength(2);
    expect(next.teams[0].hand.some((c: Copy) => keys.slice(0, 3).includes(c.key))).toBe(true);
  });

  it('applies a late Stun to the next attacking card; Discipline clears it and Fear on lock-in', () => {
    const slam = 'card_tnk_earthshatter', flurry = 'card_swd_blade_flurry';
    const { battle, plans } = duel('tnk', [slam], 'swd', [flurry, flurry, 'card_mel_iron_discipline']);
    const b = resolveRound(battle, [plans[0], [plans[1][0]]]).battle;
    expect(b.fighters[1].status).toContainEqual(expect.objectContaining({ kind: 'Stun', next: false }));
    const missed = resolveRound(b, [[], [plans[1][1]]]);
    expect(missed.events.some((e: Action) => e.type === 'miss')).toBe(true);
    expect(missed.events.some((e: Action) => e.type === 'hit')).toBe(false);
    b.fighters[1].status.push({ kind: 'Fear', value: 1, turns: 1 });
    const immune = resolveRound(b, [[], plans[1].slice(1)]);
    expect(immune.events.filter((e: Action) => e.type === 'hit')).toHaveLength(3);
  });

  it('retains Chill for the next order and permanently reduces future shields with Armor Reaver', () => {
    const { battle, plans } = duel('mag', ['card_mag_frost_nova'], 'spr', ['card_spr_armor_reaver']);
    const b = resolveRound(battle, plans).battle;
    expect(b.fighters[1].status).toContainEqual(expect.objectContaining({ kind: 'Chill', value: 15, turns: 1 }));
    const copy = b.teams[0].hand.find((c: Copy) => c.id === 'card_mag_mana_shield');
    const result = resolveRound(b, [[copy.key], []]);
    // 95 × 1.1 signature × .85 permanent reduction = 88.825
    expect(result.events[0].amount).toBe(89);
    expect(result.battle.fighters[1].status).toHaveLength(0);
  });

  it('damages per card with Bleed, ticks Poison through shield and blocks healing under Burn', () => {
    const { battle, plans } = duel('asn', ['card_asn_venom_edge', 'card_asn_serrated_flick'], 'tnk', ['card_tnk_brace_impact', 'card_uni_tactical_brace']);
    const dots = resolveRound(battle, plans).events.filter((e: Action) => e.type === 'dot');
    expect(dots.map((e: Action) => [e.label, e.damage])).toEqual([['Bleed', 25], ['Bleed', 25], ['Poison', 30]]);
    const fire = duel('xbow', ['card_xbow_incendiary'], 'tnk', ['card_uni_combat_ration']);
    fire.battle.fighters[1].hp = 400;
    const burning = resolveRound(fire.battle, fire.plans);
    expect(burning.events.some((e: Action) => e.type === 'heal')).toBe(false);
    expect(burning.events.at(-1)).toMatchObject({ label: 'Burn', damage: 30 });
  });

  it('honors Taunt over Backline, ignores it for area and shields the entire squad before speed order', () => {
    const attack = 'card_asn_shadow_step', defense = 'card_tnk_iron_provocation';
    const deck = (hero: string, id: string) => ({ hero, cards: [id, ...starterDeck(hero).slice(0, 3)] });
    const b = createBattle({ seed: 22, squads: [[deck('asn', attack), deck('mag', 'card_mag_frost_nova')],
      [deck('tnk', defense), { hero: 'arc' }, { hero: 'snp' }]], opening: [[attack, 'card_mag_frost_nova'], [defense]] });
    expect(planningView(b, 0).hand[0].targets[0].hero).toBe('snp');
    const events = resolveRound(b, [b.teams[0].hand.slice(0, 2).map((c: Copy) => c.key), [b.teams[1].hand[0].key]]).events;
    const hits = events.filter((e: Action) => e.type === 'hit');
    expect(hits[0].targetId).toBe(2);
    expect(hits[0].absorbed).toBeGreaterThan(0);
    expect(hits.slice(1, 4).map((e: Action) => e.targetId)).toEqual([2, 3, 4]);
  });

  it('carries only Fortress shield for one round and resolves each arena hazard', () => {
    const { battle, plans } = duel('tnk', ['card_tnk_unyielding_fort', 'card_tnk_brace_impact']);
    const fog = resolveRound({ ...battle, hazard: 'Iron Fog' }, plans).battle;
    expect(fog.fighters[0].shield).toBe(198);
    expect(resolveRound(fog, [[], []]).battle.fighters[0].shield).toBe(0);
    const fire = resolveRound({ ...battle, hazard: 'Scorching Floor' }, plans).battle;
    expect(fire.fighters[0].hp).toBe(525);
    const surge = resolveRound({ ...battle, hazard: 'Arcane Surge' }, plans);
    const hit = surge.events.find((e: Action) => e.type === 'hit');
    // (20 × 1.10) + 20 × 30/500; crit doubles only the first term.
    expect(hit.damage).toBe(hit.isCrit ? 45 : 23);
  });

  it('credits and exhausts just one Conduit, then forbids silenced Buff cards for exactly one round', () => {
    const { battle, plans } = duel('arc', ['card_uni_energy_conduit', 'card_arc_wind_step'], 'snp', ['card_snp_suppressor_shot']);
    const q = [plans[0][0]];
    expect(quote(battle, 0, q).energy).toBe(4);
    const b = resolveRound(battle, [q, plans[1]]).battle;
    expect(quote(b, 0, [plans[0][1]]).valid).toBe(false);
    const t = b.teams[0];
    expect([...t.hand, ...t.pile, ...t.discard].filter(c => c.id === 'card_uni_energy_conduit')).toHaveLength(1);
    expect(quote(resolveRound(b, [[], []]).battle, 0, [plans[0][1]]).valid).toBe(true);
  });
});

function simulate(seed: number, level: number) {
  const p = meta.newProfile();
  const match = meta.encounter(p, level, seed, true);
  let b = createBattle(match);
  const log = [];
  while (b.winner === null) {
    if (b.round > 40) throw new Error(`Stalled seed ${seed} at ${level}`);
    const out = resolveRound(b, [choosePlan(b, 0, seed % 2 ? 2 : 4), choosePlan(b, 1, match.stage)]);
    for (const event of out.events) {
      for (const f of event.units) {
        if (![f.hp, f.shield, f.ticks, event.damage].every(n => Number.isFinite(n) && n >= 0)) {
          throw new Error(`Invalid state: ${level}/${seed} on ${event.cardId}`);
        }
      }
    }
    log.push(out.events);
    b = out.battle;
  }
  return { log, winner: b.winner };
}

describe('Vanguard Duel • campaign and AI', () => {
  it('gates stages, grants tutorial loot once and applies chapter and boss math', () => {
    const p = meta.newProfile();
    expect(() => meta.encounter(p, 2, 99)).toThrow();
    for (let i = 1; i <= 3; i++) {
      const m = meta.encounter(p, i, i);
      expect(m.guide).toBe(true);
      expect(m.squads[0].length).toBe(3);
      const draft = meta.reward(p, m, true);
      expect(draft.offeredCards).toHaveLength(4);
      meta.claimDraft(p, 0); meta.proceed(p);
    }
    expect(meta.equip(p, 'swd', 2, 'card_mel_vanguard_rush')).toBe(true);
    expect(meta.equip(p, 'swd', 1, 'card_mel_vanguard_rush')).toBe(false);
    expect(meta.equip(p, 'arc', 2, 'card_mel_vanguard_rush')).toBe(false);
    // v5: a cleared stage is a replay; anything past the frontier stays locked.
    expect(meta.encounter(p, 3, 9)).toMatchObject({ replay: true, guide: false });
    expect(() => meta.encounter(p, 5, 9)).toThrow('Locked stage');
    const m = meta.encounter(p, 30, 3, true);
    expect(m.enemies[0].mult).toBeCloseTo(1.9);
    expect(m.enemies[0].level).toBe(30);
    expect(m.enemies[0].cards.filter((id: string) => BY_ID[id].rarity === 'Majestic').length).toBeGreaterThanOrEqual(2);
    const b = createBattle(m);
    expect(b.teams[1].energy).toBe(3);
    expect(b.fighters[3].hp).toBe(Math.round((HEROES[m.enemies[0].hero].hp + 522) * 1.9 * 1.5));
    expect(new Set([10, 20, 30].map(n => meta.stageInfo(n).hazard)).size).toBe(3);
  });

  it('replays the same seed with an identical combat event log', () => {
    const run = simulate(2026, 10);
    expect(simulate(2026, 10)).toEqual(run);
    expect(simulate(2027, 10)).not.toEqual(run);
  });

  it('finishes 300 seeded AI duels covering all 100 stages of chapters 1–10', () => {
    const outcomes = [0, 0];
    for (let i = 0; i < 300; i++) outcomes[simulate(7937 * (i + 1), i % 100 + 1).winner]++;
    expect(outcomes[0] + outcomes[1]).toBe(300);
    expect(Math.min(...outcomes)).toBeGreaterThan(0);
  }, 60_000);
});

describe('Vanguard Duel • progression', () => {
  const noon = Date.UTC(2026, 11, 15, 12);
  const day = 86_400_000;
  it('rolls six distinct slots at the 12-hour boundary and caps the daily ad even after a paid refresh', () => {
    const p = meta.newProfile();
    meta.clock(p, noon - 20);
    p.gold = 10000;
    const { market } = p;
    const ids = market.offers.map((o: { id: string }) => o.id);
    expect(new Set(ids).size).toBe(6);
    expect(ids.slice(3).map((id: string) => BY_ID[id].rarity)).toEqual(['Rare', 'Rare', 'Majestic']);
    expect(meta.purchaseCard(p, ids[0], 'gold', noon - 15)).toBe(true);
    expect(meta.purchaseCard(p, ids[0], 'gold', noon - 10)).toBe(false);
    expect(p.gold).toBe(9850);
    expect(meta.clock(p, noon - 1)).toBe(false);
    expect(meta.clock(p, noon)).toBe(true);
    expect(p.market).not.toBe(market);
    expect(meta.refresh(p, 'ad', noon)).toBe(true);
    expect(meta.refresh(p, 'gold', noon)).toBe(true);
    expect(meta.refresh(p, 'ad', noon)).toBe(false);
    expect(meta.refresh(p, 'ad', noon + day)).toBe(true);
  });

  it('protects the last copy, rejects mixed rarities, fuses 3:1 and applies star stats in play', () => {
    const p = meta.newProfile(), id = 'card_swd_pommel_bash';
    meta.grant(p, id, 7);
    expect(meta.fuse(p, [id, id, 'card_swd_riposte_stance'])).toBeNull();
    const unique = meta.fuse(p, [id, id, id]);
    expect(BY_ID[unique].rarity).toBe('Unique');
    expect(p.inventoryCards[id]).toBe(5);
    for (let i = 0; i < 4; i++) expect(meta.starUp(p, id)).toBe(true);
    expect(meta.starUp(p, id)).toBe(false);
    expect(meta.salvage(p, id)).toBe(false);
    expect(p.stars[id]).toBe(5);
    const view = planningView(createBattle(meta.encounter(p, 1, 21)), 0);
    expect(view.hand[0]).toMatchObject({ attack: 125, shield: 53, star: 5 });
  });

  it('charges once, swaps team lanes and enforces the pack guarantees', () => {
    const p = meta.newProfile();
    expect(meta.unlock(p, 'mag', 'gold')).toBe(false);
    p.gold = 4000;
    expect(meta.unlock(p, 'mag', 'gold')).toBe(true);
    expect(meta.unlock(p, 'mag', 'gold')).toBe(false);
    expect(meta.deploy(p, 'mag', 2)).toBe(true);
    meta.deploy(p, 'mag', 1);
    expect(p.squad).toEqual(['tnk', 'mag', 'swd']);
    p.gems = 650;
    const pack = (type: string) => meta.openPack(p, type).map((id: string) => BY_ID[id].rarity);
    expect(pack('recruit')).toContain('Unique');
    expect(pack('tactician')).toContain('Rare');
    expect(pack('arsenal').slice(0, 3)).toEqual(['Majestic', 'Rare', 'Rare']);
    expect(p.gold + p.gems).toBe(0);
    expect(meta.openPack(p, 'arsenal')).toBeNull();
  });

  it('keeps the welcome grant, first top-up bonus, season rewards and daily tasks single-use', () => {
    const p = meta.newProfile();
    expect(meta.simulatePurchase(p, 'bundle', noon)).toBe(true);
    expect(meta.simulatePurchase(p, 'bundle', noon)).toBe(false);
    expect(p.inventoryCards.card_uni_purify_elixir).toBe(1);
    expect(p.roster.due).toBeTruthy();
    meta.simulatePurchase(p, 'pouch', noon);
    meta.simulatePurchase(p, 'pouch', noon);
    expect(p.gems).toBe(600);
    p.season.wins = 1;
    expect(meta.claimTier(p, 0, 'premium', noon)).toBe(false);
    meta.simulatePurchase(p, 'season', noon);
    expect(meta.claimTier(p, 0, 'premium', noon)).toBe(true);
    expect(meta.claimTier(p, 0, 'premium', noon)).toBe(false);
    expect(p.skins.swd).toBe('ronin');
    expect(p.daily.tasks).toHaveLength(3);
    expect(meta.claimBounty(p, 'crit', noon)).toBe(false);
    p.daily.tasks[1].count = 5;
    expect(meta.claimBounty(p, 'crit', noon)).toBe(true);
    expect(meta.claimBounty(p, 'crit', noon)).toBe(false);
    expect(p.tokens).toBe(1);
    meta.clock(p, noon + 30 * day);
    expect(p.season.premium).toBe(false);
    expect(p.daily.tasks[1].count).toBe(0);
  });

  it('gives the boss crate only on first clear, caps double gold and keeps trials out of rewards', () => {
    const p = meta.newProfile();
    p.frontier = 10;
    const m = meta.encounter(p, 10, 100);
    m.stats = { crit: 5 };
    const first = meta.reward(p, m, true);
    expect(first.crate).toBe(true);
    expect(first.gems).toBeGreaterThan(0);
    expect(['Rare', 'Majestic']).toContain(first.offeredCards[0].rarity);
    expect(p.daily.tasks[1].count).toBe(5);
    expect(meta.doubleGold(p, first)).toBe(true);
    expect(meta.doubleGold(p, first)).toBe(false);
    meta.claimDraft(p, 0); meta.proceed(p);
    // v5 replays of the boss: no crate, no draft and no 2× gold.
    const repeat = meta.reward(p, meta.encounter(p, 10, 101), true);
    expect(repeat).toMatchObject({ crate: false, gems: 0, replay: true });
    expect(p.pendingDraft).toBeNull();
    expect(meta.doubleGold(p, repeat)).toBe(false);
    // The daily cap of five doubles still holds across first clears.
    for (let i = 1; i <= 5; i++) {
      meta.selectRoute(p, 'ambush'); // only takes effect on a fork stage
      const next = meta.reward(p, meta.encounter(p, p.frontier, 200 + i), true);
      expect(next.crate).toBe(false);
      expect(meta.doubleGold(p, next)).toBe(i < 5);
      meta.claimDraft(p, 0); meta.proceed(p);
    }
    const before = structuredClone(p);
    expect(meta.reward(p, meta.encounter(p, 50, 111, true), true)).toBeNull();
    // v8.2: starting a battle syncs the HP regeneration clock; nothing else changes.
    expect({ ...p, lastHpSyncTimestamp: 0 }).toEqual({ ...before, lastHpSyncTimestamp: 0 });
  });

  it('revives all three at 30% only once in a lost boss battle', () => {
    const p = meta.newProfile();
    let b = createBattle(meta.encounter(p, 10, 34, true));
    while (b.winner === null && b.round < 25) b = resolveRound(b, [[], choosePlan(b, 1, 10)]).battle;
    const back = secondChance(b);
    expect(back.winner).toBeNull();
    expect(back.fighters.slice(0, 3).map((f: {hp: number}) => f.hp)).toEqual([162, 129, 99]);
    expect(secondChance({ ...back, winner: 1 })).toBeNull();
  });

  it('targets the two Grand Raid parts separately every fifth chapter', () => {
    const m = meta.encounter(meta.newProfile(), 50, 13, true);
    expect([40, 49, 50, 60, 100].map(n => meta.stageInfo(n).raid)).toEqual([false, false, true, false, true]);
    const b = createBattle({ ...m, opening: [['card_swd_pommel_bash']] });
    const key = b.teams[0].hand[0].key;
    const hit = (part: string) => resolveRound(focusPart(b, part), [[key], []]).events.find((e: Action) => e.type === 'hit');
    expect(hit('core').targetId).toBe(3);
    expect(hit('turret').targetId).toBe(4);
    expect(hit('turret').units[3].hp).toBe(b.fighters[3].hp);
    expect(b.focus).toBe('core');
  });

  it('locks reserves on patrol and grants the saved loot exactly once across an offline interval', () => {
    const p = meta.newProfile();
    meta.recruit(p, 'asn');
    expect(meta.dispatch(p, 'tnk', 0, noon)).toBe(false);
    expect(meta.dispatch(p, 'asn', 0, noon)).toBe(true);
    expect(meta.deploy(p, 'asn', 1)).toBe(false);
    expect(meta.collectPatrol(p, 'asn', noon + 899999)).toBeNull();
    const saved = JSON.parse(JSON.stringify(p));
    const prize = meta.collectPatrol(saved, 'asn', noon + 900000);
    expect(prize.card).toBe(p.patrols.asn.card);
    expect(['Common', 'Unique']).toContain(BY_ID[prize.card].rarity);
    expect(saved.gold).toBe(75);
    expect(meta.collectPatrol(saved, 'asn', noon + day)).toBeNull();
    expect(meta.deploy(saved, 'asn', 1)).toBe(true);
  });
});
