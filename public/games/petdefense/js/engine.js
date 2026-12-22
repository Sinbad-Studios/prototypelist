// Pet Defense — simulation. No rendering or DOM here.
import { TILE, COLS, ROWS, FIELD_W, FIELD_H, MAP, DIFFS, PET, PETS, COMBOS, PESTS, BOSSES, ELITES, upgradeCost } from './data.js';
import { buildWaves, hpScale, speedScale, pestDef } from './waves.js';
import { sfx } from './audio.js';

// ---------- path geometry ----------
function makePath(tilePts) {
  const pts = tilePts.map(([c, r]) => ({ x: (c + 0.5) * TILE, y: (r + 0.5) * TILE }));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum, len: cum[cum.length - 1] };
}
export function pathAt(path, d) {
  const { pts, cum } = path;
  d = Math.max(0, Math.min(d, path.len));
  let i = 1;
  while (i < pts.length - 1 && cum[i] < d) i++;
  const a = pts[i - 1], b = pts[i];
  const seg = cum[i] - cum[i - 1] || 1;
  const t = (d - cum[i - 1]) / seg;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: b.x - a.x, dy: b.y - a.y };
}
export const MAIN = makePath(MAP.path);
const GECKO = makePath([...MAP.path.filter((_, i) => i % 2 === 0), MAP.path[MAP.path.length - 1]]);
const TERMITE = makePath([MAP.path[0], MAP.path[2], ...MAP.path.slice(3)]);

// Free placement: each pet has a circular hitbox. Pets can't overlap the path, the bowl or each other.
export const PET_R = 24; // hitbox radius (px)
export const ADJ = TILE * 1.5; // centres within this distance count as adjacent for synergy
const PATH_HALF = TILE * 0.45;
const BOWL = { x: (MAP.bowl[0] + 0.5) * TILE, y: (MAP.bowl[1] + 0.5) * TILE - 8 };
function distToPath(x, y) {
  let best = Infinity;
  const pts = MAIN.pts;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t)));
  }
  return best;
}

export const S = { phase: 'menu' };
let uid = 1;

export function newGame(diff) {
  const d = DIFFS[diff];
  Object.assign(S, {
    diff, waves: buildWaves(diff), wave: 0, lives: d.lives, maxLives: d.lives, treats: d.treats,
    pets: [], pests: [], projs: [], fx: [], zones: [], corpses: [], familiars: [], barriers: [],
    queue: [], waveT: 0, phase: 'build', time: 0, revealAll: 0, stopAll: 0,
    kills: 0, livesLost: 0, syn: emptyLinks(), sellRate: 0.7, events: [],
  });
  recompute();
}

// ---------- placement ----------
// Tap target covers the pet's body, which is drawn above its pad.
export const petAt = (x, y) => S.pets.filter((p) => Math.abs(p.x - x) <= 30 && y >= p.y - 72 && y <= p.y + 14).sort((a, b) => Math.hypot(a.x - x, a.y - 30 - y) - Math.hypot(b.x - x, b.y - 30 - y))[0];
/** Returns '' if a pet can stand at (x, y), otherwise the reason. */
export function placeBlock(x, y) {
  if (x < PET_R || x > FIELD_W - PET_R || y < PET_R + 30 || y > FIELD_H - PET_R) return 'Off the lawn';
  if (distToPath(x, y) < PATH_HALF + PET_R * 0.8) return 'On the path';
  if (Math.hypot(x - BOWL.x, y - BOWL.y) < 50 + PET_R) return 'Too close to the bowl';
  if (S.pets.some((p) => Math.hypot(p.x - x, p.y - y) < PET_R * 2)) return 'Overlaps another pet';
  return '';
}
export const canPlace = (x, y) => !placeBlock(x, y);
const adjacent = (a, b) => a !== b && Math.hypot(a.x - b.x, a.y - b.y) <= ADJ;

// ---------- synergy ----------
function emptyLinks() { return { pack: [], couple: [], hiss: [], lone: [], alpha: [] }; }

