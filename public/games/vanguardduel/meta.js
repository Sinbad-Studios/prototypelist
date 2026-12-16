import { BY_ID, CARDS, HEROES, RARITIES, canEquip, requiredLevel, starterDeck, validDeck } from './cards.js';
import { HAZARDS, MAX_LEVEL, chapterOf, levelGrowth, levelOf, shuffle, statMultiplier } from './engine.js';
export { MAX_LEVEL, levelGrowth };
import { HEIGHT, branchName, forkStage, nextIds, nodeId, position } from './route.js';
export { forkStage };

const SAVE_KEY = 'vanguardduel.v1';
const ids = Object.keys(HEROES);
const starters = ['tnk', 'swd', 'arc'];
const pick = (list, roll = Math.random()) => list[Math.floor(roll * list.length)];
const randomCard = rarity => pick(CARDS.filter(c => c.rarity === RARITIES[rarity])).id;

export const DifficultyMode = Object.freeze({
  Normal: { scale: 1, gold: 1, detail: 'Standard rivals and card rewards.' },
  Hard: { scale: 1.35, gold: 1.5, detail: 'Rivals open with 4 energy and focus fire. Double Rare chance.' },
  Nightmare: { scale: 1.75, gold: 2, detail: 'Majestic rivals and a hazard every battle. Unique or better. Triple Majestic chance.' },
});
export const ROUTES = {
  ambush: { title: 'Ambush Trail', bonus: 'Better Rare & Majestic odds', risk: 'Enemies: +15% Speed, +10% crit' },
  fortified: { title: 'Fortified Road', bonus: '+25% gold · Healer or Defense pick', risk: 'Enemy front: +30% HP' },
};
export const REROLL_PRICE = 50;
export const region = chapter => ['Verdant Coast', 'Sunken Ruins', 'Ashen Highlands'][(chapter - 1) % 3];
export const routeOf = (p, chapter) => p.routes[chapter] || (p.frontier > levelOf(chapter, 4) ? 'fortified' : null);
export function selectRoute(p, path) {
  const { chapter, stage } = chapterOf(p.frontier);
  if (stage !== 4 || !Object.hasOwn(ROUTES, path) || p.pendingDraft) return false;
  p.routes[chapter] = path;
  return true;
}

export function campaignNodes(p, chapter) {
  const choice = routeOf(p, chapter);
  return Array.from({ length: 10 }, (_, i) => i + 1).flatMap(stage => {
    const level = levelOf(chapter, stage);
    return (stage === 4 ? Object.keys(ROUTES) : [forkStage(stage) ? choice : null]).map(path => {
      const bypassed = Boolean(stage === 4 && choice && path !== choice && p.frontier > level);
      const [x, y] = position(stage, path), info = stageInfo(level, p.difficulty, path);
      const current = !bypassed && level === p.frontier, completed = !bypassed && level < p.frontier;
      const id = nodeId(chapter, stage, path);
      return { nodeId: id, chapter, level, stage, nodeNumber: stage, branch: branchName(path),
        xPercent: x / 6.4, yPercent: y / HEIGHT * 100, nextNodeIds: nextIds(chapter, stage, path),
        enemyHeroIds: info.enemies.map(e=>e.hero), rewardGold: victoryGold(info), isBoss: info.boss,
        path, boss: info.boss, bypassed, locked: !completed && !current, current, completed,
        stars: completed ? p.stageRecords[id]?.bestStars || 0 : 0 };
    });
  });
}

// v5 stage records: one per campaign node, keyed by node ID. A win always
// earns at least one star; a hero knocked out at any point counts as lost,
// the same rule as the 30-minute recovery, so a revived hero still costs a
// star. Last Stand at the final blow counts as surviving.
export const STAR_GOLD = Object.freeze([0, 1, 1.2, 1.5]);
export const REPLAY_GOLD = .5;
export const STAR_UPGRADE_BONUS = .5;
export const nodeFor = (level, path) => {
  const { chapter, stage } = chapterOf(level);
  return nodeId(chapter, stage, forkStage(stage) ? path : null);
};
export function starsEarned(finalState) {
  const squad = finalState?.fighters?.filter(f => !f.side);
  if (!squad?.length) return 1;
  const lost = squad.filter(f => f.fell || f.hp <= 0).length;
  return Math.max(1, Math.min(3, 3 - lost));
}
export function canReplay(p, level, path = null) {
  if (!Number.isSafeInteger(level) || level < 1 || level >= p.frontier || p.pendingDraft) return false;
  const route = routeOf(p, chapterOf(level).chapter);
  if (chapterOf(level).stage === 4 && path && path !== route) return false;
  return Boolean(p.stageRecords[nodeFor(level, route)]?.completed);
}
// What the stage modal shows before a replay.
export function replayInfo(p, level, difficulty = p.difficulty) {
  const { chapter } = chapterOf(level), path = routeOf(p, chapter), record = p.stageRecords[nodeFor(level, path)] || {};
  const base = victoryGold(stageInfo(level, difficulty, path)), best = record.bestStars || 0;
  return { best, base, gold: [1, 2, 3].map(s => Math.round(base * REPLAY_GOLD * STAR_GOLD[s])),
    bonus: best >= 1 && best < 3 ? Math.round(base * STAR_UPGRADE_BONUS) : 0 };
}
export function chapterStars(p, chapter) {
  const route = routeOf(p, chapter);
  let earned = 0;
  for (let stage = 1; stage <= 10; stage++) earned += p.stageRecords[nodeFor(levelOf(chapter, stage), route)]?.bestStars || 0;
  return { earned, max: 30 };
}
export function campaignStars(p) {
  const chapters = chapterOf(p.frontier).chapter;
  let earned = 0;
  for (let chapter = 1; chapter <= chapters; chapter++) earned += chapterStars(p, chapter).earned;
  return { earned, max: 30 * chapters };
}
function cleanRecords(saved) {
  const records = {};
  for (const [id, r] of Object.entries(saved && typeof saved === 'object' ? saved : {})) {
    if (!/^ch\d+_node_\d+(a|b|_boss)?$/.test(id) || !r?.completed) continue;
    const stars = Number.isInteger(r.bestStars) ? Math.min(3, Math.max(1, r.bestStars)) : 1;
    // v5 saved a 3★-only bonus flag; v7 counts record bonuses paid (0–2).
    const upgrades = Number.isSafeInteger(r.upgrades) ? Math.min(2, Math.max(0, r.upgrades)) : r.starBonusClaimed ? 1 : 0;
    records[id] = { completed: true, bestStars: stars, lastStars: Number.isInteger(r.lastStars) ? Math.min(3, Math.max(1, r.lastStars)) : stars,
      clears: Number.isSafeInteger(r.clears) && r.clears > 0 ? r.clears : 1, upgrades };
  }
  return records;
}
// Every stage behind the frontier was won, so a save from before ratings
// existed gets the one-star minimum for each cleared node.
function rateClearedStages(p) {
  for (let level = 1; level < p.frontier && level < 100000; level++) {
    const id = nodeFor(level, routeOf(p, chapterOf(level).chapter));
    p.stageRecords[id] ||= { completed: true, bestStars: 1, lastStars: 1, clears: 1, upgrades: 0 };
  }
}

