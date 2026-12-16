// A state is a planning snapshot. resolveRound never mutates the snapshot or the
// plans. Drawing, targeting, crits and discards share the battle's RNG cursor.
import { ALLY_RULES, BY_ID, HEROES, TargetRule, starterDeck, validDeck } from './cards.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
// Protect exact half points from binary error across chained percentages.
const rounded = v => Math.round(v + v * Number.EPSILON * 4);
export const CHAPTER_SIZE = 10;
export const levelOf = (chapter, stage) => (chapter - 1) * CHAPTER_SIZE + stage;
export const chapterOf = level => ({ chapter: Math.ceil(level / CHAPTER_SIZE), stage: (level - 1) % CHAPTER_SIZE + 1 });
export const statMultiplier = (c, s) => 1 + .14 * (c - 1) + .03 * (s - 1) + (s === CHAPTER_SIZE ? .35 : 0);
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
  'Silence', 'Target Lock', 'Chill', 'Armor Break', 'Caltrops', 'Skill Down', 'Disarm', 'Pinned', 'Stasis', 'Blind', 'Doom', 'Exposed']);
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

// v7 four-way matchups. A strong hit deals 20% more and its target takes 15%
// more (×1.38); the reverse deals 20% less and takes 15% less (×0.68).
export const BEATS = Object.freeze({ Vanguard: ['Skirmisher'], Skirmisher: ['Marksman', 'Arcane'], Marksman: ['Arcane', 'Vanguard'], Arcane: ['Vanguard'] });
export const MATCHUP = Object.freeze({ strong: { out: 1.2, in: 1.15, net: 1.38 }, weak: { out: .8, in: .85, net: .68 }, neutral: { out: 1, in: 1, net: 1 } });
export const matchup = (role, other) => BEATS[role]?.includes(other) ? 'strong' : BEATS[other]?.includes(role) ? 'weak' : 'neutral';
export const advantage = (role, other) => MATCHUP[matchup(role, other)].net;

// v8.2 hero growth per level on top of +18 HP: +1 Speed and +1 Morale every
// two levels, +1.5 Skill per level, rounded down.
export const MAX_LEVEL = 30;
export const levelGrowth = level => ({ speed: Math.floor((level - 1) / 2), skill: Math.floor((level - 1) * 1.5), morale: Math.floor((level - 1) / 2) });

export const critChance = (morale, speed, bonus = 0) => clamp(morale * .45 - speed * .15 + bonus, 2, 65);
export const lastStandTicks = (morale, excess, bonus = 0) => excess < morale * 1.5 ? Math.floor(morale / 20) + bonus : 0;

