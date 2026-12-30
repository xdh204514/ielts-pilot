import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  BookPlus,
  Check,
  Eye,
  FileText,
  HelpCircle,
  Layers,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import {
  addOrGetFsrsCard,
  db,
  FSRS_MASTERED_STABILITY_DAYS,
} from '../../db/db';
import { playPronunciation, registerAudioStopHook, stopAllAudio } from '../../engine/audioEngine';
import {
  analyzeByocCorpus,
  buildByocDictoglossParagraph,
  canEnrollByocWordToFsrs,
  classifyCoverageBand,
  isByocPlaceholderDefinition,
  vocabDimLevelToBaselineCefr,
  type ByocSentence,
  type ByocWordItem,
} from '../../engine/byocEngine';

export type ByocCorpusAnalysis = ReturnType<typeof analyzeByocCorpus>;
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
import type { ImmersionCue, V8RootLookupIndex } from '../../types/v8';

const SPEED_OPTIONS = [0.75, 1, 1.25] as const;

export function resolvePublicAssetUrl(relPath: string): string {
  const baseUrl =
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${cleanBase}${relPath.replace(/^\/+/, '')}`;
}

export function formatSecClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function normalizeCueMatchText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * V9 Bugfix (`P1-14`): Matches a corpus sentence to its audio cue WITHOUT blind `i === s.index` short-circuiting!
 * Priority:
 *   1. Explicit `cue.sentenceIndices` containing `sentence.index`
 *   2. Exact normalized alphanumeric match
 *   3. Normalized prefix / substring match (`>= 6` chars)
 */
export function matchSentenceToCueIndex(
  sentence: Pick<ByocSentence, 'index' | 'text'>,
  cues: readonly ImmersionCue[]
): number {
  if (!cues || cues.length === 0) return -1;

  const byExplicitIdx = cues.findIndex(
    (c) => Array.isArray(c.sentenceIndices) && c.sentenceIndices.includes(sentence.index)
  );
  if (byExplicitIdx >= 0) return byExplicitIdx;

  const sNorm = normalizeCueMatchText(sentence.text);
  if (!sNorm) return -1;

  const byExactNorm = cues.findIndex((c) => normalizeCueMatchText(c.text) === sNorm);
  if (byExactNorm >= 0) return byExactNorm;

  if (sNorm.length < 6) return -1;
  const sPrefix = sNorm.slice(0, Math.min(28, sNorm.length));

  return cues.findIndex((c) => {
    const cNorm = normalizeCueMatchText(c.text);
    if (!cNorm || cNorm.length < 6) return false;
    const cPrefix = cNorm.slice(0, Math.min(28, cNorm.length));
    return (
      cNorm.startsWith(sPrefix) ||
      sNorm.startsWith(cPrefix) ||
      (sPrefix.length >= 14 && cNorm.includes(sPrefix)) ||
      (cPrefix.length >= 14 && sNorm.includes(cPrefix))
    );
  });
}

export interface ByocCorpusPanelsProps {
  rawText: string;
  chunkIndex: number;
  onAnalysisReady?: (analysis: ByocCorpusAnalysis) => void;
  activeSourceLabel: string;
  activeAudioSrc: string | null;
  activeCues: readonly ImmersionCue[];
  initialDurationSec?: number;
  mediaResetKey?: string;
  childrenAfterAudio?: React.ReactNode;
  onNotify: (msg: string) => void;
}

export const ByocCorpusPanels: React.FC<ByocCorpusPanelsProps> = ({
  rawText,
  chunkIndex,
  onAnalysisReady,
  activeSourceLabel,
  activeAudioSrc,
  activeCues,
  initialDurationSec = 0,
  mediaResetKey,
  childrenAfterAudio,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<'radar' | 'syntax' | 'dictogloss'>('radar');
  const [cefrFilter, setCefrFilter] = useState<'all' | 'B1' | 'B2' | 'C1+' | 'roots'>('all');
  const [selectedSentenceIds, setSelectedSentenceIds] = useState<string[]>([]);
  const [activeSyntaxSentenceId, setActiveSyntaxSentenceId] = useState<string | null>(null);
  const [enrolledNow, setEnrolledNow] = useState<Record<string, boolean>>({});
  const [customWordMeanings, setCustomWordMeanings] = useState<Record<string, string>>({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioCurrentSec, setAudioCurrentSec] = useState(0);
  const [audioDurationSec, setAudioDurationSec] = useState(initialDurationSec);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [loopSingleCue, setLoopSingleCue] = useState(false);
  const [activeCueIdx, setActiveCueIdx] = useState<number>(0);
  const [audioFallbackTts, setAudioFallbackTts] = useState(false);

  const [dict, setDict] = useState<LookupDictPack | null>(null);
  const [rootIndex, setRootIndex] = useState<V8RootLookupIndex | null>(null);
  const [loadingPacks, setLoadingPacks] = useState(true);

  const [dgParagraph, setDgParagraph] = useState<WritingModelParagraph | null>(null);
  const [dgInputs, setDgInputs] = useState<Record<number, string>>({});
  const [dgShowHints, setDgShowHints] = useState(false);
  const [dgShowOriginal, setDgShowOriginal] = useState(false);
  const [dgReport, setDgReport] = useState<DictoglossEvaluationReport | null>(null);

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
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
    const unhook = registerAudioStopHook(() => {
      const el = audioRef.current;
      if (el && !el.paused) {
        el.pause();
      }
      setIsPlaying(false);
    });
    return () => {
      alive = false;
      unhook();
      stopAllAudio();
    };
  }, []);

  useEffect(() => {
    stopAllAudio();
    setIsPlaying(false);
    setAudioCurrentSec(0);
    setAudioDurationSec(initialDurationSec);
    setActiveCueIdx(0);
    setLoopSingleCue(false);
    setAudioFallbackTts(false);
  }, [activeAudioSrc, initialDurationSec, mediaResetKey]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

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

  const baselineCefr = useMemo(
    () => vocabDimLevelToBaselineCefr(profile?.catProfile?.dimLevels.vocab),
    [profile?.catProfile?.dimLevels.vocab]
  );

  const analysis = useMemo(
    () =>
      analyzeByocCorpus({
        rawText,
        dict,
        rootIndex,
        knownWords,
        enrolledWords,
        baselineCefr,
        chunkIndex,
      }),
    [rawText, dict, rootIndex, knownWords, enrolledWords, baselineCefr, chunkIndex]
  );

  useEffect(() => {
    onAnalysisReady?.(analysis);
  }, [analysis, onAnalysisReady]);

  useEffect(() => {
    setSelectedSentenceIds([]);
    setActiveSyntaxSentenceId(null);
    setDgParagraph(null);
    setDgInputs({});
    setDgShowHints(false);
    setDgShowOriginal(false);
    setDgReport(null);
  }, [rawText]);

  const speakCueFallback = (cueIdx: number) => {
    const targetCue = activeCues[cueIdx];
    const speakText = targetCue?.text || analysis.cleanedText.slice(0, 600);
    if (!speakText) return;
    playPronunciation({ text: speakText, rate: playbackRate, accent: 'en-GB' });
  };

  const handleToggleAudioPlay = () => {
    const el = audioRef.current;
    if (!activeAudioSrc || audioFallbackTts || !el) {
      speakCueFallback(activeCueIdx);
      return;
    }
    if (!el.paused) {
      el.pause();
      setIsPlaying(false);
      return;
    }
    el.playbackRate = playbackRate;
    void el
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        setAudioFallbackTts(true);
        setIsPlaying(false);
        speakCueFallback(activeCueIdx);
        onNotify('音频暂不可用，已自动切换为系统朗读。');
      });
  };

  const handleSeekAndPlayCue = (cueIdx: number) => {
    const cue = activeCues[cueIdx];
    if (!cue) return;
    setActiveCueIdx(cueIdx);
    const el = audioRef.current;
    if (!activeAudioSrc || audioFallbackTts || !el) {
      playPronunciation({ text: cue.text, rate: playbackRate, accent: 'en-GB' });
      return;
    }
    try {
      el.currentTime = cue.startSec;
      el.playbackRate = playbackRate;
      void el
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setAudioFallbackTts(true);
          setIsPlaying(false);
          playPronunciation({ text: cue.text, rate: playbackRate, accent: 'en-GB' });
        });
    } catch {
      setAudioFallbackTts(true);
      playPronunciation({ text: cue.text, rate: playbackRate, accent: 'en-GB' });
    }
  };

  const handleAudioTimeUpdate = () => {
    const el = audioRef.current;
    if (!el) return;
    const now = el.currentTime;
    setAudioCurrentSec(now);
    if (activeCues.length === 0) return;

    if (loopSingleCue) {
      const currentCue = activeCues[activeCueIdx];
      if (currentCue && now >= currentCue.endSec - 0.03) {
        el.currentTime = currentCue.startSec;
        return;
      }
    }

    const foundIdx = activeCues.findIndex(
      (c) => now >= c.startSec - 0.08 && now <= c.endSec + 0.12
    );
    if (foundIdx >= 0 && foundIdx !== activeCueIdx) {
      setActiveCueIdx(foundIdx);
    }
  };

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
    const guard = canEnrollByocWordToFsrs({
      headword: w.headword,
      zh: w.zh,
      customZh: customWordMeanings[w.headword],
      pos: w.pos,
    });
    if (!guard.ok) {
      playErrorThud();
      onNotify(guard.reason || '请先为该未收录词补充真实中文释义，避免将占位符加入复习本。');
      return;
    }
    const effectiveZh = guard.effectiveZh;
    const res = await addOrGetFsrsCard({
      itemId: `byoc_vocab:${w.headword}`,
      source: activeSourceLabel,
      cardType: 'vocab',
      snapshot: {
        word: w.headword,
        cardKind: 'reading_synonym',
        prompt: w.headword,
        answers: [effectiveZh],
        phonetic: w.phonetic || undefined,
        pos: w.pos || undefined,
        zhHint: effectiveZh,
        contextSentence: w.sampleSentence,
        rootFormula: w.rootInfo
          ? `${w.rootInfo.root}（${w.rootInfo.meaningZh}）· ${w.rootInfo.formula}`
          : undefined,
        rootSiblings: w.rootInfo?.siblings,
        detail: `${w.pos ? `${w.pos} ` : ''}${effectiveZh}`,
      },
      encounter: {
        sourceLabel: activeSourceLabel,
        sentence: w.sampleSentence,
      },
    });
    setEnrolledNow((prev) => ({ ...prev, [w.headword]: true }));
    playSuccessDing();
    onNotify(
      res.created
        ? `已将「${w.headword}」连同原文例句加入复习本！`
        : `「${w.headword}」已在复习本中，已将本次原文例句保存到例句记录！`
    );
  };

  const handleBatchEnrollTop = async () => {
    const rawCandidates = filteredWords.filter(
      (w) => w.status === 'unknown' && !enrolledNow[w.headword]
    );
    if (rawCandidates.length === 0) {
      onNotify('当前筛选下的生词均已在复习本中。');
      return;
    }
    const validTargets: Array<{ word: ByocWordItem; effectiveZh: string }> = [];
    let skippedOovCount = 0;
    for (const w of rawCandidates) {
      const guard = canEnrollByocWordToFsrs({
        headword: w.headword,
        zh: w.zh,
        customZh: customWordMeanings[w.headword],
        pos: w.pos,
      });
      if (!guard.ok) {
        skippedOovCount++;
        continue;
      }
      validTargets.push({ word: w, effectiveZh: guard.effectiveZh });
      if (validTargets.length >= 10) break;
    }
    if (validTargets.length === 0) {
      playErrorThud();
      onNotify('当前生词均暂未命中离线词典，请先在词条下方补充真实中文释义后再加入复习本。');
      return;
    }
    let createdCount = 0;
    let updatedCount = 0;
    for (const { word: w, effectiveZh } of validTargets) {
      const res = await addOrGetFsrsCard({
        itemId: `byoc_vocab:${w.headword}`,
        source: activeSourceLabel,
        cardType: 'vocab',
        snapshot: {
          word: w.headword,
          cardKind: 'reading_synonym',
          prompt: w.headword,
          answers: [effectiveZh],
          phonetic: w.phonetic || undefined,
          pos: w.pos || undefined,
          zhHint: effectiveZh,
          contextSentence: w.sampleSentence,
          rootFormula: w.rootInfo
            ? `${w.rootInfo.root}（${w.rootInfo.meaningZh}）· ${w.rootInfo.formula}`
            : undefined,
          rootSiblings: w.rootInfo?.siblings,
          detail: `${w.pos ? `${w.pos} ` : ''}${effectiveZh}`,
        },
        encounter: {
          sourceLabel: activeSourceLabel,
          sentence: w.sampleSentence,
        },
      });
      if (res.created) createdCount++;
      else updatedCount++;
      setEnrolledNow((prev) => ({ ...prev, [w.headword]: true }));
    }
    playSuccessDing();
    const skippedSuffix =
      skippedOovCount > 0 ? `（已自动跳过 ${skippedOovCount} 个无释义未收录词）` : '';
    onNotify(
      `已批量导入 ${createdCount} 个新词，并为 ${updatedCount} 个已有词补充了原文例句！${skippedSuffix}`
    );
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
      onNotify(`文章挖空全部还原正确（${report.acceptedCount}/${report.totalBlanks}）！`);
    } else {
      playErrorThud();
      onNotify(`已完成核对：${report.acceptedCount}/${report.totalBlanks} 正确，漏填词可一键加入复习本！`);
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
          ? 'border-[var(--status-success)] bg-[var(--surface-inset)] text-[var(--status-success)]'
          : 'border-[var(--status-danger)] bg-[var(--surface-inset)] text-[var(--status-danger)]'
        : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)]';
      nodes.push(
        <span key={`b_${bIdx}`} className="inline-flex items-baseline gap-1 mx-1 font-sans">
          <input
            type="text"
            disabled={Boolean(dgReport)}
            value={dgInputs[bIdx] || ''}
            onChange={(e) => setDgInputs((prev) => ({ ...prev, [bIdx]: e.target.value }))}
            placeholder={dgShowHints ? formatDictoglossBlankHint(blank.answer) : `#${bIdx + 1}`}
            aria-label={`文章挖空第 ${bIdx + 1} 题`}
            className={`px-2.5 py-1 rounded-[10px] border font-mono text-sm w-32 sm:w-36 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] ${borderCls}`}
          />
          {dgReport && outcome && !outcome.accepted && (
            <span className="text-xs font-mono font-medium text-[var(--status-success)]">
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
      <div className="pt-2 font-editorial-serif text-[17px] leading-[2.1] text-[var(--ink-primary)]">
        {nodes}
      </div>
    );
  };

  const coverageMeta = useMemo(
    () => classifyCoverageBand(analysis.estimatedCoveragePct),
    [analysis.estimatedCoveragePct]
  );

  return (
    <div className="space-y-4">
      {(activeAudioSrc || activeCues.length > 0) && (
        <div
          data-byoc-audio-player="true"
          className="surface-card rounded-2xl p-4 sm:p-5 space-y-3 text-xs"
        >
          {activeAudioSrc && (
            <audio
              ref={audioRef}
              src={activeAudioSrc}
              preload="metadata"
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setAudioDurationSec(dur);
              }}
              onTimeUpdate={handleAudioTimeUpdate}
              onEnded={() => {
                if (loopSingleCue && activeCues[activeCueIdx] && audioRef.current) {
                  audioRef.current.currentTime = activeCues[activeCueIdx].startSec;
                  void audioRef.current.play().catch(() => {});
                } else {
                  setIsPlaying(false);
                }
              }}
              onError={() => {
                setAudioFallbackTts(true);
                setIsPlaying(false);
              }}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleAudioPlay}
                className="btn-editorial-primary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
                <span>
                  {audioFallbackTts
                    ? '系统朗读当前句'
                    : isPlaying
                      ? '暂停播放'
                      : '播放精听音频'}
                </span>
              </button>

              {activeCues.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="上一句"
                    title="上一句"
                    onClick={() => handleSeekAndPlayCue(Math.max(0, activeCueIdx - 1))}
                    className="btn-editorial-secondary p-2"
                  >
                    <SkipBack className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="下一句"
                    title="下一句"
                    onClick={() =>
                      handleSeekAndPlayCue(Math.min(activeCues.length - 1, activeCueIdx + 1))
                    }
                    className="btn-editorial-secondary p-2"
                  >
                    <SkipForward className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoopSingleCue((v) => !v)}
                    className={`px-3 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 transition ${
                      loopSingleCue
                        ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                        : 'btn-editorial-secondary'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{loopSingleCue ? '单句循环中' : '单句循环'}</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[var(--ink-muted)]">语速：</span>
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackRate(spd)}
                  className={`px-2.5 py-1 rounded-[10px] font-mono font-medium text-xs tabular-nums transition ${
                    playbackRate === spd
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                      : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {activeAudioSrc && !audioFallbackTts && (
            <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums text-[var(--ink-muted)]">
              <span>{formatSecClock(audioCurrentSec)}</span>
              <input
                type="range"
                min={0}
                max={Math.max(1, audioDurationSec || 1)}
                step={0.1}
                value={Math.min(audioCurrentSec, Math.max(1, audioDurationSec || 1))}
                aria-label="音频播放进度"
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setAudioCurrentSec(next);
                  if (audioRef.current) {
                    audioRef.current.currentTime = next;
                  }
                }}
                className="flex-1 accent-[var(--brand-primary)]"
              />
              <span>{formatSecClock(audioDurationSec)}</span>
            </div>
          )}

          {audioFallbackTts && (
            <div className="text-xs text-[var(--status-warning)] font-medium">
              本地音频暂不可用（如离线未缓存），已无缝降级为浏览器系统 TTS 朗读，可照常点句精听。
            </div>
          )}
        </div>
      )}

      {childrenAfterAudio}

      {loadingPacks && (
        <div className="surface-card rounded-2xl p-5 text-xs text-[var(--ink-muted)] text-center">
          正在加载本地离线词典与 45 词根轻索引...
        </div>
      )}

      {!loadingPacks && analysis.totalWords > 0 && (
        <>
          <div className="surface-card rounded-2xl grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)] text-xs">
            <div className="p-3.5 sm:p-4">
              <div className="text-[var(--ink-muted)]">总词数 / 句数</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink-primary)] mt-0.5">
                {analysis.totalWords}{' '}
                <span className="text-xs font-normal text-[var(--ink-muted)]">/ {analysis.sentenceCount} 句</span>
              </div>
            </div>
            <div className="p-3.5 sm:p-4">
              <div className="text-[var(--ink-muted)]">个人覆盖率（i+1）</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink-primary)] mt-0.5">
                {analysis.estimatedCoveragePct}%
              </div>
              <div className="text-xs text-[var(--ink-secondary)] truncate" title={coverageMeta.badgeText}>
                {coverageMeta.shortLabel}
              </div>
            </div>
            <div className="p-3.5 sm:p-4">
              <div className="text-[var(--ink-muted)]">疑似生词</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink-primary)] mt-0.5">
                {analysis.unknownWords.length}
              </div>
            </div>
            <div className="p-3.5 sm:p-4">
              <div className="text-[var(--ink-muted)]">识别到同根词</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink-primary)] mt-0.5">
                {analysis.rootWords.length}
              </div>
            </div>
            <div className="p-3.5 sm:p-4 col-span-2 sm:col-span-1">
              <div className="text-[var(--ink-muted)]">长难句标记</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[var(--ink-primary)] mt-0.5">
                {analysis.longSentenceCount}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setActiveTab('radar')}
                className={`px-3 py-1.5 rounded-[8px] transition ${
                  activeTab === 'radar'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                生词与词根透视
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('syntax')}
                className={`px-3 py-1.5 rounded-[8px] tabular-nums transition ${
                  activeTab === 'syntax'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
                className={`px-3 py-1.5 rounded-[8px] transition ${
                  activeTab === 'dictogloss'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                文章挖空复原练习
              </button>
            </div>

            <button
              type="button"
              onClick={handleGenerateDictogloss}
              className="btn-editorial-primary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>
                {selectedSentenceIds.length > 0
                  ? `用已选 ${selectedSentenceIds.length} 句生成挖空练习`
                  : '一键生成文章挖空复原练习'}
              </span>
            </button>
          </div>

          {activeTab === 'radar' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-7 surface-card rounded-2xl overflow-hidden flex flex-col">
                <div className="px-5 py-3.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="font-medium text-[var(--ink-secondary)] flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                      <FileText className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                      <span>原文逐句对照</span>
                    </span>
                    <span>勾选 1~5 句生成挖空或送入拆解</span>
                  </div>
                </div>
                <div className="divide-y divide-[var(--border-hairline)] max-h-[460px] overflow-y-auto">
                  {analysis.sentences.map((s) => {
                    const checked = selectedSentenceIds.includes(s.id);
                    const matchedCueIdx = matchSentenceToCueIndex(s, activeCues);
                    const isCueActive = matchedCueIdx >= 0 && matchedCueIdx === activeCueIdx;
                    return (
                      <div
                        key={s.id}
                        data-byoc-sentence-row={s.index}
                        className={`px-5 py-3.5 transition ${
                          isCueActive || checked
                            ? 'bg-[var(--brand-subtle)] border-l-2 border-[var(--brand-text)]'
                            : 'hover:bg-[var(--surface-inset)]/60'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleSentence(s.id)}
                            aria-label={`选择第 ${s.index + 1} 句`}
                            className="mt-1.5 rounded border-[var(--border-strong)] accent-[var(--brand-primary)]"
                          />
                          <div className="space-y-2 flex-1 min-w-0">
                            <div className="font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.74] text-[var(--ink-primary)]">
                              <LookupText text={s.text} sourceLabel={activeSourceLabel} />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="font-mono tabular-nums text-[var(--ink-muted)]">
                                #{s.index + 1} · {s.wordCount} 词
                              </span>
                              {matchedCueIdx >= 0 ? (
                                <button
                                  type="button"
                                  data-sentence-cue-jump={matchedCueIdx}
                                  onClick={() => handleSeekAndPlayCue(matchedCueIdx)}
                                  className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-[var(--brand-text)] font-medium inline-flex items-center gap-1 transition tabular-nums"
                                >
                                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                  <span>
                                    点句跳播 ({formatSecClock(activeCues[matchedCueIdx].startSec)})
                                  </span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    playPronunciation({ text: s.text, rate: playbackRate, accent: 'en-GB' })
                                  }
                                  className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1 transition"
                                >
                                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                  <span>朗读</span>
                                </button>
                              )}
                              {s.isLongSentence && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveSyntaxSentenceId(s.id);
                                    setActiveTab('syntax');
                                  }}
                                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition"
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.syntax_breakdown.dotCls}`}
                                    aria-hidden="true"
                                  />
                                  <span>{SEMANTIC_TOKENS.syntax_breakdown.label}</span>
                                  <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                                </button>
                              )}
                              {s.unknownHeadwords.length > 0 && (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.core_word.dotCls}`}
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {SEMANTIC_TOKENS.core_word.label} {s.unknownHeadwords.length}
                                  </span>
                                </span>
                              )}
                              {s.rootHeadwords.length > 0 && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                                  <BookOpen className="w-3 h-3 stroke-[1.75] shrink-0" aria-hidden="true" />
                                  <span>词根 {s.rootHeadwords.slice(0, 3).join(', ')}</span>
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

              <div className="lg:col-span-5 surface-card rounded-2xl overflow-hidden flex flex-col text-xs">
                <div className="px-5 py-3.5 border-b border-[var(--border-hairline)] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.core_word.dotCls}`}
                        aria-hidden="true"
                      />
                      <span>生词与同根词分析</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleBatchEnrollTop()}
                      className="btn-editorial-secondary px-2.5 py-1 text-xs"
                    >
                      批量收前 10 生词
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'all', label: `全部生词 (${analysis.unknownWords.length})` },
                        { id: 'B1', label: 'B1' },
                        { id: 'B2', label: 'B2' },
                        { id: 'C1+', label: 'C1/C2' },
                        { id: 'roots', label: `词根 (${analysis.rootWords.length})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCefrFilter(f.id)}
                        className={`px-2.5 py-1 rounded-[10px] font-medium text-xs tabular-nums transition ${
                          cefrFilter === f.id
                            ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                            : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-[var(--border-hairline)] max-h-[420px] overflow-y-auto">
                  {filteredWords.length === 0 ? (
                    <div className="p-8 text-center text-[var(--ink-muted)]">
                      当前筛选下没有匹配的生词或词根词。
                    </div>
                  ) : (
                    filteredWords.slice(0, 60).map((w) => {
                      const isDone = w.status === 'enrolled' || Boolean(enrolledNow[w.headword]);
                      const needsCustomMeaning =
                        Boolean(w.isOov) || isByocPlaceholderDefinition(w.zh, w.headword);
                      const customVal = customWordMeanings[w.headword] || '';
                      const enrollGuard = canEnrollByocWordToFsrs({
                        headword: w.headword,
                        zh: w.zh,
                        customZh: customVal,
                        pos: w.pos,
                      });
                      return (
                        <div
                          key={w.headword}
                          data-byoc-word-row={w.headword}
                          className="px-5 py-3.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span className="font-editorial-serif font-semibold text-lg text-[var(--ink-primary)] leading-tight">
                                {w.headword}
                              </span>
                              {w.cefr && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs font-medium">
                                  {w.cefr}
                                </span>
                              )}
                              {w.count > 1 && (
                                <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                                  {w.count} 次
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              data-byoc-enroll-btn={w.headword}
                              disabled={!isDone && !enrollGuard.ok}
                              title={
                                !isDone && !enrollGuard.ok
                                  ? '请先在下方补充真实中文释义后再加入复习本'
                                  : undefined
                              }
                              onClick={() => void handleEnrollByocWord(w)}
                              className={`px-2.5 py-1.5 rounded-[10px] font-medium text-xs inline-flex items-center gap-1 shrink-0 transition ${
                                isDone
                                  ? 'bg-[var(--surface-inset)] text-[var(--status-success)]'
                                  : enrollGuard.ok
                                    ? 'btn-editorial-primary'
                                    : 'bg-[var(--surface-inset)] text-[var(--ink-muted)] opacity-50 cursor-not-allowed'
                              }`}
                            >
                              {isDone ? (
                                <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              ) : (
                                <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              )}
                              <span>{isDone ? '保存原句' : '加入复习'}</span>
                            </button>
                          </div>
                          <div className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                            {w.pos && (
                              <span className="font-mono font-medium text-[var(--ink-muted)] mr-1.5">
                                {w.pos}
                              </span>
                            )}
                            {enrollGuard.ok ? enrollGuard.effectiveZh : w.zh}
                          </div>
                          {needsCustomMeaning && !isDone && (
                            <input
                              type="text"
                              data-byoc-oov-meaning-input={w.headword}
                              value={customVal}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCustomWordMeanings((prev) => ({
                                  ...prev,
                                  [w.headword]: val,
                                }));
                              }}
                              placeholder="补充真实中文释义后即可加入复习本..."
                              className="w-full px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                            />
                          )}
                          {w.rootInfo && (
                            <div className="border-l-2 border-[var(--border-strong)] pl-3 py-0.5 text-xs text-[var(--ink-secondary)]">
                              词根 {w.rootInfo.root}（{w.rootInfo.meaningZh}）· {w.rootInfo.formula}
                              {w.rootInfo.siblings.length > 0 && (
                                <span className="text-[var(--ink-muted)]">
                                  {' '}
                                  · 同根词：{w.rootInfo.siblings.slice(0, 3).join(', ')}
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

          {activeTab === 'syntax' && (
            <div className="space-y-4">
              {activeSyntaxSentence ? (
                <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.syntax_breakdown.dotCls}`}
                          aria-hidden="true"
                        />
                        <span>
                          {SEMANTIC_TOKENS.syntax_breakdown.label} · 第 {activeSyntaxSentence.index + 1} 句
                        </span>
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {activeSyntaxSentence.wordCount} 词
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          playPronunciation({ text: activeSyntaxSentence.text, rate: 0.95, accent: 'en-GB' })
                        }
                        className="btn-editorial-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>朗读原句</span>
                      </button>
                      {syntaxCandidates.length > 1 && (
                        <select
                          aria-label="切换拆解长难句"
                          value={activeSyntaxSentence.id}
                          onChange={(e) => setActiveSyntaxSentenceId(e.target.value)}
                          className="px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)]"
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

                  <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 font-editorial-serif text-[17px] sm:text-[18px] leading-[1.76] text-[var(--ink-primary)]">
                    <LookupText text={activeSyntaxSentence.text} sourceLabel={activeSourceLabel} />
                  </div>

                  <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.sentence_pattern.dotCls}`}
                          aria-hidden="true"
                        />
                        <span>本地句法路标</span>
                      </div>
                      {activeSyntaxSentence.clauseMarkers.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeSyntaxSentence.clauseMarkers.map((mk) => (
                            <span
                              key={mk}
                              className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium"
                            >
                              {mk}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[var(--ink-muted)]">
                          未检测到显性从句连词，可优先抓主语与核心动词。
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.core_word.dotCls}`}
                          aria-hidden="true"
                        />
                        <span>句内同根词</span>
                      </div>
                      {activeSyntaxSentence.rootHeadwords.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeSyntaxSentence.rootHeadwords.map((rw) => {
                            const info = analysis.rootWords.find((x) => x.headword === rw);
                            return (
                              <span
                                key={rw}
                                className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium"
                              >
                                {rw}
                                {info?.rootInfo ? ` (${info.rootInfo.formula})` : ''}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-[var(--ink-muted)]">
                          本句暂未命中 45 族透明拉丁/希腊词根。
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    data-byoc-ai-section="true"
                    className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                      <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ai-accent)] shrink-0" aria-hidden="true" />
                      <span>AI 拓展表达与长难句讲解（与上方原文例句分开显示）</span>
                    </div>
                    <ContextualTutorDrawer
                      scene="byoc_syntax"
                      contextId={activeSyntaxSentence.id}
                      title={`文章长难句拆解（第 ${activeSyntaxSentence.index + 1} 句）`}
                      content={activeSyntaxSentence.text}
                      exampleSentence={activeSyntaxSentence.text}
                      staticGuide={{
                        plainAnalogy:
                          '拆长难句像剥洋葱：先把从句连词（which / although / whereas 等）引导的修饰块放进括号，剩下的就是主句骨架。',
                        stepByStep: [
                          activeSyntaxSentence.clauseMarkers.length > 0
                            ? `先圈出本句逻辑/从句路标：${activeSyntaxSentence.clauseMarkers.join(' / ')}`
                            : '先定位主句主语和核心谓语动词。',
                          '将介词短语和分词修饰暂放括号，读通主干后再逐层还原修饰关系。',
                          '把句中最实用的动词或介词搭配存进复习本，下次写作或口语直接套用。',
                        ],
                      }}
                      triggerLabel="没拆明白这句长难句？点开 AI 讲解"
                      onNotify={onNotify}
                    />
                  </div>
                </div>
              ) : (
                <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
                  请先粘贴英文语料以识别长难句。
                </div>
              )}
            </div>
          )}

          {activeTab === 'dictogloss' && dgParagraph && (
            <div
              data-byoc-dictogloss="true"
              className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 text-xs sm:text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.collocation.dotCls}`}
                      aria-hidden="true"
                    />
                    <span>文章挖空复原练习</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                    共 {dgParagraph.blanks.length} 空
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: dgParagraph.text, rate: 0.95, accent: 'en-GB' })
                    }
                    className="btn-editorial-primary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>听整段朗读</span>
                  </button>
                  {!dgReport && (
                    <>
                      <button
                        type="button"
                        onClick={() => setDgShowHints((v) => !v)}
                        className="btn-editorial-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <HelpCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>{dgShowHints ? '隐藏首字母线索' : '查看首字母线索'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDgShowOriginal((v) => !v)}
                        className="btn-editorial-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>{dgShowOriginal ? '遮住原文' : '对照原文'}</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleGenerateDictogloss}
                    className="btn-editorial-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>重出挖空</span>
                  </button>
                </div>
              </div>

              {(dgShowOriginal || Boolean(dgReport)) && (
                <div
                  data-byoc-dictogloss-original="true"
                  className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1"
                >
                  <div className="text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>原文对照</span>
                  </div>
                  <div className="font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)]">
                    <LookupText text={dgParagraph.text} sourceLabel={activeSourceLabel} />
                  </div>
                </div>
              )}

              {renderClozeSegments()}

              <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
                {!dgReport ? (
                  <button
                    type="button"
                    onClick={handleSubmitDictogloss}
                    className="btn-editorial-primary px-4 py-2 text-xs sm:text-sm"
                  >
                    提交核对挖空答案
                  </button>
                ) : (
                  <div className="space-y-4 w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-medium text-[var(--ink-primary)] tabular-nums">
                        本次复原得分：
                        <strong className="font-semibold text-[var(--status-success)] ml-1">
                          {dgReport.acceptedCount} / {dgReport.totalBlanks}
                        </strong>
                        <span className="text-xs text-[var(--ink-muted)] ml-2">
                          （严格区分时态与单复数形态）
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDgInputs({});
                          setDgReport(null);
                          setDgShowHints(false);
                          setDgShowOriginal(false);
                        }}
                        className="btn-editorial-secondary px-3 py-1.5 text-xs"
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
                                const lowerHw = o.blank.answer.toLowerCase();
                                const dgGuard = canEnrollByocWordToFsrs({
                                  headword: lowerHw,
                                  zh: o.blank.zh,
                                  customZh: customWordMeanings[lowerHw],
                                });
                                if (!dgGuard.ok) {
                                  playErrorThud();
                                  onNotify('该词暂未命中离线词典，请先在生词雷达中补充真实中文释义后再加入复习本。');
                                  return;
                                }
                                await addOrGetFsrsCard({
                                  itemId: `byoc_vocab:${lowerHw}`,
                                  source: 'BYOC Dictogloss',
                                  cardType: 'vocab',
                                  snapshot: {
                                    word: o.blank.answer,
                                    cardKind: 'reading_synonym',
                                    prompt: o.blank.answer,
                                    answers: [dgGuard.effectiveZh],
                                    zhHint: dgGuard.effectiveZh,
                                    contextSentence: dgParagraph.text,
                                  },
                                  encounter: {
                                    sourceLabel: 'BYOC Dictogloss',
                                    sentence: dgParagraph.text.slice(0, 200),
                                  },
                                });
                                playSuccessDing();
                                onNotify(`已将漏填词「${o.blank.answer}」加入复习本并保存原句！`);
                              }}
                              className="btn-editorial-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1"
                            >
                              <BookPlus className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-danger)]" aria-hidden="true" />
                              <span>收录漏填词：{o.blank.answer}</span>
                            </button>
                          ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                        <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ai-accent)] shrink-0" aria-hidden="true" />
                        <span>AI 拓展表达与错词复盘（仅交卷后可用）</span>
                      </div>
                      <ContextualTutorDrawer
                        scene="byoc_syntax"
                        contextId={`dg_review_${dgParagraph.paraId}`}
                        title="文章挖空复原解析"
                        content={dgParagraph.text}
                        exampleSentence={dgParagraph.text}
                        officialExplanation={`本段关键词：${dgParagraph.blanks.map((b) => b.answer).join(', ')}`}
                        triggerLabel="核对复盘：点开 AI 讲解本段搭配与衔接"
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
