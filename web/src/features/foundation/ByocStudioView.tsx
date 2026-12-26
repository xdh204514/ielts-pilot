import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookPlus,
  Check,
  FileText,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import { addOrGetFsrsCard, db, FSRS_MASTERED_STABILITY_DAYS } from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  analyzeByocCorpus,
  buildByocDictoglossParagraph,
  type ByocWordItem,
} from '../../engine/byocEngine';
import {
  evaluateDictoglossSubmission,
  formatDictoglossBlankHint,
  type DictoglossEvaluationReport,
} from '../../engine/dictoglossEngine';
import { SEMANTIC_TOKENS } from '../../engine/semanticTokens';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import {
  loadLookupDictionary,
  loadRootLookupIndex,
  type LookupDictPack,
} from '../../engine/wordLookup';
import type { WritingModelParagraph } from '../../types/pack';
import type { V8RootLookupIndex } from '../../types/v8';

interface ByocStudioViewProps {
  onNotify: (msg: string) => void;
}

const SAMPLE_ARTICLE = `Although remote collaboration tools have dramatically accelerated software delivery, many engineering teams report that unstructured asynchronous discussions still obscure accountability. Consequently, high-performing organizations establish explicit decision logs that separate empirical observations from tentative hypotheses. When new contributors inspect these concise records, they reconstruct the rationale behind architectural trade-offs without interrupting senior maintainers.`;

const SAMPLE_SUBTITLE = `WEBVTT

1
00:00:01.000 --> 00:00:04.800
Urban planners increasingly argue that walkable neighbourhoods improve public health.

2
00:00:05.100 --> 00:00:09.600
However, retrofitting car-dependent suburbs requires substantial municipal investment and long-term political commitment.`;

/**
 * V8.2 BYOC Personal Corpus Absorption Workbench (ADR-02 / ADR-04 / ADR-11):
 * - 100% offline local tokenization, CEFR unknown-word radar, root-family matching & long-sentence detection.
 * - Explicit visual distinction: 「原文例句」 vs 「AI 拓展表达」.
 * - ContextualTutorDrawer (ADR-11 Node #4: `byoc_syntax`) mounted ONLY for syntax breakdown,
 *   STRICTLY hidden during Dictogloss answering/cloze mode.
 */
