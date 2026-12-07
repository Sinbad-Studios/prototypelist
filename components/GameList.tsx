import Link from 'next/link';
import { StageTabs, type Stage } from '@/components/StageTabs';
import { STATUSES, type GameStatus } from '@/lib/config';
import { DEFAULT_STATUS, loadStatuses } from '@/lib/game-status';
import { GAMES, type Game } from '@/lib/games';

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

/** Games grouped into one tab per status, for only the statuses given. */
export async function GameList({ statuses }: { statuses: readonly GameStatus[] }) {
  const status = await loadStatuses();
  const stages: Stage[] = STATUSES.filter((s) => statuses.includes(s.key)).map((s) => {
    const games = GAMES.filter((g) => (status[g.slug] ?? DEFAULT_STATUS) === s.key);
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
  return <StageTabs stages={stages} />;
}

/** One flat grid of every game in the given statuses, with no tabs or status labels. */
export async function GameGrid({ statuses }: { statuses: readonly GameStatus[] }) {
  const status = await loadStatuses();
  const games = GAMES.filter((g) => statuses.includes(status[g.slug] ?? DEFAULT_STATUS));
  return games.length
    ? <ul className="cards">{games.map((g) => <GameCard key={g.slug} game={g} />)}</ul>
    : <p className="empty">No games here yet.</p>;
}
