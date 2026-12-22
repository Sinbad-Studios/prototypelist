import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    // Old direct game links (and /games/<slug>) go through the tracked play page.
    // Game builds live in their own ss-<slug> repos on GitHub Pages; sandboxed builds
    // carry their CSP as a <meta> tag there.
    return [
      { source: '/games/:slug', destination: '/play/:slug', permanent: false },
      { source: '/games/:slug/:path*', destination: '/play/:slug', permanent: false },
    ];
  },
};

export default nextConfig;
