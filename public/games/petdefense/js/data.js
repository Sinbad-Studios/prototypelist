// Pet Defense — static game data: pets, upgrade paths, pests, traits, combos, difficulties, map.
// Numbers are prototype starting targets (see game.md); balance comes from playtesting.

export const TILE = 60;
export const COLS = 9;
export const ROWS = 16;
export const FIELD_W = COLS * TILE; // 540
export const FIELD_H = ROWS * TILE; // 960

// Backyard path, in tile coordinates (tile centres). Starts above the fence, ends at the bowl.
export const MAP = {
  id: 'backyard',
  name: 'Backyard',
  path: [[1, -1.2], [1, 2], [7, 2], [7, 5], [1, 5], [1, 8], [7, 8], [7, 11], [1, 11], [1, 13], [4, 13], [4, 14.6]],
  bowl: [4, 14.9],
};

export const DIFFS = {
  easy:   { id: 'easy',   name: 'Easy',   waves: 40, hp: 1.0,  treats: 320, lives: 100, bosses: { 40: ['ratkingprime'] } },
  medium: { id: 'medium', name: 'Medium', waves: 60, hp: 1.25, treats: 280, lives: 75,  bosses: { 30: ['ratkingprime'], 60: ['komodo'] } },
  hard:   { id: 'hard',   name: 'Hard',   waves: 80, hp: 1.55, treats: 250, lives: 50,  bosses: { 20: ['ratkingprime'], 40: ['komodo'], 60: ['hivequeen'], 80: ['ratkingprime', 'komodo', 'hivequeen'] } },
};

export const TRAITS = {
  swarm:   { name: 'Swarm',   color: '#e0533d', tip: 'Many weak pests. Use dog area damage and splash.' },
  armored: { name: 'Armored', color: '#7a8a99', tip: 'Ignores the first points of each hit. Shred it with Bulldog or Alley Brawler.' },
  flying:  { name: 'Flying',  color: '#5bb5e8', tip: 'Ignores ground slows, traps and melee pets.' },
  camo:    { name: 'Camo',    color: '#7cc36b', tip: 'Untargetable until revealed. Cats see it; Doberman and Lamp Cat reveal it.' },
  regen:   { name: 'Regen',   color: '#3ec28f', tip: 'Heals over time. Burst it, Hex it or Unravel it.' },
  burrow:  { name: 'Burrow',  color: '#9b6b3d', tip: 'Untargetable underground. Terrier Dig Down and Lamp Spotlight answer it.' },
  split:   { name: 'Split',   color: '#c07ad8', tip: 'Releases smaller pests on death. Bring splash.' },
  rally:   { name: 'Rally',   color: '#f2a531', tip: 'Speeds up and shields nearby pests. Doberman Howl and Street Boss cancel it.' },
  boss:    { name: 'Boss',    color: '#d6336c', tip: 'A multi-phase boss.' },
  elite:   { name: 'Elite',   color: '#8d5cf6', tip: 'Giant, Toxic, Shielded or Swift variants.' },
};

// fx keys: dmg (flat), dmgPct, rate (+% speed), range (tiles), crit, critMul, splash (tiles), pierce,
// slow, slowDur, shred, push (tiles), bonus (Treats per wave), camo/flying/burrow/revealBurrow flags.
const P = (name, names, steps, cap, capDesc, active) => ({ name, names, steps, cap, capDesc, active: !!active });

