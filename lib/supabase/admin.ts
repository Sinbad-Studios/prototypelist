import 'server-only';
import { createClient, type User } from '@supabase/supabase-js';

/**
 * Service client for Auth admin calls (create users, set app_metadata).
 * Uses the SECRET key, which bypasses RLS: server only, never NEXT_PUBLIC_.
 * Returns null when SUPABASE_SECRET_KEY isn't set.
 */
export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const isAdminUser = (u: User) => u.app_metadata?.role === 'admin';

/**
 * Walks every auth user (players are anonymous users too, so there can be
 * many) and stops early when `stop` returns true.
 */
export async function eachUser(
  admin: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  visit: (u: User) => boolean | void,
) {
  const perPage = 1000;
  for (let page = 1; page <= 100; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    for (const u of data.users) if (visit(u)) return;
    if (data.users.length < perPage) return;
  }
}