/** Computes synergy for a list of {id,c,r,tiers,caps}. Writes .syn on each, returns link lists for drawing. */
export function synergy(list) {
  const L = emptyLinks();
  for (const p of list) p.syn = { rate: 0, range: 0, terr: 0, lone: false, alpha: false, combos: [], partners: [], pack: 0, packMul: 1, discount: 0, auraImmune: false };
  for (const p of list) {
    const nb = list.filter((q) => adjacent(p, q));
    const kind = PET[p.id].kind;
    if (kind === 'dog') {
      const dogs = nb.filter((q) => PET[q.id].kind === 'dog');
      const n = Math.min(4, dogs.length);
      const leader = dogs.some((q) => q.caps?.has('packleader'));
      const mul = leader ? 2 : 1;
      p.syn.pack = n; p.syn.packMul = mul;
      p.syn.rate += 0.08 * n * mul;
      p.syn.range += 0.05 * n * mul;
      for (const q of dogs) if (p.uid < q.uid || p.uid == null) L.pack.push([p, q]);
      if (dogs.some((q) => q.caps?.has('stubborn'))) p.syn.auraImmune = true;
    } else {
      const cats = nb.filter((q) => PET[q.id].kind === 'cat');
      p.syn.terr = Math.min(0.3, 0.1 * cats.length);
      if (cats.length) L.hiss.push(p);
      const partners = nb.filter((q) => COMBOS.some((k) => k.cat === p.id && k.dog === q.id));
      p.syn.partners = partners;
      const others = nb.filter((q) => !partners.includes(q));
      if (others.length === 0) { p.syn.lone = true; L.lone.push(p); }
      for (const q of partners) {
        const combo = COMBOS.find((k) => k.cat === p.id && k.dog === q.id);
        p.syn.combos.push(combo); q.syn.combos.push(combo);
        q.syn.partners.push(p);
        L.couple.push([p, q, combo]);
      }
    }
    if (nb.some((q) => q.caps?.has('goodboy'))) p.syn.discount = 0.1;
  }
  // Alpha: packs (connected dogs) of 4+.
  const seen = new Set();
  for (const p of list) {
    if (PET[p.id].kind !== 'dog' || seen.has(p)) continue;
    const comp = [], stack = [p];
    seen.add(p);
    while (stack.length) {
      const x = stack.pop();
      comp.push(x);
      for (const q of list) if (!seen.has(q) && PET[q.id].kind === 'dog' && adjacent(x, q)) { seen.add(q); stack.push(q); }
    }
    if (comp.length >= 4) {
      const tierSum = (x) => (x.tiers ? x.tiers.reduce((a, b) => a + b, 0) : 0);
      const alpha = comp.reduce((a, b) => (tierSum(b) > tierSum(a) || (tierSum(b) === tierSum(a) && PET[b.id].cost > PET[a.id].cost) ? b : a));
      alpha.syn.alpha = true;
      L.alpha.push(alpha);
    }
  }
  return L;
}

// ---------- pets ----------
export function capsOf(id, tiers) {
  const caps = new Set();
  PET[id].paths.forEach((path, i) => { if (tiers[i] >= 5) caps.add(path.cap); });
  return caps;
}

function computeStats(p) {
  const d = PET[p.id];
  const s = { range: d.range, dmg: d.dmg, dmgPct: 0, rate: 0, crit: d.crit || 0, critMul: 1, splash: d.splash || 0, pierce: 1, slow: d.slow || 0,
    slowDur: d.slowDur || 0, shred: d.shred || 0, push: d.push || 0, bonus: d.bonus || 0, burrow: false, revealBurrow: false };
  d.paths.forEach((path, i) => {
    for (let t = 1; t <= Math.min(4, p.tiers[i]); t++) {
      for (const [k, v] of Object.entries(path.steps[t - 1])) {
        if (typeof v === 'boolean') s[k] = v; else s[k] += v;
      }
    }
  });
  const caps = p.caps;
  const syn = p.syn;
  s.critMul += 1;
  if (caps.has('nighteyes')) s.range = 99;
  if (caps.has('digdown')) s.splash += 0.6;
  s.rangePx = s.range * (1 + syn.range) * TILE;
  s.revealPx = caps.has('spotlight') ? s.rangePx * 1.5 : s.rangePx;
  if (caps.has('spotlight')) s.revealBurrow = true;
  s.dmg = s.dmg * (1 + s.dmgPct) * (1 - syn.terr);
  s.rate = d.rate * (1 + s.rate) * (1 + syn.rate);
  if (syn.lone) s.crit += 0.15;
  s.seeCamo = d.kind === 'cat' || caps.has('nighteyes');
  s.hitsFlying = !d.melee && d.attack !== 'bark';
  if (caps.has('fetch')) s.bonus += 150;
  p.stat = s;
}

export function recompute() {
  for (const p of S.pets) p.caps = capsOf(p.id, p.tiers);
  S.syn = synergy(S.pets);
  for (const p of S.pets) computeStats(p);
}

export function placePet(id, x, y) {
  const def = PET[id];
  if (!canPlace(x, y) || S.treats < def.cost) return null;
  S.treats -= def.cost;
  const p = { uid: uid++, id, def, x, y, tiers: [0, 0, 0], spent: def.cost,
    cd: 0, mode: def.noTarget ? 'first' : 'first', trait: 'armored', capT: 0, charge: 0, frightT: 0, stunT: 0, sewerT: 0, toxicT: 0,
    rageT: 0, rageUsed: false, frenzy: 0, critAcc: 0, anim: 0, face: 1, aim: 0, fam: null };
  S.pets.push(p);
  recompute();
  sfx(def.kind === 'cat' ? 'meow' : 'bark');
  fx('ring', p.x, p.y, { color: '#fff3b0', r: 40, t: 0.4 });
  return p;
}

export function upgradeState(p, i) {
  const t = p.tiers[i] + 1;
  if (t > 5) return { ok: false, why: 'Maxed' };
  const used = p.tiers.filter((x) => x > 0).length;
  if (p.tiers[i] === 0 && used >= 2) return { ok: false, why: 'Only 2 paths per pet' };
  if (t > 2 && p.tiers.some((x, j) => j !== i && x > 2)) return { ok: false, why: 'Another path is past tier 2' };
  const cost = Math.round(upgradeCost(p.id, t) * (1 - p.syn.discount));
  return { ok: S.treats >= cost, afford: S.treats >= cost, cost, tier: t, why: S.treats >= cost ? '' : 'Need more Treats' };
}

export function upgrade(p, i) {
  const u = upgradeState(p, i);
  if (!u.ok) return false;
  S.treats -= u.cost;
  p.spent += u.cost;
  p.tiers[i]++;
  recompute();
  sfx('upgrade');
  fx('ring', p.x, p.y, { color: '#ffd23f', r: 50, t: 0.5 });
  return true;
}

