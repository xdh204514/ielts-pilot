import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import { useAudioRecorder } from '../../engine/useAudioRecorder';
import { estimateShadowDuration } from './grading';
import type { DrillComponentProps } from './types';

export const ShadowDrill: React.FC<DrillComponentProps<'speaking_short_shadow'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const { targetRecordSec, minRequiredSec } = useMemo(
    () => estimateShadowDuration(drill.shortSentences),
    [drill.shortSentences]
  );

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [finalState, setFinalState] = useState<'idle' | 'solved' | 'no_mic' | 'self_report' | 'too_short'>('idle');
  const attemptsRef = useRef(0);

  const itemKey = `${lessonId}#d${drillIndex}:attempt-${attemptNumber}`;

  useEffect(() => {
    attemptsRef.current = 0;
    setStatusMessage(null);
    setFinalState('idle');
  }, [itemKey]);

  const {
    isRecording: recording,
    remainingSeconds: remainingSec,
    audioUrl: audioBlobUrl,
    startRecording,
    stopRecording,
  } = useAudioRecorder({
    itemKey,
    maxSeconds: targetRecordSec,
    onRecorded: ({ durationSec: durSec }) => {
      const nextAttempts = attemptsRef.current + 1;
      attemptsRef.current = nextAttempts;

      // B3: Require >= 60% of estimated speaking duration at 2.5 words/sec
      if (durSec < minRequiredSec) {
        playErrorThud();
        setFinalState('too_short');
        setStatusMessage(
          `录音仅 ${durSec}s，未达到完整读出短句的最小时长（${minRequiredSec}s），请重录完整句子`
        );
        onResult({
          correct: false,
          attempts: nextAttempts,
          hintsUsed: 0,
          revealed: false,
        });
        return;
      }

      // Pure in-memory transient playback: NEVER write ephemeral shadow-reading takes to IndexedDB!
      playSuccessDing();
      setFinalState('solved');
      setStatusMessage(`✅ 跟读录音已就绪（${durSec}s，仅内存临时回听，不写入本地数据库）`);
      onResult({
        correct: true,
        attempts: nextAttempts,
        hintsUsed: 0,
        revealed: false,
      });
    },
  });

  const handleToggleRecord = async () => {
    if (recording) {
      stopRecording();
      return;
    }
    setStatusMessage(null);
    const started = await startRecording({ maxSeconds: targetRecordSec });
    if (!started) {
      const nextAttempts = attemptsRef.current + 1;
      attemptsRef.current = nextAttempts;
      // B3: Mic permission denied / unavailable -> skipped: 'no_mic' (never silently counted as solved!)
      setFinalState('no_mic');
      setStatusMessage('未授予麦克风权限，本题已记为无麦跳过（不阻塞结算，也不虚增得分）');
      onResult({
        correct: false,
        attempts: nextAttempts,
        hintsUsed: 0,
        revealed: false,
        skipped: 'no_mic',
      });
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-extrabold inline-block">
        微练 {drillIndex + 1} · 自然口语短句跟读开口（至少录满 {minRequiredSec}s）
      </span>
      <div className="text-xs sm:text-sm font-bold">{drill.zhIdea}</div>

      <div className="space-y-2">
        {drill.shortSentences.map((s, idx) => (
          <div
            key={s.en}
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                {idx + 1}. <LookupText text={s.en} />
              </div>
              <div className="text-[11px] text-slate-500">{s.zh}</div>
            </div>
            <button
              type="button"
              onClick={() => playPronunciation({ text: s.en, rate: 0.96, accent: 'en-GB' })}
              className="px-3 py-1.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-bold shrink-0"
            >
              🔊 听示范
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleToggleRecord()}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              recording
                ? remainingSec <= 3
                  ? 'bg-amber-500 text-slate-950 animate-pulse'
                  : 'bg-rose-600 text-white animate-pulse'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
            }`}
          >
            {recording
              ? `⏹ 停止录音（剩余 ${remainingSec}s 自动停止）`
              : `🎙️ 不看稿跟读录 ${targetRecordSec} 秒`}
          </button>

          {finalState !== 'solved' && finalState !== 'self_report' && !recording && (
            <button
              type="button"
              onClick={() => {
                const nextAttempts = attemptsRef.current + 1;
                attemptsRef.current = nextAttempts;
                setFinalState('self_report');
                setStatusMessage('已登记无麦自报跟读（每课最多豁免 1 题分母，其余需实际开口或答题）');
                onResult({
                  correct: false,
                  attempts: nextAttempts,
                  hintsUsed: 0,
                  revealed: false,
                  skipped: 'self_report',
                });
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              不便开麦 · 已出声跟读3遍
            </button>
          )}
        </div>

        {audioBlobUrl && <audio controls src={audioBlobUrl} className="h-8 max-w-[230px]" />}
      </div>

      {statusMessage && (
        <div
          className={`p-2.5 rounded-xl border text-xs font-semibold ${
            finalState === 'solved'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
              : finalState === 'too_short'
                ? 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
          }`}
        >
          {statusMessage}
        </div>
      )}
    </div>
  );
};
