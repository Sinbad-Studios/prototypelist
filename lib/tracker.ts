// Session tracking for one game on the /play/<slug> page. Plain class (not a
// hook) so its timers don't depend on React render timing.
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabaseKey, supabaseUrl } from '@/lib/supabase/client';
import {
  FLUSH_EVERY_SECONDS, IDLE_AFTER_SECONDS, NEW_SESSION_AFTER_SECONDS, RATING_AFTER_SECONDS,
} from '@/lib/config';

type Session = { id: string; active: number; maxLevel: number | null; lastProgress: string | null; dirty: boolean };
const INPUT_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'wheel', 'mousemove'] as const;

export class Tracker {
  private s: Session | null = null;
  private priorSeconds = 0;
  private banked = 0;
  private hasRated = false;
  private ratingOpen = false;
  private eligibilityReported = false;
  private hiddenAt: number | null = null;
  private lastInput = Date.now();
  private sinceFlush = 0;
  private timer: ReturnType<typeof setInterval> | undefined;
  private token: string | undefined;
  private stopped = false;
  private cleanups: (() => void)[] = [];

  constructor(private o: {
    sb: SupabaseClient; userId: string; slug: string;
    /** Count only time with recent input. Off for cross-origin games we can't observe. */
    idle: boolean;
    onRatingDue: () => void;
    onRatingEligible?: () => void;
  }) {}

  private get snoozeKey() { return `playtest:snooze:${this.o.slug}`; }

  async start() {
    const { sb, userId, slug } = this.o;
    this.token = (await sb.auth.getSession()).data.session?.access_token;
    const { data: { subscription } } = sb.auth.onAuthStateChange((_e, session) => { this.token = session?.access_token; });
    this.cleanups.push(() => subscription.unsubscribe());

    const [past, rated] = await Promise.all([
      sb.from('sessions').select('active_seconds').eq('player_id', userId).eq('game_slug', slug),
      sb.from('ratings').select('stars').eq('player_id', userId).eq('game_slug', slug).maybeSingle(),
    ]);
    if (this.stopped) return;
    this.priorSeconds = (past.data ?? []).reduce((n, r) => n + (r.active_seconds as number), 0);
    this.hasRated = !!rated.data;

    await this.newSession();
    if (this.stopped) return;
    this.reportEligibility();
    this.timer = setInterval(() => this.tick(), 1000);
    this.listen(document, 'visibilitychange', () => this.onVisibility());
    this.listen(window, 'pagehide', () => this.flushOnExit());
    if (this.o.idle) this.watchInput(window);
  }

  stop() {
    this.stopped = true;
    clearInterval(this.timer);
    this.flushOnExit();
    this.cleanups.forEach((f) => f());
    this.cleanups = [];
  }

  /** Input reported by a cross-origin game (the shim's 'playtest:active' ping). */
  markActive() { this.lastInput = Date.now(); }

  /** Also count input inside a same-origin game frame. */
  watchInput(win: Window) {
    for (const t of INPUT_EVENTS) this.listen(win, t, () => { this.lastInput = Date.now(); }, { capture: true, passive: true });
  }

  progress(level: unknown, label: unknown) {
    if (!this.s) return;
    const n = Number.parseInt(String(level), 10);
    if (Number.isFinite(n)) this.s.maxLevel = this.s.maxLevel == null ? n : Math.max(this.s.maxLevel, n);
    const text = label == null ? (Number.isFinite(n) ? `level ${n}` : '') : String(label);
    this.s.lastProgress = text.slice(0, 80) || null;
    this.s.dirty = true;
  }

  /** Furthest level and latest progress label in the current session, for bug reports. */
  snapshot(): { level: number | null; progress: string | null } {
    return { level: this.s?.maxLevel ?? null, progress: this.s?.lastProgress ?? null };
  }