export function sell(p) {
  S.treats += Math.floor(p.spent * S.sellRate);
  S.pets = S.pets.filter((q) => q !== p);
  S.familiars = S.familiars.filter((f) => f.pet !== p);
  recompute();
  sfx('sell');
}

export const ACTIVE_CD = { blackmoon: 50, nose: 45 };
export function activeCap(p) { return p.caps.has('blackmoon') ? 'blackmoon' : p.caps.has('nose') ? 'nose' : null; }
export function useAbility(p) {
  const a = activeCap(p);
  if (!a || p.charge < 1) return;
  p.charge = 0;
  if (a === 'blackmoon') {
    S.stopAll = 3;
    for (const e of S.pests) if (e.def.boss) e.bossStop = 1.5;
    fx('flash', 0, 0, { color: 'rgba(40,10,70,0.45)', t: 0.8 });
    sfx('magic');
  } else {
    S.revealAll = 10;
    fx('flash', 0, 0, { color: 'rgba(255,240,180,0.35)', t: 0.6 });
    sfx('howl');
  }
}

// ---------- waves ----------
export function startWave() {
  if (S.phase !== 'build' || S.wave >= S.waves.length) return;
  const w = S.waves[S.wave];
  S.wave++;
  S.phase = 'wave';
  S.waveT = 0;
  let t = 0;
  S.queue = [];
  for (const g of w.groups) {
    t += g.delay;
    for (let i = 0; i < g.count; i++) { S.queue.push({ id: g.id, t, elite: g.elite }); t += g.gap; }
  }
  S.queue.sort((a, b) => a.t - b.t);
  sfx(w.groups.some((g) => BOSSES[g.id]) ? 'boss' : 'wave');
  S.events.push({ type: 'waveStart', n: S.wave });
}

function endWave() {
  const n = S.wave;
  let bonus = 50 + n * 6;
  for (const p of S.pets) {
    bonus += p.stat.bonus;
    if (p.caps.has('golden')) bonus += Math.min(250, Math.floor(S.treats * 0.05));
    p.rageUsed = false;
    p.frenzy = 0;
    if (p.id === 'witch' && p.syn.combos.some((c) => c.dog === 'retriever') && activeCap(p)) p.charge = Math.min(1, p.charge + 0.5);
  }
  S.treats += bonus;
  S.events.push({ type: 'waveEnd', n, bonus });
  if (n >= S.waves.length) { S.phase = 'won'; sfx('win'); S.events.push({ type: 'won' }); }
  else S.phase = 'build';
  S.zones = []; S.barriers = []; S.projs = [];
}

// ---------- pests ----------
function spawnPest(id, opts = {}) {
  const def = pestDef(id);
  const w = S.wave;
  const el = opts.elite ? ELITES[opts.elite] : null;
  let hp;
  if (def.boss) hp = def.hp * DIFFS[S.diff].hp * Math.pow(Math.max(1, w / 20), 0.6);
  else hp = def.hp * hpScale(w, S.diff) * (el ? el.hp : 1);
  if (opts.hp) hp = opts.hp;
  const path = opts.path || (def.shortcut ? GECKO : def.chew ? TERMITE : MAIN);
  const e = {
    uid: uid++, id, def, hp, max: hp, armor: def.armor || 0, shred: 0, path, d: opts.d ?? 0, x: 0, y: 0, face: 1,
    baseSpeed: def.speed * TILE * speedScale(w) * (el ? el.speed : 1), traits: new Set(def.traits), flying: def.traits.includes('flying'),
    camo: def.traits.includes('camo'), regen: def.regen || 0, elite: opts.elite || null, scale: el?.scale || 1,
    shield: el?.shield ? hp * el.shield : 0, bounty: def.bounty, lives: def.lives, slow: 0, slowT: 0, rootT: 0, markT: 0, hexT: 0,
    slobT: 0, tracked: false, link: null, linkT: 0, rallyT: 0, rallyCd: 0, howlT: 0, revealT: 0, lit: 0, groundT: 0, herdCd: 0,
    unraveled: false, revived: false, tailDropped: false, resist: null, shiftT: 0, rollT: 0, rollCd: 2 + Math.random() * 3,
    frightCd: 2, dashT: 0, flash: 0, wob: Math.random() * 6, forcedUp: false, eaten: new Set(), decoy: !!opts.decoy, life: opts.life || 0,
    phase: 1, phaseT: 0, venomT: 4, spawnT: 4, airT: 0, airCd: 10, drones: [], orbit: opts.orbit || null, bossStop: 0,
  };
  if (e.decoy) { e.bounty = 0; e.lives = 0; e.scale = 0.55; }
  if (opts.x != null) { e.x = opts.x; e.y = opts.y; } else { const pt = pathAt(path, e.d); e.x = pt.x; e.y = pt.y; }
  S.pests.push(e);
  if (id === 'hivequeen') {
    for (let i = 0; i < 4; i++) {
      const dr = spawnPest('wasp', { hp: hp * 0.08, orbit: { host: e, a: (i * Math.PI) / 2 }, d: e.d });
      dr.bounty = 20; dr.lives = 0;
      e.drones.push(dr);
    }
  }
  return e;
}

const isFlying = (e) => (e.flying && e.groundT <= 0) || e.airT > 0;
const burrowed = (e) => e.id === 'mole' && !e.forcedUp && e.d / e.path.len > 0.06 && e.d / e.path.len < 0.65;

