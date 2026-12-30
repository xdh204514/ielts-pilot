import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Clock, History, Mic, PenTool, Square, Trash2 } from 'lucide-react';
import {
  db,
  generateUuidV7,
  hydrateProfileV9Defaults,
  nextMonotonicTimestamp,
  recordPracticeActivity,
} from '../../db/db';
import { playMilestoneChord } from '../../engine/soundEffects';
import {
  computeTimeMachineDelta,
  computeTimeMachineMetrics,
  formatTimeMachineDayLabel,
  formatTrackProficiencyBadge,
  getTimeMachinePromptsForTrack,
  type TimeMachinePromptSpec,
} from '../../engine/timeMachineMetrics';
import { loadLookupDictionary, type LookupDictPack } from '../../engine/wordLookup';
import { useAudioRecorder } from '../../engine/useAudioRecorder';
import { saveSpeakingTakeWithRetention } from '../speaking/speakingTimer';
import type {
  BenchmarkTrackId,
  LocalAcousticVadMetrics,
  SpeakingTakeRecord,
  UserProfileRecord,
} from '../../types/pack';
import type { TimeMachineSnapshotRecord } from '../../types/v8';

interface TimeMachinePanelProps {
  trackId?: BenchmarkTrackId;
  profile?: UserProfileRecord;
  onNotify: (msg: string) => void;
}

interface PendingTimeMachineAudioTake {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  vadMetrics: LocalAcousticVadMetrics;
}

const AudioClipPlayer: React.FC<{ take?: SpeakingTakeRecord }> = ({ take }) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!take) {
      setUrl(null);
      return;
    }
    let active = true;
    let createdUrl: string | null = null;
    const mediaId = take.mediaId || take.takeId;
    void db.audioBlobs
      .get(mediaId)
      .then((rec) => {
        if (!active || !rec?.blob) {
          if (active) setUrl(null);
          return;
        }
        createdUrl = URL.createObjectURL(rec.blob);
        setUrl(createdUrl);
      })
      .catch(() => {
        if (active) setUrl(null);
      });
    return () => {
      active = false;
      if (createdUrl) {
        const toRevoke = createdUrl;
        window.setTimeout(() => URL.revokeObjectURL(toRevoke), 1000);
      }
    };
  }, [take?.takeId, take?.mediaId, take?.hasLocalBlob]);

  if (!url) return null;
  return (
    <audio controls src={url} className="w-full h-8">
      您的浏览器不支持音频播放
    </audio>
  );
};

/**
 * V8.1 "English Time Machine" — Monthly 10-Minute Bare-Test Snapshots.
 * Lives strictly inside `我的档案 → 能力总览` (zero new navigation tabs).
 * Purely deterministic local metrics (TTR, avg sentence length, B2/C1 ratio, collocation hits, WPM/filler rate).
 */
