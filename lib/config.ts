/** Ask for a star rating after this many seconds of active play in one game (across sessions). */
export const RATING_AFTER_SECONDS = 180;
/** Stop counting play time after this long without input (local games only). */
export const IDLE_AFTER_SECONDS = 60;
/** Coming back after this long hidden starts a new session. */
export const NEW_SESSION_AFTER_SECONDS = 30 * 60;
/** How often play time is saved. */
export const FLUSH_EVERY_SECONDS = 15;
export const CONSENT_VERSION = 'v1';
export const PRIVACY_CONTACT = process.env.NEXT_PUBLIC_PRIVACY_CONTACT || 'the team';

export const STATUSES = [
  { key: 'testing', label: 'Testing & approval', short: 'Testing', blurb: 'Play these and tell us what you think.' },
  { key: 'preapproved', label: 'Pre-approved', short: 'Pre-approved', blurb: 'Looking promising. Waiting on a final call.' },
  { key: 'approved', label: 'Approved, moving forward', short: 'Approved', blurb: 'These made the cut and are getting built out.' },
  { key: 'shelved', label: 'Shelved', short: 'Shelved', blurb: 'Not moving forward for now. Still playable.' },
] as const;
export type GameStatus = (typeof STATUSES)[number]['key'];
