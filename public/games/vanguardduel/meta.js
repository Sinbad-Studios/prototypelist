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
    stock: {}, stars: {}, wins: 0, rate: 1, tokens: 0, streak: 0,
    purchases: {}, skins: {}, cosmetics: {}, achievements: [], patrols: {} };
  for (const hero of starters) recruit(p, hero);
  return p;
}

export function load() {
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (Number.isSafeInteger(p?.frontier) && p.frontier >= 1 && p.squad.length === 3 && new Set(p.squad).size === 3 &&
      p.squad.every(h => validDeck(h, p.roster[h].cards))) return { ...newProfile(), ...p };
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
  const raid = boss && chapter % 5 === 0;
  const authoredRow = authored[level - 1];
  const dice = { rng: Math.imul(level, 97813) };
  const rivals = authoredRow?.[1] || shuffle(dice, ids.slice()).slice(0, 3);
  if (raid) rivals.splice(0, 3, 'tnk', 'xbow', rivals.find(h => h !== 'tnk' && h !== 'xbow'));
  const title = raid ? 'Siege Colossus' : authoredRow?.[0] || (boss ? `${HEROES[rivals[0]].name} Ascendant` :
    ['The Crossing', 'Broken Banners', 'The Rearguard', 'Last Watch'][stage - 1]);
  const mult = chapter > 2 ? statMultiplier(chapter, stage) : 1;
  const enemies = rivals.map((hero, i) => {
    const captain = boss && i === 0;
    const part = raid ? ['core', 'turret'][i] : undefined;
    const name = captain ? title : part === 'turret' ? 'Artillery Turret' : level === 1 ? 'Bandit' : HEROES[hero].name;
    let cards = starterDeck(hero);
    if (captain && captains[level]) cards = captains[level];
    else if (chapter === 2) cards = garrison[hero].map(key => `card_${key}`);
    else if (chapter > 2) cards = loadout(hero, chapter, captain, dice);
    return { hero, name, mult, cards, part, level: level <= 3 ? 1 : level,
      hpMult: (captain ? 1.5 : 1) * (authoredRow?.[2][i] ?? 1) };
  });
  const arena = ['Stone Bastion Courtyard', 'Ashen Foundry', 'Rain-Slicked Docks', 'Imperial Sanctum'][(chapter - 1) % 4];
  return { chapter, stage, title, level, enemies, arena, boss, raid, hazard: boss ? HAZARDS[(chapter - 1) % 3] : '' };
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
  clock(p);
  const { level, chapter, boss } = match;
  const first = won && level === p.frontier, crate = first && boss;
  const gold = won ? 90 + level * 15 + (boss ? 150 : 0) : 15;
  const xp = won ? 40 + level * 8 : 12;
  const gems = crate ? 50 : 0;
  const cards = [], trained = [];
  if (won) {
    p.wins++;
    p.season.wins++;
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
  for (const task of p.daily.tasks) {
    const amount = task.hero ? Number(won && match.squads[0].some(f => f.hero === task.hero))
      : task.id === 'boss' ? Number(boss && won) : match.stats?.[task.id] || 0;
    task.count = Math.min(task.goal, task.count + amount);
  }
  return { gold, gems, xp, cards, trained, crate, welcome, won };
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
  if (!fighter || !spend(p, 'gold', trainingCost(fighter))) return false;
  fighter.level++;
  return true;
}
export function deploy(p, hero, slot) {
  if (!p.roster[hero] || !p.squad[slot] || p.patrols[hero]) return false;
  const occupied = p.squad.indexOf(hero);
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
  if (!trip || !p.roster[hero] || p.squad.includes(hero) || p.patrols[hero]) return false;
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
    offers.push({ id: pick(pool).id, gold: PRICES[rarity], gems: rarity === 3 ? 100 : 0, sold: false });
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
    p.frontier >= 5 && day % 2 ? { id: 'boss', text: 'Defeat a chapter boss', goal: 1 } : choices[day % 3],
  ].map(t => ({ ...t, count: 0, claimed: false }));
  return { day, until: (day + 1) * DAY, tasks, doubled: 0, usedAd: false };
}

// Fixed UTC half-day windows. Paid rerolls never push the next free window
// out. Check before purchases as well as on open, return and timer ticks.
export function clock(p, now = Date.now()) {
  const day = Math.floor(now / DAY), period = Math.floor(2 * now / DAY);
  let changed = false;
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
  if (!equipped(p, id) || !(p.stock[id] > 1) || p.stars[id] >= 5) return false;
  p.stock[id]--;
  p.stars[id] = (p.stars[id] || 1) + 1;
  return true;
}
export function salvage(p, id) {
  if (!(p.stock[id] > 1)) return false;
  p.stock[id]--;
  p.gold += PRICES[RARITIES.indexOf(BY_ID[id].rarity)] / 5;
  return true;
}
export function fuse(p, copies) {
  if (copies.length !== 3 || !BY_ID[copies[0]]) return null;
  const tier = RARITIES.indexOf(BY_ID[copies[0]].rarity);
  if (tier === 3 || copies.some(id => BY_ID[id]?.rarity !== RARITIES[tier])) return null;
  const balances = { ...p.stock };
  for (const id of copies) {
    if (!(balances[id] > 1)) return null;
    balances[id]--;
  }
  p.stock = balances;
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
  { title: 'Clear Chapter 1', done: p => p.frontier >= 6 },
  { title: 'Collect 40 different cards', done: p => Object.keys(p.stock).length >= 40 },
  { title: 'Recruit every fighter', done: p => Object.keys(p.roster).length === 9 },
];
export function claimMilestone(p, index) {
  if (p.achievements.includes(index) || !MILESTONES[index]?.done(p)) return false;
  p.achievements.push(index);
  p.gems += 30;
  return true;
}
export function doubleGold(p, loot, now) {
  clock(p, now);
  if (!loot?.won || loot.doubled || p.daily.doubled >= 5) return false;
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
