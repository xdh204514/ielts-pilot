// Safe Audio Playback Engine (V5.4 Multi-Sentence Streaming & WebView-Safe)
// 1. Explicit CORS audioUrl (e.g. https://audio.204514.xyz/...): plays with crossorigin="anonymous".
// 2. Online vocabulary AND full example sentences / micro-reading paragraphs:
//    Splits text into <=200-char sentence chunks and streams via HTML5 <audio> (no-cors tag, excluded from SW CacheStorage).
//    This works reliably even inside embedded Chromium/Electron WebViews where window.speechSynthesis has 0 OS voices!
// 3. Offline fallback: Web Speech API speechSynthesis with Chromium cancel()-race & paused-queue workarounds.

let sharedAudio: HTMLAudioElement | null = null;
let activePlaySeq = 0;
let ttsTimer: number | null = null;

function getAudioElement(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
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

  // Avoid Chromium bug where synchronous cancel() immediately cancels the next speak() call
  if (wasBusy) {
    ttsTimer = window.setTimeout(startSpeak, 60);
  } else {
    startSpeak();
  }
}

function splitIntoPlayableSentences(text: string, maxLen = 200): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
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
    audio.onerror = () => {
      if (seq === activePlaySeq) speakViaTts(cleanTarget, rate, accent);
    };
    audio.play().catch(() => {
      if (seq === activePlaySeq) speakViaTts(cleanTarget, rate, accent);
    });
    return;
  }

  // Case 2: Online HTML5 <audio> streaming for BOTH vocabulary AND full sentences/paragraphs!
  if (isOnline) {
    const chunks = splitIntoPlayableSentences(cleanTarget, 200);
    const typeParam = accent === 'en-GB' ? 1 : 2;
    const audio = getAudioElement();
    audio.removeAttribute('crossorigin');

    const playChunkAt = (idx: number) => {
      if (seq !== activePlaySeq || idx >= chunks.length) return;
      const chunk = chunks[idx];
      audio.src = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(chunk)}&le=eng&type=${typeParam}`;
      audio.preservesPitch = true;
      audio.playbackRate = rate;
      audio.onended = () => {
        if (seq === activePlaySeq && idx + 1 < chunks.length) {
          playChunkAt(idx + 1);
        }
      };
      audio.onerror = () => {
        if (seq === activePlaySeq) speakViaTts(cleanTarget, rate, accent);
      };
      audio.play().catch(() => {
        if (seq === activePlaySeq) speakViaTts(cleanTarget, rate, accent);
      });
    };

    playChunkAt(0);
    return;
  }

  // Case 3: Offline fallback -> local Web Speech API
  speakViaTts(cleanTarget, rate, accent);
}
