import { defineConfig } from 'vitest/config';

const path = (p: string) => new URL(p, import.meta.url).pathname;

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    alias: {
      '@/': path('./'),
      // lib/game-status imports a server module guarded by 'server-only'.
      'server-only': path('./tests/stubs/empty.ts'),
    },
  },
});
