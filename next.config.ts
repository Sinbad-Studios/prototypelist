import type { NextConfig } from 'next';
import testGames from './lib/new01-test-games.json';

const nextConfig: NextConfig = {
  async headers() {
    // These neutral test builds retain the no-download sandbox when opened
    // directly or within the existing same-origin playtest iframe.
    const policy = ["default-src 'self' data: blob:", "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:", "style-src 'self' 'unsafe-inline'", "connect-src 'self' data: blob:", "img-src 'self' data: blob:", "font-src 'self' data: blob:", "media-src 'self' data: blob:", "worker-src 'self' blob:", "object-src 'none'", "frame-src 'none'", "frame-ancestors 'self'", "base-uri 'none'", "form-action 'none'", 'sandbox allow-scripts allow-same-origin allow-pointer-lock allow-orientation-lock'].join('; ');
    return [...testGames, { slug: 'critter-defense' }, { slug: 'supermarket-tycoon' }, { slug: 'crownwood-campaign' }].map(game => ({ source: `/games/${game.slug}/:path*`, headers: [
      { key: 'Content-Security-Policy', value: policy },
      { key: 'Content-Disposition', value: 'inline' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
    ] }));
  },
  async redirects() {
    // Old direct game links (and /games/<slug>) go through the tracked play page.
    return [
      { source: '/games/:slug', destination: '/play/:slug', permanent: false },
    ];
  },
};

export default nextConfig;