export const PETS = [
  {
    id: 'tabby', name: 'Tabby Sniper', kind: 'cat', role: 'Long-range single target', cost: 150,
    range: 4.5, dmg: 5, rate: 0.75, crit: 0.1, type: 'pierce', attack: 'proj', proj: 'dart',
    paths: [
      P('Laser Pointer', ['Steady Paw', 'Red Dot', 'Bright Dot', 'Focus Dot'], [{ dmg: 2 }, { crit: 0.05, dmg: 2 }, { dmgPct: 0.25 }, { dmg: 5 }],
        'laser', 'Marks the strongest pest in range: all pets deal +30% damage to it.'),
      P('Pounce', ['Quick Reload', 'Hair Trigger', 'Twitch Tail', 'Spring Legs'], [{ rate: 0.15 }, { rate: 0.15 }, { rate: 0.2 }, { rate: 0.25, dmg: 3 }],
        'pounce', 'Every 20 s, teleports to and one-shots the leading non-boss pest.'),
      P('Night Eyes', ['Long Whiskers', 'Sharp Ears', 'Cat Eyes', 'Eagle Eyes'], [{ range: 0.75 }, { range: 0.75 }, { crit: 0.1 }, { range: 1, critMul: 0.5 }],
        'nighteyes', 'Global range. Hits camo and flying pests anywhere.'),
    ],
  },
  {
    id: 'yarn', name: 'Yarn Weaver', kind: 'cat', role: 'Slow and control', cost: 120,
    range: 2.75, dmg: 1, rate: 1.0, slow: 0.35, slowDur: 1.5, splash: 0.4, type: 'magic', attack: 'proj', proj: 'yarn',
    paths: [
      P('Tangle Web', ['Thick Yarn', 'Double Knot', 'Sticky Wool', 'Big Ball'], [{ slow: 0.1 }, { splash: 0.3 }, { slowDur: 0.5 }, { slow: 0.1, splash: 0.3 }],
        'tangle', 'Every 5 s, drops a web that roots ground pests for 2 s.'),
      P('Unravel', ['Loose Ends', 'Fray', 'Snag', 'Pull Thread'], [{ dmg: 1 }, { dmg: 1, rate: 0.1 }, { dmg: 2 }, { dmgPct: 0.4 }],
        'unravel', 'Yarn strips Regen and shields from every pest it hits.'),
      P("Cat's Cradle", ['Long Strand', 'Spool', 'Loom', 'Web Weave'], [{ range: 0.5 }, { pierce: 1 }, { range: 0.5 }, { pierce: 1, rate: 0.2 }],
        'cradle', 'Links up to 5 pests: 40% of damage to one is shared with the rest.'),
    ],
  },
  {
    id: 'brawler', name: 'Alley Brawler', kind: 'cat', role: 'Close-range melee', cost: 110,
    range: 1.5, dmg: 3, rate: 1.6, crit: 0.05, type: 'melee', attack: 'melee', melee: true,
    paths: [
      P('Nine Lives', ['Tough Hide', 'Scrappy', 'Hard Knocks', 'Ninth Life'], [{ rate: 0.15 }, { dmg: 2 }, { rate: 0.2 }, { dmg: 3 }],
        'ninelives', 'Once per wave when swarmed or frightened: shrugs it off and triples attack speed for 4 s.'),
      P('Scrapper', ['Claws Out', 'Jagged', 'Rend', 'Tear'], [{ shred: 1 }, { dmg: 1 }, { shred: 1 }, { dmg: 3, shred: 1 }],
        'scrapper', 'Every hit adds 2 more stacking armor shred.'),
      P('Street Boss', ['Swagger', 'Bully', 'Big Talk', 'Turf'], [{ range: 0.3 }, { pierce: 1 }, { dmgPct: 0.3 }, { range: 0.4, pierce: 1 }],
        'streetboss', 'Frightens Rally pests in range, cancelling their buffs and slowing them.'),
    ],
  },
  {
    id: 'witch', name: 'Witch Cat', kind: 'cat', role: 'Magic area damage', cost: 200,
    range: 3, dmg: 3, rate: 0.55, splash: 1.0, type: 'magic', attack: 'proj', proj: 'bolt',
    paths: [
      P('Hex', ['Curse', 'Jinx', 'Hexed Ground', 'Evil Eye'], [{ dmg: 2 }, { splash: 0.3 }, { range: 0.5 }, { dmg: 4 }],
        'hex', 'Anti-heal curse on everything in range; cursed pests take +15% damage.'),
      P('Familiar', ['Spooky', 'Black Candle', 'Grimoire', 'Moon Pact'], [{ rate: 0.15 }, { rate: 0.15 }, { dmgPct: 0.3 }, { rate: 0.3 }],
        'familiar', 'Summons a spectral cat that roams the path backwards, swatting pests.'),
      P('Black Moon', ['Crescent', 'Half Moon', 'Gibbous', 'Eclipse'], [{ splash: 0.3 }, { dmg: 2 }, { splash: 0.4 }, { dmg: 5 }],
        'blackmoon', 'Ability: stops every pest for 3 s (bosses 1.5 s). 50 s charge.', true),
    ],
  },
  {
    id: 'lamp', name: 'Lamp Cat', kind: 'cat', role: 'Light and support', cost: 140,
    range: 3, dmg: 1, rate: 2.5, type: 'magic', attack: 'beam', reveal: true,
    paths: [
      P('Spotlight', ['Brighter Bulb', 'Wide Shade', 'Burrow Glow', 'Floodlight'], [{ range: 0.5 }, { range: 0.5 }, { revealBurrow: true }, { range: 0.75 }],
        'spotlight', 'A wide cone (1.5x range) that reveals camo and burrowed pests.'),
      P('Moth Lure', ['Warm Glow', 'Night Light', 'Lure Light', 'Bug Zapper'], [{ dmg: 1 }, { rate: 0.2 }, { dmgPct: 0.5 }, { dmg: 3 }],
        'mothlure', 'Pulls flying pests in range down to ground level.'),
      P('Heat Lamp', ['Warm Bulb', 'Hot Bulb', 'Halogen', 'Infrared'], [{ dmg: 1 }, { dmg: 1 }, { rate: 0.3 }, { dmg: 3 }],
        'heatlamp', 'Burns every pest in its light over time.'),
    ],
  },
  {
    id: 'shepherd', name: 'Shepherd', kind: 'dog', role: 'Herding and control', cost: 130,
    range: 2, dmg: 2, rate: 0.8, push: 0.15, type: 'splash', attack: 'bark', noTarget: true,
    paths: [
      P('Round-Up', ['Nip Heels', 'Circle', 'Herd', 'Drive'], [{ push: 0.15 }, { rate: 0.15 }, { push: 0.2 }, { dmg: 2 }],
        'roundup', 'Every 5 s, pushes pests in range 1.5 tiles back along the path.'),
      P('Border Patrol', ['Patrol', 'Watch Post', 'Guard Line', 'Gatekeeper'], [{ range: 0.4 }, { dmg: 1 }, { range: 0.4 }, { dmg: 3 }],
        'borderpatrol', 'Every 14 s, blocks the path lane in range for 5 s.'),
      P('Pack Leader', ['Lead Bark', 'Rally Pack', 'Loyal', 'Top Dog'], [{ rate: 0.1 }, { dmg: 1 }, { rate: 0.15 }, { dmgPct: 0.3 }],
        'packleader', 'Doubles the Pack Bonus for adjacent dogs.'),
    ],
  },
  {
    id: 'bulldog', name: 'Bulldog', kind: 'dog', role: 'Armor breaking', cost: 140,
    range: 1.5, dmg: 4, rate: 0.75, splash: 0.5, shred: 1, type: 'melee', attack: 'melee', melee: true,
    paths: [
      P('Jaws', ['Strong Bite', 'Lockjaw', 'Crunch', 'Iron Jaw'], [{ dmg: 2 }, { shred: 1 }, { dmg: 3 }, { dmg: 5 }],
        'jaws', 'Crushes armor outright on every hit.'),
      P('Stubborn', ['Thick Neck', 'Stout', 'Unmoved', 'Brick'], [{ splash: 0.3 }, { rate: 0.15 }, { splash: 0.3 }, { rate: 0.2 }],
        'stubborn', 'Cannot be frightened or stunned; adjacent packmates are immune to pest auras.'),
      P('Slobber', ['Drool', 'Big Drool', 'Slobber Splash', 'Puddle'], [{ slow: 0.15, slowDur: 1.5 }, { splash: 0.3 }, { slow: 0.1 }, { dmgPct: 0.3 }],
        'slobber', 'Slobbered pests are slowed and take +15% damage.'),
    ],
  },
  {
    id: 'beagle', name: 'Doberman', kind: 'dog', role: 'Scouting', cost: 100,
    range: 3, dmg: 1.5, rate: 1.2, type: 'pierce', attack: 'proj', proj: 'woof', reveal: true,
    paths: [
      P('Nose for Trouble', ['Sniff', 'Keen Nose', 'Scent Trail', 'Sleuth'], [{ range: 0.5 }, { rate: 0.15 }, { range: 0.5 }, { dmg: 2 }],
        'nose', 'Ability: reveals camo map-wide for 10 s. 45 s charge.', true),
      P('Howl', ['Yip', 'Bay', 'Aroo', 'Full Howl'], [{ dmg: 1 }, { rate: 0.2 }, { dmg: 2 }, { rate: 0.25 }],
        'howl', 'Wasp and Rally pests in range lose their buffs.'),
      P('Tracker', ['Track', 'Trail', 'Hunt', 'Hound'], [{ dmg: 1 }, { range: 0.4 }, { dmgPct: 0.3 }, { dmg: 2 }],
        'tracker', 'Marked pests drop double Treats.'),
    ],
  },
  {
    id: 'retriever', name: 'Retriever', kind: 'dog', role: 'Economy', cost: 120,
    range: 2.5, dmg: 1.5, rate: 1.0, bonus: 20, type: 'pierce', attack: 'proj', proj: 'ball',
    paths: [
      P('Fetch', ['Fetch', 'Fetch Faster', 'Go Long', 'Good Catch'], [{ bonus: 20 }, { bonus: 25 }, { bonus: 35 }, { bonus: 50 }],
        'fetch', 'Collects 150 bonus Treats every wave.'),
      P('Good Boy', ['Sit', 'Stay', 'Shake', 'Roll Over'], [{ dmg: 1 }, { rate: 0.2 }, { range: 0.5 }, { dmg: 2 }],
        'goodboy', 'Upgrades for adjacent pets cost 10% less.'),
      P('Golden', ['Shiny Coat', 'Gold Tag', 'Gold Collar', 'Golden Heart'], [{ bonus: 10 }, { bonus: 15 }, { bonus: 20 }, { bonus: 30 }],
        'golden', 'Earns 5% interest on banked Treats between waves (up to 250).'),
    ],
  },
  {
    id: 'terrier', name: 'Terrier', kind: 'dog', role: 'Anti-burrow and swarm', cost: 100,
    range: 1.4, dmg: 1.5, rate: 2.2, type: 'melee', attack: 'melee', melee: true,
    paths: [
      P('Dig Down', ['Paw Dig', 'Tunnel Nose', 'Burrow Bite', 'Deep Dig'], [{ dmg: 1 }, { range: 0.2 }, { burrow: true }, { dmg: 2 }],
        'digdown', 'Double damage and splash against burrowed pests.'),
      P('Ratter', ['Rat Nose', 'Pounce Bite', 'Shake', 'Ratcatcher'], [{ dmg: 1 }, { rate: 0.15 }, { dmg: 1 }, { rate: 0.2 }],
        'ratter', 'Double damage against rodents.'),
      P('Frenzy', ['Zoomies', 'Yappy', 'Wild', 'Feral'], [{ rate: 0.15 }, { rate: 0.15 }, { dmg: 1 }, { rate: 0.25 }],
        'frenzy', 'Attack speed rises 4% with every kill, up to +200%. Resets each wave.'),
    ],
  },
];
export const PET = Object.fromEntries(PETS.map((p) => [p.id, p]));

