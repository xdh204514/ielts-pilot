import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  BookPlus,
  Check,
  CheckCircle2,
  FileText,
  Headphones,
  Layers,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import {
  addOrGetFsrsCard,
  db,
  FSRS_MASTERED_STABILITY_DAYS,
  getStudyDayKey,
  markFlowStepDone,
  recordItemOutcome,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation, registerAudioStopHook, stopAllAudio } from '../../engine/audioEngine';
import {
  analyzeByocCorpus,
  buildByocDictoglossParagraph,
  canEnrollByocWordToFsrs,
  classifyCoverageBand,
  isByocPlaceholderDefinition,
  parseSubtitleCues,
  vocabDimLevelToBaselineCefr,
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
import type { ImmersionArticle, ImmersionCue, V8RootLookupIndex } from '../../types/v8';

interface ByocStudioViewProps {
  initialArticle?: ImmersionArticle | null;
  onBackToLibrary?: () => void;
  onNotify: (msg: string) => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25] as const;

function resolvePublicAssetUrl(relPath: string): string {
  const baseUrl =
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${cleanBase}${relPath.replace(/^\/+/, '')}`;
}

function formatSecClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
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
export const ByocStudioView: React.FC<ByocStudioViewProps> = ({
  initialArticle = null,
  onBackToLibrary,
  onNotify,
}) => {
  const [rawText, setRawText] = useState(initialArticle?.text || '');
  const [chunkIndex, setChunkIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'radar' | 'syntax' | 'dictogloss'>('radar');
  const [cefrFilter, setCefrFilter] = useState<'all' | 'B1' | 'B2' | 'C1+' | 'roots'>('all');
  const [selectedSentenceIds, setSelectedSentenceIds] = useState<string[]>([]);
  const [activeSyntaxSentenceId, setActiveSyntaxSentenceId] = useState<string | null>(null);
  const [enrolledNow, setEnrolledNow] = useState<Record<string, boolean>>({});
  const [customWordMeanings, setCustomWordMeanings] = useState<Record<string, string>>({});

  // Local media & synchronized cue player state (strictly memory ObjectURL, NEVER IndexedDB)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const localAudioUrlRef = useRef<string | null>(null);
  const [localAudioUrl, setLocalAudioUrl] = useState<string | null>(null);
  const [localAudioName, setLocalAudioName] = useState<string>('');
  const [localSubtitleName, setLocalSubtitleName] = useState<string>('');
  const [localCues, setLocalCues] = useState<ImmersionCue[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioCurrentSec, setAudioCurrentSec] = useState(0);
  const [audioDurationSec, setAudioDurationSec] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [loopSingleCue, setLoopSingleCue] = useState(false);
  const [activeCueIdx, setActiveCueIdx] = useState<number>(0);
  const [audioFallbackTts, setAudioFallbackTts] = useState(false);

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

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const fsrsCards = useLiveQuery(() => db.fsrsCards.toArray(), []) ?? [];
  const screenedKnown =
    useLiveQuery(() => db.vocabScreening.where('decision').equals('known').toArray(), []) ?? [];
  const articleProgressRow = useLiveQuery(
    async () =>
      initialArticle
        ? await db.itemProgress.get(`immersion:${initialArticle.articleId}`)
        : undefined,
    [initialArticle?.articleId]
  );
  const isArticleCompleted = articleProgressRow?.status === 'mastered';

  const revokeLocalAudioUrl = () => {
    if (localAudioUrlRef.current) {
      try {
        URL.revokeObjectURL(localAudioUrlRef.current);
      } catch {
        // Ignore revoke errors
      }
      localAudioUrlRef.current = null;
    }
  };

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
      revokeLocalAudioUrl();
      stopAllAudio();
    };
  }, []);

  // Sync incoming library article cleanly
  useEffect(() => {
    stopAllAudio();
    setIsPlaying(false);
    setAudioCurrentSec(0);
    setAudioDurationSec(initialArticle?.durationSec || 0);
    setActiveCueIdx(0);
    setLoopSingleCue(false);
    setAudioFallbackTts(false);
    if (initialArticle) {
      setRawText(initialArticle.text);
    }
  }, [initialArticle?.articleId]);

  const activeAudioSrc = useMemo(() => {
    if (localAudioUrl) return localAudioUrl;
    if (initialArticle?.audioUrl) return resolvePublicAssetUrl(initialArticle.audioUrl);
    return null;
  }, [localAudioUrl, initialArticle?.audioUrl]);

  const parsedPastedCues = useMemo(() => {
    if (initialArticle || localCues.length > 0) return [];
    if (!localAudioUrl) return [];
    return parseSubtitleCues(rawText);
  }, [initialArticle, localCues.length, localAudioUrl, rawText]);

  const activeCues: readonly ImmersionCue[] = useMemo(() => {
    if (initialArticle?.cues && initialArticle.cues.length > 0) return initialArticle.cues;
    if (localCues.length > 0) return localCues;
    return parsedPastedCues;
  }, [initialArticle?.cues, localCues, parsedPastedCues]);

  const activeSourceLabel = initialArticle
    ? `精读库 · ${initialArticle.zhTitle}`
    : localAudioName
      ? `本地语料 · ${localAudioName}`
      : '导入的文章';

  // Keep audio element playbackRate synchronized
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const handleSelectLocalAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    stopAllAudio();
    revokeLocalAudioUrl();
    const nextUrl = URL.createObjectURL(file);
    localAudioUrlRef.current = nextUrl;
    setLocalAudioUrl(nextUrl);
    setLocalAudioName(file.name);
    setAudioFallbackTts(false);
    setAudioCurrentSec(0);
    setAudioDurationSec(0);
    setIsPlaying(false);
    onNotify(`已载入本地音频「${file.name}」（纯内存播放，不占用本地数据库空间）`);
  };

  const handleSelectLocalSubtitle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const content = await file.text();
      const cues = parseSubtitleCues(content);
      setLocalSubtitleName(file.name);
      setLocalCues(cues);
      setActiveCueIdx(0);
      if (cues.length > 0) {
        setRawText(cues.map((c) => c.text).join('\n'));
        onNotify(`已解析字幕「${file.name}」共 ${cues.length} 句时间轴，点击任意句可跳播！`);
      } else {
        setRawText(content);
        onNotify(`未检测到标准 VTT/SRT 时间轴，已按纯文本载入「${file.name}」。`);
      }
    } catch {
      onNotify('读取字幕文件失败，请确认文件为 UTF-8 编码的 .vtt 或 .srt。');
    }
  };

  const handleClearLocalMedia = () => {
    stopAllAudio();
    revokeLocalAudioUrl();
    setLocalAudioUrl(null);
    setLocalAudioName('');
    setLocalSubtitleName('');
    setLocalCues([]);
    setIsPlaying(false);
    setAudioCurrentSec(0);
    setAudioDurationSec(0);
    setActiveCueIdx(0);
    setAudioFallbackTts(false);
  };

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

    const foundIdx = activeCues.findIndex((c) => now >= c.startSec - 0.08 && now <= c.endSec + 0.12);
    if (foundIdx >= 0 && foundIdx !== activeCueIdx) {
      setActiveCueIdx(foundIdx);
    }
  };

  const handleMarkArticleCompleted = async () => {
    if (!initialArticle) return;
    await recordItemOutcome({
      itemId: `immersion:${initialArticle.articleId}`,
      module: 'immersion_library',
      chapterId: initialArticle.genre,
      isCorrect: true,
    });
    try {
      await recordPracticeActivity({ field: 'readingCount' });
      await markFlowStepDone(`step_immersion_library_${getStudyDayKey()}`);
    } catch {
      // Non-blocking activity telemetry (Guardrails §2.4)
    }
    playSuccessDing();
    onNotify(`🎉 已标记「${initialArticle.zhTitle}」为已完成精读！`);
  };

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
      onNotify(`🎉 文章挖空全部还原正确（${report.acceptedCount}/${report.totalBlanks}）！`);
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
            aria-label={`文章挖空第 ${bIdx + 1} 题`}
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

  const coverageMeta = useMemo(
    () => classifyCoverageBand(analysis.estimatedCoveragePct),
    [analysis.estimatedCoveragePct]
  );

  return (
    <div data-lookup-source={activeSourceLabel} data-byoc-studio="true" className="space-y-4">
      {/* Mode A: Built-in Library Article Banner */}
      {initialArticle ? (
        <div
          data-immersion-active-article={initialArticle.articleId}
          className="p-4 sm:p-5 rounded-2xl border border-blue-500/30 bg-white dark:bg-slate-900 space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {onBackToLibrary && (
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    onBackToLibrary();
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>返回精读库</span>
                </button>
              )}
              <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono font-extrabold">
                {initialArticle.cefr}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                {initialArticle.synthesisLabel || '合成语音（Kokoro）'}
              </span>
              <span
                data-byoc-origin-badge="original"
                className="px-2 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold"
              >
                📄 精读原文（{initialArticle.source.license}）
              </span>
              <span
                data-byoc-origin-badge="ai"
                className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-900 dark:text-amber-200 font-bold"
              >
                ✨ AI 拓展表达（按需展开）
              </span>
            </div>

            <button
              type="button"
              data-mark-immersion-done="true"
              onClick={() => void handleMarkArticleCompleted()}
              className={`px-3.5 py-1.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 transition ${
                isArticleCompleted
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isArticleCompleted ? '已完成精读 ✓' : '标记已精读'}</span>
            </button>
          </div>

          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {initialArticle.title}
            </h2>
            <div className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
              {initialArticle.zhTitle}
            </div>
            <p className="text-slate-500 leading-relaxed">{initialArticle.summaryZh}</p>
            <div className="text-[11px] text-slate-400">
              来源与许可：{initialArticle.source.attribution || initialArticle.source.origin}（{initialArticle.source.license}）
            </div>
          </div>
        </div>
      ) : (
        /* Mode B: Free BYOC Paste & Local Audio/Subtitle Input Card */
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>自由导入（粘贴文章 / 挂载本地音频与字幕）</span>
              </div>
              <p className="text-slate-500 leading-relaxed">
                粘贴任意英文文章、工作邮件、论文段落或 SRT/VTT 字幕，或挂载本机 MP3/M4A/WAV + 字幕联动精听（纯浏览器内存播放，不上传、不写入数据库）。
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

          {/* Optional Local Audio + VTT/SRT Subtitle Mount */}
          <div
            data-byoc-local-media-zone="true"
            className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
              <Headphones className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="font-bold">🎧 挂载本地音频（MP3/M4A/WAV）与字幕（.vtt/.srt）</span>
              {localAudioName && (
                <span className="px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono font-bold truncate max-w-[200px]" title={localAudioName}>
                  🎵 {localAudioName}
                </span>
              )}
              {localSubtitleName && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-mono font-bold truncate max-w-[200px]" title={localSubtitleName}>
                  📝 {localSubtitleName}（{localCues.length} 句）
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <label className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold cursor-pointer inline-flex items-center gap-1 transition">
                <Upload className="w-3 h-3" />
                <span>选本地音频</span>
                <input
                  type="file"
                  accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                  onChange={handleSelectLocalAudio}
                  className="hidden"
                />
              </label>
              <label className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 font-bold cursor-pointer inline-flex items-center gap-1 transition">
                <Upload className="w-3 h-3" />
                <span>选 .vtt / .srt 字幕</span>
                <input
                  type="file"
                  accept=".vtt,.srt,text/vtt,text/plain"
                  onChange={(e) => void handleSelectLocalSubtitle(e)}
                  className="hidden"
                />
              </label>
              {(localAudioUrl || localCues.length > 0) && (
                <button
                  type="button"
                  onClick={handleClearLocalMedia}
                  title="卸载本地音频并释放内存"
                  className="px-2 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 font-bold inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" />
                  <span>卸载</span>
                </button>
              )}
            </div>
          </div>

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
                ✨ AI 拓展表达（按需展开）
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
      )}

      {/* Synchronized Audio + Sentence Cue Player Bar (for Library Articles OR Local Audio/Subtitle) */}
      {(activeAudioSrc || activeCues.length > 0) && (
        <div
          data-byoc-audio-player="true"
          className="p-3.5 sm:p-4 rounded-2xl border border-blue-500/30 bg-blue-50/50 dark:bg-blue-950/20 space-y-2.5 text-xs"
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
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold inline-flex items-center gap-1.5 transition"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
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
                    title="上一句"
                    onClick={() => handleSeekAndPlayCue(Math.max(0, activeCueIdx - 1))}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="下一句"
                    onClick={() =>
                      handleSeekAndPlayCue(Math.min(activeCues.length - 1, activeCueIdx + 1))
                    }
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLoopSingleCue((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg border font-bold inline-flex items-center gap-1 transition ${
                      loopSingleCue
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>{loopSingleCue ? '单句循环中' : '单句循环'}</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500">语速：</span>
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackRate(spd)}
                  className={`px-2 py-1 rounded-lg font-mono font-bold text-[11px] transition ${
                    playbackRate === spd
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {activeAudioSrc && !audioFallbackTts && (
            <div className="flex items-center gap-2.5 text-[11px] font-mono text-slate-600 dark:text-slate-300">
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
                className="flex-1 accent-blue-600"
              />
              <span>{formatSecClock(audioDurationSec)}</span>
            </div>
          )}

          {audioFallbackTts && (
            <div className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
              本地音频暂不可用（如离线未缓存），已无缝降级为浏览器系统 TTS 朗读，可照常点句精听。
            </div>
          )}
        </div>
      )}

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
              <div className="text-slate-500">个人覆盖率（i+1）</div>
              <div
                className={`text-lg font-extrabold font-mono mt-0.5 ${
                  coverageMeta.tone === 'emerald'
                    ? 'text-emerald-600'
                    : coverageMeta.tone === 'slate'
                      ? 'text-blue-600'
                      : 'text-amber-600'
                }`}
              >
                {analysis.estimatedCoveragePct}%
              </div>
              <div className="text-[10px] text-slate-500 truncate" title={coverageMeta.badgeText}>
                {coverageMeta.shortLabel}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">疑似生词</div>
              <div className="text-lg font-extrabold font-mono text-blue-600 mt-0.5">
                {analysis.unknownWords.length}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">识别到同根词</div>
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
                文章挖空复原练习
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
                  ? `用已选 ${selectedSentenceIds.length} 句生成挖空练习`
                  : '一键生成文章挖空复原练习'}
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
                    const matchedCueIdx =
                      activeCues.length > 0
                        ? activeCues.findIndex(
                            (c, i) =>
                              i === s.index ||
                              c.text.slice(0, 32).toLowerCase() === s.text.slice(0, 32).toLowerCase()
                          )
                        : -1;
                    const isCueActive = matchedCueIdx >= 0 && matchedCueIdx === activeCueIdx;
                    return (
                      <div
                        key={s.id}
                        className={`p-3 rounded-xl border text-xs sm:text-sm leading-relaxed transition ${
                          isCueActive
                            ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/25'
                            : checked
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
                              <LookupText text={s.text} sourceLabel={activeSourceLabel} />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                              <span className="font-mono text-slate-400">
                                #{s.index + 1} · {s.wordCount} 词
                              </span>
                              {matchedCueIdx >= 0 ? (
                                <button
                                  type="button"
                                  onClick={() => handleSeekAndPlayCue(matchedCueIdx)}
                                  className="px-1.5 py-0.5 rounded bg-blue-600/10 hover:bg-blue-600/20 text-blue-700 dark:text-blue-300 font-bold inline-flex items-center gap-1"
                                >
                                  <Volume2 className="w-3 h-3" />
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
                                  className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold inline-flex items-center gap-1"
                                >
                                  <Volume2 className="w-3 h-3" />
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
                  <div className="font-extrabold">生词与同根词分析</div>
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
                      const needsCustomMeaning = Boolean(w.isOov) || isByocPlaceholderDefinition(w.zh, w.headword);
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
                          className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-1.5"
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
                              data-byoc-enroll-btn={w.headword}
                              disabled={!isDone && !enrollGuard.ok}
                              title={
                                !isDone && !enrollGuard.ok
                                  ? '请先在下方补充真实中文释义后再加入复习本'
                                  : undefined
                              }
                              onClick={() => void handleEnrollByocWord(w)}
                              className={`px-2 py-1 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 shrink-0 ${
                                isDone
                                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                  : enrollGuard.ok
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              {isDone ? <Check className="w-3 h-3" /> : <BookPlus className="w-3 h-3" />}
                              <span>{isDone ? '保存原句' : '+ 加入复习'}</span>
                            </button>
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            {w.pos && <span className="font-mono font-bold mr-1">{w.pos}</span>}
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
                              className="w-full px-2.5 py-1 rounded-lg border border-amber-500/40 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
                            />
                          )}
                          {w.rootInfo && (
                            <div className="text-[11px] text-indigo-700 dark:text-indigo-300 bg-indigo-500/8 rounded-lg px-2 py-1">
                              🧬 {w.rootInfo.root}（{w.rootInfo.meaningZh}）· {w.rootInfo.formula}
                              {w.rootInfo.siblings.length > 0 && (
                                <span className="text-slate-500 dark:text-slate-400">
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
                    <LookupText text={activeSyntaxSentence.text} sourceLabel="导入的文章" />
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
                        句内同根词（Wiktionary 白名单）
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
                      <span>✨ AI 拓展表达与长难句讲解（与上方「原文例句」分开显示）</span>
                    </div>
                    <ContextualTutorDrawer
                      scene="byoc_syntax"
                      contextId={activeSyntaxSentence.id}
                      title={`文章长难句拆解（第 ${activeSyntaxSentence.index + 1} 句）`}
                      content={activeSyntaxSentence.text}
                      exampleSentence={activeSyntaxSentence.text}
                      staticGuide={{
                        plainAnalogy: '拆长难句像剥洋葱：先把从句连词（which / although / whereas 等）引导的修饰块放进括号，剩下的就是主句骨架。',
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
                    📄 原文例句 · 文章挖空复原练习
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
                  <LookupText text={dgParagraph.text} sourceLabel="导入的文章" />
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
