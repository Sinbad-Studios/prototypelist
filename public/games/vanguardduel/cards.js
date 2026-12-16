/*
 * Rules notes — rulings for the prototype
 *
 * - The original 120 table cards plus 8 Healer and 8 tactical cards.
 *   All printed ATK, including on Defense/Buff/Utility cards, is a real hit.
 *   Use §3.2's final equation: add the Skill term AFTER multipliers. Use the
 *   target's full speed for crit, not the speed difference in the prose.
 *   Crit bonuses are percentage points before the 2–65 clamp; guarantees
 *   bypass it. Flat attack changes precede class/signature/crit. Stars above
 *   one scale printed ATK/SHD, not fixed healing, counter or ally grants.
 *   Arcane Surge adds 20 per hit; even free non-attacks get a base hit.
 *   Scorching Floor is a 15 HP tick, not the 30 HP anti-heal Burn status.
 * - Iron Discipline blocks Fear (like Stun, lose the next attack; no card
 *   currently inflicts Fear). Frost Nova's Chill is a separate -15% speed.
 *   Armor Break reduces future shield gain, not HP resistance: Armor Reaver
 *   permanently takes 15% off (even through cleanse); Sunder takes 30% off
 *   for the next two rounds. Both stack, floored at zero. Showdown grants
 *   non-stacking +40% / half-shield pact, ending at either fighter's KO.
 * - Count the play round for ordinary durations. Initiative changes also get
 *   their stated number of future order checks. Stasis, Silence, Throat Slit
 *   (all cards of a Ranged owner) and Quiver start next round. Poison lasts
 *   until cleansed. Bleed defaults to 25 per play for two rounds; Barbed is
 *   two stacks of 20. Burn refreshes. Stun eats a whole attacking card; if
 *   the enemy already acted or queued no attack, its window is next round.
 *   Last Stand can't heal; each landed hit (even shielded or DoT) costs two
 *   ticks. The entering blow doesn't consume ticks. Phoenix checks after
 *   Sudden Death; simultaneous squad wipes count as a loss for the player.
 * - Defensive reactions, aggro, immunity and revives arm with shields even
 *   for slow units. Counters are fixed damage, respect shields and cannot
 *   recurse. Mana Shield banks half its own grant if the pool breaks.
 *   Fortress is spent last and carries its own remainder just one round.
 *   Reload and Camouflage last for a whole attack, Feint for one card.
 *   Shatter pays one ATK per two shield, rounding remaining damage down.
 * - Combo sizes include this card, per owner; Pommel Bash and Arcane Spark
 *   require another signature. 'First card' means first for its owner;
 *   Ricochet Coin means fastest acting fighter. Killzone counts committed
 *   attacks. Heavy Bolt's cost can only drop to zero inside a combo.
 *   Overcharge checks energy at simultaneous lock-in, costs its printed 1
 *   with no surcharge. Conduit credits on lock-in and exhausts that copy.
 *   Overdrive discounts the next (leftmost uncommitted) card, Quick Reload
 *   cycles the oldest, and Beacon burns one energy per cast, not per target.
 * - Single targets: filter Stealth, then Taunt > Lock > printed aim > lane;
 *   Retreat yields normal aggro to a healthier ally. Tracer can see through
 *   Stealth/Evade. 'Highest attack' = largest equipped attack. Multi-lane
 *   and area attacks ignore redirects. Random pairs are distinct; Fan can
 *   repeat. Fixed bursts stay on one target and stop at KO. Splash goes to
 *   the next living lane. Concussive swaps through cleanup. Ally targeting
 *   uses HP percentage (including self), enemies use absolute HP. Ward
 *   chooses at shield lock. Resurrection prefers the first fallen lane.
 *   Dawn heals each ally for half actual HP lost, excluding overkill.
 *   Buff theft/removal takes the oldest buff.
 *   Fallen owners' cards leave circulation; locked cards discard at cleanup.
 *   In a raid Focus replaces default lane aim, not explicit target rules.
 * - v4 cards (20). The spec's ALL_ENEMIES, SELF and SELF_AND_ALLIES are the
 *   all-foes, self and all-allies rules. Printed ATK on an ally-rule card
 *   (Titan's Citadel) hits the default front enemy. All ten ultimates are
 *   Majestic. 'High Noon: 12-Shot Symphony' keeps its printed name but fires
 *   the 6 shots its text describes, each rolling crit; only a kill retargets.
 *   Godslayer's guarantee needs a previous round with no cards from that
 *   Sniper, so it never applies in round 1. Siege-Engine's Vulnerable lasts
 *   2 rounds, like Siege Arbalest; Smoke Flare's slow lasts 1. Shadow
 *   Annihilation's Stealth lasts through next round. Supernova destroys
 *   energy once per cast, only if a hit landed. Seraphic Miracle cleanses
 *   before healing (so Burn cannot block it) and revives after, at 40%.
 *   Purifying Hymn chooses, cleanses and pays its energy at shield lock, to
 *   the team pool. Reflect and Iron Mirror return a share of the hit's full
 *   damage as a counter; Mirror waits until the next enemy hit. Phalanx
 *   moves half of each strike on the rear-lane ally (not DoTs or counters)
 *   to the Vanguard, shields first. Vanguard Pivot only steps forward, past
 *   an ally with a lower HP percentage, and the lanes stay swapped. Arcane
 *   Siphon Stone checks team energy at cleanup, per copy. Crimson Momentum
 *   refunds if its target is knocked out at any point this round. Phantom
 *   Step's extra strike needs queue position 2 or 3 for that fighter.
 */

export const HEROES = {};
function hero(id, name, role, range, hp, speed, skill, morale, gold) {
  HEROES[id] = { id, name, role, range, hp, speed, skill, morale, gold };
}
hero('swd', 'Swordsman',   'Vanguard',   'Melee',  430, 42, 40, 43, 0);
hero('arc', 'Archer',      'Marksman',   'Ranged', 330, 56, 42, 35, 0);
hero('tnk', 'Tank',        'Vanguard',   'Melee',  540, 28, 30, 47, 0);
hero('spr', 'Spearman',    'Vanguard',   'Melee',  450, 45, 44, 36, 1500);
hero('xbow','Crossbowman', 'Marksman',   'Ranged', 370, 40, 48, 40, 1500);
hero('due', 'Duelist',     'Skirmisher', 'Ranged', 350, 58, 36, 51, 2500);
hero('asn', 'Assassin',    'Skirmisher', 'Melee',  320, 61, 38, 46, 2500);
hero('snp', 'Sniper',      'Marksman',   'Ranged', 310, 49, 45, 55, 3500);
hero('mag', 'Mage',        'Arcane',     'Ranged', 340, 46, 54, 31, 3500);
hero('char_healer', 'Healer', 'Arcane', 'Ranged', 360, 48, 50, 38, 1500);
HEROES.char_healer.specialty = 'Support';

