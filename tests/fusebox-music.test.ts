// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error The static ES module runs directly in the game; the app has allowJs disabled.
import { CREDITS, DUCKED, FADE_IN, FADE_OUT, LICENSE, Music, TRACKS, cue } from '../public/games/fusebox/music.js';

type Ramp = [string, number, number];
type Credit = { lines: string[] };
type Track = { title: string; file: string };
type Now = { channel: string; level: number; title: string } | null;

// Media elements and an audio graph that record what the music controller does.
class Param {
  value: number;
  calls: Ramp[] = [];
  constructor(value: number) { this.value = value; }
  cancelScheduledValues() {}
  setValueAtTime(v: number, t: number) { this.calls.push(['set', v, t]); }
  linearRampToValueAtTime(v: number, t: number) { this.value = v; this.calls.push(['ramp', v, t]); }
  setTargetAtTime(v: number, t: number) { this.value = v; this.calls.push(['target', v, t]); }
}
const node = (extra: object = {}) => ({ connect: (n: unknown) => n, ...extra });
class FakeContext {
  currentTime = 10;
  state = 'running';
  destination = node();
  createGain() { return node({ gain: new Param(1) }); }
  createMediaElementSource(el: FakeAudio) { el.routed = true; return node(); }
  resume() { return Promise.resolve(); }
}
class FakeAudio {
  static all: FakeAudio[] = [];
  paused = true;
  currentTime = 0;
  volume = 1;
  plays = 0;
  loop = false;
  routed = false;
  preload = '';
  src = '';
  constructor() { FakeAudio.all.push(this); }
  play() { this.paused = false; this.plays++; return Promise.resolve(); }
  pause() { this.paused = true; }
}
type Channel = { on: boolean; gain: { gain: Param } };
const flush = () => new Promise(r => setTimeout(r, 0));
const lastRamp = (c: Channel) => c.gain.gain.calls.filter(x => x[0] === 'ramp').at(-1);

