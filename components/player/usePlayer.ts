'use client';
import { useCallback, useEffect, useState } from 'react';
import { configured, getSupabaseBrowser } from '@/lib/supabase/client';

export type Player = { id: string; name: string };
export type PlayerState =
  | { status: 'loading' }
  | { status: 'disabled' }
  | { status: 'error'; message: string }
  | { status: 'unregistered'; userId: string }
  | { status: 'ready'; userId: string; player: Player };

/** Signs this browser in anonymously if needed and looks up its player row. */
export function usePlayer() {
  const [state, setState] = useState<PlayerState>({ status: 'loading' });

  useEffect(() => {
    if (!configured) { setState({ status: 'disabled' }); return; }
    let alive = true;
    (async () => {
      const sb = getSupabaseBrowser();
      let { data: { session } } = await sb.auth.getSession();
      if (!session) {
        const { data, error } = await sb.auth.signInAnonymously();
        if (error) throw error;
        session = data.session;
      }
      const userId = session!.user.id;
      const { data: player, error } = await sb.from('players').select('id, name').eq('id', userId).maybeSingle();
      if (error) throw error;
      if (alive) setState(player ? { status: 'ready', userId, player } : { status: 'unregistered', userId });
    })().catch((e: Error) => alive && setState({ status: 'error', message: e.message }));
    return () => { alive = false; };
  }, []);

  const registered = useCallback((player: Player) => setState({ status: 'ready', userId: player.id, player }), []);
  return { state, registered };
}

/** "Switch player" on a shared device: drop the session; the next load starts fresh. */
export async function switchPlayer() {
  await getSupabaseBrowser().auth.signOut();
  location.reload();
}
