import { NextResponse, type NextRequest } from 'next/server';
import { completeAuthRedirect, safeNext } from '@/lib/supabase/confirm';

// Landing page for admin email links (password reset) on the internal host.
// Players use app/account/confirm, since /auth/* is 404 on the public host.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get('next'), '/admin');
  const failed = await completeAuthRedirect(searchParams);
  return NextResponse.redirect(new URL(failed ? '/admin/forgot?expired=1' : next, origin));
}
