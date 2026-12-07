import type { GameStatus } from './config';

// One deployment serves two hosts:
// - the internal preview (every other host): all games, no tracking, plus /admin
// - the public playtest site (PUBLIC_HOST): selected games, registration, tracking and ratings
// With PUBLIC_HOST unset, every host is internal.

// PUBLIC_HOST (e.g. play.example.com or https://play.example.com; dev: play.localhost)
// is read per call, because proxy.ts runs separately from the app and shouldn't
// rely on module state.

/** Origin of the public site, linked from the internal list. */
export const PUBLIC_ORIGIN = process.env.NEXT_PUBLIC_PUBLIC_ORIGIN || '';

/** Statuses shown and playable on the public site. */
export const PUBLIC_STATUSES: readonly GameStatus[] = ['testing', 'preapproved', 'approved'];

/** Hostname from PUBLIC_HOST, accepting a bare hostname, host:port, or a full URL. */
function publicHostname(): string {
  const v = process.env.PUBLIC_HOST?.trim().toLowerCase();
  if (!v) return '';
  try { return new URL(v.includes('://') ? v : `http://${v}`).hostname; } catch { return ''; }
}

export function isPublicHost(hostname: string): boolean {
  const publicHost = publicHostname();
  return publicHost !== '' && hostname.toLowerCase() === publicHost;
}
