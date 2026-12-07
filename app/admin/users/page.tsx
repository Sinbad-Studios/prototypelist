import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { eachUser, getSupabaseAdmin, isAdminUser } from '@/lib/supabase/admin';
import { checkAdmin, getSupabaseServer } from '@/lib/supabase/server';
import { UsersPanel, type AdminRow } from './UsersPanel';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const who = await checkAdmin();
  if (who.kind === 'signed-out') redirect('/admin/login');
  if (who.kind === 'not-admin') redirect('/admin');

  const admin = getSupabaseAdmin();
  const { data: me } = await (await getSupabaseServer()).auth.getClaims();
  const admins: AdminRow[] = [];
  if (admin) {
    const found: User[] = [];
    await eachUser(admin, (u) => { if (isAdminUser(u)) found.push(u); });
    for (const u of found.sort((a, b) => (a.email ?? '').localeCompare(b.email ?? ''))) {
      admins.push({ id: u.id, email: u.email ?? '(no email)', created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at ?? null, me: u.id === me?.claims.sub });
    }
  }

  return (
    <main className="admin">
      <header className="top">
        <h1>Admins</h1>
        <Link className="btn" href="/admin">← Dashboard</Link>
        <span className="who">{who.email}</span>
        <Link className="btn" href="/admin/password">Change password</Link>
      </header>
      {admin ? <UsersPanel admins={admins} /> : (
        <div className="panel">
          <h2>Setup needed</h2>
          <p className="sub">
            Managing admins needs the project&apos;s secret key on the server. In Supabase go to
            Project Settings → API Keys, create a secret key, and set it as <code>SUPABASE_SECRET_KEY</code> in
            .env.local and in Vercel (not as a NEXT_PUBLIC_ variable). Then restart the server.
          </p>
        </div>
      )}
    </main>
  );
}
