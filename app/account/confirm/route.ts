import { NextResponse, type NextRequest } from 'next/server';
import { completeAuthRedirect, safeNext } from '@/lib/supabase/confirm';

// Where player sign-ins come back to: Google OAuth, sign-up confirmation,
// email linking and password-reset links. On failure, the player lands back
// on `next` with ?auth_error=<code>, and AuthDialog explains it.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  // Parsed against a dummy base only to edit path and query; the redirect stays relative.
  const next = new URL(safeNext(searchParams.get('next'), '/'), 'http://x');
  const failed = await completeAuthRedirect(searchParams);
  if (failed) {
    // A failed reset link has no session to set a password with; send them to sign in instead.
    if (next.pathname === '/account/password') next.pathname = '/';
    next.searchParams.set('auth_error', failed);
  }
  // Relative Location: nextUrl.origin can be the server's own name rather than
  // the public host the player is on, and cookies are per host.
  return new NextResponse(null, { status: 307, headers: { Location: next.pathname + next.search } });
}