// Canonical rules live on the cards, shared by the resolver and every UI.
export const TargetRule = Object.freeze({
  front: 'TARGET_FRONT', lowest: 'TARGET_LOWEST_HP', fastest: 'TARGET_FASTEST', back: 'TARGET_REAR',
  middle: 'TARGET_MIDDLE', ally: 'ALLY_LOWEST_HP', allies: 'SELF_AND_ALLIES', self: 'SELF',
  line: 'TARGET_LINE', all: 'ALL_ENEMIES', random: 'TARGET_RANDOM', pair: 'TARGET_PAIR',
  shield: 'TARGET_SHIELD', attack: 'TARGET_ATTACK', bounce: 'TARGET_BOUNCE', revive: 'ALLY_REVIVE',
});
// Rules that choose friendly units. Printed ATK on such a card still hits
// the default front enemy.
export const ALLY_RULES = new Set([TargetRule.ally, TargetRule.allies, TargetRule.self, TargetRule.revive]);
// Badge text follows the v7 tags (Frontline, Lowest HP, Rear Enemy, ...).
// The third entry is the target phrase used in each card's action text.
export const targetLabels = {
  TARGET_FRONT: ['shield', 'Frontline', 'the Frontline enemy'], TARGET_LOWEST_HP: ['heart', 'Lowest HP', 'the lowest-HP enemy'],
  TARGET_FASTEST: ['speed', 'Fastest', 'the fastest enemy'], TARGET_REAR: ['fast', 'Rear Enemy', 'the rearmost enemy'],
  TARGET_MIDDLE: ['eye', 'Middle Enemy', 'the Middle enemy'], ALLY_LOWEST_HP: ['plus', 'Lowest HP Ally', 'the lowest-HP ally'],
  SELF_AND_ALLIES: ['heart', 'All Allies', 'every ally'], SELF: ['squad', 'Self', 'themselves'], ALLY_REVIVE: ['plus', 'Revive', 'a fallen ally'],
  TARGET_LINE: ['fast', 'Front + Middle', 'the Frontline enemy and the lane behind'], ALL_ENEMIES: ['starburst', 'All Enemies', 'every enemy'],
  TARGET_RANDOM: ['star', 'Random', 'random enemies'], TARGET_PAIR: ['starburst', 'Two Enemies', 'two random enemies'],
  TARGET_SHIELD: ['shield', 'Top Shield', 'the enemy with the most shield'], TARGET_ATTACK: ['atk', 'Top ATK', 'the enemy with the highest attack'],
  TARGET_BOUNCE: ['undo', 'Bounce', 'the Frontline enemy, then a random rear enemy'],
};

export const RARITIES = ['Common', 'Unique', 'Rare', 'Majestic'];
const [C, U, R, M] = RARITIES;
const A = 'Attack', D = 'Defense', B = 'Buff', H = 'Debuff', T = 'Utility';
export const CARDS = [];
export const BY_ID = {};
export const poolName = pool => HEROES[pool] ? HEROES[pool].name + ' only'
  : ['Melee', 'Ranged'].includes(pool) ? `All ${pool}` : pool;

export function canEquip(heroId, card) {
  const h = HEROES[heroId];
  return !!h && !!card && (card.pool === heroId || card.pool === h.range || card.pool === h.role ||
    card.pool === 'Universal' || (card.pool === 'Marksman & Arcane' && ['Marksman', 'Arcane'].includes(h.role)));
}

export function validDeck(heroId, ids) {
  return ids?.length === 4 && new Set(ids).size === 4 && ids.every(id => canEquip(heroId, BY_ID[id]));
}

// v8.2: a hero must reach this level to equip a card of each rarity.
export const REQUIRED_LEVEL = Object.freeze({ Common: 1, Unique: 3, Rare: 6, Majestic: 10 });
export const requiredLevel = card => REQUIRED_LEVEL[card?.rarity] ?? 1;

// Two signature commons plus two legal openers, including an attack for support heroes.
// Later signature commons (v8.2 Bastion Challenge) are not starters.
export function starterDeck(heroId) {
  const signature = CARDS.filter(c => c.pool === heroId && c.rarity === C).slice(0, 2).map(c => c.id);
  return signature.concat(HEROES[heroId].range === 'Melee'
    ? ['card_mel_shoulder_check', 'card_mel_pommel_feint']
    : ['card_rng_elevated_perch', 'card_rng_suppress_fire']);
}

// The engine supplies one short-lived context per card. Guard runs at lock-in,
// power per hit, hit on contact and finish once after the final hit (or cast).
function group(prefix, pool = prefix) {
  return (key, name, rarity, cost, attack, shield, type, text, effects = {}) => {
    const id = `card_${prefix}_${key}`;
    const targetRule = TargetRule[effects.aim || (attack ? 'front' : 'self')];
    const card = { id, name, pool, rarity, cost, energy_cost: cost, attack, shield, type, targetRule, text, ...effects };
    CARDS.push(card);
    BY_ID[id] = card;
  };
}

const debuff = (kind, turns, value) => ({ hit: x => x.give(x.target, kind, turns, value) });
const buff = (kind, turns, value) => ({ finish: x => x.give(x.user, kind, turns, value) });
const guard = kind => ({ guard: x => x.give(x.user, kind, 1) });
const heal = amount => ({ finish: x => x.heal(x.user, amount) });
const delayed = kind => ({ hit: x => x.give(x.target, kind, 1, 1, true) });

