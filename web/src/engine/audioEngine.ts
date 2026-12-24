import {
  buildHealthyTtsCandidates,
  getTtsSourceMode,
  markProviderFailure,
  markProviderSuccess,
  type TtsCandidateSource,
} from './ttsProviders';

let sharedAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activePlaySeq = 0;
let ttsTimer: number | null = null;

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
  return sharedAudio;
}

export function stopAllAudio(): void {
  activePlaySeq++;
  if (ttsTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(ttsTimer);
    ttsTimer = null;
  }
  if (sharedAudio) {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    sharedAudio.onplaying = null;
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
  accent: 'en-GB' | 'en-AU' = 'en-GB',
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
      utter.lang = accent;
      utter.rate = rate;
      if (options?.pitch) utter.pitch = options.pitch;
      const voices = synth.getVoices();
      const enVoices = voices.filter((v) => v.lang.startsWith('en'));
      const exactMatches = enVoices.filter((v) => v.lang === accent);
      const offset = options?.voiceIndexOffset ?? 0;
      const chosen =
        exactMatches.length > 0
          ? exactMatches[offset % exactMatches.length]
          : enVoices.length > 0
            ? enVoices[offset % enVoices.length]
            : undefined;
      if (chosen) utter.voice = chosen;
      utter.onend = () => options?.onEnd?.();
      utter.onerror = () => options?.onEnd?.();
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

  const rawSentences = normalized.split(/(?<=[.!?])\s+/);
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
  try {
    const resp = await fetch(url, { mode: 'cors' });
    if (seq !== activePlaySeq) return;
    if (!resp.ok) {
      onFail();
      return;
    }
    const blob = await resp.blob();
    if (seq !== activePlaySeq) return;
    if (blob.size < 128) {
      onFail();
      return;
    }
    revokeActiveObjectUrl();
    const objUrl = URL.createObjectURL(blob);
    activeObjectUrl = objUrl;

    const audio = getAudioElement();
    audio.removeAttribute('crossorigin');
    audio.onplaying = () => {
      if (seq === activePlaySeq) {
        updateAudioDebug({
          lastUrl: url,
          lastStatus: 'playing',
          duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        });
      }
    };
    audio.onended = () => {
      if (seq !== activePlaySeq) return;
      revokeActiveObjectUrl();
      updateAudioDebug({ lastStatus: 'ended' });
      onSuccessEnd();
    };
    audio.onerror = () => {
      if (seq !== activePlaySeq) return;
      revokeActiveObjectUrl();
      onFail();
    };
    audio.src = objUrl;
    audio.preservesPitch = true;
    audio.playbackRate = rate;
    await audio.play();
  } catch (err) {
    if (seq !== activePlaySeq) return;
    if ((err as { name?: string })?.name === 'AbortError') return;
    onFail();
  }
}

export function playPronunciation(params: {
  text: string;
  wordOnly?: string;
  audioUrl?: string;
  rate?: number;
  accent?: 'en-GB' | 'en-AU';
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

      // Opaque stream (Youdao / Baidu)
      const audio = getAudioElement();
      audio.removeAttribute('crossorigin');
      let settled = false;
      const failOnce = () => {
        if (settled || seq !== activePlaySeq) return;
        settled = true;
        markProviderFailure(cand.providerId);
        tryCandidate(candIdx + 1);
      };

      audio.onplaying = () => {
        if (seq === activePlaySeq) {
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
        updateAudioDebug({ lastStatus: 'ended' });
        playChunkAt(chunkIdx + 1);
      };
      audio.onerror = failOnce;
      audio.src = cand.url;
      audio.preservesPitch = true;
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
  const seq = activePlaySeq;

  const playTurn = (idx: number) => {
    if (seq !== activePlaySeq) return;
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
        // Note: playPronunciation increments activePlaySeq on entry, so capture current activePlaySeq
        const afterSeq = activePlaySeq;
        if (idx + 1 < script.length) {
          ttsTimer = window.setTimeout(() => {
            if (activePlaySeq === afterSeq) {
              playTurn(idx + 1);
            }
          }, 300);
        } else {
          onComplete?.();
        }
      },
    });
  };

  if (script.length > 0) {
    playTurn(0);
  }
}
