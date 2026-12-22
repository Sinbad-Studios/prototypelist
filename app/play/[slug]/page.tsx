import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PreviewFrame } from '@/components/player/PreviewFrame';
import type { GameAdmin, StatusChange } from '@/components/player/GameStatusPanel';
import { DEFAULT_STATUS } from '@/lib/game-status';
import type { GameStatus } from '@/lib/config';
import { gameBySlug } from '@/lib/games';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';

// Internal preview. The tracked play page for players is app/pub/play/[slug].
// Rendered per request: the header shows the game's live status and history to admins.
export const dynamic = 'force-dynamic';

export async function generateMetadata(props: PageProps<'/play/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: gameBySlug(slug)?.title ?? 'Play' };
}

/** Status and recent history for the header's status drawer, or undefined if not an admin or Supabase isn't set up. */
async function loadAdmin(slug: string): Promise<GameAdmin | undefined> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return undefined;
  if ((await checkAdmin()).kind !== 'admin') return undefined;
  const sb = await getSupabaseServer();
  const [game, history] = await Promise.all([
    sb.from('games').select('status').eq('slug', slug).maybeSingle(),
    sb.from('game_status_changes').select('from_status, to_status, note, changed_at')
      .eq('game_slug', slug).order('changed_at', { ascending: false }).limit(20),
  ]);
  if (game.error) console.warn('[playtest] could not load status', game.error.message);
  if (history.error) console.warn('[playtest] could not load status history', history.error.message);
  return {
    status: (game.data?.status as GameStatus | undefined) ?? DEFAULT_STATUS,
    inDb: !!game.data,
    history: (history.data ?? []) as StatusChange[],
  };
}

export default async function PreviewPage(props: PageProps<'/play/[slug]'>) {
  const { slug } = await props.params;
  const game = gameBySlug(slug);
  if (!game) notFound();
  const admin = await loadAdmin(slug);
  return <PreviewFrame admin={admin} game={{ slug: game.slug, title: game.title, src: game.src, external: game.external, referenceHref: game.reference ? `/references/${game.slug}` : undefined }} />;
}
