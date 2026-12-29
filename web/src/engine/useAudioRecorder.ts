import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createLiveAcousticVad,
  type LiveAcousticVadSession,
  type LocalAcousticVadMetrics,
} from './acousticVad';
import { stopAllAudio } from './audioEngine';

export const NO_MIC_DEGRADED_MESSAGE = '未检测到麦克风权限，可直接无录音开口跟读';
export const DEFAULT_MAX_RECORD_SECONDS = 20;
export const DEFAULT_WARNING_LEAD_SECONDS = 10;
export const DEFAULT_REVOKE_DELAY_MS = 1000;

type SpeechRecInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
};

type WakeLockSentinelLike = {
  release: () => Promise<void>;
};

export interface RecordedAudioResult {
  blob: Blob;
  url: string;
  durationSec: number;
  mimeType: string;
  vadMetrics: LocalAcousticVadMetrics;
  transcript: string;
  tag?: string;
}

export interface StartRecordingRunOptions {
  maxSeconds?: number;
  warningLeadSeconds?: number;
  tag?: string;
  enableSpeechRecognition?: boolean;
  speechLang?: string;
  enableWakeLock?: boolean;
}

export interface UseAudioRecorderOptions {
  /** Changing itemKey immediately stops recording, stops media tracks, closes AudioContext, and revokes ObjectURL. */
  itemKey?: string;
  /** Default maximum recording length in seconds (default 20s). */
  maxSeconds?: number;
  /** Final countdown warning lead window in seconds (default 10s). */
  warningLeadSeconds?: number;
  /** Safari-safe delay before calling URL.revokeObjectURL (default 1000ms). */
  revokeDelayMs?: number;
  /** Optional best-effort browser SpeechRecognition during recording. */
  enableSpeechRecognition?: boolean;
  speechLang?: string;
  /** Optional screen WakeLock during long speaking recordings. */
  enableWakeLock?: boolean;
  /** Fired on every live/final SpeechRecognition result. */
  onTranscript?: (transcript: string, tag?: string) => void;
  /** Non-blocking callback invoked once a take finishes cleanly. */
  onRecorded?: (result: RecordedAudioResult) => void;
  /** Invoked when recording cannot start or errors out. */
  onError?: (reason: 'unsupported' | 'permission_denied' | 'recorder_error', error?: unknown) => void;
}

