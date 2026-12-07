import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PlaySession } from '@/components/player/PlaySession';
import { loadStatus } from '@/lib/game-status';
import { gameBySlug } from '@/lib/games';
import { PUBLIC_STATUSES } from '@/lib/site';

// Tracked play page, served at /play/<slug> on the public host (proxy.ts rewrites to /pub/play/<slug>).
// Dynamic so a status change in the dashboard takes effect on the next load.
export const dynamic = 'force-dynamic';

export async function generateMetadata(props: PageProps<'/pub/play/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: gameBySlug(slug)?.title ?? 'Play' };
}

export default async function PlayPage(props: PageProps<'/pub/play/[slug]'>) {
  const { slug } = await props.params;
  const game = gameBySlug(slug);
  if (!game) notFound();
  // null means the status couldn't be read; keep the game playable rather than 404 every game on a DB hiccup.
  const status = await loadStatus(slug);
  if (status && !PUBLIC_STATUSES.includes(status)) notFound();
  return <PlaySession game={{ slug: game.slug, title: game.title, src: game.src, external: game.external }} />;
}
