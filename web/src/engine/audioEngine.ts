import {
  buildHealthyTtsCandidates,
  getTtsSourceMode,
  markProviderFailure,
  markProviderSuccess,
  type TtsAccent,
  type TtsCandidateSource,
} from './ttsProviders';

let sharedAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activePlaySeq = 0;
let ttsTimer: number | null = null;
let candidateWatchdogTimer: number | null = null;

const CANDIDATE_STALL_TIMEOUT_MS = 2800;

function activatePlaybackAudioSession(): void {
  if (typeof navigator === 'undefined') return;
  try {
    // iOS 17+ Safari / WKWebView: play explicit user-requested pronunciation even when iPhone Ring/Silent switch is on
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore unsupported browsers
  }
}

function clearCandidateWatchdog(): void {
  if (candidateWatchdogTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(candidateWatchdogTimer);
    candidateWatchdogTimer = null;
  }
}

interface AudioDebugState {
  lastText: string;
  lastUrl: string;
  lastStatus: 'idle' | 'loading' | 'playing' | 'ended' | 'fallback_tts' | 'error';
  duration: number;
}

function updateAudioDebug(patch: Partial<AudioDebugState>): void {
  if (typeof window === 'undefined') return;
  const win = window as unknown as { __IELTS_AUDIO_DEBUG__?: AudioDebugState };
  const prev: AudioDebugState = win.__IELTS_AUDIO_DEBUG__ || {
    lastText: '',
    lastUrl: '',
    lastStatus: 'idle',
    duration: 0,
  };
  win.__IELTS_AUDIO_DEBUG__ = { ...prev, ...patch };
}

function ensureNoReferrerMeta(): void {
  if (typeof document === 'undefined') return;
  let meta = document.querySelector('meta[name="referrer"]') as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'referrer';
    document.head.appendChild(meta);
  }
  if (meta.content !== 'no-referrer') {
    meta.content = 'no-referrer';
  }
}

function revokeActiveObjectUrl(): void {
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore
    }
    activeObjectUrl = null;
  }
}

function getAudioElement(): HTMLAudioElement {
  ensureNoReferrerMeta();
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  sharedAudio.muted = false;
  sharedAudio.volume = 1.0;
  return sharedAudio;
}

const audioStopHooks = new Set<() => void>();

export function registerAudioStopHook(fn: () => void): () => void {
  audioStopHooks.add(fn);
  return () => {
    audioStopHooks.delete(fn);
  };
}

export function stopAllAudio(): void {
  activePlaySeq++;
  clearCandidateWatchdog();
  for (const hook of audioStopHooks) {
    try {
      hook();
    } catch {
      // Ignore cleanup hook errors
    }
  }
  if (ttsTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(ttsTimer);
    ttsTimer = null;
  }
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.onplaying = null;
    sharedAudio.onloadedmetadata = null;
    sharedAudio.pause();
  }
  revokeActiveObjectUrl();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
}

export function speakViaTts(
  text: string,
  rate = 1.0,
  accent: TtsAccent = 'en-GB',
  options?: { voiceIndexOffset?: number; pitch?: number; onEnd?: () => void }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }
  updateAudioDebug({ lastText: text, lastUrl: 'speechSynthesis', lastStatus: 'fallback_tts' });
  const synth = window.speechSynthesis;
  const wasBusy = synth.speaking || synth.pending;
  if (wasBusy) {
    synth.cancel();
  }

  const startSpeak = () => {
    try {
      synth.resume();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = rate;
      if (options?.pitch) utter.pitch = options.pitch;
      const normLang = (lang: string) => (lang || '').replace(/_/g, '-').toLowerCase();
      const targetNorm = normLang(accent);
      const voices = synth.getVoices();
      const enVoices = voices.filter((v) => normLang(v.lang).startsWith('en'));
      const exactMatches = enVoices.filter(
        (v) => normLang(v.lang) === targetNorm || normLang(v.lang).startsWith(`${targetNorm}-`)
      );
      // For 'en-AU' offline without an installed en-AU voice, gracefully fall back to 'en-GB' before other en* voices
      const gbFallbackMatches =
        accent === 'en-AU' && exactMatches.length === 0
          ? enVoices.filter(
              (v) => normLang(v.lang) === 'en-gb' || normLang(v.lang).startsWith('en-gb-')
            )
          : [];
      const offset = options?.voiceIndexOffset ?? 0;
      const pool =
        exactMatches.length > 0
          ? exactMatches
          : gbFallbackMatches.length > 0
            ? gbFallbackMatches
            : enVoices;
      const chosen = pool.length > 0 ? pool[offset % pool.length] : undefined;
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang || accent;
      } else {
        utter.lang = accent === 'en-AU' && voices.length > 0 ? 'en-GB' : accent;
      }
      let ended = false;
      const finishOnce = () => {
        if (ended) return;
        ended = true;
        clearCandidateWatchdog();
        options?.onEnd?.();
      };
      clearCandidateWatchdog();
      candidateWatchdogTimer = window.setTimeout(
        finishOnce,
        Math.max(2500, Math.min(18000, text.length * 110))
      );
      utter.onend = finishOnce;
      utter.onerror = finishOnce;
      synth.speak(utter);
    } catch {
      options?.onEnd?.();
    }
  };

  if (wasBusy) {
    ttsTimer = window.setTimeout(startSpeak, 60);
  } else {
    startSpeak();
  }
}

