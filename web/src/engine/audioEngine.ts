// Safe Audio Playback Engine (V3.2 Anti-Quota-Bomb Compliant)
// 1. If item provides an explicit CORS audioUrl (e.g. https://audio.204514.xyz/...), plays with crossorigin="anonymous"
//    so Workbox caches status:200 cleanly.
// 2. For 1~2 word vocabulary without custom CORS audioUrl, tries standard <audio> dictionary voice WITHOUT crossorigin
//    (browser HTTP disk cache accelerates repeat plays; Workbox never caches status:0 opaque responses!).
// 3. Falls back seamlessly to Web Speech API speechSynthesis (en-GB / en-AU) when offline or for full context sentences.

let sharedAudio: HTMLAudioElement | null = null;

function getAudioElement(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
  }
  return sharedAudio;
}

export function stopAllAudio(): void {
  if (sharedAudio) {
    sharedAudio.pause();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakViaTts(text: string, rate = 1.0, accent: 'en-GB' | 'en-AU' = 'en-GB'): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = accent;
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.lang === accent) ||
    voices.find((v) => v.lang.startsWith('en-GB')) ||
    voices.find((v) => v.lang.startsWith('en'));
  if (preferred) utter.voice = preferred;
  window.speechSynthesis.speak(utter);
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

  const cleanTarget = (text || wordOnly || '').replace(/^\([^)]+\)\s*/, '').trim();
  if (!cleanTarget) return;

  const isShortLexeme = cleanTarget.split(/\s+/).length <= 2 && !/\d/.test(cleanTarget);
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  // Case 1: Explicit CORS R2 audioUrl
  if (audioUrl && isOnline) {
    const audio = getAudioElement();
    audio.crossOrigin = 'anonymous';
    audio.src = audioUrl;
    audio.preservesPitch = true;
    audio.playbackRate = rate;
    audio.onerror = () => speakViaTts(cleanTarget, rate, accent);
    audio.play().catch(() => speakViaTts(cleanTarget, rate, accent));
    return;
  }

  // Case 2: 1~2 word vocabulary online -> real human dictionary pronunciation (no-cors tag, excluded from SW CacheStorage)
  if (isShortLexeme && isOnline) {
    const audio = getAudioElement();
    audio.removeAttribute('crossorigin');
    const typeParam = accent === 'en-GB' ? 1 : 2;
    audio.src = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(cleanTarget)}&type=${typeParam}`;
    audio.preservesPitch = true;
    audio.playbackRate = rate;
    audio.onerror = () => speakViaTts(cleanTarget, rate, accent);
    audio.play().catch(() => speakViaTts(cleanTarget, rate, accent));
    return;
  }

  // Case 3: Full micro-context sentence or offline -> instant local TTS
  speakViaTts(cleanTarget, rate, accent);
}