export interface UseAudioRecorderReturn {
  isSupported: boolean;
  isRecording: boolean;
  activeTag: string | null;
  elapsedSeconds: number;
  remainingSeconds: number;
  isWarningLast10s: boolean;
  maxSeconds: number;
  audioUrl: string | null;
  audioBlob: Blob | null;
  durationSeconds: number;
  mimeType: string;
  vadMetrics: LocalAcousticVadMetrics | null;
  liveTranscript: string;
  wakeLockActive: boolean;
  degradedMessage: string | null;
  startRecording: (runOptions?: StartRecordingRunOptions) => Promise<boolean>;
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

function stopSpeechRecognition(sr: SpeechRecInstance | null, detachHandlers: boolean): void {
  if (!sr) return;
  if (detachHandlers) {
    sr.onresult = null;
    sr.onerror = null;
  }
  try {
    if (detachHandlers && typeof sr.abort === 'function') {
      sr.abort();
    } else {
      sr.stop();
    }
  } catch {
    // Ignore recognition stop errors
  }
}

/**
 * Unified Safari-safe audio recorder hook with built-in WebAudio RMS VAD & optional SpeechRecognition.
 * - NEVER writes to `speakingTakes` or IndexedDB directly (persistence is explicitly controlled by callers).
 * - Calls `stopAllAudio()` before recording to prevent crosstalk.
 * - Auto-stops at `maxSeconds` and guarantees immediate release of MediaStreamTracks, SpeechRecognition,
 *   WakeLock, WebAudio `AudioContext`, and ObjectURLs on `itemKey` change or component unmount.
 */
export function useAudioRecorder(options: UseAudioRecorderOptions = {}): UseAudioRecorderReturn {
  const {
    itemKey,
    maxSeconds = DEFAULT_MAX_RECORD_SECONDS,
    warningLeadSeconds = DEFAULT_WARNING_LEAD_SECONDS,
    revokeDelayMs = DEFAULT_REVOKE_DELAY_MS,
    enableSpeechRecognition = false,
    speechLang = 'en-US',
    enableWakeLock = false,
    onTranscript,
    onRecorded,
    onError,
  } = options;

  const initialSupported = isAudioRecordingSupported();
  const [isSupported, setIsSupported] = useState<boolean>(initialSupported);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [activeMaxSeconds, setActiveMaxSeconds] = useState<number>(maxSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isWarningLast10s, setIsWarningLast10s] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [mimeType, setMimeType] = useState('');
  const [vadMetrics, setVadMetrics] = useState<LocalAcousticVadMetrics | null>(null);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [degradedMessage, setDegradedMessage] = useState<string | null>(
    initialSupported ? null : NO_MIC_DEGRADED_MESSAGE
  );

  const mountedRef = useRef(true);
  const sessionTokenRef = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const vadSessionRef = useRef<LiveAcousticVadSession | null>(null);
  const speechRecRef = useRef<SpeechRecInstance | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const transcriptRef = useRef('');
  const chunksRef = useRef<Blob[]>([]);
  const startMsRef = useRef(0);
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const onRecordedRef = useRef(onRecorded);
  const onErrorRef = useRef(onError);
  const revokeDelayRef = useRef(revokeDelayMs);
  const prevItemKeyRef = useRef<string | undefined>(itemKey);

  onTranscriptRef.current = onTranscript;
  onRecordedRef.current = onRecorded;
  onErrorRef.current = onError;
  revokeDelayRef.current = revokeDelayMs;

  useEffect(() => {
    if (!isRecording) {
      setActiveMaxSeconds(maxSeconds);
    }
  }, [isRecording, maxSeconds]);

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

  const releaseWakeLock = useCallback(() => {
    const wl = wakeLockRef.current;
    wakeLockRef.current = null;
    if (wl) {
      try {
        void wl.release().catch(() => {});
      } catch {
        // Ignore wakeLock release error
      }
    }
  }, []);

  const releaseAllResources = useCallback(
    (updateReactState: boolean) => {
      sessionTokenRef.current += 1;
      clearTimers();

      const sr = speechRecRef.current;
      speechRecRef.current = null;
      stopSpeechRecognition(sr, true);

      const vad = vadSessionRef.current;
      vadSessionRef.current = null;
      vad?.dispose();

      releaseWakeLock();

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
      transcriptRef.current = '';

      const oldUrl = audioUrlRef.current;
      audioUrlRef.current = null;
      if (oldUrl) {
        scheduleSafeRevokeObjectUrl(oldUrl, revokeDelayRef.current);
      }

      if (updateReactState && mountedRef.current) {
        setIsRecording(false);
        setActiveTag(null);
        setElapsedSeconds(0);
        setIsWarningLast10s(false);
        setAudioUrl(null);
        setAudioBlob(null);
        setDurationSeconds(0);
        setMimeType('');
        setVadMetrics(null);
        setLiveTranscript('');
        setWakeLockActive(false);
      }
    },
    [clearTimers, releaseWakeLock]
  );

  const stopRecording = useCallback(() => {
    clearTimers();
    stopSpeechRecognition(speechRecRef.current, false);
    const rec = recorderRef.current;
    if (rec && rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {
        const stream = streamRef.current;
        streamRef.current = null;
        recorderRef.current = null;
        const vad = vadSessionRef.current;
        vadSessionRef.current = null;
        vad?.dispose();
        const sr = speechRecRef.current;
        speechRecRef.current = null;
        stopSpeechRecognition(sr, true);
        releaseWakeLock();
        stopMediaStreamTracks(stream);
        if (mountedRef.current) {
          setIsRecording(false);
          setActiveTag(null);
          setIsWarningLast10s(false);
          setWakeLockActive(false);
        }
      }
      return;
    }
    const vad = vadSessionRef.current;
    vadSessionRef.current = null;
    vad?.dispose();
    const sr = speechRecRef.current;
    speechRecRef.current = null;
    stopSpeechRecognition(sr, true);
    releaseWakeLock();
    if (streamRef.current) {
      const stream = streamRef.current;
      streamRef.current = null;
      stopMediaStreamTracks(stream);
    }
    if (mountedRef.current) {
      setIsRecording(false);
      setActiveTag(null);
      setIsWarningLast10s(false);
      setWakeLockActive(false);
    }
  }, [clearTimers, releaseWakeLock]);

  const startRecording = useCallback(
    async (runOptions?: StartRecordingRunOptions): Promise<boolean> => {
      stopAllAudio();

      if (!isAudioRecordingSupported()) {
        if (mountedRef.current) {
          setIsSupported(false);
          setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
        }
        onErrorRef.current?.('unsupported');
        return false;
      }

      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        return false;
      }

      const runMaxSeconds = runOptions?.maxSeconds ?? maxSeconds;
      const runWarningLead = runOptions?.warningLeadSeconds ?? warningLeadSeconds;
      const runTag = runOptions?.tag;
      const runSpeech = runOptions?.enableSpeechRecognition ?? enableSpeechRecognition;
      const runSpeechLang = runOptions?.speechLang ?? speechLang;
      const runWakeLock = runOptions?.enableWakeLock ?? enableWakeLock;

      const myToken = sessionTokenRef.current + 1;
      sessionTokenRef.current = myToken;
      clearTimers();
      stopSpeechRecognition(speechRecRef.current, true);
      speechRecRef.current = null;
      vadSessionRef.current?.dispose();
      vadSessionRef.current = null;
      releaseWakeLock();

      if (mountedRef.current) {
        setIsSupported(true);
        setDegradedMessage(null);
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        if (mountedRef.current && sessionTokenRef.current === myToken) {
          setIsRecording(false);
          setActiveTag(null);
          setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
        }
        onErrorRef.current?.('permission_denied', err);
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
        } catch (err) {
          stopMediaStreamTracks(stream);
          if (mountedRef.current && sessionTokenRef.current === myToken) {
            setIsRecording(false);
            setActiveTag(null);
            setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
          }
          onErrorRef.current?.('recorder_error', err);
          return false;
        }
      }

      const vadSession = createLiveAcousticVad(stream);
      vadSessionRef.current = vadSession;
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      transcriptRef.current = '';
      startMsRef.current = Date.now();

      if (runWakeLock && typeof navigator !== 'undefined') {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
        };
        if (nav.wakeLock) {
          void nav.wakeLock
            .request('screen')
            .then((wl) => {
              if (!mountedRef.current || sessionTokenRef.current !== myToken) {
                void wl.release().catch(() => {});
                return;
              }
              wakeLockRef.current = wl;
              setWakeLockActive(true);
            })
            .catch(() => {
              if (mountedRef.current && sessionTokenRef.current === myToken) {
                setWakeLockActive(false);
              }
            });
        }
      }

