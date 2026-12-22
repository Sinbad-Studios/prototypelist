// Helpers for gameplay clips recorded on the play page.

export const CLIP_MIMES = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'] as const;

/** Longest clip, in seconds, before recording stops by itself. */
export const MAX_CLIP_SECONDS = 120;

/** The first clip type the browser can record, or '' to let it choose. */
export function pickMime(isSupported: (mime: string) => boolean): string {
  return CLIP_MIMES.find((m) => isSupported(m)) ?? '';
}

/** e.g. honk-out-20261222-153005.webm (local time). */
export function clipFilename(slug: string, date: Date, mime: string): string {
  const p = (n: number) => String(n).padStart(2, '0');
  const stamp = `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}`
    + `-${p(date.getHours())}${p(date.getMinutes())}${p(date.getSeconds())}`;
  const ext = mime.includes('mp4') ? 'mp4' : 'webm';
  return `${slug}-${stamp}.${ext}`;
}

/** "1:05" */
export function formatClipTime(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
