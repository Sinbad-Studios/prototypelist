'use client';
import type { RefObject } from 'react';
import { formatClipTime } from '@/lib/clip';
import { useClipRecorder } from './useClipRecorder';

/** Header button that records gameplay and downloads the clip. */
export function RecordButton({ frame, slug }: { frame: RefObject<HTMLIFrameElement | null>; slug: string }) {
  const { status, seconds, error, start, stop } = useClipRecorder(frame, slug);
  const recording = status === 'recording';
  const busy = status === 'starting' || status === 'saving';

  const label = recording ? `■ Stop ${formatClipTime(seconds)}`
    : status === 'starting' ? 'Starting…'
    : status === 'saving' ? 'Saving…'
    : '● Record';

  return (
    <>
      <button type="button" className="play-bug play-rec" aria-pressed={recording} disabled={busy}
        title={error || (recording ? 'Stop and download the clip' : 'Record gameplay and download it as a video')}
        onClick={() => { if (recording) stop(); else void start(); }}>
        {label}
      </button>
      {error && <span className="play-rec-note" role="status">{error}</span>}
    </>
  );
}