      if (runSpeech && typeof globalThis !== 'undefined') {
        try {
          const g = globalThis as unknown as {
            SpeechRecognition?: new () => SpeechRecInstance;
            webkitSpeechRecognition?: new () => SpeechRecInstance;
          };
          const SpeechCtor = g.SpeechRecognition || g.webkitSpeechRecognition;
          if (SpeechCtor) {
            const sr = new SpeechCtor();
            sr.lang = runSpeechLang;
            sr.continuous = true;
            sr.interimResults = true;
            sr.onresult = (ev) => {
              if (!mountedRef.current || sessionTokenRef.current !== myToken) return;
              const parts: string[] = [];
              for (let i = 0; i < ev.results.length; i++) {
                const t = ev.results[i]?.[0]?.transcript;
                if (t) parts.push(t);
              }
              const joined = parts.join(' ').trim();
              transcriptRef.current = joined;
              setLiveTranscript(joined);
              try {
                onTranscriptRef.current?.(joined, runTag);
              } catch {
                // Non-blocking transcript observer
              }
            };
            sr.onerror = () => {};
            sr.start();
            speechRecRef.current = sr;
          }
        } catch {
          // Offline / Safari fallback without browser SpeechRecognition
        }
      }

      recorder.ondataavailable = (ev: BlobEvent) => {
        if (sessionTokenRef.current !== myToken) return;
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onerror = (ev) => {
        clearTimers();
        if (recorderRef.current === recorder) recorderRef.current = null;
        if (streamRef.current === stream) streamRef.current = null;
        if (vadSessionRef.current === vadSession) vadSessionRef.current = null;
        vadSession.dispose();
        const sr = speechRecRef.current;
        speechRecRef.current = null;
        stopSpeechRecognition(sr, true);
        releaseWakeLock();
        stopMediaStreamTracks(stream);
        if (mountedRef.current && sessionTokenRef.current === myToken) {
          setIsRecording(false);
          setActiveTag(null);
          setIsWarningLast10s(false);
          setWakeLockActive(false);
          setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
        }
        onErrorRef.current?.('recorder_error', ev);
      };

      recorder.onstop = () => {
        clearTimers();
        if (recorderRef.current === recorder) recorderRef.current = null;
        if (streamRef.current === stream) streamRef.current = null;
        if (vadSessionRef.current === vadSession) vadSessionRef.current = null;
        stopSpeechRecognition(speechRecRef.current, false);
        speechRecRef.current = null;
        releaseWakeLock();
        stopMediaStreamTracks(stream);

        const durSec = Math.max(
          0.1,
          Math.min(runMaxSeconds, Math.round(((Date.now() - startMsRef.current) / 1000) * 10) / 10)
        );
        const capturedVad = vadSession.finalize(durSec);

        if (!mountedRef.current || sessionTokenRef.current !== myToken) {
          chunksRef.current = [];
          return;
        }

        const resolvedMime =
          recorder.mimeType || preferredMime || chunksRef.current[0]?.type || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: resolvedMime });
        chunksRef.current = [];

