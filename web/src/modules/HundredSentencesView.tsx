import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, BookOpen, BookPlus, Check } from 'lucide-react';
import { ContextualTutorDrawer } from '../components/ContextualTutorDrawer';
import { DualModeSentenceBuilder } from '../components/DualModeSentenceBuilder';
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
import { playPronunciation } from '../engine/audioEngine';
import { gradeEnglishInput } from '../engine/gradeEnglishInput';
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

  if (loading || !pack || !currentSentence) {
    return <div className="p-10 text-center text-xs text-slate-500">正在加载 100 句学术长难句精拆专库...</div>;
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
            onNotify('✅ 已完成本级长难句专项练习，同类错题提醒 7 天内不再重复打扰！');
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

  return (
    <div className="space-y-4">
      {/* V8.4a Lightweight 1-line Syntax Spine Link Strip (replaces nested GrammarSpinePanel) */}
      <div
        data-s100-spine-link-bar="true"
        className="px-4 py-2.5 rounded-xl border border-indigo-500/25 bg-indigo-50/60 dark:bg-indigo-950/20 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 min-w-0">
          <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span
            className="truncate"
            title={`关联语法骨架课：第 ${linkedSpine.order} 讲（${linkedSpine.lessonId} · ${linkedSpine.label}）`}
          >
            关联语法骨架课：<strong className="text-indigo-700 dark:text-indigo-300">第 {linkedSpine.order} 讲（{linkedSpine.lessonId} · {linkedSpine.label}）</strong>
          </span>
        </div>
        {onOpenSpineLesson && (
          <button
            type="button"
            data-s100-open-spine={linkedSpine.lessonId}
            onClick={() => onOpenSpineLesson(linkedSpine.lessonId)}
            className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center gap-1 shrink-0 transition"
          >
            <span>去回顾</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Header + Category Filter */}
      <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold">
              🦴 100 句长难句剥洋葱专库（按句长与从句层数循序渐进 · 已拆透 {solvedCount} / {pack.sentences.length} 句）
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              先用「一键高亮主干」把 35 词复合句缩成 6 词简单句看懂结构，再切到「双模回译造句」亲手拼/敲出来，打通长句理解与书面输出！
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg font-bold transition ${
                categoryFilter === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Split: Left 100-Sentence List (4 cols) + Right Onion-Peeler Stage (8 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] font-bold text-slate-400 border-b border-slate-100 dark:border-slate-800">
            长难句目录 ({filteredSentences.length} 句)
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[560px] overflow-y-auto">
            {filteredSentences.map((s) => {
              const active = s.sentenceId === currentSentence.sentenceId;
              const maskActiveSentence = active && showBuilder;
              const sidebarPreviewText = maskActiveSentence
                ? s.zhTranslation || '🙈 回译进行中（原句已遮盖）'
                : s.fullSentence;
              const done = solvedSet[s.sentenceId];
              return (
                <Tooltip
                  key={s.sentenceId}
                  side="right"
                  maxWidthClass="max-w-md"
                  content={
                    <div className="space-y-1">
                      <div className="text-[11px] text-blue-300 font-semibold">
                        #{s.sentenceId} · {s.category}
                      </div>
                      <div className="font-serif text-white leading-relaxed">
                        {maskActiveSentence
                          ? s.zhTranslation || '🙈 回译进行中（原句已遮盖）'
                          : s.fullSentence}
                      </div>
                    </div>
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(s.sentenceId);
                      setShowBuilder(false);
                    }}
                    className={`w-full px-4 py-3 text-left flex items-center justify-between gap-2 transition ${
                      active
                        ? 'bg-blue-600/8 dark:bg-blue-500/12 border-l-4 border-l-blue-600'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-extrabold text-blue-600 dark:text-blue-400">
                          #{s.sentenceId}
                        </span>
                        <span className="text-[11px] text-slate-400 truncate">{s.category}</span>
                      </div>
                      <div className="text-xs sm:text-sm font-serif text-slate-700 dark:text-slate-200 line-clamp-2 leading-snug mt-0.5">
                        {sidebarPreviewText}
                      </div>
                    </div>
                    {done && <span className="text-xs font-extrabold text-emerald-500 shrink-0">✓</span>}
                  </button>
                </Tooltip>
              );
            })}
          </div>
        </div>

        {/* Right Detail Stage */}
        <div className="md:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-mono text-xs font-extrabold">
                  {currentSentence.sentenceId}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-bold">
                  {currentSentence.category}
                </span>
                {currentSentence.stageId && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                    对应 {currentSentence.stageId.replace('stage_', '第 ')} 阶
                  </span>
                )}
                {currentSentence.wordCount && (
                  <span className="text-[11px] font-mono text-slate-400">
                    {currentSentence.wordCount} 词{currentSentence.clauseDepth !== undefined ? ` · 从句层数 ${currentSentence.clauseDepth}` : ''}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setBackboneOn((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl font-extrabold border transition ${
                    backboneOn
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  🦴 拆解主干：{backboneOn ? '开' : '关'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({ text: currentSentence.fullSentence, rate: 0.96, accent: 'en-GB' })
                  }
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
                >
                  🔊 朗读
                </button>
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
                      className={`px-3 py-1.5 rounded-xl font-extrabold inline-flex items-center gap-1 transition ${
                        isSentenceEnrolled
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {isSentenceEnrolled ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <BookPlus className="w-3.5 h-3.5" />
                      )}
                      <span>{isSentenceEnrolled ? '长难句已入库' : '+ 长难句入复习本'}</span>
                    </button>
                  );
                })()}
              </div>
            </div>

            {/* Annotated Long Sentence Box (hidden while back-translation builder is open so answer isn't leaked) */}
            {showBuilder ? (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                <span>🙈 原句与拆解心法已遮盖，请先在下方回译组装台完成独立回译。</span>
                <button
                  type="button"
                  onClick={() => setShowBuilder(false)}
                  className="font-bold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                >
                  显示原句
                </button>
              </div>
            ) : (
              <>
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 font-serif text-base sm:text-lg leading-[2.2]">
                  {currentSentence.segments.map((seg, i) => {
                    const role = seg.grammarRole;
                    let cls = '';
                    if (backboneOn) {
                      if (role === 'subject') {
                        cls = 'bg-blue-500/12 text-blue-900 dark:text-blue-200 border-b-2 border-blue-500 px-1 rounded';
                      } else if (role === 'verb') {
                        cls =
                          'bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-b-2 border-emerald-500 px-1 rounded font-semibold';
                      } else if (role === 'object') {
                        cls = 'bg-indigo-500/10 text-indigo-900 dark:text-indigo-200 border-b border-indigo-400 px-1 rounded';
                      } else if (role === 'modifier') {
                        cls = 'opacity-50 text-slate-500 dark:text-slate-400 text-[0.93em]';
                      } else if (role === 'connector') {
                        cls = 'bg-rose-500/12 text-rose-700 dark:text-rose-300 px-1.5 rounded font-bold';
                      }
                    }
                    return (
                      <span key={i} className="mr-1.5 inline">
                        {backboneOn && role === 'modifier' && <span className="opacity-45">(</span>}
                        <span className={cls}>
                          <LookupText text={seg.text} />
                        </span>
                        {backboneOn && ROLE_LABELS[role] && role !== 'modifier' && (
                          <sup className="ml-0.5 px-1 rounded text-[10px] font-sans font-extrabold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 select-none">
                            {ROLE_LABELS[role]}
                          </sup>
                        )}
                        {backboneOn && role === 'modifier' && <span className="opacity-45">)</span>}
                      </span>
                    );
                  })}
                </div>

                {/* Analysis & Translation */}
                <div className="p-4 rounded-xl bg-amber-500/8 border border-amber-500/25 text-xs space-y-1.5 leading-relaxed">
                  <div>
                    🔪 <strong>剥洋葱拆解心法：</strong>
                    {currentSentence.analysisTip}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    🇨🇳 <strong>精准译文：</strong>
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
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800"
                    >
                      <button
                        type="button"
                        onClick={() => playPronunciation({ text: kv.word, wordOnly: kv.word })}
                        className="hover:text-blue-600 font-medium"
                      >
                        <strong className="font-mono">{kv.word}</strong> {kv.zh} 🔊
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
                        className={`ml-1 px-1.5 py-0.5 rounded font-bold text-[11px] transition ${
                          alreadyEnrolled
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {alreadyEnrolled ? '✓ 已收' : '+ 收词'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-s100-toggle-builder="true"
                  onClick={() => setShowBuilder((v) => !v)}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-2xs"
                >
                  {showBuilder ? '收起回译组装台' : '✍️ 遮住原句 · 完成双模回译方可点亮已掌握'}
                </button>
                {solvedSet[currentSentence.sentenceId] && (
                  <span
                    data-s100-mastered-badge={currentSentence.sentenceId}
                    className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold"
                  >
                    ✓ 已通过回译掌握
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
                      setSelectedId(filteredSentences[curIdx - 1].sentenceId);
                      setShowBuilder(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
                >
                  ← 上一句
                </button>
                <button
                  type="button"
                  data-s100-next-btn="true"
                  onClick={() => {
                    const curIdx = filteredSentences.findIndex(
                      (x) => x.sentenceId === currentSentence.sentenceId
                    );
                    if (curIdx + 1 < filteredSentences.length) {
                      setSelectedId(filteredSentences[curIdx + 1].sentenceId);
                      setShowBuilder(false);
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 font-extrabold"
                >
                  下一句 →
                </button>
              </div>
            </div>
          </div>

          {showBuilder && (
            <DualModeSentenceBuilder
              questionId={currentSentence.sentenceId}
              badge={`回译检验 · ${currentSentence.sentenceId}`}
              zhPrompt={currentSentence.zhTranslation}
              grammarHint={currentSentence.analysisTip}
              chunks={currentSentence.chunks}
              fullSentence={currentSentence.fullSentence}
              onSolved={markCurrentSolved}
            />
          )}
        </div>
      </div>
    </div>
  );
};
