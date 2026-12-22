'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { GameStatusPanel, type GameAdmin } from './GameStatusPanel';
import { RecordButton } from './RecordButton';

type GameInfo = { slug: string; title: string; src: string; external: boolean; referenceHref?: string };

/** Internal preview: the game in a frame, with no player sign-in, tracking or rating. */
export function PreviewFrame({ game, admin }: { game: GameInfo; admin?: GameAdmin }) {
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <div className="play-shell">
      <header>
        <Link href="/">← All games</Link>
        <strong>{game.title}</strong>
        {game.referenceHref && <Link href={game.referenceHref} target="_blank" rel="noopener noreferrer">Reference</Link>}
        <span className="preview-tag">Internal preview · not tracked</span>
        <RecordButton frame={frame} slug={game.slug} />
        {admin && <GameStatusPanel slug={game.slug} title={game.title} admin={admin} />}
      </header>
      <iframe ref={frame} src={game.src} title={game.title}
        onLoad={() => { if (!game.external) frame.current?.focus(); }}
        allow="fullscreen; autoplay; gamepad" allowFullScreen />
    </div>
  );
}