export const TimeMachinePanel: React.FC<TimeMachinePanelProps> = ({
  trackId: propTrackId,
  profile: propProfile,
  onNotify,
}) => {
  const liveProfile = useLiveQuery(() => db.profile.get('singleton'), []);
  const snapshots =
    useLiveQuery(() => db.timeMachineSnapshots.orderBy('createdAt').toArray(), []) ?? [];
  const allTakes = useLiveQuery(() => db.speakingTakes.toArray(), []) ?? [];
  const enrolledCollocs =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('colloc').toArray(), []) ?? [];

  const hydratedProfile = useMemo(
    () => hydrateProfileV9Defaults(propProfile ?? liveProfile),
    [propProfile, liveProfile]
  );
  const effectiveTrackId: BenchmarkTrackId =
    propTrackId ||
    hydratedProfile.activeTrackId ||
    ((propProfile ?? liveProfile)?.pureEnglishMode ? 'general' : 'ielts');

  const trackPrompts = useMemo(
    () => getTimeMachinePromptsForTrack(effectiveTrackId),
    [effectiveTrackId]
  );

  const [dict, setDict] = useState<LookupDictPack | null>(null);
  const [activePrompt, setActivePrompt] = useState<TimeMachinePromptSpec | null>(null);
  const [draftText, setDraftText] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [hasPendingAudioTake, setHasPendingAudioTake] = useState(false);
  const [compareMode, setCompareMode] = useState<'writing' | 'speaking'>('writing');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const draftTextRef = useRef('');
  const pendingAudioTakeRef = useRef<PendingTimeMachineAudioTake | null>(null);

  const setDraftTextSynced = (next: string) => {
    draftTextRef.current = next;
    setDraftText(next);
  };

  useEffect(() => {
    let alive = true;
    void loadLookupDictionary()
      .then((d) => {
        if (alive) setDict(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
      pendingAudioTakeRef.current = null;
    };
  }, []);

  const recorder = useAudioRecorder({
    itemKey: activePrompt ? activePrompt.promptId : 'idle',
    enableSpeechRecognition: true,
    onTranscript: (joined) => {
      setDraftTextSynced(joined);
    },
    onRecorded: (res) => {
      const durSec = Math.max(1, Math.round(res.durationSec));
      if (res.transcript && !draftTextRef.current.trim()) {
        setDraftTextSynced(res.transcript);
      }
      pendingAudioTakeRef.current = {
        blob: res.blob,
        mimeType: res.mimeType,
        durationSec: durSec,
        vadMetrics: res.vadMetrics,
      };
      setHasPendingAudioTake(true);
      setElapsedSec(durSec);
      onNotify(`原声录音已采集（${durSec}s），请核对转写文本后点击「封存快照」。`);
    },
    onError: (reason, err) => {
      if (reason === 'unsupported') {
        onNotify('当前浏览器未开放麦克风录音权限；你仍可手动输入/听写英文转写保存裸说快照。');
      } else {
        onNotify('未能启动麦克风：' + (err instanceof Error ? err.message : String(err || '权限被拒绝')));
      }
    },
  });

  const isRecording = recorder.isRecording;

  useEffect(() => {
    if (recorder.isRecording) {
      setElapsedSec(recorder.elapsedSeconds);
    }
  }, [recorder.isRecording, recorder.elapsedSeconds]);

  useEffect(() => {
    if (!timerRunning || !activePrompt || activePrompt.mode !== 'writing') return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => {
        if (s + 1 >= activePrompt.durationSec) {
          setTimerRunning(false);
          return activePrompt.durationSec;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, activePrompt]);

  const takesById = useMemo(
    () => new Map(allTakes.map((t) => [t.takeId, t])),
    [allTakes]
  );

  const modeSnapshots = useMemo(
    () => snapshots.filter((s) => s.mode === compareMode),
    [snapshots, compareMode]
  );

  // Auto-select earliest, middle, and latest snapshots (Day 1 / Day 30 / Day 60) when user hasn't picked custom ones
  const comparedSnapshots = useMemo(() => {
    if (modeSnapshots.length === 0) return [];
    const validCustom = selectedIds
      .map((id) => modeSnapshots.find((s) => s.snapshotId === id))
      .filter((x): x is TimeMachineSnapshotRecord => Boolean(x));
    if (validCustom.length >= 1) return validCustom.slice(0, 3);
    if (modeSnapshots.length <= 3) return modeSnapshots;
    return [
      modeSnapshots[0],
      modeSnapshots[Math.floor(modeSnapshots.length / 2)],
      modeSnapshots[modeSnapshots.length - 1],
    ];
  }, [modeSnapshots, selectedIds]);

  const baselineTs = modeSnapshots[0]?.createdAt ?? Date.now();
  const latestSnapshot =
    modeSnapshots[modeSnapshots.length - 1] ?? snapshots[snapshots.length - 1] ?? null;
  const proficiencyBadge = useMemo(
    () =>
      formatTrackProficiencyBadge({
        trackId: effectiveTrackId,
        profile: hydratedProfile,
        latestMetrics: latestSnapshot?.metrics ?? null,
      }),
    [effectiveTrackId, hydratedProfile, latestSnapshot]
  );
  const overallDelta =
    comparedSnapshots.length >= 2
      ? computeTimeMachineDelta(
          comparedSnapshots[0],
          comparedSnapshots[comparedSnapshots.length - 1]
        )
      : null;

  const stopSpeakingRecording = () => {
    recorder.stopRecording();
  };

  const startSpeakingBareRecording = async (prompt: TimeMachinePromptSpec) => {
    pendingAudioTakeRef.current = null;
    setHasPendingAudioTake(false);
    setElapsedSec(0);
    await recorder.startRecording({
      maxSeconds: prompt.durationSec,
      enableSpeechRecognition: true,
    });
  };

  const handleSaveSnapshot = async () => {
    if (!activePrompt) return;
    if (recorder.isRecording) {
      onNotify('请先停止裸说录音，核对转写文本后再封存快照。');
      return;
    }
    const finalDraftText = draftTextRef.current.trim();
    if (finalDraftText.length < 20) {
      onNotify('请先完成至少几句英文裸写或裸说转写（≥ 20 字符），再封存时光机快照。');
      return;
    }

    const loadedDict = dict || (await loadLookupDictionary().catch(() => null));
    const userCollocPhrases = enrolledCollocs
      .filter((c) => !activePrompt.topicTag || c.snapshot.topicTag === activePrompt.topicTag)
      .map((c) => c.snapshot.word);
    const effectiveDurationSec = Math.max(
      1,
      pendingAudioTakeRef.current?.durationSec ||
        elapsedSec ||
        (activePrompt.mode === 'speaking' ? 60 : 300)
    );
    const metrics = computeTimeMachineMetrics({
      mode: activePrompt.mode,
      text: finalDraftText,
      durationSec: effectiveDurationSec,
      dict: loadedDict,
      targetCollocations: [...activePrompt.benchmarkCollocations, ...userCollocPhrases],
    });

    // Only persist & pin the audio recording into IndexedDB when sealing the snapshot!
    let sealedAudioTakeId: string | undefined;
    const pendingTake = pendingAudioTakeRef.current;
    if (activePrompt.mode === 'speaking' && pendingTake) {
      const saved = await saveSpeakingTakeWithRetention({
        topicId: `time_machine:${activePrompt.promptId}`,
        trackId: effectiveTrackId,
        slotKey: `tm_${Date.now()}`,
        blob: pendingTake.blob,
        mimeType: pendingTake.mimeType,
        durationSec: pendingTake.durationSec,
        transcript: finalDraftText,
        vadMetrics: pendingTake.vadMetrics,
      });
      await db.speakingTakes.update(saved.takeId, {
        pinned: true,
        updatedAt: nextMonotonicTimestamp(saved.updatedAt),
      });
      sealedAudioTakeId = saved.takeId;
    }

    const record: TimeMachineSnapshotRecord = {
      snapshotId: `tm_${generateUuidV7()}`,
      mode: activePrompt.mode,
      promptId: activePrompt.promptId,
      promptTitle: activePrompt.title,
      topicTag: activePrompt.topicTag,
      createdAt: Date.now(),
      durationSec: effectiveDurationSec,
      rawText: finalDraftText,
      audioTakeId: sealedAudioTakeId,
      metrics,
    };

    await db.timeMachineSnapshots.put(record);
    await recordPracticeActivity({ field: 'outputCount', delta: 1 });
    playMilestoneChord();
    setCompareMode(activePrompt.mode);
    recorder.clearRecording();
    pendingAudioTakeRef.current = null;
    setHasPendingAudioTake(false);
    setActivePrompt(null);
    setDraftTextSynced('');
    setElapsedSec(0);
    setTimerRunning(false);
    onNotify('⏳ 阶段对比记录已保存！可在下方并排对比历史进步情况。');
  };

  const handleDeleteSnapshot = async (id: string) => {
    await db.timeMachineSnapshots.delete(id);
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    onNotify('已删除该条快照');
  };

  const toggleSelectForCompare = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const remSec = activePrompt ? Math.max(0, activePrompt.durationSec - elapsedSec) : 0;
  const isTimeUp = Boolean(activePrompt && activePrompt.mode === 'writing' && remSec <= 0);
  const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
  const ss = String(remSec % 60).padStart(2, '0');

  return (
    <div
      data-time-machine="true"
      className="p-5 rounded-2xl border border-indigo-500/30 bg-white dark:bg-slate-900 space-y-4 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              ⏳ 阶段进步对比 · 每月 10 分钟独立自测
            </h3>
            <span
              data-time-machine-proficiency-badge={effectiveTrackId}
              className="px-2.5 py-0.5 rounded-full bg-blue-600/12 text-blue-700 dark:text-blue-300 font-mono text-[11px] font-bold"
            >
              {proficiencyBadge}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-mono text-[10px] font-bold">
              纯本地确定性指标（非 AI 主观打分）
            </span>
          </div>
          <p className="text-slate-500">
            用固定题目不查词典、不看提示独立写/说一段，自动记录用词丰富度、平均句长、高阶词占比、常用搭配与语速停顿，并排对比第 1 天 → 第 30 天 → 第 60 天的真实进步。
          </p>
        </div>

        {!activePrompt && (
          <div className="flex flex-wrap gap-1.5">
            {trackPrompts.map((p) => (
              <button
                key={p.promptId}
                type="button"
                data-time-machine-prompt-btn={p.promptId}
                onClick={() => {
                  pendingAudioTakeRef.current = null;
                  setHasPendingAudioTake(false);
                  setActivePrompt(p);
                  setDraftTextSynced('');
                  setElapsedSec(0);
                  setTimerRunning(p.mode === 'writing');
                }}
                className="px-3 py-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/8 hover:bg-indigo-600 hover:text-white text-indigo-700 dark:text-indigo-300 font-bold inline-flex items-center gap-1 transition"
              >
                {p.mode === 'writing' ? <PenTool className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>{p.mode === 'writing' ? '裸写' : '裸说'} · {p.title.split('·')[1]?.trim().split('（')[0] || p.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Active Bare-Test Session (Strictly zero hints, zero LookupText, zero spellcheck!) */}
      {activePrompt && (
        <div
          data-time-machine-bare-session="true"
          data-no-lookup="true"
          className="p-4 rounded-2xl border-2 border-indigo-500/40 bg-indigo-50/30 dark:bg-indigo-950/20 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-extrabold text-sm text-indigo-900 dark:text-indigo-200">
              🔒 独立自测进行中：{activePrompt.title}
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-indigo-500/30 font-mono font-extrabold inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>剩余 {mm}:{ss}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  recorder.clearRecording();
                  pendingAudioTakeRef.current = null;
                  setHasPendingAudioTake(false);
                  setDraftTextSynced('');
                  setActivePrompt(null);
                  setTimerRunning(false);
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold"
              >
                取消
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
              ⚠️ 自测说明：已关闭词典查词、搭配提示与拼写自动纠错，请直接写出或说出你当前的真实水平。
            </div>
            <p className="font-serif text-sm text-slate-900 dark:text-white leading-relaxed select-none">
              {activePrompt.promptEn}
            </p>
            <p className="text-slate-500">{activePrompt.instructionsZh}</p>
          </div>

          {activePrompt.mode === 'speaking' && (
            <div className="flex flex-wrap items-center gap-2">
              {isRecording ? (
                <button
                  type="button"
                  onClick={stopSpeakingRecording}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white font-extrabold inline-flex items-center gap-1.5 animate-pulse"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>停止裸说录音 ({elapsedSec}s)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void startSpeakingBareRecording(activePrompt)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold inline-flex items-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{hasPendingAudioTake ? '重新采集原声录音' : '开始 2 分钟原声裸说'}</span>
                </button>
              )}
              {hasPendingAudioTake && (
                <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                  ✓ 原声已在内存就绪，点击下方「封存本次时光机快照」后正式保存并钉住
                </span>
              )}
            </div>
          )}

          <textarea
            rows={activePrompt.mode === 'writing' ? 7 : 4}
            value={draftText}
            disabled={isTimeUp}
            readOnly={isTimeUp}
            data-time-up={isTimeUp ? 'true' : undefined}
            onChange={(e) => {
              if (isTimeUp) return;
              setDraftTextSynced(e.target.value);
            }}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            placeholder={
              activePrompt.mode === 'writing'
                ? '在此直接裸写英文正文（不查词、不看范文）...'
                : '录音期间自动转写，或录后在此手动补全/听写你的口语原话以计算语速与停顿率...'
            }
            className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs sm:text-sm leading-6 focus:outline-none focus:border-indigo-500 disabled:opacity-65 disabled:cursor-not-allowed"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-slate-500">
              {isTimeUp ? '⏰ 倒计时已归零（输入已锁定） · ' : ''}当前词数：{(draftText.trim().match(/[A-Za-z]+/g) || []).length} 词 · 已用 {elapsedSec}s
            </span>
            <button
              type="button"
              onClick={() => void handleSaveSnapshot()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold"
            >
              ⏳ 封存本次时光机快照
            </button>
          </div>
        </div>
      )}

      {/* Historical Comparison Bar (Strictly hidden during active bare-test session!) */}
      {!activePrompt && (
      <div className="space-y-3" data-time-machine-history="true">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 font-bold">
            <button
              type="button"
              onClick={() => {
                setCompareMode('writing');
                setSelectedIds([]);
              }}
              className={`px-3 py-1.5 rounded-lg ${
                compareMode === 'writing'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              裸写快照 ({snapshots.filter((s) => s.mode === 'writing').length})
            </button>
            <button
              type="button"
              onClick={() => {
                setCompareMode('speaking');
                setSelectedIds([]);
              }}
              className={`px-3 py-1.5 rounded-lg ${
                compareMode === 'speaking'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              裸说快照 ({snapshots.filter((s) => s.mode === 'speaking').length})
            </button>
          </div>

          {overallDelta && (
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                Root-TTR {overallDelta.rootTtrDelta >= 0 ? `+${overallDelta.rootTtrDelta}` : overallDelta.rootTtrDelta}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-500/12 text-blue-700 dark:text-blue-300">
                均句长 {overallDelta.avgSentenceLengthDelta >= 0 ? `+${overallDelta.avgSentenceLengthDelta}` : overallDelta.avgSentenceLengthDelta} 词
              </span>
              <span className="px-2 py-0.5 rounded bg-violet-500/12 text-violet-700 dark:text-violet-300">
                B2–C1 {overallDelta.b2c1RatioDeltaPct >= 0 ? `+${overallDelta.b2c1RatioDeltaPct}%` : `${overallDelta.b2c1RatioDeltaPct}%`}
              </span>
              {overallDelta.wpmDelta !== null && (
                <span className="px-2 py-0.5 rounded bg-amber-500/12 text-amber-800 dark:text-amber-300">
                  语速 {overallDelta.wpmDelta >= 0 ? `+${overallDelta.wpmDelta}` : overallDelta.wpmDelta} WPM
                </span>
              )}
            </div>
          )}
        </div>

        {modeSnapshots.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-slate-500">
            还没有{compareMode === 'writing' ? '写作' : '口语'}初始记录。点击上方题目完成你的 <strong>第 1 次</strong> 独立自测，30 天和 60 天后再回来并排看进步！
          </div>
        ) : (
          <>
            {modeSnapshots.length > 3 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-500 font-bold">选择最多 3 条并排对比：</span>
                {modeSnapshots.map((s) => {
                  const picked = comparedSnapshots.some((c) => c.snapshotId === s.snapshotId);
                  return (
                    <button
                      key={s.snapshotId}
                      type="button"
                      onClick={() => toggleSelectForCompare(s.snapshotId)}
                      className={`px-2 py-0.5 rounded-lg border font-mono ${
                        picked
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {formatTimeMachineDayLabel(s.createdAt, baselineTs)} ({new Date(s.createdAt).toLocaleDateString()})
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {comparedSnapshots.map((snap) => {
                const dayLabel = formatTimeMachineDayLabel(snap.createdAt, baselineTs);
                const take = snap.audioTakeId ? takesById.get(snap.audioTakeId) : undefined;
                return (
                  <div
                    key={snap.snapshotId}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white font-mono font-extrabold text-[11px]">
                            {dayLabel}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {new Date(snap.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSnapshot(snap.snapshotId)}
                          title="删除该条快照"
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="font-bold text-slate-800 dark:text-slate-100 line-clamp-1" title={snap.promptTitle}>
                        {snap.promptTitle}
                      </div>

                      {/* Deterministic Local Metrics Grid */}
                      <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                          <div className="text-slate-400 font-sans text-[10px]">词汇多样性 (Root-TTR)</div>
                          <div className="font-extrabold text-slate-900 dark:text-white">
                            {(snap.metrics.rootTtr ?? 0).toFixed(2)} <span className="text-[10px] font-normal text-slate-400">({snap.metrics.wordCount}词)</span>
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                          <div className="text-slate-400 font-sans text-[10px]">平均句长</div>
                          <div className="font-extrabold text-slate-900 dark:text-white">
                            {snap.metrics.avgSentenceLength} 词/句
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                          <div className="text-slate-400 font-sans text-[10px]">B2–C1 词占比</div>
                          <div className="font-extrabold text-violet-700 dark:text-violet-300">
                            {(snap.metrics.b2c1Ratio * 100).toFixed(1)}%
                          </div>
                        </div>
                        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                          <div className="text-slate-400 font-sans text-[10px]">目标搭配命中</div>
                          <div className="font-extrabold text-emerald-700 dark:text-emerald-300">
                            {snap.metrics.targetCollocHits} 组
                          </div>
                        </div>
                        {snap.mode === 'speaking' && (
                          <>
                            <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                              <div className="text-slate-400 font-sans text-[10px]">语速 (WPM)</div>
                              <div className="font-extrabold text-blue-600 dark:text-blue-400">
                                {snap.metrics.wpm ?? '—'}
                              </div>
                            </div>
                            <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
                              <div className="text-slate-400 font-sans text-[10px]">停顿/填充词率</div>
                              <div className="font-extrabold text-amber-700 dark:text-amber-300">
                                {snap.metrics.fillerRatePer100Words} /百词
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      {take && <AudioClipPlayer take={take} />}

                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 font-serif text-[11px] text-slate-700 dark:text-slate-300 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                        {snap.rawText}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      )}
    </div>
  );
};
