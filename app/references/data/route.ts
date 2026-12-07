import { GAMES } from '@/lib/games';

export const dynamic = 'force-static';
export function GET() {
  return Response.json({
    schemaVersion: 1,
    scope: 'Qualitative reference/modification disclosures; no similarity percentage or full commercial-game parity claim.',
    games: GAMES.filter(game => game.reference).map(game => ({ slug: game.slug, title: game.title, reference: game.reference })),
  }, { headers: { 'Content-Disposition': 'attachment; filename="game-references.json"' } });
}