export function targetable(p, e) {
  if (e.hp <= 0) return false;
  if (e.airT > 0) return false;
  if (isFlying(e) && !p.stat.hitsFlying) return false;
  if (e.camo && e.revealT <= 0 && S.revealAll <= 0 && !p.stat.seeCamo) return false;
  if (burrowed(e) && !p.stat.burrow && e.lit <= 0) return false;
  return true;
}

function damage(e, amt, p, type, fromLink) {
  if (e.hp <= 0 || amt <= 0) return 0;
  if (e.rollT > 0) { if (Math.random() < 0.1) fx('text', e.x, e.y - 20, { text: 'block', color: '#ccc', t: 0.5 }); return 0; }
  let m = 1;
  if (e.markT > 0) m *= 1.3;
  if (e.hexT > 0) m *= 1.15;
  if (e.slobT > 0) m *= 1.15;
  if (e.resist && e.resist === type) m *= 0.5;
  if (e.id === 'ratkingprime' && e.phase === 1) m *= 0.6;
  if (e.id === 'komodo') m *= e.phase === 2 ? 1.5 : 0.3;
  if (e.id === 'hivequeen' && e.drones.some((d) => d.hp > 0)) m *= 0.15;
  let armor = Math.max(0, e.armor - e.shred);
  if (e.id === 'komodo' && e.phase === 2) armor = 0;
  if (type === 'magic') armor /= 2;
  let dmg = Math.max(0, amt * m - armor);
  if (e.def.shell && e.armor - e.shred <= 0) dmg *= 2;
  if (e.shield > 0) {
    const a = Math.min(e.shield, dmg);
    e.shield -= a; dmg -= a;
  }
  e.hp -= dmg;
  e.flash = 0.08;
  if (e.link && !fromLink && dmg > 0) {
    for (const o of S.pests) if (o !== e && o.link === e.link && o.linkT > 0) damage(o, dmg * 0.4, p, 'link', true);
  }
  if (e.def.tail && !e.tailDropped && e.hp < e.max * 0.5 && e.hp > 0) {
    e.tailDropped = true;
    spawnPest('skink', { decoy: true, hp: e.max * 0.3, d: e.d, path: e.path, life: 3 });
    e.dashT = -2;
  }
  if (e.id === 'ratkingprime' && e.phase === 1 && e.hp <= e.max * 0.5) {
    e.phase = 2;
    for (let i = 0; i < 4; i++) spawnPest('ratking', { hp: e.max * 0.1, d: Math.max(0, e.d - i * 18), path: e.path }).lives = 5;
    e.hp = 0; e.bounty = 150;
    fx('ring', e.x, e.y, { color: '#c07ad8', r: 120, t: 0.7 });
    sfx('split');
  }
  if (e.hp <= 0) kill(e, p);
  return dmg;
}

function kill(e, p) {
  if (e.def.revive && !e.revived) {
    e.revived = true; e.hp = e.max * 0.25;
    fx('text', e.x, e.y - 24, { text: 'revive!', color: '#e8c070', t: 0.8 });
    return;
  }
  e.hp = 0;
  e.dead = true;
  if (!e.decoy) {
    const b = Math.round(e.bounty * (1 + 0.025 * S.wave) * (e.tracked ? 2 : 1));
    S.treats += b;
    S.kills++;
    if (b >= 5) fx('text', e.x, e.y - 20, { text: '+' + b, color: '#ffd23f', t: 0.8 });
  }
  if (p) { p.kills = (p.kills || 0) + 1; if (p.caps.has('frenzy')) p.frenzy = Math.min(2, p.frenzy + 0.04); }
  if (e.def.split && e.phase !== 2) {
    const [cid, n] = e.def.split;
    for (let i = 0; i < n; i++) spawnPest(cid, { d: Math.max(0, e.d - i * 9), path: e.path });
    sfx('split');
  }
  if (e.def.family === 'insect' && !e.decoy) S.corpses.push({ x: e.x, y: e.y, t: 6, uid: e.uid });
  fx('poof', e.x, e.y, { r: e.def.size * e.scale * 0.6, t: 0.35, color: e.def.family === 'insect' ? '#5a4a3a' : '#e8e0d0' });
  if (Math.random() < 0.3) sfx('squeak');
}

// ---------- effects ----------
export function fx(kind, x, y, o = {}) { S.fx.push({ kind, x, y, t: o.t || 0.4, t0: o.t || 0.4, ...o }); }

