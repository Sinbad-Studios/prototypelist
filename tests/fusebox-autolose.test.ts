// @vitest-environment node
import { describe, expect, it } from 'vitest';
// @ts-expect-error The static ES module runs directly in the game; the app has allowJs disabled.
import { HZ, MISSIONS, act, createState, deadlock, generate, mission, panels, rescue, snapshot, solution, step, winnable } from '../public/games/fusebox/circuit.js';
// @ts-expect-error The static ES module runs directly in the game; the app has allowJs disabled.
import { LOAD_TIMEOUT, MockAds } from '../public/games/fusebox/ads.js';
// @ts-expect-error The static ES module runs directly in the game; the app has allowJs disabled.
import { DUCKED, cue } from '../public/games/fusebox/music.js';

type Line = { kind: string };
type Board = { title: string; seconds: number; snips: number; lines: Line[]; below?: Board };
type Move = { kind: string; ticks?: number; row?: number; from?: number; to?: number };
const boards: Board[] = [...MISSIONS, ...(MISSIONS as Board[]).filter(b => b.below).map(b => b.below)];

// Play a known solution one action and one tick at a time, asking the
// auto-lose check at every point a real round would.
function walk(board: Board) {
  const s = createState(board), moves: Move[] = solution(s);
  let checks = 0;
  for (const m of moves) {
    if (m.kind !== 'wait') {
      expect(act(s, m), `${board.title} ${m.kind}`).toBe(true);
      if (m.kind !== 'vent') { expect(deadlock(s, m.kind), `${board.title} after ${m.kind}`).toBe(false); checks++; }
    }
    const ticks = m.ticks ?? (m.kind === 'jump' ? 6 : m.kind === 'vent' ? 7 : 3);
    for (let i = 0; i < ticks && s.status === 'active'; i++) {
      step(s);
      expect(deadlock(s, 'burn'), `${board.title} tick ${s.tick}`).toBe(false);
      checks++;
    }
    s.vent = -1;
  }
  expect(s.status, board.title).toBe('won');
  return checks;
}

describe('FuseBox auto-lose: unwinnable-state check', () => {
  it('never ends a round that the known solution still wins', () => {
    let checks = 0;
    for (const board of boards) checks += walk(board);
    for (let seed = 0; seed < 120; seed++) checks += walk(generate(seed));
    expect(checks).toBeGreaterThan(3000);
  }, 60000);

  it('starts every handmade, endless and Blitz board winnable', () => {
    for (const b of [...boards, ...[31, 32, 33, 34, 35].map(n => mission(n))]) expect(winnable(createState(b)), b.title).toBe(true);
  });

  it('loses at once on a snip that strands the board', () => {
    const wrong = createState(mission(4));
    act(wrong, { kind: 'snip', row: 2 });
    expect(wrong.status).toBe('active'); // the old rules kept it running
    expect(deadlock(wrong, 'snip')).toBe(true);
    expect(wrong).toMatchObject({ status: 'blackout', reason: 'No winning path', cause: 'snip' });
    expect(wrong.remaining).toBe(mission(4).seconds * HZ); // no waiting for the clock
    const right = createState(mission(4));
    act(right, { kind: 'snip', row: 0 });
    expect(deadlock(right, 'snip')).toBe(false);
    // Mission 10 needs rows 2 and 3 cut: spending a snip on row 1 is fatal.
    const spend = (row: number) => { const s = createState(mission(10)); act(s, { kind: 'snip', row }); return deadlock(s, 'snip'); };
    expect([0, 1, 2, 3].map(spend)).toEqual([true, false, false, false]);
  });

  it('loses at once when a burnout takes a cable the win needs', () => {
    // Mission 1 is won through its coil once row 1 is snipped.
    const s = createState(mission(1));
    act(s, { kind: 'snip', row: 0 });
    s.heat[1] = .999;
    step(s);
    expect(s.cut[1]).toBe(true);
    expect(s.status).toBe('active');
    expect(deadlock(s, 'burn')).toBe(true);
    expect(s.cause).toBe('burn');
    // A burnout that does the snip's job still leaves a win: no auto-lose.
    const spare = createState(mission(1));
    spare.heat[0] = 1.5; // that cable carries little current, so force the burn
    step(spare);
    expect(spare.cut[0] && spare.status === 'active').toBe(true);
    expect(deadlock(spare, 'burn')).toBe(false);
  });

  it('never treats a switch flip or lead change as fatal, since both can be undone', () => {
    for (const b of boards) {
      b.lines.forEach((line, row) => {
        const s = createState(b);
        if (line.kind === 'switch') { act(s, { kind: 'flip', row }); expect(deadlock(s, 'flip'), b.title).toBe(false); }
        if (line.kind === 'pin') {
          for (let to = 0; to < b.lines.length; to++) {
            const t = createState(b);
            if (act(t, { kind: 'jump', from: row, to })) expect(deadlock(t, 'jump'), b.title).toBe(false);
          }
        }
      });
    }
  });

  it('leaves the existing overload, stress and clock losses alone', () => {
    const s = createState(mission(2));
    while (s.status === 'active') step(s);
    expect(s.reason).toBe('District overload');
    expect(deadlock(s, 'burn')).toBe(false);
    expect(s.reason).toBe('District overload');
    const late = createState(mission(1), { ticks: 1 });
    step(late);
    expect(late.reason).toBe('Out of time');
  });

  it('checks fast enough to run after every move and burnout', () => {
    let worst = 0;
    for (const b of [...boards, ...[31, 32, 33].map(n => mission(n))]) {
      const dead = createState(b);
      dead.snips = 0;
      const t = performance.now();
      winnable(dead);
      worst = Math.max(worst, performance.now() - t);
    }
    expect(worst).toBeLessThan(40);
  });
});

