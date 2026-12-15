// FuseBox: a city power-distribution puzzle. The game clock is integer tenths.
// This module owns the board, the simulation and the search; no browser state.
export const HZ = 10;
export const HOLD = 15;
export const PERIOD = 40;
export const TOLERANCE = .04;
export const MAX_JUMPERS = 2;
export const clamp = n => Math.max(0, Math.min(1, n));
const nearZero = 1e-9;
const names = ['A', 'B', 'C'];
const defaultRating = 1.75;

// A feeder has a left tap and one or two destinations on the right. The
// source and the district loads are shared, so changing a route affects
// other rows. Only the center pair of sockets is editable on a patch row.
const route = (district, weight, gate = 0) => ({ district, weight, gate });
const line = (kind, ends, rating = defaultRating, tap = 1) => ({ kind, ends, rating, tap });
const wire = (d, w, rating) => line('wire', [route(d, w)], rating);
const coil = (d, w, rating) => line('coil', [route(d, w)], rating);
const red = (d, w) => line('red', [route(d, w)]);
const bank = (d, w) => line('bank', [route(d, w)]);
const gate = (d, w, sign) => line('gate', [route(d, w, sign)]);
const pin = (d, w, tap = 1, sign = 0) => line('pin', [route(d, w, sign)], defaultRating, tap);
const flip = (a, b, w, v = w, sign = 0) => line('switch', [route(a, w), route(b, v, sign)]);
const clock = (a, b, w, v = w) => line('relay', [route(a, w), route(b, v)]);
const snippable = kind => ['wire', 'red', 'bank'].includes(kind);

// Partial pivoting within each column. The reduced matrix only
// includes nodes with a path to a fixed boundary, never floating islands.
function eliminate(matrix) {
  const n = matrix.length;
  for (let k = 0; k < n; k++) {
    let pivot = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(matrix[i][k]) > Math.abs(matrix[pivot][k])) pivot = i;
    [matrix[pivot], matrix[k]] = [matrix[k], matrix[pivot]];
    const row = matrix[k];
    if (Math.abs(row[k]) < 1e-12) throw new Error('Unanchored grid');
    for (let i = k + 1; i < n; i++) {
      const below = matrix[i], factor = below[k] / row[k];
      if (factor) for (let j = k; j <= n; j++) below[j] -= row[j] * factor;
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let sum = matrix[i][n];
    for (let j = i + 1; j < n; j++) sum -= x[j] * matrix[i][j];
    x[i] = sum / matrix[i][i];
  }
  return x;
}

function potentials(nodes, edges) {
  const neighbors = Object.fromEntries(nodes.map(id => [id, []]));
  for (const e of edges) if (e.active) {
    neighbors[e.from].push(e.to);
    neighbors[e.to].push(e.from);
  }
  const anchored = new Set(['grid', 'return']);
  for (const id of anchored) for (const next of neighbors[id]) anchored.add(next);
  const voltage = Object.fromEntries(nodes.map(id => [id, id === 'grid' ? 12 : 0]));
  const free = nodes.filter(id => id !== 'grid' && id !== 'return' && anchored.has(id));
  const index = Object.fromEntries(free.map((id, i) => [id, i]));
  const matrix = free.map(() => new Float64Array(free.length + 1));
  function stamp(u, v, g) {
    const i = index[u], j = index[v];
    if (i == null) return;
    matrix[i][i] += g;
    if (j == null) matrix[i][free.length] += g * voltage[v];
    else matrix[i][j] -= g;
  }
  for (const { active, from, to, r } of edges) if (active) {
    stamp(from, to, 1 / r);
    stamp(to, from, 1 / r);
  }
  const x = eliminate(matrix);
  free.forEach((id, i) => { voltage[id] = Math.abs(x[i]) < nearZero ? 0 : x[i]; });
  return voltage;
}

export function phase(s, i) {
  return s.board.lines[i].kind === 'relay' ? Math.floor(s.tick / PERIOD) % 2 : Number(s.flips[i]);
}

