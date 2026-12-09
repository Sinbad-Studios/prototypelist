/** Favorited games first; otherwise keeps the given order. */
export function favoritesFirst<T extends { slug: string }>(games: readonly T[], favorites: ReadonlySet<string>): T[] {
  return [...games.filter((g) => favorites.has(g.slug)), ...games.filter((g) => !favorites.has(g.slug))];
}
