import { describe, expect, it } from 'vitest';
import { isOpenInternalPath } from '@/lib/site';

describe('isOpenInternalPath', () => {
  it('gates the gallery pages', () => {
    for (const p of ['/', '/play/dungeonswipe', '/references', '/references/data', '/references/hex-heist', '/administrator', '/apis'])
      expect(isOpenInternalPath(p), p).toBe(false);
  });
  it('leaves the dashboard, auth links, player accounts and APIs open', () => {
    for (const p of ['/admin', '/admin/login', '/admin/forgot', '/admin/password', '/auth/confirm', '/account/password', '/api/geo'])
      expect(isOpenInternalPath(p), p).toBe(true);
  });
});