export function solve(s) {
  const { lines, demand, feed } = s.board;
  const districts = names.slice(0, demand.length);
  const nodes = ['grid', 'return', 'hub', ...districts], edges = [];
  function edge(id, from, to, r, active = true, diode = false) {
    const e = { id, from, to, r, active, diode, current: 0 };
    edges.push(e);
    return e;
  }
  const source = edge('feed', 'grid', 'hub', feed);
  const loads = districts.map(d => edge(`sink:${d}`, d, 'return', 3));
  const taps = lines.map((row, i) => {
    const input = `tap:${i}`;
    nodes.push(input);
    const tap = edge(input, 'hub', input, row.tap);
    row.ends.forEach(({ district, weight, gate }, j) => {
      const out = `port:${i}:${j}`;
      nodes.push(out);
      if (row.kind !== 'pin') edge(`path:${i}:${j}`, input, out, .5, !s.cut[i] && j === phase(s, i));
      const reverse = gate < 0;
      edge(`out:${i}:${j}`, reverse ? district : out, reverse ? out : district, weight, true, gate !== 0);
    });
    return tap;
  });
  for (const { from, to } of s.jumps) edge(`jump:${from}`, `tap:${from}`, `port:${to}:0`, s.gold ? .35 : .5);

  // Active set: evaluate the orientation of all gates after each solve.
  // Zero drop leaves a gate in its last state, including on isolated pins.
  const gates = edges.filter(e => e.diode);
  let voltage;
  for (let pass = 0; pass <= gates.length * 2 + 1; pass++) {
    voltage = potentials(nodes, edges);
    let changed = false;
    for (const e of gates) {
      const drop = voltage[e.from] - voltage[e.to];
      if (e.active ? drop < -nearZero : drop > nearZero) { e.active = !e.active; changed = true; }
    }
    if (!changed) break;
    if (pass === gates.length * 2 + 1) throw new Error('Unstable gate set');
  }
  for (const e of edges) {
    const value = e.active ? (voltage[e.from] - voltage[e.to]) / e.r : 0;
    e.current = Math.abs(value) < nearZero ? 0 : value;
  }
  // Include the ideal supply branch for conservation at both boundaries.
  edges.push({ id: 'supply', from: 'return', to: 'grid', current: source.current, active: true });
  return { nodes, edges, voltage, total: source.current, amps: taps.map(e => e.current),
    loads: loads.map(e => e.current), blocked: gates.filter(e => !e.active).map(e => e.id) };
}

export function createState(board, { cutters = false, gold = false, ticks = board.seconds * HZ } = {}) {
  const s = {
    board, tick: 0, remaining: ticks, snips: board.snips + Number(cutters), gold,
    cut: board.lines.map(() => false), flips: board.lines.map(() => false), jumps: [],
    heat: board.lines.map(() => 0), charge: board.lines.map(r => r.kind === 'bank' ? 1 : 0),
    vent: -1, stress: 0, overload: board.demand.map(() => 0), hold: 0,
    status: 'active', reason: '', events: [],
  };
  s.flow = solve(s);
  return s;
}

export function balanced(s) {
  return s.flow.loads.every((a, i) => Math.abs(a - s.board.demand[i]) <= TOLERANCE + nearZero);
}

function outcome(s) {
  if (s.remaining <= 0) s.reason = 'Out of time';
  else if (s.stress >= 1) s.reason = 'Grid stress';
  else if (s.overload.some(n => n >= 1)) s.reason = 'District overload';
  if (s.reason) s.status = 'blackout';
  else if (s.hold >= HOLD) s.status = 'won';
}

