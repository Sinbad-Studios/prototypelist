'use client';
import Link from 'next/link';
import { useState } from 'react';
import { usePlayer } from '@/components/player/usePlayer';
import { useFavorites } from '@/components/player/useFavorites';
import { favoritesFirst } from '@/lib/favorites';
import type { GameStatus } from '@/lib/config';
import { StatusPicker } from '@/components/StatusPicker';

export type AppGame = { slug: string; title: string; category: string; description: string; author?: string; icon?: string; top?: boolean;
  /** Set on the internal list only: shows a status dropdown under the tile. */
  status?: GameStatus };

// Card colour per category, like the coloured cards on sinbadstudios.com.
const TONES = 6;
function tone(category: string): number {
  let h = 0;
  for (const c of category) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % TONES;
}

const TIP_HALF = 120; // half the tooltip width in CSS (.app-desc)

/** Nudges the tooltip sideways so it stays on screen near the viewport edges. */
function keepTipOnScreen(wrap: HTMLElement | null) {
  if (!wrap) return;
  const r = wrap.getBoundingClientRect();
  const center = r.left + r.width / 2;
  const half = Math.min(TIP_HALF, window.innerWidth / 2 - 8);
  const clamped = Math.min(Math.max(center, half + 8), window.innerWidth - half - 8);
  wrap.style.setProperty('--shift', `${clamped - center}px`);
}

/** App-store style tile: icon, title, optional author and category tag. The description shows on hovering the icon. */
export function AppCard({ game, favorite = false }: { game: AppGame; favorite?: boolean }) {
  const descId = `desc-${game.slug}`;
  return (
    <li className={`app tone-${tone(game.category)}${game.status ? ' editable' : ''}`}>
      <Link href={`/play/${game.slug}`} aria-describedby={descId}
        onFocus={(e) => keepTipOnScreen(e.currentTarget.querySelector<HTMLElement>('.app-icon-wrap'))}>
        <span className="app-icon-wrap" onPointerEnter={(e) => keepTipOnScreen(e.currentTarget)}>
          {/* Icons live in public/icons/<slug>.svg (square; corners are rounded here). */}
          <img className="app-icon" src={game.icon ?? `/icons/${game.slug}.svg`} alt="" width={112} height={112} loading="lazy" />
          <span className="app-desc" id={descId} role="tooltip">{game.description}</span>
        </span>
        {favorite && <span className="app-fav" title="Favorite"><span aria-hidden="true">★</span><span className="sr-only"> Favorite</span></span>}
        {game.top && <span className="app-top">Top</span>}
        <span className="app-title">{game.title}</span>
        {game.author && <span className="app-meta">by {game.author}</span>}
        <span className="app-tag">{game.category}</span>
      </Link>
      {game.status && <StatusPicker slug={game.slug} title={game.title} status={game.status} />}
    </li>
  );
}

/** Category filter chips above a grid of game tiles; the signed-in player's favorites come first, then top games. */
export function AppGrid({ games }: { games: AppGame[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const { state } = usePlayer();
  const { favorites } = useFavorites(state.status === 'ready' ? state.userId : null);
  const counts = new Map<string, number>();
  for (const g of games) counts.set(g.category, (counts.get(g.category) ?? 0) + 1);
  const categories = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  const q = query.trim().toLowerCase();
  const matches = (g: AppGame) => !q || [g.title, g.category, g.description, g.author ?? ''].some((t) => t.toLowerCase().includes(q));
  const shown = favoritesFirst(games.filter((g) => (!category || g.category === category) && matches(g)), favorites);

  if (!games.length) return <p className="empty">No games here yet.</p>;
  return (
    <>
      <input className="game-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="Search games" aria-label="Search games" />
      <div className="cat-filter" role="group" aria-label="Filter by category">
        <button type="button" className="cat-chip" aria-pressed={category === null} onClick={() => setCategory(null)}>
          All <span className="cat-count">{games.length}</span>
        </button>
        {categories.map((c) => (
          <button key={c} type="button" className={`cat-chip tone-${tone(c)}`} aria-pressed={category === c}
            onClick={() => setCategory(category === c ? null : c)}>
            {c} <span className="cat-count">{counts.get(c)}</span>
          </button>
        ))}
      </div>
      {shown.length
        ? <ul className="apps">{shown.map((g) => <AppCard key={g.slug} game={g} favorite={favorites.has(g.slug)} />)}</ul>
        : <p className="empty">No games match your search.</p>}
    </>
  );
}
