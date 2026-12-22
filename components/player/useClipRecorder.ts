'use client';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { MAX_CLIP_SECONDS, clipFilename, pickMime } from '@/lib/clip';
import { isGameOrigin } from '@/lib/site';

export type ClipStatus = 'idle' | 'starting' | 'recording' | 'saving' | 'error';

/** How long the game frame has to confirm it started recording before we fall back to tab capture. */
const FRAME_REPLY_MS = 1500;
/** How long to wait for the frame to hand back its clip after stop. */
const CLIP_REPLY_MS = 10_000;

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * Records gameplay and downloads it as a video file.
 * First asks the game's shim (public/playtest/shim.js) to record its canvas from
 * inside the frame. If the game can't (no canvas, old shim, no reply), records
 * the browser tab instead with getDisplayMedia, which asks the player to share it.
 */
export function useClipRecorder(frame: RefObject<HTMLIFrameElement | null>, slug: string) {
  const [status, setStatus] = useState<ClipStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState('');

  const mode = useRef<'frame' | 'tab' | null>(null);
  const frameReply = useRef<((ok: boolean) => void) | null>(null);
  const clipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const tabRecorder = useRef<MediaRecorder | null>(null);
  const tabStream = useRef<MediaStream | null>(null);
  const discardTab = useRef(false);

  const post = useCallback((type: string) => {
    frame.current?.contentWindow?.postMessage({ type, game: slug }, '*');
  }, [frame, slug]);

  const stopTicker = () => {
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
  };

  const finish = useCallback((blob: Blob | null) => {
    stopTicker();
    if (clipTimer.current) clearTimeout(clipTimer.current);
    clipTimer.current = null;
    mode.current = null;
    if (blob && blob.size) {
      download(blob, clipFilename(slug, new Date(), blob.type));
      setStatus('idle');
    } else {
      setError('The clip came back empty. Please try again.');
      setStatus('error');
    }
  }, [slug]);

  // Replies from the game's shim.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!isGameOrigin(e.origin) || e.source !== frame.current?.contentWindow) return;
      const d = e.data;
      if (d?.game !== slug) return;
      if (d.type === 'playtest:recording') {
        if (frameReply.current) frameReply.current(true);
        else post('playtest:stop'); // late reply after we fell back to tab capture
      } else if (d.type === 'playtest:record-error') {
        frameReply.current?.(false);
      } else if (d.type === 'playtest:clip') {
        if (mode.current === 'frame') finish(d.blob instanceof Blob ? d.blob : null);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [frame, slug, post, finish]);

  const stop = useCallback(() => {
    if (mode.current === 'frame') {
      setStatus('saving');
      stopTicker();
      post('playtest:stop');
      clipTimer.current = setTimeout(() => {
        mode.current = null;
        setError("Couldn't get the clip from the game.");
        setStatus('error');
      }, CLIP_REPLY_MS);
    } else if (mode.current === 'tab') {
      setStatus('saving');
      stopTicker();
      if (tabRecorder.current?.state !== 'inactive') tabRecorder.current?.stop();
    }
  }, [post]);

  const startTicker = useCallback(() => {
    setSeconds(0);
    const began = Date.now();
    tick.current = setInterval(() => {
      const s = Math.floor((Date.now() - began) / 1000);
      setSeconds(s);
      if (s >= MAX_CLIP_SECONDS) stop();
    }, 250);
  }, [stop]);

  const startTab = useCallback(async () => {
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === 'undefined') {
      throw new Error("Recording isn't supported in this browser.");
    }
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 30 }, audio: false,
      // Chrome: offer this tab first in the share picker.
      preferCurrentTab: true,
    } as DisplayMediaStreamOptions);
    const mime = pickMime((m) => MediaRecorder.isTypeSupported(m));
    const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    discardTab.current = false;
    recorder.ondataavailable = (ev) => { if (ev.data.size) chunks.push(ev.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      tabRecorder.current = null;
      tabStream.current = null;
      if (discardTab.current) return;
      finish(new Blob(chunks, { type: recorder.mimeType || mime || 'video/webm' }));
    };
    // The player ended sharing from the browser's own bar.
    stream.getVideoTracks()[0]?.addEventListener('ended', () => stop());
    tabStream.current = stream;
    tabRecorder.current = recorder;
    recorder.start(1000);
    mode.current = 'tab';
  }, [finish, stop]);

  const start = useCallback(async () => {
    if (mode.current) return;
    setError('');
    setStatus('starting');
    const ok = await new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => { frameReply.current = null; resolve(false); }, FRAME_REPLY_MS);
      frameReply.current = (v) => { clearTimeout(timer); frameReply.current = null; resolve(v); };
      post('playtest:record');
    });
    if (ok) {
      mode.current = 'frame';
    } else {
      try {
        await startTab();
      } catch (e) {
        mode.current = null;
        const denied = e instanceof DOMException && e.name === 'NotAllowedError';
        setError(denied ? 'Recording was cancelled.' : e instanceof Error ? e.message : 'Recording failed.');
        setStatus(denied ? 'idle' : 'error');
        return;
      }
    }
    setStatus('recording');
    startTicker();
  }, [post, startTab, startTicker]);

  // Leaving the game (or switching games) drops any recording without downloading it.
  useEffect(() => () => {
    stopTicker();
    if (clipTimer.current) clearTimeout(clipTimer.current);
    if (mode.current === 'frame') frame.current?.contentWindow?.postMessage({ type: 'playtest:stop', game: slug }, '*');
    if (tabRecorder.current) {
      discardTab.current = true;
      if (tabRecorder.current.state !== 'inactive') tabRecorder.current.stop();
    }
    tabStream.current?.getTracks().forEach((t) => t.stop());
    mode.current = null;
    frameReply.current = null;
  }, [frame, slug]);

  return { status, seconds, error, start, stop };
}
