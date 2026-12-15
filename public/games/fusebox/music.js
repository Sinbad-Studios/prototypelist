// Background music on two channels: "Static Motion" loops on the main menu,
// "Long Time Coming" during boards. A switch fades the old channel out before
// the new one fades in, so the two tracks never sound together. The files
// come from audio/ when served, or are inlined by export-fusebox.mjs.
export const TRACKS = {
  menu: { title: 'Static Motion', file: './audio/static-motion.mp3', where: 'Main menu' },
  game: { title: 'Long Time Coming', file: './audio/long-time-coming.mp3', where: 'Missions and Daily Blitz' },
};
export const LICENSE = 'https://creativecommons.org/licenses/by/4.0/';
export const CREDITS = Object.values(TRACKS).map(t => ({
  ...t, lines: [`“${t.title}” Kevin MacLeod (incompetech.com)`, 'Licensed under Creative Commons: By Attribution 4.0', LICENSE],
}));
export const FADE_OUT = .5, FADE_IN = .7, DUCK_TIME = .3, DUCKED = .22, DEFAULT_VOLUME = .7;

// Game mode → [channel, level]. Boards play at full level; a paused board,
// the coolant ad and the result sheet (grid online or blackout) duck it.
export function cue(mode, paused = false) {
  if (mode === 'menu') return ['menu', 1];
  if (mode === 'opening' || mode === 'active') return ['game', paused ? DUCKED : 1];
  if (['advert', 'won', 'blackout', 'failing'].includes(mode)) return ['game', DUCKED];
  return [null, 0];
}

// Inlined tracks become blob URLs, which media elements can seek and loop.
function playable(src) {
  if (!src.startsWith('data:')) return src;
  const comma = src.indexOf(','), text = atob(src.slice(comma + 1)), bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: src.slice(5, src.indexOf(';')) }));
}

export class Music {
  constructor({ muted = false, volume = DEFAULT_VOLUME, onChange = () => {} } = {}) {
    this.muted = muted;
    this.level = volume;
    this.onChange = onChange;
    this.want = [null, 0];
    this.hidden = false;
    this.channels = {};
  }
  // Call from a pointer or key handler: mobile browsers only allow media to
  // start inside a user gesture, so both tracks are primed on the first one.
  unlock() {
    if (!this.ready) {
      const Context = window.AudioContext || window.webkitAudioContext;
      try { this.ac = Context ? new Context() : null; } catch { this.ac = null; }
      if (this.ac) {
        this.bus = this.ac.createGain();
        this.bus.gain.value = this.output();
        this.bus.connect(this.ac.destination);
      }
      for (const [name, track] of Object.entries(TRACKS)) {
        const el = new Audio();
        el.loop = true;
        el.preload = 'auto';
        el.src = playable(track.file);
        const c = this.channels[name] = { name, el, on: false, target: 0, timer: null };
        if (this.ac) {
          c.gain = this.ac.createGain();
          c.gain.gain.value = 0;
          this.ac.createMediaElementSource(el).connect(c.gain);
          c.gain.connect(this.bus);
        } else el.volume = 0;
        el.play()?.then?.(() => { if (!c.on) { el.pause(); el.currentTime = 0; } }, () => {});
      }
      this.ready = true;
    }
    if (this.ac?.state === 'suspended') this.ac.resume().catch(() => {});
    this.apply();
  }
  set(channel, level = 1) {
    this.want = [channel, level];
    this.apply();
  }
  output() { return this.muted ? 0 : this.level; }
  volume(value) {
    this.level = Math.min(1, Math.max(0, value));
    this.mix();
  }
  mute(value) { this.muted = value; this.mix(); this.apply(); }
  hide(value) { this.hidden = value; this.apply(); }
  mix() {
    if (this.bus) this.bus.gain.setTargetAtTime(this.output(), this.ac.currentTime, .05);
    else for (const c of Object.values(this.channels)) c.el.volume = c.target * this.output();
  }
  // Ramp a channel to `target` over `seconds`, optionally after `delay`.
  fade(c, target, seconds, delay = 0) {
    c.target = target;
    if (!c.gain) { c.el.volume = target * this.output(); return; }
    const p = c.gain.gain, now = this.ac.currentTime;
    p.cancelScheduledValues(now);
    p.setValueAtTime(p.value, now);
    if (delay) p.setValueAtTime(p.value, now + delay);
    p.linearRampToValueAtTime(target, now + delay + seconds);
  }
  // Leaving a scene restarts that track next time; mute or a hidden tab
  // only pauses it.
  stop(c, rewind) {
    if (!c.on) return false;
    c.on = false;
    this.fade(c, 0, FADE_OUT);
    clearTimeout(c.timer);
    c.timer = setTimeout(() => {
      if (c.on) return;
      c.el.pause();
      if (rewind) c.el.currentTime = 0;
    }, FADE_OUT * 1000 + 50);
    return true;
  }
  apply() {
    if (!this.ready) return;
    const silent = this.muted || this.hidden;
    const [channel, level] = silent ? [null, 0] : this.want;
    let fading = false;
    for (const c of Object.values(this.channels)) if (c.name !== channel) fading = this.stop(c, !silent) || fading;
    const c = this.channels[channel];
    if (c?.on) {
      if (c.target !== level) this.fade(c, level, DUCK_TIME);
    } else if (c) {
      c.on = true;
      clearTimeout(c.timer);
      // play() runs now, inside the caller's gesture; the fade-in waits on
      // the audio clock until the outgoing track is silent.
      c.el.play()?.catch?.(() => { c.on = false; });
      this.fade(c, level, FADE_IN, fading ? FADE_OUT : 0);
    }
    this.onChange(c && !silent ? { channel, level, title: TRACKS[channel].title } : null);
  }
}
