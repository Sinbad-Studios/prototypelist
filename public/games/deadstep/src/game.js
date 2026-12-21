import {
  BONUS_CHOICES, COMBOS, DIRECTIONS, ENEMIES, ROOM_CLEAR, SIZE, UPGRADES, chapterFor, xpRequired,
} from './config.js?v=8';
import { at, distance, inside, lineFrom, neighbors, offset, reachable, same, shuffled, surrounding } from './grid.js';
import { createId } from './id.js';
import { createEnemy, generateRoom, roomTypes } from './rooms.js?v=9';

export class DungeonRun {
  constructor(talents = {}, { random = Math.random, id = createId(), chapterId } = {}) {
    this.id = id;
    this.chapterId = chapterFor(chapterId).id;
    this.random = random;
    this.talents = { ...talents };
    const hp = 10 + (talents.vitality ?? 0) * 2;
    this.player = { id: 'player', hp, maxHp: hp, attack: 1 + (talents.strength ?? 0), defense: talents.defense ?? 0 };
    this.room = generateRoom(1, 'battle', null, random, this.chapter);
    Object.assign(this.player, this.room.start);
    this.status = 'playing';
    this.turn = 0;
    this.level = 1;
    this.xp = 0;
    this.xpRemainder = 0;
    this.gold = 0;
    this.kills = 0;
    this.highestCombo = 0;
    this.moves = 0;
    this.attacks = 0;
    this.revived = false;
    this.godMode = false;
    this.upgrades = {};
    this.levelUp = null;
    this.events = [];
  }

  get chapter() {
    return chapterFor(this.chapterId);
  }

  step(direction) {
    if (this.status !== 'playing' || !DIRECTIONS.some(cardinal => same(cardinal, direction))) return false;
    const target = offset(this.player, direction);
    if (!this.passable(target)) return false;
    if (direction.x) this.player.facing = direction.x;

    const enemy = this.enemyAt(target);
    const tile = this.room.tiles[at(target)];
    const door = !enemy && tile.kind === 'door' && !tile.locked ? tile : null;
    this.status = 'resolving';
    this.turn++;
    this.events = [];
    this.defeated = [];
    this.trapEntries = [];
    if (enemy) {
      this.attacks++;
      this.events.push({ type: 'attack', entity: this.player.id, direction });
      const from = { x: this.player.x, y: this.player.y };
      const beyond = offset(target, direction);
      const dash = this.upgrades.dash && this.free(beyond) && this.room.tiles[at(beyond)].kind === 'floor';
      this.damage(enemy, this.player.attack + (dash ? this.upgrades.dash : 0));
      if (this.upgrades.whirlwind && this.attacks % 3 === 0) {
        this.events.push({ type: 'whirlwind', point: from });
        for (const point of surrounding(from)) {
          const victim = this.enemyAt(point);
          if (victim) this.damage(victim, this.upgrades.whirlwind);
        }
      }
      // Settle the knight's position before resolving explosions.
      if (dash) {
        this.events.push({ type: 'dash', point: target, direction });
        this.move(this.player, beyond);
      } else if (!enemy.hp) this.move(this.player, target);
      this.resolveDeaths();
      if (!same(from, this.player)) this.afterPlayerMove(from);
      if (enemy.hp && this.upgrades.knockback && this.attacks % 3 === 0) {
        const pushed = offset(enemy, direction);
        if (this.free(pushed)) this.move(enemy, pushed);
      }
    } else {
      const from = { x: this.player.x, y: this.player.y };
      this.move(this.player, target);
      this.afterPlayerMove(from);
    }

    if (!door) {
      for (const actor of [...this.room.enemies]) {
        if (this.player.hp <= 0 || this.room.bossDefeated) break;
        if (actor.hp > 0) this.act(actor);
        this.resolveDeaths();
      }
      this.resolveHazards();
    }

    this.awardTurn();
    this.room.enemies = this.room.enemies.filter(actor => actor.hp > 0);
    if (door && this.player.hp > 0 && door.destination !== 'victory') this.enter(door);
    this.finishTurn();
    return true;
  }

  passable(point) {
    return inside(point) && this.room.tiles[at(point)].kind !== 'wall';
  }

  enemyAt(point) {
    return this.room.enemies.find(enemy => enemy.hp > 0 && same(enemy, point));
  }

  free(point) {
    return this.passable(point) && !same(this.player, point) && !this.enemyAt(point);
  }

