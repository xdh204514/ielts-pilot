import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Cloud,
  FileText,
  History,
  Lightbulb,
  Mic,
  Pin,
  Radio,
  Sparkles,
  Square,
  Volume2,
  Zap,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { AiEngineBadge } from '../../components/AiEngineBadge';
import { HydraulicCollapse, useLazyModalMount } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { addOrGetFsrsCard, buildClozePattern, db, nextMonotonicTimestamp } from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { playSuccessDing } from '../../engine/soundEffects';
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
        className="px-1 py-0.5 mx-0.5 rounded-sm bg-[var(--status-warning)]/18 text-[var(--status-warning)] font-medium"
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
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);
  const [showAngleHint, setShowAngleHint] = useState(false);
  const [dirtyAiInput, setDirtyAiInput] = useState('');
  const [enrolledUpgrades, setEnrolledUpgrades] = useState<Set<string>>(() => new Set());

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
      className={`py-4 space-y-3.5 text-xs sm:text-sm transition-opacity duration-200 ${
        isRecording
          ? 'border-l-2 border-[var(--status-danger)] pl-4'
          : anySlotRecording
            ? 'opacity-45 pointer-events-none'
            : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-sm text-[var(--ink-primary)]">{slot.label}</span>
            <button
              type="button"
              onClick={() => playPronunciation({ text: slot.promptText, rate: 1.0, accent: 'en-GB' })}
              className="btn-editorial-secondary min-h-[32px] px-2.5 py-1 text-xs inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
              <span>听考官提问</span>
            </button>
            {takes.length > 0 && (
              <span className="text-xs text-[var(--status-success)] font-medium inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>累计录制 {takes.length} 版（保留最近 5 版 + 钉住起点）</span>
              </span>
            )}
          </div>
          <div className="font-editorial-serif text-[16.5px] leading-[1.68] text-[var(--ink-primary)]">
            <LookupText text={slot.promptText} />
          </div>
          {slot.hint && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setShowAngleHint((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-text)] hover:underline"
              >
                <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>
                  {showAngleHint ? '隐藏思路角度提示' : '查看思路角度提示'}
                </span>
                {showAngleHint ? (
                  <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
              </button>
              <HydraulicCollapse open={showAngleHint} itemKey={`${slot.key}:hint`}>
                <div className="mt-1.5 border-l-2 border-[var(--status-warning)] pl-3 py-0.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
                  {slot.hint}
                </div>
              </HydraulicCollapse>
            </div>
          )}
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {isRecording ? (
            <button
              type="button"
              onClick={onStopRecord}
              className={`min-h-[44px] px-5 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 tabular-nums ${
                isWarningLast10s
                  ? 'bg-[var(--status-warning)] text-white'
                  : 'bg-[var(--status-danger)] text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" aria-hidden="true" />
              <Square className="w-3.5 h-3.5 stroke-[1.75] fill-current" aria-hidden="true" />
              <span>
                停止保存 ({recSeconds}s / {slot.maxSec}s{isWarningLast10s ? ' · 即将到时' : ''})
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={anySlotRecording}
              onClick={onStartRecord}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
            >
              <Mic className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>
                {latestTake ? `再录一版 (限 ${slot.maxSec}s)` : `开始录音 (限 ${slot.maxSec}s)`}
              </span>
            </button>
          )}
        </div>
      </div>

      {isRecording && liveTranscript && (
        <div className="border-l-2 border-[var(--brand-text)] pl-3.5 py-1 space-y-0.5">
          <div className="text-xs font-medium text-[var(--ink-muted)] inline-flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-danger)]" aria-hidden="true" />
            <span>实时语音识别</span>
          </div>
          <div className="font-editorial-serif text-[16px] leading-[1.68] text-[var(--ink-primary)]">
            {liveTranscript}
          </div>
        </div>
      )}

      {/* E4: Side-by-side First Baseline vs Latest Take Players */}
      {latestTake && (
        <div className="space-y-3.5 pt-2">
          {hasComparison && firstTake ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:divide-x md:divide-[var(--border-hairline)] py-3 border-y border-[var(--border-hairline)]">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Pin className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>第一次（起点基线）</span>
                  </span>
                  <span className="font-mono tabular-nums">{firstTake.durationSec}s</span>
                </div>
                {firstUrl && isMimePlayable(firstTake.mimeType) ? (
                  <audio controls src={firstUrl} className="h-9 w-full" />
                ) : loadingRemoteAudio && firstTake.remoteAudioKey ? (
                  <div className="text-xs text-[var(--brand-text)] inline-flex items-center gap-1.5">
                    <Cloud className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>正在从云端拉取录音...</span>
                  </div>
                ) : (
                  <div className="text-xs text-[var(--status-warning)]">
                    该录音（{firstTake.mimeType}）在本设备上无法直接播放
                  </div>
                )}
              </div>

              <div className="space-y-2 md:pl-4 pt-3 md:pt-0 border-t md:border-t-0 border-[var(--border-hairline)]">
                <div className="flex items-center justify-between text-xs font-medium text-[var(--status-success)]">
                  <span className="inline-flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>最近一次（第 {takes.length} 版）</span>
                  </span>
                  <span className="font-mono tabular-nums">
                    {latestTake.durationSec}s ({durDelta >= 0 ? `+${durDelta}s` : `${durDelta}s`}
                    {wordDelta !== null ? ` · ${wordDelta >= 0 ? `+${wordDelta}` : wordDelta} 词` : ''})
                  </span>
                </div>
                {latestUrl && isMimePlayable(latestTake.mimeType) ? (
                  <audio controls src={latestUrl} className="h-9 w-full" />
                ) : loadingRemoteAudio && latestTake.remoteAudioKey ? (
                  <div className="text-xs text-[var(--brand-text)] inline-flex items-center gap-1.5">
                    <Cloud className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>正在从云端拉取录音...</span>
                  </div>
                ) : (
                  <div className="text-xs text-[var(--status-warning)]">
                    该录音（{latestTake.mimeType}）在本设备上无法直接播放
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-3 border-y border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <span className="font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
                <Pin className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                <span>
                  第一次录音已自动钉住为起点（{latestTake.durationSec}s）· 再录一版即可并排对比进步
                </span>
              </span>
              {latestUrl && isMimePlayable(latestTake.mimeType) ? (
                <audio controls src={latestUrl} className="h-9 w-full max-w-sm" />
              ) : loadingRemoteAudio && latestTake.remoteAudioKey ? (
                <span className="text-[var(--brand-text)] inline-flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>正在从云端拉取录音...</span>
                </span>
              ) : (
                <span className="text-[var(--status-warning)]">该录音在本设备上无法直接播放</span>
              )}
            </div>
          )}

          {/* Top-level Primary Multimodal AI Action Bar (Strictly gated behind latestTake!) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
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
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white text-xs sm:text-sm font-medium transition"
              >
                <Sparkles className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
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

            <HydraulicCollapse
              open={showInlineAuthChoice && !aiStatus.isCloudLoggedIn}
              itemKey={`${slot.key}:authchoice`}
            >
              <div
                data-speaking-inline-auth-choice="true"
                className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2.5 text-xs"
              >
                <div className="text-[var(--ink-secondary)] leading-relaxed">
                  当前录音已保存在本页（零丢失）。口语原声发音评分与语气词逐词转写需多模态音频模型支持，请选择诊断方式：
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-speaking-quick-login-btn="true"
                    onClick={() => setQuickAuthOpen(true)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition"
                  >
                    <Cloud className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>10 秒原页登录免 Key 直连官方原声诊断</span>
                  </button>
                  <button
                    type="button"
                    data-speaking-open-manual-panel="true"
                    onClick={() => {
                      setShowInlineAuthChoice(false);
                      setShowAiPanel(true);
                    }}
                    className="btn-editorial-secondary min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                  >
                    <ClipboardList className="w-4 h-4 stroke-[1.75] shrink-0 text-[var(--ink-secondary)]" aria-hidden="true" />
                    <span>手动转写 / 复制去网页 AI 诊断</span>
                  </button>
                </div>
              </div>
            </HydraulicCollapse>

            {aiReview && (
              <div
                data-speaking-ai-review-card="true"
                className="pt-3 border-t border-[var(--border-hairline)] space-y-3.5 text-xs sm:text-sm"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-xs">
                  <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium">
                    FC · {aiReview.fluencyAndCoherence.band}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium">
                    LR · {aiReview.lexicalResource.band}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium">
                    GRA · {aiReview.grammaticalRangeAndAccuracy.band}
                  </span>
                  {aiReview.pronunciationBand && (
                    <span
                      data-pronunciation-band="true"
                      className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] font-medium"
                    >
                      Pron · 发音与语调 ({aiReview.pronunciationBand})
                    </span>
                  )}
                </div>
                {aiReview.pronunciationNote && (
                  <div className="text-xs font-medium text-[var(--ink-secondary)]">
                    {aiReview.pronunciationNote}
                  </div>
                )}
                <div className="space-y-2 text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                  <div className="border-l-2 border-[var(--brand-text)] pl-3.5">
                    <strong className="font-semibold text-[var(--ink-primary)]">
                      1. 流利与连贯 ({aiReview.fluencyAndCoherence.band}):
                    </strong>{' '}
                    {aiReview.fluencyAndCoherence.comment}
                  </div>
                  <div className="border-l-2 border-[var(--brand-text)] pl-3.5">
                    <strong className="font-semibold text-[var(--ink-primary)]">
                      2. 词汇资源 ({aiReview.lexicalResource.band}):
                    </strong>{' '}
                    {aiReview.lexicalResource.comment}
                  </div>
                  <div className="border-l-2 border-[var(--brand-text)] pl-3.5">
                    <strong className="font-semibold text-[var(--ink-primary)]">
                      3. 语法广度与准确度 ({aiReview.grammaticalRangeAndAccuracy.band}):
                    </strong>{' '}
                    {aiReview.grammaticalRangeAndAccuracy.comment}
                  </div>
                </div>

                {aiReview.verbatimTranscript && (
                  <div
                    data-verbatim-transcript="true"
                    className="border-l-2 border-[var(--brand-text)] pl-4 py-0.5 space-y-1"
                  >
                    <div className="text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>含语气词逐词转写</span>
                    </div>
                    <p className="font-editorial-serif text-[16px] leading-[1.72] text-[var(--ink-primary)]">
                      {renderVerbatimWithFillers(aiReview.verbatimTranscript)}
                    </p>
                  </div>
                )}

                {aiReview.pronunciationFixes && aiReview.pronunciationFixes.length > 0 && (
                  <div
                    data-pronunciation-fixes="true"
                    className="pt-2 border-t border-[var(--border-hairline)] space-y-2"
                  >
                    <div className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                      <span>发音与重音纠错清单</span>
                    </div>
                    <ul className="divide-y divide-[var(--border-hairline)]">
                      {aiReview.pronunciationFixes.map((fix, idx) => (
                        <li
                          key={`${fix.wordOrPhrase}-${idx}`}
                          className="py-2.5 first:pt-1 last:pb-0 space-y-1 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-editorial-serif text-[16px] font-medium text-[var(--ink-primary)]">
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
                              className="btn-editorial-secondary min-h-[38px] px-3 py-1 text-xs inline-flex items-center gap-1"
                            >
                              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              <span>听读音</span>
                            </button>
                            {fix.timestampHint && (
                              <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                                @{fix.timestampHint}
                              </span>
                            )}
                          </div>
                          <div className="text-[var(--status-danger)]">
                            问题：{fix.issueZh}
                          </div>
                          <div className="text-[var(--status-success)]">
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
                    className="pt-2 border-t border-[var(--border-hairline)] space-y-2"
                  >
                    <div className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                      <span>地道表达升级建议</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {aiReview.upgradedExpressions.map((expr, idx) => {
                        const enrolled = enrolledUpgrades.has(expr.phrase);
                        return (
                          <span
                            key={`${expr.phrase}-${idx}`}
                            className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/65 text-xs"
                          >
                            <span className="font-editorial-serif text-[15.5px] font-medium text-[var(--ink-primary)]">
                              {expr.phrase}
                            </span>
                            <span className="text-[var(--ink-secondary)]">{expr.zh}</span>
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
                              title={`朗读 ${expr.phrase}`}
                              className="min-h-[38px] min-w-[38px] px-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--brand-text)] inline-flex items-center justify-center transition-colors"
                            >
                              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={enrolled}
                              onClick={() => {
                                const itemId = `speak_upgrade:${expr.phrase
                                  .toLowerCase()
                                  .replace(/[^a-z0-9]+/g, '_')}`;
                                void addOrGetFsrsCard({
                                  itemId,
                                  source: `口语诊断升级表达 · ${slot.label.split(' ')[0]}`,
                                  cardType: 'colloc',
                                  snapshot: {
                                    word: expr.phrase,
                                    cardKind: 'writing_collocation',
                                    prompt: expr.zh,
                                    answers: [expr.phrase],
                                    clozePattern: buildClozePattern(expr.phrase),
                                    detail: `${slot.promptText.slice(0, 80)} · ${expr.phrase}（${expr.zh}）`,
                                  },
                                }).then(() => {
                                  setEnrolledUpgrades((prev) => new Set(prev).add(expr.phrase));
                                  playSuccessDing();
                                  onNotify(`已收录口语表达「${expr.phrase}」至复习库`);
                                });
                              }}
                              className="min-h-[38px] px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1 disabled:opacity-60 transition-colors"
                            >
                              {enrolled ? (
                                <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              ) : (
                                <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              )}
                              <span>{enrolled ? '已收录' : '+ 收录'}</span>
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* E3: Secondary Transcript Editor & Offline Clipboard / JSON Relay */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleTogglePinLatest()}
                className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Pin className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>{latestTake.pinned ? '已钉住本版' : '钉住当前版'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAiPanel((v) => !v)}
                className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>
                  {showAiPanel ? '收起文字转写与 AI 口语诊断' : '文字转写与 AI 口语诊断'}
                </span>
                {showAiPanel ? (
                  <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
              </button>
            </div>
            <button
              type="button"
              onClick={() => void handleCopySpeakingAiPrompt()}
              className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 text-xs"
            >
              复制口语 AI 诊断指令
            </button>
          </div>

          <HydraulicCollapse open={showAiPanel} itemKey={`${slot.key}:aipanel`}>
            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
              <div className="text-xs text-[var(--ink-muted)]">
                若浏览器未自动转写，可点开输入框使用 iOS/系统键盘麦克风听写，或手动粘贴口语转写稿（共 {latestWords} 词）：
              </div>
              <textarea
                rows={3}
                value={transcriptDraft}
                onChange={(e) => void handleSaveTranscript(e.target.value)}
                placeholder="录音转写英文文本（优先浏览器语音识别；若设备不支持可手动粘贴或使用 iOS 键盘麦克风听写，文字无法评估发音）..."
                className="w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-3 font-editorial-serif text-[16px] leading-[1.7] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)] transition"
              />
              {localDiagnostics.wordCount > 0 && (
                <div className="border-l-2 border-[var(--border-strong)] pl-3.5 py-0.5 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center gap-3 font-mono font-medium text-[var(--ink-primary)] tabular-nums">
                    <span>词数：{localDiagnostics.wordCount}</span>
                    {localDiagnostics.wpm !== null && (
                      <span>语速：约 {localDiagnostics.wpm} 词/分</span>
                    )}
                    <span>填充词：{localDiagnostics.fillerTotal} 次</span>
                  </div>
                  {localDiagnostics.fillersFound.length > 0 && (
                    <div className="text-[var(--status-warning)]">
                      高频填充词：
                      {localDiagnostics.fillersFound.map((f) => `${f.phrase}×${f.count}`).join(' · ')}
                    </div>
                  )}
                  {localDiagnostics.repeatedContentWords.length > 0 && (
                    <div className="text-[var(--ink-secondary)]">
                      重复实词（可尝试同义替换）：
                      {localDiagnostics.repeatedContentWords
                        .map((r) => `${r.word}×${r.count}`)
                        .join(' · ')}
                    </div>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5">
                  {cloudLoggedIn ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                      <span>
                        已开启云端多模态诊断：可直接听录音输出逐词转写与发音纠错 · AI 分数仅供参考
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-warning)] shrink-0" aria-hidden="true" />
                      <span>
                        基于文字无法评估发音（Pronunciation 不打分）· AI 分数仅供参考，误差可达 ±1 分
                      </span>
                    </>
                  )}
                </span>
                {(cloudLoggedIn || aiStatus.byokConfigured) && (
                  <button
                    type="button"
                    data-speaking-ai-eval-btn="true"
                    disabled={aiBusy}
                    onClick={() => void handleDirectSpeakingReview()}
                    className="min-h-[38px] px-4 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white text-xs font-medium inline-flex items-center gap-1.5 transition"
                  >
                    {cloudLoggedIn ? (
                      <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                    <span>
                      {aiBusy
                        ? '诊断中...'
                        : cloudLoggedIn && (latestUrl || latestTake.remoteAudioKey)
                          ? '云端多模态口语诊断（含逐词转写与发音纠错）'
                          : cloudLoggedIn
                            ? '云端口语诊断'
                            : '直连个人模型诊断（基于转写文字）'}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={dirtyAiInput}
                  onChange={(e) => setDirtyAiInput(e.target.value)}
                  placeholder="将网页 AI 返回的口语诊断 JSON 粘贴回此处..."
                  className="flex-1 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-2.5 font-mono text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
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
                  className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium shrink-0 transition"
                >
                  解析诊断
                </button>
              </div>
            </div>
          </HydraulicCollapse>
        </div>
      )}

      {quickAuthMounted && (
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
