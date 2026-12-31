import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  FolderOpen,
  GitBranch,
  Headphones,
  Key,
  Mic,
  Play,
  Plus,
  Sun,
  Zap,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { HydraulicCollapse } from '../components/FluidMotion';
import { TopicPersonalLexiconPanel } from '../components/TopicPersonalLexiconPanel';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  db,
  recordPracticeActivity,
} from '../db/db';
import { playSuccessDing } from '../engine/soundEffects';
import { useAudioRecorder } from '../engine/useAudioRecorder';
import {
  SpeakingSlotCard,
  type SpeakingSlotDefinition,
} from '../features/speaking/SpeakingSlotCard';
import { saveSpeakingTakeWithRetention } from '../features/speaking/speakingTimer';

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
        .then((rows) =>
          rows.filter(
            (t) =>
              (!t.trackId || t.trackId === 'ielts') && !t.topicId.startsWith('time_machine:')
          )
        ),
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
  const [lowStorageMb, setLowStorageMb] = useState<number | null>(null);
  const [addedCollocs, setAddedCollocs] = useState<Record<string, boolean>>({});

  const recordingContextRef = useRef<{
    topicId: string;
    slotKey: string;
    lessonId?: string;
  } | null>(null);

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
  }, []);

  const recorder = useAudioRecorder({
    itemKey: currentTopic?.itemId || 'none',
    enableSpeechRecognition: true,
    warningLeadSeconds: 10,
    onRecorded: (res) => {
      const ctx = recordingContextRef.current;
      recordingContextRef.current = null;
      if (!ctx) return;
      const durSec = Math.max(1, Math.round(res.durationSec));
      void (async () => {
        await saveSpeakingTakeWithRetention({
          topicId: ctx.topicId,
          slotKey: ctx.slotKey,
          lessonId: ctx.lessonId,
          blob: res.blob,
          mimeType: res.mimeType,
          durationSec: durSec,
          transcript: res.transcript || undefined,
          vadMetrics: res.vadMetrics,
        });
        await recordPracticeActivity({
          field: 'outputCount',
          delta: 1,
          completedStepId: buildFlowStepId('speaking'),
        });
        await checkStorageQuota();
        playSuccessDing();
        onNotify(`录音已保存（${durSec} 秒），支持「起点 vs 最新版」并排对比回听！`);
      })();
    },
    onError: (reason, err) => {
      recordingContextRef.current = null;
      if (reason === 'unsupported') {
        onNotify('当前浏览器未开放麦克风录音权限');
      } else {
        onNotify(
          '未能启动麦克风：' + (err instanceof Error ? err.message : String(err || '权限被拒绝'))
        );
      }
    },
  });

  const activeSlot = recorder.isRecording ? recorder.activeTag : null;
  const recSeconds = recorder.elapsedSeconds;
  const isWarning10s = recorder.isWarningLast10s;
  const liveTranscript = recorder.liveTranscript;
  const wakeLockOn = recorder.wakeLockActive;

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
    recorder.stopRecording();
  };

  const startSlotRecording = async (slot: SpeakingSlotDefinition) => {
    if (!currentTopic) return;
    recordingContextRef.current = {
      topicId: currentTopic.itemId,
      slotKey: slot.key,
      lessonId: activeLessonId,
    };
    const started = await recorder.startRecording({
      maxSeconds: slot.maxSec,
      tag: slot.key,
      enableSpeechRecognition: true,
      enableWakeLock: true,
    });
    if (!started) {
      recordingContextRef.current = null;
    }
  };

  const handleCleanupUnpinned = async () => {
    const unpinned = (allTakes || []).filter((t) => !t.pinned).slice(10);
    if (unpinned.length > 0) {
      const takeIds = unpinned.map((t) => t.takeId);
      const mediaIds = unpinned.map((t) => t.mediaId || t.takeId);
      const remoteMediaIds = unpinned
        .filter((t) => Boolean(t.remoteAudioKey))
        .map((t) => t.mediaId || t.takeId);
      await db.transaction('rw', [db.speakingTakes, db.audioBlobs], async () => {
        await db.speakingTakes.bulkDelete(takeIds);
        await db.audioBlobs.bulkDelete(mediaIds);
      });
      if (remoteMediaIds.length > 0) {
        void import('../sync/mediaSync')
          .then((m) => m.deleteRemoteAudioMediaBatch(remoteMediaIds))
          .catch(() => {});
      }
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
    return (
      <div className="p-10 text-center text-xs text-[var(--ink-muted)]">
        正在加载口语题库...
      </div>
    );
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

  const part1DoneCount = slotDefinitions.filter((s) => recordedSlotSet.has(s.key)).length;

  return (
    <div className="space-y-4 animate-fade-up text-xs sm:text-sm">
      {lowStorageMb !== null && (
        <div className="surface-card rounded-2xl p-4 border-l-2 border-l-[var(--status-danger)] flex flex-wrap items-center justify-between gap-3">
          <span className="font-medium text-[var(--status-danger)] inline-flex items-center gap-2 text-xs sm:text-sm">
            <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>
              浏览器剩余存储配额仅剩 {lowStorageMb} MB（低于 50 MB 安全线），建议清理旧录音释放空间。
            </span>
          </span>
          <button
            type="button"
            onClick={() => void handleCleanupUnpinned()}
            className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--status-danger)] text-white text-xs font-medium transition"
          >
            一键清理旧录音（保留钉住起点）
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 surface-card rounded-2xl p-2">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setSubMode('studio')}
            className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition ${
              subMode === 'studio'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Mic className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>口语连考录音室</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('mother_tree')}
            className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition ${
              subMode === 'mother_tree'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <GitBranch className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>Part 2 四大母题串题树</span>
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
            className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition ${
              subMode === 'fluency_432'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Zap className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>4-3-2 提速复述法</span>
          </button>
          <button
            type="button"
            onClick={() => setSubMode('archive')}
            className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition ${
              subMode === 'archive'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <FolderOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>历史多版录音库 ({(allTakes || []).length} 段)</span>
          </button>
        </div>
        {wakeLockOn && (
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium inline-flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>录音常亮保护中</span>
          </span>
        )}
      </div>

      {subMode === 'mother_tree' ? (
        <Suspense
          fallback={
            <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
              加载四大母题串题树...
            </div>
          }
        >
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
        <Suspense
          fallback={
            <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
              加载 4-3-2 提速复述法...
            </div>
          }
        >
          <Fluency432Modal
            topic={
              currentTopic.part === 'part1'
                ? (allTopics || []).find((t) => t.part !== 'part1') || currentTopic
                : currentTopic
            }
            existingTakes={currentTopicTakes}
            onBackToStudio={() => setSubMode('studio')}
            onNotify={onNotify}
          />
        </Suspense>
      ) : subMode === 'archive' ? (
        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="text-base font-semibold text-[var(--ink-primary)]">
            我的口语历史录音成长档案
          </div>
          {archivedTopicsSummary.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--ink-muted)]">
              尚未录制口语样本，切回录音室录下你的第一版起点吧。
            </div>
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
                  className="p-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] text-left flex items-center justify-between gap-2 transition"
                >
                  <span
                    className="font-semibold text-sm text-[var(--ink-primary)] truncate"
                    title={item.title}
                  >
                    {item.title}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium tabular-nums shrink-0">
                    共 {item.count} 版录音
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div
            className={`space-y-3 pb-4 border-b border-[var(--border-hairline)] transition-opacity duration-200 ${
              activeSlot !== null ? 'opacity-45 pointer-events-none' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 gap-1">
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
                    className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      partFilter === tab.id
                        ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {currentTopic.part !== 'part1' && (
                <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setStage('prep')}
                    className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      stage === 'prep'
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    1. 60秒提纲准备
                  </button>
                  <button
                    type="button"
                    onClick={() => setStage('record')}
                    className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      stage === 'record'
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    2. 连续三段录音 ({recordedSlotSet.size}/{slotDefinitions.length})
                  </button>
                </div>
              )}
            </div>

            {filteredTopics.length > 6 ? (
              (() => {
                const curIdx = Math.max(
                  0,
                  filteredTopics.findIndex((t) => t.itemId === currentTopic.itemId)
                );
                return (
                  <details className="group space-y-2">
                    <summary className="list-none cursor-pointer flex flex-wrap items-center justify-between gap-2 select-none [&::-webkit-details-marker]:hidden">
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 min-h-[38px] rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/65 hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] transition-colors">
                        <span className="font-mono tabular-nums text-[var(--brand-text)]">
                          #{curIdx + 1} / {filteredTopics.length}
                        </span>
                        <span
                          className="truncate max-w-[220px] sm:max-w-md"
                          title={currentTopic.title}
                        >
                          {currentTopic.title.split('（')[0]}
                        </span>
                        <ChevronDown
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-200 group-open:rotate-180 shrink-0"
                          aria-hidden="true"
                        />
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5"
                        onClick={(e) => e.preventDefault()}
                      >
                        <button
                          type="button"
                          aria-label="上一题卡"
                          title="上一题卡"
                          onClick={(e) => {
                            e.stopPropagation();
                            const prevIdx =
                              (curIdx - 1 + filteredTopics.length) % filteredTopics.length;
                            setSelectedTopicId(filteredTopics[prevIdx].itemId);
                          }}
                          className="btn-editorial-secondary min-h-[36px] px-2.5 py-1 text-xs inline-flex items-center gap-1"
                        >
                          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>上一题</span>
                        </button>
                        <button
                          type="button"
                          aria-label="下一题卡"
                          title="下一题卡"
                          onClick={(e) => {
                            e.stopPropagation();
                            const nextIdx = (curIdx + 1) % filteredTopics.length;
                            setSelectedTopicId(filteredTopics[nextIdx].itemId);
                          }}
                          className="btn-editorial-secondary min-h-[36px] px-2.5 py-1 text-xs inline-flex items-center gap-1"
                        >
                          <span>下一题</span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </button>
                      </span>
                    </summary>
                    <div className="pt-1 flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                      {filteredTopics.map((t, i) => (
                        <button
                          key={t.itemId}
                          type="button"
                          onClick={() => setSelectedTopicId(t.itemId)}
                          className={`min-h-[34px] px-3 py-1.5 rounded-[10px] text-xs font-medium transition-colors ${
                            t.itemId === currentTopic.itemId
                              ? 'bg-[var(--brand-primary)] text-white'
                              : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          #{i + 1} {t.title.split('（')[0]}
                        </button>
                      ))}
                    </div>
                  </details>
                );
              })()
            ) : (
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {filteredTopics.map((t, i) => (
                  <button
                    key={t.itemId}
                    type="button"
                    onClick={() => setSelectedTopicId(t.itemId)}
                    className={`min-h-[34px] px-3 py-1.5 rounded-[10px] text-xs font-medium transition-colors ${
                      t.itemId === currentTopic.itemId
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    #{i + 1} {t.title.split('（')[0]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[var(--ink-muted)] font-medium">话题辐射：</span>
              {currentTopic.linkedThemes.map((th) => (
                <span
                  key={th}
                  className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium"
                >
                  {th}
                </span>
              ))}
            </div>
            <div className="border-l-2 border-[var(--brand-text)] pl-4 space-y-2">
              <div className="font-editorial-serif text-[17px] leading-[1.68] font-medium text-[var(--ink-primary)]">
                {currentTopic.cueCard}
              </div>
              <ul className="list-disc pl-5 font-editorial-serif text-[15.5px] leading-[1.65] text-[var(--ink-secondary)] space-y-0.5">
                {currentTopic.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* V8.1 Anti-Spoiler Cross-Module Topic Personal Lexicon Panel (collapsed by default) */}
          <div
            className={`transition-opacity duration-200 ${
              activeSlot !== null ? 'opacity-45 pointer-events-none' : ''
            }`}
          >
            <TopicPersonalLexiconPanel
              topicTag={currentTopic.topicTag}
              resetKey={currentTopic.itemId}
              onNotify={onNotify}
            />
          </div>

          {/* Opt-in Sample Keywords Toggle (Anti-Spoiler: hidden by default for both Part 1 20s & Part 2) */}
          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                <Key
                  className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {currentTopic.part === 'part1'
                    ? 'Part 1 20 秒快答关键词提示'
                    : 'Part 2 考官参考关键词'}
                </span>
              </span>
              <button
                type="button"
                data-toggle-sample-keywords="true"
                onClick={() => setShowSampleKeywords((v) => !v)}
                className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 text-xs inline-flex items-center gap-1"
              >
                <span>
                  {showSampleKeywords ? '隐藏参考关键词' : '展开参考关键词'}
                </span>
                {showSampleKeywords ? (
                  <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
              </button>
            </div>
            <HydraulicCollapse open={showSampleKeywords} itemKey={`${currentTopic.itemId}:samplekw`}>
              <div
                data-sample-keywords-content="true"
                className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                  {currentTopic.sampleKeywords}
                </span>
                {currentTopic.part !== 'part1' && stage === 'prep' && (
                  <button
                    type="button"
                    onClick={() => void handleKeywordsChange(currentTopic.sampleKeywords)}
                    className="btn-editorial-secondary min-h-[34px] px-3 py-1 text-xs"
                  >
                    填入白板修改
                  </button>
                )}
              </div>
            </HydraulicCollapse>
          </div>

          {stage === 'prep' && currentTopic.part !== 'part1' ? (
            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Clock
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    考场 1 分钟关键词白板（不超过 15 个英文词，严禁背整篇稿）：
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums font-semibold text-base text-[var(--ink-primary)]">
                    {prepSeconds}s
                  </span>
                  <button
                    type="button"
                    onClick={() => setPrepRunning((r) => !r)}
                    className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    {!prepRunning && (
                      <Play className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                    <span>{prepRunning ? '暂停' : '开始 60s 计时'}</span>
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={keywords}
                onChange={(e) => void handleKeywordsChange(e.target.value)}
                placeholder="用 / 分隔关键词..."
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-canvas)] font-editorial-serif text-[16px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)] transition"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-mono tabular-nums ${
                    keywordCount > 15
                      ? 'text-[var(--status-danger)] font-medium'
                      : 'text-[var(--ink-muted)]'
                  }`}
                >
                  已写关键词：{keywordCount} / 15
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPrepRunning(false);
                    setStage('record');
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition"
                >
                  <Mic className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>开始模拟口语录音</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-3 border-t border-[var(--border-hairline)]">
              {currentTopic.part === 'part1' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>Part 1 20 秒限时快答进度</span>
                    </span>
                    <span className="font-mono tabular-nums">
                      已完成 {part1DoneCount} / {slotDefinitions.length} 题
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        width: `${Math.round(
                          (part1DoneCount / Math.max(1, slotDefinitions.length)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {currentTopic.part !== 'part1' && (
                <div className="border-l-2 border-[var(--border-strong)] pl-3.5 py-0.5 text-xs sm:text-sm text-[var(--ink-secondary)] flex flex-wrap items-baseline gap-1.5">
                  <FileText
                    className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0 self-center"
                    aria-hidden="true"
                  />
                  <span>你的提示词白板：</span>
                  <span className="font-editorial-serif text-[16px] font-medium text-[var(--ink-primary)]">
                    {keywords || '(无提示词裸考)'}
                  </span>
                </div>
              )}

              <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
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

              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                    <Headphones
                      className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>录后核对参考思路与地道搭配</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowHiddenNotes((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-text)] hover:underline"
                  >
                    <span>
                      {showHiddenNotes ? '收起参考思路' : '展开参考思路与常用搭配'}
                    </span>
                    {showHiddenNotes ? (
                      <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <HydraulicCollapse open={showHiddenNotes} itemKey={`${currentTopic.itemId}:notes`}>
                  <div className="border-l-2 border-[var(--brand-text)] pl-4 space-y-3">
                    <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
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
                            className={`min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1 transition ${
                              added
                                ? 'bg-[var(--surface-inset)] text-[var(--ink-muted)]'
                                : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                            }`}
                          >
                            {added ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                <span>已收藏: {col.phrase}</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                <span>
                                  收藏:{' '}
                                  <span className="font-editorial-serif text-[15px]">
                                    {col.phrase}
                                  </span>{' '}
                                  ({col.zh})
                                </span>
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </HydraulicCollapse>
                {onCompleteFlow && recordedSlotSet.size >= 1 && (
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={onCompleteFlow}
                      className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition"
                    >
                      <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      <span>完成今日口语产出打卡</span>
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
