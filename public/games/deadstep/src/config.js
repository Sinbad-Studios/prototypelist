export const SIZE = 7;
export const CHAPTER = 'Forgotten Ruins';
export const LAST_ROOM = 10;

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
  boss: { name: 'Boss', icon: 'crown', description: 'Face the Slime King.' },
};

export const ENEMIES = {
  slime: { name: 'Slime', hp: 1, attack: 1, xp: 2, gold: 5 },
  bomb: { name: 'Bomb Slime', hp: 1, attack: 2, xp: 3, gold: 8 },
  charger: { name: 'Charger', hp: 3, attack: 3, xp: 4, gold: 12 },
  king: { name: 'Slime King', hp: 15, attack: 2, slam: 2, xp: 12, gold: 40 },
};

export const UPGRADES = {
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
export const FIRST_CLEAR_GEMS = 50;
export const ROOM_CLEAR = { gold: 15, xp: 3 };
export const xpRequired = level => 5 + (level - 1) * 3;
