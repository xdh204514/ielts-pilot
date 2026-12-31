import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Mic, Square, Volume2 } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { analyzeAudioBlobVad } from '../../engine/acousticVad';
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
  deboxed = false,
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
    onRecorded: ({ blob, durationSec: durSec, vadMetrics }) => {
      void (async () => {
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

        const analyzedVad = await analyzeAudioBlobVad(blob, {
          fallbackMetrics: vadMetrics,
          fallbackDurationSec: durSec,
        });
        if (analyzedVad.voicedRatio < 0.25) {
          playErrorThud();
          setFinalState('too_short');
          setStatusMessage(
            `检测到录音发声占比仅 ${Math.round(
              analyzedVad.voicedRatio * 100
            )}%（低于 25% 有效开口阈值），请出声朗读后重录，或点击无麦跳过`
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
        setStatusMessage(`跟读录音已就绪（${durSec}s，仅内存临时回听，不写入本地数据库）`);
        onResult({
          correct: true,
          attempts: nextAttempts,
          hintsUsed: 0,
          revealed: false,
        });
      })();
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

  const outerCls = deboxed
    ? 'space-y-5'
    : 'p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] space-y-5';

  return (
    <div className={outerCls}>
      <div>
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · 自然口语短句跟读开口（至少录满 {minRequiredSec}s）
        </span>
      </div>
      <div className="text-[15px] sm:text-[16px] font-medium text-[var(--ink-primary)] leading-relaxed">
        {drill.zhIdea}
      </div>

      <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {drill.shortSentences.map((s, idx) => (
          <div
            key={s.en}
            className="py-3.5 flex items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0">
              <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.68] text-[var(--ink-primary)]">
                <span className="font-sans text-xs text-[var(--ink-muted)] mr-1.5">{idx + 1}.</span>
                <LookupText text={s.en} />
              </div>
              <div className="text-xs text-[var(--ink-secondary)] leading-relaxed">{s.zh}</div>
            </div>
            <button
              type="button"
              onClick={() => playPronunciation({ text: s.en, rate: 0.96, accent: 'en-GB' })}
              className="min-h-[42px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 shrink-0 transition"
            >
              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>听示范</span>
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleToggleRecord()}
            className={`min-h-[44px] px-5 py-2.5 rounded-[10px] text-sm font-medium inline-flex items-center gap-2 tabular-nums transition ${
              recording
                ? remainingSec <= 3
                  ? 'bg-[var(--status-warning)] text-white'
                  : 'bg-[var(--status-danger)] text-white'
                : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
            }`}
          >
            {recording ? (
              <>
                <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" aria-hidden="true" />
                <Square className="w-3.5 h-3.5 stroke-[1.75] fill-current" aria-hidden="true" />
                <span>停止录音（剩余 {remainingSec}s 自动停止）</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>不看稿跟读录 {targetRecordSec} 秒</span>
              </>
            )}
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
              className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--ink-secondary)] transition"
            >
              不便开麦 · 已出声跟读3遍
            </button>
          )}
        </div>

        {audioBlobUrl && <audio controls src={audioBlobUrl} className="h-9 max-w-[240px]" />}
      </div>

      <HydraulicCollapse
        open={Boolean(statusMessage)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:status`}
      >
        {statusMessage && (
          <div
            className={`border-l-2 pl-3.5 py-1 text-sm font-medium flex items-start gap-2 leading-relaxed ${
              finalState === 'solved'
                ? 'border-[var(--status-success)] text-[var(--status-success)]'
                : finalState === 'too_short'
                  ? 'border-[var(--status-danger)] text-[var(--status-danger)]'
                  : 'border-[var(--border-strong)] text-[var(--ink-secondary)]'
            }`}
          >
            {finalState === 'solved' ? (
              <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
            ) : finalState === 'too_short' ? (
              <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <Info className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{statusMessage}</span>
          </div>
        )}
      </HydraulicCollapse>
    </div>
  );
};
