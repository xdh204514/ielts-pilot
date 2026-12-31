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
let activeUtterance: SpeechSynthesisUtterance | null = null;
let lastCancelAtMs = 0;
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
  activeUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      lastCancelAtMs = Date.now();
    }
  }
}

const FEMALE_VOICE_HINT_RE =
  /female|woman|girl|samantha|victoria|kate|serena|karen|moira|tessa|fiona|susan|hazel|libby|sonia|natasha|aria|jenny|zira|ava|allison/i;
const MALE_VOICE_HINT_RE =
  /male|man|boy|daniel|alex|oliver|arthur|fred|tom|gordon|lee|rishi|ryan|guy|david|mark|james|george|aaron/i;

function normVoiceLang(lang?: string): string {
  return (lang || '').replace(/_/g, '-').toLowerCase();
}

function inferVoiceGender(v: SpeechSynthesisVoice): 'female' | 'male' | 'unknown' {
  const label = `${v.name || ''} ${v.voiceURI || ''}`;
  // Check female first so "female" doesn't match "male"
  if (FEMALE_VOICE_HINT_RE.test(label)) return 'female';
  if (MALE_VOICE_HINT_RE.test(label)) return 'male';
  return 'unknown';
}

export async function waitForSpeechVoices(timeoutMs = 250): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const synth = window.speechSynthesis;
  const initial = synth.getVoices();
  if (initial.length > 0) return initial;

  return await new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (typeof synth.removeEventListener === 'function') {
        try {
          synth.removeEventListener('voiceschanged', onVoicesChanged);
        } catch {
          // Ignore unsupported environments
        }
      }
      resolve(synth.getVoices());
    };
    const onVoicesChanged = () => {
      if (synth.getVoices().length > 0) finish();
    };
    if (typeof synth.addEventListener === 'function') {
      try {
        synth.addEventListener('voiceschanged', onVoicesChanged);
      } catch {
        // Ignore unsupported environments
      }
    }
    window.setTimeout(finish, timeoutMs);
  });
}

export interface DialogueTurnSpec {
  speaker: 'A' | 'B' | 'C';
  text: string;
  ttsText?: string;
  accent?: TtsAccent;
  gender?: 'female' | 'male';
  pauseMs?: number;
}

export interface AssignedDialogueVoice {
  voice?: SpeechSynthesisVoice;
  accent: TtsAccent;
  pitch: number;
}

/**
 * P0-08: Assigns distinct English `SpeechSynthesisVoice` instances + differentiated pitch
 * across Speaker A / B / C so multi-speaker listening dialogues never collapse into 1 voice
 * even on machines without preinstalled `en-AU`.
 */
export function assignDistinctDialogueVoices(
  voices: readonly SpeechSynthesisVoice[],
  script?: readonly Pick<DialogueTurnSpec, 'speaker' | 'accent' | 'gender'>[]
): Record<'A' | 'B' | 'C', AssignedDialogueVoice> {
  const enVoices = voices.filter((v) => normVoiceLang(v.lang).startsWith('en'));
  const hasNativeAu = enVoices.some((v) => normVoiceLang(v.lang).startsWith('en-au'));

  const defaultSpecs: Record<'A' | 'B' | 'C', { accent: TtsAccent; gender: 'female' | 'male'; basePitch: number }> = {
    A: { accent: 'en-GB', gender: 'female', basePitch: 1.0 },
    B: { accent: 'en-AU', gender: 'male', basePitch: hasNativeAu ? 0.96 : 0.9 },
    C: { accent: 'en-US', gender: 'female', basePitch: 1.08 },
  };

  if (script) {
    for (const turn of script) {
      const cur = defaultSpecs[turn.speaker];
      if (turn.accent) cur.accent = turn.accent;
      if (turn.gender) cur.gender = turn.gender;
    }
  }

  const usedUris = new Set<string>();
  const out = {} as Record<'A' | 'B' | 'C', AssignedDialogueVoice>;

  for (const sp of ['A', 'B', 'C'] as const) {
    const pref = defaultSpecs[sp];
    const targetAccent = normVoiceLang(pref.accent);

    let best: SpeechSynthesisVoice | undefined;
    let bestScore = -1;
    for (const v of enVoices) {
      const uri = v.voiceURI || v.name;
      const isUnused = !usedUris.has(uri);
      if (!isUnused && enVoices.length > usedUris.size) continue;
      const vLang = normVoiceLang(v.lang);
      const exactAccent = vLang === targetAccent || vLang.startsWith(`${targetAccent}-`);
      const gbFallback =
        pref.accent === 'en-AU' && (vLang === 'en-gb' || vLang.startsWith('en-gb-'));
      const vg = inferVoiceGender(v);
      const score =
        (isUnused ? 100 : 0) +
        (exactAccent ? 40 : gbFallback ? 20 : 10) +
        (vg === pref.gender ? 15 : vg === 'unknown' ? 5 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = v;
      }
    }

    if (best) {
      usedUris.add(best.voiceURI || best.name);
    }
    out[sp] = {
      voice: best,
      accent: pref.accent,
      pitch: pref.basePitch,
    };
  }

  return out;
}

