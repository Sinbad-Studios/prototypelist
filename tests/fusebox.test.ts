// @vitest-environment node
import { describe, expect, it } from 'vitest';
// @ts-expect-error The static ES module runs directly in the game; the app has allowJs disabled.
import { MISSIONS, act, balanced, blitz, coolant, createState, generate, mission, panels, replay, solution, solve, step } from '../public/games/fusebox/circuit.js';

type Route = { from: string; to: string; current: number; active: boolean; diode?: boolean };
type Order = { number: number; seconds: number; demand: number[]; snips: number };
type Move = { kind: string; ticks?: number };

function checkFlow(flow: { edges: Route[]; nodes: string[] }) {
  const net: Record<string, number> = Object.fromEntries(flow.nodes.map(id => [id, 0]));
  for (const { from, to, current, active, diode } of flow.edges) {
    net[from] -= current;
    net[to] += current;
    if (!active && current !== 0) throw Error('Flow on open link');
    if (diode && current < -1e-9) throw Error('Reverse gate current');
  }
  expect(Math.max(...Object.values(net).map(Math.abs))).toBeLessThan(1e-8);
}

function prove(board: Order, gold = false) {
  const start = createState(board, { gold });
  expect(balanced(start)).toBe(false);
  expect(Math.min(...board.demand)).toBeGreaterThan(0);
  checkFlow(start.flow);
  const moves: Move[] = solution(start);
  expect(moves?.length).toBeGreaterThan(0);
  expect(moves.filter(m => m.kind === 'snip').length).toBeLessThanOrEqual(board.snips);
  expect(moves.filter(m => m.kind === 'jump').length).toBeLessThanOrEqual(2);
  const end = replay(start, moves);
  expect(end.status).toBe('won');
  expect(end.hold).toBe(15);
  expect(end.remaining).toBeGreaterThan(0);
  expect(start.tick).toBe(0);
  checkFlow(end.flow);
}

describe('FuseBox • campaign', () => {
  it('has 30 sequential handmade grids with 40–60 second budgets', () => {
    expect(MISSIONS).toHaveLength(30);
    MISSIONS.forEach((b: Order, i: number) => {
      expect(b.number).toBe(i + 1);
      expect(b.seconds).toBeGreaterThanOrEqual(40);
      expect(b.seconds).toBeLessThanOrEqual(60);
    });
  });
  it.each(MISSIONS as Order[])('mission $number starts unbalanced, obeys KCL and clears with either lead', board => {
    prove(board);
    prove(board, true);
  });
  it.each([25, 28, 30])('proves both layers of mission %i inside one clock and tool budget', n => {
    const [top, lower] = panels(n);
    prove(lower);
    prove(lower, true);
    const start = createState(top);
    const cleared = replay(start, solution(start));
    const next = createState(lower, { ticks: cleared.remaining });
    next.stress = cleared.stress;
    const end = replay(next, solution(next));
    expect(end.status).toBe('won');
    expect(end.remaining).toBe(top.seconds * 10 - cleared.tick - end.tick);
    expect(next.snips).toBe(0);
  });
  it('proves 200 seeded dispatches by playing their moves through the clock', () => {
    const fingerprints = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const board = generate(seed);
      prove(board);
      fingerprints.add(JSON.stringify([board.lines, board.demand]));
      const s = createState(board);
      s.tick = 40;
      s.flow = solve(s);
      expect(balanced(s)).toBe(false);
    }
    expect(fingerprints.size).toBeGreaterThan(195);
  }, 20000);
  it('is deterministic across replay, campaign and local-day seeds', () => {
    expect(generate(1234)).toEqual(generate(1234));
    expect(mission(31)).toEqual(mission(31));
    const daily = blitz('2026-12-15');
    expect(daily).toHaveLength(3);
    expect(daily).toEqual(blitz('2026-12-15'));
    expect(daily).not.toEqual(blitz('2026-12-16'));
    daily.forEach((b: Order) => prove(b));
  });
});

describe('FuseBox • simulation', () => {
  it('splits load between parallel rows, then redistributes it and requires 15 continuous ticks', () => {
    const s = createState(mission(1));
    const before = s.flow.amps[1];
    expect(act(s, { kind: 'snip', row: 0 })).toBe(true);
    expect(act(s, { kind: 'snip', row: 0 })).toBe(false);
    expect(s.snips).toBe(0);
    // Source 12, weights 1.5 + 1 + 0.5 + 4 + 3 = 10.
    expect(s.flow.total).toBeCloseTo(1.2, 8);
    expect(s.flow.amps[1]).toBeGreaterThan(before);
    for (let n = 0; n < 14; n++) step(s);
    expect(s.status).toBe('active');
    step(s);
    expect(s.status).toBe('won');
    const change = createState(mission(2));
    act(change, { kind: 'flip', row: 1 }); step(change);
    expect(change.hold).toBe(1);
    act(change, { kind: 'flip', row: 1 });
    expect(change.hold).toBe(0);
  });
  it('opens a reverse diode, releases a lead and powers a forward gate', () => {
    const s = createState(mission(16));
    act(s, { kind: 'jump', from: 1, to: 1 });
    expect(s.flow.blocked).toContain('out:1:0');
    expect(s.flow.amps[1]).toBe(0);
    expect(act(s, { kind: 'jump', from: 1, to: 2 })).toBe(false);
    act(s, { kind: 'unplug', from: 1 });
    act(s, { kind: 'jump', from: 2, to: 2 });
    expect(s.flow.amps[2]).toBeGreaterThan(0);
    checkFlow(s.flow);
  });
  it('changes automatic routes on tick 40 and restores them on tick 80', () => {
    const s = createState(mission(17)), initial = s.flow.loads;
    for (let i = 0; i < 39; i++) step(s);
    expect(s.flow.loads).toEqual(initial);
    step(s);
    expect(s.flow.loads).not.toEqual(initial);
    for (let i = 0; i < 40; i++) step(s);
    expect(s.flow.loads).toEqual(initial);
  });
  it('applies heat per tick, adds stress on burnout and clears heat with coolant', () => {
    const s = createState(mission(6));
    const current = s.flow.amps[0];
    step(s);
    expect(s.heat[0]).toBeCloseTo(.014 * (current / .94) ** 2 - .0055, 8);
    const t = s.remaining;
    coolant(s);
    expect(s.heat[0]).toBe(0);
    expect(s.remaining).toBe(t + 150);
    s.heat[0] = .999;
    step(s);
    expect(s.stress).toBe(.25);
    expect(s.flow.amps[0]).toBe(0);
    expect(s.cut[0]).toBe(true);
  });
  it('vents banks over time, enforces grid stress and halves time on express cables', () => {
    const s = createState(mission(22));
    const cooled = replay(s, [{ kind: 'vent', row: 0 }, { kind: 'snip', row: 0 }]);
    expect(cooled.stress).toBe(0);
    act(s, { kind: 'snip', row: 0 }); act(s, { kind: 'snip', row: 2 });
    expect(s.status).toBe('blackout');
    const red = createState(mission(19));
    act(red, { kind: 'snip', row: 0 });
    expect(red.remaining).toBe(225);
  });
  it('ends on persistent overload or expiry; the clock does not advance after loss', () => {
    const s = createState(mission(2));
    for (let i = 0; i < 450; i++) step(s);
    expect(s.reason).toBe('District overload');
    expect(s.remaining).toBeGreaterThan(0);
    const deadline = createState(mission(1), { ticks: 1 });
    step(deadline);
    expect(deadline.reason).toBe('Out of time');
  });
});
