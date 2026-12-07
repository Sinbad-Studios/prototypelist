import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isPublicHost } from '@/lib/site';

// 1. Routes by host (see lib/site.ts). On the public host, / and /play/<slug>
//    are served from app/pub, and admin/auth pages don't exist.
//    The app/pub tree is never reachable by its own path.
// 2. Refreshes the Supabase auth cookie on each page request so server
//    components (the list pages, admin pages) see a valid session.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/pub' || pathname.startsWith('/pub/')) {
    return new NextResponse('Not found', { status: 404 });
  }

  let rewriteTo: URL | null = null;
  // nextUrl.hostname is the server's own name in dev, so read the Host header.
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '').split(',')[0].trim().split(':')[0];
  if (isPublicHost(host)) {
    // Admin and auth live only on the internal host. A 404 (not a redirect)
    // keeps the internal address off the public site.
    if (/^\/(admin|auth|references)(\/|$)/.test(pathname)) return new NextResponse('Not found', { status: 404 });
    if (pathname === '/' || pathname.startsWith('/play/')) {
      rewriteTo = request.nextUrl.clone();
      rewriteTo.pathname = '/pub' + (pathname === '/' ? '' : pathname);
    }
  }

  // Every response we build (including after a cookie refresh) keeps the rewrite.
  const pass = () => (rewriteTo ? NextResponse.rewrite(rewriteTo, { request }) : NextResponse.next({ request }));

  let response = pass();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet, headers) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = pass();
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Do not put code between createServerClient and getClaims.
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // Skip static assets and the game files themselves.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|games/|playtest/|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|js|css|md)$).*)'],
};
