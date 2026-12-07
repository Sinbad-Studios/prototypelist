import { GameGrid } from '@/components/GameList';
import { PlayerBar } from '@/components/player/PlayerBar';
import { PUBLIC_STATUSES } from '@/lib/site';

// Public list, served at / on the public host (proxy.ts rewrites to /pub).
// One grid of every public game; players don't see statuses.
// Status changes in the dashboard show up on the next page load.
export const dynamic = 'force-dynamic';

export default function PublicHome() {
  return (
    <main className="list">
      <div className="list-head">
        <h1>Prototype List</h1>
      </div>
      <PlayerBar />
      <GameGrid statuses={PUBLIC_STATUSES} />
    </main>
  );
}
