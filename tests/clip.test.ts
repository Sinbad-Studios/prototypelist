import { describe, expect, it } from 'vitest';
import { clipFilename, formatClipTime, pickMime } from '@/lib/clip';

describe('clip helpers', () => {
  it('picks the first supported type, or none', () => {
    expect(pickMime(() => true)).toBe('video/webm;codecs=vp9');
    expect(pickMime((m) => m === 'video/mp4')).toBe('video/mp4');
    expect(pickMime(() => false)).toBe('');
  });

  it('names clips after the game and local time, with the right extension', () => {
    const d = new Date(2026, 11, 22, 9, 5, 3);
    expect(clipFilename('honk-out', d, 'video/webm;codecs=vp9')).toBe('honk-out-20261222-090503.webm');
    expect(clipFilename('honk-out', d, 'video/mp4')).toBe('honk-out-20261222-090503.mp4');
    expect(clipFilename('honk-out', d, '')).toBe('honk-out-20261222-090503.webm');
  });

  it('formats elapsed time', () => {
    expect(formatClipTime(0)).toBe('0:00');
    expect(formatClipTime(65)).toBe('1:05');
  });
});