function disconnect(s, i, burned) {
  s.cut[i] = true;
  s.jumps = s.jumps.filter(j => j.from !== i && j.to !== i);
  if (burned) {
    s.stress = clamp(s.stress + .25);
    s.events.push({ type: 'burn', row: i });
  }
  if (s.charge[i] >= 1) {
    s.stress = clamp(s.stress + .55);
    s.heat = s.heat.map((h, j) => s.flow.amps[j] && j !== i ? clamp(h + .35) : h);
    s.events.push({ type: 'surge', row: i });
  }
  s.charge[i] = 0;
}

function canPatch(s, from, to) {
  return s.jumps.length < MAX_JUMPERS && !s.cut[from] && !s.cut[to] &&
    [from, to].every(i => s.board.lines[i]?.kind === 'pin') &&
    !s.jumps.some(j => j.from === from || j.to === to);
}

// A move only changes this play instance. A socket can have one lead;
// pulling a lead returns it. Snips are final until the next attempt.
export function act(s, move) {
  if (s.status !== 'active') return false;
  const { kind, row: i, from, to } = move, type = s.board.lines[i]?.kind;
  if (kind === 'snip' && snippable(type) && !s.cut[i] && s.snips) {
    s.snips--;
    if (type === 'red') {
      s.remaining = Math.floor(s.remaining / 2);
      s.events.push({ type: 'penalty', row: i });
    }
    disconnect(s, i, false);
  } else if (kind === 'flip' && type === 'switch' && !s.cut[i]) {
    s.flips[i] = !s.flips[i];
  } else if (kind === 'jump' && canPatch(s, from, to)) {
    s.jumps.push({ from, to });
  } else if (kind === 'unplug' && s.jumps.some(j => j.from === from)) {
    s.jumps = s.jumps.filter(j => j.from !== from);
  } else if (kind === 'vent' && (i === -1 || (type === 'bank' && !s.cut[i]))) {
    s.vent = i;
    return true;
  } else return false;
  s.flow = solve(s);
  if (!balanced(s)) s.hold = 0;
  outcome(s);
  return true;
}

export function coolant(s) {
  if (s.status !== 'active') return;
  s.heat.fill(0);
  s.remaining += 15 * HZ;
}

export function step(s) {
  if (s.status !== 'active') return;
  s.tick++;
  s.remaining--;
  s.flow = solve(s);
  let changed = false;
  s.board.lines.forEach((r, i) => {
    if (s.cut[i]) return;
    if (r.kind === 'relay' && s.tick % PERIOD === 0) s.events.push({ type: 'relay', row: i });
    const a = Math.abs(s.flow.amps[i]);
    const vent = s.vent === i;
    if (r.kind === 'bank') s.charge[i] = clamp(s.charge[i] + (vent ? -1.6 : a ? .19 : 0) / HZ);
    s.heat[i] = clamp(s.heat[i] + (.14 * (a / r.rating) ** 2 - .055 - (vent ? .8 : 0)) / HZ);
    if (s.heat[i] >= 1) { disconnect(s, i, true); changed = true; }
  });
  if (changed) s.flow = solve(s);
  // This is a service puzzle: every district must remain powered. Sustained
  // excess over the district's order fills its load meter; spare capacity
  // clears it. Nominal grid overload is 3 units (one per district).
  s.flow.loads.forEach((a, i) => {
    const excess = a - s.board.demand[i];
    s.overload[i] = clamp(s.overload[i] + (excess > .1 + nearZero ? excess / (3 * 3.5) : -.2) / HZ);
  });
  s.hold = balanced(s) ? s.hold + 1 : 0;
  outcome(s);
}

function copy(s) {
  return { ...s, cut: [...s.cut], flips: [...s.flips], jumps: [...s.jumps], heat: [...s.heat],
    charge: [...s.charge], overload: [...s.overload], events: [] };
}

