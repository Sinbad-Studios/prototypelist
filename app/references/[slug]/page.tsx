import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { GAMES, gameBySlug } from '@/lib/games';

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return GAMES.filter(game => game.reference).map(game => ({ slug: game.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = gameBySlug((await params).slug);
  return { title: game ? `${game.title} — reference and modifications` : 'Reference not found' };
}

export default async function ReferencePage({ params }: Props) {
  const game = gameBySlug((await params).slug), reference = game?.reference;
  if (!game || !reference) notFound();
  return <main className="reference-review">
    <p><Link href="/references">All game references</Link> · <Link href={`/play/${game.slug}`}>Play {game.title}</Link></p>
    <h1>{game.title}</h1><h2>Reference &amp; modifications</h2>
    <dl><dt>Reference title</dt><dd>{reference.originalTitle}</dd>
      <dt>Current listing title</dt><dd>{reference.currentListingTitle ?? 'Not verified directly'}</dd>
      <dt>Publisher</dt><dd>{reference.publisher ?? 'Not verified directly'}</dd>
      <dt>Package</dt><dd>{reference.packageId}</dd>
      <dt>Implementation</dt><dd>{reference.implementationType}</dd>
      <dt>Link evidence</dt><dd>{reference.linkBasis.replaceAll('-', ' ')}</dd>
      <dt>Checked</dt><dd>{reference.checkedOn} — {reference.verificationStatus.replaceAll('-', ' ')}</dd>
    </dl>
    <p><a href={reference.playStoreUrl} target="_blank" rel="noopener noreferrer">Open reference on Google Play</a></p>
    <p>{reference.identityNote}</p><p>{reference.comparisonScope}</p>
    <h2>Retained or followed</h2><ul>{reference.preserved.map(text => <li key={text}>{text}</li>)}</ul>
    <h2>Modified or authored</h2><ul>{reference.modified.map(text => <li key={text}>{text}</li>)}</ul>
    <h2>Not replicated or not verified</h2><ul>{reference.notReplicatedOrUnverified.map(text => <li key={text}>{text}</li>)}</ul>
    {reference.suppliedExport && <><h2>Supplied playable fingerprint</h2><dl><dt>Export identifier</dt><dd>{reference.suppliedExport.exportLabel}</dd><dt>Original bytes</dt><dd>{reference.suppliedExport.bytes.toLocaleString('en-US')}</dd><dt>SHA-256</dt><dd>{reference.suppliedExport.sha256}</dd></dl></>}
    <h2>Evidence record names</h2><p>These identify the reviewed source-workspace records; they are not links to files hosted by this client site.</p>
    <ul>{reference.evidenceRecords.map(record => <li key={record}><code>{record}</code></li>)}</ul>
  </main>;
}
