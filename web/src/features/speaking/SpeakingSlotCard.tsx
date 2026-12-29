import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { db, nextMonotonicTimestamp } from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { analyzeSpeakingTranscript } from '../../engine/speakingMetrics';
import {
  buildSpeakingReviewPromptForClipboard,
  isByokConfigured,
  parseDirtySpeakingReviewText,
  runDirectApiSpeakingReview,
} from '../../providers/aiCoach';
import type { AiSpeakingReview, SpeakingTakeRecord } from '../../types/pack';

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
  const [transcriptDraft, setTranscriptDraft] = useState('');
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [showAngleHint, setShowAngleHint] = useState(false);
  const [dirtyAiInput, setDirtyAiInput] = useState('');

  useEffect(() => {
    setShowAngleHint(false);
  }, [slot.key, slot.promptText]);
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

        if (!active) return;
        u1 = firstAudio?.blob ? URL.createObjectURL(firstAudio.blob) : null;
        u2 =
          latestAudio?.blob && latestMediaId !== firstMediaId
            ? URL.createObjectURL(latestAudio.blob)
            : u1;
        setFirstUrl(u1);
        setLatestUrl(u2);
      } catch {
        if (active) {
          setFirstUrl(null);
          setLatestUrl(null);
        }
      }
    };

    void loadBlobs();
    return () => {
      active = false;
      if (u1) URL.revokeObjectURL(u1);
      if (u2 && u2 !== u1) URL.revokeObjectURL(u2);
    };
  }, [
    firstTake?.takeId,
    firstTake?.mediaId,
    firstTake?.hasLocalBlob,
    latestTake?.takeId,
    latestTake?.mediaId,
    latestTake?.hasLocalBlob,
    latestTake?.transcript,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  const persistLatestReview = async (review: AiSpeakingReview) => {
    if (!latestTake) return;
    await db.speakingTakes.update(latestTake.takeId, {
      lastReview: review,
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
    if (transcriptDraft.trim().length < 10) {
      onNotify('请先补充英文转写文本再请求诊断');
      return;
    }
    setAiBusy(true);
    try {
      const res = await runDirectApiSpeakingReview({
        partLabel: slot.label,
        promptText: slot.promptText,
        transcript: transcriptDraft,
        durationSec: latestTake?.durationSec,
      });
      setAiReview(res);
      await persistLatestReview(res);
      onNotify('口语转写三维诊断完成并已保存');
    } catch (err) {
      onNotify('直连诊断未成功：' + (err instanceof Error ? err.message : String(err)));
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
              ) : (
                <span className="text-amber-600">该录音在本设备上无法直接播放</span>
              )}
            </div>
          )}

          {/* E3: Transcript editor & AI Speaking Relay */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleTogglePinLatest()}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold"
              >
                {latestTake.pinned ? '📌 已钉住本版' : '📍 钉住当前版'}
              </button>
              <button
                type="button"
                onClick={() => setShowAiPanel((v) => !v)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold"
              >
                {showAiPanel ? '收起文字转写与 AI 诊断 ▲' : '📝 文字转写与 AI 口语诊断 ▼'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => void handleCopySpeakingAiPrompt()}
              className="px-3 py-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-extrabold"
            >
              📋 复制口语 AI 诊断指令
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
                  <div className="flex flex-wrap items-center gap-3 font-mono font-bold text-slate-700 dark:text-slate-200">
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
                  ⚠️ 基于文字无法评估发音（Pronunciation 不打分）· AI 分数仅供参考，误差可达 ±1 分
                </span>
                {isByokConfigured() && (
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={() => void handleDirectSpeakingReview()}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold"
                  >
                    {aiBusy ? '诊断中...' : '⚡ 直连个人模型诊断'}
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

              {aiReview && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="font-bold text-amber-600">{aiReview.pronunciationNote}</div>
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
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