export function splitIntoPlayableSentences(text: string, maxLen = 200): string[] {
  const normalized = (text || '')
    .replace(/[`*_#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  // Zero regex lookbehind (Safari compatibility rule): use capture group replacement!
  const rawSentences = normalized
    .replace(/([.!?])\s+/g, '$1\n')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const splitLongSegment = (seg: string): string[] => {
    if (seg.length <= maxLen) return [seg];
    const subParts = seg
      .replace(/([,;:])\s+/g, '$1\n')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const out: string[] = [];
    let cur = '';
    for (const part of subParts) {
      if (part.length > maxLen) {
        if (cur) {
          out.push(cur);
          cur = '';
        }
        const words = part.split(' ');
        let wBuf = '';
        for (const w of words) {
          if (!wBuf) wBuf = w;
          else if (wBuf.length + 1 + w.length <= maxLen) wBuf += ` ${w}`;
          else {
            out.push(wBuf);
            wBuf = w;
          }
        }
        if (wBuf) cur = wBuf;
      } else if (!cur) {
        cur = part;
      } else if (cur.length + 1 + part.length <= maxLen) {
        cur += ` ${part}`;
      } else {
        out.push(cur);
        cur = part;
      }
    }
    if (cur) out.push(cur);
    return out;
  };

  const chunks: string[] = [];
  let buf = '';
  for (const s of rawSentences) {
    for (const piece of splitLongSegment(s)) {
      if (!buf) {
        buf = piece;
      } else if (buf.length + 1 + piece.length <= maxLen) {
        buf += ` ${piece}`;
      } else {
        chunks.push(buf);
        buf = piece;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

export function computeDynamicUtteranceWatchdogMs(chunkText: string, rate = 1.0): number {
  const safeRate = Math.max(0.5, Number.isFinite(rate) && rate > 0 ? rate : 1.0);
  return Math.max(8000, Math.ceil((chunkText.length / (11 * safeRate)) * 1000) + 4000);
}

export function speakViaTts(
  text: string,
  rate = 1.0,
  accent: TtsAccent = 'en-GB',
  options?: {
    voice?: SpeechSynthesisVoice;
    voiceIndexOffset?: number;
    pitch?: number;
    onEnd?: () => void;
  }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }
  const chunks = splitIntoPlayableSentences(text, 200);
  if (chunks.length === 0) {
    options?.onEnd?.();
    return;
  }

  updateAudioDebug({ lastText: text, lastUrl: 'speechSynthesis', lastStatus: 'fallback_tts' });
  const synth = window.speechSynthesis;
  const seq = activePlaySeq;
  const wasBusy = synth.speaking || synth.pending;
  if (wasBusy) {
    synth.cancel();
    lastCancelAtMs = Date.now();
  }
  const needsCancelCooldown = wasBusy || Date.now() - lastCancelAtMs < 80;

  const chooseFallbackVoice = (): SpeechSynthesisVoice | undefined => {
    if (options?.voice) return options.voice;
    const targetNorm = normVoiceLang(accent);
    const voices = synth.getVoices();
    const enVoices = voices.filter((v) => normVoiceLang(v.lang).startsWith('en'));
    const exactMatches = enVoices.filter(
      (v) => normVoiceLang(v.lang) === targetNorm || normVoiceLang(v.lang).startsWith(`${targetNorm}-`)
    );
    const gbFallbackMatches =
      accent === 'en-AU' && exactMatches.length === 0
        ? enVoices.filter(
            (v) => normVoiceLang(v.lang) === 'en-gb' || normVoiceLang(v.lang).startsWith('en-gb-')
          )
        : [];
    const offset = options?.voiceIndexOffset ?? 0;
    const pool =
      exactMatches.length > 0
        ? exactMatches
        : gbFallbackMatches.length > 0
          ? gbFallbackMatches
          : enVoices;
    return pool.length > 0 ? pool[offset % pool.length] : undefined;
  };

  const speakChunkAt = (chunkIdx: number) => {
    if (seq !== activePlaySeq) return;
    if (chunkIdx >= chunks.length) {
      activeUtterance = null;
      options?.onEnd?.();
      return;
    }
    const chunk = chunks[chunkIdx];
    try {
      synth.resume();
      const utter = new SpeechSynthesisUtterance(chunk);
      activeUtterance = utter;
      utter.rate = rate;
      if (options?.pitch) utter.pitch = options.pitch;

      const chosen = chooseFallbackVoice();
      const voices = synth.getVoices();
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang || accent;
      } else {
        utter.lang = accent === 'en-AU' && voices.length > 0 ? 'en-GB' : accent;
      }

      let ended = false;
      const finishChunkOnce = () => {
        if (ended) return;
        ended = true;
        if (activeUtterance === utter) {
          activeUtterance = null;
        }
        clearCandidateWatchdog();
        if (seq !== activePlaySeq) return;
        speakChunkAt(chunkIdx + 1);
      };

      clearCandidateWatchdog();
      candidateWatchdogTimer = window.setTimeout(
        finishChunkOnce,
        computeDynamicUtteranceWatchdogMs(chunk, rate)
      );
      utter.onend = finishChunkOnce;
      utter.onerror = finishChunkOnce;
      synth.speak(utter);
    } catch {
      activeUtterance = null;
      options?.onEnd?.();
    }
  };

  if (needsCancelCooldown) {
    ttsTimer = window.setTimeout(() => speakChunkAt(0), 60);
  } else {
    speakChunkAt(0);
  }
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
  voice?: SpeechSynthesisVoice;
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
    voice,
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
    speakViaTts(cleanTarget, rate, accent, { voice, voiceIndexOffset, pitch, onEnd });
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
          playPronunciation({
            text: cleanTarget,
            rate,
            accent,
            voice,
            voiceIndexOffset,
            pitch,
            onEnd,
          });
        }
      }
    );
    return;
  }

  const chunks = splitIntoPlayableSentences(cleanTarget, 200);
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
          voice,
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

export interface PlayDialogueScriptOptions {
  onComplete?: () => void;
  onTurnChange?: (turnIdx: number, total: number) => void;
}

// D2 + V10 P0-08: Multi-Speaker Dialogue Playback (online A->en-GB, B->en-AU, C->en-US; offline distinct voices + pitch)
export function playDialogueScript(
  script: readonly DialogueTurnSpec[],
  rate = 1.0,
  onCompleteOrOptions?: (() => void) | PlayDialogueScriptOptions,
  onTurnChangeArg?: (turnIdx: number, total: number) => void
): void {
  stopAllAudio();
  const initialSeq = activePlaySeq;
  const onComplete =
    typeof onCompleteOrOptions === 'function'
      ? onCompleteOrOptions
      : onCompleteOrOptions?.onComplete;
  const onTurnChange =
    typeof onCompleteOrOptions === 'function'
      ? onTurnChangeArg
      : onCompleteOrOptions?.onTurnChange ?? onTurnChangeArg;

  if (script.length === 0) {
    onComplete?.();
    return;
  }

  const startWithVoices = (voices: readonly SpeechSynthesisVoice[]) => {
    if (activePlaySeq !== initialSeq) return;
    const assigned = assignDistinctDialogueVoices(voices, script);

    const playTurn = (idx: number, expectedSeq: number) => {
      if (activePlaySeq !== expectedSeq) return;
      if (idx >= script.length) {
        onComplete?.();
        return;
      }
      onTurnChange?.(idx, script.length);
      const turn = script[idx];
      const speakerProfile = assigned[turn.speaker];
      const accent: TtsAccent =
        turn.accent ??
        (turn.speaker === 'B' ? 'en-AU' : turn.speaker === 'C' ? 'en-US' : 'en-GB');
      const spokenText = (turn.ttsText || turn.text || '').trim();
      const pauseMs =
        typeof turn.pauseMs === 'number' && Number.isFinite(turn.pauseMs)
          ? Math.max(0, Math.min(3000, turn.pauseMs))
          : 300;

      playPronunciation({
        text: spokenText,
        rate,
        accent,
        voice: speakerProfile?.voice,
        voiceIndexOffset: turn.speaker === 'C' ? 2 : turn.speaker === 'B' ? 1 : 0,
        pitch:
          speakerProfile?.pitch ??
          (turn.speaker === 'B' ? 0.9 : turn.speaker === 'C' ? 1.08 : 1.0),
        onEnd: () => {
          const afterSeq = activePlaySeq;
          if (idx + 1 < script.length) {
            ttsTimer = window.setTimeout(() => {
              playTurn(idx + 1, afterSeq);
            }, pauseMs);
          } else {
            onComplete?.();
          }
        },
      });
    };

    playTurn(0, initialSeq);
  };

  const immediateVoices =
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis.getVoices()
      : [];
  const canWaitVoicesChanged =
    immediateVoices.length === 0 &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis.addEventListener === 'function';

  if (canWaitVoicesChanged) {
    void waitForSpeechVoices(250).then(startWithVoices);
  } else {
    startWithVoices(immediateVoices);
  }
}
