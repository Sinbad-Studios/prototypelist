import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PreviewFrame } from '@/components/player/PreviewFrame';
import { GAMES, gameBySlug } from '@/lib/games';

// Internal preview. The tracked play page for players is app/pub/play/[slug].

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata(props: PageProps<'/play/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: gameBySlug(slug)?.title ?? 'Play' };
}

export default async function PreviewPage(props: PageProps<'/play/[slug]'>) {
  const { slug } = await props.params;
  const game = gameBySlug(slug);
  if (!game) notFound();
  return <PreviewFrame game={{ slug: game.slug, title: game.title, src: game.src, external: game.external, referenceHref: game.reference ? `/references/${game.slug}` : undefined }} />;
}