function splitIntoPlayableSentences(text: string, maxLen = 240): string[] {
  const normalized = text
    .replace(/[`*_#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const rawSentences = normalized.replace(/([.!?])\s+/g, '$1\n').split('\n').filter(Boolean);
  const chunks: string[] = [];
  let buf = '';

  for (const s of rawSentences) {
    if (!buf) {
      buf = s;
    } else if ((buf + ' ' + s).length <= maxLen) {
      buf += ' ' + s;
    } else {
      chunks.push(buf);
      buf = s;
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

// G5: Play CORS-enabled URLs (/api/tts & audio.204514.xyz) via fetch -> blob -> objectURL
// so Safari Service Worker CacheFirst replays offline cleanly without Range-request failures!
async function playCorsFetchBlob(
  url: string,
  rate: number,
  seq: number,
  onSuccessEnd: () => void,
  onFail: () => void
): Promise<void> {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const fetchTimeout =
    typeof window !== 'undefined' && ctrl
      ? window.setTimeout(() => ctrl.abort(), CANDIDATE_STALL_TIMEOUT_MS)
      : null;
  try {
    const resp = await fetch(url, {
      mode: 'cors',
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (fetchTimeout !== null) window.clearTimeout(fetchTimeout);
    if (seq !== activePlaySeq) return;
    if (!resp.ok) {
      onFail();
      return;
    }
    const ct = (resp.headers.get('content-type') || '').toLowerCase();
    if (ct && !ct.includes('audio') && !ct.includes('octet-stream')) {
      onFail();
      return;
    }
    const blob = await resp.blob();
    if (seq !== activePlaySeq) return;
    if (blob.size < 128 || (blob.type && blob.type.includes('text/html'))) {
      onFail();
      return;
    }
    revokeActiveObjectUrl();
    const objUrl = URL.createObjectURL(blob);
    activeObjectUrl = objUrl;

    const audio = getAudioElement();
    audio.removeAttribute('crossorigin');
    audio.onloadedmetadata = () => {
      if (seq === activePlaySeq) {
        audio.defaultPlaybackRate = rate;
        audio.playbackRate = rate;
      }
    };
    audio.onplaying = () => {
      if (seq === activePlaySeq) {
        clearCandidateWatchdog();
        audio.playbackRate = rate;
        updateAudioDebug({
          lastUrl: url,
          lastStatus: 'playing',
          duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        });
      }
    };
    audio.onended = () => {
      if (seq !== activePlaySeq) return;
      clearCandidateWatchdog();
      revokeActiveObjectUrl();
      updateAudioDebug({ lastStatus: 'ended' });
      onSuccessEnd();
    };
    audio.onerror = () => {
      if (seq !== activePlaySeq) return;
      clearCandidateWatchdog();
      revokeActiveObjectUrl();
      onFail();
    };
    audio.src = objUrl;
    audio.preservesPitch = true;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    await audio.play();
  } catch (err) {
    if (fetchTimeout !== null && typeof window !== 'undefined') {
      window.clearTimeout(fetchTimeout);
    }
    if (seq !== activePlaySeq) return;
    // Note: if our own stall AbortController fired, fail over to next candidate!
    if ((err as { name?: string })?.name === 'AbortError' && !ctrl?.signal.aborted) return;
    onFail();
  }
}

export function playPronunciation(params: {
  text: string;
  wordOnly?: string;
  audioUrl?: string;
  rate?: number;
  accent?: TtsAccent;
  voiceIndexOffset?: number;
  pitch?: number;
  onEnd?: () => void;
}): void {
  const {
    text,
    wordOnly,
    audioUrl,
    rate = 1.0,
    accent = 'en-GB',
    voiceIndexOffset,
    pitch,
    onEnd,
  } = params;
  stopAllAudio();
  activatePlaybackAudioSession();
  const seq = activePlaySeq;

  const cleanTarget = (text || wordOnly || '').replace(/^\([^)]+\)\s*/, '').trim();
  if (!cleanTarget) {
    onEnd?.();
    return;
  }

  // H2: Pure offline system voice mode bypasses all external endpoints
  if (getTtsSourceMode() === 'system_only') {
    speakViaTts(cleanTarget, rate, accent, { voiceIndexOffset, pitch, onEnd });
    return;
  }

  // Case 1: Explicit CORS R2 audioUrl (also tries offline SW CacheFirst via fetch -> blob!)
  if (audioUrl) {
    void playCorsFetchBlob(
      audioUrl,
      rate,
      seq,
      () => onEnd?.(),
      () => {
        if (seq === activePlaySeq) {
          playPronunciation({ text: cleanTarget, rate, accent, voiceIndexOffset, pitch, onEnd });
        }
      }
    );
    return;
  }

  const chunks = splitIntoPlayableSentences(cleanTarget, 240);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  const playChunkAt = (chunkIdx: number) => {
    if (seq !== activePlaySeq) return;
    if (chunkIdx >= chunks.length) {
      onEnd?.();
      return;
    }
    const chunk = chunks[chunkIdx];
    const allCandidates = buildHealthyTtsCandidates(chunk, accent);
    // When offline, still try CORS-fetchable `/api/tts` endpoints because Workbox CacheFirst may hold them!
    const candidates: TtsCandidateSource[] = isOnline
      ? allCandidates
      : allCandidates.filter((c) => c.corsFetchable);

    const tryCandidate = (candIdx: number) => {
      if (seq !== activePlaySeq) return;
      if (candIdx >= candidates.length) {
        speakViaTts(chunk, rate, accent, {
          voiceIndexOffset,
          pitch,
          onEnd: () => {
            if (seq === activePlaySeq) playChunkAt(chunkIdx + 1);
          },
        });
        return;
      }

      const cand = candidates[candIdx];
      updateAudioDebug({ lastText: chunk, lastUrl: cand.url, lastStatus: 'loading', duration: 0 });

      if (cand.corsFetchable) {
        void playCorsFetchBlob(
          cand.url,
          rate,
          seq,
          () => {
            markProviderSuccess(cand.providerId);
            playChunkAt(chunkIdx + 1);
          },
          () => {
            if (isOnline) markProviderFailure(cand.providerId);
            tryCandidate(candIdx + 1);
          }
        );
        return;
      }

      // Opaque stream (Youdao / Baidu) with 2.8s stall watchdog so proxy/tracker blocks fail over fast
      const audio = getAudioElement();
      audio.removeAttribute('crossorigin');
      let settled = false;
      const failOnce = () => {
        if (settled || seq !== activePlaySeq) return;
        settled = true;
        clearCandidateWatchdog();
        markProviderFailure(cand.providerId);
        tryCandidate(candIdx + 1);
      };

      clearCandidateWatchdog();
      if (typeof window !== 'undefined') {
        candidateWatchdogTimer = window.setTimeout(() => {
          failOnce();
        }, CANDIDATE_STALL_TIMEOUT_MS);
      }

      audio.onloadedmetadata = () => {
        if (seq === activePlaySeq) {
          audio.defaultPlaybackRate = rate;
          audio.playbackRate = rate;
        }
      };
      audio.onplaying = () => {
        if (seq === activePlaySeq) {
          clearCandidateWatchdog();
          audio.playbackRate = rate;
          markProviderSuccess(cand.providerId);
          updateAudioDebug({
            lastText: chunk,
            lastUrl: cand.url,
            lastStatus: 'playing',
            duration: Number.isFinite(audio.duration) ? audio.duration : 0,
          });
        }
      };
      audio.onended = () => {
        if (settled || seq !== activePlaySeq) return;
        settled = true;
        clearCandidateWatchdog();
        updateAudioDebug({ lastStatus: 'ended' });
        playChunkAt(chunkIdx + 1);
      };
      audio.onerror = failOnce;
      audio.src = cand.url;
      audio.preservesPitch = true;
      audio.defaultPlaybackRate = rate;
      audio.playbackRate = rate;
      audio.play().catch((err: unknown) => {
        if (seq !== activePlaySeq) return;
        if ((err as { name?: string })?.name === 'AbortError') return;
        failOnce();
      });
    };

    tryCandidate(0);
  };

  playChunkAt(0);
}

// D2: Multi-Speaker Dialogue Playback (Speaker A -> en-GB, Speaker B -> en-AU, Speaker C -> en-GB distinct voice/pitch, 300ms pause)
export function playDialogueScript(
  script: ReadonlyArray<{ speaker: 'A' | 'B' | 'C'; text: string }>,
  rate = 1.0,
  onComplete?: () => void
): void {
  stopAllAudio();
  const initialSeq = activePlaySeq;

  const playTurn = (idx: number, expectedSeq: number) => {
    if (activePlaySeq !== expectedSeq) return;
    if (idx >= script.length) {
      onComplete?.();
      return;
    }
    const turn = script[idx];
    const accent: 'en-GB' | 'en-AU' = turn.speaker === 'B' ? 'en-AU' : 'en-GB';
    const voiceIndexOffset = turn.speaker === 'C' ? 1 : 0;
    const pitch = turn.speaker === 'C' ? 0.9 : 1.0;

    playPronunciation({
      text: turn.text,
      rate,
      accent,
      voiceIndexOffset,
      pitch,
      onEnd: () => {
        const afterSeq = activePlaySeq;
        if (idx + 1 < script.length) {
          ttsTimer = window.setTimeout(() => {
            playTurn(idx + 1, afterSeq);
          }, 300);
        } else {
          onComplete?.();
        }
      },
    });
  };

  if (script.length > 0) {
    playTurn(0, initialSeq);
  }
}
