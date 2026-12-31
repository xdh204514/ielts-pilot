import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookPlus,
  Check,
  EyeOff,
  Layers,
  PenLine,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../components/ContextualTutorDrawer';
import { DualModeSentenceBuilder } from '../components/DualModeSentenceBuilder';
import { HydraulicCollapse, LiquidMorphBox } from '../components/FluidMotion';
import { LookupText } from '../components/LookupText';
import { Tooltip } from '../components/Tooltip';
import {
  addOrGetFsrsCard,
  db,
  getStudyDayKey,
  loadV8Sentences100,
  markFlowStepDone,
  migrateLocalStorageIslandsToDexie,
  recordAtomProgress,
  recordItemOutcome,
  recordPracticeActivity,
} from '../db/db';
import { playPronunciation, stopAllAudio } from '../engine/audioEngine';
import { gradeEnglishInput } from '../engine/gradeEnglishInput';
import { isSafeQuizKeyEvent } from '../engine/quizKeyboard';
import type { HundredSentencesPackV6 } from '../types/curriculum';

export function gradeHundredSentenceBackTranslation(
  userSentence: string,
  expectedSentence: string
): boolean {
  return gradeEnglishInput(userSentence, {
    expected: expectedSentence,
    mode: 'sentence',
  }).isCorrect;
}

const CATEGORY_TO_SPINE_LINK: Record<string, { lessonId: string; order: number; label: string }> = {
  简单句与介词修饰: { lessonId: 'L1.4', order: 1, label: '五大基本句型与介词括号' },
  定语从句与同位语: { lessonId: 'L2.1', order: 4, label: '定语从句与名词性同位语' },
  让步转折与条件对比: { lessonId: 'L2.3', order: 6, label: 'Although / While / Whereas 让步对比' },
  非谓语分词浓缩结构: { lessonId: 'L2.4', order: 7, label: '-ing / -ed 分词后置定语与伴随状语' },
  被动语态与学术论证: { lessonId: 'L2.5', order: 8, label: '被动语态、形式主语与 to do' },
  倒装强调与多重嵌套: { lessonId: 'L2.6', order: 9, label: '多层复合句拆解综合课' },
};

interface HundredSentencesViewProps {
  activeLessonId?: string;
  initialAtomId?: string;
  initialCategory?: string;
  initialSpineLessonId?: string;
  onOpenSpineLesson?: (lessonId: string) => void;
  onJumpToBuilderGroup?: (groupId: string) => void;
  onNotify?: (msg: string) => void;
  onPlanUpdated?: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  subject: '主语',
  verb: '核心动词',
  object: '宾语',
  modifier: '修饰挂件',
  connector: '逻辑连词',
};

const ROLE_EDITORIAL_STYLES: Record<string, { spanCls: string; swatchCls: string }> = {
  subject: {
    spanCls:
      'bg-[var(--brand-subtle)] text-[var(--ink-primary)] border-b-2 border-[var(--brand-text)] px-1 rounded-[4px]',
    swatchCls:
      'bg-[var(--brand-subtle)] text-[var(--ink-primary)] border-b-2 border-[var(--brand-text)]',
  },
  verb: {
    spanCls:
      'bg-[var(--status-success)]/12 text-[var(--ink-primary)] border-b-2 border-[var(--status-success)] px-1 rounded-[4px] font-semibold',
    swatchCls:
      'bg-[var(--status-success)]/12 text-[var(--ink-primary)] border-b-2 border-[var(--status-success)]',
  },
  object: {
    spanCls:
      'bg-[var(--ai-accent)]/10 text-[var(--ink-primary)] border-b border-[var(--ai-accent)] px-1 rounded-[4px]',
    swatchCls:
      'bg-[var(--ai-accent)]/10 text-[var(--ink-primary)] border-b border-[var(--ai-accent)]',
  },
  connector: {
    spanCls:
      'bg-[var(--surface-inset)] text-[var(--brand-text)] border-b border-dashed border-[var(--brand-text)]/55 px-1 rounded-[4px] font-medium',
    swatchCls:
      'bg-[var(--surface-inset)] text-[var(--brand-text)] border-b border-dashed border-[var(--brand-text)]/55',
  },
  modifier: {
    spanCls:
      'text-[var(--ink-secondary)] underline decoration-dotted decoration-[var(--border-strong)] underline-offset-4',
    swatchCls:
      'text-[var(--ink-secondary)] underline decoration-dotted decoration-[var(--border-strong)] underline-offset-4',
  },
};

