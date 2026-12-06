import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/** Server client bound to the request's auth cookies. RLS applies as that user. */
export async function getSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet) => {
          try {
            toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Called from a Server Component: proxy.ts refreshes cookies instead.
          }
        },
      },
    },
  );
}

export type AdminCheck =
  | { kind: 'signed-out' }
  | { kind: 'not-admin'; email: string | null }
  | { kind: 'admin'; email: string | null };

/** Admin = a real (non-anonymous) user whose app_metadata.role is 'admin'. */
export async function checkAdmin(): Promise<AdminCheck> {
  const sb = await getSupabaseServer();
  const { data } = await sb.auth.getClaims();
  const claims = data?.claims;
  if (!claims || claims.is_anonymous) return { kind: 'signed-out' };
  const email = (claims.email as string | undefined) ?? null;
  return claims.app_metadata?.role === 'admin' ? { kind: 'admin', email } : { kind: 'not-admin', email };
}