export function grant(p, id, count = 1) {
  p.inventoryCards[id] = (p.inventoryCards[id] || 0) + count;
}

export const RECOVERY_MS = 30 * 60 * 1000;
export const maxHealth = (hero, level) => HEROES[hero].hp + 18 * (level - 1);
// Speed, Skill and Morale at a level, as the Heroes screen and battles use them.
export function heroStats(hero, level = 1) {
  const h = HEROES[hero], g = levelGrowth(level);
  return { hp: maxHealth(hero, level), speed: h.speed + g.speed, skill: h.skill + g.skill, morale: h.morale + g.morale };
}
function fullHealth(f) {
  f.currentHp = f.maxHp;
  f.status = 'READY';
  f.cooldownUntilTimestamp = null;
}
function gainLevel(f) {
  if (f.level >= MAX_LEVEL) return false;
  f.level++;
  f.maxHp = maxHealth(f.heroId, f.level);
  if (f.status === 'READY') f.currentHp = Math.min(f.maxHp, f.currentHp + 18);
  return true;
}

// v8.2 hero XP. Every squad hero earns it on a win (half on a replay); a
// hero knocked out at any point in the battle gets half again. Losses pay none.
export const XP_DIFFICULTY = Object.freeze({ Normal: 1, Hard: 1.35, Nightmare: 1.75 });
export const xpToNext = level => 100 + (level - 1) * 45 + Math.floor((level - 1) ** 2 * 4);
export const stageXp = (chapter, stage, difficulty = 'Normal', replay = false) =>
  Math.round((60 + (chapter - 1) * 35 + (stage - 1) * 12) * (XP_DIFFICULTY[difficulty] ?? 1) * (replay ? .5 : 1));
export function addXp(f, amount) {
  let levels = 0;
  f.xp = (f.xp || 0) + Math.max(0, amount);
  while (f.level < MAX_LEVEL && f.xp >= xpToNext(f.level)) {
    f.xp -= xpToNext(f.level);
    if (gainLevel(f)) levels++;
  }
  if (f.level >= MAX_LEVEL) f.xp = 0;
  return levels;
}

// v8.2 recovery between battles: every injured hero (0 < HP < max) gains
// 50 HP per real minute, offline included, counted from lastHpSyncTimestamp.
// The clock only advances by whole points, so no fraction is ever lost.
export const REGEN = Object.freeze({ perMinute: 50, msPerHp: 60000 / 50 });
export const injured = f => f?.status === 'READY' && f.currentHp > 0 && f.currentHp < f.maxHp;
export function regenerate(p, now = Date.now()) {
  const list = Object.values(p.roster).filter(injured);
  const last = Number.isFinite(p.lastHpSyncTimestamp) ? Math.min(p.lastHpSyncTimestamp, now) : now;
  if (!list.length) { p.lastHpSyncTimestamp = now; return false; }
  const gained = Math.floor((now - last) / REGEN.msPerHp);
  p.lastHpSyncTimestamp = last + gained * REGEN.msPerHp;
  for (const f of list) f.currentHp = Math.min(f.maxHp, f.currentHp + gained);
  return gained > 0;
}
// When regeneration alone brings the hero to full HP.
export const fullAt = (p, f, now = Date.now()) =>
  Math.min(now, p.lastHpSyncTimestamp ?? now) + Math.max(0, f.maxHp - f.currentHp) * REGEN.msPerHp;

// v8.2 instant Gold healing: 0.5 gold per missing HP, rounded up, 10 gold
// minimum. Healing the whole squad at once takes 15% off the total.
export const HEAL = Object.freeze({ goldPerHp: .5, minimum: 10, squadDiscount: 15 });
export const healCost = f => injured(f) ? Math.max(HEAL.minimum, Math.ceil((f.maxHp - f.currentHp) * HEAL.goldPerHp)) : 0;
export const squadHealCost = p => Math.ceil(p.squad.reduce((sum, id) => sum + healCost(p.roster[id]), 0) * (100 - HEAL.squadDiscount) / 100);
export function healHero(p, hero, now = Date.now()) {
  regenerate(p, now);
  const f = p.roster[hero], cost = healCost(f);
  if (!cost || !spend(p, 'gold', cost)) return false;
  f.currentHp = f.maxHp;
  return true;
}
export function healSquad(p, now = Date.now()) {
  regenerate(p, now);
  const list = p.squad.map(id => p.roster[id]).filter(injured), cost = squadHealCost(p);
  if (!list.length || !spend(p, 'gold', cost)) return false;
  for (const f of list) f.currentHp = f.maxHp;
  return true;
}

// v8.2: a knocked-out hero comes back at 50% HP, from the 30-minute timer or
// an instant revive, then regenerates from the moment it returned.
export const REVIVE_HP = .5;
function revived(f, since, now) {
  f.status = 'READY';
  f.cooldownUntilTimestamp = null;
  f.currentHp = Math.min(f.maxHp, Math.round(f.maxHp * REVIVE_HP) + Math.floor(Math.max(0, now - since) / REGEN.msPerHp));
}
// Returns true when a knocked-out hero came back (regeneration alone does not count).
export function recover(p, now = Date.now()) {
  regenerate(p, now);
  let changed = false;
  for (const f of Object.values(p.roster)) {
    if (f.status === 'DEFEATED_COOLDOWN' && now >= f.cooldownUntilTimestamp) {
      revived(f, f.cooldownUntilTimestamp, now); changed = true;
    }
  }
  return changed;
}
// v7 instant revival: 50 gems, or a 15-second Med-Bay mock ad once per hour.
export const MEDBAY_AD = Object.freeze({ seconds: 15, cooldown: 60 * 60 * 1000 });
export const medbayReadyAt = p => (p.medbayAdAt || 0) + MEDBAY_AD.cooldown;
export function revive(p, hero, payment, now = Date.now()) {
  const f = p.roster[hero];
  if (f?.status !== 'DEFEATED_COOLDOWN' || !['ad','gems'].includes(payment)) return false;
  const waiting = now < f.cooldownUntilTimestamp;
  if (waiting && payment === 'ad' && now < medbayReadyAt(p)) return false;
  if (waiting && payment === 'gems' && !spend(p, 'gems', 50)) return false;
  if (waiting && payment === 'ad') p.medbayAdAt = now;
  regenerate(p, now);
  revived(f, waiting ? now : f.cooldownUntilTimestamp, now);
  return true;
}

