// Unit tests for public/playtest/shim.js, run in a sandbox with a fake window.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';

const SHIM = readFileSync(join(__dirname, '../public/playtest/shim.js'), 'utf8');

type Listener = () => void;

function load({ slug, framed, src, origin = 'https://play.test' }: {
  slug?: string; framed: boolean; src?: string; origin?: string;
}) {
  const parent = { postMessage: vi.fn() };
  const location = { origin, href: `${origin}/game/index.html`, replace: vi.fn() };
  const listeners: Record<string, Listener[]> = {};
  const win: Record<string, unknown> = {
    location,
    addEventListener: (type: string, fn: Listener) => { (listeners[type] ??= []).push(fn); },
  };
  win.parent = framed ? parent : win;
  const document = { currentScript: { src: src ?? '', dataset: slug === undefined ? {} : { game: slug } } };
  runInNewContext(SHIM, { window: win, document, location, encodeURIComponent, String, URL, Date });
  const fire = (type: string) => (listeners[type] ?? []).forEach((fn) => fn());
  return { win, parent, location, listeners, fire };
}

afterEach(() => { vi.useRealTimers(); });

describe('playtest shim', () => {
  it('does nothing without data-game', () => {
    const { win, location } = load({ framed: true });
    expect(win.Playtest).toBeUndefined();
    expect(location.replace).not.toHaveBeenCalled();
  });

  it('redirects to the tracked play page when opened directly', () => {
    const { win, location } = load({ slug: 'honk-out', framed: false });
    expect(location.replace).toHaveBeenCalledWith('https://play.test/play/honk-out');
    expect(win.Playtest).toBeUndefined();
  });

  it('redirects to the site that served the shim when the game is hosted elsewhere', () => {
    const { location } = load({
      slug: 'petdefense', framed: false,
      origin: 'https://sinbad-studios.github.io', src: 'https://play.example.com/playtest/shim.js',
    });
    expect(location.replace).toHaveBeenCalledWith('https://play.example.com/play/petdefense');
  });

  it('posts progress to the parent frame, whatever its origin', () => {
    const { win, parent } = load({ slug: 'tidepop', framed: true });
    const api = win.Playtest as { game: string; progress: (l: unknown, s?: unknown) => void };
    expect(api.game).toBe('tidepop');

    api.progress(3, 'level 3');
    api.progress(4);
    api.progress('7', 42);

    expect(parent.postMessage.mock.calls).toEqual([
      [{ type: 'playtest:progress', game: 'tidepop', level: 3, label: 'level 3' }, '*'],
      [{ type: 'playtest:progress', game: 'tidepop', level: 4, label: null }, '*'],
      [{ type: 'playtest:progress', game: 'tidepop', level: '7', label: '42' }, '*'],
    ]);
  });

  it('pings the parent on player input, at most once every 5 seconds', () => {
    vi.useFakeTimers();
    vi.setSystemTime(100_000);
    const { parent, listeners, fire } = load({ slug: 'tidepop', framed: true });
    expect(Object.keys(listeners).sort()).toEqual(['keydown', 'mousemove', 'pointerdown', 'touchstart', 'wheel']);

    fire('pointerdown');
    fire('keydown');
    vi.setSystemTime(104_999);
    fire('mousemove');
    vi.setSystemTime(105_000);
    fire('touchstart');

    expect(parent.postMessage.mock.calls).toEqual([
      [{ type: 'playtest:active', game: 'tidepop' }, '*'],
      [{ type: 'playtest:active', game: 'tidepop' }, '*'],
    ]);
  });

  it('does not listen for input when opened directly', () => {
    const { listeners } = load({ slug: 'tidepop', framed: false });
    expect(listeners).toEqual({});
  });
});
