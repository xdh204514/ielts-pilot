import { useCallback, useEffect, useRef, useState } from 'react';
import { stopAllAudio } from './audioEngine';

export const NO_MIC_DEGRADED_MESSAGE = '未检测到麦克风权限，可直接无录音开口跟读';
export const DEFAULT_MAX_RECORD_SECONDS = 20;
export const DEFAULT_REVOKE_DELAY_MS = 1000;

export interface RecordedAudioResult {
  blob: Blob;
  url: string;
  durationSec: number;
  mimeType: string;
}

export interface UseAudioRecorderOptions {
  /** Changing itemKey immediately stops recording, stops media tracks, and revokes the temporary ObjectURL. */
  itemKey?: string;
  /** Maximum recording length in seconds (default 20s). */
  maxSeconds?: number;
  /** Safari-safe delay before calling URL.revokeObjectURL (default 1000ms). */
  revokeDelayMs?: number;
  /** Non-blocking callback invoked once a take finishes cleanly. */
  onRecorded?: (result: RecordedAudioResult) => void;
}

export interface UseAudioRecorderReturn {
  isSupported: boolean;
  isRecording: boolean;
  elapsedSeconds: number;
  maxSeconds: number;
  audioUrl: string | null;
  audioBlob: Blob | null;
  durationSeconds: number;
  mimeType: string;
  degradedMessage: string | null;
  startRecording: () => Promise<boolean>;
  stopRecording: () => void;
  clearRecording: () => void;
}

/**
 * Real-device verified MIME detection order (Mac / iOS / iPad Safari + Chrome):
 * 1. `audio/webm;codecs=opus`
 * 2. `audio/mp4`
 * 3. `''` (browser default)
 */
export function detectPreferredRecorderMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const supports = (mime: string): boolean => {
    try {
      return typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(mime);
    } catch {
      return false;
    }
  };
  if (supports('audio/webm;codecs=opus')) return 'audio/webm;codecs=opus';
  if (supports('audio/mp4')) return 'audio/mp4';
  return '';
}

export function isAudioRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') &&
    typeof MediaRecorder !== 'undefined'
  );
}

/**
 * Safari-safe deferred URL.revokeObjectURL so active media elements finish releasing handles cleanly.
 * Intentionally detached from component lifecycle timers so unmount never leaks the ObjectURL.
 */
export function scheduleSafeRevokeObjectUrl(
  url: string | null | undefined,
  delayMs = DEFAULT_REVOKE_DELAY_MS
): void {
  if (!url || typeof URL === 'undefined' || typeof URL.revokeObjectURL !== 'function') return;
  const revoke = () => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore browser revoke errors
    }
  };
  if (delayMs <= 0) {
    revoke();
    return;
  }
  if (typeof window !== 'undefined') {
    window.setTimeout(revoke, delayMs);
  } else {
    setTimeout(revoke, delayMs);
  }
}

function stopMediaStreamTracks(stream: MediaStream | null): void {
  if (!stream) return;
  try {
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // Ignore track cleanup error
      }
    });
  } catch {
    // Ignore stream cleanup error
  }
}

/**
 * Pure in-memory, Safari-safe audio recorder hook for single-sentence shadowing.
 * - NEVER writes to `speakingTakes` or IndexedDB.
 * - Calls `stopAllAudio()` before recording to prevent crosstalk.
 * - Auto-stops at `maxSeconds` (default 20s).
 * - Cleans up recorder, tracks, timers, and ObjectURLs on `itemKey` change or unmount.
 */
