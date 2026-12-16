// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { expect, it, describe, vi } from 'vitest';
import { HEROES, CARDS, BY_ID, targetLabels, starterDeck, canEquip } from '../public/games/vanguardduel/cards.js';
import { EnergyManager, TargetResolver, createBattle, planningView, resolveRound, effectiveSpeed, turnOrder, quote } from '../public/games/vanguardduel/engine.js';
import * as meta from '../public/games/vanguardduel/meta.js';

const healer = 'char_healer';
const named = name => CARDS.find(c => c.name === name);
const deck = (hero, ids) => ({ hero, cards: [...new Set([...ids, ...starterDeck(hero)])].slice(0, 4) });
function setUp(name, hero = healer, extra = []) {
  const c = named(name);
  const b = createBattle({ seed: 115, squads: [[{ hero: 'tnk' }, deck(hero, [c.id, ...extra]), { hero: 'arc' }],
    [{ hero: 'tnk' }, { hero: 'swd' }, { hero: 'arc' }]], opening: [[{ id: c.id, hero }, ...extra]] });
  const play = () => resolveRound(b, [[b.teams[0].hand[0].key], []]);
  return { b, play, units: b.fighters, c };
}
function claim(p, offer) {
  expect(offer.offeredCards).toHaveLength(4);
  expect(meta.claimDraft(p, 0)).toBe(true);
  return meta.proceed(p);
}

describe('Economy and target rules', () => {
  it('shows an explicit target rule and a valid cost for every card', () => {
    for (const c of CARDS) {
      expect(targetLabels[c.targetRule], c.id).toBeDefined();
      expect([0,1,2,3,4]).toContain(c.energy_cost);
      if (c.cost > 2) expect(c.rarity, c.id).toBe('Majestic');
      expect(c.cost).toBe(c.energy_cost);
    }
  });
  it('banks the hand and energy, quotes refunds, and disallows funding a previous card with a later one', () => {
    const { b } = setUp('Divine Resurrection', healer, ['card_uni_energy_conduit', 'card_hlr_mending_pulse']);
    const [costly, credit, cheap] = b.teams[0].hand.map(c => c.key);
    expect(quote(b, 0, [costly, cheap]).energy).toBe(0);
    expect(quote(b, 0, [cheap]).energy).toBe(2);
    const next = resolveRound(b, [[], []]).battle.teams[0];
    expect(next).toMatchObject({ energy: 5, carried: 3 });
    expect(next.hand.slice(0,6)).toEqual(b.teams[0].hand);
    b.teams[0].energy = 1;
    expect(quote(b, 0, [costly, credit]).valid).toBe(false);
    expect(quote(b, 0, [credit, costly]).energy).toBe(0);
    b.teams[0].energy = 10;
    expect(EnergyManager.quote(b, 0, [credit, costly]).energy).toBe(8);
  });
  it('resolves middle, rear and front fallback after KOs, fastest using buffs, absolute enemy HP and relative ally HP', () => {
    const { b, units } = setUp('Mending Pulse');
    const target = name => TargetResolver.resolve(b, units[1], named(name))[0].id;
    units[0].hp = 200; units[2].hp = 160;
    expect(target('Mending Pulse')).toBe(0);
    units[3].hp = 200; units[5].hp = 160;
    expect(target('Mercy Killer')).toBe(5);
    units[4].status.push({ kind:'Speed Up', value:50 });
    expect(target('Neck Snap')).toBe(4);
    expect(target('Flank Piercer')).toBe(4);
    units[4].hp = 0;
    expect(target('Flank Piercer')).toBe(5);
    units[5].hp = 0;
    expect(target('Mid-Line Barrage')).toBe(3);
    expect(target('Backline Ambush')).toBe(3);
    units[5].hp = 33; units[3].hp = 0;
    expect(target('Radiant Bolt')).toBe(5);
  });
  it('splashes only neighbors of the primary, delays one turn, and bypasses half a shield', () => {
    const barrage = setUp('Mid-Line Barrage', 'arc').play().events.filter(e => e.type === 'hit');
    expect(barrage.map(e => e.targetId)).toEqual([4,3,5]);
    // v7: Marksman into Vanguard is strong (×1.38); Archer into Archer is neutral.
    expect(barrage.map(e => e.damage / (e.isCrit ? 2 : 1))).toEqual([138,55,40]);
    const next = setUp('Chrono Snare', 'mag').play().battle;
    expect(turnOrder(next).at(-1).id).toBe(5);
    expect(turnOrder(resolveRound(next, [[], []]).battle).at(-1).id).not.toBe(5);
    const gaze = setUp("Executioner's Gaze", 'swd');
    gaze.units[5].shield = 100;
    const hit = gaze.play().events.find(e => e.type === 'hit');
    expect(hit.absorbed).toBe(50);
    expect(hit.units[5].shield).toBe(50);
    const neck = setUp('Neck Snap', 'asn').play().battle;
    expect(effectiveSpeed(neck.fighters[5])).toBe(42);
  });
});

