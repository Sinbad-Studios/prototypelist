import Link from 'next/link';
import { redirect } from 'next/navigation';
import { gameBySlug } from '@/lib/games';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';
import { TestersPanel, type TesterRow } from './TestersPanel';

export const dynamic = 'force-dynamic';

const title = (slug: string) => gameBySlug(slug)?.title ?? slug;

function byPlayer<T extends { player_id: unknown }>(rows: T[] | null): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const r of rows ?? []) {
    const k = String(r.player_id);
    const list = m.get(k);
    if (list) list.push(r); else m.set(k, [r]);
  }
  return m;
}

export default async function TestersPage() {
  const who = await checkAdmin();
  if (who.kind === 'signed-out') redirect('/admin/login');
  if (who.kind === 'not-admin') redirect('/admin');

  const sb = await getSupabaseServer();
  const [players, time, favorites, ratings, bugs] = await Promise.all([
    sb.from('players').select('id, name, email, phone, age, gender, country, consent_version, created_at')
      .order('created_at', { ascending: false }).limit(10000),
    sb.from('admin_tester_game_time').select('player_id, game_slug, sessions, active_seconds, max_level, last_played').limit(100000),
    sb.from('favorites').select('player_id, game_slug, created_at').limit(100000),
    sb.from('ratings').select('player_id, game_slug, stars, suggestion, created_at').limit(100000),
    // Added by migration 20261211000000 along with the time view.
    sb.from('bug_reports').select('player_id, status').limit(100000),
  ]);
  const failed = [players, time, favorites, ratings, bugs].find((r) => r.error);

  const timeBy = byPlayer(time.data), favBy = byPlayer(favorites.data), rateBy = byPlayer(ratings.data), bugBy = byPlayer(bugs.data);
  const rows: TesterRow[] = (players.data ?? []).map((p) => {
    const games = (timeBy.get(p.id) ?? [])
      .map((t) => ({ slug: t.game_slug as string, title: title(t.game_slug as string), sessions: Number(t.sessions),
        seconds: Number(t.active_seconds), max_level: t.max_level as number | null, last_played: t.last_played as string }))
      .sort((a, b) => b.seconds - a.seconds);
    return {
      id: p.id, name: p.name, email: p.email, phone: p.phone, age: p.age, gender: p.gender, country: p.country,
      consent_version: p.consent_version, created_at: p.created_at,
      games,
      seconds: games.reduce((n, g) => n + g.seconds, 0),
      sessions: games.reduce((n, g) => n + g.sessions, 0),
      last_played: games.reduce<string | null>((m, g) => (!m || g.last_played > m ? g.last_played : m), null),
      favorites: (favBy.get(p.id) ?? []).map((f) => title(f.game_slug as string)),
      ratings: (rateBy.get(p.id) ?? [])
        .map((r) => ({ title: title(r.game_slug as string), stars: r.stars as number, suggestion: r.suggestion as string | null }))
        .sort((a, b) => b.stars - a.stars),
      bugs: (bugBy.get(p.id) ?? []).length,
    };
  });

  return (
    <main className="admin">
      <header className="top">
        <h1>Testers</h1>
        <Link className="btn" href="/admin">← Dashboard</Link>
        <span className="who">{who.email}</span>
        <Link className="btn" href="/admin/bugs">Bug reports</Link>
      </header>
      {failed?.error && (
        <div className="panel">
          <h2>Some data could not load</h2>
          <p className="sub">{failed.error.message}. Apply migration <code>20261211000000_bug_reports_testers.sql</code> in the Supabase SQL Editor if you haven&apos;t yet.</p>
        </div>
      )}
      <TestersPanel rows={rows} />
    </main>
  );
}