export const HundredSentencesView: React.FC<HundredSentencesViewProps> = ({
  activeLessonId,
  initialAtomId,
  initialCategory,
  initialSpineLessonId,
  onOpenSpineLesson,
  onNotify = () => {},
  onPlanUpdated,
}) => {
  const [pack, setPack] = useState<HundredSentencesPackV6 | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory || '全部');
  const [selectedId, setSelectedId] = useState<string>('S001');
  const [navDir, setNavDir] = useState<1 | -1>(1);
  const [backboneOn, setBackboneOn] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const sessionSolvedIdsRef = useRef<Set<string>>(new Set());
  const [optimisticSolved, setOptimisticSolved] = useState<Record<string, boolean>>({});
  const s100ProgressRows =
    useLiveQuery(() => db.itemProgress.where('module').equals('sentences100').toArray(), []) ?? [];
  const allFsrsCards = useLiveQuery(() => db.fsrsCards.toArray(), []) ?? [];

  const enrolledLookup = useMemo(() => {
    const itemIds = new Set(allFsrsCards.map((c) => c.itemId));
    const vocabWords = new Set(
      allFsrsCards
        .filter((c) => c.cardType === 'vocab')
        .map((c) => (c.snapshot.word || '').trim().toLowerCase())
        .filter(Boolean)
    );
    return { itemIds, vocabWords };
  }, [allFsrsCards]);

  const solvedSet = useMemo(() => {
    const merged: Record<string, boolean> = { ...optimisticSolved };
    for (const row of s100ProgressRows) {
      if (row.status === 'mastered') {
        const sid = row.itemId.replace(/^sent100:/, '');
        if (sid) merged[sid] = true;
      }
    }
    return merged;
  }, [optimisticSolved, s100ProgressRows]);

  useEffect(() => {
    void migrateLocalStorageIslandsToDexie().catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    void loadV8Sentences100()
      .then((p) => {
        if (!mounted) return;
        setPack(p);
        if (initialAtomId && initialAtomId.startsWith('atom:syntax:')) {
          const hit = p.sentences.find((s) => s.atomId === initialAtomId);
          if (hit) {
            setCategoryFilter(hit.category);
            setSelectedId(hit.sentenceId);
          }
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [initialAtomId]);

  useEffect(() => {
    if (initialCategory && pack?.sentences.some((s) => s.category === initialCategory)) {
      setCategoryFilter(initialCategory);
      setShowBuilder(false);
    }
  }, [initialCategory, pack]);

  const categories = useMemo(() => {
    if (!pack) return ['全部'];
    const set = new Set(pack.sentences.map((s) => s.category));
    return ['全部', ...Array.from(set)];
  }, [pack]);

  const filteredSentences = useMemo(() => {
    if (!pack) return [];
    if (categoryFilter === '全部') return pack.sentences;
    return pack.sentences.filter((s) => s.category === categoryFilter);
  }, [pack, categoryFilter]);

  useEffect(() => {
    if (filteredSentences.length > 0 && !filteredSentences.some((s) => s.sentenceId === selectedId)) {
      setSelectedId(filteredSentences[0].sentenceId);
      setShowBuilder(false);
    }
  }, [filteredSentences, selectedId]);

  const currentSentence = useMemo(
    () => filteredSentences.find((s) => s.sentenceId === selectedId) || filteredSentences[0],
    [filteredSentences, selectedId]
  );

  useEffect(() => () => stopAllAudio(), []);

  useEffect(() => {
    if (showBuilder || !currentSentence || filteredSentences.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (!isSafeQuizKeyEvent(e)) return;
      const curIdx = filteredSentences.findIndex(
        (x) => x.sentenceId === currentSentence.sentenceId
      );
      if (curIdx < 0) return;
      if (e.key === 'ArrowLeft' && curIdx > 0) {
        e.preventDefault();
        stopAllAudio();
        setNavDir(-1);
        setSelectedId(filteredSentences[curIdx - 1].sentenceId);
        setShowBuilder(false);
      } else if (e.key === 'ArrowRight' && curIdx + 1 < filteredSentences.length) {
        e.preventDefault();
        stopAllAudio();
        setNavDir(1);
        setSelectedId(filteredSentences[curIdx + 1].sentenceId);
        setShowBuilder(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentSentence, filteredSentences, showBuilder]);

  if (loading || !pack || !currentSentence) {
    return (
      <div className="p-10 text-center text-xs text-[var(--ink-muted)]">
        正在加载 100 句学术长难句精拆专库...
      </div>
    );
  }

  const solvedCount = Object.keys(solvedSet).length;

  const markCurrentSolved = () => {
    setOptimisticSolved((prev) => ({ ...prev, [currentSentence.sentenceId]: true }));
    void recordItemOutcome({
      itemId: `sent100:${currentSentence.sentenceId}`,
      module: 'sentences100',
      chapterId: currentSentence.category,
      isCorrect: true,
      lessonId: activeLessonId,
    });
    void recordPracticeActivity({ field: 'readingCount', delta: 1 });
    sessionSolvedIdsRef.current.add(currentSentence.sentenceId);
    if (sessionSolvedIdsRef.current.size >= 3) {
      void markFlowStepDone(`step_sentences100_${getStudyDayKey()}`);
    }
    const targetAtomId =
      currentSentence.atomId ||
      (initialAtomId && initialAtomId.startsWith('atom:syntax:') ? initialAtomId : undefined);
    if (targetAtomId) {
      void recordAtomProgress({
        atomId: targetAtomId,
        domain: 'clinic',
        score: 85,
        markMastered: false,
        applyCooldownDays: 7,
      })
        .then(() => {
          onPlanUpdated?.();
          if (initialAtomId === targetAtomId) {
            onNotify('已完成本级长难句专项练习，同类错题提醒 7 天内不再重复打扰！');
          }
        })
        .catch(() => {});
    }
  };

  const linkedSpine =
    CATEGORY_TO_SPINE_LINK[currentSentence.category] ||
    (initialSpineLessonId
      ? { lessonId: initialSpineLessonId, order: 1, label: initialSpineLessonId }
      : CATEGORY_TO_SPINE_LINK['简单句与介词修饰']);

  const curSentenceIdx = filteredSentences.findIndex(
    (x) => x.sentenceId === currentSentence.sentenceId
  );
  const roleNumberByKey = new Map<string, number>();
  const roleLegendEntries: Array<{ no: number; role: string; label: string; swatchCls: string }> =
    [];
  for (const seg of currentSentence.segments) {
    const label = ROLE_LABELS[seg.grammarRole];
    if (!label || roleNumberByKey.has(seg.grammarRole)) continue;
    const no = roleLegendEntries.length + 1;
    roleNumberByKey.set(seg.grammarRole, no);
    roleLegendEntries.push({
      no,
      role: seg.grammarRole,
      label,
      swatchCls: ROLE_EDITORIAL_STYLES[seg.grammarRole]?.swatchCls ?? '',
    });
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Unified Header + Syntax Spine Link Strip + Category Filter */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div
          data-s100-spine-link-bar="true"
          className="px-5 sm:px-6 py-3 bg-[var(--surface-inset)]/45 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex items-center gap-2 text-[var(--ink-secondary)] min-w-0">
            <BookOpen
              className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
              aria-hidden="true"
            />
            <span
              className="truncate"
              title={`关联语法骨架课：第 ${linkedSpine.order} 讲（${linkedSpine.lessonId} · ${linkedSpine.label}）`}
            >
              关联语法骨架课：
              <strong className="font-semibold text-[var(--ink-primary)]">
                第 {linkedSpine.order} 讲（{linkedSpine.lessonId} · {linkedSpine.label}）
              </strong>
            </span>
          </div>
          {onOpenSpineLesson && (
            <button
              type="button"
              data-s100-open-spine={linkedSpine.lessonId}
              onClick={() => onOpenSpineLesson(linkedSpine.lessonId)}
              className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 shrink-0"
            >
              <span>去回顾</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  100 句长难句精拆专库
                </h2>
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] tabular-nums">
                  已拆透 {solvedCount} / {pack.sentences.length} 句
                </span>
              </div>
              <p className="text-xs text-[var(--ink-secondary)]">
                先高亮主干看清复合句骨架（支持 ← / → 切换），再切入遮盖回译独立重组输出。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setCategoryFilter(cat);
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Master-Detail Split: Left 100-Sentence Catalog (4 cols) + Right Monograph Stage (8 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-4 surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-3 bg-[var(--surface-inset)]/70 text-xs font-medium text-[var(--ink-muted)] border-b border-[var(--border-hairline)] tabular-nums">
            长难句目录 ({filteredSentences.length} 句)
          </div>
          <div className="divide-y divide-[var(--border-hairline)] max-h-[560px] overflow-y-auto">
            {filteredSentences.map((s, sIdx) => {
              const active = s.sentenceId === currentSentence.sentenceId;
              const maskActiveSentence = active && showBuilder;
              const sidebarPreviewText = maskActiveSentence
                ? s.zhTranslation || '回译进行中（原句已遮盖）'
                : s.fullSentence;
              const done = solvedSet[s.sentenceId];
              return (
                <Tooltip
                  key={s.sentenceId}
                  side="right"
                  maxWidthClass="max-w-md"
                  content={
                    <div className="space-y-1">
                      <div className="text-xs opacity-80 font-medium">
                        #{s.sentenceId} · {s.category}
                      </div>
                      <div className="font-editorial-serif leading-relaxed">
                        {sidebarPreviewText}
                      </div>
                    </div>
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      setNavDir(sIdx >= curSentenceIdx ? 1 : -1);
                      setSelectedId(s.sentenceId);
                      setShowBuilder(false);
                    }}
                    className={`w-full px-4 py-3 text-left border-l-2 flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-[var(--brand-subtle)] border-l-[var(--brand-primary)]'
                        : 'border-l-transparent hover:bg-[var(--surface-inset)]/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-medium text-[var(--brand-text)]">
                          #{s.sentenceId}
                        </span>
                        <span
                          className="text-xs text-[var(--ink-muted)] truncate"
                          title={s.category}
                        >
                          {s.category}
                        </span>
                      </div>
                      <div
                        className="text-sm font-editorial-serif text-[var(--ink-primary)] line-clamp-2 leading-snug mt-0.5"
                        title={sidebarPreviewText}
                      >
                        {sidebarPreviewText}
                      </div>
                    </div>
                    {done && (
                      <Check
                        className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </Tooltip>
              );
            })}
          </div>
        </div>

        {/* Right Monograph Stage */}
        <div className="md:col-span-8 space-y-4">
          <div className="surface-card rounded-2xl p-5 sm:p-7 space-y-5">
            <LiquidMorphBox
              stageKey={`${currentSentence.sentenceId}:${showBuilder ? 'mask' : 'read'}`}
              direction={navDir}
              clipExit
              innerClassName="space-y-5"
            >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono text-xs font-medium">
                  {currentSentence.sentenceId}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
                  {currentSentence.category}
                </span>
                {currentSentence.stageId && (
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
                    对应 {currentSentence.stageId.replace('stage_', '第 ')} 阶
                  </span>
                )}
                {currentSentence.wordCount && (
                  <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                    {currentSentence.wordCount} 词
                    {currentSentence.clauseDepth !== undefined
                      ? ` · 从句层数 ${currentSentence.clauseDepth}`
                      : ''}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {!showBuilder && (
                  <>
                    <button
                      type="button"
                      onClick={() => setBackboneOn((v) => !v)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                        backboneOn
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'btn-editorial-secondary'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>拆解主干：{backboneOn ? '开' : '关'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({ text: currentSentence.fullSentence, rate: 0.96, accent: 'en-GB' })
                      }
                      className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>朗读</span>
                    </button>
                  </>
                )}
                {(() => {
                  const sentenceItemId = `s100:${currentSentence.sentenceId}`;
                  const isSentenceEnrolled = enrolledLookup.itemIds.has(sentenceItemId);
                  return (
                    <button
                      type="button"
                      data-s100-enroll-sentence={currentSentence.sentenceId}
                      disabled={isSentenceEnrolled}
                      onClick={async () => {
                        const res = await addOrGetFsrsCard({
                          itemId: sentenceItemId,
                          source: `100句长难句 · ${currentSentence.category}`,
                          cardType: 'sentence',
                          snapshot: {
                            word: currentSentence.sentenceId,
                            cardKind: 'sentence_build',
                            prompt: currentSentence.zhTranslation,
                            answers: [currentSentence.fullSentence],
                            detail: `${currentSentence.category}｜${currentSentence.analysisTip}`,
                          },
                        });
                        onNotify(
                          res.created
                            ? `已将长难句 ${currentSentence.sentenceId} 加入 FSRS 复习本！`
                            : `长难句 ${currentSentence.sentenceId} 已在复习本中。`
                        );
                      }}
                      className={`min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition ${
                        isSentenceEnrolled
                          ? 'bg-[var(--surface-inset)] text-[var(--status-success)]'
                          : 'btn-editorial-secondary'
                      }`}
                    >
                      {isSentenceEnrolled ? (
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      ) : (
                        <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      )}
                      <span>{isSentenceEnrolled ? '长难句已入库' : '长难句入复习本'}</span>
                    </button>
                  );
                })()}
              </div>
            </div>

            {/* Annotated Long Sentence Monograph Flow (hidden while back-translation builder is open so answer isn't leaked) */}
            {showBuilder ? (
              <div className="border-l-2 border-[var(--border-strong)] pl-4 py-2 text-xs text-[var(--ink-secondary)] flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2">
                  <EyeOff
                    className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>原句与拆解心法已遮盖，请先在下方回译组装台完成独立回译。</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowBuilder(false)}
                  className="font-medium text-[var(--brand-text)] hover:underline shrink-0"
                >
                  显示原句
                </button>
              </div>
            ) : (
              <>
                <div className="py-4 border-y border-[var(--border-hairline)] space-y-3">
                  <div className="font-editorial-serif text-[18px] sm:text-[19.5px] leading-[1.85] text-[var(--ink-primary)] text-pretty">
                    {currentSentence.segments.map((seg, i) => {
                      const role = seg.grammarRole;
                      const roleNo = roleNumberByKey.get(role);
                      const cls = backboneOn ? (ROLE_EDITORIAL_STYLES[role]?.spanCls ?? '') : '';
                      return (
                        <span
                          key={i}
                          className="mr-1.5 inline"
                          title={backboneOn ? ROLE_LABELS[role] : undefined}
                        >
                          <span className={cls}>
                            <LookupText text={seg.text} />
                          </span>
                          {backboneOn && roleNo !== undefined && (
                            <sup className="ml-0.5 font-sans text-xs font-medium text-[var(--ink-muted)] select-none tabular-nums">
                              {roleNo}
                            </sup>
                          )}
                        </span>
                      );
                    })}
                  </div>
                  {backboneOn && roleLegendEntries.length > 0 && (
                    <div
                      data-s100-role-legend="true"
                      className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-sans text-xs text-[var(--ink-secondary)] select-none"
                    >
                      {roleLegendEntries.map((entry) => (
                        <span key={entry.role} className="inline-flex items-baseline gap-1">
                          <span className="font-mono text-[11px] font-medium text-[var(--ink-muted)] tabular-nums">
                            {entry.no}.
                          </span>
                          <span className={`px-1.5 py-0.5 rounded-[4px] font-medium ${entry.swatchCls}`}>
                            {entry.label}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Analysis & Translation (Scholarly Left Rule) */}
                <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 text-sm space-y-2 leading-relaxed">
                  <div className="text-[var(--ink-primary)] flex items-start gap-1.5">
                    <Sparkles
                      className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <div>
                      <strong className="font-semibold">拆解心法：</strong>
                      <span className="text-[var(--ink-secondary)]">
                        {currentSentence.analysisTip}
                      </span>
                    </div>
                  </div>
                  <div className="text-[var(--ink-secondary)]">
                    <strong className="font-semibold text-[var(--ink-primary)]">参考译文：</strong>
                    {currentSentence.zhTranslation}
                  </div>
                </div>

                {/* Controlled Tutor Node ② (ADR-11): Mounts STRICTLY ONLY AFTER breakdown reveal (hidden while showBuilder=true) */}
                <div data-sentences-tutor="true">
                  <ContextualTutorDrawer
                    scene="sentences_revealed"
                    contextId={`sentences:${currentSentence.sentenceId}`}
                    title={`长难句拆解 · ${currentSentence.sentenceId} (${currentSentence.category})`}
                    content={currentSentence.analysisTip}
                    exampleSentence={currentSentence.fullSentence}
                    officialExplanation={currentSentence.zhTranslation}
                    onNotify={onNotify}
                  />
                </div>
              </>
            )}

            {!showBuilder && currentSentence.keyVocab.length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs">
                {currentSentence.keyVocab.map((kv) => {
                  const lower = kv.word.trim().toLowerCase();
                  const vocabItemId = `s100_vocab:${lower}`;
                  const alreadyEnrolled =
                    enrolledLookup.itemIds.has(vocabItemId) || enrolledLookup.vocabWords.has(lower);
                  return (
                    <div
                      key={kv.word}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)]"
                    >
                      <button
                        type="button"
                        onClick={() => playPronunciation({ text: kv.word, wordOnly: kv.word })}
                        className="hover:text-[var(--brand-text)] font-medium inline-flex items-center gap-1.5"
                      >
                        <strong className="font-editorial-serif text-sm font-semibold text-[var(--ink-primary)]">
                          {kv.word}
                        </strong>
                        <span>{kv.zh}</span>
                        <Volume2
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                      <button
                        type="button"
                        data-s100-enroll-vocab={kv.word}
                        onClick={async () => {
                          const res = await addOrGetFsrsCard({
                            itemId: vocabItemId,
                            source: `100句长难句 · ${currentSentence.sentenceId}`,
                            cardType: 'vocab',
                            snapshot: {
                              word: kv.word,
                              cardKind: 'reading_synonym',
                              prompt: kv.word,
                              answers: [kv.zh],
                              zhHint: kv.zh,
                              contextSentence: currentSentence.fullSentence,
                              detail: `长难句 ${currentSentence.sentenceId}｜${kv.zh}`,
                            },
                            encounter: {
                              sourceLabel: `长难句拆解 · ${currentSentence.sentenceId}`,
                              sentence: currentSentence.fullSentence,
                            },
                          });
                          onNotify(
                            res.created
                              ? `已将核心词「${kv.word}」连同长难句语境加入 FSRS 复习本！`
                              : `已将本句语境补充到「${kv.word}」的词卡例句记录！`
                          );
                        }}
                        className={`ml-1 px-2 py-0.5 rounded-md font-medium text-xs inline-flex items-center gap-1 transition ${
                          alreadyEnrolled
                            ? 'bg-[var(--surface-card)] text-[var(--status-success)]'
                            : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                        }`}
                      >
                        {alreadyEnrolled ? (
                          <>
                            <Check className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                            <span>已收</span>
                          </>
                        ) : (
                          <span>+ 收词</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            </LiquidMorphBox>

            <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-s100-toggle-builder="true"
                  onClick={() => {
                    setShowBuilder((prev) => {
                      const next = !prev;
                      if (next) stopAllAudio();
                      return next;
                    });
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors active:scale-[0.99]"
                >
                  <PenLine className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>
                    {showBuilder
                      ? '收起回译组装台'
                      : '遮住原句 · 完成双模回译方可点亮已掌握'}
                  </span>
                </button>
                {solvedSet[currentSentence.sentenceId] && (
                  <span
                    data-s100-mastered-badge={currentSentence.sentenceId}
                    className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--status-success)] text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>已通过回译掌握</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  data-s100-prev-btn="true"
                  onClick={() => {
                    const curIdx = filteredSentences.findIndex(
                      (x) => x.sentenceId === currentSentence.sentenceId
                    );
                    if (curIdx > 0) {
                      stopAllAudio();
                      setNavDir(-1);
                      setSelectedId(filteredSentences[curIdx - 1].sentenceId);
                      setShowBuilder(false);
                    }
                  }}
                  className="btn-editorial-secondary min-h-[44px] px-3.5 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>上一句</span>
                </button>
                <button
                  type="button"
                  data-s100-next-btn="true"
                  onClick={() => {
                    const curIdx = filteredSentences.findIndex(
                      (x) => x.sentenceId === currentSentence.sentenceId
                    );
                    if (curIdx + 1 < filteredSentences.length) {
                      stopAllAudio();
                      setNavDir(1);
                      setSelectedId(filteredSentences[curIdx + 1].sentenceId);
                      setShowBuilder(false);
                    }
                  }}
                  className="btn-editorial-secondary min-h-[44px] px-3.5 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                >
                  <span>下一句</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <HydraulicCollapse
            open={showBuilder}
            itemKey={`${currentSentence.sentenceId}:builder`}
          >
            <DualModeSentenceBuilder
              questionId={currentSentence.sentenceId}
              badge={`回译检验 · ${currentSentence.sentenceId}`}
              zhPrompt={currentSentence.zhTranslation}
              grammarHint={currentSentence.analysisTip}
              chunks={currentSentence.chunks}
              fullSentence={currentSentence.fullSentence}
              onSolved={markCurrentSolved}
            />
          </HydraulicCollapse>
        </div>
      </div>
    </div>
  );
};
