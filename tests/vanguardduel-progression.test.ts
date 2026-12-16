// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { describe, it, expect, vi } from 'vitest';
import * as meta from '../public/games/vanguardduel/meta.js';
import { createBattle, levelOf, chapterOf } from '../public/games/vanguardduel/engine.js';
import { remainingHpTime } from '../public/games/vanguardduel/roster.js';

const now = Date.UTC(2026,11,15,14,30,10);
function simulatedFinish(won) {
  const p = meta.newProfile(), match = meta.encounter(p,1,99), b = createBattle(match);
  b.fighters[0].hp = 0;
  b.fighters[1].hp = 127;
  b.fighters[2].fell = true; // Revived in battle, but the injury still counts.
  b.fighters[2].hp = 99;
  meta.reward(p,match,won,b,now);
  return p;
}

describe('v3.1 campaign, drafts, hero health and recovery', () => {
  it('links both versions of node 4 to node 5 and opens the next map only upon claiming the summit', () => {
    const p = meta.newProfile();
    for (let chapter=1; chapter<=3; chapter++) {
      const nodes = meta.campaignNodes(p,chapter);
      expect(new Set(nodes.map(n=>n.nodeNumber)).size).toBe(10);
      expect(nodes.find(n=>n.stage===3).nextNodeIds).toEqual([`ch${chapter}_node_4a`,`ch${chapter}_node_4b`]);
      expect(nodes.filter(n=>n.stage===4).every(n=>n.nextNodeIds[0]===`ch${chapter}_node_5`)).toBe(true);
      expect(nodes.find(n=>n.stage===9).nextNodeIds).toEqual([`ch${chapter}_node_10_boss`]);
      expect(nodes.at(-1).nextNodeIds).toEqual([`ch${chapter+1}_node_1`]);
      for (let n=1; n<=10; n++) {
        const active=meta.campaignNodes(p,chapter).filter(node=>node.current);
        expect(active).toHaveLength(n===4 ? 2 : 1);
        const level=levelOf(chapter,n);
        expect(chapterOf(level)).toEqual({chapter,stage:n});
        if(n===4) expect(meta.selectRoute(p,chapter%2?'ambush':'fortified')).toBe(true);
        const m=meta.encounter(p,level,13);
        expect(m.elite).toBe(n===9);
        expect(m.boss).toBe(n===10);
        if(n===10&&chapter<3)expect(m.title).toBe(chapter===1?'Ironclad Warden Kael':'Viper Queen Lyra');
        const o=meta.reward(p,m,true);
        expect(p.frontier).toBe(level);
        expect(o.offeredCards).toHaveLength(4);
        const ids=o.offeredCards.filter(c=>c.id).map(c=>c.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(meta.proceed(p)).toBeNull();
        expect(meta.claimDraft(p,1)).toBe(true);
        expect(meta.proceed(p)).toBe(level+1);
      }
    }
    expect(p.completedNodeIds).toHaveLength(30);
    expect(p.unlockedNodeIds).toHaveLength(31);
  });

  it.each([true,false])('upgrades from 1 to 3 distinct picks before or after a selection (early pick: %s)', early => {
    const p=meta.newProfile(), offer=meta.reward(p,meta.encounter(p,1,52),true);
    const start=structuredClone(p.inventoryCards);
    expect(offer.picksRemaining).toBe(1);
    if(early)expect(meta.claimDraft(p,3)).toBe(true);
    expect(meta.extraPicks(p)).toBe(true);
    expect(offer.picksRemaining).toBe(early?2:3);
    expect(meta.extraPicks(p)).toBe(false);
    expect(meta.rerollDraft(p,'ad')).toBe(false);
    if(!early)meta.claimDraft(p,3);
    meta.claimDraft(p,1);meta.claimDraft(p,2);
    expect(meta.claimDraft(p,0)).toBe(false);
    expect(offer.picksRemaining).toBe(0);
    expect(p.inventoryCards).toEqual(start);
    const gold=p.gold, pouches=meta.pickedGold(offer);
    expect(meta.proceed(p)).toBe(2);
    expect(meta.proceed(p)).toBeNull();
    // Cards go to the collection; gold pouches pay out on the same claim.
    expect(p.gold-gold).toBe(pouches);
    for(const i of [3,1,2]){
      const {id}=offer.offeredCards[i];
      if(id) expect(p.inventoryCards[id]).toBe((start[id]||0)+1);
    }
  });

  it.each([true,false])('locks defeated heroes on both outcomes (%s), heals wounds over time and expires on a real timestamp', won => {
    const p=simulatedFinish(won);
    expect(p.squad).toEqual(['swd']);
    expect(p.roster.swd.currentHp).toBe(127);
    expect(p.roster.tnk).toMatchObject({currentHp:0,status:'DEFEATED_COOLDOWN',cooldownUntilTimestamp:now+1800000});
    expect(p.roster.arc.status).toBe('DEFEATED_COOLDOWN');
    expect(meta.canFight(p)).toBe(false);
    expect(meta.deploy(p,'tnk',1)).toBe(false);
    expect(meta.dispatch(p,'arc',0)).toBe(false);
    expect(remainingHpTime(now+1800000,now+18000)).toBe('29:42');
    // v8.2: the wounded Swordsman regenerates 50 HP a minute meanwhile;
    // the knocked-out heroes come back at 50% when the 30 minutes are up.
    meta.regenerate(p,now+60000);
    expect(p.roster.swd.currentHp).toBe(177);
    expect(meta.recover(p,now+1799999)).toBe(false);
    expect(p.roster.swd.currentHp).toBe(430);
    expect(meta.recover(p,now+1800000)).toBe(true);
    expect(p.roster.tnk).toMatchObject({currentHp:270,status:'READY',cooldownUntilTimestamp:null});
    expect(meta.deploy(p,'tnk',1)).toBe(true);
    expect(meta.deploy(p,'arc',2)).toBe(true);
    expect(meta.canFight(p)).toBe(true);
    if(won){meta.claimDraft(p,0);meta.proceed(p)}
    expect(createBattle(meta.encounter(p,p.frontier,21)).fighters[0].hp).toBe(430);
  });

  it('can rotate reserves or restore for 50 gems or a Med-Bay reward', () => {
    const p=simulatedFinish(false);
    p.gold=1500;p.gems=49;
    expect(meta.unlock(p,'char_healer','gold')).toBe(true);
    expect(meta.deploy(p,'char_healer',1)).toBe(true);
    expect(meta.revive(p,'tnk','gems',now)).toBe(false);
    p.gems++;
    expect(meta.revive(p,'tnk','gems',now)).toBe(true);
    expect(p.gems).toBe(0);
    expect(meta.revive(p,'arc','ad',now)).toBe(true);
    expect(meta.deploy(p,'arc',2)).toBe(true);
    expect(meta.deploy(p,'tnk',0)).toBe(true);
    expect(p.squad).toEqual(['tnk','char_healer','arc']);
  });

  it('round-trips the v3.1 keys, a depleted squad, mix preferences and a partially selected draft', () => {
    const memory=new Map();
    vi.stubGlobal('localStorage',{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)});
    vi.spyOn(Date,'now').mockReturnValue(now+50);
    try {
      const p=simulatedFinish(true);p.audioSettings.sfxVolume=.23;
      meta.claimDraft(p,2);meta.extraPicks(p);meta.save(p);
      const saved=JSON.parse(memory.get('vanguardduel.v1'));
      expect(saved.activeSquadHeroIds).toEqual(['swd']);
      expect(saved.heroes.swd.equippedCardIds).toHaveLength(4);
      expect(saved.ownedCards).toEqual(p.inventoryCards);
      expect(saved.selectedDifficulty).toBe('NORMAL');
      const loaded=meta.load();
      expect(loaded.roster.arc.status).toBe('DEFEATED_COOLDOWN');
      expect(loaded.pendingDraft.selectedIndices).toEqual([2]);
      expect(loaded.pendingDraft.picksRemaining).toBe(2);
      expect(loaded.audioSettings.sfxVolume).toBe(.23);
    } finally { vi.restoreAllMocks(); vi.unstubAllGlobals(); }
  });
});