  entities() {
    return [this.player, ...this.room.enemies].filter(entity => entity.hp > 0);
  }

  move(entity, point) {
    const from = { x: entity.x, y: entity.y };
    entity.x = point.x;
    entity.y = point.y;
    this.events.push({ type: 'move', entity: entity.id, from, point: { ...point } });
    if (this.room.tiles[at(point)].kind === 'trap') this.trapEntries.push({ entity, point: { ...point } });
    if (entity !== this.player) return;

    const tile = this.room.tiles[at(point)];
    if (tile.kind === 'gold') {
      this.gainGold(tile.amount, point);
      tile.kind = 'floor';
    } else if (tile.kind === 'potion') {
      this.heal(tile.amount);
      tile.kind = 'floor';
    }
  }

  afterPlayerMove(from) {
    this.moves++;
    if (this.upgrades.fire && this.moves % 5 === 0) {
      this.room.fire = this.room.fire.filter(tile => !same(tile, from));
      this.room.fire.push({ ...from, damage: this.upgrades.fire, expires: this.turn + 3 });
    }
    if (this.player.hp > 0 && this.upgrades.thunder && this.moves % 4 === 0) {
      for (const point of neighbors(this.player)) {
        this.events.push({ type: 'spark', point });
        const enemy = this.enemyAt(point);
        if (enemy) this.damage(enemy, this.upgrades.thunder);
      }
      this.resolveDeaths();
    }
  }

  damage(entity, amount) {
    if (entity === this.player && this.godMode) return false;
    if (entity.hp <= 0) return false;
    const damage = Math.max(1, amount - (entity.defense ?? 0));
    entity.hp = Math.max(0, entity.hp - damage);
    this.events.push({ type: 'damage', point: { x: entity.x, y: entity.y }, target: entity.id, amount: damage });
    return entity.hp === 0;
  }

  heal(amount) {
    if (this.player.hp <= 0) return;
    const gained = Math.min(amount, this.player.maxHp - this.player.hp);
    this.player.hp += gained;
    if (gained) this.events.push({ type: 'heal', point: { x: this.player.x, y: this.player.y }, amount: gained });
  }

  blast(origin, amount, source) {
    const point = { x: origin.x, y: origin.y };
    this.events.push({ type: 'blast', point, source });
    const affected = surrounding(point);
    for (const entity of this.entities()) {
      if (affected.some(tile => same(entity, tile))) this.damage(entity, amount);
    }
  }

  resolveDeaths() {
    // A queue preserves the order of simultaneous kills even when another blast adds deaths.
    const pending = [];
    const enqueue = () => {
      for (const enemy of this.room.enemies) {
        if (enemy.hp === 0 && !enemy.deathResolved) {
          enemy.deathResolved = true;
          pending.push(enemy);
        }
      }
    };
    enqueue();
    for (const enemy of pending) {
      const point = { x: enemy.x, y: enemy.y };
      this.defeated.push(enemy);
      this.kills++;
      this.events.push({ type: 'death', point, enemy: enemy.type });
      if (ENEMIES[enemy.type].boss && !enemy.debugSpawn) {
        this.room.bossDefeated = true;
        for (const door of this.room.doors) {
          door.locked = false;
          this.room.tiles[at(door)].locked = false;
        }
      }
      if (enemy.type === 'bomb') this.blast(enemy, enemy.attack, 'bomb');
      if (this.upgrades.explosive && this.kills % 3 === 0) this.blast(enemy, this.upgrades.explosive, 'upgrade');
      if (this.upgrades.vampire && this.kills % 5 === 0) this.heal(this.upgrades.vampire);
      enqueue();
    }
  }

  approach(enemy) {
    const currentDistance = distance(enemy, this.player);
    const target = neighbors(enemy).find(point => distance(point, this.player) < currentDistance && this.free(point));
    if (target) this.move(enemy, target);
  }

  strike(enemy) {
    const direction = { x: this.player.x - enemy.x, y: this.player.y - enemy.y };
    this.events.push({ type: 'attack', entity: enemy.id, direction });
    this.damage(this.player, enemy.attack);
    if (this.upgrades.thorns) {
      this.events.push({ type: 'spark', point: { x: enemy.x, y: enemy.y } });
      this.damage(enemy, this.upgrades.thorns);
    }
  }

