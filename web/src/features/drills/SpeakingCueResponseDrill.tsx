import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  EyeOff,
  Info,
  Mic,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { HydraulicCollapse, useLazyModalMount } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { analyzeAudioBlobVad, type LocalAcousticVadMetrics } from '../../engine/acousticVad';
import { playPronunciation } from '../../engine/audioEngine';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import { useAudioRecorder } from '../../engine/useAudioRecorder';
import {
  getAiCapabilityStatusSnapshot,
  useAiCapabilityStatus,
} from '../../hooks/useAiCapabilityStatus';
import type { AiSpeakingEvalResult } from '../../services/aiGateway';
import type { DrillComponentProps } from './types';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export const SpeakingCueResponseDrill: React.FC<
  DrillComponentProps<'speaking_cue_response'>
> = ({ drill, drillIndex, lessonId, attemptNumber = 1, deboxed = false, onResult }) => {
  const aiStatus = useAiCapabilityStatus();
  const itemKey = `${lessonId}#cue${drillIndex}:attempt-${attemptNumber}`;

  const [showCueBoard, setShowCueBoard] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [state, setState] = useState<
    'idle' | 'vad_rejected' | 'submitted' | 'no_mic' | 'self_report'
  >('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedVad, setCapturedVad] = useState<LocalAcousticVadMetrics | null>(null);

  const [aiBusy, setAiBusy] = useState(false);
  const [aiEval, setAiEval] = useState<AiSpeakingEvalResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [authSheetOpen, setAuthSheetOpen] = useState(false);
  const authSheetMounted = useLazyModalMount(authSheetOpen);
  const attemptsRef = useRef(0);

  useEffect(() => {
    attemptsRef.current = 0;
    setShowCueBoard(false);
    setHintsUsed(0);
    setState('idle');
    setStatusMessage(null);
    setCapturedBlob(null);
    setCapturedVad(null);
    setAiBusy(false);
    setAiEval(null);
    setAiError(null);
    setAuthSheetOpen(false);
  }, [itemKey]);

  const minVoicedRatio = drill.minVoicedRatio ?? 0.35;
  const minVoicedSec = Math.max(1.0, Math.min(3.0, Math.round(drill.targetSeconds * 0.15 * 10) / 10));
  const isCompletedOrSkipped =
    state === 'submitted' || state === 'no_mic' || state === 'self_report';

  const {
    isRecording,
    remainingSeconds,
    audioUrl,
    startRecording,
    stopRecording,
  } = useAudioRecorder({
    itemKey,
    maxSeconds: drill.targetSeconds,
    onRecorded: ({ blob, durationSec, vadMetrics }) => {
      void (async () => {
        const nextAttempts = attemptsRef.current + 1;
        attemptsRef.current = nextAttempts;

        const analyzedVad = await analyzeAudioBlobVad(blob, {
          fallbackMetrics: vadMetrics,
          fallbackDurationSec: durationSec,
        });
        setCapturedBlob(blob);
        setCapturedVad(analyzedVad);

        if (
          analyzedVad.voicedRatio < minVoicedRatio ||
          analyzedVad.voicedDurationSec < minVoicedSec
        ) {
          playErrorThud();
          setState('vad_rejected');
          setStatusMessage(
            `检测到有效发声时长仅 ${analyzedVad.voicedDurationSec.toFixed(1)}s（发声占比 ${Math.round(
              analyzedVad.voicedRatio * 100
            )}%，要求 >= ${Math.round(minVoicedRatio * 100)}%），请重新开口完整作答后再提交。`
          );
          onResult({
            correct: false,
            score: 0,
            attempts: nextAttempts,
            hintsUsed,
            revealed: false,
          });
          return;
        }

        playSuccessDing();
        setState('submitted');
        setStatusMessage(
          `脱稿自述录音已通过声学核验（有效发声 ${analyzedVad.voicedDurationSec.toFixed(
            1
          )}s · 占比 ${Math.round(analyzedVad.voicedRatio * 100)}%）`
        );
        onResult({
          correct: true,
          score: 100,
          attempts: nextAttempts,
          hintsUsed,
          revealed: false,
        });
      })();
    },
  });

  const handleToggleRecord = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }
    setStatusMessage(null);
    const started = await startRecording({ maxSeconds: drill.targetSeconds });
    if (!started) {
      const nextAttempts = attemptsRef.current + 1;
      attemptsRef.current = nextAttempts;
      setState('no_mic');
      setStatusMessage('未检测到麦克风权限，已登记无麦豁免跳过并展开高分示范供对照学习。');
      onResult({
        correct: false,
        attempts: nextAttempts,
        hintsUsed,
        revealed: false,
        skipped: 'no_mic',
      });
    }
  };

  const handleSelfReportSkip = () => {
    if (isRecording || isCompletedOrSkipped) return;
    const nextAttempts = attemptsRef.current + 1;
    attemptsRef.current = nextAttempts;
    setState('self_report');
    setStatusMessage('已登记图书馆/无麦环境自评跳过（不计入本阶扣分分母），请对照下方示范表达默述巩固。');
    onResult({
      correct: false,
      attempts: nextAttempts,
      hintsUsed,
      revealed: false,
      skipped: 'self_report',
    });
  };

  const executeLiveSpeakingEval = async () => {
    if (!capturedBlob || !capturedVad || aiBusy) return;
    setAiBusy(true);
    setAiError(null);
    try {
      const { aiGateway } = await import('../../services/aiGateway');
      const res = await aiGateway.evaluateSpeaking({
        trackId: 'ielts',
        partLabel: drill.partLabel,
        promptText: drill.promptEn,
        vadMetrics: capturedVad,
        audioBlob: capturedBlob,
      });
      setAiEval(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI 口语评估暂时不可用');
    } finally {
      setAiBusy(false);
    }
  };

  const handleRequestAiEval = () => {
    const cap = getAiCapabilityStatusSnapshot();
    if (!cap.hasLiveAi) {
      setAuthSheetOpen(true);
      return;
    }
    void executeLiveSpeakingEval();
  };

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-5';

  return (
    <div
      data-no-context-ai={!isCompletedOrSkipped ? 'true' : undefined}
      className={outerCls}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · {drill.partLabel} · {drill.title}
        </span>
        <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
          建议开口时长 {drill.targetSeconds}s · 发声比 &gt;= {Math.round(minVoicedRatio * 100)}%
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-editorial-serif text-[17px] sm:text-[18px] leading-[1.65] text-[var(--ink-primary)]">
            <LookupText text={drill.promptEn} />
          </p>
          <button
            type="button"
            onClick={() =>
              playPronunciation({ text: drill.promptEn, rate: 0.96, accent: 'en-GB' })
            }
            className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 shrink-0 transition"
          >
            <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>听提问</span>
          </button>
        </div>
        <p className="text-sm text-[var(--ink-secondary)]">{drill.promptZh}</p>
      </div>

      {/* Collapsible Cue Whiteboard (strictly collapsed by default) */}
      <div className="space-y-2">
        <button
          type="button"
          data-speaking-cue-toggle="true"
          onClick={() => {
            setShowCueBoard((prev) => {
              if (!prev && !isCompletedOrSkipped) setHintsUsed((h) => h + 1);
              return !prev;
            });
          }}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
        >
          {showCueBoard ? (
            <>
              <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>收起关键词提示白板</span>
            </>
          ) : (
            <>
              <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>展开关键词提示白板 ({drill.cueKeywords.length} 词)</span>
            </>
          )}
        </button>

        <HydraulicCollapse
          open={showCueBoard}
          itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:cue`}
        >
          <div
            data-speaking-cue-board="true"
            className="p-3.5 rounded-[10px] bg-[var(--surface-inset)] flex flex-wrap items-center gap-2"
          >
            {drill.cueKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-1 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] font-editorial-serif text-[15px] text-[var(--ink-primary)]"
              >
                {kw}
              </span>
            ))}
          </div>
        </HydraulicCollapse>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-speaking-cue-record-btn="true"
            onClick={() => void handleToggleRecord()}
            className={`min-h-[44px] px-5 py-2.5 rounded-[10px] text-sm font-medium inline-flex items-center gap-2 tabular-nums transition ${
              isRecording
                ? remainingSeconds <= 3
                  ? 'bg-[var(--status-warning)] text-white'
                  : 'bg-[var(--status-danger)] text-white'
                : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
            }`}
          >
            {isRecording ? (
              <>
                <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" aria-hidden="true" />
                <Square className="w-3.5 h-3.5 stroke-[1.75] fill-current" aria-hidden="true" />
                <span>停止录音（剩余 {remainingSeconds}s）</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>{state === 'vad_rejected' ? '重新开口录制回答' : `开始脱稿口语回答 (${drill.targetSeconds}s)`}</span>
              </>
            )}
          </button>

          {!isRecording && !isCompletedOrSkipped && (
            <button
              type="button"
              data-speaking-cue-skip-btn="true"
              onClick={handleSelfReportSkip}
              className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--ink-secondary)] transition"
            >
              图书馆 / 不便开麦 · 默述跳过
            </button>
          )}
        </div>

        {audioUrl && <audio controls src={audioUrl} className="h-9 max-w-[240px]" />}
      </div>

      {statusMessage && (
        <div
          data-speaking-cue-status={state}
          className={`border-l-2 pl-3.5 py-1 text-sm font-medium flex items-start gap-2 leading-relaxed ${
            state === 'submitted'
              ? 'border-[var(--status-success)] text-[var(--status-success)]'
              : state === 'vad_rejected'
                ? 'border-[var(--status-danger)] text-[var(--status-danger)]'
                : 'border-[var(--border-strong)] text-[var(--ink-secondary)]'
          }`}
        >
          {state === 'submitted' ? (
            <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          ) : state === 'vad_rejected' ? (
            <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Info className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Model Response & Upgraded Chunks STRICTLY hidden until after submission/skip */}
      <HydraulicCollapse
        open={isCompletedOrSkipped}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:model`}
      >
        <div
          data-speaking-cue-model-reveal="true"
          className="pt-4 border-t border-[var(--border-hairline)] space-y-4"
        >
          <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--brand-text)]">
                Band 7.0+ 自然口语示范回答
              </span>
              <button
                type="button"
                onClick={() =>
                  playPronunciation({ text: drill.modelResponseEn, rate: 0.96, accent: 'en-GB' })
                }
                className="min-h-[34px] px-2.5 py-1 rounded-[10px] bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1 transition"
              >
                <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>听示范原音</span>
              </button>
            </div>
            <p className="font-editorial-serif text-[16px] leading-[1.72] text-[var(--ink-primary)]">
              <LookupText text={drill.modelResponseEn} />
            </p>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              {drill.modelResponseZh}
            </p>
          </div>

          {drill.upgradedChunks.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--ink-muted)]">高分口语地道词块：</div>
              <div className="flex flex-wrap gap-2">
                {drill.upgradedChunks.map((ch) => (
                  <span
                    key={ch.phrase}
                    className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs sm:text-sm"
                  >
                    <strong className="font-editorial-serif text-[15px] text-[var(--ink-primary)] mr-1.5">
                      {ch.phrase}
                    </strong>
                    <span className="text-[var(--ink-secondary)]">{ch.zh}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {state === 'submitted' && capturedBlob && (
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[var(--ink-muted)]">
                  当前引擎：{aiStatus.badgeLabel}
                </span>
                <button
                  type="button"
                  data-speaking-cue-ai-btn="true"
                  disabled={aiBusy}
                  onClick={handleRequestAiEval}
                  className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition disabled:opacity-45"
                >
                  <Sparkles
                    className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ai-accent)]"
                    aria-hidden="true"
                  />
                  <span>{aiBusy ? '正在评估口语录音...' : 'AI 口语考官点评'}</span>
                </button>
              </div>

              {aiError && <p className="text-xs text-[var(--status-danger)]">{aiError}</p>}

              <HydraulicCollapse
                open={Boolean(aiEval)}
                itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:ai`}
              >
                {aiEval && (
                  <div
                    data-speaking-cue-ai-result="true"
                    className="border-l-2 border-[var(--ai-accent)] pl-4 py-1 space-y-1.5 text-sm text-[var(--ink-secondary)]"
                  >
                    <div className="text-xs font-semibold text-[var(--ai-accent)]">
                      {aiEval.overallScoreLabel
                        ? `AI 口语评估：${aiEval.overallScoreLabel}`
                        : 'AI 口语评估报告'}
                    </div>
                    <p className="text-[var(--ink-primary)] text-pretty">{aiEval.feedbackZh}</p>
                  </div>
                )}
              </HydraulicCollapse>
            </div>
          )}
        </div>
      </HydraulicCollapse>

      {authSheetMounted && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={authSheetOpen}
            onClose={() => setAuthSheetOpen(false)}
            onAuthenticated={() => {
              setAuthSheetOpen(false);
              void executeLiveSpeakingEval();
            }}
            contextHint="登录后即可原页免 Key 调用云端 AI 评估刚刚录制的口语音频（录音已原位保留）"
          />
        </Suspense>
      )}
    </div>
  );
};

export default SpeakingCueResponseDrill;
