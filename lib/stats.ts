// Shared aggregation for the admin dashboard. The database view
// admin_game_demo_stats returns raw sums per (game, age bucket, gender) so
// any roll-up here is exact rather than an average of averages.

export type DemoRow = {
  game_slug: string;
  age_bucket: string;
  gender: string;
  players: number;
  sessions: number;
  active_seconds: number | string;
  d1_eligible: number;
  d1_returned: number;
  d7_eligible: number;
  d7_returned: number;
  rating_sum: number;
  rating_count: number;
};

export type QuitRow = { game_slug: string; max_level: number; sessions: number };

export type Metrics = {
  players: number; sessions: number; active: number;
  d1e: number; d1r: number; d7e: number; d7r: number; rs: number; rc: number;
  hours: number;
  perPlayer: number | null;
  avgMin: number | null;
  d1: number | null;
  d7: number | null;
  stars: number | null;
};

export function sum(rows: DemoRow[]): Metrics {
  const t = { players: 0, sessions: 0, active: 0, d1e: 0, d1r: 0, d7e: 0, d7r: 0, rs: 0, rc: 0 };
  for (const r of rows) {
    t.players += r.players; t.sessions += r.sessions; t.active += Number(r.active_seconds);
    t.d1e += r.d1_eligible; t.d1r += r.d1_returned; t.d7e += r.d7_eligible; t.d7r += r.d7_returned;
    t.rs += r.rating_sum; t.rc += r.rating_count;
  }
  return {
    ...t,
    hours: t.active / 3600,
    perPlayer: t.players ? t.sessions / t.players : null,
    avgMin: t.sessions ? t.active / t.sessions / 60 : null,
    d1: t.d1e ? t.d1r / t.d1e : null,
    d7: t.d7e ? t.d7r / t.d7e : null,
    stars: t.rc ? t.rs / t.rc : null,
  };
}

export const SCORE_WEIGHTS = { stars: 0.4, d1: 0.2, d7: 0.2, avgMin: 0.2 } as const;
export const LOW_SAMPLE = 5;

/** 0–100. Each part is relative to the best game; parts nobody has data for are dropped and the rest reweighted. */
export function scores(all: Metrics[]): number[] {
  const keys = Object.keys(SCORE_WEIGHTS) as (keyof typeof SCORE_WEIGHTS)[];
  const parts = keys
    .map((k) => [k, Math.max(0, ...all.map((m) => m[k] ?? 0))] as const)
    .filter(([, max]) => max > 0);
  const wsum = parts.reduce((n, [k]) => n + SCORE_WEIGHTS[k], 0);
  return all.map((m) =>
    wsum ? (parts.reduce((n, [k, max]) => n + SCORE_WEIGHTS[k] * ((m[k] ?? 0) / max), 0) / wsum) * 100 : 0,
  );
}

export const AGE_BUCKETS = ['13-17', '18-24', '25-34', '35-44', '45+'] as const;
export const GENDERS = [
  { key: 'female', label: 'Female' },
  { key: 'male', label: 'Male' },
  { key: 'non_binary', label: 'Non-binary' },
  { key: 'prefer_not', label: 'Not stated' },
] as const;

export const pct = (v: number) => `${Math.round(v * 100)}%`;

export type MetricKey = 'stars' | 'd1' | 'd7' | 'avgMin' | 'players' | 'hours';
export const METRICS: Record<MetricKey, { label: string; fmt: (v: number) => string; fixed?: [number, number] }> = {
  stars: { label: 'Avg stars', fmt: (v) => v.toFixed(1), fixed: [1, 5] },
  d1: { label: 'Day-1 return', fmt: pct, fixed: [0, 1] },
  d7: { label: 'Day-7 return', fmt: pct, fixed: [0, 1] },
  avgMin: { label: 'Avg session (min)', fmt: (v) => v.toFixed(1) },
  players: { label: 'Players', fmt: (v) => String(v) },
  hours: { label: 'Total playtime (h)', fmt: (v) => v.toFixed(1) },
};

/** Seconds → "1h 05m", "12m", "40s". */
export function fmtDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
}