const swd = group('swd');
swd('pommel_bash', 'Pommel Bash', C, 1, 95, 40, A, 'Pair with another Swordsman card to inflict Weak for 1 round.', {
  hit: x => { if (x.paired) x.give(x.target, 'Weak', 1, 20); },
});
swd('blade_flurry', 'Blade Flurry', C, 0, 35, 15, A, 'Hit twice. With Attack Up, add 15 to each hit.', {
  hits: 2, power: x => ({ extra: x.has(x.user, 'Attack Up') ? 15 : 0 }),
});
swd('riposte_stance', 'Riposte Stance', U, 1, 40, 85, D, 'Counter for 65 when your shield breaks this round.', guard('Riposte'));
swd('deflect_guard', 'Deflect Guard', U, 1, 30, 95, D, 'Reflect 40% of damage absorbed by your shield.', guard('Deflect'));
swd('crimson_cleave', 'Crimson Cleave', R, 1, 115, 25, A, 'Bleed: 25 HP per card played for 2 rounds.', debuff('Bleed', 2, 25));
swd('blade_tempest', 'Blade Tempest', R, 1, 80, 35, A, 'Bleed the front enemy and hit the next lane for 45.', {
  aim: 'line', splash: 45, hit: x => { if (x.primary) x.give(x.target, 'Bleed', 2, 25); },
});
swd('lionheart_exec', 'Lionheart Execution', M, 2, 150, 40, A, '+35% damage against targets below half HP. Heal 40 on a kill.', {
  power: x => ({ mult: x.target.hp * 2 < x.target.maxHp ? 1.35 : 1 }),
  finish: x => { if (x.kills) x.heal(x.user, 40); },
});
swd('sovereign_oath', 'Sovereign Oath', M, 1, 0, 70, B, 'Cleanse all debuffs. Gain 20% Attack and Speed for 2 rounds.', {
  finish(x) { x.cleanse(); x.give(x.user, 'Attack Up', 2, 20); x.give(x.user, 'Speed Up', 2, 20); },
});

const arc = group('arc');
arc('quick_nock', 'Quick Nock', C, 0, 45, 15, A, 'Combo: gain 20% Speed for 1 round.', {
  finish: x => { if (x.combo >= 2) x.give(x.user, 'Speed Up', 1, 20); },
});
arc('wind_step', 'Wind Step', C, 0, 0, 35, B, 'Gain 25% Speed for 1 round.', buff('Speed Up', 1, 25));
arc('hamstring_shot', 'Hamstring Shot', U, 1, 95, 30, A, 'Reduce Speed by 20% for 2 rounds.', debuff('Speed Down', 2, 20));
arc('barbed_arrow', 'Barbed Arrow', U, 1, 90, 20, A, 'Inflict 2 Bleeds of 20 per card for 2 rounds.', {
  hit(x) { x.give(x.target, 'Bleed', 2, 20); x.give(x.target, 'Bleed', 2, 20); },
});
arc('pinpoint_volley', 'Pinpoint Volley', R, 1, 110, 20, A, 'Target the fastest enemy.', { aim: 'fastest' });
arc('ricochet_shot', 'Ricochet Shot', R, 1, 85, 25, A, 'Hit the front, then a random rear enemy for 65.', { aim: 'bounce', splash: 65 });
arc('arrow_storm', 'Arrow Storm', M, 2, 75, 30, A, 'Hit all. Draw 1 if you hit at least 2 enemies.', {
  aim: 'all', finish: x => { if (x.landed >= 2) x.draw(1); },
});
arc('gale_quiver', 'Gale-Wind Quiver', M, 1, 50, 30, B, 'Next 2 rounds: Archer cards costing 0–1 get +30 ATK and draw 1 on crit.', {
  finish: x => x.give(x.user, 'Quiver', 2, 30, true),
});

const tnk = group('tnk');
tnk('bulwark_slam', 'Bulwark Slam', C, 1, 60, 85, D, 'Raise a shield and strike the front enemy.');
tnk('brace_impact', 'Brace for Impact', C, 0, 0, 55, D, 'Halve incoming crit damage this round.', guard('Brace'));
tnk('iron_provocation', 'Iron Provocation', U, 1, 20, 110, D, 'Taunt single-target attacks for 1 round.', guard('Taunt'));
tnk('shield_wall_aura', 'Shield Wall Aura', U, 1, 0, 80, D, 'Give adjacent allies 45 shield.', {
  guard: x => x.adjacent(x.user).forEach(f => x.protect(f, 45)),
});
tnk('kinetic_bastion', 'Kinetic Bastion', R, 1, 0, 105, D, 'Gain 1 energy if your shield takes at least 2 hits.', guard('Kinetic'));
tnk('anvil_crush', 'Anvil Crush', R, 1, 95, 60, A, 'Add half your remaining shield to ATK.', {
  power: x => ({ extra: x.user.shield * .5 }),
});
tnk('earthshatter', 'Earthshatter Aegis', M, 2, 90, 120, D, 'Stun if first in this fighter’s queue.', {
  hit: x => { if (x.first) x.give(x.target, 'Stun', 1); },
});
tnk('unyielding_fort', 'Unyielding Fortress', M, 2, 0, 150, D, 'Carry the rest of this shield into the next round.', {
  guard: x => { x.user.carry += x.grant; },
});

const spr = group('spr');
spr('phalanx_thrust', 'Phalanx Thrust', C, 1, 100, 35, A, 'Gain 20 more shield beside a midline ally.', {
  guard: x => { if (x.adjacent(x.user).some(f => f.slot === 1)) x.protect(x.user, 20); },
});
spr('sweeping_haft', 'Sweeping Haft', C, 0, 40, 25, H, 'Reduce Speed by 15% for 1 round.', debuff('Speed Down', 1, 15));
spr('pike_wall', 'Pike Wall', U, 1, 75, 70, D, 'Add 40 damage against faster enemies.', {
  power: x => ({ extra: x.speed(x.target) > x.speed(x.user) ? 40 : 0 }),
});
spr('brace_pike', 'Brace Pike', U, 1, 65, 75, D, 'Counter Melee for 80 before their hit lands.', guard('Brace Pike'));
spr('skewer_line', 'Skewer Line', R, 1, 85, 25, A, 'Splash 50% damage into the lane behind.', { aim: 'line', splash: 42.5 });
spr('armor_reaver', 'Armor Reaver', R, 1, 105, 30, A, 'Permanently reduce shield gain by 15%.', debuff('Armor Break', Infinity, 15));
spr('dragon_fang', 'Dragon Fang Impale', M, 2, 145, 30, A, 'Bypass all shield.', { pierce: true });
spr('valkyrie_descent', 'Valkyrie Descent', M, 2, 130, 45, A, 'Destroy the highest shield, then deal damage.', { aim: 'shield', strip: Infinity });

const xbow = group('xbow');
xbow('heavy_bolt', 'Heavy Bolt', C, 1, 115, 20, A, 'A discount to zero requires a combo.', { discountCombo: true });
xbow('caltrop_toss', 'Caltrop Toss', C, 0, 25, 30, H, 'Target takes 20 per Melee attack this round.', debuff('Caltrops', 1, 20));
xbow('reload_brace', 'Reload & Brace', U, 0, 0, 55, B, 'Gain 20% Attack for your next attack this round.', buff('Reload', 1, 20));
xbow('incendiary', 'Incendiary Bolt', U, 1, 95, 20, A, 'Burn for 30 per round and prevent healing for 2 rounds.', debuff('Burn', 2, 30));
xbow('shatter_quarrel', 'Shatter Quarrel', R, 1, 105, 30, A, 'Deal double damage to shield.', { shatter: true });
xbow('concussive', 'Concussive Blast', R, 1, 90, 40, H, 'Swap the enemy with the next lane this round.', { hit: x => x.pushBack() });
xbow('siege_arbalest', 'Siege Arbalest', M, 2, 165, 15, A, 'Inflict Vulnerable: take 25% more damage for 2 rounds.', debuff('Vulnerable', 2, 25));
xbow('repeating_mech', 'Repeating Mechanism', M, 2, 70, 20, A, 'Hit 3 times. Strip 15 shield before each hit.', { hits: 3, strip: 15 });

