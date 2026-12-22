'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase/client';

export default function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError('');
    const { error } = await getSupabaseBrowser().auth.signInWithPassword({
      email: String(f.get('email')), password: String(f.get('password')),
    });
    setBusy(false);
    if (error) { setError(error.message); return; }
    // ?next= is set by proxy.ts when a gallery page sent you here; same-site paths only.
    const next = new URLSearchParams(window.location.search).get('next');
    const safe = next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : '/admin';
    if (safe === '/admin') { router.replace(safe); router.refresh(); }
    else window.location.assign(safe);   // full load, so the proxy sees the new session cookie
  }

  return (
    <main className="admin">
      <div className="panel login">
        <h1>Playtest dashboard</h1>
        <p className="sub">Admins only.</p>
        <form className="form" onSubmit={submit}>
          <label>Email<input name="email" type="email" required autoComplete="username" /></label>
          <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
          <p className="error" role="alert">{error}</p>
          <button className="btn primary" type="submit" disabled={busy}>Sign in</button>
        </form>
        <p className="sub foot"><Link href="/admin/forgot">Forgot password?</Link></p>
      </div>
    </main>
  );
}
