/** The player's favorites first, then top games, then the rest; otherwise keeps the given order. */
export function favoritesFirst<T extends { slug: string; top?: boolean }>(games: readonly T[], favorites: ReadonlySet<string>): T[] {
  const rank = (g: T) => (favorites.has(g.slug) ? 0 : g.top ? 1 : 2);
  return [...games].sort((a, b) => rank(a) - rank(b)); // Array sort is stable.
}