export const ByocStudioView: React.FC<ByocStudioViewProps> = ({ onNotify }) => {
  const [rawText, setRawText] = useState('');
  const [chunkIndex, setChunkIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'radar' | 'syntax' | 'dictogloss'>('radar');
  const [cefrFilter, setCefrFilter] = useState<'all' | 'B1' | 'B2' | 'C1+' | 'roots'>('all');
  const [selectedSentenceIds, setSelectedSentenceIds] = useState<string[]>([]);
  const [activeSyntaxSentenceId, setActiveSyntaxSentenceId] = useState<string | null>(null);
  const [enrolledNow, setEnrolledNow] = useState<Record<string, boolean>>({});

  // Local dictionary & root index (100% offline cached JSON packs)
  const [dict, setDict] = useState<LookupDictPack | null>(null);
  const [rootIndex, setRootIndex] = useState<V8RootLookupIndex | null>(null);
  const [loadingPacks, setLoadingPacks] = useState(true);

  // Dictogloss state (all hints & original text strictly default hidden per Guardrails §1.1)
  const [dgParagraph, setDgParagraph] = useState<WritingModelParagraph | null>(null);
  const [dgInputs, setDgInputs] = useState<Record<number, string>>({});
  const [dgShowHints, setDgShowHints] = useState(false);
  const [dgShowOriginal, setDgShowOriginal] = useState(false);
  const [dgReport, setDgReport] = useState<DictoglossEvaluationReport | null>(null);

  const fsrsCards = useLiveQuery(() => db.fsrsCards.toArray(), []) ?? [];
  const screenedKnown =
    useLiveQuery(() => db.vocabScreening.where('decision').equals('known').toArray(), []) ?? [];

  useEffect(() => {
    let alive = true;
    void Promise.all([
      loadLookupDictionary().catch(() => null),
      loadRootLookupIndex().catch(() => null),
    ]).then(([d, r]) => {
      if (!alive) return;
      setDict(d);
      setRootIndex(r);
      setLoadingPacks(false);
    });
    return () => {
      alive = false;
      stopAllAudio();
    };
  }, []);

  const { knownWords, enrolledWords } = useMemo(() => {
    const known = new Set<string>();
    const enrolled = new Set<string>();
    for (const c of fsrsCards) {
      if (c.cardType === 'vocab' || c.cardType === 'spell') {
        const w = (c.snapshot.word || '').trim().toLowerCase();
        if (w) {
          enrolled.add(w);
          if (c.reps > 0 && c.stability >= FSRS_MASTERED_STABILITY_DAYS) {
            known.add(w);
          }
        }
      }
    }
    for (const s of screenedKnown) {
      const m = s.itemId.match(/([a-z][a-z'-]+)$/i);
      if (m) known.add(m[1].toLowerCase());
    }
    return { knownWords: known, enrolledWords: enrolled };
  }, [fsrsCards, screenedKnown]);

  const analysis = useMemo(
    () =>
      analyzeByocCorpus({
        rawText,
        dict,
        rootIndex,
        knownWords,
        enrolledWords,
        chunkIndex,
      }),
    [rawText, dict, rootIndex, knownWords, enrolledWords, chunkIndex]
  );

  // Reset chunk & selections cleanly when text changes
  useEffect(() => {
    setChunkIndex(0);
    setSelectedSentenceIds([]);
    setActiveSyntaxSentenceId(null);
    setDgParagraph(null);
    setDgInputs({});
    setDgShowHints(false);
    setDgShowOriginal(false);
    setDgReport(null);
  }, [rawText]);

  const filteredWords = useMemo(() => {
    if (cefrFilter === 'roots') return analysis.rootWords;
    if (cefrFilter === 'all') return analysis.unknownWords;
    if (cefrFilter === 'C1+') {
      return analysis.unknownWords.filter((w) => w.cefr === 'C1' || w.cefr === 'C2');
    }
    return analysis.unknownWords.filter((w) => w.cefr === cefrFilter);
  }, [analysis.rootWords, analysis.unknownWords, cefrFilter]);

  const syntaxCandidates = useMemo(() => {
    const selected = analysis.sentences.filter((s) => selectedSentenceIds.includes(s.id));
    if (selected.length > 0) return selected;
    const longs = analysis.sentences.filter((s) => s.isLongSentence);
    return longs.length > 0 ? longs : analysis.sentences.slice(0, 6);
  }, [analysis.sentences, selectedSentenceIds]);

  const activeSyntaxSentence = useMemo(() => {
    if (syntaxCandidates.length === 0) return null;
    return (
      syntaxCandidates.find((s) => s.id === activeSyntaxSentenceId) || syntaxCandidates[0]
    );
  }, [activeSyntaxSentenceId, syntaxCandidates]);

  const handleToggleSentence = (id: string) => {
    setSelectedSentenceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(-5)
    );
  };

  const handleEnrollByocWord = async (w: ByocWordItem) => {
    const res = await addOrGetFsrsCard({
      itemId: `byoc_vocab:${w.headword}`,
      source: 'BYOC 个人语料',
      cardType: 'vocab',
      snapshot: {
        word: w.headword,
        cardKind: 'reading_synonym',
        prompt: `${w.headword} — 回想核心中文释义`,
        answers: [w.headword],
        phonetic: w.phonetic || undefined,
        pos: w.pos || undefined,
        zhHint: w.zh,
        contextSentence: w.sampleSentence,
        rootFormula: w.rootInfo
          ? `${w.rootInfo.root}（${w.rootInfo.meaningZh}）· ${w.rootInfo.formula}`
          : undefined,
        rootSiblings: w.rootInfo?.siblings,
        detail: `${w.pos ? `${w.pos} ` : ''}${w.zh}`,
      },
      encounter: {
        sourceLabel: 'BYOC 个人语料',
        sentence: w.sampleSentence,
      },
    });
    setEnrolledNow((prev) => ({ ...prev, [w.headword]: true }));
    playSuccessDing();
    onNotify(
      res.created
        ? `已将「${w.headword}」连同 BYOC 原文例句加入 FSRS 牌组！`
        : `「${w.headword}」已在牌组，已将本次 BYOC 原文例句追加至单词护照！`
    );
  };

  const handleBatchEnrollTop = async () => {
    const targets = filteredWords.filter((w) => w.status === 'unknown' && !enrolledNow[w.headword]).slice(0, 10);
    if (targets.length === 0) {
      onNotify('当前筛选下的生词均已在复习牌组中。');
      return;
    }
    let createdCount = 0;
    let updatedCount = 0;
    for (const w of targets) {
      const res = await addOrGetFsrsCard({
        itemId: `byoc_vocab:${w.headword}`,
        source: 'BYOC 个人语料',
        cardType: 'vocab',
        snapshot: {
          word: w.headword,
          cardKind: 'reading_synonym',
          prompt: `${w.headword} — 回想核心中文释义`,
          answers: [w.headword],
          phonetic: w.phonetic || undefined,
          pos: w.pos || undefined,
          zhHint: w.zh,
          contextSentence: w.sampleSentence,
          rootFormula: w.rootInfo
            ? `${w.rootInfo.root}（${w.rootInfo.meaningZh}）· ${w.rootInfo.formula}`
            : undefined,
          rootSiblings: w.rootInfo?.siblings,
          detail: `${w.pos ? `${w.pos} ` : ''}${w.zh}`,
        },
        encounter: {
          sourceLabel: 'BYOC 个人语料',
          sentence: w.sampleSentence,
        },
      });
      if (res.created) createdCount++;
      else updatedCount++;
      setEnrolledNow((prev) => ({ ...prev, [w.headword]: true }));
    }
    playSuccessDing();
    onNotify(`已批量导入 ${createdCount} 个新词，并为 ${updatedCount} 个已有词追加了 BYOC 护照语境！`);
  };

  const handleGenerateDictogloss = () => {
    const picked = analysis.sentences.filter((s) => selectedSentenceIds.includes(s.id));
    const pool = picked.length > 0 ? picked : analysis.sentences.slice(0, 3);
    const para = buildByocDictoglossParagraph({ sentences: pool, dict });
    if (!para) {
      onNotify('请先粘贴至少包含 1 句完整英文（≥5 词）的语料。');
      return;
    }
    setDgParagraph(para);
    setDgInputs({});
    setDgShowHints(false);
    setDgShowOriginal(false);
    setDgReport(null);
    setActiveTab('dictogloss');
    playKeyClick();
  };

  const handleSubmitDictogloss = () => {
    if (!dgParagraph) return;
    const inputList = dgParagraph.blanks.map((_, idx) => dgInputs[idx] || '');
    const report = evaluateDictoglossSubmission(dgParagraph, inputList);
    setDgReport(report);
    if (report.acceptedCount === report.totalBlanks) {
      playSuccessDing();
      onNotify(`🎉 BYOC 原文挖空全部还原成功（${report.acceptedCount}/${report.totalBlanks}）！`);
    } else {
      playErrorThud();
      onNotify(`已完成核对：${report.acceptedCount}/${report.totalBlanks} 正确，漏填词可一键入 FSRS！`);
    }
  };

  const renderClozeSegments = () => {
    if (!dgParagraph) return null;
    const nodes: React.ReactNode[] = [];
    let cursor = 0;
    dgParagraph.blanks.forEach((blank, bIdx) => {
      if (blank.start > cursor) {
        nodes.push(<span key={`t_${bIdx}`}>{dgParagraph.text.slice(cursor, blank.start)}</span>);
      }
      const outcome = dgReport?.outcomes.find((o) => o.blankIndex === bIdx);
      const borderCls = outcome
        ? outcome.accepted
          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
          : 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
        : 'border-blue-500/50 bg-white dark:bg-slate-900';
      nodes.push(
        <span key={`b_${bIdx}`} className="inline-flex items-baseline gap-1 mx-1">
          <input
            type="text"
            disabled={Boolean(dgReport)}
            value={dgInputs[bIdx] || ''}
            onChange={(e) => setDgInputs((prev) => ({ ...prev, [bIdx]: e.target.value }))}
            placeholder={dgShowHints ? formatDictoglossBlankHint(blank.answer) : `#${bIdx + 1}`}
            aria-label={`BYOC 挖空第 ${bIdx + 1} 题`}
            className={`px-2 py-0.5 rounded-lg border font-mono text-xs w-32 sm:w-36 focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${borderCls}`}
          />
          {dgReport && outcome && !outcome.accepted && (
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
              ({blank.answer})
            </span>
          )}
        </span>
      );
      cursor = blank.end;
    });
    if (cursor < dgParagraph.text.length) {
      nodes.push(<span key="t_end">{dgParagraph.text.slice(cursor)}</span>);
    }
    return (
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 leading-8 text-sm">
        {nodes}
      </div>
    );
  };

  return (
    <div data-lookup-source="BYOC 个人语料" data-byoc-studio="true" className="space-y-4">
      {/* Header & Input Card */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>BYOC 个人语料吸收台（100% 本地离线零请求）</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              粘贴任意英文文章、技术文档、论文段落或 SRT/VTT 字幕，本地秒级标出生词、词根亲戚与长难句，一键转 Dictogloss 挖空复原与 FSRS 单词护照。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_ARTICLE)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold"
            >
              填入技术文章示例
            </button>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_SUBTITLE)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold"
            >
              填入字幕示例
            </button>
            {rawText && (
              <button
                type="button"
                onClick={() => setRawText('')}
                className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 font-bold"
              >
                清空
              </button>
            )}
          </div>
        </div>

        <textarea
          rows={5}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="在此粘贴英文文章、技术文档、播客逐字稿或 SRT/WebVTT 字幕（纯本地离线解析，不上传任何文本）..."
          className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
        />

        {/* Explicit Source Distinction Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-byoc-origin-badge="original"
              className="px-2 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold"
            >
              📄 原文例句（用户语料直出）
            </span>
            <span
              data-byoc-origin-badge="ai"
              className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-900 dark:text-amber-200 font-bold"
            >
              ✨ AI 拓展表达（仅按需微助教）
            </span>
            {analysis.wasSubtitleCleaned && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                ✓ 已自动清理 SRT/VTT 时间轴
              </span>
            )}
          </div>

          {analysis.totalChunks > 1 && (
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-500">大文本自动分片防卡顿：</span>
              <button
                type="button"
                disabled={chunkIndex <= 0}
                onClick={() => setChunkIndex((i) => Math.max(0, i - 1))}
                className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 disabled:opacity-40 font-bold"
              >
                上片
              </button>
              <span className="font-bold">
                {chunkIndex + 1} / {analysis.totalChunks}
              </span>
              <button
                type="button"
                disabled={chunkIndex >= analysis.totalChunks - 1}
                onClick={() => setChunkIndex((i) => Math.min(analysis.totalChunks - 1, i + 1))}
                className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 disabled:opacity-40 font-bold"
              >
                下片
              </button>
            </div>
          )}
        </div>
      </div>

      {loadingPacks && (
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs text-slate-500 text-center">
          正在加载本地离线词典与 45 词根轻索引...
        </div>
      )}

      {!loadingPacks && analysis.totalWords > 0 && (
        <>
          {/* Live Corpus Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">总词数 / 句数</div>
              <div className="text-lg font-extrabold font-mono mt-0.5">
                {analysis.totalWords} <span className="text-xs font-normal text-slate-400">/ {analysis.sentenceCount} 句</span>
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">预估词汇覆盖率</div>
              <div
                className={`text-lg font-extrabold font-mono mt-0.5 ${
                  analysis.estimatedCoveragePct >= 95 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {analysis.estimatedCoveragePct}%
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">疑似生词</div>
              <div className="text-lg font-extrabold font-mono text-blue-600 mt-0.5">
                {analysis.unknownWords.length}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">命中词根亲戚</div>
              <div className="text-lg font-extrabold font-mono text-indigo-600 mt-0.5">
                {analysis.rootWords.length}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">长难句标记</div>
              <div className="text-lg font-extrabold font-mono text-amber-600 mt-0.5">
                {analysis.longSentenceCount}
              </div>
            </div>
          </div>

          {/* Inner Mode Switch */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('radar')}
                className={`px-3 py-1.5 rounded-lg ${
                  activeTab === 'radar' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                生词与词根透视
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('syntax')}
                className={`px-3 py-1.5 rounded-lg ${
                  activeTab === 'syntax' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                长难句拆解（{syntaxCandidates.length}）
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!dgParagraph) handleGenerateDictogloss();
                  else setActiveTab('dictogloss');
                }}
                className={`px-3 py-1.5 rounded-lg ${
                  activeTab === 'dictogloss' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                Dictogloss 挖空练
              </button>
            </div>

            <button
              type="button"
              onClick={handleGenerateDictogloss}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>
                {selectedSentenceIds.length > 0
                  ? `用已选 ${selectedSentenceIds.length} 句生成 Dictogloss`
                  : '一键生成 Dictogloss 挖空练'}
              </span>
            </button>
          </div>

          {/* TAB 1: RADAR (Sentences + Unknown/Root Words) */}
          {activeTab === 'radar' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left: Original Sentences Selection */}
              <div className="lg:col-span-7 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-extrabold flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px]">
                      📄 原文例句
                    </span>
                    <span>勾选 1~5 句生成挖空练或送入长难句拆解（点单词即刻查词）</span>
                  </div>
                </div>
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {analysis.sentences.map((s) => {
                    const checked = selectedSentenceIds.includes(s.id);
                    return (
                      <div
                        key={s.id}
                        className={`p-3 rounded-xl border text-xs sm:text-sm leading-relaxed transition ${
                          checked
                            ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/25'
                            : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleSentence(s.id)}
                            aria-label={`选择第 ${s.index + 1} 句`}
                            className="mt-1 rounded border-slate-300"
                          />
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="text-slate-800 dark:text-slate-100">
                              <LookupText text={s.text} sourceLabel="BYOC 个人语料" />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className="font-mono text-slate-400">
                                #{s.index + 1} · {s.wordCount} 词
                              </span>
                              {s.isLongSentence && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveSyntaxSentenceId(s.id);
                                    setActiveTab('syntax');
                                  }}
                                  className={`px-1.5 py-0.5 rounded border font-bold ${SEMANTIC_TOKENS.syntax_breakdown.badgeCls}`}
                                >
                                  长难句 · 去拆解 →
                                </button>
                              )}
                              {s.unknownHeadwords.length > 0 && (
                                <span className={`px-1.5 py-0.5 rounded border ${SEMANTIC_TOKENS.core_word.badgeCls}`}>
                                  生词 {s.unknownHeadwords.length}
                                </span>
                              )}
                              {s.rootHeadwords.length > 0 && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold">
                                  🧬 词根 {s.rootHeadwords.slice(0, 3).join(', ')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Unknown Words & Root Relatives */}
              <div className="lg:col-span-5 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold">生词与词根亲戚雷达</div>
                  <button
                    type="button"
                    onClick={() => void handleBatchEnrollTop()}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px]"
                  >
                    + 批量收前 10 生词
                  </button>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'all', label: `全部生词 (${analysis.unknownWords.length})` },
                      { id: 'B1', label: 'B1' },
                      { id: 'B2', label: 'B2' },
                      { id: 'C1+', label: 'C1/C2' },
                      { id: 'roots', label: `🧬 词根 (${analysis.rootWords.length})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCefrFilter(f.id)}
                      className={`px-2 py-1 rounded-lg font-bold text-[11px] ${
                        cefrFilter === f.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {filteredWords.length === 0 ? (
                    <div className="p-6 text-center text-slate-400">
                      当前筛选下没有匹配的生词或词根词。
                    </div>
                  ) : (
                    filteredWords.slice(0, 60).map((w) => {
                      const isDone = w.status === 'enrolled' || Boolean(enrolledNow[w.headword]);
                      return (
                        <div
                          key={w.headword}
                          className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                                {w.headword}
                              </span>
                              {w.cefr && (
                                <span className="px-1.5 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono text-[10px] font-bold">
                                  {w.cefr}
                                </span>
                              )}
                              {w.count > 1 && (
                                <span className="text-[10px] font-mono text-slate-400">×{w.count}</span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleEnrollByocWord(w)}
                              className={`px-2 py-1 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 shrink-0 ${
                                isDone
                                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-blue-600 hover:bg-blue-700 text-white'
                              }`}
                            >
                              {isDone ? <Check className="w-3 h-3" /> : <BookPlus className="w-3 h-3" />}
                              <span>{isDone ? '追加护照' : '+ 入牌组'}</span>
                            </button>
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            {w.pos && <span className="font-mono font-bold mr-1">{w.pos}</span>}
                            {w.zh}
                          </div>
                          {w.rootInfo && (
                            <div className="text-[11px] text-indigo-700 dark:text-indigo-300 bg-indigo-500/8 rounded-lg px-2 py-1">
                              🧬 {w.rootInfo.root}（{w.rootInfo.meaningZh}）· {w.rootInfo.formula}
                              {w.rootInfo.siblings.length > 0 && (
                                <span className="text-slate-500 dark:text-slate-400">
                                  {' '}
                                  · 亲戚：{w.rootInfo.siblings.slice(0, 3).join(', ')}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LONG SENTENCE BREAKDOWN (ADR-11 Node #4: ContextualTutorDrawer `byoc_syntax`) */}
          {activeTab === 'syntax' && (
            <div className="space-y-4">
              {activeSyntaxSentence ? (
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[11px] font-bold">
                        📄 原文例句 · 第 {activeSyntaxSentence.index + 1} 句
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {activeSyntaxSentence.wordCount} 词
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          playPronunciation({ text: activeSyntaxSentence.text, rate: 0.95, accent: 'en-GB' })
                        }
                        className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>朗读原句</span>
                      </button>
                      {syntaxCandidates.length > 1 && (
                        <select
                          aria-label="切换拆解长难句"
                          value={activeSyntaxSentence.id}
                          onChange={(e) => setActiveSyntaxSentenceId(e.target.value)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
                        >
                          {syntaxCandidates.map((s, i) => (
                            <option key={s.id} value={s.id}>
                              长句 {i + 1} / {syntaxCandidates.length}（{s.wordCount} 词）
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  {/* Original Sentence Block */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm sm:text-base leading-relaxed font-medium text-slate-900 dark:text-white">
                    <LookupText text={activeSyntaxSentence.text} sourceLabel="BYOC 个人语料" />
                  </div>

                  {/* Deterministic Local Clause & Root Breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                      <div className="font-extrabold text-slate-700 dark:text-slate-200">
                        本地句法路标（零 AI 确定性识别）
                      </div>
                      {activeSyntaxSentence.clauseMarkers.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeSyntaxSentence.clauseMarkers.map((mk) => (
                            <span
                              key={mk}
                              className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-900 dark:text-amber-200 font-mono font-bold"
                            >
                              {mk}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="text-slate-500">未检测到显性从句连词，可优先抓主语与核心动词。</div>
                      )}
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                      <div className="font-extrabold text-slate-700 dark:text-slate-200">
                        句内词根亲戚（Wiktionary 白名单）
                      </div>
                      {activeSyntaxSentence.rootHeadwords.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeSyntaxSentence.rootHeadwords.map((rw) => {
                            const info = analysis.rootWords.find((x) => x.headword === rw);
                            return (
                              <span
                                key={rw}
                                className="px-2 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-mono font-semibold"
                              >
                                {rw}
                                {info?.rootInfo ? ` (${info.rootInfo.formula})` : ''}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-slate-500">本句暂未命中 45 族透明拉丁/希腊词根。</div>
                      )}
                    </div>
                  </div>

                  {/* ADR-11 Node #4: Controlled Contextual Micro-Tutor with explicit AI Expansion label */}
                  <div
                    data-byoc-ai-section="true"
                    className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>✨ AI 拓展表达与长难句微助教（与上方「原文例句」严格隔离 · 限 1~2 轮切题销毁）</span>
                    </div>
                    <ContextualTutorDrawer
                      scene="byoc_syntax"
                      contextId={activeSyntaxSentence.id}
                      title={`BYOC 长难句拆解（第 ${activeSyntaxSentence.index + 1} 句）`}
                      content={activeSyntaxSentence.text}
                      exampleSentence={activeSyntaxSentence.text}
                      staticGuide={{
                        plainAnalogy: '拆长难句像剥洋葱：先把从句连词（which / although / whereas 等）引导的修饰块放进括号，剩下的就是主句骨架。',
                        stepByStep: [
                          activeSyntaxSentence.clauseMarkers.length > 0
                            ? `先圈出本句逻辑/从句路标：${activeSyntaxSentence.clauseMarkers.join(' / ')}`
                            : '先定位主句主语和核心谓语动词。',
                          '将介词短语和分词修饰暂放括号，读通主干后再逐层还原修饰关系。',
                          '把句中最实用的动宾/介词搭配记入单词护照，下次写作或口语直接套用。',
                        ],
                      }}
                      triggerLabel="没拆明白这句长难句？点开大白话微助教"
                      onNotify={onNotify}
                    />
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
                  请先粘贴英文语料以识别长难句。
                </div>
              )}
            </div>
          )}

          {/* TAB 3: LOCAL DICTOGLOSS (Strict Anti-Spoiler: NO ContextualTutorDrawer while answering!) */}
          {activeTab === 'dictogloss' && dgParagraph && (
            <div
              data-byoc-dictogloss="true"
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 text-xs sm:text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[11px] font-bold">
                    📄 原文例句 · Dictogloss 挖空复原
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    共 {dgParagraph.blanks.length} 空
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: dgParagraph.text, rate: 0.95, accent: 'en-GB' })
                    }
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>听整段朗读</span>
                  </button>
                  {!dgReport && (
                    <>
                      <button
                        type="button"
                        onClick={() => setDgShowHints((v) => !v)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold"
                      >
                        {dgShowHints ? '隐藏首字母线索' : '💡 查看首字母线索'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDgShowOriginal((v) => !v)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold"
                      >
                        {dgShowOriginal ? '遮住原文' : '偷看原文'}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleGenerateDictogloss}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重出挖空</span>
                  </button>
                </div>
              </div>

              {/* Opt-in Original Preview (strictly default hidden per Guardrails §1.1) */}
              {(dgShowOriginal || Boolean(dgReport)) && (
                <div
                  data-byoc-dictogloss-original="true"
                  className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-500/30 text-xs sm:text-sm leading-relaxed"
                >
                  <div className="text-[11px] font-extrabold text-amber-800 dark:text-amber-200 mb-1">
                    📄 原文对照
                  </div>
                  <LookupText text={dgParagraph.text} sourceLabel="BYOC 个人语料" />
                </div>
              )}

              {renderClozeSegments()}

              <div className="flex flex-wrap items-center justify-between gap-2">
                {!dgReport ? (
                  <button
                    type="button"
                    onClick={handleSubmitDictogloss}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs"
                  >
                    提交核对挖空答案
                  </button>
                ) : (
                  <div className="space-y-3 w-full">
                    <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-emerald-800 dark:text-emerald-200">
                        本次复原得分：{dgReport.acceptedCount} / {dgReport.totalBlanks}（严格区分时态/单复数形态）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDgInputs({});
                          setDgReport(null);
                          setDgShowHints(false);
                          setDgShowOriginal(false);
                        }}
                        className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold"
                      >
                        清空重练本段
                      </button>
                    </div>

                    {dgReport.outcomes.some((o) => !o.accepted) && (
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {dgReport.outcomes
                          .filter((o) => !o.accepted)
                          .map((o) => (
                            <button
                              key={o.blankIndex}
                              type="button"
                              onClick={async () => {
                                await addOrGetFsrsCard({
                                  itemId: `byoc_vocab:${o.blank.answer.toLowerCase()}`,
                                  source: 'BYOC Dictogloss',
                                  cardType: 'vocab',
                                  snapshot: {
                                    word: o.blank.answer,
                                    cardKind: 'reading_synonym',
                                    prompt: `${o.blank.answer} — ${o.blank.zh || '语境核心词'}`,
                                    answers: [o.blank.answer],
                                    zhHint: o.blank.zh || '语境核心词',
                                    contextSentence: dgParagraph.text,
                                  },
                                  encounter: {
                                    sourceLabel: 'BYOC Dictogloss',
                                    sentence: dgParagraph.text.slice(0, 200),
                                  },
                                });
                                playSuccessDing();
                                onNotify(`已将漏填词「${o.blank.answer}」收入 FSRS 并写入单词护照！`);
                              }}
                              className="px-2.5 py-1 rounded-lg border border-rose-500/35 bg-rose-500/8 text-rose-700 dark:text-rose-300 font-bold"
                            >
                              + 收录漏填词：{o.blank.answer}
                            </button>
                          ))}
                      </div>
                    )}

                    {/* ContextualTutorDrawer strictly AFTER submission (never during cloze answering!) */}
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                        ✨ AI 拓展表达与错词复盘（仅交卷后可用）
                      </div>
                      <ContextualTutorDrawer
                        scene="byoc_syntax"
                        contextId={`dg_review_${dgParagraph.paraId}`}
                        title="BYOC Dictogloss 复盘解析"
                        content={dgParagraph.text}
                        exampleSentence={dgParagraph.text}
                        officialExplanation={`本段关键词：${dgParagraph.blanks.map((b) => b.answer).join(', ')}`}
                        triggerLabel="交卷复盘：点开微助教讲透本段搭配与衔接"
                        onNotify={onNotify}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
