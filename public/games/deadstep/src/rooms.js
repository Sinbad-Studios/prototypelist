import { CHAPTERS, EDGES, ENEMIES, ROOMS, SIZE } from './config.js?v=8';
import { at, distance, neighbors, position, reachable, same, shuffled } from './grid.js';

const TEMPLATES = [
  [[1, 2], [5, 4]],
  [[2, 2], [2, 4], [4, 2], [4, 4]],
  [[1, 2], [2, 2], [4, 4], [5, 4]],
  [[2, 1], [2, 2], [4, 4], [4, 5]],
  [[1, 4], [2, 4], [4, 2], [5, 2]],
  [[1, 1], [2, 2], [4, 2], [2, 4], [4, 4], [5, 5]],
];

const CHAPTER_TEMPLATES = {
  'ashen-foundry': [
    [[1, 2], [2, 2], [4, 2], [5, 2], [2, 4], [4, 4]],
    [[1, 1], [1, 2], [1, 4], [1, 5], [5, 1], [5, 2], [5, 4], [5, 5]],
    [[1, 2], [2, 2], [2, 3], [4, 3], [4, 4], [5, 4]],
  ],
  'hollow-crypt': [
    [[1, 1], [2, 1], [4, 1], [5, 1], [1, 5], [2, 5], [4, 5], [5, 5]],
    [[2, 1], [2, 2], [2, 4], [2, 5], [4, 1], [4, 2], [4, 4], [4, 5]],
    [[1, 2], [1, 3], [3, 2], [3, 4], [5, 3], [5, 4]],
  ],
};
const BOSS_TEMPLATES = {
  'ashen-foundry': [[1, 1], [5, 1], [1, 5], [5, 5]],
  'hollow-crypt': [[1, 1], [5, 1], [2, 3], [4, 3], [1, 5], [5, 5]],
};

export function roomTypes(chapter, next) {
  if (!Number.isInteger(next) || next < 1 || next > chapter.rooms) return [];
  if (next === chapter.rooms) return ['boss'];
  if (next === 1) return ['battle'];
  if (chapter.exits) return chapter.exits[next - 2];
  if (next === 2 || next === 4 || next === 7) return ['battle'];
  if (next === 3) return ['battle', 'treasure'];
  if (next === 8) return ['battle', 'elite'];
  if (next === 9) return ['elite', 'healing'];
  return ['battle', 'treasure', 'healing', 'elite'];
}

function encounter(number, type, random, chapter) {
  if (type === 'boss') return [chapter.boss];
  if (type === 'healing') return [];
  const [basic, flanker, specialist] = chapter.roster;
  if (type === 'treasure') return chapter.id === CHAPTERS[0].id && number < 4 ? [] : [flanker];
  if (number === 1) return [basic, flanker];

  // Introduce the specialist on the first full battle. Never stack healers.
  const count = type === 'elite' ? 5 : number >= Math.ceil(chapter.rooms / 2) ? 4 : 3;
  const types = [basic, flanker];
  if (number <= 3 || type === 'elite' || random() < .7) types.push(specialist);
  while (types.length < count) types.push(random() < .5 ? basic : flanker);
  return types;
}

export function createEnemy(type, point, id, summoned = false) {
  const { hp, attack, name } = ENEMIES[type];
  return { ...point, id, type, name, hp, maxHp: hp, attack, warning: null, summoned, moves: 0 };
}

export function generateRoom(number, type, entranceEdge, random = Math.random, chapter = CHAPTERS[0]) {
  const start = entranceEdge === null ? { x: 3, y: 3 } : EDGES[entranceEdge];
  const options = number === chapter.rooms ? ['victory'] : roomTypes(chapter, number + 1);
  const exits = options.length > 3 ? shuffled(options, random).slice(0, 3) : options;
  const edges = shuffled(EDGES.map((_, index) => index).filter(index => index !== entranceEdge), random);
  const doors = exits.map((destination, index) => ({
    ...EDGES[edges[index]], edge: edges[index], destination, locked: type === 'boss',
  }));
  const alternate = CHAPTER_TEMPLATES[chapter.id];
  const bossArena = BOSS_TEMPLATES[chapter.id];
  const patterns = type === 'boss' && bossArena ? [bossArena] : alternate
    ? shuffled(alternate, random) : number === 1 ? [TEMPLATES[0]] : shuffled(TEMPLATES.slice(0, number < 7 ? 4 : 6), random);
  const base = () => Array.from({ length: SIZE * SIZE }, (_, index) => ({ ...position(index), kind: 'floor' }));

  let tiles;
  let accessible;
  for (const walls of [...patterns, []]) {
    tiles = base();
    for (const [x, y] of walls) tiles[at({ x, y })].kind = 'wall';
    for (const door of doors) Object.assign(tiles[at(door)], door, { kind: 'door' });
    if (entranceEdge !== null) tiles[at(start)].kind = 'entrance';
    accessible = reachable(start, point => tiles[at(point)].kind !== 'wall');
    if (doors.every(door => accessible.has(at(door))) && neighbors(start).some(point => accessible.has(at(point)))) break;
  }

  const distanceFromDoor = point => doors.every(door => distance(point, door) > 1);
  const candidates = shuffled(tiles.filter(tile =>
    tile.kind === 'floor' && accessible.has(at(tile)) && !same(tile, start)), random);
  const types = encounter(number, type, random, chapter);
  const enemySpots = candidates.filter(point => distance(point, start) >= (number === 1 ? 3 : 2) && distanceFromDoor(point));
  const enemies = types.map((kind, index) => createEnemy(kind, { x: enemySpots[index].x, y: enemySpots[index].y }, index));
  const pickups = candidates.filter(point => !enemies.some(enemy => same(enemy, point)) && distanceFromDoor(point));
  const add = (kind, count, amount) => {
    for (const point of pickups.splice(0, count)) Object.assign(point, { kind, amount });
  };

  add('gold', type === 'treasure' ? 7 : type === 'healing' ? 1 : 2, type === 'treasure' ? 10 : 5);
  if (type === 'healing') {
    const nearEntrance = pickups.findIndex(point => distance(point, start) === 1);
    if (nearEntrance > 0) pickups.unshift(...pickups.splice(nearEntrance, 1));
    add('potion', 3, 4);
  } else if (number !== 1 && type !== 'treasure') {
    add('potion', number === chapter.rooms || random() < 0.45 ? 1 : 0, 4);
    const safeToTrap = pickups.filter(point => distance(point, start) > 1);
    const count = type === 'elite' ? 4 : number >= 7 ? 3 : number >= 4 ? 2 : number >= 3 ? 1 : 0;
    for (const point of safeToTrap.slice(0, count + (chapter.extraTraps ?? 0))) point.kind = 'trap';
  }

  return {
    number, type, name: ROOMS[type].name, tiles, start: { ...start }, doors,
    enemies, nextEnemyId: enemies.length, fire: [], cleared: false,
    clearEligible: (type === 'battle' || type === 'elite' || type === 'boss') && enemies.length > 0,
    bossDefeated: false,
  };
}
