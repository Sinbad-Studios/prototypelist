// @vitest-environment node
// @ts-nocheck Ported from the standalone review suite, which is JavaScript. The game
// modules are untyped static ES modules (allowJs is off), so type checks add nothing here;
// Vitest still runs every case. tests/vanguardduel.test.ts keeps its types.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { starterDeck } from '../public/games/vanguardduel/cards.js';
import { createBattle, resolveRound } from '../public/games/vanguardduel/engine.js';
import { MELEE_LEAD, PACE, RANGED_LEAD, flightOf, meleeMotion, rangedMotion, recoilCurve, timeline } from '../public/games/vanguardduel/animator.js';
import { RECIPES, makeHero } from '../public/games/vanguardduel/heroes3d.js';
import { pose } from '../public/games/vanguardduel/pose.js';

const deck = (hero, ids = []) => ({ hero, cards: [...new Set([...ids, ...starterDeck(hero)])].slice(0, 4) });
function clips(hero, ids) {
  const b = createBattle({ seed: 115, squads: [['tnk', deck(hero, ids), 'arc'].map(s => typeof s === 'string' ? { hero: s } : s), [{ hero: 'tnk' }, { hero: 'swd' }, { hero: 'arc' }]],
    opening: [ids.map(id => ({ id, hero }))] });
  b.teams[0].energy = 10;
  return timeline(resolveRound(b, [ids.map(id => b.teams[0].hand.find(c => c.id === id).key), []]).events);
}
const close = (a, b, d = 6) => expect(a).toBeCloseTo(b, d);

describe('v5 combat kinematics', () => {
  it('crouches 120 ms, dashes 320 ms on the ease-out, connects 45% into a 240 ms swing, then flips home in 300 ms', () => {
    const hit = clips('swd', ['card_swd_pommel_bash']).find(c => c.type === 'hit'), R = hit.reveal;
    close(MELEE_LEAD, .548);
    expect(meleeMotion(hit, R - .01)).toEqual({ crouch: 0, travel: 0, swing: -1, flip: -1 });
    close(meleeMotion(hit, R + .06).crouch, .5);
    expect(meleeMotion(hit, R + .12)).toMatchObject({ crouch: 1, travel: 0 });
    const dash = [.16, .2, .3, .4].map(t => meleeMotion(hit, R + t).travel);
    expect(dash.every((v, i) => !i || v > dash[i - 1])).toBe(true);
    expect(dash[1]).toBeGreaterThan(.45);
    const swingStart = meleeMotion(hit, R + .441);
    expect(swingStart.travel).toBe(1);
    expect(swingStart.swing).toBeCloseTo(.001 / .24, 3);
    close(meleeMotion(hit, hit.impact).swing, .45);
    const s1 = hit.impact + .24 * .55;
    const mid = meleeMotion(hit, s1 + .15), home = meleeMotion(hit, s1 + .3);
    close(mid.flip, .5); close(mid.travel, .5); close(home.flip, 1); close(home.travel, 0);
  });
  it('draws for 280 ms, releases exactly one flight before impact and lowers the weapon after the recoil', () => {
    const hit = clips('arc', ['card_arc_quick_nock']).find(c => c.type === 'hit');
    close(RANGED_LEAD, .54);
    expect(rangedMotion(hit, hit.reveal).draw).toBe(0);
    const drawn = rangedMotion(hit, hit.reveal + .279);
    expect(drawn.fire).toBe(-1);
    expect(drawn.draw).toBeCloseTo(1, 3);
    close(rangedMotion(hit, hit.impact - .26).fire, 0);
    close(rangedMotion(hit, hit.impact).fire, .26);
    close(flightOf(hit), PACE.flight);
    expect(rangedMotion(hit, hit.impact + PACE.recoil + PACE.breathe).draw).toBe(0);
  });
  it('snaps the struck fighter back within 54 ms and recovers by 180 ms', () => {
    expect([0, .054, .18, .2, -1].map(recoilCurve)).toEqual([0, 1, 0, 0, 0]);
    expect(recoilCurve(.12)).toBeGreaterThan(0);
  });
  it('numbers each shot of a burst so the Duelist alternates pistols, and swings again on follow-up hits', () => {
    const shots = clips('due', ['card_due_twin_tap']).filter(c => c.type === 'hit');
    expect(shots.map(c => [c.stage, c.shot])).toEqual([['lead', 0], ['follow', 1]]);
    const flurry = clips('swd', ['card_swd_blade_flurry']).filter(c => c.type === 'hit');
    const follow = flurry.find(c => c.stage === 'follow');
    if (follow) close(meleeMotion(follow, follow.impact).swing, .45);
    expect(flurry.at(-1).last).toBe(true);
  });
});

const heroIds = Object.keys(RECIPES);
const build = (hero, side = 0, part) => makeHero(new T.Scene(), { hero, side, id: 0, part }, null);
const still = { t: 0, seed: 0, swing: -1, flip: -1, fire: -1 };