export function useAudioRecorder(options: UseAudioRecorderOptions = {}): UseAudioRecorderReturn {
  const {
    itemKey,
    maxSeconds = DEFAULT_MAX_RECORD_SECONDS,
    revokeDelayMs = DEFAULT_REVOKE_DELAY_MS,
    onRecorded,
  } = options;

  const initialSupported = isAudioRecordingSupported();
  const [isSupported, setIsSupported] = useState<boolean>(initialSupported);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [mimeType, setMimeType] = useState('');
  const [degradedMessage, setDegradedMessage] = useState<string | null>(
    initialSupported ? null : NO_MIC_DEGRADED_MESSAGE
  );

  const mountedRef = useRef(true);
  const sessionTokenRef = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startMsRef = useRef(0);
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const onRecordedRef = useRef(onRecorded);
  const revokeDelayRef = useRef(revokeDelayMs);
  const prevItemKeyRef = useRef<string | undefined>(itemKey);

  onRecordedRef.current = onRecorded;
  revokeDelayRef.current = revokeDelayMs;

  const clearTimers = useCallback(() => {
    if (tickTimerRef.current !== null) {
      clearInterval(tickTimerRef.current);
      tickTimerRef.current = null;
    }
    if (maxTimerRef.current !== null) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
  }, []);

  const releaseAllResources = useCallback(
    (updateReactState: boolean) => {
      sessionTokenRef.current += 1;
      clearTimers();

      const rec = recorderRef.current;
      recorderRef.current = null;
      if (rec) {
        try {
          rec.ondataavailable = null;
          rec.onstop = null;
          rec.onerror = null;
          if (rec.state !== 'inactive') {
            rec.stop();
          }
        } catch {
          // Ignore recorder stop errors during teardown
        }
      }

      const stream = streamRef.current;
      streamRef.current = null;
      stopMediaStreamTracks(stream);
      chunksRef.current = [];

      const oldUrl = audioUrlRef.current;
      audioUrlRef.current = null;
      if (oldUrl) {
        scheduleSafeRevokeObjectUrl(oldUrl, revokeDelayRef.current);
      }

      if (updateReactState && mountedRef.current) {
        setIsRecording(false);
        setElapsedSeconds(0);
        setAudioUrl(null);
        setAudioBlob(null);
        setDurationSeconds(0);
        setMimeType('');
      }
    },
    [clearTimers]
  );

  const stopRecording = useCallback(() => {
    clearTimers();
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        // Fallback cleanup if stop() throws
        const stream = streamRef.current;
        streamRef.current = null;
        recorderRef.current = null;
        stopMediaStreamTracks(stream);
        if (mountedRef.current) {
          setIsRecording(false);
        }
      }
      return;
    }
    if (streamRef.current) {
      const stream = streamRef.current;
      streamRef.current = null;
      stopMediaStreamTracks(stream);
    }
    if (mountedRef.current) {
      setIsRecording(false);
    }
  }, [clearTimers]);

  const startRecording = useCallback(async (): Promise<boolean> => {
    stopAllAudio();

    if (!isAudioRecordingSupported()) {
      if (mountedRef.current) {
        setIsSupported(false);
        setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
      }
      return false;
    }

    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      return false;
    }

    const myToken = sessionTokenRef.current + 1;
    sessionTokenRef.current = myToken;
    clearTimers();

    if (mountedRef.current) {
      setIsSupported(true);
      setDegradedMessage(null);
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      if (mountedRef.current && sessionTokenRef.current === myToken) {
        setIsRecording(false);
        setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
      }
      return false;
    }

    // Abort cleanly if itemKey changed or component unmounted while waiting for mic permission
    if (!mountedRef.current || sessionTokenRef.current !== myToken) {
      stopMediaStreamTracks(stream);
      return false;
    }

    const preferredMime = detectPreferredRecorderMime();
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(
        stream,
        preferredMime
          ? { mimeType: preferredMime, audioBitsPerSecond: 56000 }
          : { audioBitsPerSecond: 56000 }
      );
    } catch {
      try {
        recorder = new MediaRecorder(stream);
      } catch {
        stopMediaStreamTracks(stream);
        if (mountedRef.current && sessionTokenRef.current === myToken) {
          setIsRecording(false);
          setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
        }
        return false;
      }
    }

    streamRef.current = stream;
    recorderRef.current = recorder;
    chunksRef.current = [];
    startMsRef.current = Date.now();

    recorder.ondataavailable = (ev: BlobEvent) => {
      if (sessionTokenRef.current !== myToken) return;
      if (ev.data && ev.data.size > 0) {
        chunksRef.current.push(ev.data);
      }
    };

    recorder.onerror = () => {
      clearTimers();
      if (recorderRef.current === recorder) recorderRef.current = null;
      if (streamRef.current === stream) streamRef.current = null;
      stopMediaStreamTracks(stream);
      if (mountedRef.current && sessionTokenRef.current === myToken) {
        setIsRecording(false);
        setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
      }
    };

    recorder.onstop = () => {
      clearTimers();
      if (recorderRef.current === recorder) recorderRef.current = null;
      if (streamRef.current === stream) streamRef.current = null;
      stopMediaStreamTracks(stream);

      if (!mountedRef.current || sessionTokenRef.current !== myToken) {
        chunksRef.current = [];
        return;
      }

      const resolvedMime =
        recorder.mimeType || preferredMime || chunksRef.current[0]?.type || 'audio/webm';
      const blob = new Blob(chunksRef.current, { type: resolvedMime });
      chunksRef.current = [];

      const durSec = Math.max(
        0.1,
        Math.min(maxSeconds, Math.round(((Date.now() - startMsRef.current) / 1000) * 10) / 10)
      );

      let nextUrl = '';
      try {
        nextUrl = URL.createObjectURL(blob);
      } catch {
        setIsRecording(false);
        setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
        return;
      }

      const prevUrl = audioUrlRef.current;
      audioUrlRef.current = nextUrl;
      if (prevUrl && prevUrl !== nextUrl) {
        scheduleSafeRevokeObjectUrl(prevUrl, revokeDelayRef.current);
      }

      setAudioBlob(blob);
      setAudioUrl(nextUrl);
      setMimeType(resolvedMime);
      setDurationSeconds(durSec);
      setIsRecording(false);

      try {
        onRecordedRef.current?.({
          blob,
          url: nextUrl,
          durationSec: durSec,
          mimeType: resolvedMime,
        });
      } catch {
        // Non-blocking completion callback
      }
    };

    try {
      recorder.start();
    } catch {
      recorderRef.current = null;
      streamRef.current = null;
      stopMediaStreamTracks(stream);
      if (mountedRef.current && sessionTokenRef.current === myToken) {
        setIsRecording(false);
        setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
      }
      return false;
    }

    if (mountedRef.current) {
      setElapsedSeconds(0);
      setIsRecording(true);
    }

    tickTimerRef.current = setInterval(() => {
      if (!mountedRef.current || sessionTokenRef.current !== myToken) {
        clearTimers();
        return;
      }
      const sec = Math.min(maxSeconds, Math.floor((Date.now() - startMsRef.current) / 1000));
      setElapsedSeconds(sec);
      if (sec >= maxSeconds) {
        stopRecording();
      }
    }, 250);

    maxTimerRef.current = setTimeout(() => {
      if (sessionTokenRef.current === myToken) {
        stopRecording();
      }
    }, maxSeconds * 1000);

    return true;
  }, [clearTimers, maxSeconds, stopRecording]);

  const clearRecording = useCallback(() => {
    releaseAllResources(true);
  }, [releaseAllResources]);

  // Immediately clean up and release resources whenever itemKey changes
  useEffect(() => {
    if (prevItemKeyRef.current !== itemKey) {
      prevItemKeyRef.current = itemKey;
      releaseAllResources(true);
    }
  }, [itemKey, releaseAllResources]);

  // Strict cleanup on unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      releaseAllResources(false);
    };
  }, [releaseAllResources]);

  return {
    isSupported,
    isRecording,
    elapsedSeconds,
    maxSeconds,
    audioUrl,
    audioBlob,
    durationSeconds,
    mimeType,
    degradedMessage,
    startRecording,
    stopRecording,
    clearRecording,
  };
}
