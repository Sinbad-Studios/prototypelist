// Fixed-seed wave builder. The same map + difficulty always produces the same waves.
import { PESTS, BOSSES, DIFFS, ELITES } from './data.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROLE = {
  rush: ['mouse', 'runner', 'gecko', 'moth', 'roach', 'packrat'],
  swarm: ['ant', 'mouse', 'ant', 'wasp'],
  tank: ['beetle', 'armadillo', 'skink', 'sewerrat', 'termite', 'chameleon', 'frilled', 'mole'],
};
const BASIC = Object.keys(PESTS).filter((k) => !PESTS[k].mini);

export const hpScale = (w, diff) => (1 + 0.07 * (w - 1) + 0.0018 * (w - 1) ** 2) * DIFFS[diff].hp;
export const speedScale = (w) => 1 + Math.min(0.25, w * 0.004);

/** A wave is a list of groups: { id, count, gap, delay, elite? }. */
export function buildWaves(diff, mapId = 'backyard') {
  const d = DIFFS[diff];
  const seedBase = [...(mapId + diff)].reduce((s, c) => s * 31 + c.charCodeAt(0), 7);
  const waves = [];
  for (let w = 1; w <= d.waves; w++) {
    const r = rng(seedBase + w * 977);
    const pick = (arr) => arr[Math.floor(r() * arr.length)];
    const unlocked = BASIC.filter((k) => PESTS[k].intro <= w);
    const newcomer = Object.keys(PESTS).find((k) => PESTS[k].intro === w);
    let budget = (10 + w * 3.4) * (1 + w * 0.014);
    const breather = w % 5 === 4;
    if (breather) budget *= 0.65;
    const eliteChance = diff === 'easy' ? (w >= 28 ? 0.06 + (w - 28) * 0.01 : 0) : Math.max(0, (w - (diff === 'hard' ? 14 : 22)) * 0.012);
    const groups = [];
    const add = (id, pts, gap, delay = 1.2) => {
      const n = Math.max(1, Math.round(pts / PESTS[id].pts));
      let elite = null;
      if (!PESTS[id].mini && r() < eliteChance) elite = pick(Object.keys(ELITES));
      groups.push({ id, count: n, gap, delay, elite });
    };
    let kind;
    if (d.bosses[w]) {
      kind = 'boss';
      add(pick(unlocked), budget * 0.4, 0.5);
      d.bosses[w].forEach((b, i) => groups.push({ id: b, count: 1, gap: 1, delay: i ? 8 : 2, boss: true }));
    } else if (newcomer) {
      kind = 'teach';
      const p = PESTS[newcomer];
      if (p.mini) {
        add(newcomer === 'ratking' ? 'mouse' : 'armadillo', budget * 0.45, 0.6);
        groups.push({ id: newcomer, count: 1, gap: 1, delay: 2 });
      } else {
        const plain = ['mouse', 'ant', 'runner', 'packrat', 'gecko', 'roach'].includes(newcomer);
        add(newcomer, budget * (plain ? 0.85 : 0.6), newcomer === 'ant' ? 0.22 : 0.75);
      }
    } else if (w % 10 === 0) {
      kind = 'check';
      const traitPests = unlocked.filter((k) => PESTS[k].traits.length);
      const mix = [...new Set([...traitPests, pick(unlocked), pick(unlocked)])];
      mix.forEach((id) => add(id, budget / mix.length, id === 'ant' ? 0.22 : 0.6, 1.5));
      if (w >= 20) groups.push({ id: w >= 34 ? 'iguana' : 'ratking', count: 1, gap: 1, delay: 3 });
    } else {
      kind = ['rush', 'swarm', 'tank'][w % 3];
      const pool = ROLE[kind].filter((k) => unlocked.includes(k));
      const usable = pool.length ? pool : ['mouse'];
      const nGroups = Math.min(usable.length, 1 + Math.floor(w / 9));
      const chosen = [];
      for (let i = 0; i < nGroups; i++) chosen.push(pick(usable));
      chosen.forEach((id) => {
        const gap = kind === 'swarm' ? (id === 'ant' ? 0.16 : 0.35) : kind === 'rush' ? 0.45 : 0.9;
        add(id, (budget / chosen.length) * (id === 'wasp' ? 0.25 : 1), gap, kind === 'rush' ? 0.6 : 1.4);
      });
      if (kind === 'tank' && w > 35 && r() < 0.5) groups.push({ id: 'iguana', count: 1, gap: 1, delay: 2 });
      if (w > 22 && r() < 0.25) groups.push({ id: 'ratking', count: 1, gap: 1, delay: 2 });
    }
    waves.push({ n: w, kind, breather, groups, traits: waveTraits(groups) });
  }
  return waves;
}

function waveTraits(groups) {
  const t = new Set();
  for (const g of groups) {
    const def = PESTS[g.id] || BOSSES[g.id];
    def.traits.forEach((x) => t.add(x));
    if (g.elite) t.add('elite');
  }
  return [...t];
}

export const pestDef = (id) => PESTS[id] || BOSSES[id];
