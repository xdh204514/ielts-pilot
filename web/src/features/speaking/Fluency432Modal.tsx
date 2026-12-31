import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Mic,
  RotateCcw,
  Square,
  Zap,
} from 'lucide-react';
import {
  buildFlowStepId,
  db,
  markFlowStepDone,
  nextMonotonicTimestamp,
  recordPracticeActivity,
} from '../../db/db';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { compareFluency432Rounds, type Fluency432RoundInput } from '../../engine/speakingMetrics';
import { playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { useAudioRecorder } from '../../engine/useAudioRecorder';
import { saveSpeakingTakeWithRetention } from './speakingTimer';
import type { SpeakingItem, SpeakingTakeRecord } from '../../types/pack';

type PresetId = 'ielts_compact' | 'classic_432';

const PRESETS: Record<
  PresetId,
  { label: string; desc: string; durations: [number, number, number]; labels: [string, string, string] }
> = {
  ielts_compact: {
    label: '雅思实战提速档（2m / 90s / 60s）',
    desc: '贴合 Part 2 两分钟上限，三轮压缩到 60 秒核心骨架，显著提升流畅度',
    durations: [120, 90, 60],
    labels: ['第 1 轮（120s 完整展开）', '第 2 轮（90s 去冗余提速）', '第 3 轮（60s 流畅不看稿）'],
  },
  classic_432: {
    label: '经典 Nation 4-3-2 档（4m / 3m / 2m）',
    desc: 'Paul Nation 经典流畅度训练法：同主题连续 3 轮缩时复述，把停顿率压到最低',
    durations: [240, 180, 120],
    labels: ['第 1 轮（4 分钟充分讲述）', '第 2 轮（3 分钟精炼加速）', '第 3 轮（2 分钟考场定型）'],
  },
};

interface Fluency432ModalProps {
  topic: SpeakingItem;
  existingTakes: SpeakingTakeRecord[];
  onBackToStudio?: () => void;
  onNotify: (msg: string) => void;
}

export const Fluency432Modal: React.FC<Fluency432ModalProps> = ({
  topic,
  existingTakes,
  onBackToStudio,
  onNotify,
}) => {
  const [preset, setPreset] = useState<PresetId>('ielts_compact');
  const [activeRound, setActiveRound] = useState<1 | 2 | 3>(1);
  const [showRefKeywords, setShowRefKeywords] = useState(false);
  const [roundTranscripts, setRoundTranscripts] = useState<Record<number, string>>({});
  const [roundDurations, setRoundDurations] = useState<Record<number, number>>({});

  const topicIdRef = useRef(topic.itemId);
  const activeRoundRef = useRef<1 | 2 | 3>(1);
  const roundTranscriptsRef = useRef<Record<number, string>>({});
  topicIdRef.current = topic.itemId;
  activeRoundRef.current = activeRound;

  // Anti-spoiler reset on topic switch
  useEffect(() => {
    setShowRefKeywords(false);
    setActiveRound(1);
    const initTrans: Record<number, string> = {};
    const initDur: Record<number, number> = {};
    for (const r of [1, 2, 3] as const) {
      const latest = existingTakes
        .filter((t) => t.slotKey === `f432_r${r}`)
        .sort((a, b) => b.recordedAt - a.recordedAt)[0];
      if (latest) {
        initTrans[r] = latest.transcript || '';
        initDur[r] = latest.durationSec;
      }
    }
    roundTranscriptsRef.current = initTrans;
    setRoundTranscripts(initTrans);
    setRoundDurations(initDur);
  }, [topic.itemId]); // eslint-disable-line react-hooks/exhaustive-deps

  const spec = PRESETS[preset];
  const targetSec = spec.durations[activeRound - 1];

  const recorder = useAudioRecorder({
    itemKey: topic.itemId,
    enableSpeechRecognition: true,
    warningLeadSeconds: 10,
    onTranscript: (joined, tag) => {
      const r = (Number(tag) || activeRoundRef.current) as 1 | 2 | 3;
      roundTranscriptsRef.current = { ...roundTranscriptsRef.current, [r]: joined };
      setRoundTranscripts((prev) => ({ ...prev, [r]: joined }));
    },
    onRecorded: (res) => {
      const roundNum = (Number(res.tag) || activeRoundRef.current) as 1 | 2 | 3;
      const durSec = Math.max(1, Math.round(res.durationSec));
      const transcriptText =
        res.transcript || roundTranscriptsRef.current[roundNum] || undefined;
      void (async () => {
        await saveSpeakingTakeWithRetention({
          topicId: topicIdRef.current,
          slotKey: `f432_r${roundNum}`,
          blob: res.blob,
          mimeType: res.mimeType,
          durationSec: durSec,
          transcript: transcriptText,
          vadMetrics: res.vadMetrics,
        });
        await recordPracticeActivity({
          field: 'outputCount',
          delta: 1,
          completedStepId: roundNum === 3 ? buildFlowStepId('speaking') : undefined,
        });

        setRoundDurations((prev) => ({ ...prev, [roundNum]: durSec }));
        if (roundNum === 3) {
          playMilestoneChord();
          onNotify('4-3-2 三轮提速复述全部完成！查看下方语速与停顿率对比。');
        } else {
          playSuccessDing();
          setActiveRound((roundNum + 1) as 2 | 3);
          onNotify(`第 ${roundNum} 轮已完成（${durSec}s），准备进入第 ${roundNum + 1} 轮压缩提速！`);
        }
      })();
    },
    onError: (reason, err) => {
      if (reason === 'unsupported') {
        onNotify('当前浏览器不支持麦克风录音；你仍可在下方粘贴/听写转写文本测算三轮语速对比。');
      } else {
        onNotify('未能启动麦克风：' + (err instanceof Error ? err.message : String(err || '权限被拒绝')));
      }
    },
  });

  const isRecording = recorder.isRecording;
  const recSeconds = recorder.elapsedSeconds;
  const isWarning10s = recorder.isWarningLast10s;

  const stopRecording = () => {
    recorder.stopRecording();
  };

  const startRoundRecording = async (roundNum: 1 | 2 | 3) => {
    setActiveRound(roundNum);
    activeRoundRef.current = roundNum;
    await recorder.startRecording({
      maxSeconds: spec.durations[roundNum - 1],
      tag: String(roundNum),
      enableSpeechRecognition: true,
    });
  };

  const handleSaveRoundTranscript = async (roundNum: 1 | 2 | 3, text: string) => {
    roundTranscriptsRef.current = { ...roundTranscriptsRef.current, [roundNum]: text };
    setRoundTranscripts((prev) => ({ ...prev, [roundNum]: text }));
    const latest = existingTakes
      .filter((t) => t.slotKey === `f432_r${roundNum}`)
      .sort((a, b) => b.recordedAt - a.recordedAt)[0];
    if (latest) {
      await db.speakingTakes.update(latest.takeId, {
        transcript: text.trim() || undefined,
        updatedAt: nextMonotonicTimestamp(latest.updatedAt),
      });
    }
    if (roundNum === 3 && text.trim().length >= 20) {
      try {
        await markFlowStepDone(buildFlowStepId('speaking'));
      } catch {
        // Non-blocking daily checkoff
      }
    }
  };

  const completedRoundsCount = ([1, 2, 3] as const).filter(
    (r) => (roundDurations[r] || 0) > 0 || (roundTranscripts[r] || '').trim().length > 0
  ).length;

  const comparison = useMemo(() => {
    const inputs: Fluency432RoundInput[] = [];
    for (const r of [1, 2, 3] as const) {
      const dur = roundDurations[r] || spec.durations[r - 1];
      const text = roundTranscripts[r] || '';
      if (roundDurations[r] || text.trim().length > 0) {
        inputs.push({
          roundIndex: r,
          roundLabel: spec.labels[r - 1],
          targetSec: spec.durations[r - 1],
          durationSec: dur,
          transcript: text,
        });
      }
    }
    return compareFluency432Rounds(inputs);
  }, [roundDurations, roundTranscripts, spec]);

  return (
    <div data-fluency-432="true" className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
              <span>4-3-2 提速复述法</span>
            </span>
            <span className="font-mono tabular-nums text-xs font-medium text-[var(--ink-muted)]">
              进度 {completedRoundsCount} / 3 轮
            </span>
          </div>
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">{topic.title}</h3>
          <p className="text-xs text-[var(--ink-secondary)]">{spec.desc}</p>
        </div>

        <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 gap-1">
          {(['ielts_compact', 'classic_432'] as const).map((pid) => (
            <button
              key={pid}
              type="button"
              disabled={isRecording}
              onClick={() => setPreset(pid)}
              className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition ${
                preset === pid
                  ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {pid === 'ielts_compact' ? '2m / 90s / 60s' : '4m / 3m / 2m'}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Bar & Cue Card */}
      <div className="space-y-4">
        <div className="h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${Math.round((completedRoundsCount / 3) * 100)}%` }}
          />
        </div>
        <div className="border-l-2 border-[var(--brand-text)] pl-4 space-y-2">
          <div className="font-editorial-serif text-[17px] leading-[1.68] font-medium text-[var(--ink-primary)]">
            {topic.cueCard}
          </div>
          <ul className="list-disc pl-5 font-editorial-serif text-[15.5px] leading-[1.65] text-[var(--ink-secondary)] space-y-0.5">
            {topic.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowRefKeywords((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand-text)] hover:underline"
            >
              <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{showRefKeywords ? '隐藏参考关键词' : '查看参考关键词'}</span>
              {showRefKeywords ? (
                <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              )}
            </button>
            <HydraulicCollapse open={showRefKeywords} itemKey={`${topic.itemId}:refkw`}>
              <div className="mt-2 border-l-2 border-[var(--status-warning)] pl-3 py-0.5 font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                {topic.sampleKeywords}
              </div>
            </HydraulicCollapse>
          </div>
        </div>
      </div>

      {/* 3 Round Controls (de-boxed hairline columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-[var(--border-hairline)] md:divide-x md:divide-[var(--border-hairline)]">
        {([1, 2, 3] as const).map((r) => {
          const isCurrent = activeRound === r;
          const durTarget = spec.durations[r - 1];
          const recordedDur = roundDurations[r];
          const roundTakes = existingTakes
            .filter((t) => t.slotKey === `f432_r${r}`)
            .sort((a, b) => b.recordedAt - a.recordedAt);
          const hasLatestAudio = Boolean(roundTakes[0]?.hasLocalBlob);

          return (
            <div
              key={r}
              className={`space-y-3 ${r > 1 ? 'md:pl-4 pt-4 md:pt-0 border-t md:border-t-0 border-[var(--border-hairline)]' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-xs sm:text-sm font-semibold ${
                    isCurrent ? 'text-[var(--brand-text)]' : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {spec.labels[r - 1]}
                </span>
                <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                  {recordedDur ? `已录 ${recordedDur}s` : `限 ${durTarget}s`}
                </span>
              </div>

              {isCurrent && isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-[10px] text-sm font-medium inline-flex items-center justify-center gap-1.5 tabular-nums ${
                    isWarning10s
                      ? 'bg-[var(--status-warning)] text-white'
                      : 'bg-[var(--status-danger)] text-white'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" aria-hidden="true" />
                  <Square className="w-3.5 h-3.5 stroke-[1.75] fill-current" aria-hidden="true" />
                  <span>
                    停止保存 ({recSeconds}s / {targetSec}s)
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => void startRoundRecording(r)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 transition"
                >
                  {recordedDur ? (
                    <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  ) : (
                    <Mic className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  )}
                  <span>{recordedDur ? `重录第 ${r} 轮` : `开始第 ${r} 轮 (${durTarget}s)`}</span>
                </button>
              )}

              <textarea
                rows={3}
                value={roundTranscripts[r] || ''}
                onChange={(e) => void handleSaveRoundTranscript(r, e.target.value)}
                placeholder={`第 ${r} 轮语音转写 / 手动补充英文复述文本（用于本地测算 WPM 与停顿/填充词率）...`}
                className="w-full p-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-canvas)] font-editorial-serif text-[16px] leading-[1.65] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)] transition"
              />
              {hasLatestAudio && (
                <div className="text-xs text-[var(--status-success)] font-medium inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>音频已保存至本地录音库</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Deterministic 3-Round Fluency Comparison (speakingMetrics) */}
      <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-[var(--ink-primary)] flex items-center gap-2">
            <BarChart3
              className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
              aria-hidden="true"
            />
            <span>三轮递减提速客观对比（纯本地确定性指标，不打发音主观分）</span>
          </div>
          <span className="text-xs font-medium text-[var(--brand-text)]">
            {comparison.summaryText}
          </span>
        </div>

        {comparison.rounds.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--ink-muted)]">
                  <th className="py-2 pr-3 font-medium">轮次</th>
                  <th className="py-2 pr-3 font-medium">实际用时</th>
                  <th className="py-2 pr-3 font-medium">词数</th>
                  <th className="py-2 pr-3 font-medium">语速 (WPM)</th>
                  <th className="py-2 pr-3 font-medium">填充/停顿词率</th>
                  <th className="py-2 font-medium">高频重复实词</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] font-mono tabular-nums text-[var(--ink-primary)]">
                {comparison.rounds.map((row) => (
                  <tr key={row.roundIndex}>
                    <td className="py-2.5 pr-3 font-sans font-medium">{row.roundLabel}</td>
                    <td className="py-2.5 pr-3">{row.durationSec}s</td>
                    <td className="py-2.5 pr-3">{row.metrics.wordCount}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--brand-text)]">
                      {row.metrics.wpm ?? '—'}
                    </td>
                    <td className="py-2.5 pr-3">
                      {row.metrics.fillerTotal} 次（{row.metrics.fillerRatePer100Words} /百词）
                    </td>
                    <td className="py-2.5 font-sans text-[var(--ink-secondary)]">
                      {row.metrics.repeatedContentWords.length > 0
                        ? row.metrics.repeatedContentWords
                            .slice(0, 3)
                            .map((w) => `${w.word}(${w.count})`)
                            .join(', ')
                        : '无过度重复'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {completedRoundsCount >= 3 && onBackToStudio && (
          <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--status-success)] inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>三轮提速已完成！趁热回到连考录音室正式录制完整模考版。</span>
            </span>
            <button
              type="button"
              onClick={onBackToStudio}
              className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <span>进入口语连考录音室</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