// v8.2 equip gate: Common Lv 1, Unique Lv 3, Rare Lv 6, Majestic Lv 10.
// Returns null when the hero may equip the card, else what it still needs.
export function levelGate(p, hero, id) {
  const need = requiredLevel(BY_ID[id]), have = p.roster[hero]?.level || 1;
  return have >= need ? null : { need, have, hero: HEROES[hero]?.name || hero };
}
export const ready = (p, hero) => p.roster[hero]?.status === 'READY' && p.roster[hero].currentHp > 0 && !p.patrols[hero];
export const canFight = p => p.squad.length === 3 && new Set(p.squad).size === 3 && p.squad.every(h => ready(p, h));

export function recruit(p, hero) {
  if (!HEROES[hero] || p.roster[hero]) return;
  const cards = starterDeck(hero);
  p.roster[hero] = { heroId: hero, cards, level: 1, xp: 0, maxHp: HEROES[hero].hp };
  fullHealth(p.roster[hero]);
  for (const id of cards) grant(p, id);
}

// v3.1 saved ambience levels; v4 plays music, so those become the music mix.
export function audioSettings(saved = {}) {
  const level = (v, fallback) => Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : fallback;
  return {
    isMusicMuted: Boolean(saved.isMusicMuted ?? saved.isAmbienceMuted ?? false),
    isSfxMuted: Boolean(saved.isSfxMuted),
    musicVolume: level(saved.musicVolume ?? saved.ambienceVolume, .5),
    sfxVolume: level(saved.sfxVolume, .7),
    currentTheme: 'NONE',
    tracks: saved.tracks && typeof saved.tracks === 'object' ? { ...saved.tracks } : {},
  };
}
export const BATTLE_SPEEDS = [1, 1.5];

export function newProfile() {
  const p = { frontier: 1, guide: true, gold: 0, gems: 0, roster: {}, squad: [...starters],
    version: 8, difficulty: 'Normal', routes: {}, pendingDraft: null,
    completedNodeIds: [], unlockedNodeIds: [nodeId(1,1)], stageRecords: {}, medbayAdAt: 0, lastHpSyncTimestamp: Date.now(),
    audioSettings: audioSettings(),
    inventoryCards: {}, stars: {}, wins: 0, rate: 1, tokens: 0, streak: 0,
    purchases: {}, skins: {}, cosmetics: {}, achievements: [], patrols: {} };
  for (const hero of starters) recruit(p, hero);
  return p;
}

export function load() {
  try {
    const old = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!Number.isSafeInteger(old?.frontier) || old.frontier < 1) return newProfile();
    const { heroes, activeSquadHeroIds, ownedCards, selectedDifficulty, stock, stageRecords, ...rest } = old;
    // A save from before v8 has no HP clock, so regeneration starts at load.
    const p = { ...newProfile(), ...rest, version: 8, stageRecords: cleanRecords(stageRecords),
      medbayAdAt: Number.isFinite(old.medbayAdAt) ? old.medbayAdAt : 0,
      lastHpSyncTimestamp: Number.isFinite(old.lastHpSyncTimestamp) ? old.lastHpSyncTimestamp : Date.now() };
    p.audioSettings = audioSettings(old.audioSettings);
    p.rate = BATTLE_SPEEDS.includes(old.rate) ? old.rate : old.rate > 1 ? 1.5 : 1;
    p.inventoryCards = ownedCards || old.inventoryCards || stock || {};
    p.difficulty = Object.keys(DifficultyMode).find(d => d.toUpperCase() === selectedDifficulty || d === old.difficulty) || 'Normal';
    p.roster = {};
    for (const [id, data] of Object.entries(heroes || old.roster)) {
      if (!HEROES[id]) continue;
      const { equippedCardIds, ...f } = data;
      f.heroId = id;
      f.cards = equippedCardIds || f.cards;
      if (!validDeck(id, f.cards)) throw Error('Invalid deck');
      f.level = Number.isSafeInteger(f.level) ? Math.min(MAX_LEVEL, Math.max(1, f.level)) : 1;
      f.xp = Number.isFinite(f.xp) && f.level < MAX_LEVEL ? Math.max(0, f.xp) : 0;
      f.maxHp = maxHealth(id, f.level);
      if (!f.status) fullHealth(f);
      f.currentHp = Math.min(f.maxHp, f.currentHp);
      p.roster[id] = f;
    }
    p.squad = [...new Set(activeSquadHeroIds || old.squad)].filter(h => ready(p,h)).slice(0,3);
    recover(p);
    if (!(old.version >= 3.1)) {
      // Keep old cleared chapters and access to an already reached boss.
      const ch = Math.ceil(old.frontier / 5), n = (old.frontier - 1) % 5 + 1;
      p.frontier = levelOf(ch, n === 5 ? 10 : n);
      p.pendingDraft = null;
      for (let i = 1; i <= p.frontier && i < 100000; i++) {
        const {chapter, stage} = chapterOf(i), path = routeOf(p, chapter);
        if (i < p.frontier) p.completedNodeIds.push(nodeId(chapter,stage,path));
        if (i > 1) p.unlockedNodeIds.push(...nextIds(chapter,stage-1,path));
      }
    }
    if (p.pendingDraft && !p.pendingDraft.offeredCards?.every(validSlot)) p.pendingDraft = null;
    rateClearedStages(p);
    return p;
  } catch { /* Corrupt or unavailable storage: start a playable session. */ }
  return newProfile();
}

export function save(p) {
  const { roster, squad, inventoryCards, difficulty, ...rest } = p;
  const heroes = Object.fromEntries(Object.entries(roster).map(([id,{cards,...f}]) => [id,{ ...f, equippedCardIds: cards }]));
  const state = { ...rest, currentChapter: chapterOf(p.frontier).chapter, selectedDifficulty: difficulty.toUpperCase(),
    heroes, activeSquadHeroIds: squad, ownedCards: inventoryCards, unlockedHeroes: Object.keys(roster) };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return true; }
  catch { return false; }
}

// A card already in the deck can always change slots (swapOrEquip), so a
// loadout saved before the level gate keeps working; new equips are gated.
export function equip(p, hero, slot, id) {
  if (!Number.isInteger(slot) || slot < 0 || slot > 3 || !p.inventoryCards[id] || !p.roster[hero] || !canEquip(hero, BY_ID[id])) return false;
  if (levelGate(p, hero, id)) return false;
  const cards = p.roster[hero].cards.slice();
  cards[slot] = id;
  if (!validDeck(hero, cards)) return false;
  p.roster[hero].cards = cards;
  return true;
}

