import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PlaySession } from '@/components/player/PlaySession';
import { GAMES, gameBySlug } from '@/lib/games';

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata(props: PageProps<'/play/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: gameBySlug(slug)?.title ?? 'Play' };
}

export default async function PlayPage(props: PageProps<'/play/[slug]'>) {
  const { slug } = await props.params;
  const game = gameBySlug(slug);
  if (!game) notFound();
  return <PlaySession game={{ slug: game.slug, title: game.title, src: game.src, external: game.external }} />;
}
