// Every game in lib/games.ts must be reachable for player feedback (sessions +
// ratings, which need a public.games row) and for admin review (dashboard,
// status tabs, reference pages). These tests check the wiring on disk.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STATUSES } from '@/lib/config';
import { GAMES, PAGES_HOSTED, gameBySlug, pagesBase } from '@/lib/games';
import { DEFAULT_STATUS } from '@/lib/game-status';
import { PUBLIC_STATUSES } from '@/lib/site';

const ROOT = join(__dirname, '..');
const PUBLIC = join(ROOT, 'public');
const local = GAMES.filter((g) => !g.external);
const external = GAMES.filter((g) => g.external);

/** Folders in public/games that are deliberately not in the catalog. */
const UNLISTED_FOLDERS = new Set(['balatroclone', 'kaijukeeper']);

/** Explicit capability disclosure, independent of a developer's display name. */
const NO_PROGRESS_EXPECTED = new Set(GAMES.filter((g) => g.progressTracking === 'session-only').map((g) => g.slug));

/** Slugs inserted into public.games by any migration. */
function seededSlugs(): Set<string> {
  const dir = join(ROOT, 'supabase/migrations');
  const slugs = new Set<string>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql'))) {
    const sql = readFileSync(join(dir, file), 'utf8');
    for (const insert of sql.matchAll(/insert\s+into\s+public\.games\s*\([^)]*\)\s*values([\s\S]*?);/gi)) {
      for (const row of insert[1].matchAll(/\(\s*'([^']+)'/g)) slugs.add(row[1]);
    }
  }
  return slugs;
}

/** On-disk path for a src or icon, mapping a moved game's Pages URL back to public/games/<slug>/ while the copy is still here. */
const onDisk = (slug: string, path: string) =>
  path.startsWith(pagesBase(slug)) ? `/games/${slug}/${path.slice(pagesBase(slug).length)}` : path;
const pageOf = (g: { slug: string; src: string }) => readFileSync(join(PUBLIC, onDisk(g.slug, g.src)), 'utf8');

describe('game catalog', () => {
  it('has games', () => {
    expect(GAMES.length).toBeGreaterThan(0);
  });

  it('uses unique slugs', () => {
    const slugs = GAMES.map((g) => g.slug);
    expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
  });

  it.each(GAMES.map((g) => [g.slug, g] as const))('%s has valid metadata', (slug, g) => {
    // Same check as the public.games.slug constraint.
    expect(slug).toMatch(/^[a-z0-9-]+$/);
    for (const field of ['title', 'author', 'category', 'description', 'src'] as const) {
      expect(g[field], field).toBeTypeOf('string');
      expect(g[field].trim(), field).not.toBe('');
    }
    expect(gameBySlug(slug)).toBe(g);
  });
});

describe('feedback: sessions and ratings can be stored for every game', () => {
  const seeded = seededSlugs();

  it.each(GAMES.map((g) => g.slug))('%s has a public.games row in a migration', (slug) => {
    // Without it, session and rating inserts fail the game_slug foreign key (409).
    expect(seeded.has(slug)).toBe(true);
  });

  it('new games default to a status the public site shows', () => {
    expect(PUBLIC_STATUSES).toContain(DEFAULT_STATUS);
  });

  it('every public status is a known status', () => {
    const keys = STATUSES.map((s) => s.key as string);
    for (const s of PUBLIC_STATUSES) expect(keys).toContain(s);
  });
});

describe('review: every game shows up in the lists and dashboard', () => {
  it.each(GAMES.map((g) => [g.slug, g] as const))('%s has an icon', (slug, game) => {
    expect(existsSync(join(PUBLIC, onDisk(slug, game.icon ?? `/icons/${slug}.svg`)))).toBe(true);
  });

  it.each(GAMES.filter((g) => g.reference).map((g) => [g.slug, g.reference!] as const))(
    '%s has a complete reference record',
    (_slug, ref) => {
      expect(ref.originalTitle.trim()).not.toBe('');
      expect(ref.packageId).toMatch(/^[a-z][\w]*(\.[\w]+)+$/i);
      expect(ref.playStoreUrl).toContain(`id=${ref.packageId}`);
      expect(ref.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(ref.preserved.length).toBeGreaterThan(0);
      expect(ref.modified.length).toBeGreaterThan(0);
    },
  );
});

describe('local game pages', () => {
  it.each(local.map((g) => [g.slug, g] as const))('%s is served from public/games/<slug>/ or its ss-<slug> Pages site', (slug, g) => {
    expect(g.src).toBe(PAGES_HOSTED.has(slug) ? `${pagesBase(slug)}index.html` : `/games/${slug}/index.html`);
    expect(existsSync(join(PUBLIC, onDisk(slug, g.src)))).toBe(true);
  });

  it.each(local.map((g) => [g.slug, g] as const))('%s loads the playtest shim for its own slug', (slug, g) => {
    const html = pageOf(g);
    const head = html.slice(0, html.search(/<\/head>/i) + 1 || undefined);
    const shims = [...head.matchAll(/<script\b[^>]*\bsrc=["']\/playtest\/shim\.js["'][^>]*>/gi)];
    expect(shims, 'shim <script> in <head>').toHaveLength(1);
    expect(shims[0][0]).toMatch(new RegExp(`data-game=["']${slug}["']`));
  });

  it.each(local.filter((g) => !NO_PROGRESS_EXPECTED.has(g.slug)).map((g) => [g.slug, g] as const))(
    '%s reports level progress',
    (_slug, g) => {
      expect(/Playtest\??\.progress\s*\(/.test(pageOf(g)), 'calls window.Playtest?.progress(...)').toBe(true);
    },
  );

  it('every folder in public/games is in the catalog', () => {
    const listed = new Set(local.map((g) => g.slug));
    const orphans = readdirSync(join(PUBLIC, 'games'), { withFileTypes: true })
      .filter((d) => d.isDirectory() && !listed.has(d.name) && !UNLISTED_FOLDERS.has(d.name))
      .map((d) => d.name);
    expect(orphans).toEqual([]);
  });
});

describe('external games', () => {
  it.each(external.map((g) => [g.slug, g] as const))('%s points at an https URL', (_slug, g) => {
    expect(new URL(g.src).protocol).toBe('https:');
  });
});
