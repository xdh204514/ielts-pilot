// Safe 3-Tier Audio Playback Engine (V6.1 China/Overseas + Electron WebView Bulletproof)
// Root cause solved:
//   - `dict.youdao.com/dictvoice` returns HTTP 200 audio/mpeg ONLY for single dictionary words,
//     and returns HTTP 500 {"msg":"returned null audio"} for ANY 2+ word phrase or sentence!
//   - Embedded Electron/Chromium WebViews often have 0 bound OS voices in `window.speechSynthesis`.
//   - `fanyi.baidu.com/gettts` returns 50ms low-latency British (`lan=uk`) / General (`lan=en`) MP3
//     for full sentences & paragraphs in China WHEN no cross-origin Referer header is sent (`no-referrer`).
//   - Cloudflare Pages Edge Function `/api/tts` provides a zero-cost neural MP3 second tier globally.

let sharedAudio: HTMLAudioElement | null = null;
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
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
  }
}

export function speakViaTts(text: string, rate = 1.0, accent: 'en-GB' | 'en-AU' = 'en-GB'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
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
      const voices = synth.getVoices();
      const preferred =
        voices.find((v) => v.lang === accent) ||
        voices.find((v) => v.lang.startsWith('en-GB')) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) utter.voice = preferred;
      synth.speak(utter);
    } catch {
      // Ignore if host WebView disables OS TTS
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

function buildChunkStreamUrls(chunk: string, accent: 'en-GB' | 'en-AU'): string[] {
  const encoded = encodeURIComponent(chunk);
  const isSingleWord = !/\s/.test(chunk) && /^[a-zA-Z][a-zA-Z'-]{0,34}$/.test(chunk);
  const youdaoType = accent === 'en-GB' ? 1 : 2;
  const baiduLan = accent === 'en-GB' ? 'uk' : 'en';

  const isPagesOrigin =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'ielts.204514.xyz' ||
      window.location.hostname.endsWith('.pages.dev'));
  const edgeTtsUrl = isPagesOrigin
    ? `./api/tts?text=${encoded}&accent=${accent}`
    : `https://ielts.204514.xyz/api/tts?text=${encoded}&accent=${accent}`;

  const baiduUrl = `https://fanyi.baidu.com/gettts?lan=${baiduLan}&text=${encoded}&spd=4&source=web`;

  if (isSingleWord) {
    // Single dictionary word: Youdao human lexicographer recording -> Baidu neural -> Cloudflare Edge TTS
    return [
      `https://dict.youdao.com/dictvoice?audio=${encoded}&type=${youdaoType}`,
      baiduUrl,
      edgeTtsUrl,
    ];
  }

  // Multi-word collocation, example sentence, or paragraph:
  // Never call dict.youdao.com/dictvoice (returns HTTP 500 on multi-word strings!).
  // Tier 1: Baidu UK/EN MP3 (50ms in China with no-referrer) -> Tier 2: Cloudflare Edge Neural MP3
  return [baiduUrl, edgeTtsUrl];
}

export function playPronunciation(params: {
  text: string;
  wordOnly?: string;
  audioUrl?: string;
  rate?: number;
  accent?: 'en-GB' | 'en-AU';
}): void {
  const { text, wordOnly, audioUrl, rate = 1.0, accent = 'en-GB' } = params;
  stopAllAudio();
  const seq = activePlaySeq;

  const cleanTarget = (text || wordOnly || '').replace(/^\([^)]+\)\s*/, '').trim();
  if (!cleanTarget) return;

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  // Case 1: Explicit CORS R2 audioUrl
  if (audioUrl && isOnline) {
    const audio = getAudioElement();
    audio.crossOrigin = 'anonymous';
    audio.src = audioUrl;
    audio.preservesPitch = true;
    audio.playbackRate = rate;
    let failed = false;
    const onFail = () => {
      if (failed || seq !== activePlaySeq) return;
      failed = true;
      playPronunciation({ text: cleanTarget, rate, accent });
    };
    audio.onerror = onFail;
    audio.play().catch((err: unknown) => {
      if ((err as { name?: string })?.name === 'AbortError') return;
      onFail();
    });
    return;
  }

  // Case 2: Online 3-Tier HTML5 <audio> streaming for words, phrases, sentences & paragraphs
  if (isOnline) {
    const chunks = splitIntoPlayableSentences(cleanTarget, 240);
    if (chunks.length === 0) return;
    const audio = getAudioElement();
    audio.removeAttribute('crossorigin');

    const playChunkCandidate = (chunkIdx: number, candidateIdx: number) => {
      if (seq !== activePlaySeq || chunkIdx >= chunks.length) return;
      const chunk = chunks[chunkIdx];
      const candidates = buildChunkStreamUrls(chunk, accent);

      if (candidateIdx >= candidates.length) {
        // All online MP3 streams failed for this chunk -> fall back to Web Speech API
        speakViaTts(chunk, rate, accent);
        return;
      }

      const url = candidates[candidateIdx];
      updateAudioDebug({ lastText: chunk, lastUrl: url, lastStatus: 'loading', duration: 0 });

      let failed = false;
      const advanceToNextCandidate = () => {
        if (failed || seq !== activePlaySeq) return;
        failed = true;
        playChunkCandidate(chunkIdx, candidateIdx + 1);
      };

      audio.onplaying = () => {
        if (seq === activePlaySeq) {
          updateAudioDebug({
            lastText: chunk,
            lastUrl: url,
            lastStatus: 'playing',
            duration: Number.isFinite(audio.duration) ? audio.duration : 0,
          });
        }
      };

      audio.onended = () => {
        if (seq !== activePlaySeq) return;
        updateAudioDebug({
          lastStatus: 'ended',
          duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        });
        if (chunkIdx + 1 < chunks.length) {
          playChunkCandidate(chunkIdx + 1, 0);
        }
      };

      audio.onerror = advanceToNextCandidate;
      audio.src = url;
      audio.preservesPitch = true;
      audio.playbackRate = rate;

      audio.play().catch((err: unknown) => {
        if (seq !== activePlaySeq) return;
        if ((err as { name?: string })?.name === 'AbortError') return;
        advanceToNextCandidate();
      });
    };

    playChunkCandidate(0, 0);
    return;
  }

  // Case 3: Offline fallback -> local Web Speech API
  speakViaTts(cleanTarget, rate, accent);
}