  /** Ordinary players may reopen or update feedback after the same play threshold. */
  requestRating(): boolean {
    if (this.stopped || !this.s || this.totalSeconds() < RATING_AFTER_SECONDS) return false;
    this.ratingOpen = true;
    this.o.onRatingDue();
    return true;
  }

  private reportEligibility() {
    if (!this.eligibilityReported && this.totalSeconds() >= RATING_AFTER_SECONDS) {
      this.eligibilityReported = true;
      this.o.onRatingEligible?.();
    }
  }

  async rate(stars: number, suggestion: string): Promise<boolean> {
    const { error } = await this.o.sb.from('ratings').upsert({
      player_id: this.o.userId, game_slug: this.o.slug, stars,
      suggestion: suggestion || null, created_at: new Date().toISOString(),
    }, { onConflict: 'player_id,game_slug' });
    if (error) { console.warn('[playtest] rating failed', error); return false; }
    this.hasRated = true;
    this.ratingOpen = false;
    return true;
  }

  snoozeRating() {
    this.ratingOpen = false;
    localStorage.setItem(this.snoozeKey, String(this.totalSeconds() + RATING_AFTER_SECONDS));
  }

  // ---- internals ----
  private listen(target: EventTarget, type: string, fn: () => void, opts?: AddEventListenerOptions) {
    target.addEventListener(type, fn, opts);
    this.cleanups.push(() => target.removeEventListener(type, fn, opts));
  }

  private totalSeconds() { return this.priorSeconds + this.banked + (this.s?.active ?? 0); }

  private async newSession() {
    if (this.s) { this.banked += this.s.active; await this.flush(true); }
    this.s = { id: crypto.randomUUID(), active: 0, maxLevel: null, lastProgress: null, dirty: false };
    const { error } = await this.o.sb.from('sessions').insert({ id: this.s.id, player_id: this.o.userId, game_slug: this.o.slug });
    if (error) console.warn('[playtest] session insert failed', error);
  }

  private payload(end: boolean) {
    const s = this.s!;
    const now = new Date().toISOString();
    return { active_seconds: s.active, last_seen_at: now, max_level: s.maxLevel, last_progress: s.lastProgress,
      ...(end ? { ended_at: now } : {}) };
  }

  private async flush(end = false) {
    const s = this.s;
    if (!s || (!s.dirty && !end)) return;
    s.dirty = false;
    const { error } = await this.o.sb.from('sessions').update(this.payload(end)).eq('id', s.id);
    if (error) { s.dirty = true; console.warn('[playtest] flush failed', error); }
  }

  /** Survives the page closing: a plain fetch with keepalive. */
  private flushOnExit() {
    if (!this.s || !this.token) return;
    fetch(`${supabaseUrl}/rest/v1/sessions?id=eq.${this.s.id}`, {
      method: 'PATCH',
      keepalive: true,
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(this.payload(true)),
    }).catch(() => {});
    this.s.dirty = false;
  }

  private tick() {
    const s = this.s;
    if (!s || document.visibilityState !== 'visible') return;
    if (this.o.idle && Date.now() - this.lastInput > IDLE_AFTER_SECONDS * 1000) return;
    s.active += 1;
    this.reportEligibility();
    s.dirty = true;
    if (++this.sinceFlush >= FLUSH_EVERY_SECONDS) { this.sinceFlush = 0; void this.flush(); }

    const askAt = Number(localStorage.getItem(this.snoozeKey)) || RATING_AFTER_SECONDS;
    if (!this.hasRated && !this.ratingOpen && this.totalSeconds() >= askAt) {
      this.ratingOpen = true;
      this.o.onRatingDue();
    }
  }

  private onVisibility() {
    if (document.visibilityState === 'hidden') {
      this.hiddenAt = Date.now();
      this.flushOnExit();
      return;
    }
    const longAway = this.hiddenAt != null && Date.now() - this.hiddenAt > NEW_SESSION_AFTER_SECONDS * 1000;
    this.hiddenAt = null;
    this.lastInput = Date.now();
    if (longAway) void this.newSession();
  }
}
