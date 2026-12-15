// A state is a planning snapshot. resolveRound never mutates the snapshot or the
// plans. Drawing, targeting, crits and discards share the battle's RNG cursor.
import { BY_ID, HEROES, starterDeck, validDeck } from './cards.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// Protect exact half points from binary error across chained percentages.
const rounded = v => Math.round(v + v * Number.EPSILON * 4);
export const levelOf = (chapter, stage) => (chapter - 1) * 5 + stage;
export const chapterOf = level => ({ chapter: Math.ceil(level / 5), stage: (level - 1) % 5 + 1 });
export const statMultiplier = (c, s) => 1 + .14 * (c - 1) + .03 * (s - 1) + (s === 5 ? .35 : 0);
export const HAZARDS = ['Iron Fog', 'Scorching Floor', 'Arcane Surge'];
export const suddenDeath = round => Math.max(0, 20 * (round - 9));
export const starMult = stars => 1 + .05 * ((stars || 1) - 1);

export function random(cursor) {
  // Mulberry32. The cursor is also cloned for speculative rounds.
  let n = cursor.rng = (cursor.rng + 0x6D2B79F5) >>> 0;
  n = Math.imul(n ^ (n >>> 15), n | 1);
  n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
  return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
}

export function shuffle(cursor, items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random(cursor) * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const conditions = new Set(['Fear', 'Stun', 'Weak', 'Speed Down', 'Vulnerable', 'Poison', 'Bleed', 'Burn',
  'Silence', 'Target Lock', 'Chill', 'Armor Break', 'Caltrops', 'Skill Down', 'Disarm', 'Pinned', 'Stasis']);
const initiative = new Set(['Speed Up', 'Speed Down', 'Chill', 'Armor Break']);
const has = (f, kind) => f.status.some(s => !s.next && s.kind === kind);
function sum(f, kind) {
  let total = 0;
  for (const s of f.status) if (!s.next && s.kind === kind) total += s.value;
  return total;
}
function remove(f, ...kinds) {
  f.status = f.status.filter(s => !kinds.includes(s.kind));
}
function consume(f, kind) {
  const i = f.status.findIndex(s => !s.next && s.kind === kind);
  return i < 0 ? 0 : f.status.splice(i, 1)[0].value;
}

export const effectiveSpeed = f => Math.max(0, f.speed * (100 + sum(f, 'Speed Up') - sum(f, 'Speed Down') - sum(f, 'Chill')) / 100);
export const effectiveSkill = f => f.skill * Math.max(0, 100 + sum(f, 'Skill Up') - sum(f, 'Skill Down')) / 100;
export function compareOrder(a, b) {
  return Number(has(a, 'Stasis')) - Number(has(b, 'Stasis')) || effectiveSpeed(b) - effectiveSpeed(a)
    || a.hp - b.hp || effectiveSkill(b) - effectiveSkill(a) || b.morale - a.morale || a.slot - b.slot || a.side - b.side;
}
export const turnOrder = state => state.fighters.filter(f => f.hp).sort(compareOrder);

export function advantage(role, other) {
  const type = r => r === 'Vanguard' ? 0 : r === 'Skirmisher' ? 1 : 2;
  const d = (type(other) - type(role) + 3) % 3;
  return d === 1 ? 1.15 : d === 2 ? .85 : 1;
}

export const critChance = (morale, speed, bonus = 0) => clamp(morale * .45 - speed * .15 + bonus, 2, 65);
export const lastStandTicks = (morale, excess, bonus = 0) => excess < morale * 1.5 ? Math.floor(morale / 20) + bonus : 0;

export function damageFor(attack, actor, target, signature, combo, crit, factor = 1) {
  const bonus = combo >= 2 ? attack * effectiveSkill(actor) / 500 : 0;
  const atk = Math.max(0, 100 + sum(actor, 'Attack Up') - sum(actor, 'Weak') + (has(actor, 'Showdown') ? 40 : 0)) / 100;
  const taken = has(target, 'Vulnerable') ? 1.25 : 1;
  const base = attack * advantage(actor.role, target.role) * (signature ? 1.1 : 1);
  return rounded(base * factor * atk * taken * (crit ? 2 : 1) + bonus);
}

function draw(state, team, count) {
  while (team.hand.length < 12 && count > 0) {
    if (!team.pile.length) {
      if (!team.discard.length) break;
      team.pile = shuffle(state, team.discard);
      team.discard = [];
    }
    const card = team.pile.pop();
    if (!state.fighters[card.owner].hp) continue;
    team.hand.push(card);
    count--;
  }
}

export function createBattle({ seed, squads, boss = false, hazard = '', opening = [], raid = false }) {
  const b = { seed, rng: seed >>> 0, round: 1, winner: null, fighters: [], teams: [], hazard, boss, focus: raid ? 'core' : null };
  squads.forEach((squad, side) => {
    const team = { energy: side && boss ? 4 : 3, hand: [], pile: [], discard: [], next: 0 };
    b.teams.push(team);
    squad.forEach((spec, slot) => {
      const { hero, level = 1, mult = 1, hpMult = 1, name, cards = starterDeck(hero), stars = {}, part } = spec;
      const base = HEROES[hero];
      if (!validDeck(hero, cards)) throw new Error(`Illegal deck: ${hero}`);
      const maxHp = Math.max(1, rounded((base.hp + (level - 1) * 18) * mult * hpMult));
      const id = b.fighters.length;
      b.fighters.push({ id, hero, level, mult, side, slot, home: slot, name: name || base.name, part,
        range: base.range, role: base.role, speed: Math.round(base.speed * mult), skill: Math.round(base.skill * mult),
        morale: Math.round(base.morale * mult), maxHp, hp: maxHp, shield: 0, carry: 0, status: [], ticks: 0,
        shieldHits: 0, hurt: false, hurtLast: false, reborn: false,
        attack: Math.max(...cards.map(key => BY_ID[key].attack * mult * starMult(stars[key]))),
      });
      for (const key of cards) for (let i = 0; i < 2; i++) {
        team.pile.push({ key: team.pile.length, owner: id, id: key, cost: BY_ID[key].cost, star: stars[key] || 1 });
      }
    });
    shuffle(b, team.pile);
    // Tutorial deals select real copies; the other draws still use the shuffle.
    for (const request of opening[side] || []) {
      const i = team.pile.findIndex(c => c.id === request || (c.id === request.id && b.fighters[c.owner].hero === request.hero));
      if (i >= 0 && team.hand.length < 6) team.hand.push(team.pile.splice(i, 1)[0]);
    }
    draw(b, team, 6 - team.hand.length);
    team.deck = [...team.hand, ...team.pile];
  });
  return b;
}

function copy(b) {
  return { ...b, fighters: b.fighters.map(f => ({ ...f, status: f.status.slice() })),
    teams: b.teams.map(t => ({ ...t, hand: t.hand.slice(), pile: t.pile.slice(), discard: t.discard.slice() })) };
}

function blocked(f, c) {
  return !f.hp || (has(f, 'Silence') && BY_ID[c.id].type === 'Buff') || (has(f, 'Disarm') && f.range === 'Ranged');
}
const surge = (b, c) => b.hazard === 'Arcane Surge' && c.cost === 0 ? 20 : 0;
const permanent = s => s.kind === 'Armor Break' && s.turns === Infinity;

// Plans contain physical card keys (never IDs). Removing/reordering a card
// reruns the quote so duplicate copies and conditional discounts stay correct.
export function quote(b, side, keys) {
  const t = b.teams[side], selected = [], counts = [];
  let energy = t.energy;
  for (const key of keys) {
    const c = t.hand.find(h => h.key === key);
    if (!c || selected.includes(c) || blocked(b.fighters[c.owner], c)) return { valid: false, reason: 'Unavailable' };
    counts[c.owner] = (counts[c.owner] || 0) + 1;
    if (counts[c.owner] > 4) return { valid: false, reason: 'Four cards per fighter' };
    selected.push(c);
    energy += (BY_ID[c.id].credit || 0) - c.cost;
  }
  for (const c of selected) if (!c.cost && BY_ID[c.id].discountCombo && counts[c.owner] < 2) energy--;
  return { valid: energy >= 0, energy: Math.min(energy, 10), selected, reason: energy < 0 ? 'Not enough energy' : '' };
}

const living = (b, side) => b.fighters.filter(f => f.hp && f.side === side).sort((a, b) => a.slot - b.slot);
export function focusPart(b, part) {
  if (!b.focus || !part || !living(b, 1).some(f => f.part === part)) return b;
  return { ...b, focus: part };
}
const area = new Set(['line', 'bounce', 'all', 'pair', 'random']);
function targets(b, user, card, preview = false) {
  let list = living(b, 1 - user.side);
  if (!list.length) return [];
  const pick = a => a[preview ? 0 : Math.floor(random(b) * a.length)];
  switch (card.aim) {
    case 'all': return list;
    case 'line': return list.slice(0, 2);
    case 'bounce': return list.length === 1 ? list : [list[0], pick(list.slice(1))];
    case 'pair': return (preview ? list : shuffle(b, list)).slice(0, 2);
    case 'random': return [pick(list)];
  }
  if (!card.tracer && list.length > 1) {
    const visible = list.filter(f => !has(f, 'Stealth'));
    if (visible.length) list = visible;
  }
  if (!card.direct) {
    const taunt = list.find(f => has(f, 'Taunt'));
    if (taunt) return [taunt];
    const locked = list.filter(f => has(f, 'Target Lock'));
    if (locked.length) list = locked;
  }
  switch (card.aim) {
    case 'fastest': list.sort((a, b) => effectiveSpeed(b) - effectiveSpeed(a)); break;
    case 'lowest': list.sort((a, b) => a.hp - b.hp); break;
    case 'shield': list.sort((a, b) => b.shield - a.shield); break;
    case 'attack': list.sort((a, b) => b.attack - a.attack); break;
    case 'back': list.reverse(); break;
    default:
      if (!user.side && !card.direct && b.focus) {
        const part = list.find(f => f.part === b.focus);
        if (part) return [part];
      }
      if (!card.direct && has(list[0], 'Retreat')) {
        const other = list.find(f => f.hp > list[0].hp);
        if (other) return [other];
      }
  }
  return [list[0]];
}

export function planningView(b, side) {
  const team = b.teams[side];
  return {
    round: b.round, energy: team.energy, enemyEnergy: b.teams[1 - side].energy, seed: b.seed,
    allies: living(b, side), enemies: living(b, 1 - side), order: turnOrder(b),
    hand: team.hand.map(c => {
      const user = b.fighters[c.owner], card = BY_ID[c.id];
      const factor = user.mult * starMult(c.star) * (card.pool === user.hero ? 1.1 : 1);
      return { ...c, user, card, disabled: blocked(user, c), targets: targets(b, user, card, true),
        attack: rounded(card.attack * factor + surge(b, c) * (card.pool === user.hero ? 1.1 : 1)),
        shield: rounded(card.shield * factor) };
    }),
  };
}

// A CombatActionEvent carries the post-impact frame. Playback never has to
// re-run a roll or read future HP, even for counters between two burst hits.
class Round {
  constructor(b, log) {
    this.state = copy(b);
    this.events = log ? [] : null;
    this.applied = [];
    this.has = has;
    this.speed = effectiveSpeed;
    this.remove = remove;
    this.queues = b.fighters.map(() => []);
  }

  emit(type, a, t, data) {
    if (!this.events) return;
    this.events.push({ type, attackerId: a.id, targetId: t.id, cardId: this.card?.id || null,
      damage: 0, isCrit: false, isKilled: false, enteredLastStand: false, appliedBuffs: this.applied,
      units: this.state.fighters.map(f => ({ ...f, status: f.status.slice() })), ...data });
    this.applied = [];
  }

  allies() { return living(this.state, this.user.side); }
  enemies() { return living(this.state, 1 - this.user.side); }
  adjacent(f) { return living(this.state, f.side).filter(other => Math.abs(f.slot - other.slot) === 1); }
  before() { return this.order.indexOf(this.user) < this.order.indexOf(this.target); }
  reserve() { return this.opponent.energy; }
  energy(n) { this.team.energy = Math.min(10, this.team.energy + n); }
  drain(n) { this.opponent.energy = Math.max(0, this.opponent.energy - n); }
  nextEnergy() { this.team.next++; }
  draw(n) { draw(this.state, this.team, n); }
  cycle() {
    if (this.team.hand.length) this.team.pile.unshift(this.team.hand.shift());
    this.draw(1);
  }
  discount() {
    const first = this.team.hand[0];
    if (first?.cost) this.team.hand[0] = { ...first, cost: first.cost - 1 };
  }
  discard() {
    const { hand, discard } = this.opponent;
    if (hand.length) discard.push(...hand.splice(Math.floor(random(this.state) * hand.length), 1));
  }

  give(f, kind, turns, value = 1, next = false) {
    if (!f.hp || (kind === 'Speed Up' && has(f, 'Pinned')) ||
      ((kind === 'Stun' || kind === 'Fear') && has(f, 'Discipline'))) return;
    if (kind === 'Burn' || kind === 'Chill') remove(f, kind);
    if (initiative.has(kind)) turns++;
    if (kind === 'Stun') next = !this.before() || !this.queues[f.id].some(c => BY_ID[c.id].attack || surge(this.state, c));
    f.status.push({ kind, turns, value, next, bad: conditions.has(kind) });
    if (this.events) this.applied.push({ targetId: f.id, kind, value, turns });
  }
  cleanse() { this.user.status = this.user.status.filter(s => !s.bad || permanent(s)); }
  dispel(steal) {
    const a = this.target.status;
    const i = a.findIndex(s => !s.bad && s.kind !== 'Showdown');
    if (i < 0) return;
    const [s] = a.splice(i, 1);
    if (steal) {
      this.user.status.push(s);
      if (this.events) this.applied.push({ targetId: this.user.id, ...s });
    }
  }
  duel() {
    if (!this.target.hp) return;
    for (const f of [this.user, this.target]) {
      this.give(f, 'Showdown', Infinity, f === this.user ? this.target.id : this.user.id);
    }
  }
  pushBack() {
    const t = this.target, other = this.enemies().find(f => f.slot > t.slot);
    if (other && t.hp) [other.slot, t.slot] = [t.slot, other.slot];
  }
  heal(f, amount) {
    if (!f?.hp || f.ticks || has(f, 'Burn')) return;
    const healed = Math.min(amount, f.maxHp - f.hp);
    f.hp += healed;
    if (healed) this.emit('heal', this.user, f, { healed });
  }
  protect(f, amount) {
    const rate = Math.max(0, 1 - sum(f, 'Armor Break') / 100) * (has(f, 'Showdown') ? .5 : 1);
    const shield = rounded(amount * rate * (this.state.hazard === 'Iron Fog' ? 1.2 : 1));
    f.shield += shield;
    return shield;
  }
  lock(plans) {
    this.budgets = this.state.teams.map(t => t.energy);
    plans.forEach((keys, side) => {
      const t = this.state.teams[side], q = quote(this.state, side, keys);
      if (!q.valid) throw new Error(`Invalid plan: ${q.reason}`);
      t.energy = q.energy;
      t.hand = t.hand.filter(c => !keys.includes(c.key));
      for (const c of q.selected) this.queues[c.owner].push(c);
    });
    for (const f of this.state.fighters) {
      this.user = f;
      for (const c of this.queues[f.id]) {
        const card = this.card = BY_ID[c.id];
        this.grant = this.protect(f, card.shield * starMult(c.star) * f.mult * (card.pool === f.hero ? 1.1 : 1));
        card.guard?.(this);
        if (this.grant || card.guard) this.emit('shield', f, f, { amount: this.grant });
      }
    }
    this.order = turnOrder(this.state);
    this.firstActor = this.order.find(f => this.queues[f.id].length);
  }

  knockout(f) {
    f.hp = f.ticks = f.shield = 0;
    for (const other of this.state.fighters) {
      other.status = other.status.filter(s => s.kind !== 'Showdown' || (other !== f && s.value !== f.id));
    }
  }
  tick(f) {
    if (f.ticks && --f.ticks === 0) {
      this.knockout(f);
      this.emit('collapse', f, f, { isKilled: true, label: 'Last Stand' });
    }
  }
  // All HP loss, including DoTs and reactions, goes through the same transition.
  wound(f, amount) {
    if (amount > 0) f.hurt = true;
    if (f.ticks) {
      if ((f.ticks -= 2) <= 0) this.knockout(f);
    } else if (amount >= f.hp) {
      f.ticks = lastStandTicks(f.morale, amount - f.hp, has(f, 'Resolve') ? 2 : 0);
      if (f.ticks) { f.hp = 1; return true; }
      this.knockout(f);
    } else f.hp -= amount;
    return false;
  }
  fixed(f, amount, label, counter = null) {
    if (!amount || !f.hp) return;
    const absorbed = counter ? Math.min(f.shield, amount) : 0;
    f.shield -= absorbed;
    const enteredLastStand = this.wound(f, amount - absorbed);
    this.emit(counter ? 'counter' : 'dot', counter || f, f, {
      label, damage: amount, absorbed, enteredLastStand, isKilled: !f.hp,
    });
  }
  strike(raw, aoe) {
    const { user: a, target: t, card, state: b } = this;
    if (!card.quiet && a.range === 'Melee' && has(t, 'Brace Pike')) {
      this.fixed(a, 80, 'Brace Pike', t);
      if (!a.hp) return;
    }
    const initial = t.shield;
    if (card.strip) t.shield = Math.max(0, t.shield - card.strip);
    const power = card.power?.(this) || {};
    const chance = critChance(a.morale, effectiveSpeed(t), sum(a, 'Morale Up') + this.precision + (power.crit || 0));
    const isCrit = !!power.forced || random(b) * 100 < chance;
    const base = raw * this.scale + (power.extra || 0) + this.flat;
    const factor = (power.mult || 1) * this.reload * (aoe && has(t, 'Fortified') ? .75 : 1);
    let damage = damageFor(base, a, t, card.pool === a.hero, this.combo, isCrit, factor);
    if (isCrit && has(t, 'Brace')) damage = Math.round(damage / 2);
    const ratio = card.shatter ? 2 : 1;
    const absorbed = card.pierce ? 0 : Math.min(t.shield, damage * ratio);
    t.shield -= absorbed;
    this.broke = initial > 0 && !t.shield;
    const enteredLastStand = this.wound(t, damage - Math.ceil(absorbed / ratio));
    this.landed++;
    if (isCrit) {
      this.crits++;
      if (this.quiver) this.draw(1);
    }
    if (!t.hp) this.kills++;
    card.hit?.(this);
    let counter = 0;
    if (!card.quiet && initial && !card.pierce) {
      if (++t.shieldHits === 2 && has(t, 'Kinetic')) {
        this.opponent.energy = Math.min(10, this.opponent.energy + sum(t, 'Kinetic'));
      }
      if (has(t, 'Deflect')) counter += Math.round(absorbed * .4);
      if (this.broke) {
        counter += 65 * consume(t, 'Riposte');
        const mana = sum(t, 'Mana Shield');
        if (mana) { remove(t, 'Mana Shield'); this.give(t, 'Mana', Infinity, mana); }
      }
    }
    this.emit('hit', a, t, { damage, absorbed, isCrit, enteredLastStand, isKilled: !t.hp });
    if (counter) this.fixed(a, counter, 'Counter', t);
  }
  play(c, i) {
    const card = this.card = BY_ID[c.id], a = this.user;
    this.landed = this.crits = this.kills = 0;
    this.first = i === 0;
    this.scale = a.mult * starMult(c.star);
    this.lowBefore = a.hp * 2 < a.maxHp;
    const standing = a.ticks > 0;
    const boost = surge(this.state, c), attacking = card.attack > 0 || boost > 0;
    this.fixed(a, sum(a, 'Bleed'), 'Bleed');
    if (attacking && a.range === 'Melee') this.fixed(a, sum(a, 'Caltrops'), 'Caltrops');
    if (card.sacrifice) this.fixed(a, card.sacrifice, 'Sacrifice');
    if (!a.hp) return;
    this.precision = consume(a, 'Feint');
    if (attacking) {
      this.precision += consume(a, 'Camouflage');
      this.reload = 1 + consume(a, 'Reload') / 100;
      this.quiver = c.cost <= 1 && has(a, 'Quiver');
      this.flat = consume(a, 'Mana') + (this.quiver ? 30 : 0) + boost;
      const list = targets(this.state, a, card);
      const aoe = area.has(card.aim);
      const miss = consume(a, 'Stun') || consume(a, 'Fear') || (!aoe && !card.tracer && !card.accurate &&
        a.range === 'Ranged' && list[0] && consume(list[0], 'Evade'));
      if (miss) this.emit('miss', a, list[0] || a);
      else {
        this.target = list[0];
        const count = list.length && card.repeat?.(this) ? 2 : card.hits || 1;
        for (let n = 0; n < count && a.hp; n++) {
          const group = n && card.aim === 'random' ? targets(this.state, a, card) : list;
          for (const t of group) {
            if (!t.hp || !a.hp) continue;
            this.target = t;
            this.primary = t === group[0];
            this.strike(this.primary ? card.attack : card.splash ?? card.attack, aoe);
          }
        }
      }
    }
    if (a.hp) {
      card.finish?.(this);
      if (!attacking || this.applied.length) this.emit('cast', a, a);
      if (standing) this.tick(a);
    }
  }
  run() {
    for (const f of this.order) {
      const q = this.queues[f.id];
      if (!q.length || !f.hp) continue;
      this.user = f;
      this.team = this.state.teams[f.side];
      this.opponent = this.state.teams[1 - f.side];
      this.budget = this.budgets[f.side];
      this.combo = q.length;
      this.leader = f === this.firstActor;
      this.paired = q.filter(c => BY_ID[c.id].pool === f.hero).length >= 2;
      this.support = this.allies().some(ally => ally !== f && ally.range === 'Ranged' &&
        this.queues[ally.id].some(c => BY_ID[c.id].type === 'Attack'));
      for (let i = 0; i < q.length && f.hp; i++) this.play(q[i], i);
    }
    this.cleanup();
  }
  cleanup() {
    const b = this.state;
    this.card = null;
    for (const f of b.fighters) {
      f.slot = f.home;
      f.shield = Math.min(f.shield, f.carry);
      f.carry = f.shieldHits = 0;
      for (const c of this.queues[f.id]) {
        if (!BY_ID[c.id].exhaust) b.teams[f.side].discard.push({ ...c, cost: BY_ID[c.id].cost });
      }
    }
    for (const f of b.fighters) {
      this.fixed(f, 15 * sum(f, 'Poison'), 'Poison');
      if (has(f, 'Burn')) this.fixed(f, 30, 'Burn');
      if (b.hazard === 'Scorching Floor') this.fixed(f, 15, b.hazard);
      this.tick(f);
    }
    for (const f of b.fighters) this.fixed(f, suddenDeath(b.round), 'Sudden Death');
    for (const f of b.fighters) {
      if (!f.hp && !f.reborn && has(f, 'Phoenix')) {
        f.reborn = true;
        f.hp = Math.round(f.maxHp * .35);
        f.status = f.status.filter(permanent);
        this.emit('revive', f, f, { healed: f.hp });
      }
      f.hurtLast = f.hurt;
      f.hurt = false;
      f.status = f.status.filter(s => s.next || s.turns > 1).map(s => ({ ...s, next: false, turns: s.next ? s.turns : s.turns - 1 }));
    }
    if (!living(b, 0).length) b.winner = 1;
    else if (!living(b, 1).length) b.winner = 0;
    if (b.winner === null) startNext(b);
  }
}

function startNext(b) {
  b.round++;
  for (const t of b.teams) {
    t.hand = t.hand.filter(c => b.fighters[c.owner].hp);
    t.energy = Math.min(10, t.energy + 2 + t.next);
    t.next = 0;
    draw(b, t, 3);
  }
}

export function resolveRound(b, plans, log = true) {
  if (b.winner !== null) throw new Error('Battle has ended');
  const round = new Round(b, log);
  round.lock(plans);
  round.run();
  return { battle: round.state, events: round.events };
}

// Public lookahead uses the same shields, order and cleanup, without recording
// animation frames or consuming the actual battle's random stream.
export function forecast(b, side, ours, theirs) {
  const { battle } = resolveRound(b, side ? [theirs, ours] : [ours, theirs], false);
  return { fighters: battle.fighters, winner: battle.winner,
    resources: battle.teams.map(t => t.energy * 3 + t.hand.length) };
}

export function secondChance(b) {
  if (!b.boss || b.winner !== 1 || b.revived || !living(b, 1).length) return null;
  const next = copy(b), t = next.teams[0];
  next.revived = true;
  next.winner = null;
  for (const f of next.fighters) if (!f.side) {
    f.hp = Math.round(f.maxHp * .3);
    f.ticks = f.shield = 0;
    f.status = f.status.filter(permanent);
  }
  const existing = new Set([...t.hand, ...t.pile, ...t.discard].map(c => c.key));
  t.discard.push(...t.deck.filter(c => !existing.has(c.key) && !BY_ID[c.id].exhaust));
  startNext(next);
  return next;
}
