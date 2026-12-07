import Link from 'next/link';
import { GAMES } from '@/lib/games';

export const metadata = { title: 'Game references and modifications' };

export default function ReferenceIndex() {
  const games = GAMES.filter(game => game.reference);
  return <main className="reference-review">
    <p><Link href="/">Back to all games</Link></p>
    <h1>Game references &amp; modifications</h1>
    <p>Reference identity, retained mechanics/content, authored changes and unverified scope for the {games.length} imported browser builds.</p>
    <p>This is a qualitative disclosure, not a measured percentage of copying or a full commercial-game parity claim. A supplied playable and a Play Store app can have different content.</p>
    <p><a href="/references/data" download>Download metadata (JSON)</a></p>
    <div className="reference-table"><table><thead><tr><th>Our game</th><th>Reference</th><th>Implementation</th><th>Store</th></tr></thead>
      <tbody>{games.map(game => <tr key={game.slug}><td><Link href={`/references/${game.slug}`}>{game.title}</Link></td><td>{game.reference!.originalTitle}</td><td>{game.reference!.implementationType}</td><td><a href={game.reference!.playStoreUrl} target="_blank" rel="noopener noreferrer">Play Store</a>{game.reference!.verificationStatus !== 'primary-listing-checked' && <span> — destination not primary-verified</span>}</td></tr>)}</tbody>
    </table></div>
  </main>;
}