describe('v5 smooth anime heroes', () => {
  it('builds all ten heroes and both raid halves as one skinned mesh with an outline hull and afterimages', () => {
    for (const [hero, part] of [...heroIds.map(h => [h]), ['tnk', 'core'], ['tnk', 'turret']]) {
      const rig = build(hero, 0, part), g = rig.mesh.geometry, n = g.attributes.position.count, bones = rig.skeleton.bones.length;
      expect(rig.mesh.isSkinnedMesh && rig.outline.isSkinnedMesh, hero).toBe(true);
      expect(rig.outline.geometry).toBe(g);
      expect(rig.ghosts.map(m => m.geometry)).toEqual([g, g, g]);
      expect(rig.material.isMeshToonMaterial).toBe(true);
      expect(n, hero).toBeGreaterThan(2500);
      expect(n, hero).toBeLessThan(26000);
      const si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
      for (let i = 0; i < n; i += 5) {
        let sum = 0;
        for (let j = 0; j < 4; j++) { sum += sw.getComponent(i, j); expect(si.getComponent(i, j)).toBeLessThan(bones); }
        expect(sum).toBeCloseTo(1, 4);
      }
      g.computeBoundingBox();
      expect(g.boundingBox.min.y, hero).toBeGreaterThan(-.02);
      expect(g.boundingBox.max.y, hero).toBeGreaterThan(2.1);
      expect(g.boundingBox.max.y, hero).toBeLessThan(2.7);
    }
  });
  it('rigs each class with its weapon anchors, cloth and hair chains and props', () => {
    const r = Object.fromEntries(heroIds.map(h => [h, build(h)]));
    expect(['swd', 'tnk', 'spr', 'asn'].map(h => r[h].trails.length)).toEqual([1, 1, 1, 2]);
    expect(r.arc.string.isLine && Boolean(r.arc.bow.top && r.arc.bow.bottom)).toBe(true);
    expect(['due', 'snp', 'xbow', 'mag', 'char_healer', 'arc'].map(h => r[h].muzzles.length)).toEqual([2, 1, 1, 1, 1, 1]);
    expect(Boolean(r.snp.laser && r.char_healer.bones.halo && r.mag.bones.rune0 && r.mag.bones.rune1)).toBe(true);
    for (const h of ['swd', 'arc', 'snp', 'spr', 'char_healer']) expect(r[h].bones.cape2, h).toBeTruthy();
    for (const h of ['swd', 'asn']) expect(r[h].bones.scarf2, h).toBeTruthy();
    for (const h of ['char_healer', 'mag', 'due', 'tnk']) expect(r[h].bones.hair2, h).toBeTruthy();
    expect(build('swd', 1).team.ring).not.toBe(r.swd.team.ring);
  });
  it('uses smooth surfaces only: no boxes, low-poly solids or flat shading', () => {
    const src = ['heroes3d.js', 'rig.js'].map(f => readFileSync(new URL('../public/games/vanguardduel/' + f, import.meta.url), 'utf8')).join('\n');
    expect(src).not.toMatch(/BoxGeometry|OctahedronGeometry|IcosahedronGeometry|flatShading/);
    for (const used of ['LatheGeometry', 'CatmullRomCurve3', 'ExtrudeGeometry', 'SkinnedMesh', 'MeshToonMaterial']) expect(src).toContain(used);
  });
  it('keeps both feet planted through the idle bounce and the anticipation crouch', () => {
    const rig = build('swd'), foot = s => rig.bones['foot' + s].getWorldPosition(new T.Vector3());
    for (const m of [{}, { crouch: 1 }, { crouch: .5, recoil: 1 }]) for (const t of [0, .3, .71]) {
      pose(rig, { ...still, t, ...m }, 1 / 60);
      rig.root.updateMatrixWorld(true);
      expect(foot('L').y).toBeCloseTo(.1, 2);
      expect(foot('R').y).toBeCloseTo(.1, 2);
      expect(foot('L').x).toBeGreaterThan(foot('R').x);
    }
    pose(rig, { ...still, crouch: 1 }, 1 / 60);
    expect(rig.bones.hips.position.y).toBeLessThan(.9);
  });
  it('spins acrobats through a full backflip, backsteps heavies and leans a struck torso back', () => {
    const rig = build('swd'), tank = build('tnk');
    pose(rig, { ...still, flip: .5, hop: .85 }, 1 / 60);
    expect(rig.bones.hips.rotation.z).toBeCloseTo(Math.PI, 3);
    pose(tank, { ...still, flip: .5 }, 1 / 60);
    expect(Math.abs(tank.bones.hips.rotation.z)).toBeLessThan(.3);
    pose(rig, still, 1 / 60);
    const calm = rig.bones.spine.rotation.z;
    pose(rig, { ...still, recoil: 1 }, 1 / 60);
    expect(rig.bones.spine.rotation.z - calm).toBeCloseTo(.32, 3);
  });
  it('trails the cape behind a dash on its spring chain and lets it settle', () => {
    const rig = build('swd'), b = rig.bones, angle = () => b.hips.rotation.z + b.spine.rotation.z + b.chest.rotation.z + b.cape0.rotation.z;
    for (let i = 0; i < 40; i++) pose(rig, { ...still, t: i / 60, speed: 8, run: 1, stride: i * .2 }, 1 / 60);
    expect(angle()).toBeLessThan(-.3);
    for (let i = 0; i < 240; i++) pose(rig, { ...still, t: 1 + i / 60 }, 1 / 60);
    expect(Math.abs(angle())).toBeLessThan(.25);
  });
});