export const TIER_COST = [0.45, 0.7, 1.2, 2.2, 4.5];
export const upgradeCost = (pet, tier) => Math.round((PET[pet].cost * TIER_COST[tier - 1]) / 5) * 5;

const FX_TEXT = {
  dmg: (v) => `+${v} damage`, dmgPct: (v) => `+${Math.round(v * 100)}% damage`, rate: (v) => `+${Math.round(v * 100)}% attack speed`,
  range: (v) => `+${v} range`, crit: (v) => `+${Math.round(v * 100)}% crit`, critMul: (v) => `+${Math.round(v * 100)}% crit damage`,
  splash: (v) => `+${v} splash`, pierce: (v) => `+${v} target${v > 1 ? 's' : ''}`, slow: (v) => `+${Math.round(v * 100)}% slow`,
  slowDur: (v) => `+${v}s slow`, shred: (v) => `+${v} armor shred`, push: (v) => `+${v} knockback`, bonus: (v) => `+${v} Treats per wave`,
  burrow: () => 'Hits burrowed pests', revealBurrow: () => 'Reveals burrowed pests',
};
export const fxText = (fx) => Object.entries(fx).map(([k, v]) => FX_TEXT[k](v)).join(', ');

// Odd Couple combos: cat + dog adjacent.
export const COMBOS = [
  { cat: 'yarn', dog: 'shepherd', name: 'Herd & Knit', desc: 'Herded pests are pulled into yarn traps and rooted for 1.5 s.' },
  { cat: 'tabby', dog: 'beagle', name: 'Spot & Shoot', desc: 'Pests in the Doberman\'s range take +25% crit damage from the Tabby.' },
  { cat: 'brawler', dog: 'bulldog', name: 'Street Muscle', desc: 'Shred stacks twice as fast on pests in their shared range.' },
  { cat: 'witch', dog: 'retriever', name: 'Potion Fetch', desc: 'Witch Cat abilities charge 30% faster and refill 50% each wave.' },
  { cat: 'lamp', dog: 'terrier', name: 'Light & Dig', desc: 'Burrowed pests in the Lamp\'s light are forced to surface.' },
];

