// Best-guess country for the registration form, from the hosting platform's
// IP geolocation header. Vercel sets x-vercel-ip-country for free (Cloudflare
// sets cf-ipcountry). No IP is sent to any third party.
export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  const raw = request.headers.get('x-vercel-ip-country') ?? request.headers.get('cf-ipcountry') ?? '';
  const country = /^[A-Z]{2}$/.test(raw) && raw !== 'XX' && raw !== 'T1' ? raw : null;
  return Response.json({ country }, { headers: { 'Cache-Control': 'private, no-store' } });
}