const due = group('due');
due('hair_trigger', 'Hair Trigger', C, 0, 40, 10, A, 'Gain 1 energy on crit.', { finish: x => { if (x.crits) x.energy(1); } });
due('fan_hammer', 'Fan the Hammer', C, 1, 35, 15, A, 'Split 3 hits randomly among living enemies.', { aim: 'random', hits: 3 });
due('twin_tap', 'Twin Tap', U, 1, 55, 25, A, 'Hit twice. Roll each crit separately.', { hits: 2 });
due('smoke_bomb', 'Smoke Bomb', U, 0, 0, 45, D, 'Hide from single attacks for 1 round unless alone.', guard('Stealth'));
due('pistol_whip', 'Pistol Whip & Roll', R, 1, 85, 60, D, 'Evade the next single Ranged attack.', {
  guard: x => x.give(x.user, 'Evade', Infinity),
});
due('ricochet_coin', 'Ricochet Coin', R, 1, 100, 25, A, 'Act first to guarantee a crit. Otherwise gain 1 energy.', {
  power: x => ({ forced: x.leader }), finish: x => { if (!x.leader) x.energy(1); },
});
due('bullet_ballet', 'Bullet Ballet', M, 2, 130, 20, A, 'Target lowest HP. Refund 2 energy on a kill.', {
  aim: 'lowest', finish: x => { if (x.kills) x.energy(2); },
});
due('showdown_noon', 'Showdown at Noon', M, 1, 120, 30, A, 'Both gain 40% Attack and half shield gain until one falls.', { hit: x => x.duel() });

const asn = group('asn');
asn('venom_edge', 'Venom Edge', C, 1, 90, 20, A, 'Inflict 2 Poison. Each stack drains 15 HP per round.', debuff('Poison', Infinity, 2));
asn('serrated_flick', 'Serrated Flick', C, 0, 40, 10, A, 'Bleed a poisoned enemy.', {
  hit: x => { if (x.has(x.target, 'Poison')) x.give(x.target, 'Bleed', 2, 25); },
});
asn('shadow_step', 'Shadow Step', U, 1, 100, 15, A, 'Bypass the front to hit the backline.', { aim: 'back' });
asn('crippling_toxin', 'Crippling Toxin', U, 1, 85, 20, H, 'Inflict 2 Poison and halve Skill for 2 rounds.', {
  hit(x) { x.give(x.target, 'Poison', Infinity, 2); x.give(x.target, 'Skill Down', 2, 50); },
});
asn('throat_slit', 'Throat Slit', R, 1, 115, 10, A, 'Combo: lock Ranged cards next round.', {
  hit: x => { if (x.combo >= 2) x.give(x.target, 'Disarm', 1, 1, true); },
});
asn('cloak_dagger', 'Cloak & Dagger', R, 1, 95, 50, T, 'Steal one enemy buff.', { hit: x => x.dispel(true) });
asn('phantom_guil', 'Phantom Guillotine', M, 2, 140, 0, A, 'Target lowest HP. Guaranteed crit in a 3+ combo.', {
  aim: 'lowest', power: x => ({ forced: x.combo >= 3 }),
});
asn('nightfall_mass', 'Nightfall Massacre', M, 2, 110, 0, A, 'Repeat once against Poison or Bleed.', {
  repeat: x => x.has(x.target, 'Poison') || x.has(x.target, 'Bleed'),
});

const snp = group('snp');
snp('laser_sight', 'Laser Sight', C, 0, 20, 20, B, 'Target Lock: focus allies on this enemy this round.', debuff('Target Lock', 1));
snp('ghillie_camo', 'Ghillie Camouflage', C, 0, 0, 40, D, 'Gain 20% crit chance on the next attack.', buff('Camouflage', Infinity, 20));
snp('chambered_rnd', 'Chambered Round', U, 1, 120, 10, A, '+35% crit if you lost no HP last round.', {
  power: x => ({ crit: x.user.hurtLast ? 0 : 35 }),
});
snp('hollow_point', 'Hollow-Point Round', U, 1, 115, 10, A, 'Add 45 against unshielded enemies.', {
  power: x => ({ extra: x.target.shield ? 0 : 45 }),
});
snp('high_caliber', 'High-Caliber Piercer', R, 1, 110, 15, A, 'Target the enemy with the highest Attack.', { aim: 'attack' });
snp('suppressor_shot', 'Suppressor Shot', R, 1, 100, 30, H, 'Ignore reactions and prevent Buff cards next round.', {
  quiet: true, ...delayed('Silence'),
});
snp('one_shot', 'One Shot, One Kill', M, 2, 175, 0, A, 'Guaranteed crit on Target Lock or Vulnerable.', {
  power: x => ({ forced: x.has(x.target, 'Target Lock') || x.has(x.target, 'Vulnerable') }),
});
snp('orbital_spotter', 'Orbital Spotter', M, 1, 60, 25, B, 'Hit one. Mark all with Target Lock and Vulnerable for 1 round.', {
  hit: x => x.enemies().forEach(f => { x.give(f, 'Target Lock', 1); x.give(f, 'Vulnerable', 1, 25); }),
});

const mag = group('mag');
mag('arcane_spark', 'Arcane Spark', C, 0, 35, 20, B, 'Pair with another Mage card to draw 1.', {
  finish: x => { if (x.paired) x.draw(1); },
});
mag('mana_shield', 'Mana Shield', C, 1, 20, 95, D, 'If shield breaks, add half its grant to your next spell.', {
  guard: x => x.give(x.user, 'Mana Shield', 1, x.grant / 2),
});
mag('mana_siphon', 'Mana Siphon', U, 1, 80, 35, H, 'Steal 1 unspent energy.', {
  hit: x => { if (x.reserve()) { x.drain(1); x.energy(1); } },
});
mag('chain_lightning', 'Chain Lightning', U, 1, 75, 20, A, 'Arc to two other targets for 50 each.', { aim: 'all', splash: 50 });
mag('frost_nova', 'Frost Nova', R, 1, 70, 45, A, 'Hit all. Chill: −15% Speed for 1 round.', { aim: 'all', ...debuff('Chill', 1, 15) });
mag('temporal_stasis', 'Temporal Stasis', R, 1, 50, 40, H, 'Force the target to act last next round.', delayed('Stasis'));
mag('cataclysm', 'Cataclysm Meteor', M, 2, 135, 20, A, 'Splash 65 to all others. Remove a buff from each hit.', {
  aim: 'all', splash: 65, hit: x => x.dispel(false),
});
mag('singularity', 'Arcane Singularity', M, 2, 115, 35, A, 'Hit all. Add 25 per unspent enemy energy.', {
  aim: 'all', power: x => ({ extra: 25 * x.reserve() }),
});