// Validate in simulation time, including time to gesture, timed relays,
// charge, heat, tool spending and the uninterrupted hold. Search and UI
// share the same actions. No solution data is stored on playable boards.
export function replay(start, moves) {
  const s = copy(start);
  s.vent = -1;
  for (const m of moves) {
    if (s.status !== 'active') break;
    if (m.kind !== 'wait' && !act(s, m)) return null;
    const duration = m.ticks ?? (m.kind === 'jump' ? 6 : m.kind === 'vent' ? 7 : 3);
    for (let i = 0; i < duration && s.status === 'active'; i++) step(s);
    s.vent = -1;
  }
  return s;
}

function layouts(start) {
  const pins = [], choices = [], existing = start.jumps;
  start.board.lines.forEach((r, row) => {
    if (start.cut[row]) return;
    if (r.kind === 'pin') pins.push(row);
    if (snippable(r.kind)) choices.push({ kind: 'snip', row });
    if (r.kind === 'switch') choices.push({ kind: 'flip', row });
  });
  const patches = [];
  function patch(index, chosen) {
    const different = (arr, a) => !arr.some(b => b.from === a.from && b.to === a.to);
    patches.push([...existing.filter(j => different(chosen, j)).map(j => ({ kind: 'unplug', from: j.from })),
      ...chosen.filter(j => different(existing, j))]);
    if (chosen.length === MAX_JUMPERS) return;
    for (let i = index; i < pins.length; i++) for (const to of pins) {
      if (!chosen.some(j => j.to === to)) patch(i + 1, [...chosen, { kind: 'jump', from: pins[i], to }]);
    }
  }
  patch(0, []);
  const candidates = [];
  function choose(index, snips, moves) {
    for (const leads of patches) candidates.push([...moves, ...leads]);
    for (let i = index; i < choices.length; i++) {
      const m = choices[i], cost = Number(m.kind === 'snip');
      if (snips >= cost) choose(i + 1, snips - cost, [...moves, m]);
    }
  }
  choose(0, start.snips, []);
  const cost = plan => plan.length + (plan.some(m => m.kind === 'snip' && start.board.lines[m.row].kind === 'red') ? 5 : 0);
  return candidates.sort((a, b) => cost(a) - cost(b));
}

export function solution(start) {
  if (start.status !== 'active') return null;
  const timed = start.board.lines.some(r => r.kind === 'relay');
  for (const moves of layouts(start)) {
    const trial = copy(start), plan = [];
    for (const m of moves) {
      if (m.kind === 'snip' && trial.board.lines[m.row].kind === 'bank') {
        plan.push({ kind: 'vent', row: m.row });
        trial.charge[m.row] = 0;
      }
      plan.push(m);
      act(trial, m);
    }
    if (!balanced(trial)) {
      if (!timed) continue;
      trial.tick += PERIOD;
      trial.flow = solve(trial);
      if (!balanced(trial)) continue;
    }
    // Try both orderings: on a crowded board, adding a load first can
    // temporarily overheat a different district than opening a route first.
    for (const order of [plan, [...plan.filter(m => m.kind !== 'snip' && m.kind !== 'vent'),
      ...plan.filter(m => m.kind === 'snip' || m.kind === 'vent')]]) {
      const steps = [...order, { kind: 'wait', ticks: timed ? PERIOD * 2 + HOLD : HOLD }];
      const proof = replay(start, steps);
      if (proof?.status === 'won') {
        const after = replay(start, order);
        steps.at(-1).ticks = proof.tick - after.tick;
        return steps;
      }
    }
  }
  return null;
}