  // A marked attack keeps its original targets even if its caster is pushed.
  cast(enemy) {
    const { type, points } = enemy.warning;
    enemy.warning = null;
    this.events.push({ type, entity: enemy.id, from: { x: enemy.x, y: enemy.y }, points });
    for (const target of this.entities()) {
      if (target !== enemy && points.some(point => same(point, target))) this.damage(target, enemy.attack);
    }
  }

  mend(enemy) {
    if (enemy.cooldown) {
      enemy.cooldown--;
      return false;
    }
    const ally = this.room.enemies.find(other => other !== enemy && other.hp > 0 &&
      other.hp < other.maxHp && distance(enemy, other) <= 3);
    if (!ally) return false;
    ally.hp++;
    enemy.cooldown = 2;
    const point = { x: ally.x, y: ally.y };
    this.events.push({ type: 'mend', entity: enemy.id, from: { x: enemy.x, y: enemy.y }, point });
    this.events.push({ type: 'heal', target: ally.id, point, amount: 1 });
    return true;
  }

  phase(enemy) {
    for (const direction of DIRECTIONS) {
      const barrier = offset(enemy, direction);
      const landing = offset(barrier, direction);
      if (this.passable(barrier) || !this.free(landing) || distance(landing, this.player) >= distance(enemy, this.player)) continue;
      this.events.push({ type: 'phase', entity: enemy.id, point: { x: enemy.x, y: enemy.y } });
      this.move(enemy, landing);
      return true;
    }
    return false;
  }

  act(enemy) {
    const range = distance(enemy, this.player);
    const adjacent = range === 1;
    if (ENEMIES[enemy.type].boss) return this.actBoss(enemy, adjacent);
    if (enemy.type === 'golem' || enemy.type === 'imp') {
      if (enemy.warning) return this.cast(enemy);
      if (enemy.type === 'golem' && adjacent) {
        enemy.warning = { type: 'smash', points: neighbors(enemy).filter(point => this.passable(point)) };
      } else if (enemy.type === 'imp' && range <= 3) {
        enemy.warning = { type: 'fireball', points: [{ x: this.player.x, y: this.player.y }] };
      } else this.approach(enemy);
    } else if (enemy.type === 'bomb') {
      if (enemy.warning) enemy.hp = 0;
      else if (adjacent) enemy.warning = { type: 'bomb' };
      else this.approach(enemy);
    } else if (enemy.type === 'charger') {
      if (enemy.warning) {
        const line = this.chargeLine(enemy);
        enemy.warning = null;
        for (const point of line) {
          const target = same(this.player, point) ? this.player : this.enemyAt(point);
          if (target) {
            this.damage(target, enemy.attack);
            this.resolveDeaths();
          }
          if (enemy.hp <= 0 || this.player.hp <= 0) break;
        }
        this.events.push({ type: 'charge', entity: enemy.id, points: line });
        const destination = line.findLast(point => this.free(point));
        if (destination && enemy.hp > 0 && this.player.hp > 0) this.move(enemy, destination);
      } else if (enemy.x === this.player.x || enemy.y === this.player.y) {
        const direction = { x: Math.sign(this.player.x - enemy.x), y: Math.sign(this.player.y - enemy.y) };
        if (lineFrom(enemy, direction, point => this.passable(point)).some(point => same(point, this.player))) {
          enemy.warning = { type: 'charge', direction };
        } else {
          this.approach(enemy);
        }
      } else {
        this.approach(enemy);
      }
    } else {
      if (enemy.type === 'priest' && this.mend(enemy)) return;
      if (adjacent) {
        this.strike(enemy);
        if (enemy.type === 'boxer' && enemy.hp > 0 && this.player.hp > 0) {
          const beyond = { x: 2 * this.player.x - enemy.x, y: 2 * this.player.y - enemy.y };
          if (this.free(beyond) && this.room.tiles[at(beyond)].kind !== 'door') {
            this.move(this.player, beyond);
          }
        }
        return;
      }
      if (enemy.type === 'bat') {
        const dx = Math.sign(this.player.x - enemy.x);
        const dy = Math.sign(this.player.y - enemy.y);
        const diagonal = { x: enemy.x + dx, y: enemy.y + dy };
        if (dx && dy && this.free(diagonal)) return this.move(enemy, diagonal);
      }
      if (enemy.type === 'wraith' && this.phase(enemy)) return;
      this.approach(enemy);
    }
  }