const mel = group('mel', 'Melee');
mel('vanguard_rush', 'Vanguard Rush', C, 1, 105, 30, A, 'Deal 15% more from the front.', { power: x => ({ mult: x.user.slot === 0 ? 1.15 : 1 }) });
mel('iron_guard', 'Iron Guard', C, 1, 30, 90, D, 'Guard and strike.');
mel('pommel_feint', 'Pommel Feint', C, 0, 45, 20, A, '+15% crit on your next card.', buff('Feint', Infinity, 15));
mel('shoulder_check', 'Shoulder Check', C, 1, 85, 55, D, 'Raise a shield and strike.');
mel('sunder_armor', 'Sunder Armor', U, 1, 90, 35, H, 'Reduce shield gain by 30% for 2 rounds.', debuff('Armor Break', 2, 30));
mel('second_wind', 'Second Wind', U, 1, 0, 60, B, 'Heal yourself for 55.', heal(55));
mel('blood_for_blood', 'Blood for Blood', U, 1, 110, 0, A, 'Pay 30 HP. Start below half HP for 145 ATK.', {
  sacrifice: 30, power: x => ({ extra: x.lowBefore ? 35 : 0 }),
});
mel('iron_discipline', 'Iron Discipline', U, 1, 35, 85, B, 'Immune to Stun and Fear for 2 rounds.', {
  guard(x) { x.remove(x.user, 'Stun', 'Fear'); x.give(x.user, 'Discipline', 2); },
});
mel('bloodlust', 'Bloodlust Frenzy', R, 1, 110, 15, B, 'Break a shield for 20% Attack Up for 2 rounds.', {
  hit: x => { if (x.broke) x.give(x.user, 'Attack Up', 2, 20); },
});
mel('unstoppable', 'Unstoppable Charge', R, 1, 100, 40, A, 'Ignore Taunt and Target Lock. +25% crit.', { direct: true, power: () => ({ crit: 25 }) });
mel('exec_momentum', "Executioner's Momentum", R, 1, 105, 30, A, 'Draw 2 on a kill.', { finish: x => { if (x.kills) x.draw(2); } });
mel('warlord_cleaver', "Warlord's Cleaver", M, 2, 145, 50, A, 'Give all allies 20% Attack for 1 round.', {
  finish: x => x.allies().forEach(f => x.give(f, 'Attack Up', 1, 20)),
});
mel('immortal_resolve', 'Immortal Resolve', M, 1, 0, 80, B, 'Enter Last Stand this round with 2 extra ticks.', guard('Resolve'));
mel('juggernaut_slam', 'Juggernaut Slam', M, 2, 140, 70, A, 'Inflict Weak on enemies adjacent to your target.', {
  hit: x => x.adjacent(x.target).forEach(f => x.give(f, 'Weak', 1, 20)),
});

const rng = group('rng', 'Ranged');
rng('suppress_fire', 'Suppressing Fire', C, 1, 95, 35, A, 'Reduce Speed by 15% for 1 round.', debuff('Speed Down', 1, 15));
rng('tactical_retreat', 'Tactical Retreat', C, 1, 25, 85, D, 'Yield aggro to a healthier ally.', guard('Retreat'));
rng('quick_reload', 'Quick Reload', C, 0, 20, 25, T, 'Cycle one card from hand into the deck. Draw 1.', { finish: x => x.cycle() });
rng('elevated_perch', 'Elevated Perch', C, 1, 95, 40, A, '+15% Attack in the back lane.', { power: x => ({ mult: x.user.slot === 2 ? 1.15 : 1 }) });
rng('overwatch', 'Overwatch', U, 1, 90, 40, B, 'Deal 25% more if you act before your target.', { power: x => ({ mult: x.before() ? 1.25 : 1 }) });
rng('steady_breath', 'Steady Breathing', U, 0, 0, 30, B, 'Gain 25% crit and 20% Skill for 1 round.', {
  finish(x) { x.give(x.user, 'Morale Up', 1, 25); x.give(x.user, 'Skill Up', 1, 20); },
});
rng('tracer_rounds', 'Tracer Rounds', U, 1, 85, 30, H, 'Strip Evade and Stealth.', { tracer: true, hit: x => x.remove(x.target, 'Evade', 'Stealth') });
rng('pinning_fire', 'Pinning Fire', U, 1, 90, 35, H, 'Block Speed Up for 2 rounds.', debuff('Pinned', 2));
rng('volley_barrage', 'Volley Barrage', R, 1, 60, 20, A, 'Hit two random enemies.', { aim: 'pair' });
rng('crippling_aim', 'Crippling Aim', R, 1, 100, 30, H, 'Inflict Weak for 2 rounds.', debuff('Weak', 2, 20));
rng('killzone', 'Killzone Crossfire', R, 1, 95, 25, A, '+35 if another Ranged ally played an Attack.', { power: x => ({ extra: x.support ? 35 : 0 }) });
rng('deadeye_proto', 'Deadeye Protocol', M, 2, 135, 25, A, 'Ignore Evade and shield. Guaranteed crit as your first card.', {
  pierce: true, accurate: true, power: x => ({ forced: x.first }),
});
rng('artillery_beacon', 'Artillery Beacon', M, 2, 95, 40, A, 'Hit all. Destroy 1 enemy energy on contact.', {
  aim: 'all', finish: x => { if (x.landed) x.drain(1); },
});
rng('hellfire_salvo', 'Hellfire Salvo', M, 2, 125, 30, A, 'Hit the front. Burn the whole squad for 2 rounds.', {
  hit: x => x.enemies().forEach(f => x.give(f, 'Burn', 2, 30)),
});

