import { BY_ID, CARDS, HEROES, RARITIES, canEquip, starterDeck, validDeck } from './cards.js';
import { HAZARDS, chapterOf, shuffle, statMultiplier } from './engine.js';

const SAVE_KEY = 'vanguardduel.v1';
const ids = Object.keys(HEROES);
const starters = ['tnk', 'swd', 'arc'];
const pick = (list, roll = Math.random()) => list[Math.floor(roll * list.length)];
const randomCard = rarity => pick(CARDS.filter(c => c.rarity === RARITIES[rarity])).id;

export function grant(p, id, count = 1) {
  p.stock[id] = (p.stock[id] || 0) + count;
}

export function recruit(p, hero) {
  if (!HEROES[hero] || p.roster[hero]) return;
  const cards = starterDeck(hero);
  p.roster[hero] = { cards, level: 1, xp: 0 };
  for (const id of cards) grant(p, id);
}

export function newProfile() {
  const p = { frontier: 1, guide: true, gold: 0, gems: 0, roster: {}, squad: [...starters],
    stock: {}, stars: {}, wins: 0, rate: 1, settings: {} };
  for (const hero of starters) recruit(p, hero);
  return p;
}

export function load() {
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (Number.isSafeInteger(p?.frontier) && p.frontier >= 1 && p.squad.length === 3 && new Set(p.squad).size === 3 &&
      p.squad.every(h => validDeck(h, p.roster[h].cards))) return p;
  } catch { /* Corrupt or unavailable storage: start a playable session. */ }
  return newProfile();
}

export function save(p) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(p)); return true; }
  catch { return false; }
}

export const builderOpen = p => !p.guide || p.frontier > 3;
export function equip(p, hero, slot, id) {
  if (!builderOpen(p) || !p.stock[id] || !p.roster[hero] || !canEquip(hero, BY_ID[id])) return false;
  const cards = p.roster[hero].cards.slice();
  cards[slot] = id;
  if (!validDeck(hero, cards)) return false;
  p.roster[hero].cards = cards;
  return true;
}

// A row fixes the lineup, encounter name and individual health tuning. The
// opening trio are short onboarding fights; by 1-5 the captain has full HP.
const authored = [
  ['Gate Ambush',           ['swd', 'arc'],        [.19, .19]],
  ['The Silent Knife',      ['asn', 'arc', 'spr'], [.29, .25, .22]],
  ['Outriders',             ['due', 'asn', 'swd'], [.43, .35, .37]],
  ['The Watch',             ['spr', 'swd', 'arc'], [.82, .78, .7]],
  ['Ironclad Warden Kael',  ['tnk', 'spr', 'arc'], [1, .54, .52]],
  ['Ember Patrol',          ['swd', 'xbow', 'mag'], [.84, .81, .85]],
  ['Smuggler’s Run',        ['asn', 'due', 'snp'], [.96, .9, .9]],
  ['The Bellows',           ['tnk', 'mag', 'due'], [.9, .9, .9]],
  ['Royal Escort',          ['spr', 'asn', 'snp'], [1, .95, .97]],
  ['Viper Queen Lyra',      ['asn', 'due', 'mag'], [1, .8, .8]],
];
const plans = {
  1: ['card_swd_pommel_bash', 'card_arc_quick_nock', 'card_swd_blade_flurry', 'card_rng_elevated_perch'],
  2: ['card_tnk_bulwark_slam', 'card_swd_blade_flurry', 'card_arc_quick_nock', 'card_rng_suppress_fire'],
  3: ['card_swd_pommel_bash', 'card_swd_blade_flurry', 'card_tnk_bulwark_slam', 'card_arc_quick_nock'],
};
const captains = {
  5: ['card_tnk_earthshatter', 'card_tnk_unyielding_fort', 'card_tnk_bulwark_slam', 'card_tnk_anvil_crush'],
  10: ['card_asn_phantom_guil', 'card_asn_nightfall_mass', 'card_asn_venom_edge', 'card_asn_serrated_flick'],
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

export function stageInfo(level) {
  const { chapter, stage } = chapterOf(level), boss = stage === 5;
  const authoredRow = authored[level - 1];
  const dice = { rng: Math.imul(level, 97813) };
  const rivals = authoredRow?.[1] || shuffle(dice, ids.slice()).slice(0, 3);
  const title = authoredRow?.[0] || (boss ? `${HEROES[rivals[0]].name} Ascendant` :
    ['The Crossing', 'Broken Banners', 'The Rearguard', 'Last Watch'][stage - 1]);
  const mult = chapter > 2 ? statMultiplier(chapter, stage) : 1;
  const enemies = rivals.map((hero, i) => {
    const captain = boss && i === 0;
    const name = captain ? title : level === 1 ? 'Bandit' : HEROES[hero].name;
    let cards = starterDeck(hero);
    if (captain && captains[level]) cards = captains[level];
    else if (chapter === 2) cards = garrison[hero].map(key => `card_${key}`);
    else if (chapter > 2) cards = loadout(hero, chapter, captain, dice);
    return { hero, name, mult, cards, level: level <= 3 ? 1 : level,
      hpMult: (captain ? 1.5 : 1) * (authoredRow?.[2][i] ?? 1) };
  });
  const arena = chapter % 2 ? 'Stone Bastion Courtyard' : 'Ashen Foundry';
  return { chapter, stage, title, level, enemies, arena, boss, hazard: boss ? HAZARDS[(chapter - 1) % 3] : '' };
}

export function encounter(p, level, seed, debug = false) {
  if (level < 1 || !Number.isSafeInteger(level) || (!debug && level > p.frontier)) throw new Error('Locked stage');
  const info = stageInfo(level);
  const guide = !debug && p.guide && level === p.frontier && level <= 3;
  const heroes = guide ? (level === 1 ? ['swd', 'arc'] : starters) : p.squad;
  const squad = heroes.map(hero => ({ hero, ...p.roster[hero], stars: p.stars }));
  return { ...info, seed, debug, guide, squads: [squad, info.enemies], opening: guide ? [plans[level]] : [] };
}

function rollDrop(chapter, boss) {
  const r = Math.random(), scale = 1 - 1 / chapter;
  if (boss && r < .05 + scale * .22) return 3;
  if (chapter >= 4 && r < .15 + scale * .3) return 2;
  if (chapter >= 2 && r < .35 + scale * .44) return 1;
  return 0;
}

export function reward(p, match, won) {
  if (match.debug) return null;
  const { level, chapter, boss } = match;
  const first = won && level === p.frontier, crate = first && boss;
  const gold = won ? 90 + level * 15 + (boss ? 150 : 0) : 15;
  const xp = won ? 40 + level * 8 : 12;
  const gems = crate ? 50 : 0;
  const cards = [], trained = [];
  if (won) {
    p.wins++;
    cards.push(randomCard(rollDrop(chapter, boss)));
    if (crate) cards.push(randomCard(Math.random() < .25 ? 3 : 2));
    if (first) p.frontier = level + 1;
  }
  const welcome = first && level === 3;
  if (welcome) { cards.push('card_mel_vanguard_rush'); p.guide = false; }
  for (const id of cards) grant(p, id);
  for (const { hero } of match.squads[0]) {
    const f = p.roster[hero];
    f.xp += xp;
    while (f.xp >= 90 + f.level * 10) {
      f.xp -= 90 + f.level * 10;
      f.level++;
      trained.push(HEROES[hero].name);
    }
  }
  p.gold += gold + (welcome ? 500 : 0);
  p.gems += gems;
  return { gold, gems, xp, cards, trained, crate, welcome };
}
