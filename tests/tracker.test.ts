// Unit tests for lib/tracker.ts: the play-time, progress and rating-prompt logic
// behind player feedback. Supabase and the browser globals are faked.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { RATING_AFTER_SECONDS } from '@/lib/config';
import { Tracker } from '@/lib/tracker';

type Call = { table: string; op: string; args: unknown[] };

/** Minimal chainable stand-in for the supabase-js query builder. */
function fakeSupabase(opts: { priorSeconds?: number[]; rated?: boolean; rateError?: boolean } = {}) {
  const calls: Call[] = [];
  const from = (table: string) => {
    let op = 'select';
    const result = () => {
      if (table === 'sessions' && op === 'select') return { data: (opts.priorSeconds ?? []).map((s) => ({ active_seconds: s })), error: null };
      if (table === 'ratings' && op === 'select') return { data: opts.rated ? { stars: 4 } : null, error: null };
      if (table === 'ratings' && op === 'upsert') return { data: null, error: opts.rateError ? { message: 'nope' } : null };
      return { data: null, error: null };
    };
    const q = {
      select: (...a: unknown[]) => { op = 'select'; calls.push({ table, op, args: a }); return q; },
      insert: (...a: unknown[]) => { op = 'insert'; calls.push({ table, op, args: a }); return q; },
      update: (...a: unknown[]) => { op = 'update'; calls.push({ table, op, args: a }); return q; },
      upsert: (...a: unknown[]) => { op = 'upsert'; calls.push({ table, op, args: a }); return q; },
      eq: () => q,
      maybeSingle: () => Promise.resolve(result()),
      then: (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => Promise.resolve(result()).then(res, rej),
    };
    return q;
  };
  const sb = {
    from,
    auth: {
      getSession: async () => ({ data: { session: { access_token: 'tok' } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  } as unknown as SupabaseClient;
  return { sb, calls };
}

beforeEach(() => {
  vi.useFakeTimers();
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
  const target = () => ({ addEventListener: vi.fn(), removeEventListener: vi.fn() });
  vi.stubGlobal('document', { ...target(), visibilityState: 'visible' });
  vi.stubGlobal('window', target());
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response())));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function started(opts: Parameters<typeof fakeSupabase>[0] = {}) {
  const fake = fakeSupabase(opts);
  const onRatingDue = vi.fn();
  const t = new Tracker({ sb: fake.sb, userId: 'u1', slug: 'tidepop', idle: false, onRatingDue });
  await t.start();
  return { t, onRatingDue, ...fake };
}

describe('Tracker', () => {
  it('opens a session row for the game on start', async () => {
    const { t, calls } = await started();
    const insert = calls.find((c) => c.table === 'sessions' && c.op === 'insert');
    expect(insert?.args[0]).toMatchObject({ player_id: 'u1', game_slug: 'tidepop' });
    t.stop();
  });

  it('asks for a rating after enough play time', async () => {
    const { t, onRatingDue } = await started();
    await vi.advanceTimersByTimeAsync((RATING_AFTER_SECONDS - 1) * 1000);
    expect(onRatingDue).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(onRatingDue).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onRatingDue).toHaveBeenCalledTimes(1);
    t.stop();
  });

  it('counts time from earlier sessions toward the rating prompt', async () => {
    const { t, onRatingDue } = await started({ priorSeconds: [RATING_AFTER_SECONDS - 5] });
    await vi.advanceTimersByTimeAsync(5000);
    expect(onRatingDue).toHaveBeenCalledTimes(1);
    t.stop();
  });

  it('does not ask players who already rated the game', async () => {
    const { t, onRatingDue } = await started({ rated: true });
    await vi.advanceTimersByTimeAsync(RATING_AFTER_SECONDS * 2000);
    expect(onRatingDue).not.toHaveBeenCalled();
    t.stop();
  });

  it('asks again one interval after "later"', async () => {
    const { t, onRatingDue } = await started();
    await vi.advanceTimersByTimeAsync(RATING_AFTER_SECONDS * 1000);
    t.snoozeRating();
    await vi.advanceTimersByTimeAsync((RATING_AFTER_SECONDS - 1) * 1000);
    expect(onRatingDue).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(onRatingDue).toHaveBeenCalledTimes(2);
    t.stop();
  });

  it('upserts the rating for this player and game', async () => {
    const { t, calls, onRatingDue } = await started();
    expect(await t.rate(5, 'more levels')).toBe(true);
    const upsert = calls.find((c) => c.table === 'ratings' && c.op === 'upsert');
    expect(upsert?.args[0]).toMatchObject({ player_id: 'u1', game_slug: 'tidepop', stars: 5, suggestion: 'more levels' });
    expect(upsert?.args[1]).toEqual({ onConflict: 'player_id,game_slug' });
    await vi.advanceTimersByTimeAsync(RATING_AFTER_SECONDS * 1000);
    expect(onRatingDue).not.toHaveBeenCalled();
    t.stop();
  });

  it('stores an empty suggestion as null and reports failures', async () => {
    const { t, calls } = await started({ rateError: true });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await t.rate(2, '')).toBe(false);
    expect(calls.find((c) => c.op === 'upsert')?.args[0]).toMatchObject({ suggestion: null });
    t.stop();
  });

  it('keeps the highest level and the latest label in the session', async () => {
    const { t, calls } = await started();
    t.progress(3, null);
    t.progress('2', 'game over');
    t.progress('x', 'menu');
    await vi.advanceTimersByTimeAsync(15_000); // one flush interval
    const update = calls.filter((c) => c.table === 'sessions' && c.op === 'update').at(-1);
    expect(update?.args[0]).toMatchObject({ max_level: 3, last_progress: 'menu' });
    t.stop();
  });

  it('resumes counting idle-gated time when a cross-origin game reports input', async () => {
    const fake = fakeSupabase();
    const t = new Tracker({ sb: fake.sb, userId: 'u1', slug: 'tidepop', idle: true, onRatingDue: vi.fn() });
    await t.start();
    const activeSeconds = () => {
      t.stop();
      const init = vi.mocked(fetch).mock.calls.at(-1)?.[1] as RequestInit;
      return (JSON.parse(String(init.body)) as { active_seconds: number }).active_seconds;
    };
    await vi.advanceTimersByTimeAsync(120_000); // no input: counting stops after IDLE_AFTER_SECONDS
    t.markActive();                              // shim's 'playtest:active' ping
    await vi.advanceTimersByTimeAsync(10_000);
    expect(activeSeconds()).toBe(70);
  });

  it('labels a bare level number and truncates long labels', async () => {
    const { t, calls } = await started();
    t.progress(7, undefined);
    await vi.advanceTimersByTimeAsync(15_000);
    expect(calls.filter((c) => c.op === 'update').at(-1)?.args[0]).toMatchObject({ last_progress: 'level 7' });
    t.progress(8, 'x'.repeat(200));
    await vi.advanceTimersByTimeAsync(15_000);
    expect((calls.filter((c) => c.op === 'update').at(-1)?.args[0] as { last_progress: string }).last_progress).toHaveLength(80);
    t.stop();
  });
});
