import { DEFAULT_STATUS, loadStatuses } from '@/lib/game-status';
import { GAMES } from '@/lib/games';
import { PUBLIC_STATUSES } from '@/lib/site';

// Served at /play/random on the public host (proxy.ts rewrites to /pub/play/random).
// Redirects to a random public game; ?not=<slug> leaves that game out ("play another").
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const not = new URL(request.url).searchParams.get('not');
  const status = await loadStatuses();
  const pool = GAMES.filter((g) => PUBLIC_STATUSES.includes(status[g.slug] ?? DEFAULT_STATUS));
  const others = pool.filter((g) => g.slug !== not);
  const choices = others.length ? others : pool;
  const pick = choices[Math.floor(Math.random() * choices.length)];
  // Relative Location keeps the public host (request.url carries the rewritten /pub path).
  return new Response(null, { status: 307, headers: { Location: pick ? `/play/${pick.slug}` : '/', 'Cache-Control': 'no-store' } });
}