// ---------- per-frame ----------
function pick(p, list) {
  const cands = list.filter((e) => targetable(p, e) && Math.hypot(e.x - p.x, e.y - p.y) <= p.stat.rangePx);
  if (!cands.length) return [];
  const prog = (e) => e.d / e.path.len;
  const by = {
    first: (a, b) => prog(b) - prog(a), last: (a, b) => prog(a) - prog(b), strong: (a, b) => b.hp - a.hp,
    close: (a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
    trait: (a, b) => (b.traits.has(p.trait) - a.traits.has(p.trait)) || prog(b) - prog(a),
  };
  cands.sort(by[p.mode] || by.first);
  return cands.slice(0, p.stat.pierce);
}

const inRange = (p, e, r = p.stat.rangePx) => Math.hypot(e.x - p.x, e.y - p.y) <= r;

function hit(p, e, primary = true) {
  const s = p.stat;
  let dmg = s.dmg;
  let crit = false;
  if (primary && s.crit > 0) {
    p.critAcc += s.crit;
    if (p.critAcc >= 1) {
      p.critAcc -= 1; crit = true;
      let mul = s.critMul;
      if (p.id === 'tabby' && p.syn.partners.some((b) => b.id === 'beagle' && inRange(b, e))) mul += 0.25;
      dmg *= mul;
    }
  }
  if (p.caps.has('ratter') && e.def.family === 'rodent') dmg *= 2;
  if (p.caps.has('digdown') && burrowed(e)) dmg *= 2;
  if (!primary) dmg *= p.id === 'witch' ? 1 : 0.6;
  damage(e, dmg, p, p.def.type);
  if (crit) fx('text', e.x, e.y - 26, { text: 'crit!', color: '#ff6b9a', t: 0.6 });
  if (e.hp <= 0 && !e.dead) return;
  if (s.slow > 0 && (!isFlying(e))) {
    const sl = e.def.boss ? s.slow * 0.5 : s.slow;
    if (sl >= e.slow || e.slowT <= 0) { e.slow = sl; e.slowT = Math.max(e.slowT, s.slowDur); }
  }
  if (s.shred) {
    let st = s.shred + (p.caps.has('scrapper') ? 2 : 0);
    const partner = p.syn.partners.find((q) => (p.id === 'brawler' && q.id === 'bulldog') || (p.id === 'bulldog' && q.id === 'brawler'));
    if (partner && inRange(partner, e)) st *= 2;
    e.shred += st;
  }
  if (p.caps.has('jaws')) e.shred = 99;
  if (p.caps.has('unravel')) { e.unraveled = true; e.shield = 0; }
  if (p.caps.has('tracker')) e.tracked = true;
  if (p.caps.has('slobber')) { e.slobT = 3; if (!isFlying(e)) { e.slow = Math.max(e.slow, 0.3); e.slowT = Math.max(e.slowT, 1.5); } }
  if (p.id === 'shepherd' && p.syn.partners.some((q) => q.id === 'yarn') && e.herdCd <= 0 && !isFlying(e)) {
    e.rootT = e.def.boss ? 0.4 : 1.5; e.herdCd = 4;
  }
  if (primary && s.splash > 0) {
    for (const o of S.pests) {
      if (o === e || o.hp <= 0 || Math.hypot(o.x - e.x, o.y - e.y) > s.splash * TILE) continue;
      if (!targetable(p, o)) continue;
      hit(p, o, false);
    }
  }
}

function attack(p, targets) {
  const d = p.def;
  p.anim = 1;
  p.atkStart = S.time; // drives rigged attack animations
  const t0 = targets[0];
  if (t0) {
    p.face = t0.x < p.x ? -1 : 1;
    p.aim = Math.atan2(Math.abs(t0.x - p.x), t0.y - p.y); // 0 = target below (face the viewer), PI = above
  }
  if (d.attack === 'proj') {
    for (const e of targets) S.projs.push({ x: p.x, y: p.y - 14, e, tx: e.x, ty: e.y, p, kind: d.proj, speed: d.proj === 'dart' ? 900 : 620 });
    if (Math.random() < 0.15) sfx(d.proj === 'woof' ? 'woof' : 'pew');
  } else if (d.attack === 'beam') {
    for (const e of targets) { hit(p, e); fx('beam', p.x, p.y - 18, { x2: e.x, y2: e.y, t: 0.12, color: '#fff2a8' }); }
  } else if (d.attack === 'melee') {
    for (const e of targets) { hit(p, e); fx('slash', e.x, e.y, { t: 0.2, face: p.face, color: d.kind === 'cat' ? '#ffffff' : '#ffe0a0' }); }
    if (Math.random() < 0.12) sfx('swipe');
  }
}

function bark(p) {
  const s = p.stat;
  let any = false, lead = null;
  for (const e of S.pests) {
    if (!inRange(p, e) || !targetable(p, e) || isFlying(e)) continue;
    any = true;
    if (!lead || e.d > lead.d) lead = e;
    hit(p, e, true);
    if (s.push && !e.def.boss) e.d = Math.max(0, e.d - s.push * TILE * (e.def.mini ? 0.3 : 1));
  }
  // the bark hits everything in range; turn toward the pest furthest along the path
  if (lead) { p.face = lead.x < p.x ? -1 : 1; p.aim = Math.atan2(Math.abs(lead.x - p.x), lead.y - p.y); }
  if (any) { p.anim = 1; p.atkStart = S.time; fx('ring', p.x, p.y, { color: 'rgba(255,255,255,0.8)', r: s.rangePx, t: 0.3 }); if (Math.random() < 0.2) sfx('woof'); }
  return any;
}

function capstones(p, dt) {
  const c = p.caps;
  if (!c.size) return;
  p.capT += dt * (p.syn.alpha ? 1.25 : 1);
  const every = (sec) => { if (p.capT >= sec) { p.capT = 0; return true; } return false; };
  const near = () => S.pests.filter((e) => targetable(p, e) && inRange(p, e));
  if (c.has('laser') && every(3)) {
    const t = near().sort((a, b) => b.hp - a.hp)[0];
    if (t) { t.markT = 3; fx('beam', p.x, p.y - 18, { x2: t.x, y2: t.y, t: 0.25, color: '#ff3355' }); }
  }
  if (c.has('pounce') && every(20)) {
    const t = S.pests.filter((e) => !e.def.boss && e.hp > 0 && !e.decoy && targetable({ stat: { ...p.stat, burrow: true } }, e)).sort((a, b) => b.d / b.path.len - a.d / a.path.len)[0];
    if (t) { fx('beam', p.x, p.y, { x2: t.x, y2: t.y, t: 0.3, color: '#ff9f1c', w: 8 }); fx('text', t.x, t.y - 30, { text: 'POUNCE!', color: '#ff9f1c', t: 0.9 }); damage(t, t.hp + t.shield + 9999, p, 'true'); sfx('meow'); }
  }
  if (c.has('tangle') && every(5)) {
    const t = near().filter((e) => !isFlying(e)).sort((a, b) => b.d - a.d)[0];
    if (t) S.zones.push({ kind: 'web', x: t.x, y: t.y, r: TILE * 0.95, t: 2.5, hit: new Set() });
  }
  if (c.has('cradle') && every(6)) {
    const group = near().slice(0, 5);
    const id = uid++;
    for (const e of group) { e.link = id; e.linkT = 5; }
  }
  if (c.has('roundup') && every(5)) {
    let any = false;
    for (const e of S.pests) if (inRange(p, e) && !e.def.boss && !isFlying(e) && e.hp > 0) { e.d = Math.max(0, e.d - 1.5 * TILE * (e.def.mini ? 0.3 : 1)); any = true; }
    if (any) { fx('ring', p.x, p.y, { color: '#8fd3ff', r: p.stat.rangePx, t: 0.5 }); sfx('woof'); }
  }
  if (c.has('borderpatrol') && every(14)) {
    let best = -1;
    for (let d = 0; d < MAIN.len; d += 10) { const pt = pathAt(MAIN, d); if (Math.hypot(pt.x - p.x, pt.y - p.y) <= p.stat.rangePx) best = d; }
    if (best >= 0) { S.barriers.push({ d: best, t: 5 }); sfx('woof'); }
  }
  if (c.has('familiar') && !p.fam) {
    p.fam = { pet: p, d: MAIN.len, hitT: 0 };
    S.familiars.push(p.fam);
  }
  if (c.has('heatlamp')) {
    p.heatT = (p.heatT || 0) + dt;
    if (p.heatT >= 0.25) {
      p.heatT = 0;
      for (const e of near()) damage(e, p.stat.dmg * 1.6 * 0.25, p, 'magic');
    }
  }
}

function auras(dt) {
  for (const p of S.pets) {
    const s = p.stat;
    if (p.def.reveal || p.caps.has('nighteyes')) {
      for (const e of S.pests) {
        if (!inRange(p, e, s.revealPx)) continue;
        if (p.def.reveal) e.revealT = 0.2;
        if (p.id === 'lamp' && s.revealBurrow) e.lit = 0.2;
        if (p.id === 'lamp' && p.syn.partners.some((q) => q.id === 'terrier') && e.id === 'mole') e.forcedUp = true;
        if (p.id === 'lamp' && p.caps.has('mothlure') && e.flying && !e.def.boss) e.groundT = 0.2;
      }
    }
    if (p.caps.has('hex') || p.caps.has('howl') || p.caps.has('streetboss')) {
      for (const e of S.pests) {
        if (!inRange(p, e)) continue;
        if (p.caps.has('hex')) e.hexT = 0.2;
        if (p.caps.has('howl') && e.traits.has('rally')) e.howlT = 0.2;
        if (p.caps.has('streetboss') && e.traits.has('rally')) { e.howlT = 0.2; e.slow = Math.max(e.slow, 0.3); e.slowT = Math.max(e.slowT, 0.2); }
      }
    }
  }
}

function updatePest(e, dt) {
  if (e.decoy) { e.life -= dt; if (e.life <= 0) { e.hp = 0; e.dead = true; } return; }
  for (const k of ['slowT', 'rootT', 'markT', 'hexT', 'slobT', 'linkT', 'rallyT', 'rallyCd', 'howlT', 'revealT', 'lit', 'groundT', 'herdCd', 'rollT', 'flash', 'bossStop']) if (e[k] > 0) e[k] -= dt;
  if (e.slowT <= 0) e.slow = 0;
  if (e.linkT <= 0) e.link = null;
  e.wob += dt * 10;
  // Regen
  if (e.regen && e.hexT <= 0 && !e.unraveled && !(e.id === 'komodo' && e.phase === 2)) e.hp = Math.min(e.max, e.hp + e.regen * e.max * dt);
  // Specials
  if (e.def.shift) { e.shiftT -= dt; if (e.shiftT <= 0) { e.shiftT = 3; e.resist = ['pierce', 'magic', 'melee', 'splash'][Math.floor(Math.random() * 4)]; } }
  if (e.def.roll) { e.rollCd -= dt; if (e.rollCd <= 0) { e.rollCd = 5; e.rollT = 1; } }
  if (e.def.fright) {
    e.frightCd -= dt;
    if (e.frightCd <= 0) {
      e.frightCd = 4;
      for (const p of S.pets) if (Math.hypot(p.x - e.x, p.y - e.y) < 1.3 * TILE && !frightImmune(p) && !(p.frightImmT > 0)) { p.frightT = 1.5; p.frightImmT = 4; fx('text', p.x, p.y - 40, { text: '!!', color: '#ff7043', t: 0.7 }); }
    }
  }
  if (e.def.sewer || e.elite === 'toxic') {
    for (const p of S.pets) {
      if (p.syn.auraImmune || p.caps.has('stubborn')) continue;
      const dd = Math.hypot(p.x - e.x, p.y - e.y);
      if (e.def.sewer && dd < 1.1 * TILE) p.sewerT = 0.3;
      if (e.elite === 'toxic' && dd < 0.95 * TILE) p.toxicT = 3;
    }
  }
  if (e.traits.has('rally') && e.howlT <= 0 && !e.orbit) {
    for (const o of S.pests) {
      if (o === e || o.hp <= 0 || o.howlT > 0 || Math.hypot(o.x - e.x, o.y - e.y) > 1.6 * TILE) continue;
      o.rallyT = 0.3;
      if (o.rallyCd <= 0) { o.shield = Math.min(o.max * 0.5, o.shield + o.max * 0.15); o.rallyCd = 5; }
    }
  }
  // Bosses
  if (e.id === 'komodo') {
    e.phaseT += dt;
    if (e.phase === 1 && e.phaseT > 7) { e.phase = 2; e.phaseT = 0; fx('text', e.x, e.y - 70, { text: 'basking!', color: '#ffd23f', t: 1.2 }); }
    else if (e.phase === 2 && e.phaseT > 4) { e.phase = 1; e.phaseT = 0; }
    e.venomT -= dt;
    if (e.venomT <= 0) {
      e.venomT = 6;
      const t = S.pets.filter((p) => Math.hypot(p.x - e.x, p.y - e.y) < 2.5 * TILE && !p.caps.has('stubborn')).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
      if (t) { t.stunT = 2; fx('beam', e.x, e.y, { x2: t.x, y2: t.y, t: 0.3, color: '#9be15d', w: 6 }); sfx('hiss'); }
    }
  }
  if (e.id === 'hivequeen') {
    e.spawnT -= dt;
    if (e.spawnT <= 0 && e.drones.some((d) => d.hp > 0)) {
      e.spawnT = 6;
      for (let i = 0; i < 3; i++) spawnPest('ant', { d: Math.max(0, e.d - i * 10) });
      spawnPest('wasp', { d: e.d });
    }
    if (e.airT > 0) e.airT -= dt;
    e.airCd -= dt;
    if (e.airCd <= 0) { e.airCd = 12; e.airT = 2.5; fx('text', e.x, e.y - 70, { text: 'takes flight!', color: '#5bb5e8', t: 1 }); }
  }
  if (e.orbit) {
    const h = e.orbit.host;
    if (h.hp <= 0) { e.orbit = null; e.d = h.d; }
    else {
      e.orbit.a += dt * 1.6;
      e.x = h.x + Math.cos(e.orbit.a) * 70; e.y = h.y + Math.sin(e.orbit.a) * 50;
      e.d = h.d;
      return;
    }
  }
  // Movement
  let v = e.baseSpeed;
  const fly = isFlying(e);
  if (e.def.dash) { e.dashT += dt; if (e.dashT % 2.2 > 1.7) v *= 2.6; }
  if (e.dashT < 0) { e.dashT += dt; v *= 1.6; }
  if (!fly) v *= 1 - e.slow;
  if (!fly && e.rootT > 0) v = 0;
  if (e.rallyT > 0) v *= 1.25;
  if (e.airT > 0) v *= 2;
  if (e.def.light && S.pets.some((p) => p.id === 'lamp' && inRange(p, e, p.stat.revealPx))) v *= 0.55;
  if (S.stopAll > 0 && !e.def.boss) v = 0;
  if (e.bossStop > 0) v = 0;
  if (e.id === 'komodo' && e.phase === 2) v = 0;
  let nd = e.d + v * dt;
  if (e.path === MAIN && !fly && !e.def.boss) for (const b of S.barriers) if (e.d <= b.d && nd > b.d - 6) nd = Math.min(nd, b.d - 6);
  e.d = nd;
  const pt = pathAt(e.path, e.d);
  if (Math.abs(pt.dx) > 1) e.face = pt.dx < 0 ? -1 : 1;
  if (Math.abs(pt.dx) > 1 || Math.abs(pt.dy) > 1) e.aim = Math.atan2(Math.abs(pt.dx), pt.dy); // 0 = heading down the screen
  e.x = pt.x; e.y = pt.y;
  // Lizards heal on insect corpses.
  if (e.def.family === 'reptile') {
    for (const c of S.corpses) if (!e.eaten.has(c.uid) && Math.hypot(c.x - e.x, c.y - e.y) < 0.6 * TILE) { e.eaten.add(c.uid); e.hp = Math.min(e.max, e.hp + e.max * 0.1); c.t = 0; }
  }
  if (e.d >= e.path.len) escape(e);
}

function frightImmune(p) { return p.caps.has('stubborn') || p.syn.auraImmune || p.rageT > 0; }

function escape(e) {
  S.events.push({ type: 'escape', id: e.id, boss: !!e.def.boss, hpPct: Math.round((100 * e.hp) / e.max) });
  e.dead = true; e.hp = 0;
  if (e.def.boss) { S.lives = 0; }
  else S.lives -= e.lives;
  S.livesLost += e.lives;
  if (e.def.steal) { const st = Math.min(S.treats, e.def.steal); S.treats -= st; fx('text', e.x, e.y - 30, { text: '-' + st + ' Treats', color: '#ff5252', t: 1 }); }
  fx('text', e.x, e.y - 40, { text: '-' + (e.def.boss ? 'ALL' : e.lives), color: '#ff5252', t: 0.9 });
  sfx('hurt');
}

export function update(dt) {
  S.time += dt;
  for (const f of S.fx) f.t -= dt;
  S.fx = S.fx.filter((f) => f.t > 0);
  for (const p of S.pets) { p.anim = Math.max(0, p.anim - dt * 5); }
  if (S.phase !== 'wave') return;
  S.waveT += dt;
  if (S.revealAll > 0) S.revealAll -= dt;
  if (S.stopAll > 0) S.stopAll -= dt;
  while (S.queue.length && S.queue[0].t <= S.waveT) { const q = S.queue.shift(); spawnPest(q.id, { elite: q.elite }); }
  for (const c of S.corpses) c.t -= dt;
  S.corpses = S.corpses.filter((c) => c.t > 0);
  for (const b of S.barriers) b.t -= dt;
  S.barriers = S.barriers.filter((b) => b.t > 0);

  auras(dt);
  for (const e of S.pests) if (e.hp > 0) updatePest(e, dt);

  // Pets
  for (const p of S.pets) {
    for (const k of ['frightT', 'frightImmT', 'stunT', 'sewerT', 'toxicT', 'rageT']) if (p[k] > 0) p[k] -= dt;
    const a = activeCap(p);
    if (a && p.charge < 1) {
      const witchBoost = p.id === 'witch' && p.syn.combos.some((c) => c.dog === 'retriever') ? 1.3 : 1;
      p.charge = Math.min(1, p.charge + (dt / ACTIVE_CD[a]) * (p.syn.alpha ? 1.25 : 1) * witchBoost);
    }
    if (p.caps.has('ninelives') && !p.rageUsed && (p.frightT > 0 || p.stunT > 0 || S.pests.filter((e) => e.hp > 0 && inRange(p, e)).length >= 5)) {
      p.rageUsed = true; p.rageT = 4; p.frightT = 0; p.stunT = 0;
      fx('text', p.x, p.y - 44, { text: 'Nine Lives!', color: '#ff9f1c', t: 1 });
    }
    if (p.stunT > 0 || (p.frightT > 0 && !frightImmune(p))) continue;
    capstones(p, dt);
    let rate = p.stat.rate * (p.sewerT > 0 ? 0.75 : 1) * (p.toxicT > 0 ? 0.7 : 1) * (p.rageT > 0 ? 3 : 1) * (1 + p.frenzy);
    p.cd -= dt * rate;
    if (p.cd <= 0) {
      if (p.def.attack === 'bark') { if (bark(p)) p.cd += 1; else p.cd = 0; }
      else {
        const t = pick(p, S.pests);
        if (t.length) { attack(p, t); p.cd += 1; } else p.cd = 0;
      }
    }
  }

  // Projectiles
  for (const pr of S.projs) {
    if (pr.e.hp > 0) { pr.tx = pr.e.x; pr.ty = pr.e.y; }
    const dx = pr.tx - pr.x, dy = pr.ty - pr.y, dist = Math.hypot(dx, dy);
    const step = pr.speed * dt;
    if (dist <= step + 6) {
      pr.done = true;
      if (pr.e.hp > 0 && S.pets.includes(pr.p)) hit(pr.p, pr.e);
      if (pr.kind === 'bolt') fx('ring', pr.tx, pr.ty, { color: '#b46cff', r: pr.p.stat.splash * TILE, t: 0.25 });
      if (pr.kind === 'yarn') fx('ring', pr.tx, pr.ty, { color: '#ff8fc8', r: Math.max(16, pr.p.stat.splash * TILE), t: 0.25 });
    } else { pr.x += (dx / dist) * step; pr.y += (dy / dist) * step; pr.a = Math.atan2(dy, dx); }
  }
  S.projs = S.projs.filter((p) => !p.done);

  // Zones
  for (const z of S.zones) {
    z.t -= dt;
    for (const e of S.pests) if (e.hp > 0 && !z.hit.has(e) && !isFlying(e) && Math.hypot(e.x - z.x, e.y - z.y) < z.r) { z.hit.add(e); e.rootT = e.def.boss ? 0.5 : 2; }
  }
  S.zones = S.zones.filter((z) => z.t > 0);

  // Familiars walk the path backwards.
  for (const f of S.familiars) {
    f.d -= 1.4 * TILE * dt;
    if (f.d <= 0) f.d = MAIN.len;
    const pt = pathAt(MAIN, f.d);
    f.x = pt.x; f.y = pt.y; f.face = pt.dx > 0 ? -1 : 1;
    f.hitT -= dt;
    if (f.hitT <= 0) {
      f.hitT = 0.4;
      for (const e of S.pests) if (e.hp > 0 && !isFlying(e) && Math.hypot(e.x - f.x, e.y - f.y) < 0.8 * TILE) { damage(e, f.pet.stat.dmg * 1.2, f.pet, 'magic'); fx('slash', e.x, e.y, { t: 0.15, color: '#c9a7ff', face: f.face }); }
    }
  }

  S.pests = S.pests.filter((e) => !e.dead && e.hp > 0);
  if (S.lives <= 0) { S.lives = 0; S.phase = 'lost'; sfx('lose'); S.events.push({ type: 'lost' }); return; }
  if (!S.queue.length && !S.pests.some((e) => !e.decoy)) endWave();
}

export { isFlying, burrowed, PESTS, BOSSES };
