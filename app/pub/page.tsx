import { GameGrid } from '@/components/GameList';
import { SiteHeader } from '@/components/SiteHeader';
import { PlayerBar } from '@/components/player/PlayerBar';
import { PUBLIC_STATUSES } from '@/lib/site';

// Public list, served at / on the public host (proxy.ts rewrites to /pub).
// One list of every public game; players don't see statuses.
// Status changes in the dashboard show up on the next page load.
export const dynamic = 'force-dynamic';

export default function PublicHome() {
  return (
    <>
      <SiteHeader />
      <main className="sb-main">
        <div className="sb-head">
          <div className="sb-head-main">
            <h1 className="sb-title">Choose a game</h1>
            {/* Plain <a>: the route handler redirects, and every click should pick again. */}
            <a className="btn primary sb-random" href="/play/random">🎲 Play a random game</a>
          </div>
          <p className="sb-intro">Play our newest prototypes and tell us what you think.</p>
        </div>
        <PlayerBar />
        <GameGrid statuses={PUBLIC_STATUSES} />
      </main>
    </>
  );
}