const vgd = group('cls', 'Vanguard');
vgd('fortify_line', 'Fortify Line', U, 1, 40, 95, D, 'Allies take 25% less area damage this round.', {
  guard: x => x.allies().forEach(f => x.give(f, 'Fortified', 1)),
});
vgd('phalanx_cmd', 'Phalanx Command', R, 1, 80, 65, B, 'Give other Vanguard allies 30 shield.', {
  guard: x => x.allies().filter(f => f !== x.user && f.role === 'Vanguard').forEach(f => x.protect(f, 30)),
});
const skm = group('cls', 'Skirmisher');
skm('shadow_ambush', 'Shadow Ambush', U, 1, 100, 20, A, '+30% crit against enemies yet to act.', { power: x => ({ crit: x.before() ? 30 : 0 }) });
skm('acrobatic_ev', 'Acrobatic Evasion', R, 1, 65, 70, D, 'Gain 25% Speed for 1 round.', buff('Speed Up', 1, 25));
const focus = group('cls', 'Marksman & Arcane');
focus('ballistic_foc', 'Ballistic Focus', U, 1, 105, 20, A, 'Gain 25% Skill for the rest of the round.', buff('Skill Up', 1, 25));
focus('overcharge', 'Overcharge Core', R, 1, 120, 15, A, 'Start with 3+ energy for 30% more damage at no extra cost.', {
  power: x => ({ mult: x.budget >= 3 ? 1.3 : 1 }),
});

const uni = group('uni', 'Universal');
uni('adrenaline', 'Adrenaline Surge', C, 0, 0, 20, B, 'Gain 1 energy in a 3+ combo.', { finish: x => { if (x.combo >= 3) x.energy(1); } });
uni('field_bandage', 'Field Bandage', C, 1, 0, 45, B, 'Heal the lowest-HP ally for 50.', {
  aim: 'ally', finish: x => x.heal(x.weakest(), 50),
});
uni('tactical_brace', 'Tactical Brace', C, 0, 0, 45, D, 'Raise a shield.');
uni('combat_ration', 'Combat Ration', C, 1, 0, 40, B, 'Heal yourself for 45.', heal(45));
uni('tactical_feint', 'Tactical Feint', U, 0, 30, 30, T, 'Draw 1 card.', { finish: x => x.draw(1) });
uni('battle_cry', 'Battle Cry', U, 1, 40, 50, B, 'Gain 15% Speed and Attack for 2 rounds.', {
  finish(x) { x.give(x.user, 'Speed Up', 2, 15); x.give(x.user, 'Attack Up', 2, 15); },
});
uni('war_banner', 'War Banner', U, 1, 30, 45, B, 'All allies gain 15% crit for 2 rounds.', {
  finish: x => x.allies().forEach(f => x.give(f, 'Morale Up', 2, 15)),
});
uni('purify_elixir', 'Purify Elixir', R, 1, 0, 65, B, 'Cleanse all debuffs.', { finish: x => x.cleanse() });
uni('energy_conduit', 'Energy Conduit', R, 0, 0, 15, T, 'Gain 1 energy immediately. Exhaust this copy.', { credit: 1, exhaust: true });
uni('sabotage_sup', 'Sabotage Supply', R, 1, 75, 35, H, 'Force a random enemy discard.', { hit: x => x.discard() });
uni('overdrive', 'Tactical Overdrive', R, 1, 60, 50, T, 'Reduce the cost of the next card in hand by 1.', { finish: x => x.discount() });
uni('grand_gambit', "Grandmaster's Gambit", M, 1, 70, 70, T, 'Draw 2, gain 1 energy and 25% Speed for 1 round.', {
  finish(x) { x.draw(2); x.energy(1); x.give(x.user, 'Speed Up', 1, 25); },
});
uni('phoenix_rebirth', 'Phoenix Rebirth', M, 2, 0, 100, B, 'Once per battle, revive at round end with 35% HP if defeated this round.', guard('Phoenix'));
uni('aegis_ascend', 'Aegis of Ascension', M, 2, 80, 110, B, 'Heal all allies for 60. Gain 1 energy next round.', {
  finish(x) { x.allies().forEach(f => x.heal(f, 60)); x.nextEnergy(); },
});

const hlr = group('hlr', 'char_healer');
hlr('mending_pulse', 'Mending Pulse', C, 1, 0, 45, 'Heal', 'Heal the ally with the lowest HP percentage for 85.', {
  aim: 'ally', healing: 85, finish: x => x.heal(x.weakest(), 85),
});
hlr('radiant_bolt', 'Radiant Bolt', C, 1, 90, 25, A, 'Heal the ally with the lowest HP percentage for 30.', {
  healing: 30, finish: x => x.heal(x.weakest(), 30),
});
hlr('soothing_mist', 'Soothing Mist', U, 1, 0, 40, 'Heal', 'Heal each living ally for 50 and clear one stack of Bleed or Poison.', {
  aim: 'allies', healing: 50,
  finish(x) { for (const f of x.allies()) { x.cleanseStack(f); x.heal(f, 50); } },
});
hlr('judgement_beam', 'Judgement Beam', U, 1, 105, 20, A, 'On a kill, heal all living allies for 60.', {
  aim: 'lowest', finish: x => { if (x.kills) x.healSquad(60); },
});
hlr('sanctuary_ward', 'Sanctuary Ward', R, 1, 0, 80, B, 'Shield the weakest ally. Regenerate 45 HP at the end of 2 rounds.', {
  aim: 'ally', redirectShield: true, healing: 90,
  guard: x => x.give(x.recipient, 'Regeneration', 2, 45),
});
hlr('solar_flare', 'Solar Flare', R, 1, 85, 30, A, 'Blind all foes: −25% crit chance for 1 round.', {
  aim: 'all', ...debuff('Blind', 1, 25),
});
hlr('divine_resurrection', 'Divine Resurrection', M, 2, 0, 90, 'Heal', 'Revive a fallen ally at 30% HP. If none have fallen, heal the weakest for 180.', {
  aim: 'revive', healing: 180, finish: x => x.resurrect(),
});
hlr('wrath_of_dawn', 'Wrath of the Dawn', M, 2, 145, 35, A, 'Splash 60 into the next lane. Heal every ally for half the total HP damage.', {
  aim: 'line', splash: 60, finish: x => x.healSquad(Math.round(x.dealt / 2)),
});