// Auto-lose check. A win needs every district balanced at the same time, so
// if no wiring still reachable from here balances them, the round is lost:
// any subset of the remaining snips on uncut cables, any switch positions,
// any lead patch and either relay phase. Timing, heat and stress are left
// out on purpose. That makes the check one-sided: it can miss a doomed board
// (the normal overload, stress and clock losses still end it), but it never
// ends a round that could still be won.
export function winnable(s) {
  if (s.status !== 'active') return s.status === 'won';
  const timed = s.board.lines.some(r => r.kind === 'relay');
  for (const moves of layouts(s)) {
    const trial = { ...s, cut: [...s.cut], flips: [...s.flips], jumps: [...s.jumps] };
    for (const m of moves) {
      if (m.kind === 'snip') trial.cut[m.row] = true;
      else if (m.kind === 'flip') trial.flips[m.row] = !trial.flips[m.row];
      else if (m.kind === 'jump') trial.jumps.push({ from: m.from, to: m.to });
      else if (m.kind === 'unplug') trial.jumps = trial.jumps.filter(j => j.from !== m.from);
    }
    for (const tick of timed ? [s.tick, s.tick + PERIOD] : [s.tick]) {
      trial.tick = tick;
      trial.flow = solve(trial);
      if (balanced(trial)) return true;
    }
  }
  return false;
}

// Called by the game after a snip, switch, lead change or burnout. Ends the
// round at once ("No winning path") when winnable() finds nothing.
export function deadlock(s, cause) {
  if (s.status !== 'active' || winnable(s)) return false;
  s.status = 'blackout';
  s.reason = 'No winning path';
  s.cause = cause;
  return true;
}

// The state a move or tick started from, kept for a second chance.
export const snapshot = s => copy(s);

// Rewarded second chance: continue from just before the loss with cool
// cables, empty overload meters and 15 more seconds on the clock.
export function rescue(before) {
  const s = copy(before);
  s.status = 'active';
  s.reason = '';
  delete s.cause;
  s.heat.fill(0);
  s.overload.fill(0);
  s.hold = 0;
  s.vent = -1;
  s.remaining += 15 * HZ;
  s.flow = solve(s);
  return s;
}

// Hand-authored city orders. Commissioning uses named feeder states to set
// the requested loads once; the search above independently finds a route.
function order(title, seconds, snips, lines, service, lesson = '', feed = 1.5) {
  const count = 1 + Math.max(...lines.flatMap(row => row.ends.map(e => names.indexOf(e.district))));
  const board = { title, seconds, snips, lines, lesson, feed, demand: Array(count).fill(0) };
  const config = createState(board);
  for (const op of service.split(' ')) {
    const i = Number(op[1]) - 1;
    if (op[0] === 'x') config.cut[i] = true;
    if (op[0] === 's') config.flips[i] = true;
    if (op[0] === 'j') config.jumps.push({ from: i, to: Number(op[2]) - 1 });
    if (op === 'late') config.tick = PERIOD;
  }
  board.demand = solve(config).loads.map(a => Number(a.toFixed(2)));
  return board;
}