export function swapOrEquip(p, hero, slot, id) {
  const cards = p.roster[hero]?.cards;
  if (!cards || !Number.isInteger(slot) || !cards[slot] || !p.inventoryCards[id] || !canEquip(hero, BY_ID[id])) return false;
  const other = cards.indexOf(id);
  if (other < 0) return equip(p, hero, slot, id);
  if (slot === other) return false;
  [cards[slot], cards[other]] = [cards[other], cards[slot]];
  return true;
}

// A row fixes the lineup, encounter name and individual health tuning. The
// opening trio are short onboarding fights; a gatekeeper guards each summit.
const authored = [
  ['Gate Ambush',           ['swd', 'arc'],        [.19, .19]],
  ['The Silent Knife',      ['asn', 'arc', 'spr'], [.29, .25, .22]],
  ['Outriders',             ['due', 'asn', 'swd'], [.43, .35, .37]],
  ['The Watch',             ['spr', 'swd', 'arc'], [.82, .78, .7]],
  ['Cliffside Outpost',     ['swd', 'arc', 'spr'], [.83, .68, .76]],
  ['Tidecross',             ['due', 'tnk', 'arc'], [.85, .71, .67]],
  ['Valley of Mists',       ['spr', 'char_healer', 'arc'], [.83, .69, .71]],
  ['Banner Hill',           ['tnk', 'asn', 'swd'], [.79, .83, .68]],
  ['Sentinel of the Keep',  ['swd', 'xbow', 'arc'], [.88, .73, .76]],
  ['Ironclad Warden Kael',  ['tnk', 'spr', 'arc'], [1, .54, .52]],
  ['Ember Patrol',          ['swd', 'xbow', 'mag'], [.84, .81, .85]],
  ['Smuggler’s Run',        ['asn', 'due', 'snp'], [.96, .9, .9]],
  ['The Bellows',           ['tnk', 'mag', 'due'], [.9, .9, .9]],
  ['Royal Escort',          ['spr', 'asn', 'snp'], [1, .95, .97]],
  ['The Ruined Sanctum',    ['swd', 'char_healer', 'mag'], [.93, .81, .86]],
  ['The Jade Causeway',     ['xbow', 'due', 'asn'], [.92, .91, .88]],
  ['Three Rivers',          ['spr', 'arc', 'due'], [.96, .94, .93]],
  ['Whisper Court',         ['tnk', 'char_healer', 'snp'], [.94, .78, .81]],
  ['Keeper of the Deep',    ['spr', 'swd', 'mag'], [.95, .88, .92]],
  ['Viper Queen Lyra',      ['asn', 'due', 'mag'], [1, .8, .8]],
];
const plans = {
  1: ['card_swd_pommel_bash', 'card_arc_quick_nock', 'card_swd_blade_flurry', 'card_rng_elevated_perch'],
  2: ['card_tnk_bulwark_slam', 'card_swd_blade_flurry', 'card_arc_quick_nock', 'card_rng_suppress_fire'],
  3: ['card_swd_pommel_bash', 'card_swd_blade_flurry', 'card_tnk_bulwark_slam', 'card_arc_quick_nock'],
};
const captains = {
  10: ['card_tnk_earthshatter', 'card_tnk_unyielding_fort', 'card_tnk_bulwark_slam', 'card_tnk_anvil_crush'],
  20: ['card_asn_phantom_guil', 'card_asn_nightfall_mass', 'card_asn_venom_edge', 'card_asn_serrated_flick'],
};
// The second garrison introduces one signature combo per opponent. These
// fixed loadouts make the chapter learnable on a rematch.
const garrison = {
  swd: ['swd_pommel_bash', 'swd_blade_flurry', 'swd_riposte_stance', 'mel_second_wind'],
  arc: ['arc_quick_nock', 'arc_hamstring_shot', 'arc_wind_step', 'rng_elevated_perch'],
  tnk: ['tnk_brace_impact', 'tnk_bulwark_slam', 'tnk_shield_wall_aura', 'mel_shoulder_check'],
  spr: ['spr_phalanx_thrust', 'spr_sweeping_haft', 'spr_pike_wall', 'mel_iron_guard'],
  xbow: ['xbow_heavy_bolt', 'xbow_caltrop_toss', 'xbow_reload_brace', 'xbow_incendiary'],
  due: ['due_hair_trigger', 'due_fan_hammer', 'due_twin_tap', 'cls_shadow_ambush'],
  asn: ['asn_venom_edge', 'asn_serrated_flick', 'asn_shadow_step', 'mel_pommel_feint'],
  snp: ['snp_laser_sight', 'snp_ghillie_camo', 'snp_chambered_rnd', 'rng_suppress_fire'],
  mag: ['mag_arcane_spark', 'mag_mana_shield', 'mag_chain_lightning', 'mag_mana_siphon'],
  char_healer: ['hlr_mending_pulse', 'hlr_radiant_bolt', 'hlr_soothing_mist', 'hlr_judgement_beam'],
};

function loadout(hero, chapter, captain, dice) {
  const pool = shuffle(dice, CARDS.filter(c => canEquip(hero, c)));
  const deck = [];
  function add(predicate) {
    const c = pool.find(c => !deck.includes(c.id) && predicate(c));
    deck.push(c.id);
  }
  if (captain) {
    add(c => c.pool === hero && c.rarity === 'Majestic');
    add(c => c.attack && c.rarity === 'Majestic');
  }
  add(c => !c.cost && c.attack);
  add(c => c.pool === hero && c.attack && c.cost === 1);
  while (deck.length < 4) add(c => RARITIES.indexOf(c.rarity) <= Math.min(3, chapter - 1));
  return deck;
}

