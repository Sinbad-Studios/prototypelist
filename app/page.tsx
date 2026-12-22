import Link from 'next/link';
import { GameList } from '@/components/GameList';
import { STATUSES } from '@/lib/config';
import { publicOrigin } from '@/lib/site';

// Internal preview list: every game in every status, nothing tracked.
// The public list for players is app/pub/page.tsx.
// Each tile has a status dropdown (admins only: proxy.ts gates this page, and the action re-checks).
export const dynamic = 'force-dynamic';

export default function Home() {
  const publicSite = publicOrigin();
  return (
    <main className="list">
      <div className="list-head">
        <h1>Prototype List</h1>
        <Link className="admin-link" href="/admin">Admin dashboard →</Link>
      </div>
      <p><Link href="/references">Game references &amp; modification metadata</Link></p>
      <p className="internal-note">
        Internal preview: plays here aren&apos;t tracked.
        {publicSite && <> Player feedback happens on the <a href={publicSite}>public site →</a></>}
      </p>
      <GameList statuses={STATUSES.map((s) => s.key)} editable />
    </main>
  );
}
