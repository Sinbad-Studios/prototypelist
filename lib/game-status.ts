import type { GameStatus } from './config';
import { getSupabaseServer } from './supabase/server';

/** A game with no row in `games` counts as testing. */
export const DEFAULT_STATUS: GameStatus = 'testing';

/** Every game's status from the DB, keyed by slug. Empty if Supabase isn't configured or the query fails. */
export async function loadStatuses(): Promise<Record<string, GameStatus>> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return {};
  const sb = await getSupabaseServer();
  const { data, error } = await sb.from('games').select('slug, status');
  if (error) { console.warn('[playtest] could not load statuses', error.message); return {}; }
  return Object.fromEntries((data ?? []).map((g) => [g.slug, g.status as GameStatus]));
}

/** One game's status, or null if it can't be read (Supabase not configured or the query failed). */
export async function loadStatus(slug: string): Promise<GameStatus | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const sb = await getSupabaseServer();
  const { data, error } = await sb.from('games').select('status').eq('slug', slug).maybeSingle();
  if (error) { console.warn('[playtest] could not load status', error.message); return null; }
  return (data?.status as GameStatus | undefined) ?? DEFAULT_STATUS;
}