  actBoss(enemy, adjacent) {
    const { damage, interval, pattern, summons } = ENEMIES[enemy.type].boss;
    enemy.moves++;
    if (enemy.warning) {
      const marked = enemy.warning.points;
      enemy.warning = null;
      this.events.push({ type: 'slam', entity: enemy.id, points: marked });
      for (const entity of this.entities()) {
        if (entity !== enemy && marked.some(point => same(point, entity))) this.damage(entity, damage);
      }
      return;
    }

    const summoned = this.room.enemies.filter(other => other.summoned && other.hp > 0).length;
    if (enemy.moves >= 2 && (enemy.moves - 2) % 5 === 0 && summoned + summons.length <= 4) {
      const spawn = surrounding(enemy).filter(point => this.free(point));
      if (spawn.length >= summons.length) {
        for (const [index, type] of summons.entries()) {
          const point = spawn[index];
          this.room.enemies.push(createEnemy(type, point, this.room.nextEnemyId++, true));
          this.events.push({ type: 'spark', point });
        }
        return;
      }
    }
    if (enemy.moves % interval === 0) {
      enemy.warning = { type: 'slam', points: this.bossWarning(enemy, pattern) };
    } else if (adjacent) {
      this.strike(enemy);
    } else {
      this.approach(enemy);
    }
  }

  bossWarning(enemy, pattern) {
    if (pattern === 'cross') {
      return DIRECTIONS.flatMap(direction => lineFrom(enemy, direction, point => this.passable(point)));
    }
    const points = pattern === 'row'
      ? Array.from({ length: SIZE }, (_, x) => ({ x, y: this.player.y }))
      : surrounding(enemy);
    return points.filter(point => !same(enemy, point) && this.passable(point));
  }

  chargeLine(enemy) {
    return lineFrom(enemy, enemy.warning.direction, point => this.passable(point));
  }

  telegraphs() {
    const marked = new Map();
    for (const enemy of this.room.enemies) {
      if (!enemy.warning) continue;
      const { type, points } = enemy.warning;
      const affected = type === 'bomb' ? surrounding(enemy) : type === 'charge' ? this.chargeLine(enemy) : points;
      for (const point of affected) if (this.passable(point)) marked.set(at(point), type);
    }
    return marked;
  }

  resolveHazards() {
    for (const { entity, point } of this.trapEntries) {
      if (entity.hp > 0) {
        this.events.push({ type: 'spikes', point });
        this.damage(entity, 1);
        this.resolveDeaths();
      }
    }
    for (const fire of this.room.fire) {
      const enemy = this.enemyAt(fire);
      if (enemy) {
        this.damage(enemy, fire.damage);
        this.resolveDeaths();
      }
    }
    this.room.fire = this.room.fire.filter(tile => tile.expires > this.turn + 1);
  }

  gainGold(base, point) {
    const bonus = 5 * (this.talents.fortune ?? 0) + 20 * (this.upgrades.fortune ?? 0);
    const gained = Math.floor((base * (100 + bonus)) / 100);
    this.gold += gained;
    this.events.push({ type: 'gold', amount: gained, point: { x: point.x, y: point.y } });
  }

  gainXp(base) {
    const scaled = base * (100 + 5 * (this.talents.wisdom ?? 0)) + this.xpRemainder;
    this.xp += Math.floor(scaled / 100);
    this.xpRemainder = scaled % 100;
  }

  awardTurn() {
    if (this.defeated.length) {
      const count = this.defeated.length;
      const combo = COMBOS[Math.min(count, 5)];
      const baseGold = this.defeated.reduce((sum, enemy) => sum + ENEMIES[enemy.type].gold, 0);
      const xp = this.defeated.reduce((sum, enemy) => sum + ENEMIES[enemy.type].xp, 0);
      this.gainGold(baseGold * combo.multiplier, this.player);
      this.gainXp(xp);
      this.highestCombo = Math.max(this.highestCombo, count);
      if (count > 1) this.events.push({ type: 'combo', label: combo.name, multiplier: combo.multiplier });
    }
    if (this.room.clearEligible && !this.room.cleared && this.room.enemies.every(enemy => enemy.hp <= 0)) {
      this.room.cleared = true;
      this.gainGold(ROOM_CLEAR.gold, this.player);
      this.gainXp(ROOM_CLEAR.xp);
      this.heal(this.upgrades.regeneration ?? 0);
      this.events.push({ type: 'clear' });
    }
  }