describe('FuseBox music: two looping tracks on separate channels', () => {
  let changes: Now[];
  beforeEach(() => {
    FakeAudio.all = [];
    changes = [];
    vi.stubGlobal('window', { AudioContext: FakeContext });
    vi.stubGlobal('Audio', FakeAudio);
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
  const make = (options = {}) => new Music({ onChange: (now: Now) => changes.push(now), ...options });

  it('maps menu, board, pause, ad, result and other states to a channel and level', () => {
    expect(cue('menu')).toEqual(['menu', 1]);
    expect(cue('menu', true)).toEqual(['menu', 1]);
    expect(cue('opening')).toEqual(['game', 1]);
    expect(cue('active')).toEqual(['game', 1]);
    expect(cue('active', true)).toEqual(['game', DUCKED]);
    for (const mode of ['advert', 'won', 'blackout', 'failing']) expect(cue(mode, true)).toEqual(['game', DUCKED]);
    expect(cue(undefined)).toEqual([null, 0]);
  });

  it('uses two different Kevin MacLeod tracks with CC BY 4.0 credits', () => {
    expect(Object.values(TRACKS as Record<string, Track>).map(t => [t.title, t.file])).toEqual([
      ['Static Motion', './audio/static-motion.mp3'], ['Long Time Coming', './audio/long-time-coming.mp3']]);
    expect((CREDITS as Credit[]).map(c => c.lines)).toEqual(['Static Motion', 'Long Time Coming'].map(title =>
      [`“${title}” Kevin MacLeod (incompetech.com)`, 'Licensed under Creative Commons: By Attribution 4.0', LICENSE]));
    expect(LICENSE).toBe('https://creativecommons.org/licenses/by/4.0/');
  });

  it('stays silent until a gesture, then loops the menu track only', async () => {
    const m = make();
    m.set('menu');
    expect(FakeAudio.all).toHaveLength(0);
    m.unlock();
    const [menu, game] = FakeAudio.all;
    expect([menu.loop, game.loop, menu.routed, game.routed]).toEqual([true, true, true, true]);
    await flush();
    expect([menu.paused, game.paused]).toEqual([false, true]);
    expect(lastRamp(m.channels.menu)).toEqual(['ramp', 1, 10 + FADE_IN]);
    expect(m.channels.game.gain.gain.value).toBe(0);
    expect(changes.at(-1)).toEqual({ channel: 'menu', level: 1, title: 'Static Motion' });
  });

  it('fades the menu out completely before the board track fades in', () => {
    vi.useFakeTimers();
    const m = make();
    m.set('menu'); m.unlock();
    const [menu, game] = FakeAudio.all;
    menu.currentTime = 42;
    m.ac.currentTime = 20;
    m.set('game');
    expect(lastRamp(m.channels.menu)).toEqual(['ramp', 0, 20 + FADE_OUT]);
    const g: Ramp[] = m.channels.game.gain.gain.calls;
    expect(g.slice(-2)).toEqual([['set', 0, 20 + FADE_OUT], ['ramp', 1, 20 + FADE_OUT + FADE_IN]]);
    expect(game.paused).toBe(false); // started inside the gesture, still at zero gain
    vi.advanceTimersByTime(FADE_OUT * 1000 + 60);
    expect([menu.paused, menu.currentTime]).toEqual([true, 0]);
    expect(changes.at(-1)?.title).toBe('Long Time Coming');
  });

  it('keeps the board track running across consecutive boards, ducking for pauses and results', () => {
    const m = make();
    m.set('game'); m.unlock();
    const game = FakeAudio.all[1], plays = game.plays, ramps = m.channels.game.gain.gain.calls.length;
    m.set('game', 1);
    expect([game.plays, m.channels.game.gain.gain.calls.length]).toEqual([plays, ramps]);
    m.set(...cue('blackout'));
    expect(lastRamp(m.channels.game)?.[1]).toBe(DUCKED);
    m.set(...cue('active'));
    expect(lastRamp(m.channels.game)?.[1]).toBe(1);
    expect([game.paused, game.plays]).toEqual([false, plays]);
    expect(changes.map(c => c?.level)).toContain(DUCKED);
  });

  it('restarts the menu track from the top when the player returns to the main menu', () => {
    vi.useFakeTimers();
    const m = make();
    m.set('menu'); m.unlock();
    const [menu] = FakeAudio.all;
    m.set('game');
    vi.advanceTimersByTime(1000);
    expect(menu.currentTime).toBe(0);
    m.set('menu');
    expect(menu.paused).toBe(false);
    expect(lastRamp(m.channels.game)?.[1]).toBe(0);
  });

  it('honours the shared mute and the music volume, and pauses in a hidden tab', () => {
    vi.useFakeTimers();
    const m = make({ volume: .4 });
    m.set('game'); m.unlock();
    const game = FakeAudio.all[1];
    expect(m.bus.gain.value).toBe(.4);
    m.volume(1.7);
    expect(m.bus.gain.value).toBe(1);
    m.volume(.25);
    expect(m.bus.gain.value).toBe(.25);
    game.currentTime = 33;
    m.mute(true);
    expect(m.bus.gain.value).toBe(0);
    vi.advanceTimersByTime(1000);
    expect([game.paused, game.currentTime]).toEqual([true, 33]);
    expect(changes.at(-1)).toBeNull();
    m.mute(false);
    expect([game.paused, m.bus.gain.value]).toEqual([false, .25]);
    m.hide(true);
    vi.advanceTimersByTime(1000);
    expect([game.paused, game.currentTime]).toEqual([true, 33]);
    m.hide(false);
    expect(game.paused).toBe(false);
  });

  it('starts muted without playing, and falls back to element volume without Web Audio', () => {
    const quiet = make({ muted: true });
    quiet.set('menu'); quiet.unlock();
    expect(quiet.channels.menu.on).toBe(false);
    vi.stubGlobal('window', {});
    FakeAudio.all = [];
    const plain = make({ volume: .5 });
    plain.set('menu'); plain.unlock();
    expect(FakeAudio.all[0].volume).toBe(.5);
    expect(FakeAudio.all[1].volume).toBe(0);
  });

  it('serves the tracks as plain files on the site, and turns inlined data: tracks into blob URLs', () => {
    const made: { size: number; type: string }[] = [];
    vi.stubGlobal('URL', { createObjectURL: (blob: { size: number; type: string }) => { made.push(blob); return `blob:${made.length}`; } });
    vi.stubGlobal('Blob', class { size: number; type: string; constructor(parts: Uint8Array[], { type }: { type: string }) { this.size = parts[0].length; this.type = type; } });
    const tracks = TRACKS as Record<string, Track>, saved = tracks.menu.file;
    tracks.menu.file = `data:audio/mpeg;base64,${Buffer.from('ID3 test').toString('base64')}`;
    try {
      const m = make();
      m.unlock();
      expect(FakeAudio.all[0].src).toBe('blob:1');
      expect(made[0]).toMatchObject({ size: 8, type: 'audio/mpeg' });
      expect(FakeAudio.all[1].src).toBe('./audio/long-time-coming.mp3');
    } finally { tracks.menu.file = saved; }
  });
});
