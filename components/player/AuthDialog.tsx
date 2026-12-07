'use client';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/Modal';
import { getSupabaseBrowser } from '@/lib/supabase/client';

const MIN_PASSWORD = 8;
type View = 'signin' | 'signup' | 'forgot';

/** Where Supabase sends the player back to after Google or an email link. */
function callback(next = location.pathname) {
  return `${location.origin}/account/confirm?next=${encodeURIComponent(next)}`;
}

const AUTH_ERRORS: Record<string, string> = {
  otp_expired: 'That link has expired or was already used. Please try again.',
  access_denied: 'Sign-in was cancelled.',
};
const authError = (code: string) => AUTH_ERRORS[code] ?? 'Sign-in didn’t complete. Please try again.';

/** Reads and clears ?auth_error= left by app/account/confirm. */
function takeAuthError(): string | null {
  const url = new URL(location.href);
  const code = url.searchParams.get('auth_error');
  if (!code) return null;
  url.searchParams.delete('auth_error');
  history.replaceState(history.state, '', url);
  return code;
}

/** Sign in or create an account with Google or email + password. */
export function AuthDialog() {
  const [view, setView] = useState<View>('signin');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const code = takeAuthError();
    if (code) setError(authError(code));
  }, []);

  const go = (v: View) => { setView(v); setError(''); };

  async function run(fn: () => Promise<{ error: { message: string; code?: string } | null } | void>) {
    setBusy(true); setError('');
    try {
      const res = await fn();
      if (res?.error) setError(res.error.code && AUTH_ERRORS[res.error.code] ? authError(res.error.code) : res.error.message);
    } catch {
      setError('Couldn’t reach the server. Check your connection and try again.');
    } finally { setBusy(false); }
  }

  const google = () => run(() =>
    getSupabaseBrowser().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: callback() } }));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const addr = email.trim().toLowerCase();
    const password = String(f.get('password') ?? '');
    const auth = getSupabaseBrowser().auth;

    if (view === 'signin') return run(() => auth.signInWithPassword({ email: addr, password }));

    if (view === 'forgot') return run(async () => {
      const res = await auth.resetPasswordForEmail(addr, { redirectTo: callback('/account/password') });
      if (!res.error) setSent(`We sent a link to ${addr}. Open it to set a new password.`);
      return res;
    });

    // signup
    if (password.length < MIN_PASSWORD) { setError(`Use at least ${MIN_PASSWORD} characters for your password.`); return; }
    if (password !== String(f.get('confirm'))) { setError('The two passwords don’t match.'); return; }
    return run(async () => {
      const res = await auth.signUp({ email: addr, password, options: { emailRedirectTo: callback() } });
      // With email confirmation on there's no session yet. (An existing address gets the same answer, by design.)
      if (!res.error && !res.data.session) setSent(`We sent a link to ${addr}. Open it to confirm your account, then come back here.`);
      return res;
    });
  }

  const title = view === 'signup' ? 'Create your playtest account'
    : view === 'forgot' ? 'Reset your password'
    : 'Sign in to play';

  return (
    <Modal labelledBy="auth-title">
      <h2 id="auth-title">{title}</h2>
      {sent ? (
        <>
          <p className="lede">{sent}</p>
          <p className="sub">No email? Check your spam folder, or <button className="linkbtn" type="button" onClick={() => setSent('')}>try again</button>.</p>
        </>
      ) : (
        <>
          <p className="lede">
            {view === 'forgot'
              ? 'Enter your account email and we’ll send you a link.'
              : 'Use Google or an email and password. Your progress follows you to any device.'}
          </p>

          {view !== 'forgot' && (
            <>
              <button className="btn google" type="button" onClick={google} disabled={busy}>
                <GoogleMark /> Continue with Google
              </button>
              <p className="or"><span>or</span></p>
            </>
          )}

          {(view === 'signin' || view === 'signup') && (
            <div className="tabs" role="tablist" aria-label="Email sign-in">
              <button type="button" role="tab" aria-selected={view === 'signin'} onClick={() => go('signin')}>Sign in</button>
              <button type="button" role="tab" aria-selected={view === 'signup'} onClick={() => go('signup')}>Create account</button>
            </div>
          )}

          <form className="form" onSubmit={submit}>
            <label>Email
              <input name="email" type="email" required maxLength={254} autoComplete={view === 'signup' ? 'email' : 'username'}
                inputMode="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            {(view === 'signin' || view === 'signup') && (
              <label>Password
                <input name="password" type="password" required minLength={view === 'signup' ? MIN_PASSWORD : undefined}
                  autoComplete={view === 'signup' ? 'new-password' : 'current-password'} />
              </label>
            )}
            {view === 'signup' && (
              <label>Confirm password
                <input name="confirm" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" />
              </label>
            )}
            <p className="error" role="alert">{error}</p>
            <div className="actions">
              {view === 'signin' && <button className="linkbtn" type="button" onClick={() => go('forgot')}>Forgot password?</button>}
              {view === 'forgot' && <button className="linkbtn" type="button" onClick={() => go('signin')}>Back to sign in</button>}
              <button className="btn primary" type="submit" disabled={busy}>
                {view === 'signin' ? 'Sign in' : view === 'signup' ? 'Create account' : 'Send link'}
              </button>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" />
      <path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}
