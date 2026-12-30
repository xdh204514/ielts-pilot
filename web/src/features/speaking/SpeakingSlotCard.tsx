import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { ClipboardList, Cloud, Sparkles } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { AiEngineBadge } from '../../components/AiEngineBadge';
import { LookupText } from '../../components/LookupText';
import { db, nextMonotonicTimestamp } from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { analyzeSpeakingTranscript } from '../../engine/speakingMetrics';
import {
  getAiCapabilityStatusSnapshot,
  useAiCapabilityStatus,
} from '../../hooks/useAiCapabilityStatus';
import {
  buildSpeakingReviewPromptForClipboard,
  parseDirtySpeakingReviewText,
} from '../../providers/aiCoach';
import { aiGateway, syncAiGatewayTransportWithAuth } from '../../services/aiGateway';
import type {
  AiSpeakingReview,
  LocalAcousticVadMetrics,
  SpeakingTakeRecord,
} from '../../types/pack';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export interface SpeakingSlotDefinition {
  key: string;
  label: string;
  promptText: string;
  hint: string;
  maxSec: number;
}

interface SpeakingSlotCardProps {
  slot: SpeakingSlotDefinition;
  takes: SpeakingTakeRecord[];
  isRecording: boolean;
  anySlotRecording: boolean;
  recSeconds: number;
  isWarningLast10s: boolean;
  liveTranscript: string;
  onStartRecord: () => void;
  onStopRecord: () => void;
  onNotify: (msg: string) => void;
}

