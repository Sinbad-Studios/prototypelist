'use client';
import { useCallback, useEffect, useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase/client';

/** The signed-in player's favorite game slugs, with an optimistic toggle. Empty without a player. */
export function useFavorites(userId: string | null) {
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    setFavorites(new Set());
    if (!userId) return;
    let live = true;
    getSupabaseBrowser().from('favorites').select('game_slug').eq('player_id', userId)
      .then(({ data, error }) => {
        if (!live) return;
        if (error) console.warn('[playtest] favorites load failed', error);
        else setFavorites(new Set(data.map((r) => r.game_slug as string)));
      });
    return () => { live = false; };
  }, [userId]);

  const toggle = useCallback(async (slug: string) => {
    if (!userId) return;
    const on = !favorites.has(slug);
    const flip = (want: boolean) => setFavorites((prev) => {
      const next = new Set(prev);
      if (want) next.add(slug); else next.delete(slug);
      return next;
    });
    flip(on);
    const table = getSupabaseBrowser().from('favorites');
    const { error } = on
      ? await table.upsert({ player_id: userId, game_slug: slug }, { onConflict: 'player_id,game_slug', ignoreDuplicates: true })
      : await table.delete().eq('player_id', userId).eq('game_slug', slug);
    if (error) { console.warn('[playtest] favorite toggle failed', error); flip(!on); }
  }, [userId, favorites]);

  return { favorites, toggle };
}
