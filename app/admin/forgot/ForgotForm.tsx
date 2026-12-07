'use client';
import Link from 'next/link';
import { useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase/client';

export function ForgotForm({ expired }: { expired: boolean }) {
  const [sent, setSent] = useState('');
  const [error, setError] = useState(expired ? 'That link has expired or was already used. Request a new one.' : '');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    setBusy(true); setError('');
    const { error } = await getSupabaseBrowser().auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/confirm?next=/admin/password`,
    });
    setBusy(false);
    // Supabase answers the same whether or not the account exists.
    if (error) { setError(error.message); return; }
    setSent(email);
  }

  return (
    <main className="admin">
      <div className="panel login">
        <h1>Reset password</h1>
        {sent ? (
          <p className="sub">If {sent} has an account, a reset link is on its way. Open it in this browser.</p>
        ) : (
          <>
            <p className="sub">We&apos;ll email you a link to set a new password.</p>
            <form className="form" onSubmit={submit}>
              <label>Email<input name="email" type="email" required autoComplete="username" autoFocus /></label>
              <p className="error" role="alert">{error}</p>
              <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
            </form>
          </>
        )}
        <p className="sub foot"><Link href="/admin/login">Back to sign in</Link></p>
      </div>
    </main>
  );
}