describe('FuseBox retry and second chance', () => {
  it('rebuilds a retried board exactly from its definition, without touching the definition', () => {
    for (const n of [4, 6, 18, 22, 25]) {
      for (const board of panels(n) as Board[]) {
        const pristine = structuredClone(board), fresh = JSON.stringify(createState(board));
        const played = createState(board);
        for (const row of board.lines.keys()) act(played, { kind: 'snip', row });
        played.heat.fill(.7);
        for (let i = 0; i < 60; i++) step(played);
        expect(board).toEqual(pristine);
        const retry = createState(board);
        expect(JSON.stringify(retry)).toBe(fresh);
        expect(retry).toMatchObject({ tick: 0, stress: 0, hold: 0, jumps: [], status: 'active', remaining: board.seconds * HZ, snips: board.snips });
        expect([...retry.heat, ...retry.overload].every((v: number) => v === 0)).toBe(true);
        expect(retry.cut.concat(retry.flips).every((v: boolean) => v === false)).toBe(true);
      }
    }
  });

  it('second chance rewinds to just before the loss, cools everything and adds 15 s', () => {
    const s = createState(mission(4));
    act(s, { kind: 'snip', row: 0 });
    for (let i = 0; i < 20; i++) step(s);
    s.heat[1] = .6; s.overload[0] = .9;
    const before = snapshot(s), frozen = JSON.stringify(before);
    const back = rescue(before);
    expect(JSON.stringify(before)).toBe(frozen);
    expect(back).toMatchObject({ status: 'active', reason: '', hold: 0, remaining: before.remaining + 15 * HZ, cut: before.cut, snips: before.snips });
    expect([...back.heat, ...back.overload].every((v: number) => v === 0)).toBe(true);
    expect('cause' in back).toBe(false);
    expect(winnable(back)).toBe(true);
    // From before the wrong snip the board is playable again.
    const undo = rescue(snapshot(createState(mission(4))));
    expect(act(undo, { kind: 'snip', row: 0 })).toBe(true);
    expect(deadlock(undo, 'snip')).toBe(false);
  });

  it('ad loading resolves to ready, failed or timeout and never hangs', async () => {
    const waits: number[] = [];
    const instant = (ms: number, value: string) => { waits.push(ms); return Promise.resolve(value); };
    expect(await new MockAds('fill', instant).load('second')).toBe('ready');
    expect(await new MockAds('none', instant).load('second')).toBe('failed');
    // A stalled fill never settles on its own; the timeout always does.
    const stalled = new MockAds('slow', (ms: number, value: string) => ms === LOAD_TIMEOUT * 1000 ? Promise.resolve(value) : new Promise(() => {}));
    expect(await stalled.load('second')).toBe('timeout');
    expect(waits).toContain(LOAD_TIMEOUT * 1000);
  });

  it('keeps the board track ducked through the blackout, the ad and the Retry sheet', () => {
    for (const mode of ['failing', 'advert', 'blackout']) expect(cue(mode, true)).toEqual(['game', DUCKED]);
    expect(cue('opening')).toEqual(['game', 1]);
  });
});