mel('mercy_killer', 'Mercy Killer', U, 1, 100, 20, A, '+25% crit against a target below 40% HP.', {
  aim: 'lowest', power: x => ({ crit: x.target.hp < .4 * x.target.maxHp ? 25 : 0 }),
});
skm('neck_snap', 'Neck Snap', R, 1, 110, 25, A, 'Reduce Speed by 25% for 2 rounds.', {
  aim: 'fastest', ...debuff('Speed Down', 2, 25),
});
rng('backline_ambush', 'Backline Ambush', U, 1, 95, 20, A, 'Bypass the front and strike the rearmost enemy.', { aim: 'back' });
mel('flank_piercer', 'Flank Piercer', U, 1, 95, 30, A, 'Strike the middle lane, then prefer the rear if empty.', { aim: 'middle' });
rng('mid_line_barrage', 'Mid-Line Barrage', R, 1, 100, 25, A, 'Splash 40 damage to each lane adjacent to the target.', {
  aim: 'middle', adjacentSplash: true, splash: 40,
});
uni('executioners_gaze', "Executioner's Gaze", R, 1, 90, 30, A, 'Ignore half the target’s current shield.', {
  aim: 'lowest', ignoreShield: .5,
});
focus('chrono_snare', 'Chrono Snare', R, 1, 95, 30, A, 'Make the fastest enemy act last next round.', {
  aim: 'fastest', ...delayed('Stasis'),
});
mel('shadow_infiltration', 'Shadow Infiltration', R, 1, 105, 15, A, 'Slip past all forward lanes to strike the rearmost enemy.', { aim: 'back' });

// v4 · Majestic ultimates costing 3–4 energy reward banking between rounds.
swd('excalibur_nova', 'Sovereign Blade: Dawnbreaker', M, 3, 210, 70, A, 'Pierce half the target’s shield. Gain 25% Attack and Speed for 2 rounds.', {
  ignoreShield: .5, finish(x) { x.give(x.user, 'Attack Up', 2, 25); x.give(x.user, 'Speed Up', 2, 25); },
});
arc('celestial_rain', 'Celestial Thousand-Arrow Rain', M, 3, 115, 40, A, 'Hit every enemy. Inflict Speed Down (−20%) for 2 rounds.', {
  aim: 'all', ...debuff('Speed Down', 2, 20),
});
tnk('titan_bastion', "Titan's Unbreakable Citadel", M, 3, 60, 240, D, 'Give every ally 90 shield. Gain Taunt and 35% Reflect for 2 rounds.', {
  aim: 'allies',
  guard(x) {
    for (const f of x.allies()) if (f !== x.user) x.protect(f, 90);
    x.give(x.user, 'Taunt', 2);
    x.give(x.user, 'Reflect', 2, 35);
  },
});
hlr('miracle_revival', 'Seraphic Miracle', M, 3, 0, 110, 'Heal', 'Shield the weakest ally. Cleanse and heal every ally for 120, then revive one fallen ally at 40% HP.', {
  aim: 'ally', redirectShield: true, healing: 120, healsAll: true, revives: true,
  finish(x) { for (const f of x.allies()) x.cleanse(f); x.healSquad(120); x.resurrect(.4, 0); },
});
due('high_noon_storm', 'High Noon: 12-Shot Symphony', M, 3, 45, 30, A, 'Fire 6 shots at the lowest-HP enemy. A kill retargets the next lowest.', {
  aim: 'lowest', hits: 6, retarget: true,
});
snp('orbital_railgun', 'Godslayer Piercing Shot', M, 4, 280, 0, A, 'Ignore all shield and Evade. Guaranteed crit if this Sniper played no cards last round.', {
  aim: 'fastest', pierce: true, accurate: true, power: x => ({ forced: x.user.playedLast === 0 }),
});
asn('eclipse_phantom', 'Thousand-Shadow Annihilation', M, 3, 195, 25, A, 'Teleport to the rear. Against Poison or Bleed, deal 40% more and gain Stealth for 2 rounds.', {
  aim: 'back',
  power: x => ({ mult: x.has(x.target, 'Poison') || x.has(x.target, 'Bleed') ? 1.4 : 1 }),
  hit: x => { if (x.has(x.target, 'Poison') || x.has(x.target, 'Bleed')) x.give(x.user, 'Stealth', 2); },
});
mag('apocalypse_nova', 'Astral Supernova', M, 4, 165, 50, A, 'Hit every enemy and strip all their buffs. Destroy 2 enemy energy.', {
  aim: 'all', hit: x => x.strip(x.target), finish: x => { if (x.landed) x.drain(2); },
});
spr('heaven_splitter', "Dragon-King's Halberd", M, 3, 185, 65, A, 'Strike the middle and splash 110 into the lanes on either side.', {
  aim: 'middle', adjacentSplash: true, splash: 110,
});
xbow('ballista_barrage', 'Siege-Engine Hellstorm', M, 3, 225, 35, A, 'Shatter the target’s shield first. Stun for 1 round and inflict Vulnerable (+25%) for 2.', {
  strip: Infinity, hit(x) { x.give(x.target, 'Stun', 1); x.give(x.target, 'Vulnerable', 2, 25); },
});

// v4 · Tactical combo cards.
hlr('life_link', 'Soul Tether', U, 1, 65, 45, A, 'Strike the middle. Heal the lowest-HP ally for the HP damage dealt.', {
  aim: 'middle', healing: 65, finish: x => { if (x.dealt) x.heal(x.weakest(), x.dealt); },
});
hlr('purifying_light', 'Purifying Hymn', R, 1, 0, 75, B, 'Shield and cleanse the weakest ally. Gain 1 energy if it is below 50% HP.', {
  aim: 'ally', redirectShield: true,
  guard(x) {
    const low = x.recipient.hp * 2 < x.recipient.maxHp;
    x.cleanse(x.recipient);
    if (low) x.energy(1);
  },
});
uni('tactical_swap', 'Vanguard Pivot', U, 1, 40, 75, T, 'Step forward: swap lanes with the ally ahead of you for the battle if its HP % is lower.', {
  finish: x => x.pivot(),
});
uni('energy_harvest', 'Arcane Siphon Stone', R, 0, 0, 25, T, 'If your team ends the round with 2+ unspent energy, gain 2 extra energy next round.', {
  guard: x => { x.team.harvest = (x.team.harvest || 0) + 1; },
});
mel('counter_stance', 'Iron Mirror Stance', R, 1, 50, 100, D, 'The next enemy to hit this hero takes 85% of that hit back.', {
  guard: x => x.give(x.user, 'Mirror', Infinity, 85),
});
mel('blood_oath', 'Crimson Momentum', U, 1, 95, 30, A, 'Target lowest HP. Refund 1 energy if the target falls this round.', {
  aim: 'lowest', hit: x => x.refundOnKnockout(1),
});
rng('smoke_screen', 'Tactical Smoke Flare', U, 1, 55, 60, H, 'Hit the fastest enemy and slow it 20% for 1 round. Evade the next Ranged hit.', {
  aim: 'fastest', hit: x => x.give(x.target, 'Speed Down', 1, 20), finish: x => x.give(x.user, 'Evade', Infinity),
});
rng('weakpoint_scan', 'Weakpoint Telemetry', R, 1, 80, 30, H, 'Strike the middle. Armor Break: the target gains no shield next round.', {
  aim: 'middle', ...debuff('Armor Break', 1, 100),
});
vgd('vanguard_wall', 'Shield-Brother Phalanx', R, 2, 75, 125, D, 'This round, take half of every hit aimed at your rear-lane ally.', {
  guard: x => x.give(x.user, 'Bodyguard', 1, 50),
});
skm('skirmish_feint', 'Phantom Step Combo', R, 1, 90, 35, A, 'Hit the rear. As this fighter’s 2nd or 3rd card, strike again for 60.', {
  aim: 'back', followUp: x => (x.index === 1 || x.index === 2 ? 60 : 0),
});

