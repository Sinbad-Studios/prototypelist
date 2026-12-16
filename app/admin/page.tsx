import { redirect } from 'next/navigation';
import { GAMES } from '@/lib/games';
import type { DemoRow, QuitRow } from '@/lib/stats';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';
import { signOut } from './actions';
import { Dashboard, type DashboardData } from './Dashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const who = await checkAdmin();
  if (who.kind === 'signed-out') redirect('/admin/login');
  if (who.kind === 'not-admin') {
    return (
      <main className="admin">
        <div className="panel login">
          <h1>Not authorized</h1>
          <p className="sub">{who.email ?? 'This account'} is not an admin. Ask an existing admin to grant access.</p>
          <form action={signOut}><button className="btn" type="submit">Sign out</button></form>
        </div>
      </main>
    );
  }

  const sb = await getSupabaseServer();
  const [games, demo, quits, players, ratings, history, unique, favorites, top] = await Promise.all([
    sb.from('games').select('slug, status, status_note, updated_at'),
    sb.from('admin_game_demo_stats').select('*'),
    sb.from('admin_quit_points').select('*'),
    sb.from('players').select('email'),
    sb.from('ratings').select('game_slug, stars, suggestion, created_at, players(age, gender, country)')
      .order('created_at', { ascending: false }).limit(2000),
    sb.from('game_status_changes').select('game_slug, from_status, to_status, note, changed_at')
      .order('changed_at', { ascending: false }).limit(500),
    // Added by migration 20261207000000; until it's applied the tile shows "–".
    sb.rpc('admin_unique_players'),
    // Added by migration 20261209040000; until it's applied favorites show "–".
    sb.from('admin_game_favorites').select('game_slug, favorites'),
    // Added by migration 20261216010000; until it's applied the Top toggle is disabled.
    sb.from('games').select('slug').eq('top', true),
  ]);
  if (top.error) console.warn('[playtest] games.top', top.error.message);
  const topSlugs = new Set((top.data ?? []).map((g) => g.slug as string));
  if (unique.error) console.warn('[playtest] admin_unique_players', unique.error.message);
  if (favorites.error) console.warn('[playtest] admin_game_favorites', favorites.error.message);
  const uniqueRow = (unique.data as { registered: number; played: number }[] | null)?.[0];
  const failed = [games, demo, quits, players, ratings, history].find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);

  const statusBySlug = new Map((games.data ?? []).map((g) => [g.slug as string, g]));
  const data: DashboardData = {
    email: who.email,
    games: GAMES.map((g) => ({
      slug: g.slug, title: g.title, author: g.hideStudioBranding && !g.showAuthorCredit ? 'Prototype team' : g.author, external: g.external, icon: g.icon,
      status: (statusBySlug.get(g.slug)?.status as DashboardData['games'][number]['status']) ?? 'testing',
      inDb: statusBySlug.has(g.slug),
      top: topSlugs.has(g.slug),
    })),
    topReady: !top.error,
    demo: (demo.data ?? []) as DemoRow[],
    quits: (quits.data ?? []) as QuitRow[],
    uniquePlayers: new Set((players.data ?? []).map((p) => String(p.email).toLowerCase())).size,
    playedPlayers: uniqueRow ? Number(uniqueRow.played) : null,
    ratings: (ratings.data ?? []).map((r) => {
      const p = (Array.isArray(r.players) ? r.players[0] : r.players) as { age: number; gender: string; country: string } | null;
      return { game_slug: r.game_slug, stars: r.stars, suggestion: r.suggestion, created_at: r.created_at,
        age: p?.age ?? null, gender: p?.gender ?? null, country: p?.country ?? null };
    }),
    history: (history.data ?? []) as DashboardData['history'],
    favorites: favorites.error ? null
      : Object.fromEntries((favorites.data ?? []).map((f) => [f.game_slug as string, Number(f.favorites)])),
  };
  return <Dashboard data={data} />;
}