// v8.2 Doom and Exposed hexes double the damage of every card hit while
// active. They do not stack with each other.
export const HEX_MULT = 2;
export function damageFor(attack, actor, target, signature, combo, crit, factor = 1) {
  const bonus = combo >= 2 ? attack * effectiveSkill(actor) / 500 : 0;
  const atk = Math.max(0, 100 + sum(actor, 'Attack Up') - sum(actor, 'Weak') + (has(actor, 'Showdown') ? 40 : 0)) / 100;
  const taken = (has(target, 'Vulnerable') ? 1.25 : 1) * (has(target, 'Doom') || has(target, 'Exposed') ? HEX_MULT : 1);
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

export const EnergyManager = Object.freeze({
  max: 10,
  initial(side, difficulty) { return side === 1 && difficulty === 'Hard' ? 4 : 3; },
  change(team, delta) { team.energy = clamp(team.energy + delta, 0, this.max); },
  advance(team) {
    team.carried = team.energy;
    this.change(team, 2 + team.next);
    team.next = 0;
  },
  quote,
});

export function createBattle({ seed, squads, boss = false, hazard = '', opening = [], raid = false, difficulty = 'Normal' }) {
  const b = { seed, rng: seed >>> 0, round: 1, winner: null, fighters: [], teams: [], hazard, boss, difficulty, focus: raid ? 'core' : null };
  squads.forEach((squad, side) => {
    const team = { energy: EnergyManager.initial(side, difficulty), carried: 0, hand: [], pile: [], discard: [], exhausted: [], next: 0, harvest: 0 };
    b.teams.push(team);
    squad.forEach((spec, slot) => {
      const { hero, level = 1, mult = 1, hpMult = 1, atkMult = 1, speedMult = 1, critBonus = 0, name, cards = starterDeck(hero), stars = {}, part, growth = false } = spec;
      const base = HEROES[hero];
      if (!validDeck(hero, cards)) throw new Error(`Illegal deck: ${hero}`);
      const maxHp = Math.max(1, rounded((base.hp + (level - 1) * 18) * mult * hpMult));
      // Player heroes grow with their level; rival levels only add HP.
      const g = growth ? levelGrowth(level) : { speed: 0, skill: 0, morale: 0 };
      const id = b.fighters.length;
      // origin indexes the squad spec; home is the lane, which Vanguard Pivot can swap.
      b.fighters.push({ id, hero, level, mult, side, slot, home: slot, origin: slot, name: name || base.name, part,
        range: base.range, role: base.role, speed: rounded((base.speed + g.speed) * mult * speedMult), skill: Math.round((base.skill + g.skill) * mult), atkMult, critBonus,
        morale: Math.round((base.morale + g.morale) * mult), maxHp, hp: Math.min(spec.currentHp ?? maxHp, maxHp), fell: false,
        shield: 0, carry: 0, status: [], ticks: 0, playedLast: null,
        shieldHits: 0, hurt: false, hurtLast: false, reborn: false,
        attack: Math.max(...cards.map(key => BY_ID[key].attack * mult * starMult(stars[key]) * atkMult)),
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
    teams: b.teams.map(t => ({ ...t, exhausted: t.exhausted.slice(), hand: t.hand.slice(), pile: t.pile.slice(), discard: t.discard.slice() })) };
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
    // Validate every prefix. A later credit cannot pay for an earlier card.
    if (energy < c.cost) return { valid: false, reason: 'Not enough energy' };
    energy = Math.min(EnergyManager.max, energy - c.cost + (BY_ID[c.id].credit || 0));
  }
  for (const c of selected) if (!c.cost && BY_ID[c.id].discountCombo && counts[c.owner] < 2) energy--;
  return { valid: energy >= 0, energy, selected, reason: energy < 0 ? 'Not enough energy' : '' };
}

const living = (b, side) => b.fighters.filter(f => f.hp && f.side === side).sort((a, b) => a.slot - b.slot);
export function focusPart(b, part) {
  if (!b.focus || !part || !living(b, 1).some(f => f.part === part)) return b;
  return { ...b, focus: part };
}
const area = new Set(['line', 'bounce', 'all', 'pair', 'random']);
const weakest = (b, side) => living(b, side).sort((a, c) => a.hp / a.maxHp - c.hp / c.maxHp)[0];
const fallen = (b, side) => b.fighters.find(f => f.side === side && !f.hp);

export const TargetResolver = Object.freeze({
  weakest, fallen,
  resolve(b, user, card, preview = false) {
    switch (card.targetRule) {
      case TargetRule.ally: return [weakest(b, user.side)];
      case TargetRule.allies: return living(b, user.side);
      case TargetRule.revive: return [fallen(b, user.side) || weakest(b, user.side)];
      case TargetRule.self: return [user];
      default: return enemyTargets(b, user, card, preview);
    }
  },
});

function enemyTargets(b, user, card, preview = false) {
  let list = living(b, 1 - user.side);
  if (!list.length) return [];
  // v8.2 Absolute Taunt pulls every enemy attack onto the taunter: lane,
  // random, pair, line, bounce and splash cards, and even Unstoppable
  // Charge. Only a full-team area hit (All Enemies) still hits everyone.
  const absolute = card.targetRule !== TargetRule.all && list.find(f => has(f, 'Absolute Taunt'));
  if (absolute) return [absolute];
  const pick = a => a[preview ? 0 : Math.floor(random(b) * a.length)];
  switch (card.targetRule) {
    case TargetRule.all: return list;
    case TargetRule.line: return list.slice(0, 2);
    case TargetRule.bounce: return list.length === 1 ? list : [list[0], pick(list.slice(1))];
    case TargetRule.pair: return (preview ? list : shuffle(b, list)).slice(0, 2);
    case TargetRule.random: return [pick(list)];
  }
  return intercept(b, card, aimed(b, user, card, list));
}
// v8.2 Vanguard Intercept: a single-target attack that would hit the
// rear-lane fighter (slot 2, the lane Phalanx guards) hits the interceptor
// instead. A taunter keeps its hit; Unstoppable Charge ignores it.
function intercept(b, card, targets) {
  const [t] = targets;
  if (card.direct || targets.length !== 1 || t.slot !== 2 || has(t, 'Taunt')) return targets;
  return [living(b, t.side).find(f => f !== t && has(f, 'Intercept')) || t];
}
// Single-target aim: Stealth, then Taunt > Lock > printed aim > lane.
function aimed(b, user, card, list) {
  if (!card.adjacentSplash && !card.tracer && list.length > 1) {
    const visible = list.filter(f => !has(f, 'Stealth'));
    if (visible.length) list = visible;
  }
  if (!card.adjacentSplash && !card.direct) {
    const taunt = list.find(f => has(f, 'Taunt'));
    if (taunt) return [taunt];
    const locked = list.filter(f => has(f, 'Target Lock'));
    if (locked.length) list = locked;
  }
  switch (card.targetRule) {
    case TargetRule.fastest: list.sort((a, b) => effectiveSpeed(b) - effectiveSpeed(a)); break;
    case TargetRule.lowest: list.sort((a, b) => a.hp - b.hp); break;
    case TargetRule.shield: list.sort((a, b) => b.shield - a.shield); break;
    case TargetRule.attack: list.sort((a, b) => b.attack - a.attack); break;
    case TargetRule.back: list.reverse(); break;
    case TargetRule.middle: {
      const primary = list.find(f => f.slot === 1) || list.find(f => f.slot === 2) || list[0];
      return card.adjacentSplash ? [primary, ...list.filter(f => Math.abs(f.slot - primary.slot) === 1)] : [primary];
    }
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
    round: b.round, energy: team.energy, carried: team.carried, difficulty: b.difficulty, enemyEnergy: b.teams[1 - side].energy, seed: b.seed,
    allies: living(b, side), enemies: living(b, 1 - side), order: turnOrder(b),
    hand: team.hand.map(c => {
      const user = b.fighters[c.owner], card = BY_ID[c.id];
      const factor = user.mult * starMult(c.star) * (card.pool === user.hero ? 1.1 : 1);
      return { ...c, user, card, disabled: blocked(user, c), targets: TargetResolver.resolve(b, user, card, true),
        attack: rounded(card.attack * factor * user.atkMult + surge(b, c) * (card.pool === user.hero ? 1.1 : 1)),
        shield: rounded(card.shield * factor) };
    }),
  };
}

// A CombatActionEvent carries the post-impact frame. Playback never has to
// re-run a roll or read future HP, even for counters between two burst hits.
class Round {
  // preview: the drag forecast. No crit is rolled, so it shows plain damage
  // and reveals nothing about the real round's dice.
  constructor(b, log, { preview = false } = {}) {
    this.state = copy(b);
    this.preview = preview;
    this.key = null;
    this.events = log ? [] : null;
    this.applied = [];
    this.has = has;
    this.speed = effectiveSpeed;
    this.remove = remove;
    this.queues = b.fighters.map(() => []);
    this.refunds = [];
    this.downed = new Set();
    this.plays = 0;
    this.playId = null;
  }

  // play numbers one card play within the round, so playback can group a
  // multi-hit or area card under a single reveal banner.
  emit(type, a, t, data) {
    if (!this.events) return;
    this.events.push({ type, attackerId: a.id, targetId: t.id, cardId: this.card?.id || null, key: this.key, play: this.playId,
      damage: 0, isCrit: false, isKilled: false, enteredLastStand: false, appliedBuffs: this.applied,
      units: this.state.fighters.map(f => ({ ...f, status: f.status.slice() })), ...data });
    this.applied = [];
  }

  allies() { return living(this.state, this.user.side); }
  enemies() { return living(this.state, 1 - this.user.side); }
  adjacent(f) { return living(this.state, f.side).filter(other => Math.abs(f.slot - other.slot) === 1); }
  before() { return this.order.indexOf(this.user) < this.order.indexOf(this.target); }
  reserve() { return this.opponent.energy; }
  energy(n) { EnergyManager.change(this.team, n); }
  drain(n) { EnergyManager.change(this.opponent, -n); }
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
    // One pending hex of each kind; an active one keeps running this round.
    if (kind === 'Doom' || kind === 'Exposed') f.status = f.status.filter(s => s.kind !== kind || !s.next);
    if (initiative.has(kind)) turns++;
    if (kind === 'Stun' || kind === 'Blind') next = !this.before() || !this.queues[f.id].some(c => BY_ID[c.id].attack || surge(this.state, c));
    f.status.push({ kind, turns, value, next, source: this.user.id, bad: conditions.has(kind) });
    if (this.events) this.applied.push({ targetId: f.id, kind, value, turns });
  }
  cleanse(f = this.user) { f.status = f.status.filter(s => !s.bad || permanent(s)); }
  // Remove every buff, including reactions, but keep a Showdown pact.
  strip(f) { f.status = f.status.filter(s => s.bad || s.kind === 'Showdown'); }
  refundOnKnockout(n) { this.refunds.push({ team: this.team, id: this.target.id, n }); }
  // Vanguard Pivot: step into the lane ahead when that ally is weaker (by HP
  // percentage). Homes swap too, so the formation holds after cleanup.
  pivot() {
    const u = this.user, ahead = this.allies().find(f => f.slot === u.slot - 1);
    if (!ahead || ahead.hp / ahead.maxHp >= u.hp / u.maxHp) return;
    [u.slot, ahead.slot] = [ahead.slot, u.slot];
    [u.home, ahead.home] = [ahead.home, u.home];
    this.emit('cast', u, ahead, { label: 'Lane swap', swapped: true });
  }
  transfer(f, amount) {
    if (!amount || !f.hp) return;
    const absorbed = Math.min(f.shield, amount);
    f.shield -= absorbed;
    const enteredLastStand = this.wound(f, amount - absorbed);
    this.emit('guard', this.user, f, { label: 'Shield-Brother', damage: amount, absorbed, enteredLastStand, isKilled: !f.hp });
  }
  cleanseStack(f) {
    const i = f.status.findIndex(s => s.kind === 'Bleed' || s.kind === 'Poison');
    if (i < 0) return;
    const s = f.status[i];
    if (s.kind === 'Poison' && s.value > 1) f.status[i] = { ...s, value: s.value - 1 };
    else f.status.splice(i, 1);
  }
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
  weakest() { return TargetResolver.weakest(this.state, this.user.side); }
  healSquad(amount) { for (const f of this.allies()) this.heal(f, amount); }
  resurrect(fraction = .3, fallback = 180) {
    const f = TargetResolver.fallen(this.state, this.user.side);
    if (!f) return fallback && this.heal(this.weakest(), fallback);
    f.hp = Math.max(1, rounded(f.maxHp * fraction));
    f.status = f.status.filter(permanent);
    // Restore only cards that were removed on an earlier round's KO. Cards
    // still queued this round return through normal end-of-round discard.
    restoreDeck(this.team, f.id, this.queues[f.id]);
    this.emit('revive', this.user, f, { healed: f.hp });
  }
  heal(f, amount, label) {
    if (!f?.hp || f.ticks || has(f, 'Burn')) return;
    const healed = Math.min(amount, f.maxHp - f.hp);
    f.hp += healed;
    if (healed) remove(f, 'Exposed'); // v8.2 Expose Vitals ends when its target is healed.
    if (healed) this.emit('heal', this.user, f, { healed, label });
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
      for (const c of q.selected) {
        this.queues[c.owner].push(c);
        if (BY_ID[c.id].exhaust) t.exhausted.push(c.key);
      }
    });
    for (const f of this.state.fighters) {
      this.user = f;
      this.team = this.state.teams[f.side];
      this.opponent = this.state.teams[1 - f.side];
      for (const c of this.queues[f.id]) {
        const card = this.card = BY_ID[c.id];
        this.key = c.key;
        this.recipient = card.redirectShield ? this.weakest() : f;
        this.grant = this.protect(this.recipient, card.shield * starMult(c.star) * f.mult * (card.pool === f.hero ? 1.1 : 1));
        card.guard?.(this);
        if (this.grant || card.guard) this.emit('shield', f, this.recipient, { amount: this.grant });
      }
    }
    this.key = null;
    this.order = turnOrder(this.state);
    this.firstActor = this.order.find(f => this.queues[f.id].length);
  }

  knockout(f) {
    f.fell = true; // A combat resurrection does not erase a post-match injury.
    this.downed.add(f.id);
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
    const chance = critChance(a.morale, effectiveSpeed(t), a.critBonus + sum(a, 'Morale Up') - sum(a, 'Blind') + this.precision + (power.crit || 0));
    const isCrit = !!power.forced || (!this.preview && random(b) * 100 < chance);
    const base = raw * this.scale + (power.extra || 0) + this.flat;
    const factor = (power.mult || 1) * this.reload * (aoe && has(t, 'Fortified') ? .75 : 1);
    let damage = damageFor(base, a, t, card.pool === a.hero, this.combo, isCrit, factor);
    if (isCrit && has(t, 'Brace')) damage = Math.round(damage / 2);
    // Shield-Brother Phalanx takes its share of a strike on the rear lane.
    const guardian = t.slot === 2 && !card.quiet ? living(b, t.side).find(f => f !== t && has(f, 'Bodyguard')) : null;
    const shared = guardian ? Math.round(damage * sum(guardian, 'Bodyguard') / 100) : 0;
    damage -= shared;
    const ratio = card.shatter ? 2 : 1;
    const available = Math.floor(t.shield * (1 - (card.ignoreShield || 0)));
    const absorbed = card.pierce ? 0 : Math.min(available, damage * ratio);
    t.shield -= absorbed;
    this.broke = initial > 0 && !t.shield;
    const before = t.hp;
    const enteredLastStand = this.wound(t, damage - Math.ceil(absorbed / ratio));
    this.dealt += before - t.hp;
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
        EnergyManager.change(this.opponent, sum(t, 'Kinetic'));
      }
      if (has(t, 'Deflect')) counter += Math.round(absorbed * .4);
      if (this.broke) {
        counter += 65 * consume(t, 'Riposte');
        const mana = sum(t, 'Mana Shield');
        if (mana) { remove(t, 'Mana Shield'); this.give(t, 'Mana', Infinity, mana); }
      }
    }
    const mirrored = card.quiet ? 0 : sum(t, 'Reflect') + consume(t, 'Mirror');
    if (mirrored) counter += Math.round(damage * mirrored / 100);
    this.emit('hit', a, t, { damage, absorbed, isCrit, enteredLastStand, isKilled: !t.hp, shared, matchup: matchup(a.role, t.role) });
    if (shared) this.transfer(guardian, shared);
    if (counter) this.fixed(a, counter, mirrored ? 'Reflect' : 'Counter', t);
  }
  play(c, i) {
    const card = this.card = BY_ID[c.id], a = this.user;
    this.key = c.key;
    this.playId = ++this.plays;
    this.landed = this.crits = this.kills = this.dealt = 0;
    this.first = i === 0;
    this.index = i;
    this.scale = a.mult * a.atkMult * starMult(c.star);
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
      // Printed ATK on an ally-rule card falls through to the default enemy lane.
      const list = card.attack && !ALLY_RULES.has(card.targetRule) ? TargetResolver.resolve(this.state, a, card) : enemyTargets(this.state, a, card);
      const aoe = area.has(card.aim) || card.adjacentSplash;
      const miss = consume(a, 'Stun') || consume(a, 'Fear') || (!aoe && !card.tracer && !card.accurate &&
        a.range === 'Ranged' && list[0] && consume(list[0], 'Evade'));
      if (miss) this.emit('miss', a, list[0] || a);
      else {
        this.target = list[0];
        const count = list.length && card.repeat?.(this) ? 2 : card.hits || 1;
        let group = list;
        for (let n = 0; n < count && a.hp; n++) {
          if (n && (card.aim === 'random' || (card.retarget && !group.some(t => t.hp)))) {
            group = TargetResolver.resolve(this.state, a, card);
          }
          for (const t of group) {
            if (!t.hp || !a.hp) continue;
            this.target = t;
            this.primary = t === group[0];
            this.strike(this.primary ? card.attack : card.splash ?? card.attack, aoe);
          }
        }
        const extra = card.followUp && a.hp && this.target?.hp ? card.followUp(this) : 0;
        if (extra) {
          this.primary = true;
          this.strike(extra, aoe);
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
    this.key = null;
    this.playId = null;
    for (const f of b.fighters) {
      f.slot = f.home;
      f.shield = Math.min(f.shield, f.carry);
      f.carry = f.shieldHits = 0;
      f.playedLast = this.queues[f.id].length;
      for (const c of this.queues[f.id]) {
        if (!BY_ID[c.id].exhaust) b.teams[f.side].discard.push({ ...c, cost: BY_ID[c.id].cost });
      }
    }
    for (const f of b.fighters) {
      for (const effect of f.status) if (effect.kind === 'Regeneration' && !effect.next) {
        this.user = b.fighters[effect.source] || f;
        this.heal(f, effect.value, 'Regeneration');
      }
      this.fixed(f, 15 * sum(f, 'Poison'), 'Poison');
      if (has(f, 'Burn')) this.fixed(f, 30, 'Burn');
      if (b.hazard === 'Scorching Floor') this.fixed(f, 15, b.hazard);
      this.tick(f);
    }
    for (const f of b.fighters) this.fixed(f, suddenDeath(b.round), 'Bloodmoon Fatigue');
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
    for (const r of this.refunds) if (this.downed.has(r.id)) EnergyManager.change(r.team, r.n);
    for (const t of b.teams) {
      if (t.harvest && t.energy >= 2) t.next += 2 * t.harvest;
      t.harvest = 0;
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
    EnergyManager.advance(t);
    draw(b, t, 3);
  }
}

export function resolveRound(b, plans, log = true, options) {
  if (b.winner !== null) throw new Error('Battle has ended');
  const round = new Round(b, log, options);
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

function restoreDeck(team, owner, queued = []) {
  const present = new Set([...team.hand, ...team.pile, ...team.discard, ...queued].map(c => c.key));
  team.discard.push(...team.deck.filter(c => c.owner === owner && !present.has(c.key) && !team.exhausted.includes(c.key)));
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
    restoreDeck(t, f.id);
  }
  startNext(next);
  return next;
}
