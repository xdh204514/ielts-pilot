import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Cloud,
  FileText,
  Lightbulb,
  Lock,
  Plus,
  Sparkles,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { AiEngineBadge } from '../components/AiEngineBadge';
import { HydraulicCollapse, useLazyModalMount } from '../components/FluidMotion';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  db,
  nextMonotonicTimestamp,
  recordPracticeActivity,
} from '../db/db';
import { LocalGrammarHintsPanel } from '../components/LocalGrammarHintsPanel';
import { LookupText } from '../components/LookupText';
import { Tooltip } from '../components/Tooltip';
import { TopicPersonalLexiconPanel } from '../components/TopicPersonalLexiconPanel';
import { playSuccessDing } from '../engine/soundEffects';
import { sanitizeSvgMarkup } from '../engine/sanitizeSvg';
import { runLocalWritingCheck } from '../engine/writingCheck';
import { DictoglossPlayer } from '../features/writing/DictoglossPlayer';
import { WritingRevisionLoopPanel } from '../features/writing/WritingRevisionLoopPanel';
import { getWritingRevisionPairs } from '../engine/writingRevisionLoop';
import {
  getAiCapabilityStatusSnapshot,
  useAiCapabilityStatus,
} from '../hooks/useAiCapabilityStatus';
import {
  buildEssayReviewPromptForClipboard,
  parseDirtyEssayReviewText,
  runDirectApiEssayReview,
} from '../providers/aiCoach';
import {
  aiGateway,
  syncAiGatewayTransportWithAuth,
  TutorFallbackRequiredError,
  type AiWritingEvalResult,
} from '../services/aiGateway';
import {
  AiEssayReviewSchema,
  type AiEssayReview,
  type WritingDraftRecord,
  type WritingItem,
} from '../types/pack';

const WritingRevisionDiffGroup = lazyWithRetry(() =>
  import('../features/writing/WritingRevisionDiffGroup').then((m) => ({
    default: m.WritingRevisionDiffGroup,
  }))
);

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

const WRITING_ARCHETYPE_LABELS: Record<string, string> = {
  transport_trends: '折线图',
  energy_comparison: '柱状图',
  household_spending: '静态表格',
  education_digital: '混合图表',
  media_demographics: '年龄分层表',
  process_diagram: '流程图',
  map_redevelopment: '地图变迁',
  government_spending: '同意与否',
  work_technology: '利弊权衡',
  higher_education: '双边讨论',
  environment_policy: '政策评估',
  urban_heritage: '价值权衡',
  crime_justice: '原因与方案',
  media_algorithms: '影响与对策',
};

interface WritingViewProps {
  initialTaskType?: 'task1' | 'task2';
  initialMode?: 'desk' | 'dictogloss';
  activeLessonId?: string;
  onNotify: (msg: string) => void;
  onCompleteFlow?: () => void;
}

function resolveIeltsEssayReviewFromGateway(res: AiWritingEvalResult): AiEssayReview | null {
  if (res.essayReview) {
    const parsed = AiEssayReviewSchema.safeParse(res.essayReview);
    if (parsed.success) return parsed.data;
  }
  if (!Array.isArray(res.dimensions) || res.dimensions.length < 4) return null;

  const findDim = (ids: string[], fallbackIdx: number) =>
    res.dimensions.find((d) => ids.includes(d.id.toLowerCase())) ?? res.dimensions[fallbackIdx];
  const tr = findDim(['trorta', 'tr', 'ta'], 0);
  const cc = findDim(['cc'], 1);
  const lr = findDim(['lr'], 2);
  const gra = findDim(['gra'], 3);
  const overallMatch = /(\d(?:\.\d)?)/.exec(res.overallScoreLabel || '');
  const candidate = {
    overallBand: overallMatch ? overallMatch[1] : '',
    trOrTa: { band: tr?.scoreLabel ?? '', comment: tr?.comment ?? '', evidence: tr?.evidence ?? '' },
    cc: { band: cc?.scoreLabel ?? '', comment: cc?.comment ?? '', evidence: cc?.evidence ?? '' },
    lr: { band: lr?.scoreLabel ?? '', comment: lr?.comment ?? '', evidence: lr?.evidence ?? '' },
    gra: { band: gra?.scoreLabel ?? '', comment: gra?.comment ?? '', evidence: gra?.evidence ?? '' },
    recommendedCollocations: res.recommendedCollocations || [],
  };
  const parsed = AiEssayReviewSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}

