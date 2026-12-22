import { AppCard, AppGrid, type AppGame } from '@/components/AppGrid';
import { StageTabs, type Stage } from '@/components/StageTabs';
import { STATUSES, type GameStatus } from '@/lib/config';
import { DEFAULT_STATUS, loadStatuses, loadTopSlugs } from '@/lib/game-status';
import { favoritesFirst } from '@/lib/favorites';
import { GAMES, type Game } from '@/lib/games';

/** The plain fields a tile needs (client components take serializable props). */
function tileOf(g: Game, withAuthor: boolean, top: ReadonlySet<string>): AppGame {
  return { slug: g.slug, ...(top.has(g.slug) && { top: true }), title: g.title, category: g.category, description: g.description, ...(g.icon && { icon: g.icon }), ...(withAuthor && (!g.hideStudioBranding || g.showAuthorCredit) && { author: g.author }) };
}

/** Games grouped into one tab per status, for only the statuses given. editable adds a status dropdown to each tile (internal list). */
export async function GameList({ statuses, editable = false }: { statuses: readonly GameStatus[]; editable?: boolean }) {
  const [status, top] = await Promise.all([loadStatuses(), loadTopSlugs()]);
  const stages: Stage[] = STATUSES.filter((s) => statuses.includes(s.key)).map((s) => {
    const games = favoritesFirst(GAMES.filter((g) => (status[g.slug] ?? DEFAULT_STATUS) === s.key).map((g) => ({ ...tileOf(g, true, top), ...(editable && { status: s.key }) })), new Set());
    return {
      key: s.key,
      label: s.short,
      count: games.length,
      content: (
        <section className={`stage ${s.key}`} aria-labelledby={`stage-${s.key}`}>
          <h2 className="stage-title" id={`stage-${s.key}`}>{s.label} <span className="count">{games.length}</span></h2>
          <p className="stage-blurb">{s.blurb}</p>
          {games.length
            ? <ul className="apps">{games.map((g) => <AppCard key={g.slug} game={g} />)}</ul>
            : <p className="empty">No games here yet.</p>}
        </section>
      ),
    };
  });
  return <StageTabs stages={stages} />;
}

/** Every game in the given statuses as app-store tiles with a category filter, and no tabs or status labels. */
export async function GameGrid({ statuses }: { statuses: readonly GameStatus[] }) {
  const [status, top] = await Promise.all([loadStatuses(), loadTopSlugs()]);
  const games = GAMES.filter((g) => statuses.includes(status[g.slug] ?? DEFAULT_STATUS)).map((g) => tileOf(g, false, top));
  return <AppGrid games={games} />;
}
