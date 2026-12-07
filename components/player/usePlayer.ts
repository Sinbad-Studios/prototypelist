'use client';
import type { Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { configured, getSupabaseBrowser } from '@/lib/supabase/client';

export type Player = { id: string; name: string };
export type PlayerState =
  | { status: 'loading' }
  | { status: 'disabled' }
  | { status: 'error'; message: string }
  /** No session: sign in or create an account. */
  | { status: 'signedOut' }
  /** Signed in with a real account, profile not filled in yet. */
  | { status: 'unregistered'; userId: string; email: string; name: string }
  | { status: 'ready'; userId: string; player: Player };

async function resolve(session: Session | null): Promise<PlayerState> {
  if (!session) return { status: 'signedOut' };
  const sb = getSupabaseBrowser();
  const user = session.user;
  // Leftover session from the old anonymous sign-in: start over with a real account.
  if (user.is_anonymous) {
    await sb.auth.signOut();
    return { status: 'signedOut' };
  }
  const { data: player, error } = await sb.from('players').select('id, name').eq('id', user.id).maybeSingle();
  if (error) throw error;
  if (player) return { status: 'ready', userId: user.id, player };
  const meta = user.user_metadata ?? {};
  return {
    status: 'unregistered', userId: user.id, email: user.email ?? '',
    name: String(meta.full_name ?? meta.name ?? ''),
  };
}

/** Follows the Supabase session and looks up the signed-in player's row. */
export function usePlayer() {
  const [state, setState] = useState<PlayerState>({ status: 'loading' });

  useEffect(() => {
    if (!configured) { setState({ status: 'disabled' }); return; }
    let latest = 0;
    const sb = getSupabaseBrowser();
    // Fires INITIAL_SESSION right away, then on sign-in and sign-out.
    const { data: { subscription } } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') return;
      const run = ++latest;
      // Supabase calls back while holding its auth lock; query after it's released.
      setTimeout(() => {
        resolve(session)
          .then((s) => { if (run === latest) setState(s); })
          .catch((e: Error) => { if (run === latest) setState({ status: 'error', message: e.message }); });
      }, 0);
    });
    return () => { latest = -1; subscription.unsubscribe(); };
  }, []);

  const registered = useCallback((player: Player) => setState({ status: 'ready', userId: player.id, player }), []);
  return { state, registered };
}

export async function signOut() {
  await getSupabaseBrowser().auth.signOut();
}
