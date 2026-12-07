import Link from 'next/link';
import { PlayerBar } from '@/components/player/PlayerBar';
import { StageTabs, type Stage } from '@/components/StageTabs';
import { STATUSES, type GameStatus } from '@/lib/config';
import { GAMES, type Game } from '@/lib/games';
import { getSupabaseServer } from '@/lib/supabase/server';

// Status changes in the dashboard show up on the next page load.
export const dynamic = 'force-dynamic';

async function loadStatuses(): Promise<Record<string, GameStatus>> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return {};
  const sb = await getSupabaseServer();
  const { data, error } = await sb.from('games').select('slug, status');
  if (error) { console.warn('[playtest] could not load statuses', error.message); return {}; }
  return Object.fromEntries((data ?? []).map((g) => [g.slug, g.status as GameStatus]));
}

function GameCard({ game }: { game: Game }) {
  return (
    <li className="card">
      <Link href={`/play/${game.slug}`}>
        {/* Screenshots live in public/screenshots/<slug>.jpg (960×600). */}
        <img className="shot" src={`/screenshots/${game.slug}.jpg`} alt="" width={960} height={600} loading="lazy" />
        <div className="meta">
          <h3>{game.title}</h3>
          <span className="byline">{game.category} · by {game.author}</span>
        </div>
        <span className="hover">
          <span className="category">{game.category}</span>
          <span className="desc">{game.description}</span>
          <span className="cta">Play →</span>
        </span>
      </Link>
    </li>
  );
}

export default async function Home() {
  const status = await loadStatuses();
  const stages: Stage[] = STATUSES.map((s) => {
    const games = GAMES.filter((g) => (status[g.slug] ?? 'testing') === s.key);
    return {
      key: s.key,
      label: s.short,
      count: games.length,
      content: (
        <section className={`stage ${s.key}`} aria-labelledby={`stage-${s.key}`}>
          <h2 className="stage-title" id={`stage-${s.key}`}>{s.label} <span className="count">{games.length}</span></h2>
          <p className="stage-blurb">{s.blurb}</p>
          {games.length
            ? <ul className="cards">{games.map((g) => <GameCard key={g.slug} game={g} />)}</ul>
            : <p className="empty">No games here yet.</p>}
        </section>
      ),
    };
  });
  return (
    <main className="list">
      <div className="list-head">
        <h1>Prototype List</h1>
        <Link className="admin-link" href="/admin">Admin dashboard →</Link>
      </div>
      <PlayerBar />
      <StageTabs stages={stages} />
    </main>
  );
}