describe('Healer', () => {
  it('has eight signatures, Ranged and Arcane access, and the specified recruit cost and attributes', () => {
    expect(HEROES[healer]).toMatchObject({ gold:1500, role:'Arcane', range:'Ranged', hp:360, speed:48, skill:50, morale:38 });
    expect(canEquip(healer, named('Backline Ambush'))).toBe(true);
    expect(canEquip(healer, named('Chrono Snare'))).toBe(true);
    expect(canEquip(healer, named('Mercy Killer'))).toBe(false);
  });
  it.each([['Mending Pulse', 85], ['Radiant Bolt', 30], ['Divine Resurrection', 180]])('%s targets the lowest percentage', (name, heal) => {
    const { units, play } = setUp(name);
    units[0].hp = 220; units[2].hp = 185;
    const out = play();
    expect(out.battle.fighters[0].hp).toBe(220 + heal);
    expect(out.battle.fighters[2].hp).toBe(185);
  });
  it('mist cleans only one stack from each living ally and does not revive', () => {
    const {units, play} = setUp('Soothing Mist');
    units[0].hp=200; units[1].hp=250; units[2].hp=0;
    units[0].status.push({kind:'Poison',value:2,turns:Infinity});
    units[1].status.push({kind:'Bleed',value:25,turns:2});
    const {fighters} = play().battle;
    expect(fighters[0].hp).toBe(235);
    expect(fighters[0].status[0].value).toBe(1);
    expect(fighters[1].hp).toBe(275);
    expect(fighters[1].status).toHaveLength(0);
    expect(fighters[2].hp).toBe(0);
  });
  it('judgement heals the squad only on KO, not Last Stand', () => {
    const {units, play} = setUp('Judgement Beam');
    units[5].hp = 1; units[0].hp = 200;
    expect(play().battle.fighters[0].hp).toBe(260);
    units[5].hp = 250;
    expect(play().battle.fighters[0].hp).toBe(200);
  });
  it('ward grants its shield to the weak ally and heals exactly two cleanups', () => {
    const {units, play} = setUp('Sanctuary Ward');
    units[2].hp = 50;
    const first = play();
    expect(first.events[0]).toMatchObject({type:'shield', targetId:2, amount:88});
    expect(first.battle.fighters[2].hp).toBe(95);
    const second = resolveRound(first.battle,[[],[]]).battle;
    expect(second.fighters[2].hp).toBe(140);
    expect(resolveRound(second,[[],[]]).battle.fighters[2].hp).toBe(140);
  });
  it('blinds the whole enemy team for one attack window', () => {
    const b = setUp('Solar Flare').play().battle;
    for (const f of b.fighters.slice(3)) expect(f.status).toContainEqual(expect.objectContaining({kind:'Blind',value:25,turns:1}));
    expect(resolveRound(b,[[],[]]).battle.fighters.slice(3).every(f=>!f.status.length)).toBe(true);
  });
  it('restores one defeated owner and their deck without duplicating or returning exhausted copies', () => {
    const {b,units,play}=setUp('Divine Resurrection');
    units[0].hp=0;
    const t=b.teams[0];
    t.hand=t.hand.filter(c=>c.owner!==0); t.pile=t.pile.filter(c=>c.owner!==0); t.exhausted=[0];
    const out=play(), side=out.battle.teams[0];
    expect(out.battle.fighters[0].hp).toBe(162);
    expect(out.events.some(e=>e.type==='revive')).toBe(true);
    const keys=[...side.hand,...side.pile,...side.discard].map(c=>c.key);
    expect(keys).toHaveLength(23);expect(new Set(keys).size).toBe(23);expect(keys).not.toContain(0);
  });
  it('Dawn heals each ally from actual damage to both lanes, not overkill', () => {
    const {units,play}=setUp('Wrath of the Dawn');
    units[0].hp=100;units[1].hp=100;units[2].hp=100;units[3].hp=5;
    const {fighters}=play().battle;
    const lost = 5 + 430 - fighters[4].hp;
    expect(fighters.slice(0,3).map(f=>f.hp)).toEqual(Array(3).fill(100+Math.round(lost/2)));
  });
});

