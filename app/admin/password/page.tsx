'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase/client';

const MIN = 8;

/** Set a new password: reached from a reset email, or by a signed-in admin. */
export default function PasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    getSupabaseBrowser().auth.getUser().then(({ data }) =>
      setEmail(data.user && !data.user.is_anonymous ? data.user.email ?? '' : null));
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const password = String(f.get('password'));
    if (password.length < MIN) { setError(`Use at least ${MIN} characters.`); return; }
    if (password !== String(f.get('confirm'))) { setError('The two passwords don’t match.'); return; }
    setBusy(true); setError('');
    const { error } = await getSupabaseBrowser().auth.updateUser({ password });
    setBusy(false);
    if (error) { setError(error.message); return; }
    setDone(true);
    router.refresh();
  }

  return (
    <main className="admin">
      <div className="panel login">
        <h1>Set a new password</h1>
        {email === undefined ? <p className="sub">Loading…</p>
        : email === null ? (
          <p className="sub">Your reset link has expired or you&apos;re signed out. <Link href="/admin/forgot">Request a new link</Link>.</p>
        ) : done ? (
          <><p className="sub">Password updated.</p><Link className="btn primary" href="/admin">Go to dashboard</Link></>
        ) : (
          <>
            <p className="sub">For {email}.</p>
            <form className="form" onSubmit={submit}>
              <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
              <label>New password<input name="password" type="password" required minLength={MIN} autoComplete="new-password" autoFocus /></label>
              <label>Confirm new password<input name="confirm" type="password" required minLength={MIN} autoComplete="new-password" /></label>
              <p className="error" role="alert">{error}</p>
              <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