export function stageInfo(level, difficulty = 'Normal', route = null) {
  const { chapter, stage } = chapterOf(level), boss = stage === 10, elite = stage === 9;
  const mode = DifficultyMode[difficulty], path = forkStage(stage) ? route : null;
  const raid = boss && chapter % 5 === 0;
  const authoredRow = authored[level - 1];
  const dice = { rng: Math.imul(level, 97813) };
  const rivals = authoredRow?.[1] || shuffle(dice, ids.slice()).slice(0, 3);
  if (raid) rivals.splice(0, 3, 'tnk', 'xbow', rivals.find(h => h !== 'tnk' && h !== 'xbow'));
  const title = raid ? 'Siege Colossus' : authoredRow?.[0] || (boss ? `${HEROES[rivals[0]].name} Ascendant` :
    ['The Crossing', 'Broken Banners', 'The Rearguard', 'Last Watch', 'Crag Run', 'The Narrows', 'Cloud Spire', 'Skybridge', 'Elite Gatekeeper'][stage - 1]);
  const mult = (chapter > 2 ? statMultiplier(chapter, stage) : 1) * mode.scale;
  const enemies = rivals.map((hero, i) => {
    const captain = boss && i === 0;
    const part = raid ? ['core', 'turret'][i] : undefined;
    const name = captain ? title : part === 'turret' ? 'Artillery Turret' : level === 1 ? 'Bandit' : HEROES[hero].name;
    let cards = starterDeck(hero);
    if (captain && captains[level]) cards = captains[level];
    else if (chapter === 2) cards = garrison[hero].map(key => `card_${key}`);
    else if (chapter > 2) cards = loadout(hero, chapter, captain, dice);
    if (difficulty === 'Nightmare' && !cards.some(id => BY_ID[id].rarity === 'Majestic')) {
      const signature = CARDS.filter(c => c.pool === hero && c.rarity === 'Majestic' && c.attack);
      cards = [...cards.slice(0, 3), signature[0].id];
    }
    // Intro rivals use training attacks as well as lower HP. Their wounds now
    // carry through the entire tutorial; difficulty still scales the baseline.
    return { hero, name, mult, cards, part, level: level <= 3 ? 1 : level, atkMult: [.19, .25, .4][level-1] ?? 1,
      speedMult: path === 'ambush' ? 1.15 : 1, critBonus: path === 'ambush' ? 10 : 0,
      hpMult: (captain ? 1.5 : elite && !i ? 1.2 : 1) * (authoredRow?.[2][i] ?? 1) * (path === 'fortified' && i === 0 ? 1.3 : 1) };
  });
  const arena = ['Stone Bastion Courtyard', 'Ashen Foundry', 'Rain-Slicked Docks', 'Imperial Sanctum'][(chapter - 1) % 4];
  const hazard = boss ? HAZARDS[(chapter - 1) % 3] : difficulty === 'Nightmare' ? HAZARDS[(level - 1) % 3] : '';
  return { chapter, stage, title, level, enemies, arena, boss, elite, raid, hazard, difficulty, path };
}

export function encounter(p, level, seed, debug = false) {
  if (level < 1 || !Number.isSafeInteger(level)) throw new Error('Locked stage');
  if (!debug && p.pendingDraft) throw new Error('Collect the draft before continuing');
  // Cleared stages can be replayed for gold; the frontier is the only new one.
  const replay = !debug && level !== p.frontier;
  if (replay && !canReplay(p, level)) throw new Error('Locked stage');
  recover(p);
  if (!canFight(p)) throw new Error('Select three ready heroes');
  const { chapter, stage } = chapterOf(level);
  const path = routeOf(p, chapter);
  if (!debug && forkStage(stage) && !path) throw new Error('Choose a path');
  const info = stageInfo(level, p.difficulty, path);
  // Training covers chapter 1 nodes 1–3 (levels 1–3). The starters may sit
  // in any lane, so a revive or lane swap between missions keeps the lesson.
  const guide = !debug && p.guide && level === p.frontier && level <= 3 &&
    starters.every(h => p.squad.includes(h)) && plans[level].slice(0, level === 2 ? 1 : 2).every(id => p.roster[BY_ID[id].pool].cards.includes(id));
  const squad = p.squad.map(hero => ({ hero, ...p.roster[hero], stars: p.stars, growth: true }));
  return { ...info, seed, debug, guide, replay, squads: [squad, info.enemies], opening: guide ? [plans[level]] : [] };
}

// Stage-specific baseline before difficulty and route adjustments.
export function draftOdds({ level, difficulty, path }) {
  const { stage, chapter } = chapterOf(level);
  const rareBase = .04 + .006 * stage + .003 * Math.min(chapter - 1, 8) + (path === 'ambush' ? .055 : 0);
  const majesticBase = .01 + .0025 * stage + (path === 'ambush' ? .022 : 0);
  const rare = rareBase * (difficulty === 'Normal' ? 1 : 2);
  const majestic = majesticBase * (difficulty === 'Nightmare' ? 3 : 1);
  const common = difficulty === 'Nightmare' ? 0 : 1 - rare - majestic - Math.min(.42, .21 + stage * .017 + .01 * chapter);
  return [common, 1 - common - rare - majestic, rare, majestic];
}

// v8.2 victory loot: four slots. Each is an unowned card 70% of the time
// (rarity from draftOdds) and a 200–1,000 gold pouch otherwise, or whenever
// no unowned card is left. A card the player owns never appears, and no
// card repeats inside one offer. The boss crate, the training welcome and
// the Fortified route's Healer-or-Defense pick keep slot 1 a card (Rare+
// for the crate) while an unowned one exists.
export const LOOT = Object.freeze({ slots: 4, cardChance: .7, goldMin: 200, goldMax: 1000 });
export const isGoldSlot = s => s?.kind === 'gold';
export const validSlot = s => isGoldSlot(s) ? Number.isSafeInteger(s.gold) && s.gold >= LOOT.goldMin && s.gold <= LOOT.goldMax : Boolean(BY_ID[s?.id]);
export const ownedCards = p => new Set([...Object.keys(p.inventoryCards).filter(id => p.inventoryCards[id] > 0),
  ...Object.values(p.roster).flatMap(f => f.cards)]);
const goldPouch = () => ({ kind: 'gold', gold: Math.floor(Math.random() * (LOOT.goldMax - LOOT.goldMin + 1)) + LOOT.goldMin });
function cardSlot(id) {
  const { name, rarity, pool, cost, type, text, attack, shield, targetRule } = BY_ID[id];
  return { kind: 'card', id, name, rarity, pool, cost, type, text, attack, shield, targetRule };
}
function deal(p, offer, exclude = []) {
  const odds = draftOdds(offer), have = ownedCards(p), slots = [];
  const floor = offer.difficulty === 'Nightmare' ? 1 : 0;
  for (let i = 0; i < LOOT.slots; i++) {
    const unowned = CARDS.filter(c => !have.has(c.id) && !slots.some(s => s.id === c.id));
    const special = !i && (offer.crate || offer.welcome || offer.path === 'fortified');
    if (!unowned.length || (!special && Math.random() >= LOOT.cardChance)) { slots.push(goldPouch()); continue; }
    if (!i && offer.welcome && offer.difficulty !== 'Nightmare' && !exclude.length && unowned.some(c => c.id === 'card_mel_vanguard_rush')) {
      slots.push(cardSlot('card_mel_vanguard_rush')); continue;
    }
    let roll = Math.random(), tier = 0;
    while (tier < 3 && (roll -= odds[tier]) >= 0) tier++;
    const lowest = !i && offer.crate ? 2 : floor;
    tier = Math.max(lowest, tier);
    // The rolled rarity first, then rarer-to-commoner below it, then above.
    const tiers = [tier, ...[2, 1, 0].filter(t => t < tier && t >= lowest), ...[1, 2, 3].filter(t => t > tier)];
    let pool = [];
    for (const t of tiers) if ((pool = unowned.filter(c => c.rarity === RARITIES[t])).length) break;
    if (!pool.length) { slots.push(goldPouch()); continue; }
    const filter = test => {
      const eligible = pool.filter(test);
      if (eligible.length) pool = eligible;
    };
    if (!i && offer.path === 'fortified') filter(c => c.type === 'Defense' || c.pool === 'char_healer' || c.type === 'Heal');
    if (i === 1) filter(c => p.squad.some(id => canEquip(id, c)));
    filter(c => !exclude.includes(c.id));
    slots.push(cardSlot(pick(pool).id));
  }
  return slots;
}