function countTranscriptWords(s?: string): number {
  if (!s || !s.trim()) return 0;
  return (s.trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
}

function isMimePlayable(mimeType: string): boolean {
  if (typeof document === 'undefined' || !mimeType) return true;
  const cleanMime = mimeType.split(';')[0];
  const probe = document.createElement('audio');
  if (typeof probe.canPlayType !== 'function') return true;
  return probe.canPlayType(mimeType) !== '' || probe.canPlayType(cleanMime) !== '';
}

const FILLER_SPLIT_RE = /\b(you\s+know|um+|uh+|er+|ah+|like)\b/gi;
const FILLER_EXACT_RE = /^(?:you\s+know|um+|uh+|er+|ah+|like)$/i;

function renderVerbatimWithFillers(text: string): React.ReactNode {
  const parts = text.split(FILLER_SPLIT_RE);
  return parts.map((part, idx) =>
    FILLER_EXACT_RE.test(part) ? (
      <mark
        key={idx}
        data-filler-token="true"
        className="px-1 py-0.5 mx-0.5 rounded bg-amber-200/80 dark:bg-amber-500/30 text-amber-950 dark:text-amber-100 font-semibold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export const SpeakingSlotCard: React.FC<SpeakingSlotCardProps> = ({
  slot,
  takes,
  isRecording,
  anySlotRecording,
  recSeconds,
  isWarningLast10s,
  liveTranscript,
  onStartRecord,
  onStopRecord,
  onNotify,
}) => {
  const sortedAsc = useMemo(
    () => [...takes].sort((a, b) => a.recordedAt - b.recordedAt),
    [takes]
  );
  const firstTake = useMemo(
    () => sortedAsc.find((t) => t.pinned) || sortedAsc[0] || null,
    [sortedAsc]
  );
  const latestTake = sortedAsc.length > 0 ? sortedAsc[sortedAsc.length - 1] : null;
  const hasComparison = Boolean(firstTake && latestTake && firstTake.takeId !== latestTake.takeId);

  const [firstUrl, setFirstUrl] = useState<string | null>(null);
  const [latestUrl, setLatestUrl] = useState<string | null>(null);
  const [loadingRemoteAudio, setLoadingRemoteAudio] = useState(false);
  const [transcriptDraft, setTranscriptDraft] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [showInlineAuthChoice, setShowInlineAuthChoice] = useState(false);
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const [showAngleHint, setShowAngleHint] = useState(false);
  const [dirtyAiInput, setDirtyAiInput] = useState('');

  const aiStatus = useAiCapabilityStatus();
  const cloudLoggedIn = aiStatus.isCloudLoggedIn;

  useEffect(() => {
    setShowAngleHint(false);
    setShowInlineAuthChoice(false);
    setQuickAuthOpen(false);
  }, [slot.key, slot.promptText]);

  useEffect(() => {
    if (aiStatus.isCloudLoggedIn) {
      setShowInlineAuthChoice(false);
    }
  }, [aiStatus.isCloudLoggedIn]);

  const [aiReview, setAiReview] = useState<AiSpeakingReview | null>(
    () => latestTake?.lastReview ?? null
  );
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    setAiReview(latestTake?.lastReview ?? null);
  }, [latestTake?.takeId, latestTake?.lastReview]);

  useEffect(() => {
    let active = true;
    let u1: string | null = null;
    let u2: string | null = null;
    setTranscriptDraft(latestTake?.transcript || '');

    const loadBlobs = async () => {
      try {
        const firstMediaId = firstTake ? firstTake.mediaId || firstTake.takeId : null;
        const latestMediaId = latestTake ? latestTake.mediaId || latestTake.takeId : null;
        const firstAudio = firstMediaId ? await db.audioBlobs.get(firstMediaId) : undefined;
        const latestAudio =
          latestMediaId && latestMediaId !== firstMediaId
            ? await db.audioBlobs.get(latestMediaId)
            : firstAudio;

        let firstBlob: Blob | null = firstAudio?.blob ?? null;
        let latestBlob: Blob | null = latestAudio?.blob ?? null;

        const needFirstRemote = Boolean(
          !firstBlob && firstMediaId && !firstTake?.hasLocalBlob && firstTake?.remoteAudioKey
        );
        const needLatestRemote = Boolean(
          latestMediaId &&
            latestMediaId !== firstMediaId &&
            !latestBlob &&
            !latestTake?.hasLocalBlob &&
            latestTake?.remoteAudioKey
        );

        if (needFirstRemote || needLatestRemote) {
          if (active) setLoadingRemoteAudio(true);
          try {
            const { fetchRemoteAudioBlob } = await import('../../sync/mediaSync');
            if (needFirstRemote && firstMediaId) {
              firstBlob = await fetchRemoteAudioBlob(firstMediaId);
            }
            if (needLatestRemote && latestMediaId) {
              latestBlob = await fetchRemoteAudioBlob(latestMediaId);
            } else if (latestMediaId === firstMediaId) {
              latestBlob = firstBlob;
            }
          } catch {
            // Non-blocking cloud audio fallback
          } finally {
            if (active) setLoadingRemoteAudio(false);
          }
        }

        if (!active) return;
        u1 = firstBlob ? URL.createObjectURL(firstBlob) : null;
        u2 =
          latestBlob && latestMediaId !== firstMediaId
            ? URL.createObjectURL(latestBlob)
            : u1;
        setFirstUrl(u1);
        setLatestUrl(u2);
      } catch {
        if (active) {
          setLoadingRemoteAudio(false);
          setFirstUrl(null);
          setLatestUrl(null);
        }
      }
    };

    void loadBlobs();
    return () => {
      active = false;
      const revoke1 = u1;
      const revoke2 = u2;
      if (revoke1 || revoke2) {
        setTimeout(() => {
          if (revoke1) URL.revokeObjectURL(revoke1);
          if (revoke2 && revoke2 !== revoke1) URL.revokeObjectURL(revoke2);
        }, 1000);
      }
    };
  }, [
    firstTake?.takeId,
    firstTake?.mediaId,
    firstTake?.hasLocalBlob,
    firstTake?.remoteAudioKey,
    latestTake?.takeId,
    latestTake?.mediaId,
    latestTake?.hasLocalBlob,
    latestTake?.remoteAudioKey,
    latestTake?.transcript,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  const persistLatestReview = async (
    review: AiSpeakingReview,
    overrideTranscript?: string
  ) => {
    if (!latestTake) return;
    await db.speakingTakes.update(latestTake.takeId, {
      lastReview: review,
      ...(overrideTranscript ? { transcript: overrideTranscript } : {}),
      vadMetrics: latestTake.vadMetrics,
      updatedAt: nextMonotonicTimestamp(latestTake.updatedAt),
    });
  };

  const handleSaveTranscript = async (val: string) => {
    setTranscriptDraft(val);
    if (!latestTake) return;
    await db.speakingTakes.update(latestTake.takeId, {
      transcript: val.trim() || undefined,
      updatedAt: nextMonotonicTimestamp(latestTake.updatedAt),
    });
  };

  const handleTogglePinLatest = async () => {
    if (!latestTake) return;
    const nextPinned = !latestTake.pinned;
    await db.speakingTakes.update(latestTake.takeId, {
      pinned: nextPinned,
      updatedAt: nextMonotonicTimestamp(latestTake.updatedAt),
    });
    onNotify(nextPinned ? '已钉住该条录音，不会被自动滚动清理' : '已取消钉住');
  };

  const handleCopySpeakingAiPrompt = async () => {
    const textToReview = transcriptDraft.trim();
    if (textToReview.length < 10) {
      onNotify('请先用语音转写或系统键盘听写输入至少一句英文转写文本');
      setShowAiPanel(true);
      return;
    }
    const prompt = buildSpeakingReviewPromptForClipboard({
      partLabel: slot.label,
      promptText: slot.promptText,
      transcript: textToReview,
      durationSec: latestTake?.durationSec,
    });
    await navigator.clipboard.writeText(prompt);
    setShowAiPanel(true);
    onNotify('已复制口语转写诊断指令（不含发音打分）！粘给豆包 / Kimi / DeepSeek 后贴回结果即可。');
  };

  const handleDirectSpeakingReview = async () => {
    if (!latestTake) {
      onNotify('请先录制一段口语回答再请求诊断');
      return;
    }
    const cap = getAiCapabilityStatusSnapshot();
    const cleanDraft = transcriptDraft.trim();
    const mediaId = latestTake.mediaId || latestTake.takeId;
    const audioRec = await db.audioBlobs.get(mediaId);
    const audioBlob = audioRec?.blob;
    const hasAudio = Boolean(audioBlob || latestTake.remoteAudioKey);

    if (!cap.isCloudLoggedIn && cleanDraft.length < 10) {
      onNotify('请先补充英文转写文本再请求诊断');
      return;
    }
    if (cap.isCloudLoggedIn && !hasAudio && cleanDraft.length < 10) {
      onNotify('未找到可分析的录音，请重新录制或补充英文转写文本');
      return;
    }

    const dur = Math.max(1, latestTake.durationSec || 15);
    const fallbackVad: LocalAcousticVadMetrics = {
      totalDurationSec: dur,
      voicedDurationSec: Math.max(1.2, Number((dur * 0.78).toFixed(1))),
      voicedRatio: 0.78,
      pauseCountOver350Ms: Math.max(0, Math.floor(dur / 12)),
      maxPauseMs: 500,
    };

    setShowInlineAuthChoice(false);
    setAiBusy(true);
    try {
      const res = await aiGateway.evaluateSpeaking({
        trackId: latestTake.trackId || 'ielts',
        partLabel: slot.label,
        promptText: slot.promptText,
        vadMetrics: latestTake.vadMetrics || fallbackVad,
        audioBlob,
        mediaId,
        remoteAudioKey: latestTake.remoteAudioKey,
        transcript: cleanDraft || undefined,
      });

      if (res.silenceBlocked) {
        onNotify(res.feedbackZh || '有效发声时长不足，请重新开口录制后再评估。');
        return;
      }

      const verbatim =
        res.verbatimTranscript || res.speakingReview?.verbatimTranscript || undefined;
      const fixes =
        res.pronunciationFixes && res.pronunciationFixes.length > 0
          ? res.pronunciationFixes
          : res.speakingReview?.pronunciationFixes;

      if (res.speakingReview) {
        const mergedReview: AiSpeakingReview = {
          ...res.speakingReview,
          ...(verbatim ? { verbatimTranscript: verbatim } : {}),
          ...(fixes && fixes.length > 0 ? { pronunciationFixes: fixes } : {}),
          upgradedExpressions:
            res.speakingReview.upgradedExpressions?.length
              ? res.speakingReview.upgradedExpressions
              : res.upgradedExpressions || [],
        };
        setAiReview(mergedReview);
        const shouldFillTranscript = Boolean(verbatim && !cleanDraft);
        if (shouldFillTranscript && verbatim) {
          setTranscriptDraft(verbatim);
        }
        await persistLatestReview(
          mergedReview,
          shouldFillTranscript ? verbatim : undefined
        );
        onNotify(
          mergedReview.pronunciationBand || (fixes && fixes.length > 0)
            ? '云端多模态口语诊断完成（含逐词转写与发音纠错），已保存'
            : '口语诊断完成并已保存'
        );
      } else {
        setShowAiPanel(true);
        if (verbatim && !cleanDraft) {
          setTranscriptDraft(verbatim);
          await db.speakingTakes.update(latestTake.takeId, {
            transcript: verbatim,
            updatedAt: nextMonotonicTimestamp(latestTake.updatedAt),
          });
        }
        onNotify(
          res.feedbackZh ||
            '已完成本地声学采样；当前未连上云端/直连模型，可复制指令贴给外部 AI 诊断。'
        );
      }
    } catch (err) {
      onNotify('口语诊断未成功：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setAiBusy(false);
    }
  };

  const durDelta =
    hasComparison && firstTake && latestTake
      ? latestTake.durationSec - firstTake.durationSec
      : 0;
  const firstWords = countTranscriptWords(firstTake?.transcript);
  const latestWords = countTranscriptWords(transcriptDraft || latestTake?.transcript);
  const wordDelta = hasComparison && firstWords > 0 && latestWords > 0 ? latestWords - firstWords : null;
  const localDiagnostics = useMemo(
    () => analyzeSpeakingTranscript(transcriptDraft || latestTake?.transcript || '', latestTake?.durationSec),
    [transcriptDraft, latestTake?.transcript, latestTake?.durationSec]
  );

  return (
    <div
      className={`p-4 rounded-2xl border bg-slate-50/70 dark:bg-slate-950/60 space-y-3 text-xs ${
        isRecording ? 'border-2 border-rose-500' : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-sm">{slot.label}</span>
            <button
              type="button"
              onClick={() => playPronunciation({ text: slot.promptText, rate: 1.0, accent: 'en-GB' })}
              className="px-2.5 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
            >
              🔊 听考官提问
            </button>
            {takes.length > 0 && (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                ✓ 累计录制 {takes.length} 版（保留最近 5 版 + 钉住起点）
              </span>
            )}
          </div>
          <div className="font-semibold text-slate-800 dark:text-slate-200">
            <LookupText text={slot.promptText} />
          </div>
          {slot.hint && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setShowAngleHint((v) => !v)}
                className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline"
              >
                {showAngleHint ? '隐藏思路角度提示 ▲' : '💡 需要思路角度提示？点此展开（默认隐藏防透题）'}
              </button>
              {showAngleHint && (
                <div className="mt-1 p-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-500/25 text-slate-600 dark:text-slate-300">
                  {slot.hint}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {isRecording ? (
            <button
              type="button"
              onClick={onStopRecord}
              className={`px-4 py-2 rounded-xl font-extrabold animate-pulse ${
                isWarningLast10s
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-rose-600 text-white'
              }`}
            >
              ⏹ 停止保存 ({recSeconds}s / {slot.maxSec}s{isWarningLast10s ? ' · 即将到时' : ''})
            </button>
          ) : (
            <button
              type="button"
              disabled={anySlotRecording}
              onClick={onStartRecord}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-extrabold"
            >
              🎙️ {latestTake ? `再录一版 (限 ${slot.maxSec}s)` : `开始录音 (限 ${slot.maxSec}s)`}
            </button>
          )}
        </div>
      </div>

      {isRecording && liveTranscript && (
        <div className="p-2.5 rounded-xl bg-blue-600/8 border border-blue-500/20 font-serif text-slate-700 dark:text-slate-200">
          🎤 实时语音识别：{liveTranscript}
        </div>
      )}

      {/* E4: Side-by-side First Baseline vs Latest Take Players */}
      {latestTake && (
        <div className="space-y-2.5 pt-1">
          {hasComparison && firstTake ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between font-bold text-slate-600 dark:text-slate-300">
                  <span>📌 第一次（起点基线）</span>
                  <span className="font-mono">{firstTake.durationSec}s</span>
                </div>
                {firstUrl && isMimePlayable(firstTake.mimeType) ? (
                  <audio controls src={firstUrl} className="h-8 w-full" />
                ) : loadingRemoteAudio && firstTake.remoteAudioKey ? (
                  <div className="text-blue-600 dark:text-blue-400">☁️ 正在从云端拉取录音...</div>
                ) : (
                  <div className="text-amber-600">该录音（{firstTake.mimeType}）在本设备上无法直接播放</div>
                )}
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-500/40 space-y-1.5">
                <div className="flex items-center justify-between font-bold text-emerald-700 dark:text-emerald-300">
                  <span>🚀 最近一次（第 {takes.length} 版）</span>
                  <span className="font-mono">
                    {latestTake.durationSec}s ({durDelta >= 0 ? `+${durDelta}s` : `${durDelta}s`}
                    {wordDelta !== null ? ` · ${wordDelta >= 0 ? `+${wordDelta}` : wordDelta} 词` : ''})
                  </span>
                </div>
                {latestUrl && isMimePlayable(latestTake.mimeType) ? (
                  <audio controls src={latestUrl} className="h-8 w-full" />
                ) : loadingRemoteAudio && latestTake.remoteAudioKey ? (
                  <div className="text-blue-600 dark:text-blue-400">☁️ 正在从云端拉取录音...</div>
                ) : (
                  <div className="text-amber-600">该录音（{latestTake.mimeType}）在本设备上无法直接播放</div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                📌 第一次录音已自动钉住为起点（{latestTake.durationSec}s）· 再录一版即可并排对比进步！
              </span>
              {latestUrl && isMimePlayable(latestTake.mimeType) ? (
                <audio controls src={latestUrl} className="h-8 w-full max-w-sm" />
              ) : loadingRemoteAudio && latestTake.remoteAudioKey ? (
                <span className="text-blue-600 dark:text-blue-400">☁️ 正在从云端拉取录音...</span>
              ) : (
                <span className="text-amber-600">该录音在本设备上无法直接播放</span>
              )}
            </div>
          )}

          {/* Top-level Primary Multimodal AI Action Bar (Strictly gated behind latestTake!) */}
          <div className="p-3 rounded-xl bg-indigo-500/6 dark:bg-indigo-950/25 border border-indigo-500/20 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                data-speaking-primary-ai-btn="true"
                disabled={aiBusy}
                onClick={() => {
                  const cap = getAiCapabilityStatusSnapshot();
                  const canDirectReview =
                    cap.isCloudLoggedIn ||
                    (cap.byokUnlocked && transcriptDraft.trim().length >= 10);
                  if (canDirectReview) {
                    void handleDirectSpeakingReview();
                  } else {
                    setShowInlineAuthChoice((v) => !v);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors shadow-2xs"
              >
                <Sparkles className="w-4 h-4 stroke-[1.85] shrink-0" aria-hidden="true" />
                <span>
                  {aiBusy
                    ? 'AI 正在听录音一步诊断...'
                    : 'AI 听录音一步诊断（发音纠错 + 逐词转写）'}
                </span>
              </button>

              <AiEngineBadge
                status={aiStatus}
                multimodalHint
                onClickUnlock={() => setQuickAuthOpen(true)}
              />
            </div>

            {showInlineAuthChoice && !aiStatus.isCloudLoggedIn && (
              <div
                data-speaking-inline-auth-choice="true"
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-500/25 space-y-2.5 text-xs"
              >
                <div className="text-slate-600 dark:text-slate-300 leading-5">
                  当前录音已保存在本页（零丢失）。口语原声发音评分与语气词逐词转写需多模态音频模型支持，请选择诊断方式：
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-speaking-quick-login-btn="true"
                    onClick={() => setQuickAuthOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
                  >
                    <Cloud className="w-4 h-4 stroke-[1.85] shrink-0" aria-hidden="true" />
                    <span>10 秒原页登录免 Key 直连官方原声诊断</span>
                  </button>
                  <button
                    type="button"
                    data-speaking-open-manual-panel="true"
                    onClick={() => {
                      setShowInlineAuthChoice(false);
                      setShowAiPanel(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 stroke-[1.85] shrink-0" aria-hidden="true" />
                    <span>手动转写 / 复制去网页 AI 诊断</span>
                  </button>
                </div>
              </div>
            )}

            {aiReview && (
              <div
                data-speaking-ai-review-card="true"
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {aiReview.pronunciationBand && (
                    <span
                      data-pronunciation-band="true"
                      className="px-2 py-0.5 rounded-full bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 font-extrabold tabular-nums"
                    >
                      发音与语调 ({aiReview.pronunciationBand})
                    </span>
                  )}
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    {aiReview.pronunciationNote}
                  </span>
                </div>
                <div className="space-y-1">
                  <div>
                    <strong>1. 流利与连贯 ({aiReview.fluencyAndCoherence.band}):</strong>{' '}
                    {aiReview.fluencyAndCoherence.comment}
                  </div>
                  <div>
                    <strong>2. 词汇资源 ({aiReview.lexicalResource.band}):</strong>{' '}
                    {aiReview.lexicalResource.comment}
                  </div>
                  <div>
                    <strong>3. 语法广度与准确度 ({aiReview.grammaticalRangeAndAccuracy.band}):</strong>{' '}
                    {aiReview.grammaticalRangeAndAccuracy.comment}
                  </div>
                </div>

                {aiReview.verbatimTranscript && (
                  <div
                    data-verbatim-transcript="true"
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 space-y-1"
                  >
                    <div className="font-bold text-slate-700 dark:text-slate-200">
                      🎙️ 含语气词逐词转写
                    </div>
                    <p className="font-serif text-sm leading-6 text-slate-800 dark:text-slate-100">
                      {renderVerbatimWithFillers(aiReview.verbatimTranscript)}
                    </p>
                  </div>
                )}

                {aiReview.pronunciationFixes && aiReview.pronunciationFixes.length > 0 && (
                  <div
                    data-pronunciation-fixes="true"
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-indigo-500/20 space-y-2"
                  >
                    <div className="font-bold text-indigo-700 dark:text-indigo-300">
                      🔊 发音与重音纠错清单
                    </div>
                    <ul className="space-y-1.5">
                      {aiReview.pronunciationFixes.map((fix, idx) => (
                        <li
                          key={`${fix.wordOrPhrase}-${idx}`}
                          className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-0.5"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                              {fix.wordOrPhrase}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                playPronunciation({
                                  text: fix.wordOrPhrase,
                                  rate: 0.9,
                                  accent: 'en-GB',
                                })
                              }
                              className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold hover:border-indigo-500"
                            >
                              🔊 听读音
                            </button>
                            {fix.timestampHint && (
                              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                @{fix.timestampHint}
                              </span>
                            )}
                          </div>
                          <div className="text-rose-700 dark:text-rose-300">
                            问题：{fix.issueZh}
                          </div>
                          <div className="text-emerald-700 dark:text-emerald-300">
                            纠音建议：{fix.tipZh}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiReview.upgradedExpressions && aiReview.upgradedExpressions.length > 0 && (
                  <div
                    data-upgraded-expressions="true"
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-emerald-500/20 space-y-1.5"
                  >
                    <div className="font-bold text-emerald-700 dark:text-emerald-300">
                      ✨ 地道表达升级建议
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {aiReview.upgradedExpressions.map((expr, idx) => (
                        <span
                          key={`${expr.phrase}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/25"
                        >
                          <span className="font-mono font-bold text-slate-900 dark:text-white">
                            {expr.phrase}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{expr.zh}</span>
                          <button
                            type="button"
                            onClick={() =>
                              playPronunciation({
                                text: expr.phrase,
                                rate: 0.95,
                                accent: 'en-GB',
                              })
                            }
                            aria-label={`朗读 ${expr.phrase}`}
                            className="text-emerald-700 dark:text-emerald-300 hover:underline"
                          >
                            🔊
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* E3: Secondary Transcript Editor & Offline Clipboard / JSON Relay */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleTogglePinLatest()}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
              >
                {latestTake.pinned ? '📌 已钉住本版' : '📍 钉住当前版'}
              </button>
              <button
                type="button"
                onClick={() => setShowAiPanel((v) => !v)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
              >
                {showAiPanel ? '收起文字转写与 AI 口语诊断 ▲' : '📝 文字转写与 AI 口语诊断 ▼'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => void handleCopySpeakingAiPrompt()}
              className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              复制口语 AI 诊断指令
            </button>
          </div>

          {showAiPanel && (
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="text-[11px] text-slate-500">
                若浏览器未自动转写，可点开输入框使用 iOS/系统键盘麦克风听写，或手动粘贴口语转写稿（共 {latestWords} 词）：
              </div>
              <textarea
                rows={3}
                value={transcriptDraft}
                onChange={(e) => void handleSaveTranscript(e.target.value)}
                placeholder="录音转写英文文本（优先浏览器语音识别；若设备不支持可手动粘贴或使用 iOS 键盘麦克风听写，文字无法评估发音）..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 font-serif text-base"
              />
              {localDiagnostics.wordCount > 0 && (
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5 text-[11px]">
                  <div className="flex flex-wrap items-center gap-3 font-mono font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    <span>词数：{localDiagnostics.wordCount}</span>
                    {localDiagnostics.wpm !== null && <span>语速：约 {localDiagnostics.wpm} 词/分</span>}
                    <span>填充词：{localDiagnostics.fillerTotal} 次</span>
                  </div>
                  {localDiagnostics.fillersFound.length > 0 && (
                    <div className="text-amber-700 dark:text-amber-300">
                      高频填充词：
                      {localDiagnostics.fillersFound.map((f) => `${f.phrase}×${f.count}`).join(' · ')}
                    </div>
                  )}
                  {localDiagnostics.repeatedContentWords.length > 0 && (
                    <div className="text-slate-600 dark:text-slate-300">
                      重复实词（可尝试同义替换）：
                      {localDiagnostics.repeatedContentWords.map((r) => `${r.word}×${r.count}`).join(' · ')}
                    </div>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-amber-700 dark:text-amber-300 font-bold">
                  {cloudLoggedIn
                    ? '✨ 已开启云端多模态诊断：可直接听录音输出逐词转写与发音纠错 · AI 分数仅供参考'
                    : '⚠️ 基于文字无法评估发音（Pronunciation 不打分）· AI 分数仅供参考，误差可达 ±1 分'}
                </span>
                {(cloudLoggedIn || aiStatus.byokConfigured) && (
                  <button
                    type="button"
                    data-speaking-ai-eval-btn="true"
                    disabled={aiBusy}
                    onClick={() => void handleDirectSpeakingReview()}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold"
                  >
                    {aiBusy
                      ? '诊断中...'
                      : cloudLoggedIn && (latestUrl || latestTake.remoteAudioKey)
                        ? '✨ 云端多模态口语诊断（含逐词转写与发音纠错）'
                        : cloudLoggedIn
                          ? '✨ 云端口语诊断'
                          : '⚡ 直连个人模型诊断（基于转写文字）'}
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={dirtyAiInput}
                  onChange={(e) => setDirtyAiInput(e.target.value)}
                  placeholder="将网页 AI 返回的口语诊断 JSON 粘贴回此处..."
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2 font-mono text-base"
                />
                <button
                  type="button"
                  onClick={() => {
                    try {
                      const parsed = parseDirtySpeakingReviewText(dirtyAiInput);
                      setAiReview(parsed);
                      void persistLatestReview(parsed);
                      setDirtyAiInput('');
                      onNotify('已解析并保存口语三维诊断报告');
                    } catch (err) {
                      onNotify('解析失败：' + (err instanceof Error ? err.message : String(err)));
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold shrink-0"
                >
                  解析诊断
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {quickAuthOpen && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={onNotify}
            onAuthenticated={() => {
              syncAiGatewayTransportWithAuth();
              setShowInlineAuthChoice(false);
            }}
            contextHint="登录后本条口语录音 100% 原页保留，可立即调用官方 gemini-3-flash 原声发音纠错与逐词转写。"
          />
        </Suspense>
      )}
    </div>
  );
};
