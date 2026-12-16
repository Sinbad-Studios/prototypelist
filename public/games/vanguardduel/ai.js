// Choose physical card keys from planning snapshots only. No access to the
// opponent's submitted plan, mutable piles, RNG cursor or renderer.
import { advantage, forecast, planningView, quote, random } from './engine.js';

function estimated(c) {
  const target = c.targets[0];
  return !target || target.side === c.user.side ? 0 : c.attack * (c.card.hits || 1) * advantage(c.user.role, target.role);
}

function supportValue(c, view) {
  if (!c.card.healing) return 0;
  if (c.card.aim === 'revive' && !c.targets[0]?.hp) return 350;
  if (c.card.revives && view.allies.length < 3) return 350;
  const pool = c.card.aim === 'allies' || c.card.healsAll ? view.allies : [view.allies.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]];
  return pool.reduce((v, f) => v + Math.min(c.card.healing, f.maxHp - f.hp), 0);
}

function standard(state, side, view) {
  const dice = { rng: (view.seed ^ (view.round * 7919) ^ (side * 4013)) >>> 0 };
  const keyed = view.hand.map(c => ({ c, weight: random(dice) +
    (c.card.type === 'Attack' && c.targets[0].shield < 50 ? .8 : 0) + (c.card.credit || 0) }));
  const plan = [];
  for (const { c } of keyed.sort((a, b) => b.weight - a.weight)) {
    if (quote(state, side, [...plan, c.key]).valid) plan.push(c.key);
  }
  return plan;
}

function tactical(state, side, view) {
  const left = view.hand.filter(c => !c.disabled);
  const focus = side === 1 && view.difficulty !== 'Normal';
  const pair = left.some(a => left.some(b => a !== b && a.owner === b.owner && quote(state, side, [a.key, b.key]).valid));
  const plan = [], counts = new Map(), incoming = new Map();
  while (left.length) {
    let best, score = -Infinity;
    for (const c of left) {
      if (!focus && view.round === 1 && !pair && c.cost) continue;
      if (!quote(state, side, plan.concat(c.key)).valid) continue;
      const target = c.targets[0], need = target.hp + target.shield - (incoming.get(target) || 0);
      const damage = estimated(c), paired = counts.has(c.owner);
      const lethal = need > 0 && damage * (paired ? 1 + c.user.skill / 500 : 1) >= need;
      const favored = damage && advantage(c.user.role, target.role) > 1;
      const pressure = !focus || !damage ? 0 : need <= 0 ? -120 :
        (incoming.has(target) ? 80 : 0) + 75 * (1 - target.hp / target.maxHp) + (lethal ? 80 : 0);
      const utility = pressure + supportValue(c, view) + (lethal ? 260 : 0) + (favored ? 40 : 0) + (paired ? 20 : 0)
        + damage * c.targets.length + c.shield * (c.user === view.allies[0] ? .75 : .32)
        + (!c.cost ? 32 : 0) + (c.card.credit || 0) * 110;
      if (utility > score) { best = c; score = utility; }
    }
    if (!best) break;
    plan.push(best.key);
    counts.set(best.owner, true);
    const t = best.targets[0];
    if (best.attack) incoming.set(t, (incoming.get(t) || 0) + estimated(best));
    left.splice(left.indexOf(best), 1);
  }
  return plan;
}

// Enumerate distinct ordered queues. Interleavings between owners are
// equivalent because the engine always executes whole queues in speed order.
// Two otherwise identical copies in hand can stand in for one another.
function moves(state, side, view) {
  const hand = view.hand.filter(c => !c.disabled);
  const skill = Math.max(...view.allies.map(f => f.skill));
  const allowance = view.energy + hand.reduce((s, c) => s + (c.card.credit || 0), 0);
  const options = [], used = new Set(), sequence = [];
  function visit(last, count, cost, credit, score, discount) {
    if (cost + discount <= view.energy + credit && (!credit || quote(state, side, sequence).valid)) options.push({ keys: sequence.slice(), score });
    const seen = new Set();
    for (const c of hand) {
      if (c.owner < last || (c.owner === last && count === 4) || used.has(c.key) || cost + c.cost > allowance) continue;
      const signature = `${c.owner}:${c.id}:${c.cost}`;
      if (seen.has(signature)) continue;
      seen.add(signature);
      const n = c.owner === last ? count + 1 : 1;
      const bolt = n === 1 && c.card.discountCombo && !c.cost;
      const prior = n === 2 && hand.find(h => h.key === sequence.at(-1));
      const adjustment = (bolt ? 1 : 0) - (prior && prior.card.discountCombo && !prior.cost ? 1 : 0);
      const priority = estimated(c) * c.targets.length + c.shield * .65 + (n === 3 && c.user.skill === skill ? 80 : 0);
      used.add(c.key);
      sequence.push(c.key);
      visit(c.owner, n, cost + c.cost, credit + (c.card.credit || 0), score + priority, discount + adjustment);
      sequence.pop();
      used.delete(c.key);
    }
  }
  visit(-1, 0, 0, 0, 0, 0, 0);
  return options.sort((a, b) => b.score - a.score);
}

function evaluate(outcome, side, wounded) {
  if (outcome.winner !== null) return outcome.winner === side ? 1e9 : -1e9;
  let value = outcome.resources[side] - outcome.resources[1 - side];
  for (const f of outcome.fighters) {
    if (!f.hp) continue;
    const focus = f.id === wounded ? 1.6 : 1;
    const hp = f.hp + f.shield * .7 + f.ticks * 14;
    const conditions = f.status.reduce((v, s) => v + (s.bad ? -10 : 10), 0);
    value += (f.side === side ? 1 : -1) * (185 + hp * focus + conditions);
  }
  return value;
}

function boss(state, side, view) {
  const replies = moves(state, 1 - side, planningView(state, 1 - side));
  const high = view.allies.reduce((a, b) => a.skill >= b.skill ? a : b);
  const highKeys = new Set(view.hand.filter(c => c.owner === high.id).map(c => c.key));
  const wounded = view.enemies.find(f => f.slot === 2 && f.hp < f.maxHp)?.id;
  let best = [], alpha = -Infinity;
  // One simultaneous turn: maximize the worst reply. Exact alpha cutoffs,
  // with the last refutation searched first (no random sampling/beam cap).
  for (const plan of moves(state, side, view)) {
    const combo = plan.keys.filter(k => highKeys.has(k)).length >= 3 ? 38 : 0;
    let worst = Infinity, refutation = 0;
    for (let i = 0; i < replies.length; i++) {
      const out = forecast(state, side, plan.keys, replies[i].keys);
      const score = evaluate(out, side, wounded) + combo;
      if (score < worst) { worst = score; refutation = i; }
      if (worst <= alpha) break;
    }
    if (worst > alpha) { alpha = worst; best = plan.keys; }
    if (alpha >= 1e9 + 38) break;
    if (refutation) [replies[0], replies[refutation]] = [replies[refutation], replies[0]];
  }
  return best;
}

export function choosePlan(state, side, stage) {
  const view = planningView(state, side);
  const choose = stage === 10 ? boss : stage >= 3 || (side && view.difficulty !== 'Normal') ? tactical : standard;
  return choose(state, side, view);
}
