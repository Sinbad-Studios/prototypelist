export const SIZE = 7;

export const CHAPTERS = [
  {
    id: 'forgotten-ruins', name: 'Forgotten Ruins', numeral: 'I', rooms: 10, boss: 'king',
    icon: 'swords', firstClearGems: 50, description: 'Cave Bats swoop between the Slime King’s stone guards.',
    roster: ['slime', 'bat', 'golem'],
    bossHint: 'Step out of the Slime King’s marked slam area.',
  },
  {
    id: 'ashen-foundry', name: 'Ashen Foundry', numeral: 'II', rooms: 8, boss: 'warden',
    icon: 'flame', firstClearGems: 75, description: 'Dodge fireballs and steer the foundry’s brawlers into bombs.',
    bossHint: 'Step out of the Forge Warden’s row and column when they light up.',
    exits: [
      ['battle', 'healing'], ['battle'], ['treasure', 'elite'],
      ['battle', 'healing'], ['battle', 'elite'], ['healing', 'elite'],
    ],
    roster: ['bomb', 'imp', 'boxer'],
    extraTraps: 1,
  },
  {
    id: 'hollow-crypt', name: 'Hollow Crypt', numeral: 'III', rooms: 10, boss: 'regent',
    icon: 'moon', firstClearGems: 100, description: 'Wraiths slip through walls as the Regent’s priests mend their allies.',
    bossHint: 'Change rows when the Crypt Regent marks the one you’re standing on.',
    exits: [
      ['battle', 'treasure'], ['healing', 'elite'], ['battle', 'treasure'], ['elite'],
      ['healing', 'treasure'], ['battle', 'elite'], ['treasure', 'elite'], ['healing', 'elite'],
    ],
    roster: ['charger', 'wraith', 'priest'],
    extraTraps: 2,
  },
];
export const chapterFor = id => CHAPTERS.find(chapter => chapter.id === id) ?? CHAPTERS[0];
export const chapterUnlocked = (profile, index) => Boolean(CHAPTERS[index]) && (index === 0 ||
  (profile.settings?.debug && profile.settings.unlockAll) || profile.completedChapters.includes(CHAPTERS[index - 1]?.id));
export const latestChapter = profile => CHAPTERS.findLast((_, index) => chapterUnlocked(profile, index));

export const DIRECTIONS = [
  { x: 0, y: -1, name: 'North' },
  { x: 1, y: 0, name: 'East' },
  { x: 0, y: 1, name: 'South' },
  { x: -1, y: 0, name: 'West' },
];

export const EDGES = [
  { x: 3, y: 0 }, { x: 6, y: 3 }, { x: 3, y: 6 }, { x: 0, y: 3 },
];

export const ROOMS = {
  battle: { name: 'Battle', icon: 'swords', description: 'Fight through a standard enemy encounter.' },
  treasure: { name: 'Treasure', icon: 'chest', description: 'Collect extra gold.' },
  healing: { name: 'Healing', icon: 'heart', description: 'Recover health in a quiet room.' },
  elite: { name: 'Elite', icon: 'skull', description: 'Face more enemies for better rewards.' },
  boss: { name: 'Boss', icon: 'crown' },
};

export const ENEMIES = {
  slime: { name: 'Slime', hp: 1, attack: 1, xp: 2, gold: 5,
    tip: 'Hops one tile at a time. Strike when it moves next to you.' },
  bat: { name: 'Cave Bat', hp: 1, attack: 1, xp: 2, gold: 6,
    tip: 'Flies diagonally but can only bite from the four adjacent tiles.' },
  golem: { name: 'Moss Golem', hp: 2, attack: 2, xp: 3, gold: 9,
    tip: 'Raises its fists, then smashes the four neighboring tiles.' },
  bomb: { name: 'Bomb Slime', hp: 1, attack: 2, xp: 3, gold: 8,
    tip: 'Explodes around itself when defeated or one turn after its fuse lights.' },
  imp: { name: 'Cinder Imp', hp: 1, attack: 2, xp: 3, gold: 8,
    tip: 'Marks your tile for a fireball. Move away or lure another enemy onto it.' },
  boxer: { name: 'Piston Boxer', hp: 2, attack: 1, xp: 4, gold: 11,
    tip: 'Punches you back one tile. Keep spikes away from your heels.' },
  charger: { name: 'Charger', hp: 3, attack: 3, xp: 4, gold: 12,
    tip: 'Rushes down the marked lane and hits everything in its path.' },
  wraith: { name: 'Veil Wraith', hp: 2, attack: 1, xp: 3, gold: 9,
    tip: 'Slips through a wall when the landing tile brings it closer.' },
  priest: { name: 'Lantern Priest', hp: 2, attack: 1, xp: 4, gold: 12,
    tip: 'Restores 1 HP to a wounded ally within three tiles. Needs two turns to recharge.' },
  king: { name: 'Slime King', hp: 15, attack: 2, xp: 12, gold: 40,
    boss: { damage: 2, interval: 4, pattern: 'ring', summons: ['slime', 'slime'] } },
  warden: { name: 'Forge Warden', hp: 18, attack: 3, xp: 15, gold: 55,
    boss: { damage: 3, interval: 3, pattern: 'cross', summons: ['bomb'] } },
  regent: { name: 'Crypt Regent', hp: 22, attack: 3, xp: 18, gold: 70,
    boss: { damage: 3, interval: 4, pattern: 'row', summons: ['charger'] } },
};