export function rerollDraft(p, payment) {
  const offer = p.pendingDraft;
  if (!offer || offer.selectedIndices.length || offer.rerolled || offer.hasWatchedAd || !['gold', 'ad'].includes(payment)) return false;
  if (payment === 'gold' && !spend(p, 'gold', REROLL_PRICE)) return false;
  offer.offeredCards = deal(p, offer, offer.offeredCards.filter(s => s.id).map(s => s.id));
  offer.rerolled = true;
  return true;
}
export function extraPicks(p) {
  const offer = p.pendingDraft;
  if (!offer || offer.hasWatchedAd) return false;
  offer.hasWatchedAd = true;
  offer.maxPicks = 3;
  offer.picksRemaining = 3 - offer.selectedIndices.length;
  return true;
}
export function claimDraft(p, index) {
  const o = p.pendingDraft;
  if (!o || !Number.isInteger(index) || !o.offeredCards[index]) return false;
  const picked = o.selectedIndices.indexOf(index);
  if (picked >= 0) o.selectedIndices.splice(picked, 1);
  else if (o.selectedIndices.length < o.maxPicks) o.selectedIndices.push(index);
  else return false;
  o.picksRemaining = o.maxPicks - o.selectedIndices.length;
  return true;
}
// Gold in the picked pouches, for the claim receipt.
export const pickedGold = offer => (offer?.selectedIndices || []).reduce((sum, i) => sum + (isGoldSlot(offer.offeredCards[i]) ? offer.offeredCards[i].gold : 0), 0);
export function proceed(p) {
  const offer = p.pendingDraft;
  if (!offer || offer.selectedIndices.length !== (offer.hasWatchedAd ? 3 : 1) ||
    new Set(offer.selectedIndices).size !== offer.selectedIndices.length ||
    !offer.selectedIndices.every(i => validSlot(offer.offeredCards[i]))) return null;
  for (const i of offer.selectedIndices) {
    const slot = offer.offeredCards[i];
    if (isGoldSlot(slot)) p.gold += slot.gold;
    else grant(p, slot.id);
  }
  if (offer.first && p.frontier === offer.level) {
    const {chapter, stage} = chapterOf(offer.level);
    p.frontier++;
    p.completedNodeIds.push(nodeId(chapter, stage, offer.path));
    p.unlockedNodeIds = [...new Set([...p.unlockedNodeIds, ...nextIds(chapter, stage, offer.path)])];
    if (stage === 4) p.unlockedNodeIds = p.unlockedNodeIds.filter(id => id !== nodeId(chapter, 4, offer.path === 'fortified' ? 'ambush' : 'fortified'));
  }
  p.pendingDraft = null;
  return Math.min(offer.level + 1, p.frontier);
}

function victoryGold({level,boss,elite,difficulty,path}) {
  return Math.round((90 + level * 15 + (boss ? 150 : elite ? 75 : 0)) * DifficultyMode[difficulty].gold * (path === 'fortified' ? 1.25 : 1));
}

export function reward(p, match, won, finalState, now = Date.now()) {
  if (match.debug || p.pendingDraft) return null;
  clock(p, now);
  // Reserves regenerate up to the end of the battle; the squad's HP comes from it.
  regenerate(p, now);
  const { level, boss, difficulty, path } = match;
  const node = nodeFor(level, path), record = p.stageRecords[node];
  // First clear: full gold × stars plus the card draft. A replay of a cleared
  // node pays half gold × stars and never a draft.
  const first = won && (level === p.frontier || !record?.completed), replay = won && !first, crate = first && boss;
  const stars = won ? starsEarned(finalState) : 0, previousStars = record?.bestStars || 0;
  const baseGold = won ? victoryGold(match) : 15;
  const gold = won ? Math.round(baseGold * (replay ? REPLAY_GOLD : 1) * STAR_GOLD[stars]) : baseGold;
  // v7: a replay that beats the stage's star record pays a one-time half-base
  // bonus. A record only rises, so 1★ → 2★ and later 2★ → 3★ each pay once.
  const starBonus = replay && previousStars >= 1 && stars > previousStars ? Math.round(baseGold * STAR_UPGRADE_BONUS) : 0;
  if (won) p.stageRecords[node] = { completed: true, bestStars: Math.max(previousStars, stars), lastStars: stars,
    clears: (record?.clears || 0) + 1, upgrades: (record?.upgrades || 0) + (starBonus ? 1 : 0) };
  const { chapter: ch, stage: st } = chapterOf(level);
  const xp = won ? stageXp(ch, st, difficulty, replay) : 0;
  const gems = crate ? 50 : 0;
  const trained = [], defeated = [], heroes = [];
  if (won) {
    p.wins++;
    p.season.wins++;
  }
  const welcome = first && level === 3;
  if (welcome) p.guide = false;
  for (const { hero } of match.squads[0]) {
    const f = p.roster[hero];
    const end = finalState?.fighters.find(unit => !unit.side && unit.hero === hero);
    if (end && (end.fell || end.hp <= 0)) {
      f.status = 'DEFEATED_COOLDOWN';
      f.currentHp = 0;
      f.cooldownUntilTimestamp = now + RECOVERY_MS;
      p.squad = p.squad.filter(id => id !== hero);
      defeated.push(hero);
    } else if (end) f.currentHp = end.hp;
    // The victory screen animates each bar from `from` to `to`.
    const fell = Boolean(end?.fell), gained = fell ? Math.round(xp / 2) : xp, from = { level: f.level, xp: f.xp || 0 };
    const levels = addXp(f, gained);
    if (levels) trained.push(HEROES[hero].name);
    if (won) heroes.push({ hero, gained, fell, levels, from, to: { level: f.level, xp: f.xp } });
  }
  p.gold += gold + starBonus + (welcome ? 500 : 0);
  p.gems += gems;
  for (const task of p.daily.tasks) {
    const amount = task.hero ? Number(won && match.squads[0].some(f => f.hero === task.hero))
      : task.id === 'boss' ? Number(boss && won) : match.stats?.[task.id] || 0;
    task.count = Math.min(task.goal, task.count + amount);
  }
  const loot = { gold, baseGold, stars, previousStars, newBest: stars > previousStars, starBonus, replay, node,
    gems, xp, trained, defeated, heroes, crate, welcome, won, level, difficulty, path, first, boss, title: match.title };
  if (first) p.pendingDraft = { ...loot, offeredCards: deal(p, loot), rerolled: false, selectedIndices: [], maxPicks: 1, picksRemaining: 1, hasWatchedAd: false };
  return p.pendingDraft || loot;
}

