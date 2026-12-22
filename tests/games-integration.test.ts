// Every game in lib/games.ts must be reachable for player feedback (sessions +
// ratings, which need a public.games row) and for admin review (dashboard,
// status tabs, reference pages). Game builds live in their own ss-<slug> repos
// on GitHub Pages; checks on a game's own page (shim tag, progress calls)
// belong in that repo.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STATUSES } from '@/lib/config';
import { GAMES, gameBySlug, pagesBase } from '@/lib/games';
import { DEFAULT_STATUS } from '@/lib/game-status';
import { PUBLIC_STATUSES } from '@/lib/site';

const ROOT = join(__dirname, '..');
const PUBLIC = join(ROOT, 'public');
const local = GAMES.filter((g) => !g.external);
const external = GAMES.filter((g) => g.external);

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
    const icon = game.icon ?? `/icons/${slug}.svg`;
    if (icon.startsWith(pagesBase(slug))) return; // served from the game's own Pages site
    expect(existsSync(join(PUBLIC, icon))).toBe(true);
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

describe('local games', () => {
  it.each(local.map((g) => [g.slug, g] as const))('%s is served from its ss-<slug> Pages site', (slug, g) => {
    expect(g.src).toBe(`${pagesBase(slug)}index.html`);
  });
});

describe.skipIf(external.length === 0)('external games', () => {
  it.each(external.map((g) => [g.slug, g] as const))('%s points at an https URL', (_slug, g) => {
    expect(new URL(g.src).protocol).toBe('https:');
  });
});