        let nextUrl = '';
        try {
          nextUrl = URL.createObjectURL(blob);
        } catch {
          setIsRecording(false);
          setActiveTag(null);
          setIsWarningLast10s(false);
          setWakeLockActive(false);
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
        setVadMetrics(capturedVad);
        setIsRecording(false);
        setActiveTag(null);
        setIsWarningLast10s(false);
        setWakeLockActive(false);

        try {
          onRecordedRef.current?.({
            blob,
            url: nextUrl,
            durationSec: durSec,
            mimeType: resolvedMime,
            vadMetrics: capturedVad,
            transcript: transcriptRef.current,
            tag: runTag,
          });
        } catch {
          // Non-blocking completion callback
        }
      };

      try {
        recorder.start();
      } catch (err) {
        recorderRef.current = null;
        streamRef.current = null;
        if (vadSessionRef.current === vadSession) vadSessionRef.current = null;
        vadSession.dispose();
        const sr = speechRecRef.current;
        speechRecRef.current = null;
        stopSpeechRecognition(sr, true);
        releaseWakeLock();
        stopMediaStreamTracks(stream);
        if (mountedRef.current && sessionTokenRef.current === myToken) {
          setIsRecording(false);
          setActiveTag(null);
          setDegradedMessage(NO_MIC_DEGRADED_MESSAGE);
        }
        onErrorRef.current?.('recorder_error', err);
        return false;
      }

      if (mountedRef.current) {
        setActiveMaxSeconds(runMaxSeconds);
        setActiveTag(runTag ?? null);
        setElapsedSeconds(0);
        setIsWarningLast10s(runMaxSeconds <= runWarningLead);
        setLiveTranscript('');
        setIsRecording(true);
      }

      tickTimerRef.current = setInterval(() => {
        if (!mountedRef.current || sessionTokenRef.current !== myToken) {
          clearTimers();
          return;
        }
        const sec = Math.min(runMaxSeconds, Math.floor((Date.now() - startMsRef.current) / 1000));
        const rem = Math.max(0, runMaxSeconds - sec);
        setElapsedSeconds(sec);
        setIsWarningLast10s(rem <= runWarningLead);
        if (sec >= runMaxSeconds) {
          stopRecording();
        }
      }, 250);

      maxTimerRef.current = setTimeout(() => {
        if (sessionTokenRef.current === myToken) {
          stopRecording();
        }
      }, runMaxSeconds * 1000);

      return true;
    },
    [
      clearTimers,
      enableSpeechRecognition,
      enableWakeLock,
      maxSeconds,
      releaseWakeLock,
      speechLang,
      stopRecording,
      warningLeadSeconds,
    ]
  );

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

  // Strict guaranteed cleanup on unmount (tracks + SpeechRecognition + AudioContext + ObjectURL)
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      releaseAllResources(false);
    };
  }, [releaseAllResources]);

  const remainingSeconds = Math.max(0, activeMaxSeconds - elapsedSeconds);

  return {
    isSupported,
    isRecording,
    activeTag,
    elapsedSeconds,
    remainingSeconds,
    isWarningLast10s,
    maxSeconds: activeMaxSeconds,
    audioUrl,
    audioBlob,
    durationSeconds,
    mimeType,
    vadMetrics,
    liveTranscript,
    wakeLockActive,
    degradedMessage,
    startRecording,
    stopRecording,
    clearRecording,
  };
}
