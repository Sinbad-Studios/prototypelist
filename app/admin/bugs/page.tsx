import Link from 'next/link';
import { redirect } from 'next/navigation';
import { GAMES, gameBySlug } from '@/lib/games';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';
import { BugsPanel, type BugRow } from './BugsPanel';

export const dynamic = 'force-dynamic';

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

export default async function BugsPage({ searchParams }: PageProps<'/admin/bugs'>) {
  const who = await checkAdmin();
  if (who.kind === 'signed-out') redirect('/admin/login');
  if (who.kind === 'not-admin') redirect('/admin');

  const q = await searchParams;
  const game = gameBySlug(one(q.game)) ? one(q.game) : '';
  const status = ['open', 'resolved'].includes(one(q.status)) ? one(q.status) : one(q.status) === 'all' ? 'all' : 'open';

  const sb = await getSupabaseServer();
  let list = sb.from('bug_reports')
    .select('id, game_slug, category, description, level, progress, user_agent, viewport, status, resolved_at, created_at, players(name, email)')
    .order('created_at', { ascending: false }).limit(1000);
  if (game) list = list.eq('game_slug', game);
  if (status !== 'all') list = list.eq('status', status);
  // Open counts per game for the filter, independent of the current filter.
  const [rows, open] = await Promise.all([list, sb.from('bug_reports').select('game_slug').eq('status', 'open').limit(10000)]);

  const counts: Record<string, number> = {};
  for (const r of open.data ?? []) counts[r.game_slug as string] = (counts[r.game_slug as string] ?? 0) + 1;

  const bugs: BugRow[] = (rows.data ?? []).map((r) => {
    const p = (Array.isArray(r.players) ? r.players[0] : r.players) as { name: string; email: string } | null;
    return {
      id: r.id as number, game_slug: r.game_slug as string, game_title: gameBySlug(r.game_slug as string)?.title ?? r.game_slug,
      category: r.category as string, description: r.description as string, level: r.level as number | null,
      progress: r.progress as string | null, user_agent: r.user_agent as string | null, viewport: r.viewport as string | null,
      status: r.status as BugRow['status'], created_at: r.created_at as string,
      reporter: p ? `${p.name} <${p.email}>` : '(deleted player)',
    };
  });

  return (
    <main className="admin">
      <header className="top">
        <h1>Bug reports</h1>
        <Link className="btn" href="/admin">← Dashboard</Link>
        <span className="who">{who.email}</span>
        <Link className="btn" href="/admin/testers">Testers</Link>
      </header>
      {rows.error ? (
        <div className="panel">
          <h2>Could not load bug reports</h2>
          <p className="sub">{rows.error.message}. Apply migration <code>20261211000000_bug_reports_testers.sql</code> in the Supabase SQL Editor if you haven&apos;t yet.</p>
        </div>
      ) : (
        <BugsPanel bugs={bugs} game={game} status={status as 'open' | 'resolved' | 'all'} counts={counts}
          games={GAMES.map((g) => ({ slug: g.slug, title: g.title })).sort((a, b) => a.title.localeCompare(b.title))} />
      )}
    </main>
  );
}