// Pests. hp at wave 1 before difficulty scaling; speed in tiles/s; pts = wave budget cost.
export const PESTS = {
  mouse:     { name: 'Field Mouse', family: 'rodent', traits: [], hp: 5, speed: 1.5, bounty: 2, lives: 1, size: 40, pts: 1, intro: 1, note: 'Fast and fragile, the baseline pest.' },
  packrat:   { name: 'Pack Rat', family: 'rodent', traits: [], hp: 11, speed: 1.2, bounty: 4, lives: 1, size: 44, pts: 2, intro: 8, steal: 25, note: 'Steals Treats if it escapes.' },
  runner:    { name: 'Rat Runner', family: 'rodent', traits: [], hp: 8, speed: 1.1, bounty: 3, lives: 1, size: 42, pts: 1.4, intro: 5, dash: true, note: 'Dashes in bursts.' },
  mole:      { name: 'Mole', family: 'rodent', traits: ['burrow'], hp: 15, speed: 0.9, bounty: 5, lives: 1, size: 46, pts: 2.5, intro: 16, note: 'Tunnels most of the way and surfaces for the last third of the path.' },
  sewerrat:  { name: 'Sewer Rat', family: 'rodent', traits: ['regen'], hp: 15, speed: 1.0, bounty: 5, lives: 1, size: 46, pts: 2.6, intro: 17, regen: 0.04, sewer: true, note: 'Its trail slows nearby pets\' attacks.' },
  ratking:   { name: 'Rat King', family: 'rodent', traits: ['split'], hp: 95, speed: 0.7, bounty: 30, lives: 10, size: 72, pts: 14, intro: 19, split: ['mouse', 8], mini: true, note: 'Mini-boss. Splits into 8 mice.' },
  gecko:     { name: 'Gecko', family: 'reptile', traits: [], hp: 9, speed: 1.3, bounty: 4, lives: 1, size: 42, pts: 1.6, intro: 9, shortcut: true, note: 'Climbs walls and cuts corners across the lawn.' },
  skink:     { name: 'Skink', family: 'reptile', traits: [], hp: 17, speed: 1.1, bounty: 5, lives: 1, size: 44, pts: 2.5, intro: 14, tail: true, note: 'Drops a decoy tail under heavy damage.' },
  chameleon: { name: 'Chameleon', family: 'reptile', traits: ['camo'], hp: 18, speed: 0.95, bounty: 6, lives: 2, size: 46, pts: 3, intro: 22, shift: true, note: 'Changes which damage it resists every few seconds.' },
  armadillo: { name: 'Armadillo Lizard', family: 'reptile', traits: ['armored'], hp: 20, speed: 0.8, armor: 2, bounty: 7, lives: 2, size: 48, pts: 3.5, intro: 26, roll: true, note: 'Rolls up to block hits for a moment.' },
  frilled:   { name: 'Frilled Lizard', family: 'reptile', traits: [], hp: 22, speed: 0.9, bounty: 7, lives: 2, size: 50, pts: 3.5, intro: 28, fright: true, note: 'Frightens nearby pets, pausing their attacks.' },
  iguana:    { name: 'Iguana', family: 'reptile', traits: ['armored', 'regen'], hp: 170, speed: 0.5, armor: 3, regen: 0.015, bounty: 40, lives: 12, size: 80, pts: 25, intro: 33, mini: true, note: 'Mini-boss. Slow and heavy.' },
  ant:       { name: 'Ant', family: 'insect', traits: ['swarm'], hp: 2.2, speed: 1.35, bounty: 1, lives: 1, size: 28, pts: 0.35, intro: 3, note: 'The most numerous pest.' },
  beetle:    { name: 'Beetle', family: 'insect', traits: ['armored'], hp: 14, speed: 0.85, armor: 2, bounty: 5, lives: 1, size: 42, pts: 2.5, intro: 6, shell: true, note: 'Breaking the shell doubles damage taken.' },
  moth:      { name: 'Moth', family: 'insect', traits: ['flying'], hp: 7, speed: 1.25, bounty: 3, lives: 1, size: 44, pts: 1.4, intro: 12, light: true, note: 'Drawn to light: hovers slowly near Lamp Cats.' },
  wasp:      { name: 'Wasp', family: 'insect', traits: ['flying', 'rally'], hp: 10, speed: 1.3, bounty: 5, lives: 1, size: 42, pts: 3, intro: 24, rally: true, note: 'Buffs the pests around it.' },
  roach:     { name: 'Cockroach', family: 'insect', traits: [], hp: 12, speed: 1.15, bounty: 4, lives: 1, size: 40, pts: 2, intro: 13, revive: true, note: 'Revives once at 25% HP.' },
  termite:   { name: 'Termite', family: 'insect', traits: [], hp: 18, speed: 0.8, armor: 1, bounty: 5, lives: 1, size: 40, pts: 3, intro: 29, chew: true, note: 'Chews a shortcut through the lawn on its first corner.' },
};