// v8.2 · Tactical pool (24). Taunt redirects, x2 hexes, volleys and positional snipes.
const arcn = group('cls', 'Arcane');
// Tank and frontline control.
tnk('absolute_bulwark', 'Absolute Bulwark', R, 1, 0, 100, D, 'Absolute Taunt for 1 round: every enemy attack except a full-team area hit strikes this Tank.', {
  guard: x => x.give(x.user, 'Absolute Taunt', 1),
});
mel('vanguard_intercept', 'Vanguard Intercept', U, 1, 40, 85, D, 'This round, single-target attacks aimed at your rear-lane ally hit this fighter instead.', {
  guard: x => x.give(x.user, 'Intercept', 1),
});
tnk('bastion_challenge', 'Bastion Challenge', C, 1, 50, 75, D, 'Taunt single-target attacks for 1 round.', guard('Taunt'));
// Archer and ranged volleys.
arc('arrow_shower', 'Arrow Shower', R, 2, 65, 25, A, 'Hit all enemies. Inflict Speed Down (−15%) for 1 round.', {
  aim: 'all', ...debuff('Speed Down', 1, 15),
});
rng('skyfall_hail', 'Skyfall Hail', M, 2, 85, 30, A, 'Hit all enemies. Strip 35 shield before each hit.', { aim: 'all', strip: 35 });
arc('heartseeker_arrow', 'Heartseeker Arrow', U, 1, 95, 20, A, 'Target the lowest-HP enemy. +30% crit chance against a target below 50% HP.', {
  aim: 'lowest', power: x => ({ crit: x.target.hp * 2 < x.target.maxHp ? 30 : 0 }),
});
// Delayed x2 hexes: dormant this round, double damage taken next round.
uni('death_sentence', 'Death Sentence', R, 1, 45, 25, H, 'Doom: next round the target takes double damage from every hit.', {
  hit: x => x.give(x.target, 'Doom', 1, 100, true),
});
arcn('cursed_hourglass', 'Cursed Hourglass', M, 2, 70, 35, H, 'Target the lowest-HP enemy. Doom: next round it takes double damage from every hit.', {
  aim: 'lowest', hit: x => x.give(x.target, 'Doom', 1, 100, true),
});
skm('expose_vitals', 'Expose Vitals', U, 1, 60, 20, H, 'Strike the rear. Exposed: next round it takes double damage, unless healed first.', {
  aim: 'back', hit: x => x.give(x.target, 'Exposed', 1, 100, true),
});
// Positional sniping.
mel('predators_lunge', "Predator's Lunge", C, 1, 85, 20, A, 'Target the lowest-HP enemy.', { aim: 'lowest' });
uni('reapers_coup', "Reaper's Coup de Grace", M, 2, 135, 20, A, 'Target the lowest-HP enemy. Ignore half its shield. Gain 1 energy on a kill.', {
  aim: 'lowest', ignoreShield: .5, finish: x => { if (x.kills) x.energy(1); },
});
mel('mid_lane_cleave', 'Mid-Lane Cleave', C, 1, 85, 25, A, 'Strike the middle lane, then prefer the rear if empty.', { aim: 'middle' });
rng('arcane_mortar', 'Arcane Mortar', U, 1, 90, 25, A, 'Strike the middle. Splash 30 damage to each lane adjacent to the target.', {
  aim: 'middle', adjacentSplash: true, splash: 30,
});
uni('cross_lane_barrage', 'Cross-Lane Barrage', R, 1, 95, 30, H, 'Strike the middle. Inflict Weak (−20% ATK) for 1 round.', {
  aim: 'middle', ...debuff('Weak', 1, 20),
});
mel('backline_ambush', 'Backline Ambush', U, 1, 90, 20, A, 'Sprint past the front and strike the rearmost enemy.', { aim: 'back' });
rng('longbow_snipe', 'Longbow Snipe', C, 1, 85, 20, A, 'Strike the rearmost enemy.', { aim: 'back' });
uni('phantom_sabotage', 'Phantom Sabotage', R, 1, 90, 25, H, 'Strike the rearmost enemy. Steal 1 energy if it is a Ranged or Arcane hero.', {
  aim: 'back', hit: x => { if ((x.target.range === 'Ranged' || x.target.role === 'Arcane') && x.reserve()) { x.drain(1); x.energy(1); } },
});
mel('blitz_intercept', 'Blitz Intercept', U, 1, 90, 30, H, 'Target the fastest enemy. Reduce its Speed by 20% for 2 rounds.', {
  aim: 'fastest', ...debuff('Speed Down', 2, 20),
});
rng('homing_seeker', 'Homing Seeker', U, 1, 90, 25, A, 'Target the fastest enemy.', { aim: 'fastest' });
uni('chrono_anchor', 'Chrono Anchor', R, 1, 80, 35, H, 'Target the fastest enemy. It acts last next round.', {
  aim: 'fastest', ...delayed('Stasis'),
});
// Squad utility.
uni('iron_will_tonic', 'Iron Will Tonic', C, 1, 0, 65, B, 'Heal this fighter for 35.', { healing: 35, ...heal(35) });
uni('tactical_focus', 'Tactical Focus', C, 0, 30, 25, T, 'Combo: draw 1 card.', { finish: x => { if (x.combo >= 2) x.draw(1); } });
uni('vanguard_rally', 'Vanguard Rally', U, 1, 40, 50, B, 'Give every other ally 35 shield and every ally +10% Attack this round. The hit lands on the front enemy.', {
  aim: 'allies',
  guard(x) {
    for (const f of x.allies()) {
      if (f !== x.user) x.emit('shield', x.user, f, { amount: x.protect(f, 35) });
      x.give(f, 'Attack Up', 1, 10);
    }
  },
});
uni('aegis_override', 'Aegis Override', M, 2, 110, 90, B, 'Cleanse this fighter’s debuffs. Gain 1 extra energy next round.', {
  finish(x) { x.cleanse(); x.nextEnergy(); },
});
