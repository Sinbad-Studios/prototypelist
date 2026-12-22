'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import { GAMES_ORIGIN } from '@/lib/site';
import { Tracker } from '@/lib/tracker';
import type { BugCategory } from '@/lib/bugs';
import { BugReportDialog } from './BugReportDialog';
import { RatingDialog } from './RatingDialog';
import { PlayerGate } from './PlayerBar';
import { useFavorites } from './useFavorites';
import { usePlayer } from './usePlayer';

type GameInfo = { slug: string; title: string; src: string; external: boolean };

/** The playtest site itself (games still in public/games) or the GitHub Pages host. */
const isGameOrigin = (origin: string) => origin === location.origin || origin === GAMES_ORIGIN;

export function PlaySession({ game }: { game: GameInfo }) {
  const { state, registered } = usePlayer();
  const frame = useRef<HTMLIFrameElement>(null);
  const tracker = useRef<Tracker | null>(null);
  const [askRating, setAskRating] = useState(false);
  const [canRate, setCanRate] = useState(false);
  const [reporting, setReporting] = useState(false);

  const ready = state.status === 'ready' || state.status === 'disabled';
  const userId = state.status === 'ready' ? state.userId : null;
  const { favorites, toggle } = useFavorites(userId);
  const favorite = favorites.has(game.slug);

  // Start tracking once we know who is playing.
  useEffect(() => {
    setCanRate(false);
    setAskRating(false);
    if (!userId) return;
    const t = new Tracker({
      sb: getSupabaseBrowser(), userId, slug: game.slug, idle: !game.external,
      onRatingDue: () => setAskRating(true),
      onRatingEligible: () => setCanRate(true),
    });
    tracker.current = t;
    let active = true;
    t.start().then(() => {
      // A cached game frame can load before the async tracker is ready.
      // Attach again here so input inside it still counts toward rating time.
      if (!active || game.external) return;
      try { if (frame.current?.contentWindow) t.watchInput(frame.current.contentWindow); } catch {}
    }).catch((e) => console.warn('[playtest] tracker failed', e));
    return () => { active = false; t.stop(); tracker.current = null; };
  }, [userId, game.slug, game.external]);

  // Messages from the game's shim (public/playtest/shim.js): level progress, and
  // input pings from games on GitHub Pages, where watchInput can't reach the frame.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!isGameOrigin(e.origin) || e.source !== frame.current?.contentWindow) return;
      const d = e.data;
      if (d?.game !== game.slug) return;
      if (d.type === 'playtest:progress') tracker.current?.progress(d.level, d.label);
      else if (d.type === 'playtest:active') tracker.current?.markActive();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [game.slug]);

  function onFrameLoad() {
    if (game.external) return;
    try { if (frame.current?.contentWindow) tracker.current?.watchInput(frame.current.contentWindow); } catch {}
    frame.current?.focus();
  }

  const closeRating = () => { setAskRating(false); frame.current?.focus(); };
  const closeReport = () => { setReporting(false); frame.current?.focus(); };

  async function sendReport(category: BugCategory, description: string): Promise<boolean> {
    const snap = tracker.current?.snapshot() ?? { level: null, progress: null };
    const { error } = await getSupabaseBrowser().from('bug_reports').insert({
      game_slug: game.slug, category, description,
      level: snap.level, progress: snap.progress,
      user_agent: navigator.userAgent.slice(0, 400),
      viewport: `${innerWidth}x${innerHeight}`,
    });
    if (error) console.warn('[playtest] bug report failed', error);
    return !error;
  }

  return (
    <div className="play-shell">
      <header>
        <Link href="/">← All games</Link>
        <strong>{game.title}</strong>
        {userId && (
          <button type="button" className="play-bug" disabled={!canRate}
            title={canRate ? 'Rate this game or update your rating' : 'Unlocks after 3 minutes of active play'}
            onClick={() => tracker.current?.requestRating()}>
            {canRate ? 'Rate game' : 'Rate game · play 3 min'}
          </button>
        )}
        {userId && (
          <button type="button" className="play-fav" aria-pressed={favorite} onClick={() => void toggle(game.slug)}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'}>
            {favorite ? '★ Favorite' : '☆ Favorite'}
          </button>
        )}
        {userId && (
          <button type="button" className="play-bug" onClick={() => setReporting(true)} title="Report a bug or problem with this game">
            🐞 Report a bug
          </button>
        )}
        <a className="play-random" href={`/play/random?not=${encodeURIComponent(game.slug)}`}>🎲 Play another random game</a>
      </header>
      {ready ? (
        <iframe ref={frame} src={game.src} title={game.title} onLoad={onFrameLoad}
          allow="fullscreen; autoplay; gamepad" allowFullScreen />
      ) : (
        <div className="msg">{state.status === 'error' ? `Could not start: ${state.message}` : state.status === 'loading' ? 'Loading…' : 'Sign in to play.'}</div>
      )}
      <PlayerGate state={state} onRegistered={registered} />
      {reporting && userId && (
        <BugReportDialog title={game.title} onSubmit={sendReport} onClose={closeReport} />
      )}
      {askRating && state.status === 'ready' && (
        <RatingDialog
          name={state.player.name}
          onSubmit={async (stars, text) => {
            const ok = (await tracker.current?.rate(stars, text)) ?? false;
            if (ok) setTimeout(closeRating, 1200);
            return ok;
          }}
          onLater={() => { tracker.current?.snoozeRating(); closeRating(); }}
        />
      )}
    </div>
  );
}
