'use client';
import { useEffect, useState } from 'react';
import { getSupabaseBrowser } from '@/lib/supabase/client';

const MIN = 8;

/** Choose a new password: reached from a reset link. */
export default function PlayerPasswordPage() {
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
  }

  return (
    <div className="account-card">
      <h1>Choose a password</h1>
      {email === undefined ? <p className="lede">Loading…</p>
      : email === null ? (
        <p className="lede">This link has expired or you&apos;re signed out. <a href="/">Go back</a> and use <strong>Forgot password?</strong> to get a new one.</p>
      ) : done ? (
        <><p className="lede">Password saved. You&apos;re signed in as {email}.</p><a className="btn primary" href="/">Choose a game</a></>
      ) : (
        <>
          <p className="lede">For {email}.</p>
          <form className="form" onSubmit={submit}>
            <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
            <label>New password<input name="password" type="password" required minLength={MIN} autoComplete="new-password" autoFocus /></label>
            <label>Confirm new password<input name="confirm" type="password" required minLength={MIN} autoComplete="new-password" /></label>
            <p className="error" role="alert">{error}</p>
            <div className="actions"><button className="btn primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button></div>
          </form>
        </>
      )}
    </div>
  );
}