export const UPGRADES = {
  dash: { name: 'Knife Dash', icon: 'push', max: 3, text: 'Dash through your target onto clear floor and deal +1 damage per rank. Otherwise attack normally.' },
  thorns: { name: 'Thorn Armor', icon: 'shield', max: 3, text: 'Reflect 1 damage per rank back at enemies that hit you in melee.' },
  whirlwind: { name: 'Whirlwind', icon: 'burst', max: 3, text: 'Every third attack hits all eight tiles around your starting position for 1 extra damage per rank.' },
  power: { name: 'Power Strike', icon: 'swords', max: 5, text: '+1 attack damage per level.' },
  vitality: { name: 'Vitality', icon: 'heart', max: 5, text: '+2 maximum and current HP per level.' },
  iron: { name: 'Iron Skin', icon: 'shield', max: 3, text: '+1 defense per level.' },
  thunder: { name: 'Thunderstep', icon: 'bolt', max: 3, text: 'Every fourth move deals 1 damage per level to enemies on adjacent tiles.' },
  fire: { name: 'Fire Trail', icon: 'flame', max: 3, text: 'Every fifth move leaves fire for three turns. Enemies in the fire take 1 damage per level each turn.' },
  explosive: { name: 'Explosive Kill', icon: 'burst', max: 3, text: 'Every third kill deals 1 damage per level to all eight surrounding tiles.' },
  regeneration: { name: 'Regeneration', icon: 'potion', max: 3, text: 'Recover 1 HP per level after clearing a combat room.' },
  knockback: { name: 'Knockback', icon: 'push', max: 1, text: 'Every third attack pushes a surviving enemy back one tile if the space is free.' },
  fortune: { name: 'Fortune', icon: 'coin', max: 5, text: '+20% gold rewards per level.' },
  vampire: { name: 'Vampire Blade', icon: 'moon', max: 3, text: 'Recover 1 HP per level for every five enemies defeated.' },
};

export const BONUS_CHOICES = {
  bonusGold: { name: 'Gold Cache', icon: 'coin', text: 'Gain 25 run gold.' },
  bonusHeal: { name: 'Restoration', icon: 'potion', text: 'Recover 5 HP.' },
  bonusMoreGold: { name: 'Heavy Pouch', icon: 'chest', text: 'Gain 35 run gold.' },
};

export const TALENTS = {
  strength: { name: 'Strength', icon: 'swords', max: 5, text: '+1 starting attack per level' },
  vitality: { name: 'Vitality', icon: 'heart', max: 5, text: '+2 starting HP per level' },
  defense: { name: 'Defense', icon: 'shield', max: 3, text: '+1 starting defense per level' },
  fortune: { name: 'Fortune', icon: 'coin', max: 5, text: '+5% gold rewards per level' },
  wisdom: { name: 'Wisdom', icon: 'book', max: 5, text: '+5% XP rewards per level' },
};

export const COMBOS = [
  null,
  { name: 'Normal', multiplier: 1 },
  { name: 'Double Kill', multiplier: 1.25 },
  { name: 'Triple Kill', multiplier: 1.5 },
  { name: 'Mega Kill', multiplier: 2 },
  { name: 'CHAOS!', multiplier: 3 },
];

export const GEM_REROLL_COST = 20;
export const EXCHANGES = [
  { gems: 20, gold: 100 }, { gems: 100, gold: 600 }, { gems: 500, gold: 3500 },
];
export const ROOM_CLEAR = { gold: 15, xp: 3 };
export const xpRequired = level => 5 + (level - 1) * 3;