const A = 'A', B = 'B', C = 'C';
export const MISSIONS = [
  order('First Light', 45, 1, [wire(A, 6), coil(A, 4)], 'x1', 'Tap the scissors on row 1 to match the target for A.'),
  order('Change of Track', 45, 0, [coil(A, 5), flip(A, B, 6)], 's2', 'Tap the orange switch to light both districts.'),
  order('Missing Link', 45, 0, [coil(A, 5), pin(B, 4)], 'j22', 'Drag from the first gold pin to the other to complete the link.'),
  order('Shared Load', 50, 1, [wire(A, 3), coil(B, 4), wire(A, 7)], 'x1', 'Both districts share one supply. A snip changes the load on both.'),
  order('Ballast', 48, 1, [coil(A, 6), wire(B, 5), flip(A, B, 3, 6)], 's3 x2', 'Striped resistor coils carry a fixed load. They cannot be snipped.'),
  order('Overtime', 50, 1, [wire(A, 3, .94), wire(B, 5), flip(B, A, 6)], 'x1 s3', 'A hot cable turns amber, then red. A burnout adds 25% grid stress.'),
  order('Dock Lights', 50, 1, [pin(B, 5), coil(A, 3), wire(A, 5)], 'x3 j11'),
  order('Double Shift', 50, 0, [flip(B, A, 3), flip(A, B, 7), pin(B, 4)], 's1 s2 j33'),
  order('Skybridge', 55, 0, [pin(A, 2, 5), pin(B, 3), coil(A, 6)], 'j12 j21', 'Cross the two leads. Different input weights change the delivered power.'),
  order('Split Decision', 48, 2, [wire(A, 3), wire(B, 6), wire(A, 7), coil(B, 4)], 'x2 x3'),
  order('Night Market', 52, 1, [flip(A, B, 6), pin(C, 5), wire(A, 3), coil(A, 7)], 's1 j22 x3'),
  order('Three Blocks', 55, 0, [pin(A, 3), flip(C, B, 4), pin(C, 4, 4), coil(A, 6)], 'j11 j33 s2'),
  order('High Street', 50, 1, [flip(A, C, 4), wire(B, 5), flip(B, A, 7), pin(B, 3)], 's1 x2 s3 j44'),
  order('Cable Car', 55, 2, [wire(B, 4), pin(A, 4), wire(A, 6), flip(B, C, 3), coil(B, 7)], 'x1 j22 x3 s4'),
  order('Union Station', 60, 1, [pin(C, 2, 5), wire(B, 4), flip(A, B, 6), pin(A, 4), flip(C, A, 3)], 'j14 j41 x2 s3 s5'),
  order('One Way', 45, 0, [gate(A, 4, 1), pin(B, 4, 1, -1), pin(B, 5, 2, 1)], 'j33', 'Diodes only pass power along their arrow. Try the forward lane.'),
  order('Alternator', 45, 0, [clock(A, B, 4), flip(A, B, 7)], 's2', 'The blue relay changes routes every 4 seconds. Watch its countdown.'),
  order('Cool Head', 48, 1, [bank(A, 6), coil(A, 4)], 'x1', 'Hold the fan to vent the bank, then snip. A full bank adds 55% stress.'),
  order('Express Fare', 45, 1, [red(A, 4), wire(A, 6), coil(B, 5)], 'x2', 'Red express cables cost half the remaining time if snipped.'),
  order('Return Trip', 50, 0, [flip(A, B, 4, 3, 1), gate(A, 5, -1), pin(A, 6, 1, 1)], 's1 j33'),
  order('After Hours', 52, 1, [clock(B, A, 6), wire(A, 4), pin(B, 5)], 'late x2 j33', 'Line up both loads as the relay changes. Hold for 1.5 seconds.'),
  order('Twin Turbines', 52, 2, [bank(A, 4), coil(A, 6), bank(B, 7), pin(B, 4)], 'x1 x3 j44'),
  order('Service Tunnel', 52, 1, [red(B, 7), flip(A, B, 3), gate(A, 5, 1), wire(B, 6)], 'x4 s2'),
  order('Cross Traffic', 53, 0, [pin(A, 2, 4, 1), clock(B, A, 4), pin(B, 2), flip(B, C, 6)], 'j13 j31 s4 late'),
  order('Glass District', 54, 1, [pin(B, 4), gate(C, 5, 1), bank(C, 6), flip(B, A, 4)], 'x3 j11 s4'),
  order('Neon Turn', 55, 1, [wire(C, 3), clock(A, B, 6), pin(C, 5), flip(C, A, 4), red(B, 6)], 'x1 s4 j33 late'),
  order('Canal Locks', 55, 1, [pin(A, 3, 5), pin(B, 4, 1, 1), coil(C, 3), bank(A, 7), flip(B, C, 6)], 'j12 j21 x4 s5'),
  order('Rush Hour', 55, 2, [wire(A, 4), red(B, 6), clock(C, A, 3), bank(B, 4), flip(A, C, 5)], 'x1 x4 s5 late'),
  order('Night Ferry', 58, 1, [flip(C, A, 3), clock(B, C, 4), pin(B, 2, 4, 1), gate(C, 5, -1), pin(C, 5)], 's1 late j35 j53'),
  order('Citywide', 60, 2, [bank(A, 4), clock(C, A, 6), pin(B, 4), bank(C, 5), flip(A, C, 3, 4, 1)], 'x1 x4 j33 s5 late'),
].map((board, i) => ({ ...board, number: i + 1, chapter: i < 15 ? 'Industrial Breakers' : 'Neon Exchange' }));