// Progression is local to this profile. A copy unlocks a card for all legal
// decks. Only additional copies can be spent in the Forge.
const DAY = 86_400_000;
export const PRICES = [150, 400, 1000, 2500];
export const REFRESH = { gold: 200, gems: 20, tokens: 1 };
export const PACKS = {
  recruit: { name: 'Recruit Pack', currency: 'gold', cost: 500, description: '3 cards · 1+ Unique' },
  tactician: { name: 'Vanguard Tactician Pack', currency: 'gems', cost: 150, description: '5 cards · 1+ Rare · 15% chance of a Majestic' },
  arsenal: { name: 'Majestic Arsenal Chest', currency: 'gems', cost: 500, description: '5 cards · 1 Majestic and 2 Rare guaranteed' },
};
export const trainingCost = fighter => 75 + fighter.level * 25;
export const unlockCost = (hero, currency) => HEROES[hero].gold / (currency === 'gems' ? 10 : 1);

function spend(p, currency, amount) {
  if (!['gold', 'gems', 'tokens'].includes(currency) || !Number.isFinite(amount) || amount < 0 || p[currency] < amount) return false;
  p[currency] -= amount;
  return true;
}
export function unlock(p, hero, currency) {
  if (p.roster[hero] || !HEROES[hero] || !['gold', 'gems'].includes(currency)) return false;
  if (!spend(p, currency, unlockCost(hero, currency))) return false;
  recruit(p, hero);
  return true;
}
export function train(p, hero) {
  const fighter = p.roster[hero];
  if (!fighter || !ready(p, hero) || fighter.level >= MAX_LEVEL || !spend(p, 'gold', trainingCost(fighter))) return false;
  regenerate(p);
  gainLevel(fighter);
  return true;
}
export function deploy(p, hero, slot) {
  if (!ready(p,hero) || !Number.isInteger(slot) || slot < 0 || slot > 2 || slot > p.squad.length) return false;
  const occupied = p.squad.indexOf(hero);
  if (occupied >= 0 && !p.squad[slot]) return false;
  if (occupied >= 0) p.squad[occupied] = p.squad[slot];
  p.squad[slot] = hero;
  return true;
}

// Pre-roll loot at departure. Reloading cannot reroll a mission and a closed
// tab needs no background timer: readiness is an absolute clock comparison.
export const EXPEDITIONS = [
  { name: 'Gate patrol', duration: 15, gold: 75, unique: .1 },
  { name: 'River watch', duration: 120, gold: 350, unique: .35 },
  { name: 'High pass', duration: 480, gold: 900, unique: .7 },
];
export function dispatch(p, hero, route, now = Date.now()) {
  const trip = EXPEDITIONS[route];
  if (!trip || !ready(p, hero) || p.squad.includes(hero)) return false;
  p.patrols[hero] = { route, until: now + trip.duration * 60000, card: randomCard(Math.random() < trip.unique ? 1 : 0) };
  return true;
}
export function collectPatrol(p, hero, now = Date.now()) {
  const trip = p.patrols[hero];
  if (!trip || trip.until > now) return null;
  const gold = EXPEDITIONS[trip.route].gold;
  delete p.patrols[hero];
  grant(p, trip.card);
  p.gold += gold;
  return { gold, card: trip.card };
}

function stock(period) {
  const offers = [];
  for (const rarity of [0, 1, Math.random() < .5 ? 0 : 1, 2, 2, 3]) {
    const pool = CARDS.filter(c => c.rarity === RARITIES[rarity] && !offers.some(o => o.id === c.id));
    offers.push({ id: pick(pool).id, gold: PRICES[rarity], gems: PRICES[rarity] / 25, sold: false });
  }
  return { period, until: (period + 1) * DAY / 2, offers };
}
function bounties(p, day) {
  const roster = Object.keys(p.roster), hero = roster[day % roster.length];
  const choices = [
    { id: 'combo', text: 'Play 6 fighter combos', goal: 6 },
    { id: 'shield', text: 'Raise 1,000 shield', goal: 1000 },
    { id: 'ko', text: 'Knock out 6 enemies', goal: 6 },
  ];
  const tasks = [
    { id: 'wins', text: `Win 3 duels with ${HEROES[hero].name}`, hero, goal: 3 },
    { id: 'crit', text: 'Land 5 critical hits', goal: 5 },
    p.frontier >= 10 && day % 2 ? { id: 'boss', text: 'Defeat a chapter boss', goal: 1 } : choices[day % 3],
  ].map(t => ({ ...t, count: 0, claimed: false }));
  return { day, until: (day + 1) * DAY, tasks, doubled: 0, usedAd: false };
}

// Fixed UTC half-day windows. Paid rerolls never push the next free window
// out. Check before purchases as well as on open, return and timer ticks.
export function clock(p, now = Date.now()) {
  const day = Math.floor(now / DAY), period = Math.floor(2 * now / DAY);
  let changed = recover(p, now);
  if (!p.daily || p.daily.day !== day) {
    p.streak = p.daily?.day === day - 1 ? Math.min(7, p.streak + 1) : 1;
    p.daily = bounties(p, day);
    changed = true;
  }
  if (!p.market || p.market.period !== period) { p.market = stock(period); changed = true; }
  if (!p.season || p.season.until <= now) {
    p.season = { until: now + DAY * 30, wins: 0, premium: false, claimed: [] };
    changed = true;
  }
  return changed;
}

