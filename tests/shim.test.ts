// Unit tests for public/playtest/shim.js, run in a sandbox with a fake window.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const SHIM = readFileSync(join(__dirname, '../public/playtest/shim.js'), 'utf8');

function load({ slug, framed }: { slug?: string; framed: boolean }) {
  const parent = { postMessage: vi.fn() };
  const location = { origin: 'https://play.test', replace: vi.fn() };
  const win: Record<string, unknown> = { location };
  win.parent = framed ? parent : win;
  const document = { currentScript: { dataset: slug === undefined ? {} : { game: slug } } };
  runInNewContext(SHIM, { window: win, document, location, encodeURIComponent, String });
  return { win, parent, location };
}

describe('playtest shim', () => {
  it('does nothing without data-game', () => {
    const { win, location } = load({ framed: true });
    expect(win.Playtest).toBeUndefined();
    expect(location.replace).not.toHaveBeenCalled();
  });

  it('redirects to the tracked play page when opened directly', () => {
    const { win, location } = load({ slug: 'honk-out', framed: false });
    expect(location.replace).toHaveBeenCalledWith('/play/honk-out');
    expect(win.Playtest).toBeUndefined();
  });

  it('posts progress to the parent frame on the same origin', () => {
    const { win, parent } = load({ slug: 'tidepop', framed: true });
    const api = win.Playtest as { game: string; progress: (l: unknown, s?: unknown) => void };
    expect(api.game).toBe('tidepop');

    api.progress(3, 'level 3');
    api.progress(4);
    api.progress('7', 42);

    expect(parent.postMessage.mock.calls).toEqual([
      [{ type: 'playtest:progress', game: 'tidepop', level: 3, label: 'level 3' }, 'https://play.test'],
      [{ type: 'playtest:progress', game: 'tidepop', level: 4, label: null }, 'https://play.test'],
      [{ type: 'playtest:progress', game: 'tidepop', level: '7', label: '42' }, 'https://play.test'],
    ]);
  });
});
