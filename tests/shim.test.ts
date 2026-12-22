// Unit tests for public/playtest/shim.js, run in a sandbox with a fake window.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';

const SHIM = readFileSync(join(__dirname, '../public/playtest/shim.js'), 'utf8');

type Listener = (e?: unknown) => void;

type FakeCanvas = { width: number; height: number; captureStream?: (fps: number) => unknown };

/** Stands in for the browser's MediaRecorder; records every instance. */
class FakeRecorder {
  static instances: FakeRecorder[] = [];
  static isTypeSupported = (m: string) => m === 'video/webm';
  state = 'inactive';
  mimeType: string;
  ondataavailable: ((e: { data: { size: number } }) => void) | null = null;
  onstop: (() => void) | null = null;
  constructor(public stream: unknown, opts?: { mimeType?: string }) {
    this.mimeType = opts?.mimeType ?? '';
    FakeRecorder.instances.push(this);
  }
  start() { this.state = 'recording'; }
  stop() {
    this.state = 'inactive';
    this.ondataavailable?.({ data: { size: 3 } });
    this.onstop?.();
  }
}

class FakeBlob {
  type: string;
  constructor(public parts: unknown[], opts?: { type?: string }) { this.type = opts?.type ?? ''; }
}

function load({ slug, framed, src, origin = 'https://play.test', canvases = [], recorder = true }: {
  slug?: string; framed: boolean; src?: string; origin?: string; canvases?: FakeCanvas[]; recorder?: boolean;
}) {
  const parent = { postMessage: vi.fn() };
  const url = new URL(`${origin}/game/index.html`);
  const location = {
    origin, href: url.href, hostname: url.hostname, protocol: url.protocol, replace: vi.fn(),
  };
  const listeners: Record<string, Listener[]> = {};
  const win: Record<string, unknown> = {
    location,
    addEventListener: (type: string, fn: Listener) => { (listeners[type] ??= []).push(fn); },
  };
  win.parent = framed ? parent : win;
  if (recorder) win.MediaRecorder = FakeRecorder;
  const document = {
    currentScript: { src: src ?? '', dataset: slug === undefined ? {} : { game: slug } },
    querySelectorAll: (sel: string) => (sel === 'canvas' ? canvases : []),
  };
  runInNewContext(SHIM, {
    window: win, document, location, encodeURIComponent, String, URL, Date,
    Blob: FakeBlob, setTimeout, clearTimeout,
  });
  const fire = (type: string, e?: unknown) => (listeners[type] ?? []).forEach((fn) => fn(e));
  /** A message as the play page would send it. */
  const send = (data: unknown, source: unknown = parent) => fire('message', { source, data });
  return { win, parent, location, listeners, fire, send };
}

afterEach(() => { vi.useRealTimers(); FakeRecorder.instances = []; });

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

  it.each(['http://localhost:8000', 'http://127.0.0.1:5500', 'http://[::1]:8080', 'http://play.localhost:3001', 'file://'])(
    'runs on its own without redirecting when opened directly from %s', (origin) => {
      const { win, location } = load({ slug: 'honk-out', framed: false, origin });
      expect(location.replace).not.toHaveBeenCalled();
      expect(win.Playtest).toBeUndefined();
    });

  it('still redirects from a host that only looks local', () => {
    const { location } = load({ slug: 'honk-out', framed: false, origin: 'https://localhost.example.com' });
    expect(location.replace).toHaveBeenCalledWith('https://localhost.example.com/play/honk-out');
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
    expect(Object.keys(listeners).sort()).toEqual(['keydown', 'message', 'mousemove', 'pointerdown', 'touchstart', 'wheel']);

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

  describe('recording', () => {
    const posted = (parent: { postMessage: ReturnType<typeof vi.fn> }) =>
      parent.postMessage.mock.calls.map(([m]) => m as Record<string, unknown>);
    const canvas = (w: number, h: number): FakeCanvas => ({ width: w, height: h, captureStream: vi.fn(() => ({ w })) });

    it('records the largest canvas and posts the clip back on stop', () => {
      const small = canvas(10, 10), big = canvas(400, 800);
      const { parent, send } = load({ slug: 'tidepop', framed: true, canvases: [small, big] });

      send({ type: 'playtest:record', game: 'tidepop' });
      expect(big.captureStream).toHaveBeenCalledWith(30);
      expect(small.captureStream).not.toHaveBeenCalled();
      const rec = FakeRecorder.instances[0];
      expect(rec.mimeType).toBe('video/webm');
      expect(rec.state).toBe('recording');

      send({ type: 'playtest:stop', game: 'tidepop' });
      const msgs = posted(parent);
      expect(msgs[0]).toEqual({ type: 'playtest:recording', game: 'tidepop' });
      expect(msgs[1]).toMatchObject({ type: 'playtest:clip', game: 'tidepop', mime: 'video/webm' });
      const blob = msgs[1].blob as FakeBlob;
      expect(blob).toBeInstanceOf(FakeBlob);
      expect(blob.parts).toHaveLength(1);
      expect(blob.type).toBe('video/webm');
    });

    it('does not start a second recorder while one is running', () => {
      const { send } = load({ slug: 'tidepop', framed: true, canvases: [canvas(10, 10)] });
      send({ type: 'playtest:record', game: 'tidepop' });
      send({ type: 'playtest:record', game: 'tidepop' });
      expect(FakeRecorder.instances).toHaveLength(1);
    });

    it('reports unsupported when there is no canvas or no MediaRecorder', () => {
      const a = load({ slug: 'tidepop', framed: true });
      a.send({ type: 'playtest:record', game: 'tidepop' });
      expect(posted(a.parent)).toEqual([{ type: 'playtest:record-error', game: 'tidepop', reason: 'unsupported' }]);

      const b = load({ slug: 'tidepop', framed: true, canvases: [canvas(10, 10)], recorder: false });
      b.send({ type: 'playtest:record', game: 'tidepop' });
      expect(posted(b.parent)).toEqual([{ type: 'playtest:record-error', game: 'tidepop', reason: 'unsupported' }]);
    });

    it('ignores messages from other windows or for other games', () => {
      const { parent, send } = load({ slug: 'tidepop', framed: true, canvases: [canvas(10, 10)] });
      send({ type: 'playtest:record', game: 'tidepop' }, {});
      send({ type: 'playtest:record', game: 'honk-out' });
      send(null);
      expect(FakeRecorder.instances).toHaveLength(0);
      expect(parent.postMessage).not.toHaveBeenCalled();
    });

    it('stops by itself after two minutes', () => {
      vi.useFakeTimers();
      const { parent, send } = load({ slug: 'tidepop', framed: true, canvases: [canvas(10, 10)] });
      send({ type: 'playtest:record', game: 'tidepop' });
      vi.advanceTimersByTime(119_999);
      expect(FakeRecorder.instances[0].state).toBe('recording');
      vi.advanceTimersByTime(1);
      expect(FakeRecorder.instances[0].state).toBe('inactive');
      expect(posted(parent).at(-1)).toMatchObject({ type: 'playtest:clip', game: 'tidepop' });
    });
  });
});
