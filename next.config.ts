import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    // Old direct game links (and /games/<slug>) go through the tracked play page.
    return [
      { source: '/games/:slug', destination: '/play/:slug', permanent: false },
    ];
  },
};

export default nextConfig;
