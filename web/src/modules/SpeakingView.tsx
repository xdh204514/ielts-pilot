import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { TopicPersonalLexiconPanel } from '../components/TopicPersonalLexiconPanel';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  db,
  recordPracticeActivity,
} from '../db/db';
import { playSuccessDing } from '../engine/soundEffects';
import {
  SpeakingSlotCard,
  type SpeakingSlotDefinition,
} from '../features/speaking/SpeakingSlotCard';
import {
  saveSpeakingTakeWithRetention,
  startRecordingCountdown,
} from '../features/speaking/speakingTimer';

const Part2TopicTreePanel = lazyWithRetry(() =>
  import('../features/speaking/Part2TopicTreePanel').then((m) => ({
    default: m.Part2TopicTreePanel,
  }))
);
const Fluency432Modal = lazyWithRetry(() =>
  import('../features/speaking/Fluency432Modal').then((m) => ({
    default: m.Fluency432Modal,
  }))
);

interface SpeakingViewProps {
  activeLessonId?: string;
  initialSubMode?: 'studio' | 'mother_tree' | 'fluency_432' | 'archive';
  onNotify: (msg: string) => void;
  onCompleteFlow?: () => void;
}

type SpeechRecInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export const SpeakingView: React.FC<SpeakingViewProps> = ({
  activeLessonId,
  initialSubMode,
  onNotify,
  onCompleteFlow,
}) => {
  const allTopics = useLiveQuery(() => db.speakingItems.toArray(), []);
  const allTakes = useLiveQuery(
    () =>
      db.speakingTakes
        .orderBy('recordedAt')
        .reverse()
        .toArray()
        .then((rows) => rows.filter((t) => !t.topicId.startsWith('time_machine:'))),
    []
  );

  const [subMode, setSubMode] = useState<'studio' | 'mother_tree' | 'fluency_432' | 'archive'>(
    initialSubMode ?? 'studio'
  );

  useEffect(() => {
    if (initialSubMode) {
      setSubMode(initialSubMode);
    }
  }, [initialSubMode]);
  const [partFilter, setPartFilter] = useState<'all' | 'part1' | 'part2_3'>('all');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [stage, setStage] = useState<'prep' | 'record'>('prep');
  const [prepSeconds, setPrepSeconds] = useState(60);
  const [prepRunning, setPrepRunning] = useState(false);

  const [keywords, setKeywords] = useState('');
  const [showSampleKeywords, setShowSampleKeywords] = useState(false);
  const [showHiddenNotes, setShowHiddenNotes] = useState(false);
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  const [recSeconds, setRecSeconds] = useState(0);
  const [isWarning10s, setIsWarning10s] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [wakeLockOn, setWakeLockOn] = useState(false);
  const [lowStorageMb, setLowStorageMb] = useState<number | null>(null);
  const [addedCollocs, setAddedCollocs] = useState<Record<string, boolean>>({});

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recStartMsRef = useRef<number>(0);
  const stopCountdownRef = useRef<(() => void) | null>(null);
  const speechRecRef = useRef<SpeechRecInstance | null>(null);
  const liveTranscriptRef = useRef<string>('');
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const filteredTopics = useMemo(() => {
    const list = allTopics || [];
    if (partFilter === 'all') return list;
    return list.filter((t) => (t.part || 'part2_3') === partFilter);
  }, [allTopics, partFilter]);

  const currentTopic = useMemo(() => {
    if (filteredTopics.length === 0) return null;
    return filteredTopics.find((t) => t.itemId === selectedTopicId) || filteredTopics[0];
  }, [filteredTopics, selectedTopicId]);

  const checkStorageQuota = async () => {
    try {
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate();
        if (est.quota && est.usage !== undefined) {
          const remMb = Math.round((est.quota - est.usage) / (1024 * 1024));
          setLowStorageMb(remMb < 50 ? remMb : null);
        }
      }
    } catch {
      // Ignore quota estimation failure
    }
  };

  useEffect(() => {
    void checkStorageQuota();
    return () => {
      stopCountdownRef.current?.();
      try {
        speechRecRef.current?.stop();
      } catch {}
      void wakeLockRef.current?.release?.();
    };
  }, []);

  useEffect(() => {
    if (!currentTopic) return;
    let active = true;
    // Anti-spoiler reset on topic change (Guardrails §1.1): NEVER pre-fill sampleKeywords!
    setShowSampleKeywords(false);
    setShowHiddenNotes(false);
    setPrepSeconds(60);
    setPrepRunning(false);
    setStage(currentTopic.part === 'part1' ? 'record' : 'prep');

    void db.speakingSessions.get(currentTopic.itemId).then((sess) => {
      if (!active) return;
      setKeywords(sess?.keywords ?? '');
    });
    return () => {
      active = false;
    };
  }, [currentTopic?.itemId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!prepRunning) return;
    const id = window.setInterval(() => {
      setPrepSeconds((s) => {
        if (s <= 1) {
          setPrepRunning(false);
          setStage('record');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [prepRunning]);

  // E4 Race Fix: Only write keywords metadata to speakingSessions (recordings live solely in speakingTakes!)
  const handleKeywordsChange = async (val: string) => {
    setKeywords(val);
    if (!currentTopic) return;
    const updated = await db.speakingSessions.update(currentTopic.itemId, {
      keywords: val,
      updatedAt: Date.now(),
    });
    if (updated === 0) {
      await db.speakingSessions.put({
        sessionId: currentTopic.itemId,
        title: currentTopic.title,
        keywords: val,
        updatedAt: Date.now(),
      });
    }
  };

  const slotDefinitions: SpeakingSlotDefinition[] = useMemo(() => {
    if (!currentTopic) return [];
    if (currentTopic.part === 'part1') {
      const qs = currentTopic.bullets.length >= 2 ? currentTopic.bullets : currentTopic.part3Questions.map((q) => q.question);
      return qs.slice(0, 3).map((qText, i) => ({
        key: `part1_q${i + 1}`,
        label: `Part 1 20秒快答 Q${i + 1} / ${Math.min(3, qs.length)}（限时 20 秒自动停录）`,
        promptText: qText,
        hint: currentTopic.part3Questions[i]?.angle_hint || '直接表态 + 1 个具体生活细节，20 秒内自然收尾',
        maxSec: 20,
      }));
    }
    const q1 = currentTopic.part3Questions[0];
    const q2 = currentTopic.part3Questions[1] || currentTopic.part3Questions[0];
    return [
      {
        key: 'part2',
        label: '第一段 · Part 2 个人话题独白 (限时 120 秒自动停录)',
        promptText: currentTopic.cueCard,
        hint: '看着上方关键词提示自然不看稿讲述，注意回忆过去经历时使用过去时态',
        maxSec: 120,
      },
      {
        key: 'part3_q1',
        label: '第二段 · Part 3 考官深入追问 1 (限时 45 秒自动停录)',
        promptText: q1.question,
        hint: q1.angle_hint,
        maxSec: 45,
      },
      {
        key: 'part3_q2',
        label: '第三段 · Part 3 考官深入追问 2 (限时 45 秒自动停录)',
        promptText: q2.question,
        hint: q2.angle_hint,
        maxSec: 45,
      },
    ];
  }, [currentTopic]);

  const stopSlotRecording = () => {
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

  const startSlotRecording = async (slot: SpeakingSlotDefinition) => {
    if (!currentTopic) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify('当前浏览器未开放麦克风录音权限');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        if (nav.wakeLock) {
          wakeLockRef.current = await nav.wakeLock.request('screen');
          setWakeLockOn(true);
        }
      } catch {
        setWakeLockOn(false);
      }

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
      setLiveTranscript('');
      setRecSeconds(0);
      setIsWarning10s(false);
      setActiveSlot(slot.key);

      // E3: Best-effort browser SpeechRecognition (gracefully degrades offline/iPad)
      try {
        const SpeechCtor = (
          window as unknown as {
            SpeechRecognition?: new () => SpeechRecInstance;
            webkitSpeechRecognition?: new () => SpeechRecInstance;
          }
        ).SpeechRecognition ||
          (
            window as unknown as {
              webkitSpeechRecognition?: new () => SpeechRecInstance;
            }
          ).webkitSpeechRecognition;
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
            setLiveTranscript(joined);
          };
          sr.onerror = () => {};
          sr.start();
          speechRecRef.current = sr;
        }
      } catch {
        // Fallback to manual / iOS keyboard dictation
      }

      const topicSnapshot = currentTopic;
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        try {
          await wakeLockRef.current?.release();
        } catch {}
        wakeLockRef.current = null;
        setWakeLockOn(false);

        const actualMime = recorder.mimeType || preferredMime || 'audio/mp4';
        const blob = new Blob(chunksRef.current, { type: actualMime });
        const durSec = Math.max(1, Math.round((Date.now() - recStartMsRef.current) / 1000));

        await saveSpeakingTakeWithRetention({
          topicId: topicSnapshot.itemId,
          slotKey: slot.key,
          lessonId: activeLessonId,
          blob,
          mimeType: actualMime,
          durationSec: durSec,
          transcript: liveTranscriptRef.current,
        });

        await recordPracticeActivity({
          field: 'outputCount',
          delta: 1,
          completedStepId: buildFlowStepId('speaking'),
        });
        await checkStorageQuota();

        setActiveSlot(null);
        setIsWarning10s(false);
        playSuccessDing();
        onNotify(`录音已保存（${durSec} 秒），支持「起点 vs 最新版」并排对比回听！`);
      };

      recorderRef.current = recorder;
      recorder.start();

      // E5: Auto-stop exactly at slot.maxSec with last-10s color warning
      stopCountdownRef.current = startRecordingCountdown({
        maxSec: slot.maxSec,
        onTick: ({ elapsedSec, isWarning }) => {
          setRecSeconds(elapsedSec);
          setIsWarning10s(isWarning);
        },
        onAutoStop: () => stopSlotRecording(),
      });
    } catch (err) {
      setActiveSlot(null);
      onNotify('未能启动麦克风：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleCleanupUnpinned = async () => {
    const unpinned = (allTakes || []).filter((t) => !t.pinned).slice(10);
    if (unpinned.length > 0) {
      const takeIds = unpinned.map((t) => t.takeId);
      const mediaIds = unpinned.map((t) => t.mediaId || t.takeId);
      await db.transaction('rw', [db.speakingTakes, db.audioBlobs], async () => {
        await db.speakingTakes.bulkDelete(takeIds);
        await db.audioBlobs.bulkDelete(mediaIds);
      });
      await checkStorageQuota();
      onNotify(`已清理 ${unpinned.length} 条较早的非钉住录音`);
    }
  };

  const handleAddSpeakingColloc = async (phrase: string, zh: string) => {
    const itemId = `speak_colloc:${phrase.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    await addOrGetFsrsCard({
      itemId,
      source: '口语地道表达',
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        topicTag: currentTopic?.topicTag,
        detail: `口语话题《${currentTopic?.title || ''}》表达：${phrase}`,
      },
    });
    playSuccessDing();
    setAddedCollocs((prev) => ({ ...prev, [phrase]: true }));
    onNotify(`已将「${phrase}」加入词库`);
  };

  if (!currentTopic) {
    return <div className="p-10 text-center text-xs text-slate-500">正在加载口语题库...</div>;
  }

  const currentTopicTakes = (allTakes || []).filter((t) => t.topicId === currentTopic.itemId);
  const recordedSlotSet = new Set(currentTopicTakes.map((t) => t.slotKey));
  const keywordCount = keywords.trim() ? keywords.trim().split(/[\s/|,]+/).filter(Boolean).length : 0;

  const archivedTopicsSummary = Array.from(
    new Set((allTakes || []).map((t) => t.topicId))
  ).map((tid) => {
    const topicMeta = (allTopics || []).find((x) => x.itemId === tid);
    const takesForTopic = (allTakes || []).filter((t) => t.topicId === tid);
    return {
      topicId: tid,
      title: topicMeta?.title || tid,
      count: takesForTopic.length,
    };
  });

  return (
    <div className="space-y-4 animate-fade-up text-xs">
      {lowStorageMb !== null && (
        <div className="p-3 rounded-2xl bg-rose-500/12 border border-rose-500/30 flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-rose-700 dark:text-rose-300">
            ⚠️ 浏览器剩余存储配额仅剩 {lowStorageMb} MB（低于 50 MB 安全线），建议清理旧录音释放空间。
          </span>
          <button
            type="button"
            onClick={() => void handleCleanupUnpinned()}
            className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
          >
            一键清理旧录音（保留钉住起点）
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setSubMode('studio')}
            className={`px-3.5 py-2 rounded-xl font-bold ${
              subMode === 'studio' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🎙️ 口语连考录音室
          </button>
          <button
            type="button"
            onClick={() => setSubMode('mother_tree')}
            className={`px-3.5 py-2 rounded-xl font-bold ${
              subMode === 'mother_tree' ? 'bg-emerald-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🌳 Part 2 四大母题串题树
          </button>
          <button
            type="button"
            onClick={() => {
              if (currentTopic.part === 'part1') {
                const firstP2 = (allTopics || []).find((t) => t.part !== 'part1');
                if (firstP2) {
                  setPartFilter('part2_3');
                  setSelectedTopicId(firstP2.itemId);
                }
              }
              setSubMode('fluency_432');
            }}
            className={`px-3.5 py-2 rounded-xl font-bold ${
              subMode === 'fluency_432' ? 'bg-amber-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            ⚡ 4-3-2 提速复述法
          </button>
          <button
            type="button"
            onClick={() => setSubMode('archive')}
            className={`px-3.5 py-2 rounded-xl font-bold ${
              subMode === 'archive' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🗂️ 历史多版录音库 ({(allTakes || []).length} 段)
          </button>
        </div>
        {wakeLockOn && (
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold">
            🔆 录音常亮保护中
          </span>
        )}
      </div>

      {subMode === 'mother_tree' ? (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载四大母题串题树...</div>}>
          <Part2TopicTreePanel
            topics={allTopics || []}
            takes={allTakes || []}
            onSelectTopicForStudio={(tid) => {
              setPartFilter('part2_3');
              setSelectedTopicId(tid);
              setSubMode('studio');
            }}
            onLaunchFluency432={(tid) => {
              setPartFilter('part2_3');
              setSelectedTopicId(tid);
              setSubMode('fluency_432');
            }}
          />
        </Suspense>
      ) : subMode === 'fluency_432' ? (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 4-3-2 提速复述法...</div>}>
          <Fluency432Modal
            topic={
              currentTopic.part === 'part1'
                ? (allTopics || []).find((t) => t.part !== 'part1') || currentTopic
                : currentTopic
            }
            existingTakes={currentTopicTakes}
            onNotify={onNotify}
          />
        </Suspense>
      ) : subMode === 'archive' ? (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="text-base font-extrabold">我的口语历史录音成长档案</div>
          {archivedTopicsSummary.length === 0 ? (
            <div className="py-12 text-center text-slate-500">尚未录制口语样本，切回录音室录下你的第一版起点吧！</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {archivedTopicsSummary.map((item) => (
                <button
                  key={item.topicId}
                  type="button"
                  onClick={() => {
                    setPartFilter('all');
                    setSelectedTopicId(item.topicId);
                    setStage('record');
                    setSubMode('studio');
                  }}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-left flex items-center justify-between gap-2"
                >
                  <span className="font-bold text-sm">{item.title}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold shrink-0">
                    共 {item.count} 版录音
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 gap-0.5">
                {(
                  [
                    { id: 'all', label: `全部题卡 (${(allTopics || []).length})` },
                    { id: 'part1', label: 'Part 1 日常快答' },
                    { id: 'part2_3', label: 'Part 2+3 话题连考' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPartFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg font-extrabold ${
                      partFilter === tab.id ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {currentTopic.part === 'part1' && (
                <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-500/25 space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-blue-800 dark:text-blue-200">
                    <span>⚡ Part 1 20 秒限时快答进度</span>
                    <span className="font-mono">
                      已完成 {slotDefinitions.filter((s) => recordedSlotSet.has(s.key)).length} / {slotDefinitions.length} 题
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-blue-200/70 dark:bg-blue-900/60 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all"
                      style={{
                        width: `${Math.round(
                          (slotDefinitions.filter((s) => recordedSlotSet.has(s.key)).length /
                            Math.max(1, slotDefinitions.length)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {currentTopic.part !== 'part1' && (
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
                  <button
                    type="button"
                    onClick={() => setStage('prep')}
                    className={`px-3 py-1.5 rounded-lg font-bold ${stage === 'prep' ? 'bg-blue-600 text-white' : ''}`}
                  >
                    1. 60秒提纲准备
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage('record')}
                    className={`px-3 py-1.5 rounded-lg font-bold ${stage === 'record' ? 'bg-blue-600 text-white' : ''}`}
                  >
                    2. 连续三段录音 ({recordedSlotSet.size}/{slotDefinitions.length})
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {filteredTopics.map((t, i) => (
                <button
                  key={t.itemId}
                  type="button"
                  onClick={() => setSelectedTopicId(t.itemId)}
                  className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                    t.itemId === currentTopic.itemId
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  #{i + 1} {t.title.split('（')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-500 font-semibold">话题辐射：</span>
              {currentTopic.linkedThemes.map((th) => (
                <span key={th} className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-medium">
                  {th}
                </span>
              ))}
            </div>
            <div className="text-sm sm:text-base font-bold pt-1">{currentTopic.cueCard}</div>
            <ul className="list-disc pl-5 text-slate-600 dark:text-slate-400 space-y-0.5">
              {currentTopic.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>

          {/* V8.1 Anti-Spoiler Cross-Module Topic Personal Lexicon Panel (collapsed by default) */}
          <TopicPersonalLexiconPanel
            topicTag={currentTopic.topicTag}
            resetKey={currentTopic.itemId}
            onNotify={onNotify}
          />

          {/* Opt-in Sample Keywords Toggle (Anti-Spoiler: hidden by default for both Part 1 20s & Part 2) */}
          <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                🔑 {currentTopic.part === 'part1' ? 'Part 1 20 秒快答关键词提示' : 'Part 2 考官参考关键词'}
              </span>
              <button
                type="button"
                data-toggle-sample-keywords="true"
                onClick={() => setShowSampleKeywords((v) => !v)}
                className="px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold"
              >
                {showSampleKeywords ? '隐藏参考关键词 ▲' : '按需展开参考关键词（默认折叠防透题）'}
              </button>
            </div>
            {showSampleKeywords && (
              <div
                data-sample-keywords-content="true"
                className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/25 font-mono text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2"
              >
                <span>{currentTopic.sampleKeywords}</span>
                {currentTopic.part !== 'part1' && stage === 'prep' && (
                  <button
                    type="button"
                    onClick={() => void handleKeywordsChange(currentTopic.sampleKeywords)}
                    className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-sans font-bold text-[11px]"
                  >
                    填入白板修改
                  </button>
                )}
              </div>
            )}
          </div>

          {stage === 'prep' && currentTopic.part !== 'part1' ? (
            <div className="p-5 rounded-2xl border-2 border-dashed border-amber-500/50 bg-amber-500/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  ⏱️ 考场 1 分钟关键词白板（不超过 15 个英文词，严禁背整篇稿）：
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-base">{prepSeconds}s</span>
                  <button
                    type="button"
                    onClick={() => setPrepRunning((r) => !r)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                  >
                    {prepRunning ? '暂停' : '▶ 开始 60s 计时'}
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={keywords}
                onChange={(e) => void handleKeywordsChange(e.target.value)}
                placeholder="用 / 分隔关键词..."
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-base"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={keywordCount > 15 ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                  已写关键词：{keywordCount} / 15
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPrepRunning(false);
                    setStage('record');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
                >
                  🎙️ 开始模拟口语录音 →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {currentTopic.part === 'part1' && (
                <div className="p-3 rounded-2xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-500/25 space-y-1.5">
                  <div className="flex items-center justify-between font-bold text-blue-800 dark:text-blue-200">
                    <span>⚡ Part 1 20 秒限时快答进度</span>
                    <span className="font-mono">
                      已完成 {slotDefinitions.filter((s) => recordedSlotSet.has(s.key)).length} / {slotDefinitions.length} 题
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-blue-200/70 dark:bg-blue-900/60 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all"
                      style={{
                        width: `${Math.round(
                          (slotDefinitions.filter((s) => recordedSlotSet.has(s.key)).length /
                            Math.max(1, slotDefinitions.length)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {currentTopic.part !== 'part1' && (
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80">
                  📝 你的提示词白板：<strong className="font-mono">{keywords || '(无提示词裸考)'}</strong>
                </div>
              )}

              <div className="space-y-2.5">
                {slotDefinitions.map((slot) => (
                  <SpeakingSlotCard
                    key={slot.key}
                    slot={slot}
                    takes={currentTopicTakes.filter((t) => t.slotKey === slot.key)}
                    isRecording={activeSlot === slot.key}
                    anySlotRecording={activeSlot !== null}
                    recSeconds={recSeconds}
                    isWarningLast10s={isWarning10s}
                    liveTranscript={activeSlot === slot.key ? liveTranscript : ''}
                    onStartRecord={() => void startSlotRecording(slot)}
                    onStopRecord={stopSlotRecording}
                    onNotify={onNotify}
                  />
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">🎧 录后核对参考思路与地道搭配：</span>
                  <button
                    type="button"
                    onClick={() => setShowHiddenNotes((v) => !v)}
                    className="text-blue-600 dark:text-blue-400 font-semibold"
                  >
                    {showHiddenNotes ? '收起参考思路 ▲' : '展开参考思路与常用搭配 ▼'}
                  </button>
                </div>
                {showHiddenNotes && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                    <pre className="whitespace-pre-wrap font-sans text-slate-700 dark:text-slate-300 leading-relaxed">
                      {currentTopic.hiddenStoryNotes}
                    </pre>
                    <div className="flex flex-wrap gap-2">
                      {currentTopic.collocations.map((col) => {
                        const added = Boolean(addedCollocs[col.phrase]);
                        return (
                          <button
                            key={col.phrase}
                            type="button"
                            disabled={added}
                            onClick={() => void handleAddSpeakingColloc(col.phrase, col.zh)}
                            className={`px-3 py-1 rounded-xl font-semibold ${
                              added ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'bg-blue-600 text-white'
                            }`}
                          >
                            {added ? `✓ 已收藏: ${col.phrase}` : `+ 收藏: ${col.phrase} (${col.zh})`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
                {onCompleteFlow && recordedSlotSet.size >= 1 && (
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={onCompleteFlow}
                      className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold"
                    >
                      🎉 完成今日口语产出打卡
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
