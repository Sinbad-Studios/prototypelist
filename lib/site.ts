import type { GameStatus } from './config';

// One deployment serves two hosts:
// - the internal preview (every other host): all games, no tracking, plus /admin
// - the public playtest site (PUBLIC_HOST): selected games, registration, tracking and ratings
// With PUBLIC_HOST unset, every host is internal.

// PUBLIC_HOST (e.g. play.example.com or https://play.example.com; dev: play.localhost)
// is read per call, because proxy.ts runs separately from the app and shouldn't
// rely on module state.

/** Statuses shown and playable on the public site. */
export const PUBLIC_STATUSES: readonly GameStatus[] = ['testing', 'preapproved', 'approved'];

/** PUBLIC_HOST as a URL, accepting a bare hostname (https assumed), host:port, or a full URL. */
function publicURL(): URL | null {
  const v = process.env.PUBLIC_HOST?.trim().toLowerCase();
  if (!v) return null;
  try { return new URL(v.includes('://') ? v : `https://${v}`); } catch { return null; }
}

/** Origin of the public site, linked from the internal list. Empty if PUBLIC_HOST is unset. */
export function publicOrigin(): string {
  return publicURL()?.origin ?? '';
}

export function isPublicHost(hostname: string): boolean {
  const publicHost = publicURL()?.hostname;
  return !!publicHost && hostname.toLowerCase() === publicHost;
}

/**
 * On the internal host, every page needs a dashboard admin login except these:
 * /admin does its own check (and holds the login, forgot and reset pages),
 * /auth finishes email links, /account is the player account flow, /api is called by pages.
 * Static files (public/games, images, scripts) never reach the proxy and stay open.
 */
export function isOpenInternalPath(pathname: string): boolean {
  return /^\/(admin|auth|account|api)(\/|$)/.test(pathname);
}

/**
 * Origin that hosts game builds moved out of public/games (GitHub Pages, one
 * ss-<slug> repo per game). The play page accepts shim messages from it.
 * Override with NEXT_PUBLIC_GAMES_ORIGIN, e.g. a local static server in dev.
 */
export const GAMES_ORIGIN = (process.env.NEXT_PUBLIC_GAMES_ORIGIN || 'https://sinbad-studios.github.io').replace(/\/+$/, '');

/** Browser only: whether a message origin is a game host (this site or GAMES_ORIGIN). */
export const isGameOrigin = (origin: string) => origin === location.origin || origin === GAMES_ORIGIN;
