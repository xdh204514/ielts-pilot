import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, ClipboardList, Cloud, Sparkles } from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { AiEngineBadge } from '../components/AiEngineBadge';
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
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-xs text-left border-collapse">
        <thead className="bg-slate-100 dark:bg-slate-800/80">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="px-2.5 py-2 border-b border-slate-200 dark:border-slate-700 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
          {rows.map((r, rIdx) => (
            <tr key={rIdx}>
              {r.map((cell, cIdx) => (
                <td key={cIdx} className="px-2.5 py-2 font-mono">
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
    return <div className="p-10 text-center text-xs text-slate-500">正在加载写作题库...</div>;
  }

  const wordCount = (essayText.trim().match(/\S+/g) || []).length;
  const targetWords = taskType === 'task1' ? 150 : 250;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-3 lg:space-y-0 lg:h-full lg:flex lg:flex-col lg:gap-3 animate-fade-up">
      {/* Sub-navigation: Exam Desk vs My Essay Portfolio Archive */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2 text-xs sm:text-sm shrink-0">
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setSubMode('desk')}
            className={`px-3.5 py-2 rounded-xl font-bold transition ${
              subMode === 'desk' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🖥️ 写作台
          </button>
          <button
            type="button"
            onClick={() => setSubMode('dictogloss')}
            className={`px-3.5 py-2 rounded-xl font-bold transition ${
              subMode === 'dictogloss'
                ? 'bg-violet-600 text-white'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🧩 范文复原
          </button>
          <button
            type="button"
            onClick={() => setSubMode('archive')}
            className={`px-3.5 py-2 rounded-xl font-bold transition ${
              subMode === 'archive' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            🗂️ 我的历史作文集 ({primaryArchiveDrafts.length})
          </button>
        </div>

        {(subMode === 'desk' || subMode === 'dictogloss') && (
          <div className="flex flex-wrap items-center gap-1.5 px-1">
            <button
              type="button"
              onClick={() => {
                setTaskType('task1');
                setSelectedIdx(0);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold ${
                taskType === 'task1' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-500'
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
              className={`px-3 py-1.5 rounded-xl font-bold ${
                taskType === 'task2' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'text-slate-500'
              }`}
            >
              Task 2 议论文 (7套)
            </button>
          </div>
        )}
      </div>

      {/* ==================== ARCHIVE PORTFOLIO VIEW ==================== */}
      {subMode === 'archive' ? (
        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="text-base sm:text-lg font-extrabold">我的历史写作与批改档案</div>
          <Suspense fallback={null}>
            <WritingRevisionDiffGroup />
          </Suspense>
          {primaryArchiveDrafts.length === 0 && archiveRevisionPairCount === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              还没有保存的作文草稿，切回机考写作台开始你的第一篇练习吧！
            </div>
          ) : primaryArchiveDrafts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              {primaryArchiveDrafts.map((d) => (
                <button
                  key={d.draftId}
                  type="button"
                  onClick={() => openDraftFromArchive(d.draftId, d.taskType)}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-left space-y-2 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold uppercase text-xs">
                        {d.taskType}
                      </span>
                      {d.revision === 2 && (
                        <span className="px-2 py-0.5 rounded-md bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
                          已完成二稿改写
                        </span>
                      )}
                    </div>
                    {d.lastReview ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-xs">
                        Band {d.lastReview.overallBand}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">草稿 · {d.wordCount} 词</span>
                    )}
                  </div>
                  <div className="text-sm font-bold truncate" title={d.promptTitle}>
                    {d.promptTitle}
                  </div>
                  <p className="text-slate-500 line-clamp-2 font-mono text-xs" title={d.content}>
                    {d.content}
                  </p>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : subMode === 'dictogloss' ? (
        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {promptsByType.map((p, i) => (
              <button
                key={p.itemId}
                type="button"
                onClick={() => setSelectedIdx(i)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs transition ${
                  i === selectedIdx
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                题 {i + 1} · {WRITING_ARCHETYPE_LABELS[p.archetypeTag || p.topicTag] || p.topicTag}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 text-sm">
            <div className="font-bold text-slate-900 dark:text-white">{currentPrompt.title}</div>
            <div className="font-academic-serif text-slate-700 dark:text-slate-300 leading-relaxed">
              <LookupText text={currentPrompt.prompt} />
            </div>
            {currentPrompt.visualKind === 'svg' && safePromptSvg && (
              <div
                className="bg-white dark:bg-slate-900 rounded-xl max-w-xl"
                dangerouslySetInnerHTML={{ __html: safePromptSvg }}
              />
            )}
            {currentPrompt.visualKind === 'markdownTable' &&
              currentPrompt.visualData &&
              renderMarkdownTable(currentPrompt.visualData)}
          </div>

          {!currentPrompt.modelParagraphs || currentPrompt.modelParagraphs.length === 0 ? (
            <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
              本题暂无范文复原单元，请切换上方其他题目练习。
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-bold text-slate-500 mr-1">选择复原段落：</span>
                {currentPrompt.modelParagraphs.map((mp, pIdx) => (
                  <button
                    key={mp.paraId}
                    type="button"
                    onClick={() => setSelectedParaIdx(pIdx)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition ${
                      selectedParaIdx === pIdx
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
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
              />
            </div>
          )}
        </div>
      ) : (
        <div className="lg:flex-1 lg:min-h-0 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          {/* 1:1 Independent Viewport-Scroll Split Pane (order-3 visually below header/drawer, DOM-first so chart SVG precedes toolbar icons) */}
          <div className="order-3 lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
            <div className="lg:col-span-5 lg:h-full lg:overflow-y-auto p-5 space-y-4 text-sm">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="font-academic-serif font-bold text-[15px] sm:text-base leading-relaxed">
                  <LookupText text={currentPrompt.prompt} />
                </div>

                {currentPrompt.visualKind === 'svg' && safePromptSvg && (
                  <div
                    className="bg-white dark:bg-slate-900 rounded-xl"
                    dangerouslySetInnerHTML={{ __html: safePromptSvg }}
                  />
                )}

                {currentPrompt.visualKind === 'image' && currentPrompt.visualData && (
                  <img
                    src={currentPrompt.visualData}
                    alt={currentPrompt.title}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800"
                  />
                )}

                {currentPrompt.visualKind === 'markdownTable' &&
                  currentPrompt.visualData &&
                  renderMarkdownTable(currentPrompt.visualData)}
              </div>

              {showScaffold && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 leading-relaxed">
                  <div className="font-bold text-amber-800 dark:text-amber-300">💡 审题要点与高分段落骨架：</div>
                  <div className="text-slate-700 dark:text-slate-300">{currentPrompt.trTrapAlert}</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400 pt-1">
                    {currentPrompt.scaffold.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* V8.1 Anti-Spoiler Cross-Module Topic Personal Lexicon Panel (collapsed by default, resets on prompt change) */}
              <TopicPersonalLexiconPanel
                topicTag={currentPrompt.topicTag}
                resetKey={currentPrompt.itemId}
                onNotify={onNotify}
              />

              <div
                data-writing-collocations-panel="true"
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 overflow-hidden"
              >
                <button
                  type="button"
                  data-writing-collocations-toggle="true"
                  aria-expanded={showCollocations}
                  onClick={() => setShowCollocations((v) => !v)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-900 transition"
                >
                  <span>
                    💎 本题高分搭配（{currentPrompt.collocations.length} 组 · 默认折叠防透题）
                  </span>
                  <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 shrink-0">
                    {showCollocations ? '收起 ▲' : '展开参考 ▼'}
                  </span>
                </button>

                {showCollocations && (
                  <div className="px-3.5 pb-3.5 pt-1 space-y-1.5 border-t border-slate-200/80 dark:border-slate-800">
                    {currentPrompt.collocations.map((col) => {
                      const added = Boolean(addedCollocs[col.phrase]);
                      return (
                        <div
                          key={col.phrase}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="font-mono font-semibold leading-snug break-words">
                              <LookupText text={col.phrase} />
                            </div>
                            <div className="text-slate-500 dark:text-slate-400 leading-snug">
                              {col.zh}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={added}
                            onClick={() => void handleAddCollocation(col.phrase, col.zh)}
                            className={`px-2.5 py-1 rounded-lg font-bold shrink-0 ${
                              added
                                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                                : 'bg-blue-600 text-white'
                            }`}
                          >
                            {added ? '✓ 已收藏' : '+ 收藏'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 lg:h-full lg:overflow-y-auto p-5 flex flex-col justify-between gap-3">
              {revisionLoopOpen && (
                <div className="px-3.5 py-2 rounded-xl bg-indigo-500/12 border border-indigo-500/30 text-indigo-800 dark:text-indigo-200 text-xs font-bold">
                  🔒 修改对比进行中，主编辑框已暂时锁定以保留初稿 (v1) 记录。请在下方逐句修改并点击「完成本篇」，或点击「收起并解锁编辑」。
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
                className={`w-full min-h-[300px] flex-1 rounded-2xl border p-4 text-sm sm:text-[15px] font-mono leading-7 focus:outline-none ${
                  revisionLoopOpen
                    ? 'border-indigo-300 dark:border-indigo-800 bg-slate-100/80 dark:bg-slate-900/70 text-slate-500 cursor-not-allowed'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 focus:border-blue-600'
                }`}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500">
                <span>{saveStatus}</span>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono font-bold ${
                      wordCount >= targetWords ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    词数统计: {wordCount} / {targetWords}+
                  </span>
                  {onCompleteFlow && wordCount >= 50 && (
                    <button
                      type="button"
                      onClick={onCompleteFlow}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
                    >
                      🎉 完成今日训练打卡
                    </button>
                  )}
                </div>
              </div>

              {wordCount >= 20 && (() => {
                const localCheck = runLocalWritingCheck({
                  text: essayText,
                  minWords: targetWords,
                  maxWords: targetWords + 220,
                  mustUse: [],
                });
                return (
                  <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                    <div className="font-extrabold text-slate-700 dark:text-slate-200">
                      本地基础检查：连接词 {localCheck.foundConnectors.length} 处 · 共 {localCheck.sentenceCount} 句（句长标准差 {localCheck.sentenceLengthStdDev}）
                    </div>
                    {!localCheck.connectorsOk && (
                      <div className="text-amber-600 font-semibold">建议补充学术逻辑连接词（如 overall / whereas / consequently / furthermore）</div>
                    )}
                    {!localCheck.sentenceVarietyOk && (
                      <div className="text-amber-600 font-semibold">当前所有句子均不足 10 词，建议尝试主从复合句或非谓语结构</div>
                    )}
                    {!localCheck.repetitionOk && (
                      <div className="text-amber-600">
                        高频重复实词：{localCheck.repeatedWords.slice(0, 4).map((r) => `${r.word}(${r.count})`).join(', ')}
                      </div>
                    )}
                    {localCheck.mechanicsIssues.slice(0, 3).map((iss, idx) => (
                      <div key={idx} className="text-rose-600 font-semibold">
                        书写提示：{iss.message}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {wordCount >= 12 && <LocalGrammarHintsPanel text={essayText} />}

              {/* Passive direct links to V8 5 Chinese-Output Redline Clinic Cards (ADR-09 — NEVER auto-injected into Today) */}
              <div
                data-writing-clinic-links="true"
                className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-500/20 text-xs space-y-1.5"
              >
                <div className="font-bold text-indigo-800 dark:text-indigo-200">
                  🩺 常见中式写作纠错（按需点开，不打断当前写作）：
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'atom:clinic:out_tense_passive', label: '① 时间与主被动' },
                    { id: 'atom:clinic:out_double_verb', label: '② 一句一谓语' },
                    { id: 'atom:clinic:out_articles_uncountable', label: '③ 冠词与不可数' },
                    { id: 'atom:clinic:out_punctuation_splice', label: '④ 逗号拼接边界' },
                    { id: 'atom:clinic:out_discourse_logic', label: '⑤ 语篇逻辑路标' },
                  ].map((c) => (
                    <a
                      key={c.id}
                      href={`#/clinic/${encodeURIComponent(c.id)}?from=ielts`}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-indigo-500/25 text-indigo-700 dark:text-indigo-300 font-semibold hover:border-indigo-500 transition"
                    >
                      {c.label}
                    </a>
                  ))}
                </div>
              </div>

              {wordCount >= 40 && (
                <div
                  ref={revisionLoopAnchorRef}
                  className={
                    review && !revisionLoopOpen
                      ? 'rounded-2xl ring-2 ring-indigo-500/50 transition-shadow'
                      : undefined
                  }
                >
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
                    onNotify={onNotify}
                  />
                </div>
              )}

              {review && (
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-3 text-xs sm:text-sm">
                  {!revisionLoopOpen && (
                    <div
                      data-writing-recommend-revision="true"
                      className="p-3 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/15 border border-indigo-500/30 flex flex-wrap items-center justify-between gap-2.5"
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold text-indigo-900 dark:text-indigo-200">
                          推荐下一步：趁热进入二稿逐句改写对比（锁定初稿 v1，沉淀修改稿 v2）
                        </div>
                        <div className="text-xs text-indigo-700 dark:text-indigo-300">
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
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shrink-0"
                      >
                        <span>进入二稿逐句改写对比</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.85]" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                      四项写作评分参考 · 预估总分 Band {review.overallBand}
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold">
                      AI 分数仅供参考，误差可能达到 ±1 分
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <strong>
                        1. {taskType === 'task1' ? '任务完成度 (TA)' : '审题与任务回应 (TR)'}: Band {review.trOrTa.band}
                      </strong>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.trOrTa.comment}</p>
                      {review.trOrTa.evidence && (
                        <p className="text-xs font-serif italic text-slate-500">原文依据：“{review.trOrTa.evidence}”</p>
                      )}
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <strong>2. 连贯与衔接 (CC): Band {review.cc.band}</strong>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.cc.comment}</p>
                      {review.cc.evidence && (
                        <p className="text-xs font-serif italic text-slate-500">原文依据：“{review.cc.evidence}”</p>
                      )}
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <strong>3. 词汇丰富度 (LR): Band {review.lr.band}</strong>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.lr.comment}</p>
                      {review.lr.evidence && (
                        <p className="text-xs font-serif italic text-slate-500">原文依据：“{review.lr.evidence}”</p>
                      )}
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                      <strong>4. 语法多样性与准确性 (GRA): Band {review.gra.band}</strong>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.gra.comment}</p>
                      {review.gra.evidence && (
                        <p className="text-xs font-serif italic text-slate-500">原文依据：“{review.gra.evidence}”</p>
                      )}
                    </div>
                  </div>

                  {review.recommendedCollocations.length > 0 && (
                    <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold">推荐替换搭配：</span>
                      {review.recommendedCollocations.map((col) => {
                        const added = Boolean(addedCollocs[col.phrase]);
                        return (
                          <button
                            key={col.phrase}
                            type="button"
                            disabled={added}
                            onClick={() => void handleAddCollocation(col.phrase, col.zh)}
                            className={`px-3 py-1 rounded-xl font-semibold ${
                              added ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'bg-blue-600 text-white'
                            }`}
                          >
                            {added ? `✓ 已收藏: ${col.phrase}` : `+ 收藏: ${col.phrase} (${col.zh})`}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Topic Pill Strip & Exam Timer (order-1 visually pinned at top of desk card) */}
          <div className="order-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm shrink-0">
            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
              {promptsByType.map((p, i) => (
                <Tooltip
                  key={p.itemId}
                  side="bottom"
                  maxWidthClass="max-w-sm"
                  content={
                    <div className="space-y-0.5">
                      <div className="font-bold">
                        题 {i + 1} · {p.title}
                      </div>
                      <div className="text-slate-300 line-clamp-2" title={p.prompt}>
                        {p.prompt}
                      </div>
                    </div>
                  }
                >
                  <button
                    type="button"
                    onClick={() => setSelectedIdx(i)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition ${
                      i === selectedIdx
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400'
                    }`}
                  >
                    题 {i + 1} · {WRITING_ARCHETYPE_LABELS[p.archetypeTag || p.topicTag] || p.topicTag}
                  </button>
                </Tooltip>
              ))}
              <Tooltip side="bottom" maxWidthClass="max-w-md" content={currentPrompt.title}>
                <span
                  title={currentPrompt.title}
                  className="ml-1 font-bold text-slate-700 dark:text-slate-200 truncate max-w-[220px] sm:max-w-md xl:max-w-xl cursor-default"
                >
                  {currentPrompt.title}
                </span>
              </Tooltip>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold tabular-nums"
              >
                ⏱️ {mm}:{ss} {timerRunning ? '暂停' : '开始计时'}
              </button>
              <button
                type="button"
                onClick={() => setShowScaffold((s) => !s)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                💡 审题提示: {showScaffold ? '开' : '关'}
              </button>
              <button
                type="button"
                data-writing-primary-ai-btn="true"
                disabled={reviewLoading}
                onClick={() => void handleApiReview()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold transition-colors shadow-2xs"
              >
                <Sparkles className="w-4 h-4 stroke-[1.85] shrink-0" aria-hidden="true" />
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
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium transition-colors"
              >
                <ClipboardList className="w-3.5 h-3.5 stroke-[1.85] shrink-0" aria-hidden="true" />
                <span>剪贴板辅助</span>
              </button>
            </div>
          </div>

          {showClipboardDrawer && (
            <div className="order-2 p-4 bg-indigo-50/55 dark:bg-indigo-950/20 border-b border-slate-200 dark:border-slate-800 space-y-3 text-xs sm:text-sm shrink-0">
              {!aiStatus.hasLiveAi ? (
                <div
                  data-writing-quick-auth-banner="true"
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-500/25 flex flex-wrap items-center justify-between gap-2.5"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-slate-900 dark:text-white">
                      原页零丢稿连接官方 AI 考官（每日享 15 次免费四维精批）
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      登录后当前草稿 100% 保留并可直接一键精批；不想登录也可继续使用下方网页 AI 复制粘贴。
                    </div>
                  </div>
                  <button
                    type="button"
                    data-writing-quick-auth-btn="true"
                    onClick={() => setQuickAuthOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
                  >
                    <Cloud className="w-4 h-4 stroke-[1.85] shrink-0" aria-hidden="true" />
                    <span>10 秒原页登录云账号 · 免 Key 一键考官精批</span>
                  </button>
                </div>
              ) : (
                <div
                  data-writing-live-ai-ready="true"
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-500/25 flex flex-wrap items-center justify-between gap-2.5"
                >
                  <span className="font-semibold text-indigo-800 dark:text-indigo-200">
                    已就绪（{aiStatus.badgeLabel}）· 当前草稿完整保留，可直接一键发起考官四维精批：
                  </span>
                  <button
                    type="button"
                    disabled={reviewLoading}
                    onClick={() => void handleApiReview()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 stroke-[1.85]" aria-hidden="true" />
                    <span>立即一键发起考官精批</span>
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold">使用任意免费网页 AI 批改（复制指令发给豆包 / Kimi / ChatGPT，再粘贴结果即可）</span>
                <button
                  type="button"
                  onClick={() => void handleCopyExaminerPrompt()}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold"
                >
                  1. 复制本文批改指令
                </button>
              </div>
              <textarea
                rows={4}
                value={dirtyReviewInput}
                onChange={(e) => setDirtyReviewInput(e.target.value)}
                placeholder="2. 将 AI 回复的内容完整粘贴到这里..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 font-mono text-xs"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleApplyDirtyReview()}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                >
                  生成四维评分报告
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {quickAuthOpen && (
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