function renderMarkdownTable(md: string): React.ReactNode {
  const lines = md
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|'));
  if (lines.length < 2) return <pre className="text-xs font-mono whitespace-pre-wrap">{md}</pre>;

  const parseRow = (line: string) =>
    line
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((cell) => cell.trim().replace(/\*\*(.*?)\*\*/g, '$1'));

  const headers = parseRow(lines[0]);
  const rows = lines.slice(2).map(parseRow);

  return (
    <div className="overflow-x-auto rounded-[10px] border border-[var(--border-hairline)]">
      <table className="w-full text-xs text-left border-collapse">
        <thead className="bg-[var(--surface-inset)] text-[var(--ink-secondary)]">
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                className="px-3 py-2 border-b border-[var(--border-hairline)] font-semibold text-[var(--ink-primary)]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-primary)]">
          {rows.map((r, rIdx) => (
            <tr key={rIdx}>
              {r.map((cell, cIdx) => (
                <td key={cIdx} className="px-3 py-2 font-mono tabular-nums">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const WritingView: React.FC<WritingViewProps> = ({
  initialTaskType,
  initialMode,
  activeLessonId,
  onNotify,
  onCompleteFlow,
}) => {
  const allPrompts = useLiveQuery(() => db.writingItems.toArray(), []);
  const allDrafts = useLiveQuery(() => db.writingDrafts.orderBy('updatedAt').reverse().toArray(), []);

  const [subMode, setSubMode] = useState<'desk' | 'dictogloss' | 'archive'>(
    initialMode === 'dictogloss' ? 'dictogloss' : 'desk'
  );
  const [taskType, setTaskType] = useState<'task1' | 'task2'>(initialTaskType || 'task1');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [selectedParaIdx, setSelectedParaIdx] = useState(0);
  const [showScaffold, setShowScaffold] = useState(false);
  const [showCollocations, setShowCollocations] = useState(false);

  const [essayText, setEssayText] = useState('');
  const [saveStatus, setSaveStatus] = useState('草稿自动保存中');
  const [review, setReview] = useState<AiEssayReview | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [showClipboardDrawer, setShowClipboardDrawer] = useState(false);
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);
  const [dirtyReviewInput, setDirtyReviewInput] = useState('');
  const [addedCollocs, setAddedCollocs] = useState<Record<string, boolean>>({});
  const [revisionLoopOpen, setRevisionLoopOpen] = useState(false);
  const revisionLoopAnchorRef = useRef<HTMLDivElement | null>(null);

  const aiStatus = useAiCapabilityStatus();

  const [secondsLeft, setSecondsLeft] = useState(taskType === 'task1' ? 1200 : 2400);
  const [timerRunning, setTimerRunning] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const pendingDraftSaveRef = useRef<{
    draftId: string;
    prompt: WritingItem;
    lessonId?: string;
    content: string;
    lastReview?: AiEssayReview | null;
  } | null>(null);
  const loadedDraftMetaRef = useRef<
    Pick<
      WritingDraftRecord,
      'draftId' | 'revision' | 'parentDraftId' | 'revisions' | 'trackId' | 'paragraphSubtype'
    > | null
  >(null);

  const upsertWorkingWritingDraft = useCallback(
    async (params: {
      draftId: string;
      prompt: WritingItem;
      lessonId?: string;
      content: string;
      explicitReview?: AiEssayReview | null;
    }): Promise<WritingDraftRecord> => {
      const existing = await db.writingDrafts.get(params.draftId);
      const fallbackMeta =
        loadedDraftMetaRef.current?.draftId === params.draftId
          ? loadedDraftMetaRef.current
          : undefined;
      const wc = (params.content.trim().match(/\S+/g) || []).length;
      const minReq = params.prompt.taskType === 'task1' ? 150 : 250;
      const record: WritingDraftRecord = {
        ...(existing || {}),
        draftId: params.draftId,
        trackId: existing?.trackId ?? fallbackMeta?.trackId,
        paragraphSubtype: existing?.paragraphSubtype ?? fallbackMeta?.paragraphSubtype,
        promptId: params.prompt.itemId,
        taskType: params.prompt.taskType,
        lessonId: params.lessonId,
        promptTitle: params.prompt.title,
        content: params.content,
        wordCount: wc,
        selfCheckPassed: wc >= minReq,
        revision: existing?.revision ?? fallbackMeta?.revision,
        parentDraftId: existing?.parentDraftId ?? fallbackMeta?.parentDraftId,
        revisions: existing?.revisions ?? fallbackMeta?.revisions,
        updatedAt: nextMonotonicTimestamp(existing?.updatedAt),
        lastReview:
          params.explicitReview !== undefined
            ? (params.explicitReview ?? existing?.lastReview)
            : existing?.lastReview,
      };
      await db.writingDrafts.put(record);
      if (loadedDraftMetaRef.current?.draftId === params.draftId) {
        loadedDraftMetaRef.current = {
          draftId: record.draftId,
          revision: record.revision,
          parentDraftId: record.parentDraftId,
          revisions: record.revisions,
          trackId: record.trackId,
          paragraphSubtype: record.paragraphSubtype,
        };
      }
      return record;
    },
    []
  );

  const cancelOrFlushPendingAutosave = useCallback(
    (flush = true) => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const pending = pendingDraftSaveRef.current;
      pendingDraftSaveRef.current = null;
      if (flush && pending) {
        void upsertWorkingWritingDraft({
          draftId: pending.draftId,
          prompt: pending.prompt,
          lessonId: pending.lessonId,
          content: pending.content,
          explicitReview: pending.lastReview,
        }).catch(() => {});
      }
    },
    [upsertWorkingWritingDraft]
  );

  const promptsByType = useMemo(
    () => (allPrompts || []).filter((p) => p.taskType === taskType),
    [allPrompts, taskType]
  );
  const currentPrompt = promptsByType[selectedIdx % Math.max(1, promptsByType.length)] ?? null;
  const safePromptSvg = useMemo(
    () =>
      currentPrompt?.visualKind === 'svg' && currentPrompt.visualData
        ? sanitizeSvgMarkup(currentPrompt.visualData)
        : '',
    [currentPrompt?.visualKind, currentPrompt?.visualData]
  );

  useEffect(() => {
    if (initialTaskType) {
      setTaskType(initialTaskType);
      setSelectedIdx(0);
      setSelectedParaIdx(0);
    }
  }, [initialTaskType]);

  useEffect(() => {
    if (initialMode === 'dictogloss' || initialMode === 'desk') {
      setSubMode(initialMode);
    }
  }, [initialMode]);

  useEffect(() => {
    setSelectedParaIdx(0);
    setShowScaffold(false);
    setShowCollocations(false);
    setRevisionLoopOpen(false);
    setQuickAuthOpen(false);
  }, [taskType, currentPrompt?.itemId]);

  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(taskType === 'task1' ? 1200 : 2400);
  }, [taskType, currentPrompt?.itemId]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      cancelOrFlushPendingAutosave(true);
    };
  }, [cancelOrFlushPendingAutosave]);

  useEffect(() => {
    cancelOrFlushPendingAutosave(true);
    if (!currentPrompt) return;
    let active = true;
    const draftKey = activeLessonId
      ? `${currentPrompt.itemId}:${activeLessonId}`
      : currentPrompt.itemId;
    void db.writingDrafts.get(draftKey).then((draft) => {
      if (!active) return;
      loadedDraftMetaRef.current = draft
        ? {
            draftId: draft.draftId,
            revision: draft.revision,
            parentDraftId: draft.parentDraftId,
            revisions: draft.revisions,
            trackId: draft.trackId,
            paragraphSubtype: draft.paragraphSubtype,
          }
        : { draftId: draftKey };
      setEssayText(draft?.content || '');
      setReview(draft?.lastReview || null);
      setSaveStatus(draft ? '已加载上次保存的草稿' : '实时自动保存已开启');
    });
    return () => {
      active = false;
      cancelOrFlushPendingAutosave(true);
    };
  }, [activeLessonId, cancelOrFlushPendingAutosave, currentPrompt?.itemId]);

  const handleEssayChange = (nextVal: string) => {
    setEssayText(nextVal);
    setSaveStatus('正在输入...');
    if (!currentPrompt) return;
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const promptSnapshot = currentPrompt;
    const lessonSnapshot = activeLessonId;
    const draftKey = lessonSnapshot
      ? `${promptSnapshot.itemId}:${lessonSnapshot}`
      : promptSnapshot.itemId;
    const reviewSnapshot = review;
    pendingDraftSaveRef.current = {
      draftId: draftKey,
      prompt: promptSnapshot,
      lessonId: lessonSnapshot,
      content: nextVal,
      lastReview: reviewSnapshot,
    };
    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      const pending = pendingDraftSaveRef.current;
      if (!pending || pending.draftId !== draftKey) return;
      pendingDraftSaveRef.current = null;
      void upsertWorkingWritingDraft({
        draftId: draftKey,
        prompt: promptSnapshot,
        lessonId: lessonSnapshot,
        content: nextVal,
        explicitReview: reviewSnapshot,
      }).then((saved) => {
        if (loadedDraftMetaRef.current?.draftId === draftKey) {
          setSaveStatus('草稿已自动保存');
        }
        if (saved.wordCount >= 80) {
          void recordPracticeActivity({
            field: 'outputCount',
            delta: 0,
            completedStepId: buildFlowStepId('writing'),
          });
        }
      });
    }, 1500);
  };

  const persistReview = async (nextReview: AiEssayReview) => {
    setReview(nextReview);
    if (!currentPrompt) return;
    cancelOrFlushPendingAutosave(false);
    const draftKey = activeLessonId
      ? `${currentPrompt.itemId}:${activeLessonId}`
      : currentPrompt.itemId;
    await upsertWorkingWritingDraft({
      draftId: draftKey,
      prompt: currentPrompt,
      lessonId: activeLessonId,
      content: essayText,
      explicitReview: nextReview,
    });
    await recordPracticeActivity({
      field: 'outputCount',
      delta: 1,
      completedStepId: buildFlowStepId('writing'),
    });
  };

  const handleApiReview = async () => {
    if (!currentPrompt) return;
    if (essayText.trim().length < 30) {
      onNotify('请先写一段英文正文再提交考官批改');
      return;
    }
    const cap = getAiCapabilityStatusSnapshot();
    if (!cap.hasLiveAi) {
      setShowClipboardDrawer(true);
      onNotify(
        cap.effectiveEngine === 'byok_locked'
          ? '个人密钥待解锁：可 10 秒登录云账号免 Key 一键精批，或使用下方网页 AI 辅助批改'
          : '默认使用免 Key 网页 AI 辅助批改（或 10 秒原页登录云账号一键考官精批）'
      );
      return;
    }

    const evaluateViaGateway = async (): Promise<boolean> => {
      const res = await aiGateway.evaluateWriting({
        trackId: 'ielts',
        rubricId: 'ielts_band9_v1',
        taskType: currentPrompt.taskType,
        promptText: currentPrompt.prompt,
        visualSummary: currentPrompt.trTrapAlert,
        draftText: essayText,
      });
      const resolvedReview = resolveIeltsEssayReviewFromGateway(res);
      if (resolvedReview) {
        await persistReview(resolvedReview);
        setShowClipboardDrawer(false);
        playSuccessDing();
        onNotify(
          res.feedbackZh
            ? `${res.feedbackZh}（预估总分 Band ${resolvedReview.overallBand}）`
            : `四维考官精批完成（预估总分 Band ${resolvedReview.overallBand}）`
        );
        return true;
      }
      setShowClipboardDrawer(true);
      onNotify(
        res.feedbackZh || '云端暂未返回完整四维评分结构，已打开免 Key 网页 AI 批改面板'
      );
      return false;
    };

    setReviewLoading(true);
    try {
      if (cap.effectiveEngine === 'cloud_official') {
        await evaluateViaGateway();
        return;
      }

      // cap.effectiveEngine === 'byok_unlocked'
      try {
        const res = await runDirectApiEssayReview({
          taskType: currentPrompt.taskType,
          promptText: currentPrompt.prompt,
          trTrapAlert: currentPrompt.trTrapAlert,
          essayText,
        });
        await persistReview(res);
        setShowClipboardDrawer(false);
        playSuccessDing();
        onNotify(`四维考官精批完成（预估总分 Band ${res.overallBand}）`);
      } catch (byokErr) {
        if (cap.isCloudLoggedIn) {
          await evaluateViaGateway();
          return;
        }
        throw byokErr;
      }
    } catch (err) {
      if (err instanceof TutorFallbackRequiredError) {
        setShowClipboardDrawer(true);
        onNotify(err.message || '云端批改暂未调通，已自动打开免 Key 网页 AI 批改面板');
      } else {
        onNotify('批改请求未成功：' + (err instanceof Error ? err.message : String(err)));
      }
    } finally {
      setReviewLoading(false);
    }
  };

  const handleCopyExaminerPrompt = async () => {
    if (!currentPrompt) return;
    const promptStr = buildEssayReviewPromptForClipboard({
      taskType: currentPrompt.taskType,
      promptText: currentPrompt.prompt,
      trTrapAlert: currentPrompt.trTrapAlert,
      essayText: essayText || '(尚未填写正文)',
    });
    await navigator.clipboard.writeText(promptStr);
    onNotify('已复制批改指令！发给豆包、Kimi 或 ChatGPT 后把回复粘贴回来即可。');
  };

  const handleApplyDirtyReview = async () => {
    try {
      const parsed = parseDirtyEssayReviewText(dirtyReviewInput);
      await persistReview(parsed);
      playSuccessDing();
      setShowClipboardDrawer(false);
      setDirtyReviewInput('');
      onNotify(`批改报告已生成（预估总分 Band ${parsed.overallBand}）`);
    } catch (err) {
      onNotify('未能识别粘贴的批改结果：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleAddCollocation = async (phrase: string, zh: string) => {
    const itemId = `writing_colloc:${phrase.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    await addOrGetFsrsCard({
      itemId,
      source: `写作常用搭配 · ${taskType.toUpperCase()}`,
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        topicTag: currentPrompt?.topicTag,
        detail: `来自写作《${currentPrompt?.title || ''}》：${phrase}`,
      },
    });
    playSuccessDing();
    setAddedCollocs((prev) => ({ ...prev, [phrase]: true }));
    onNotify(`已将「${phrase}」加入词库`);
  };

  const openDraftFromArchive = (draftId: string, dType: 'task1' | 'task2') => {
    setTaskType(dType);
    const basePromptId = draftId.split(':').slice(0, 3).join(':');
    const list = (allPrompts || []).filter((p) => p.taskType === dType);
    const foundIdx = list.findIndex((p) => p.itemId === basePromptId || p.itemId === draftId);
    if (foundIdx !== -1) setSelectedIdx(foundIdx);
    setSubMode('desk');
  };

  const primaryArchiveDrafts = useMemo(
    () =>
      (allDrafts || []).filter(
        (d) =>
          d.wordCount > 0 &&
          !d.draftId.endsWith(':v1') &&
          !d.draftId.endsWith(':v2')
      ),
    [allDrafts]
  );

  const archiveRevisionPairCount = useMemo(
    () => getWritingRevisionPairs(allDrafts || []).length,
    [allDrafts]
  );

  if (!currentPrompt) {
    return (
      <div className="p-10 text-center text-xs text-[var(--ink-muted)]">
        正在加载写作题库...
      </div>
    );
  }

  const wordCount = (essayText.trim().match(/\S+/g) || []).length;
  const targetWords = taskType === 'task1' ? 150 : 250;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-3 lg:space-y-0 lg:h-full lg:flex lg:flex-col lg:gap-3 animate-fade-up">
      {/* Sub-navigation: Exam Desk vs Dictogloss vs Essay Portfolio Archive */}
      <div className="flex flex-wrap items-center justify-between gap-2 surface-card rounded-2xl p-2 text-xs sm:text-sm shrink-0">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setSubMode('desk')}
            className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-medium transition ${
              subMode === 'desk'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
            }`}
          >
            写作台
          </button>
          <button
            type="button"
            onClick={() => setSubMode('dictogloss')}
            className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-medium transition ${
              subMode === 'dictogloss'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
            }`}
          >
            范文复原
          </button>
          <button
            type="button"
            onClick={() => setSubMode('archive')}
            className={`min-h-[40px] px-3.5 py-2 rounded-[10px] font-medium transition ${
              subMode === 'archive'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
            }`}
          >
            我的历史作文集 ({primaryArchiveDrafts.length})
          </button>
        </div>

        {(subMode === 'desk' || subMode === 'dictogloss') && (
          <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] bg-[var(--surface-inset)] p-1">
            <button
              type="button"
              onClick={() => {
                setTaskType('task1');
                setSelectedIdx(0);
              }}
              className={`min-h-[34px] px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition ${
                taskType === 'task1'
                  ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Task 1 图表 (7套)
            </button>
            <button
              type="button"
              onClick={() => {
                setTaskType('task2');
                setSelectedIdx(0);
              }}
              className={`min-h-[34px] px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition ${
                taskType === 'task2'
                  ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-[var(--shadow-card)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Task 2 议论文 (7套)
            </button>
          </div>
        )}
      </div>

      {/* ==================== ARCHIVE PORTFOLIO VIEW ==================== */}
      {subMode === 'archive' ? (
        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto surface-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
            我的历史写作与批改档案
          </div>
          <Suspense fallback={null}>
            <WritingRevisionDiffGroup />
          </Suspense>
          {primaryArchiveDrafts.length === 0 && archiveRevisionPairCount === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--ink-muted)]">
              还没有保存的作文草稿，切回机考写作台开始你的第一篇练习吧。
            </div>
          ) : primaryArchiveDrafts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-sm">
              {primaryArchiveDrafts.map((d) => (
                <button
                  key={d.draftId}
                  type="button"
                  onClick={() => openDraftFromArchive(d.draftId, d.taskType)}
                  className="p-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] text-left space-y-2.5 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium uppercase text-xs">
                        {d.taskType}
                      </span>
                      {d.revision === 2 && (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] font-medium text-xs">
                          已完成二稿改写
                        </span>
                      )}
                    </div>
                    {d.lastReview ? (
                      <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--status-success)] font-medium text-xs tabular-nums">
                        Band {d.lastReview.overallBand}
                      </span>
                    ) : (
                      <span className="text-[var(--ink-muted)] text-xs tabular-nums">
                        草稿 · {d.wordCount} 词
                      </span>
                    )}
                  </div>
                  <div
                    className="text-sm font-semibold text-[var(--ink-primary)] truncate"
                    title={d.promptTitle}
                  >
                    {d.promptTitle}
                  </div>
                  <p
                    className="font-editorial-serif text-[15px] leading-relaxed text-[var(--ink-secondary)] line-clamp-2"
                    title={d.content}
                  >
                    {d.content}
                  </p>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : subMode === 'dictogloss' ? (
        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto surface-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {promptsByType.map((p, i) => (
              <button
                key={p.itemId}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={`min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium text-xs transition ${
                  i === selectedIdx
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                题 {i + 1} · {WRITING_ARCHETYPE_LABELS[p.archetypeTag || p.topicTag] || p.topicTag}
              </button>
            ))}
          </div>

          <div className="pb-5 border-b border-[var(--border-hairline)] space-y-3.5">
            <div className="text-base font-semibold text-[var(--ink-primary)]">
              {currentPrompt.title}
            </div>
            <div className="border-l-2 border-[var(--brand-text)] pl-4 font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.72] text-[var(--ink-primary)]">
              <LookupText text={currentPrompt.prompt} />
            </div>
            {currentPrompt.visualKind === 'svg' && safePromptSvg && (
              <div
                className="bg-[var(--surface-card)] rounded-[10px] max-w-xl"
                dangerouslySetInnerHTML={{ __html: safePromptSvg }}
              />
            )}
            {currentPrompt.visualKind === 'markdownTable' &&
              currentPrompt.visualData &&
              renderMarkdownTable(currentPrompt.visualData)}
          </div>

          {!currentPrompt.modelParagraphs || currentPrompt.modelParagraphs.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
              本题暂无范文复原单元，请切换上方其他题目练习。
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-medium text-[var(--ink-muted)] mr-1">选择复原段落：</span>
                {currentPrompt.modelParagraphs.map((mp, pIdx) => (
                  <button
                    key={mp.paraId}
                    type="button"
                    onClick={() => setSelectedParaIdx(pIdx)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium transition ${
                      selectedParaIdx === pIdx
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    第 {pIdx + 1} 段 ({mp.role})
                  </button>
                ))}
              </div>

              <DictoglossPlayer
                paragraph={
                  currentPrompt.modelParagraphs[
                    selectedParaIdx % currentPrompt.modelParagraphs.length
                  ]
                }
                sourceTitle={currentPrompt.title}
                promptCollocations={currentPrompt.collocations}
                lessonId={activeLessonId}
                onNotify={onNotify}
                onNextParagraph={
                  currentPrompt.modelParagraphs.length > 1
                    ? () =>
                        setSelectedParaIdx(
                          (idx) => (idx + 1) % currentPrompt.modelParagraphs.length
                        )
                    : undefined
                }
              />
            </div>
          )}
        </div>
      ) : (
        <div className="lg:flex-1 lg:min-h-0 flex flex-col surface-card rounded-2xl overflow-hidden">
          {/* 5:7 Independent Viewport-Scroll Split Desk (order-3 visually below header/drawer, DOM-first so chart SVG precedes toolbar icons) */}
          <div className="order-3 lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-hairline)]">
            <div className="lg:col-span-5 lg:h-full lg:overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5 text-sm">
              <div className="space-y-3.5">
                <div className="border-l-2 border-[var(--brand-text)] pl-4 font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.72] text-[var(--ink-primary)]">
                  <LookupText text={currentPrompt.prompt} />
                </div>

                {currentPrompt.visualKind === 'svg' && safePromptSvg && (
                  <div
                    className="bg-[var(--surface-card)] rounded-[10px]"
                    dangerouslySetInnerHTML={{ __html: safePromptSvg }}
                  />
                )}

                {currentPrompt.visualKind === 'image' && currentPrompt.visualData && (
                  <img
                    src={currentPrompt.visualData}
                    alt={currentPrompt.title}
                    className="w-full rounded-[10px] border border-[var(--border-hairline)]"
                  />
                )}

                {currentPrompt.visualKind === 'markdownTable' &&
                  currentPrompt.visualData &&
                  renderMarkdownTable(currentPrompt.visualData)}
              </div>

              <HydraulicCollapse open={showScaffold} itemKey={`${currentPrompt.itemId}:scaffold`}>
                <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 space-y-1.5 leading-relaxed text-xs sm:text-sm">
                  <div className="font-semibold text-[var(--status-warning)] flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>审题要点与高分段落骨架</span>
                  </div>
                  <div className="text-[var(--ink-primary)]">{currentPrompt.trTrapAlert}</div>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--ink-secondary)] pt-0.5">
                    {currentPrompt.scaffold.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ul>
                </div>
              </HydraulicCollapse>

              {/* V8.1 Anti-Spoiler Cross-Module Topic Personal Lexicon Panel (collapsed by default, resets on prompt change) */}
              <TopicPersonalLexiconPanel
                topicTag={currentPrompt.topicTag}
                resetKey={currentPrompt.itemId}
                onNotify={onNotify}
              />

              <div
                data-writing-collocations-panel="true"
                className="pt-3 border-t border-[var(--border-hairline)]"
              >
                <button
                  type="button"
                  data-writing-collocations-toggle="true"
                  aria-expanded={showCollocations}
                  onClick={() => setShowCollocations((v) => !v)}
                  className="press-soft w-full min-h-[42px] px-3 py-2 rounded-[10px] flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
                >
                  <span className="inline-flex items-center gap-2">
                    <Bookmark
                      className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      本题高分搭配（{currentPrompt.collocations.length} 组）
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-text)] shrink-0">
                    <span>{showCollocations ? '收起' : '展开参考'}</span>
                    {showCollocations ? (
                      <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                  </span>
                </button>

                <HydraulicCollapse open={showCollocations} itemKey={`${currentPrompt.itemId}:collocs`}>
                  <div className="mt-1 px-2 divide-y divide-[var(--border-hairline)]">
                    {currentPrompt.collocations.map((col) => {
                      const added = Boolean(addedCollocs[col.phrase]);
                      return (
                        <div
                          key={col.phrase}
                          className="flex items-center justify-between gap-3 py-2.5"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-editorial-serif text-[16px] font-medium leading-snug text-[var(--ink-primary)] break-words">
                              <LookupText text={col.phrase} />
                            </div>
                            <div className="text-xs text-[var(--ink-secondary)] leading-snug">
                              {col.zh}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={added}
                            onClick={() => void handleAddCollocation(col.phrase, col.zh)}
                            className={`min-h-[36px] min-w-[78px] justify-center px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1 shrink-0 transition ${
                              added
                                ? 'bg-[var(--surface-inset)] text-[var(--ink-muted)]'
                                : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                            }`}
                          >
                            {added ? (
                              <>
                                <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                <span>已收藏</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                <span>收藏</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </HydraulicCollapse>
              </div>
            </div>

            <div className="lg:col-span-7 lg:h-full lg:overflow-y-auto overscroll-contain p-5 sm:p-6 flex flex-col justify-between gap-4">
              {revisionLoopOpen && (
                <div className="border-l-2 border-[var(--brand-text)] pl-3.5 py-1 text-xs font-medium text-[var(--ink-secondary)] flex items-start gap-2 leading-relaxed">
                  <Lock
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>
                    修改对比进行中，主编辑框已暂时锁定以保留初稿 (v1) 记录。请在下方逐句修改并点击「完成本篇」，或点击「收起并解锁编辑」。
                  </span>
                </div>
              )}
              <textarea
                rows={16}
                value={essayText}
                readOnly={revisionLoopOpen}
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="off"
                placeholder={`在此开始机考写作（无自动拼写纠错干扰，${
                  taskType === 'task1' ? '建议 20 分钟完成 150+ 词' : '建议 40 分钟完成 250+ 词'
                }）...`}
                onChange={(e) => {
                  if (revisionLoopOpen) return;
                  handleEssayChange(e.target.value);
                }}
                className={`w-full min-h-[300px] flex-1 rounded-[10px] border p-4 font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.75] focus:outline-none transition ${
                  revisionLoopOpen
                    ? 'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-muted)] cursor-not-allowed'
                    : 'border-[var(--border-strong)] bg-[var(--surface-canvas)] text-[var(--ink-primary)] focus:border-[var(--brand-primary)]'
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[var(--ink-muted)]">
                <span>{saveStatus}</span>
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`font-mono tabular-nums font-medium ${
                      wordCount >= targetWords
                        ? 'text-[var(--status-success)]'
                        : 'text-[var(--ink-primary)]'
                    }`}
                  >
                    词数统计: {wordCount} / {targetWords}+
                  </span>
                  {onCompleteFlow && wordCount >= 50 && (
                    <button
                      type="button"
                      onClick={onCompleteFlow}
                      className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
                    >
                      <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      <span>完成今日训练打卡</span>
                    </button>
                  )}
                </div>
              </div>

              {wordCount >= 60 &&
                (() => {
                  const localCheck = runLocalWritingCheck({
                    text: essayText,
                    minWords: targetWords,
                    maxWords: targetWords + 220,
                    mustUse: [],
                  });
                  return (
                    <div className="pt-3 border-t border-[var(--border-hairline)] text-xs space-y-1.5">
                      <div className="font-semibold text-[var(--ink-primary)]">
                        本地基础检查：连接词 {localCheck.foundConnectors.length} 处 · 共{' '}
                        {localCheck.sentenceCount} 句（句长标准差 {localCheck.sentenceLengthStdDev}）
                      </div>
                      {!localCheck.connectorsOk && (
                        <div className="border-l-2 border-[var(--status-warning)] pl-3 text-[var(--status-warning)] font-medium">
                          建议补充学术逻辑连接词（如 overall / whereas / consequently / furthermore）
                        </div>
                      )}
                      {!localCheck.sentenceVarietyOk && (
                        <div className="border-l-2 border-[var(--status-warning)] pl-3 text-[var(--status-warning)] font-medium">
                          当前所有句子均不足 10 词，建议尝试主从复合句或非谓语结构
                        </div>
                      )}
                      {!localCheck.repetitionOk && (
                        <div className="border-l-2 border-[var(--status-warning)] pl-3 text-[var(--ink-secondary)]">
                          高频重复实词：
                          {localCheck.repeatedWords
                            .slice(0, 4)
                            .map((r) => `${r.word}(${r.count})`)
                            .join(', ')}
                        </div>
                      )}
                      {localCheck.mechanicsIssues.slice(0, 3).map((iss, idx) => (
                        <div
                          key={idx}
                          className="border-l-2 border-[var(--status-danger)] pl-3 text-[var(--status-danger)] font-medium"
                        >
                          书写提示：{iss.message}
                        </div>
                      ))}
                    </div>
                  );
                })()}

              {wordCount >= 12 && <LocalGrammarHintsPanel text={essayText} />}

              {/* Passive direct links to V8 5 Chinese-Output Redline Clinic Cards (ADR-09 — NEVER auto-injected into Today) */}
              <details
                data-writing-clinic-links="true"
                className="group pt-3 border-t border-[var(--border-hairline)] text-xs"
              >
                <summary className="list-none cursor-pointer min-h-[36px] py-1 font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-between gap-2 select-none [&::-webkit-details-marker]:hidden">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText
                      className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>常见中式写作纠错（按需点开，不打断当前写作）</span>
                  </span>
                  <ChevronDown
                    className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-200 group-open:rotate-180 shrink-0"
                    aria-hidden="true"
                  />
                </summary>
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {[
                    { id: 'atom:clinic:out_tense_passive', label: '1. 时间与主被动' },
                    { id: 'atom:clinic:out_double_verb', label: '2. 一句一谓语' },
                    { id: 'atom:clinic:out_articles_uncountable', label: '3. 冠词与不可数' },
                    { id: 'atom:clinic:out_punctuation_splice', label: '4. 逗号拼接边界' },
                    { id: 'atom:clinic:out_discourse_logic', label: '5. 语篇逻辑路标' },
                  ].map((c) => (
                    <a
                      key={c.id}
                      href={`#/clinic/${encodeURIComponent(c.id)}?from=ielts`}
                      className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium transition-colors"
                    >
                      {c.label}
                    </a>
                  ))}
                </div>
              </details>

              {wordCount >= 40 && (
                <div ref={revisionLoopAnchorRef}>
                  <WritingRevisionLoopPanel
                    promptId={currentPrompt.itemId}
                    taskType={currentPrompt.taskType}
                    promptTitle={currentPrompt.title}
                    essayText={essayText}
                    lessonId={activeLessonId}
                    aiReview={review}
                    onOpenChange={setRevisionLoopOpen}
                    onSettled={(v2Content) => {
                      cancelOrFlushPendingAutosave(false);
                      const draftKey = activeLessonId
                        ? `${currentPrompt.itemId}:${activeLessonId}`
                        : currentPrompt.itemId;
                      void db.writingDrafts.get(draftKey).then((latest) => {
                        if (latest) {
                          loadedDraftMetaRef.current = {
                            draftId: latest.draftId,
                            revision: latest.revision,
                            parentDraftId: latest.parentDraftId,
                            revisions: latest.revisions,
                            trackId: latest.trackId,
                            paragraphSubtype: latest.paragraphSubtype,
                          };
                        }
                      });
                      setEssayText(v2Content);
                      setSaveStatus('一稿 (v1) 与二稿 (v2) 已存档');
                    }}
                    onOpenArchiveDiff={() => setSubMode('archive')}
                    onNotify={onNotify}
                  />
                </div>
              )}

              {review && (
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4 text-xs sm:text-sm">
                  {!revisionLoopOpen && (
                    <div
                      data-writing-recommend-revision="true"
                      className="border-l-2 border-[var(--brand-text)] pl-4 py-1 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[var(--ink-primary)]">
                          推荐下一步：趁热进入二稿逐句改写对比（锁定初稿 v1，沉淀修改稿 v2）
                        </div>
                        <div className="text-xs text-[var(--ink-secondary)]">
                          结合考官四维建议逐句打磨薄弱句，改完自动存入复习库「一二稿并排差异档案」。
                        </div>
                      </div>
                      <button
                        type="button"
                        data-writing-jump-revision-btn="true"
                        onClick={() => {
                          if (wordCount < 40) {
                            onNotify('请先写满 40 词正文即可开启二稿逐句改写对比');
                            return;
                          }
                          revisionLoopAnchorRef.current?.scrollIntoView?.({
                            behavior: 'smooth',
                            block: 'nearest',
                          });
                          const startBtn = Array.from(
                            revisionLoopAnchorRef.current?.querySelectorAll('button') || []
                          ).find((b) => b.textContent?.includes('开始二稿修改'));
                          startBtn?.click();
                        }}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium transition shrink-0"
                      >
                        <span>进入二稿逐句改写对比</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-3 py-1 rounded-[10px] bg-[var(--brand-primary)] text-white font-mono text-[15px] font-semibold tabular-nums shadow-2xs">
                        Band {review.overallBand}
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-[var(--ink-primary)]">
                        四项写作评分参考 · 预估总分 Band {review.overallBand}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
                      AI 分数仅供参考，误差可能达到 ±1 分
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-xs">
                    {[
                      { code: taskType === 'task1' ? 'TA' : 'TR', band: review.trOrTa.band },
                      { code: 'CC', band: review.cc.band },
                      { code: 'LR', band: review.lr.band },
                      { code: 'GRA', band: review.gra.band },
                    ].map((chip) => (
                      <span
                        key={chip.code}
                        className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium"
                      >
                        {chip.code} · {chip.band}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-3 border-y border-[var(--border-hairline)]">
                    <div className="border-l-2 border-[var(--brand-text)] pl-3.5 space-y-1.5">
                      <div className="text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                        1. {taskType === 'task1' ? '任务完成度 (TA)' : '审题与任务回应 (TR)'}: Band{' '}
                        {review.trOrTa.band}
                      </div>
                      <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                        {review.trOrTa.comment}
                      </p>
                      {review.trOrTa.evidence && (
                        <p className="font-editorial-serif italic text-[15px] text-[var(--ink-muted)] border-l-2 border-[var(--border-strong)] pl-3">
                          原文依据：“{review.trOrTa.evidence}”
                        </p>
                      )}
                    </div>
                    <div className="border-l-2 border-[var(--brand-text)] pl-3.5 space-y-1.5">
                      <div className="text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                        2. 连贯与衔接 (CC): Band {review.cc.band}
                      </div>
                      <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                        {review.cc.comment}
                      </p>
                      {review.cc.evidence && (
                        <p className="font-editorial-serif italic text-[15px] text-[var(--ink-muted)] border-l-2 border-[var(--border-strong)] pl-3">
                          原文依据：“{review.cc.evidence}”
                        </p>
                      )}
                    </div>
                    <div className="border-l-2 border-[var(--brand-text)] pl-3.5 space-y-1.5">
                      <div className="text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                        3. 词汇丰富度 (LR): Band {review.lr.band}
                      </div>
                      <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                        {review.lr.comment}
                      </p>
                      {review.lr.evidence && (
                        <p className="font-editorial-serif italic text-[15px] text-[var(--ink-muted)] border-l-2 border-[var(--border-strong)] pl-3">
                          原文依据：“{review.lr.evidence}”
                        </p>
                      )}
                    </div>
                    <div className="border-l-2 border-[var(--brand-text)] pl-3.5 space-y-1.5">
                      <div className="text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                        4. 语法多样性与准确性 (GRA): Band {review.gra.band}
                      </div>
                      <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                        {review.gra.comment}
                      </p>
                      {review.gra.evidence && (
                        <p className="font-editorial-serif italic text-[15px] text-[var(--ink-muted)] border-l-2 border-[var(--border-strong)] pl-3">
                          原文依据：“{review.gra.evidence}”
                        </p>
                      )}
                    </div>
                  </div>

                  {review.recommendedCollocations.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-[var(--ink-secondary)]">推荐替换搭配：</span>
                      {review.recommendedCollocations.map((col) => {
                        const added = Boolean(addedCollocs[col.phrase]);
                        return (
                          <button
                            key={col.phrase}
                            type="button"
                            disabled={added}
                            onClick={() => void handleAddCollocation(col.phrase, col.zh)}
                            className={`min-h-[34px] px-3 py-1 rounded-[10px] font-medium inline-flex items-center gap-1 transition ${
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
                                  收藏: <span className="font-editorial-serif text-[14.5px]">{col.phrase}</span> ({col.zh})
                                </span>
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Topic Strip & Exam Timer (order-1 visually pinned at top of desk card) */}
          <div className="order-1 px-4 py-2.5 bg-[var(--surface-inset)]/70 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {promptsByType.map((p, i) => (
                <Tooltip
                  key={p.itemId}
                  side="bottom"
                  maxWidthClass="max-w-sm"
                  content={
                    <div className="space-y-0.5">
                      <div className="font-semibold">
                        题 {i + 1} · {p.title}
                      </div>
                      <div className="opacity-85 line-clamp-2" title={p.prompt}>
                        {p.prompt}
                      </div>
                    </div>
                  }
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(i)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium transition ${
                      i === selectedIdx
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    题 {i + 1} · {WRITING_ARCHETYPE_LABELS[p.archetypeTag || p.topicTag] || p.topicTag}
                  </button>
                </Tooltip>
              ))}
              <Tooltip side="bottom" maxWidthClass="max-w-md" content={currentPrompt.title}>
                <span
                  title={currentPrompt.title}
                  className="ml-1 font-medium text-[var(--ink-primary)] truncate max-w-[220px] sm:max-w-md xl:max-w-xl cursor-default"
                >
                  {currentPrompt.title}
                </span>
              </Tooltip>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 text-xs font-mono tabular-nums inline-flex items-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>
                  {mm}:{ss} {timerRunning ? '暂停' : '开始计时'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowScaffold((s) => !s)}
                className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <Lightbulb className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>审题提示: {showScaffold ? '开' : '关'}</span>
              </button>
              <button
                type="button"
                data-writing-primary-ai-btn="true"
                disabled={reviewLoading}
                onClick={() => void handleApiReview()}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white text-xs sm:text-sm font-medium transition"
              >
                <Sparkles className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>{reviewLoading ? 'AI 考官四维精批中...' : 'AI 考官四维精批'}</span>
              </button>
              <AiEngineBadge
                status={aiStatus}
                compact
                onClickUnlock={() => setQuickAuthOpen(true)}
              />
              <button
                type="button"
                data-writing-clipboard-toggle="true"
                onClick={() => setShowClipboardDrawer((v) => !v)}
                title="打开免 Key 网页 AI 剪贴板批改辅助面板"
                className="btn-editorial-secondary min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
              >
                <ClipboardList className="w-3.5 h-3.5 stroke-[1.75] shrink-0 text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>剪贴板辅助</span>
              </button>
            </div>
          </div>

          <HydraulicCollapse open={showClipboardDrawer} itemKey={`${currentPrompt.itemId}:clip`} className="order-2 shrink-0">
            <div className="p-4 sm:p-5 bg-[var(--surface-inset)] border-b border-[var(--border-hairline)] space-y-3.5 text-xs sm:text-sm">
              {!aiStatus.hasLiveAi ? (
                <div
                  data-writing-quick-auth-banner="true"
                  className="border-l-2 border-[var(--brand-text)] pl-4 py-1 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[var(--ink-primary)]">
                      原页零丢稿连接官方 AI 考官（每日享 15 次免费四维精批）
                    </div>
                    <div className="text-xs text-[var(--ink-secondary)]">
                      登录后当前草稿 100% 保留并可直接一键精批；不想登录也可继续使用下方网页 AI 复制粘贴。
                    </div>
                  </div>
                  <button
                    type="button"
                    data-writing-quick-auth-btn="true"
                    onClick={() => setQuickAuthOpen(true)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium transition shrink-0"
                  >
                    <Cloud className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>10 秒原页登录云账号 · 免 Key 一键考官精批</span>
                  </button>
                </div>
              ) : (
                <div
                  data-writing-live-ai-ready="true"
                  className="border-l-2 border-[var(--brand-text)] pl-4 py-1 flex flex-wrap items-center justify-between gap-3"
                >
                  <span className="font-medium text-[var(--ink-primary)]">
                    已就绪（{aiStatus.badgeLabel}）· 当前草稿完整保留，可直接一键发起考官四维精批：
                  </span>
                  <button
                    type="button"
                    disabled={reviewLoading}
                    onClick={() => void handleApiReview()}
                    className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white text-xs font-medium transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>立即一键发起考官精批</span>
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <span className="font-medium text-[var(--ink-primary)]">
                  使用任意免费网页 AI 批改（复制指令发给豆包 / Kimi / ChatGPT，再粘贴结果即可）
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyExaminerPrompt()}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium transition"
                >
                  1. 复制本文批改指令
                </button>
              </div>
              <textarea
                rows={4}
                value={dirtyReviewInput}
                onChange={(e) => setDirtyReviewInput(e.target.value)}
                placeholder="2. 将 AI 回复的内容完整粘贴到这里..."
                className="w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 font-mono text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleApplyDirtyReview()}
                  className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium transition"
                >
                  生成四维评分报告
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
            }}
            contextHint="登录后当前作文草稿 100% 原页保留，可立即免 Key 发起官方 gemini-3-flash 四维考官精批。"
          />
        </Suspense>
      )}
    </div>
  );
};