// The upper board locks in place before the lower relay tray slides out.
// Extra trays need no snips and share the original mission's remaining clock.
const lowerTrays = [
  [25, order('Service Lift', 54, 0, [flip(B, A, 5), clock(A, B, 3), pin(B, 6)], 's1 j33 late')],
  [28, order('Loop Line', 55, 0, [clock(C, B, 4), pin(C, 4, 2, 1), flip(C, A, 5), flip(A, B, 3)], 'j22 s3 s4 late')],
  [30, order('Midnight Shift', 60, 0, [pin(A, 2, 5), flip(B, C, 5), clock(A, B, 3), pin(B, 5), flip(C, A, 7)], 'j14 j41 s2 s5 late')],
];
for (const [number, tray] of lowerTrays) {
  const top = MISSIONS[number - 1];
  top.below = { ...tray, chapter: top.chapter, number, lesson: 'Lower tray: match the districts before the shared clock runs out.' };
  top.lesson = 'Two layers share the clock. Balance this panel to reveal its relay tray.';
}

export function seedOf(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

// The candidate demand comes from an independent dispatch, not a stored
// answer. Reject passive wins in either relay phase and prove a timed clear
// with the base tools as well as the lower-resistance leads before serving.
export function generate(seed, number = 31) {
  let h = seedOf(seed);
  const roll = n => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return Math.floor(h / 4294967296 * n); };
  const weight = () => 2 + roll(7);
  const title = ['Metro', 'Delta', 'Skyline', 'Aurora', 'Switchyard', 'Orbit'][roll(6)] + ' ' + (10 + roll(90));
  for (let tries = 0; tries < 80; tries++) {
    const third = roll(3) ? A : C;
    const rows = [flip(A, B, weight(), weight()), pin(third, weight(), 1 + roll(4), roll(2)),
      [wire(B, weight()), bank(B, weight()), wire(A, weight())][roll(3)],
      [coil(A, weight()), clock(A, B, weight()), red(A, weight()), gate(A, weight(), 1)][roll(4)]];
    if (roll(2)) rows.push(roll(2) ? pin(B, weight(), 1 + roll(3)) : flip(A, B, weight()));
    for (let i = rows.length - 1; i; i--) {
      const j = roll(i + 1);
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }
    const ops = [];
    rows.forEach((r, i) => {
      const k = i + 1;
      if (r.kind === 'switch' && roll(4)) ops.push(`s${k}`);
      if (r.kind === 'pin') ops.push(`j${k}${k}`);
      if (r.kind === 'bank' || (r.kind === 'wire' && roll(3))) ops.push(`x${k}`);
      if (r.kind === 'relay' && roll(2)) ops.push('late');
    });
    const board = { ...order(title, 40 + roll(21), 1, rows, ops.join(' '), '', 1 + roll(4) * .25), number, seed, chapter: 'Endless Grid' };
    if (board.demand.some(n => n < .2)) continue;
    const initial = createState(board);
    if (balanced(initial) || balanced({ ...initial, flow: solve({ ...initial, tick: PERIOD }) })) continue;
    const path = solution(initial);
    if (path && path.filter(m => !['wait', 'vent'].includes(m.kind)).length >= 2 && solution(createState(board, { gold: true }))) return board;
  }
  throw new Error('No valid dispatch found');
}

export function mission(number) {
  if (!Number.isSafeInteger(number) || number < 1) throw new Error('Invalid mission number');
  return MISSIONS[number - 1] || generate(`campaign:${number}`, number);
}
export function panels(number) {
  const first = mission(number);
  return first.below ? [first, first.below] : [first];
}
export const blitz = date => [0, 1, 2].map(i => generate(`daily:${date}:${i}`, i + 1));