describe('Adventure and permanent draft', () => {
  it('fork choices are exclusive after clearing the fork and reset in the next chapter', () => {
    const p=meta.newProfile();p.frontier=4;
    expect(()=>meta.encounter(p,4,1)).toThrow();
    expect(meta.selectRoute(p,'ambush')).toBe(true);
    const a=meta.encounter(p,4,1);
    expect(createBattle(a).fighters[3]).toMatchObject({speed:52, critBonus:10});
    expect(meta.draftOdds(a)[3]).toBeGreaterThan(0);
    claim(p,meta.reward(p,a,true));
    expect(meta.selectRoute(p,'fortified')).toBe(false);
    expect(meta.campaignNodes(p,1).filter(n=>n.path==='fortified').every(n=>n.locked)).toBe(true);
    expect(meta.encounter(p,5,1).path).toBe('ambush');
    expect(()=>meta.encounter(p,6,1)).toThrow();
    for (let n=5;n<=9;n++) claim(p,meta.reward(p,meta.encounter(p,n,1),true));
    expect(claim(p,meta.reward(p,meta.encounter(p,10,1),true))).toBe(11);
    expect(meta.region(2)).toBe('Sunken Ruins');
    expect(meta.routeOf(p,2)).toBeNull();
  });
  it('scales enemy stats, changes AI energy, gold and reward quality', () => {
    for(const [difficulty,hp,energy,gold] of [['Normal',82,3,105],['Hard',110,4,158],['Nightmare',143,3,210]]) {
      const p=meta.newProfile(); p.difficulty=difficulty;
      const m=meta.encounter(p,1,15), b=createBattle(m);
      expect(b.teams.map(t=>t.energy)).toEqual([3,energy]);
      const scale=meta.DifficultyMode[difficulty].scale;
      expect(b.fighters[3]).toMatchObject({maxHp:hp,speed:Math.round(42*scale),mult:scale});
      const reward=meta.reward(p,m,true);
      expect(reward.gold).toBe(gold);
      if(difficulty==='Nightmare') {
        expect(m.hazard).toBeTruthy();
        expect(m.enemies.every(e=>e.cards.some(id=>BY_ID[id].rarity==='Majestic'))).toBe(true);
        expect(reward.offeredCards.every(c=>c.rarity!=='Common')).toBe(true);
      }
    }
  });
  it('saves four choices and grants exactly one permanent card at confirmation', () => {
    const p=meta.newProfile();p.frontier=4;meta.selectRoute(p,'fortified');
    const m=meta.encounter(p,4,1);
    expect(m.enemies[0].hpMult).toBeCloseTo(.82*1.3);
    const o=meta.reward(p,m,true);
    expect(o.gold).toBe(188);
    expect(o.offeredCards.some(c=>c.type==='Defense'||c.pool===healer)).toBe(true);
    const before=p.gold;
    expect(meta.rerollDraft(p,'gold')).toBe(true);
    expect(p.gold).toBe(before-50);
    expect(meta.rerollDraft(p,'ad')).toBe(false);
    const restored=JSON.parse(JSON.stringify(p));
    // v8.2: four slots; the Fortified route keeps slot 1 a card, and cards never repeat.
    const ids=restored.pendingDraft.offeredCards.filter(c=>c.id).map(c=>c.id);
    expect(restored.pendingDraft.offeredCards).toHaveLength(4);
    expect(restored.pendingDraft.offeredCards[0].kind).toBe('card');
    expect(new Set(ids).size).toBe(ids.length);
    expect(meta.proceed(restored)).toBeNull();
    const choice=o.offeredCards[0].id, count=restored.inventoryCards[choice]||0;
    expect(meta.claimDraft(restored,-1)).toBe(false);
    expect(meta.claimDraft(restored,0)).toBe(true);
    expect(meta.claimDraft(restored,1)).toBe(false);
    expect(restored.inventoryCards[choice]||0).toBe(count);
    expect(meta.proceed(restored)).toBe(5);
    expect(restored.inventoryCards[choice]).toBe(count+1);
    expect(meta.proceed(restored)).toBeNull();
  });
  it('migrates v1 saves, swaps without duplicates and refuses illegal equipment', () => {
    const p=meta.newProfile();p.stock=p.inventoryCards;delete p.inventoryCards;delete p.routes;delete p.version;p.frontier=5;
    vi.stubGlobal('localStorage',{getItem:()=>JSON.stringify(p)});
    try {
      const q=meta.load();
      expect(q.inventoryCards).toEqual(p.stock);expect(q.frontier).toBe(10);expect(meta.encounter(q,10,11).boss).toBe(true);
      const [first,second]=q.roster.tnk.cards;
      expect(meta.swapOrEquip(q,'tnk',0,second)).toBe(true);
      expect(q.roster.tnk.cards.slice(0,2)).toEqual([second,first]);
      expect(meta.swapOrEquip(q,'tnk',1,'card_arc_quick_nock')).toBe(false);
      expect(meta.swapOrEquip(q,'tnk',1,'card_mel_mercy_killer')).toBe(false);
    } finally {vi.unstubAllGlobals()}
  });
});