export function purchaseCard(p, id, currency, now) {
  clock(p, now);
  const offer = p.market.offers.find(o => o.id === id);
  if (!offer || offer.sold || !['gold', 'gems'].includes(currency) || !offer[currency] || !spend(p, currency, offer[currency])) return false;
  offer.sold = true;
  grant(p, id);
  return true;
}
export function refresh(p, currency, now) {
  clock(p, now);
  if (currency === 'ad') {
    if (p.daily.usedAd) return false;
    p.daily.usedAd = true;
  } else if (!spend(p, currency, REFRESH[currency])) return false;
  p.market = stock(p.market.period);
  return true;
}
export function openPack(p, type) {
  const pack = PACKS[type];
  if (!pack || !spend(p, pack.currency, pack.cost)) return null;
  const rarities = type === 'arsenal' ? [3, 2, 2, 1, 1] : type === 'tactician' ? [2, 1, 1, 0, Math.random() < .15 ? 3 : 0] : [1, 0, 0];
  const result = rarities.map(randomCard);
  for (const id of result) grant(p, id);
  return result;
}

export const equipped = (p, id) => Object.values(p.roster).some(f => f.cards.includes(id));
export function starUp(p, id) {
  if (!equipped(p, id) || !(p.inventoryCards[id] > 1) || p.stars[id] >= 5) return false;
  p.inventoryCards[id]--;
  p.stars[id] = (p.stars[id] || 1) + 1;
  return true;
}
export function salvage(p, id) {
  if (!(p.inventoryCards[id] > 1)) return false;
  p.inventoryCards[id]--;
  p.gold += PRICES[RARITIES.indexOf(BY_ID[id].rarity)] / 5;
  return true;
}
export function fuse(p, copies) {
  if (copies.length !== 3 || !BY_ID[copies[0]]) return null;
  const tier = RARITIES.indexOf(BY_ID[copies[0]].rarity);
  if (tier === 3 || copies.some(id => BY_ID[id]?.rarity !== RARITIES[tier])) return null;
  const balances = { ...p.inventoryCards };
  for (const id of copies) {
    if (!(balances[id] > 1)) return null;
    balances[id]--;
  }
  p.inventoryCards = balances;
  const id = randomCard(tier + 1);
  grant(p, id);
  return id;
}

export const bountyGems = p => 10 + (p.streak - 1) * 2;
export function claimBounty(p, id, now) {
  clock(p, now);
  const task = p.daily.tasks.find(t => t.id === id);
  if (!task || task.claimed || task.count < task.goal) return false;
  task.claimed = true;
  p.gems += bountyGems(p);
  p.tokens++;
  return true;
}
export const MILESTONES = [
  { title: 'Clear Chapter 1', done: p => p.frontier >= 11 },
  { title: 'Collect 40 different cards', done: p => Object.keys(p.inventoryCards).length >= 40 },
  { title: 'Recruit every fighter', done: p => Object.keys(p.roster).length === ids.length },
];
export function claimMilestone(p, index) {
  if (p.achievements.includes(index) || !MILESTONES[index]?.done(p)) return false;
  p.achievements.push(index);
  p.gems += 30;
  return true;
}
export function doubleGold(p, loot, now) {
  clock(p, now);
  // Replay gold is strictly half × stars, so only a first clear can double.
  if (!loot?.won || loot.replay || loot.doubled || p.daily.doubled >= 5) return false;
  p.gold += loot.gold;
  p.daily.doubled++;
  loot.doubled = true;
  return true;
}

export const STYLES = {
  ronin: { name: 'Cyber-Ronin Swordsman', slot: 'swd' },
  royal: { name: 'Royal Guard Tank', slot: 'tnk' },
  starlit: { name: 'Starlit Archer', slot: 'arc' },
  comet: { name: 'Comet trails', slot: 'trail' },
  eclipse: { name: 'Eclipse courtyard', slot: 'arena' },
};
export const TRACK = [
  { wins: 1, free: { gold: 250 }, premium: { skin: 'ronin' } },
  { wins: 3, free: { gems: 30 }, premium: { gems: 150 } },
  { wins: 5, free: { gold: 500 }, premium: { skin: 'royal' } },
  { wins: 8, free: { gems: 50 }, premium: { gold: 2500 } },
  { wins: 12, free: { card: 'card_uni_grand_gambit' }, premium: { card: 'card_uni_phoenix_rebirth' } },
];
export const STORE = {
  bundle: { name: 'Starter Welcome Bundle', price: '1.99', hero: 'due', gold: 2000, gems: 300, card: 'card_uni_purify_elixir' },
  season: { name: 'Tactician’s Season Track', price: '9.99' },
  pouch: { name: 'Gem Pouch', price: '0.99', gems: 100 },
  box: { name: 'Gem Box', price: '4.99', gems: 550 },
  chest: { name: 'Gem Chest', price: '9.99', gems: 1200 },
  vault: { name: 'Gem Vault', price: '24.99', gems: 3200 },
  treasury: { name: 'Gem Treasury', price: '49.99', gems: 7000 },
  starlit: { name: STYLES.starlit.name, price: '4.99', skin: 'starlit' },
  comet: { name: STYLES.comet.name, price: '2.99', skin: 'comet' },
  eclipse: { name: STYLES.eclipse.name, price: '7.99', skin: 'eclipse' },
};
export function toggleStyle(p, id) {
  if (!p.cosmetics[id]) return;
  const key = STYLES[id].slot;
  p.skins[key] = p.skins[key] === id ? null : id;
}
function giveItems(p, item) {
  if (item.hero) recruit(p, item.hero);
  if (item.skin) { p.cosmetics[item.skin] = true; p.skins[STYLES[item.skin].slot] = item.skin; }
  if (item.card) grant(p, item.card);
  p.gold += item.gold || 0;
  p.gems += item.gems || 0;
}
export function offerFor(p, id) {
  if (!STORE[id]) return null;
  const offer = { ...STORE[id] };
  if (offer.skin && p.cosmetics[id] || id === 'season' && p.season.premium || id === 'bundle' && p.purchases[id]) return null;
  if (offer.gems && id !== 'bundle' && !p.purchases[id]) { offer.gems *= 2; offer.double = true; }
  return offer;
}
export function simulatePurchase(p, id, now) {
  clock(p, now);
  const item = offerFor(p, id);
  if (!item) return false;
  if (id === 'season') p.season.premium = true;
  giveItems(p, item);
  p.purchases[id] = true;
  return true;
}
export function claimTier(p, index, lane, now) {
  clock(p, now);
  const tier = TRACK[index], s = p.season, key = `${index}-${lane}`;
  if (!tier || s.wins < tier.wins || s.claimed.includes(key) || !(lane === 'free' || lane === 'premium' && s.premium)) return false;
  giveItems(p, tier[lane]);
  s.claimed.push(key);
  return true;
}