export const BOSSES = {
  ratkingprime: { name: 'Rat King Prime', family: 'rodent', traits: ['boss', 'split'], hp: 1100, speed: 0.38, bounty: 300, lives: 999, size: 130, boss: true,
    note: 'Phase 1 tanks damage. Phase 2 splits into 4 Rat Kings.' },
  komodo: { name: 'Komodo Overlord', family: 'reptile', traits: ['boss', 'armored', 'regen'], hp: 2000, speed: 0.36, armor: 6, regen: 0.008, bounty: 400, lives: 999, size: 140, boss: true,
    note: 'Venom stuns pets. Vulnerable only while it basks.' },
  hivequeen: { name: 'Hive Queen', family: 'insect', traits: ['boss', 'flying', 'rally'], hp: 1800, speed: 0.38, bounty: 500, lives: 999, size: 136, boss: true,
    note: 'Guard drones shield her. Kill them first.' },
};

export const ELITES = {
  giant:    { name: 'Giant', hp: 3, speed: 0.7, scale: 1.35 },
  toxic:    { name: 'Toxic', hp: 1.3, speed: 1 },
  shielded: { name: 'Shielded', hp: 1, speed: 1, shield: 0.5 },
  swift:    { name: 'Swift', hp: 1, speed: 1.4 },
};
