import { describe, expect, it } from 'vitest';
import { favoritesFirst } from '@/lib/favorites';

const games = ['a', 'b', 'c', 'd'].map((slug) => ({ slug }));
const slugs = (list: { slug: string }[]) => list.map((g) => g.slug);

describe('favoritesFirst', () => {
  it('keeps the order when nothing is favorited', () => {
    expect(slugs(favoritesFirst(games, new Set()))).toEqual(['a', 'b', 'c', 'd']);
  });
  it('moves favorites to the top, keeping each group in order', () => {
    expect(slugs(favoritesFirst(games, new Set(['d', 'b'])))).toEqual(['b', 'd', 'a', 'c']);
  });
  it('ignores favorites that are not in the list', () => {
    expect(slugs(favoritesFirst(games, new Set(['zzz', 'c'])))).toEqual(['c', 'a', 'b', 'd']);
  });
  it('puts top games after favorites and before the rest', () => {
    const tagged = [{ slug: 'a' }, { slug: 'b', top: true }, { slug: 'c' }, { slug: 'd', top: true }, { slug: 'e' }];
    expect(slugs(favoritesFirst(tagged, new Set(['e', 'd'])))).toEqual(['d', 'e', 'b', 'a', 'c']);
    expect(slugs(favoritesFirst(tagged, new Set()))).toEqual(['b', 'd', 'a', 'c', 'e']);
  });
});