  enter(door) {
    this.status = 'transition';
    this.room = generateRoom(this.room.number + 1, door.destination, (door.edge + 2) % 4, this.random, this.chapter);
    Object.assign(this.player, this.room.start);
    this.events = this.events.filter(event => event.type === 'combo' || event.type === 'clear');
    this.events.push({ type: 'room' });
  }

  finishTurn() {
    if (this.player.hp === 0) {
      this.status = this.revived ? 'defeat' : 'revive';
    } else if (this.room.number === this.chapter.rooms && this.room.bossDefeated) {
      this.status = 'victory';
    } else if (this.xp >= xpRequired(this.level)) {
      this.xp -= xpRequired(this.level);
      this.level++;
      this.levelUp = { choices: this.choices(), rerolled: false };
      this.status = 'levelUp';
    } else {
      this.status = 'playing';
    }
  }

  choices(excluding = []) {
    const eligible = Object.keys(UPGRADES).filter(id => (this.upgrades[id] ?? 0) < UPGRADES[id].max);
    const ordered = [
      ...shuffled(eligible.filter(id => !excluding.includes(id)), this.random),
      ...shuffled(eligible.filter(id => excluding.includes(id)), this.random),
    ];
    return [...ordered, ...shuffled(Object.keys(BONUS_CHOICES), this.random)].slice(0, 3);
  }

  reroll() {
    if (this.status !== 'levelUp' || this.levelUp.rerolled) return false;
    this.levelUp.choices = this.choices(this.levelUp.choices);
    this.levelUp.rerolled = true;
    return true;
  }

  selectUpgrade(id) {
    if (this.status !== 'levelUp' || !this.levelUp.choices.includes(id)) return false;
    if (Object.hasOwn(UPGRADES, id)) {
      if (!this.#increaseSkillRank(id)) return false;
    } else if (Object.hasOwn(BONUS_CHOICES, id)) {
      this.events = [];
      if (id === 'bonusHeal') this.heal(5);
      else this.gainGold(id === 'bonusGold' ? 25 : 35, this.player);
    } else {
      return false;
    }
    this.levelUp = null;
    this.finishTurn();
    return true;
  }

  debugJump(chapterId, number, type) {
    const chapter = chapterFor(chapterId);
    if (this.status !== 'playing' || chapter.id !== chapterId || !roomTypes(chapter, number).includes(type)) return false;
    this.room = generateRoom(number, type, number === 1 ? null : 2, this.random, chapter);
    this.chapterId = chapter.id;
    Object.assign(this.player, this.room.start);
    this.events = [{ type: 'room' }];
    this.trapEntries = [];
    this.defeated = [];
    return true;
  }

  debugSpawn(type, far = false) {
    if (this.status !== 'playing' || !Object.hasOwn(ENEMIES, type)) return false;
    const access = reachable(this.player, point => this.passable(point));
    const spots = this.room.tiles.filter(tile => tile.kind === 'floor' && access.has(at(tile)) &&
      this.free(tile) && !this.room.fire.some(fire => same(fire, tile)));
    spots.sort((a, b) => (far ? -1 : 1) * (distance(a, this.player) - distance(b, this.player)));
    if (!spots.length) return false;
    const { x, y } = spots[0];
    const enemy = createEnemy(type, { x, y }, this.room.nextEnemyId++);
    enemy.debugSpawn = true;
    this.room.enemies.push(enemy);
    this.events = [];
    return enemy;
  }

  debugUpgrade(id) {
    return this.status === 'playing' && Object.hasOwn(UPGRADES, id) && this.#increaseSkillRank(id);
  }

  #increaseSkillRank(id) {
    const rank = this.upgrades[id] ?? 0;
    if (rank >= UPGRADES[id].max) return false;
    this.events = [];
    this.upgrades[id] = rank + 1;
    if (id === 'power') this.player.attack++;
    if (id === 'vitality') {
      this.player.maxHp += 2;
      this.heal(2);
    }
    if (id === 'iron') this.player.defense++;
    return true;
  }

  revive() {
    if (this.status !== 'revive' || this.revived) return false;
    this.player.hp = Math.ceil(this.player.maxHp / 2);
    this.revived = true;
    this.events = [{ type: 'heal', point: { x: this.player.x, y: this.player.y }, amount: this.player.hp }];
    this.finishTurn();
    return true;
  }

  end() {
    if (!['revive', 'playing'].includes(this.status)) return false;
    this.status = 'defeat';
    return true;
  }
}
