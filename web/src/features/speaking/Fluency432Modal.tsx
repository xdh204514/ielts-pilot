import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, RotateCcw, Square, Zap } from 'lucide-react';
import {
  buildFlowStepId,
  db,
  markFlowStepDone,
  nextMonotonicTimestamp,
  recordPracticeActivity,
} from '../../db/db';
import { compareFluency432Rounds, type Fluency432RoundInput } from '../../engine/speakingMetrics';
import { playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { saveSpeakingTakeWithRetention, startRecordingCountdown } from './speakingTimer';
import type { SpeakingItem, SpeakingTakeRecord } from '../../types/pack';

type PresetId = 'ielts_compact' | 'classic_432';

const PRESETS: Record<
  PresetId,
  { label: string; desc: string; durations: [number, number, number]; labels: [string, string, string] }
> = {
  ielts_compact: {
    label: '雅思实战提速档（2m → 90s → 60s）',
    desc: '贴合 Part 2 两分钟上限，三轮压缩到 60 秒核心骨架，显著提升流畅度',
    durations: [120, 90, 60],
    labels: ['第 1 轮（120s 完整展开）', '第 2 轮（90s 去冗余提速）', '第 3 轮（60s 流畅不看稿）'],
  },
  classic_432: {
    label: '经典 Nation 4-3-2 档（4m → 3m → 2m）',
    desc: 'Paul Nation 经典流畅度训练法：同主题连续 3 轮缩时复述，把停顿率压到最低',
    durations: [240, 180, 120],
    labels: ['第 1 轮（4 分钟充分讲述）', '第 2 轮（3 分钟精炼加速）', '第 3 轮（2 分钟考场定型）'],
  },
};

type SpeechRecInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

interface Fluency432ModalProps {
  topic: SpeakingItem;
  existingTakes: SpeakingTakeRecord[];
  onNotify: (msg: string) => void;
}

export const Fluency432Modal: React.FC<Fluency432ModalProps> = ({
  topic,
  existingTakes,
  onNotify,
}) => {
  const [preset, setPreset] = useState<PresetId>('ielts_compact');
  const [activeRound, setActiveRound] = useState<1 | 2 | 3>(1);
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [isWarning10s, setIsWarning10s] = useState(false);
  const [showRefKeywords, setShowRefKeywords] = useState(false);
  const [roundTranscripts, setRoundTranscripts] = useState<Record<number, string>>({});
  const [roundDurations, setRoundDurations] = useState<Record<number, number>>({});

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recStartMsRef = useRef<number>(0);
  const stopCountdownRef = useRef<(() => void) | null>(null);
  const speechRecRef = useRef<SpeechRecInstance | null>(null);
  const liveTranscriptRef = useRef<string>('');

  // Anti-spoiler reset on topic switch
  useEffect(() => {
    setShowRefKeywords(false);
    setActiveRound(1);
    setIsRecording(false);
    setRecSeconds(0);
    setIsWarning10s(false);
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
    setRoundTranscripts(initTrans);
    setRoundDurations(initDur);
  }, [topic.itemId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      stopCountdownRef.current?.();
      try {
        speechRecRef.current?.stop();
      } catch {}
    };
  }, []);

  const spec = PRESETS[preset];
  const targetSec = spec.durations[activeRound - 1];

  const stopRecording = () => {
    stopCountdownRef.current?.();
    stopCountdownRef.current = null;
    try {
      speechRecRef.current?.stop();
    } catch {}
    speechRecRef.current = null;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const startRoundRecording = async (roundNum: 1 | 2 | 3) => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify('当前浏览器不支持麦克风录音；你仍可在下方粘贴/听写转写文本测算三轮语速对比。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = new MediaRecorder(
        stream,
        preferredMime ? { mimeType: preferredMime, audioBitsPerSecond: 56000 } : { audioBitsPerSecond: 56000 }
      );
      chunksRef.current = [];
      recStartMsRef.current = Date.now();
      liveTranscriptRef.current = '';
      setRecSeconds(0);
      setIsWarning10s(false);
      setActiveRound(roundNum);
      setIsRecording(true);

      try {
        const SpeechCtor =
          (window as unknown as { SpeechRecognition?: new () => SpeechRecInstance }).SpeechRecognition ||
          (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecInstance })
            .webkitSpeechRecognition;
        if (SpeechCtor) {
          const sr = new SpeechCtor();
          sr.lang = 'en-US';
          sr.continuous = true;
          sr.interimResults = true;
          sr.onresult = (ev) => {
            const parts: string[] = [];
            for (let i = 0; i < ev.results.length; i++) {
              const t = ev.results[i]?.[0]?.transcript;
              if (t) parts.push(t);
            }
            const joined = parts.join(' ').trim();
            liveTranscriptRef.current = joined;
            setRoundTranscripts((prev) => ({ ...prev, [roundNum]: joined }));
          };
          sr.onerror = () => {};
          sr.start();
          speechRecRef.current = sr;
        }
      } catch {
        // Offline / Safari fallback
      }

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const actualMime = recorder.mimeType || preferredMime || 'audio/mp4';
        const blob = new Blob(chunksRef.current, { type: actualMime });
        const durSec = Math.max(1, Math.round((Date.now() - recStartMsRef.current) / 1000));

        await saveSpeakingTakeWithRetention({
          topicId: topic.itemId,
          slotKey: `f432_r${roundNum}`,
          blob,
          mimeType: actualMime,
          durationSec: durSec,
          transcript: liveTranscriptRef.current || roundTranscripts[roundNum] || undefined,
        });
        await recordPracticeActivity({
          field: 'outputCount',
          delta: 1,
          completedStepId: roundNum === 3 ? buildFlowStepId('speaking') : undefined,
        });

        setRoundDurations((prev) => ({ ...prev, [roundNum]: durSec }));
        setIsRecording(false);
        setIsWarning10s(false);
        if (roundNum === 3) {
          playMilestoneChord();
          onNotify('🎉 4-3-2 三轮提速复述全部完成！查看下方语速与停顿率对比。');
        } else {
          playSuccessDing();
          setActiveRound((roundNum + 1) as 2 | 3);
          onNotify(`第 ${roundNum} 轮已完成（${durSec}s），准备进入第 ${roundNum + 1} 轮压缩提速！`);
        }
      };

      recorderRef.current = recorder;
      recorder.start();

      stopCountdownRef.current = startRecordingCountdown({
        maxSec: spec.durations[roundNum - 1],
        onTick: ({ elapsedSec, isWarning }) => {
          setRecSeconds(elapsedSec);
          setIsWarning10s(isWarning);
        },
        onAutoStop: () => stopRecording(),
      });
    } catch (err) {
      setIsRecording(false);
      onNotify('未能启动麦克风：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleSaveRoundTranscript = async (roundNum: 1 | 2 | 3, text: string) => {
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
    <div data-fluency-432="true" className="rounded-3xl border border-amber-500/35 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 text-xs shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-extrabold inline-flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              <span>4-3-2 提速复述法</span>
            </span>
            <span className="font-mono font-bold text-slate-500">
              进度 {completedRoundsCount} / 3 轮
            </span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{topic.title}</h3>
          <p className="text-slate-500">{spec.desc}</p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
          {(['ielts_compact', 'classic_432'] as const).map((pid) => (
            <button
              key={pid}
              type="button"
              disabled={isRecording}
              onClick={() => setPreset(pid)}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                preset === pid
                  ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              {pid === 'ielts_compact' ? '2m → 90s → 60s' : '4m → 3m → 2m'}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all"
            style={{ width: `${Math.round((completedRoundsCount / 3) * 100)}%` }}
          />
        </div>
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
          <div className="font-bold text-slate-800 dark:text-slate-100">{topic.cueCard}</div>
          <ul className="list-disc pl-5 text-slate-600 dark:text-slate-400 space-y-0.5">
            {topic.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowRefKeywords((v) => !v)}
              className="text-amber-700 dark:text-amber-300 font-bold underline"
            >
              {showRefKeywords ? '隐藏参考关键词 ▲' : '💡 查看参考关键词（默认折叠防透题）'}
            </button>
            {showRefKeywords && (
              <div className="mt-1.5 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/25 font-mono text-amber-900 dark:text-amber-200">
                {topic.sampleKeywords}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3 Round Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
              className={`p-4 rounded-2xl border space-y-3 ${
                isCurrent && isRecording
                  ? 'border-2 border-rose-500 bg-rose-50/30 dark:bg-rose-950/10'
                  : isCurrent
                    ? 'border-amber-500/50 bg-amber-50/30 dark:bg-amber-950/10'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-900 dark:text-white">
                  {spec.labels[r - 1]}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {recordedDur ? `已录 ${recordedDur}s` : `限 ${durTarget}s`}
                </span>
              </div>

              {isCurrent && isRecording ? (
                <button
                  type="button"
                  onClick={stopRecording}
                  className={`w-full py-2.5 rounded-xl font-extrabold inline-flex items-center justify-center gap-1.5 animate-pulse ${
                    isWarning10s ? 'bg-amber-500 text-slate-950' : 'bg-rose-600 text-white'
                  }`}
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>
                    停止保存 ({recSeconds}s / {targetSec}s)
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => void startRoundRecording(r)}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-extrabold inline-flex items-center justify-center gap-1.5"
                >
                  {recordedDur ? <RotateCcw className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{recordedDur ? `重录第 ${r} 轮` : `开始第 ${r} 轮 (${durTarget}s)`}</span>
                </button>
              )}

              <textarea
                rows={3}
                value={roundTranscripts[r] || ''}
                onChange={(e) => void handleSaveRoundTranscript(r, e.target.value)}
                placeholder={`第 ${r} 轮语音转写 / 手动补充英文复述文本（用于本地测算 WPM 与停顿/填充词率）...`}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-[11px]"
              />
              {hasLatestAudio && (
                <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                  ✓ 音频已保存至本地录音库
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Deterministic 3-Round Fluency Comparison (speakingMetrics) */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-extrabold text-slate-900 dark:text-white">
            📊 三轮递减提速客观对比（纯本地确定性指标，不打发音主观分）
          </div>
          <span className="text-blue-700 dark:text-blue-300 font-bold">{comparison.summaryText}</span>
        </div>

        {comparison.rounds.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-1.5 pr-3">轮次</th>
                  <th className="py-1.5 pr-3">实际用时</th>
                  <th className="py-1.5 pr-3">词数</th>
                  <th className="py-1.5 pr-3">语速 (WPM)</th>
                  <th className="py-1.5 pr-3">填充/停顿词率</th>
                  <th className="py-1.5">高频重复实词</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 font-mono">
                {comparison.rounds.map((row) => (
                  <tr key={row.roundIndex}>
                    <td className="py-2 pr-3 font-sans font-bold">{row.roundLabel}</td>
                    <td className="py-2 pr-3">{row.durationSec}s</td>
                    <td className="py-2 pr-3">{row.metrics.wordCount}</td>
                    <td className="py-2 pr-3 font-bold text-blue-600 dark:text-blue-400">
                      {row.metrics.wpm ?? '—'}
                    </td>
                    <td className="py-2 pr-3">
                      {row.metrics.fillerTotal} 次（{row.metrics.fillerRatePer100Words} /百词）
                    </td>
                    <td className="py-2 font-sans">
                      {row.metrics.repeatedContentWords.length > 0
                        ? row.metrics.repeatedContentWords
                            .slice(0, 3)
                            .map((w) => `${w.word}(${w.count})`)
                            .join(', ')
                        : '无过度重复 ✓'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
