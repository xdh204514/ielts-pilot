import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Play,
  Repeat,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import {
  loadV8AcademicListening,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import {
  loadLessonAudioSprite,
  playSpriteCueRange,
  stopSpriteAudio,
  type LessonAudioSpriteMeta,
} from '../../engine/spriteAudio';
import type {
  V8AcademicListeningPack,
  V8AcademicListeningPassage,
  V8AcademicListeningQuestion,
} from '../../types/v8';

interface AcademicListeningPanelProps {
  useSoftKeyboard?: boolean;
  onNotify: (msg: string) => void;
}

export function gradeAcademicListeningQuestion(
  q: V8AcademicListeningQuestion,
  rawAnswer: string,
  sessionSeed: number
): { correct: boolean; expectedDisplay: string } {
  const clean = (rawAnswer || '').trim();
  if (q.qType === 'mcq' && q.options && q.options.length >= 2) {
    const origIdx = Number(q.answer);
    const prepared = shuffleOptions(q.options, origIdx, `${sessionSeed}:${q.questionId}`);
    const pickedIdx = Number(clean);
    const expectedText = prepared.options[prepared.correctIndex] || q.options[origIdx] || '';
    return {
      correct: clean !== '' && pickedIdx === prepared.correctIndex,
      expectedDisplay: expectedText,
    };
  }
  // Unified English slot grading (smart apostrophes, hyphens, optional brackets, UK/US pairs; strict Guardrails §4.2 on number/tense/digits)
  const acceptedAnswers = (q as V8AcademicListeningQuestion & { acceptedAnswers?: string[] })
    .acceptedAnswers;
  const graded = gradeEnglishInput(clean, {
    expected: q.answer,
    acceptedAnswers,
    mode: 'slot',
  });
  return {
    correct: graded.isCorrect,
    expectedDisplay: q.answer.trim(),
  };
}

/**
 * V8.2 IELTS Academic Listening Part 3/4 Coherent Passage Workshop (§5.2 / §9 Phase 3):
 * - Strictly separates 「考场盲听」 (blind exam mode: zero transcript, zero hints, zero AI tutor)
 *   from 「四步精听复盘」 (0.8x/1.0x/1.2x sprite playback, single-turn loop, opt-in transcript with
 *   Word Passport lookup, distractor breakdown & post-submit ContextualTutorDrawer `ielts_review`).
 */
export const AcademicListeningPanel: React.FC<AcademicListeningPanelProps> = ({
  useSoftKeyboard = false,
  onNotify,
}) => {
  const [pack, setPack] = useState<V8AcademicListeningPack | null>(null);
  const [loading, setLoading] = useState(true);
  const [partFilter, setPartFilter] = useState<'all' | 'part3' | 'part4'>('all');
  const [activePassage, setActivePassage] = useState<V8AcademicListeningPassage | null>(null);

  // Per-passage player state
  const [sessionSeed, setSessionSeed] = useState<number>(() => Date.now());
  const [spriteMeta, setSpriteMeta] = useState<LessonAudioSpriteMeta | null>(null);
  const [playing, setPlaying] = useState(false);
  const [activeCueId, setActiveCueId] = useState<string | null>(null);
  const [rate, setRate] = useState<0.8 | 1.0 | 1.2>(1.0);
  const [loopTurn, setLoopTurn] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [expandedReviewQ, setExpandedReviewQ] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void loadV8AcademicListening()
      .then((p) => {
        if (alive) setPack(p);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      stopSpriteAudio();
      stopAllAudio();
    };
  }, []);

  useEffect(() => {
    stopSpriteAudio();
    stopAllAudio();
    setPlaying(false);
    setActiveCueId(null);
    setAnswers({});
    setSubmitted(false);
    setShowTranscript(false);
    setExpandedReviewQ(null);
    setRate(1.0);
    setLoopTurn(false);
    setSessionSeed(Date.now());

    if (!activePassage) {
      setSpriteMeta(null);
      return;
    }
    let alive = true;
    void loadLessonAudioSprite(
      activePassage.spriteLessonId,
      activePassage.spriteStageId || 'v8'
    ).then((meta) => {
      if (alive) setSpriteMeta(meta);
    });
    return () => {
      alive = false;
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [activePassage?.passageId]);

  const filteredPassages = useMemo(() => {
    if (!pack) return [];
    if (partFilter === 'all') return pack.passages;
    return pack.passages.filter((p) => p.part === partFilter);
  }, [pack, partFilter]);

  const answeredCount = useMemo(() => {
    if (!activePassage) return 0;
    return activePassage.questions.filter((q) => (answers[q.questionId] || '').trim().length > 0).length;
  }, [activePassage, answers]);

  const gradedResults = useMemo(() => {
    if (!activePassage || !submitted) return null;
    const map: Record<string, { correct: boolean; expectedDisplay: string }> = {};
    let right = 0;
    for (const q of activePassage.questions) {
      const r = gradeAcademicListeningQuestion(q, answers[q.questionId] || '', sessionSeed);
      map[q.questionId] = r;
      if (r.correct) right++;
    }
    return { map, right, total: activePassage.questions.length };
  }, [activePassage, answers, sessionSeed, submitted]);

  const handleStopAudio = () => {
    stopSpriteAudio();
    stopAllAudio();
    setPlaying(false);
    setActiveCueId(null);
  };

  const handlePlayAll = async (overrideRate?: number) => {
    if (!activePassage) return;
    const playRate = overrideRate ?? (submitted ? rate : 1.0);
    if (spriteMeta && spriteMeta.cues.length > 0) {
      setPlaying(true);
      const ok = await playSpriteCueRange({
        meta: spriteMeta,
        cues: spriteMeta.cues,
        rate: playRate,
        loop: false,
        onActiveCue: (cid) => setActiveCueId(cid),
        onEnd: () => {
          setPlaying(false);
          setActiveCueId(null);
        },
      });
      if (ok) return;
    }
    setPlaying(true);
    const fullText = activePassage.script.map((t) => t.text).join(' ');
    playPronunciation({
      text: fullText,
      rate: playRate,
      accent: 'en-GB',
      onEnd: () => setPlaying(false),
    });
  };

  const handlePlayTurn = async (turnIndex: number) => {
    if (!activePassage) return;
    const turn = activePassage.script[turnIndex];
    if (!turn) return;
    if (spriteMeta) {
      const turnCues = spriteMeta.cues.filter((c) => c.turnIndex === turnIndex);
      if (turnCues.length > 0) {
        setPlaying(true);
        const ok = await playSpriteCueRange({
          meta: spriteMeta,
          cues: turnCues,
          rate,
          loop: loopTurn,
          onActiveCue: (cid) => setActiveCueId(cid),
          onEnd: () => {
            if (!loopTurn) {
              setPlaying(false);
              setActiveCueId(null);
            }
          },
        });
        if (ok) return;
      }
    }
    setPlaying(true);
    playPronunciation({
      text: turn.text,
      rate,
      accent: 'en-GB',
      onEnd: () => setPlaying(false),
    });
  };

  const handleSubmit = async () => {
    if (!activePassage || submitted) return;
    handleStopAudio();
    setSubmitted(true);

    let right = 0;
    for (const q of activePassage.questions) {
      const res = gradeAcademicListeningQuestion(q, answers[q.questionId] || '', sessionSeed);
      if (res.correct) {
        right++;
      } else {
        try {
          await recordMistakeEvent({
            module: 'listening',
            itemId: q.questionId,
            target: res.expectedDisplay,
            userInput: (answers[q.questionId] || '').trim() || '(未填)',
            errorTags: [q.errorTag],
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        } catch {
          // Non-blocking mistake log per Guardrails §2.4
        }
      }
    }
    try {
      await recordPracticeActivity({ field: 'listeningCount', delta: activePassage.questions.length });
    } catch {
      // Non-blocking
    }
    if (right === activePassage.questions.length) {
      playSuccessDing();
      onNotify(`🎉 无字幕听题全对（${right}/${activePassage.questions.length}）！现已解锁四步精听复盘。`);
    } else {
      playErrorThud();
      onNotify(
        `已交卷：${right}/${activePassage.questions.length} 题正确，已解锁四步精听（变速/单句循环/原文/AI 讲解）！`
      );
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        正在加载雅思听力 Part 3/4 学术语段库...
      </div>
    );
  }

  if (!pack || pack.passages.length === 0) {
    return (
      <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
        学术听力语段库尚未加载，请刷新页面重试。
      </div>
    );
  }

  // ==================== VIEW 1: PASSAGE DIRECTORY ====================
  if (!activePassage) {
    return (
      <div data-academic-listening-dir="true" className="space-y-4">
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <Headphones className="w-4 h-4 text-blue-600" />
              <span>雅思听力 Part 3 / Part 4 连贯学术语段精听（{pack.totalPassages} 段 · {pack.totalQuestions} 题）</span>
            </div>
            <p className="text-slate-500">
              严格区隔「无字幕做题（隐藏原文与提示）」与「四步精听复盘（0.8x/1.0x/1.2x 变速 · 单句循环 · 错因解析 · AI 讲解）」。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
              {pack.synthesisLabel}
            </span>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 font-bold">
              {(
                [
                  { id: 'all', label: `全部 (${pack.totalPassages})` },
                  { id: 'part3', label: `Part 3 讨论 (${pack.part3Count})` },
                  { id: 'part4', label: `Part 4 独白 (${pack.part4Count})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPartFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg ${
                    partFilter === f.id ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          {filteredPassages.map((p) => (
            <div
              key={p.passageId}
              className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono font-extrabold text-[11px] ${
                      p.part === 'part3'
                        ? 'bg-violet-600/12 text-violet-700 dark:text-violet-300'
                        : 'bg-blue-600/12 text-blue-700 dark:text-blue-300'
                    }`}
                  >
                    {p.part === 'part3' ? 'PART 3 双人讨论' : 'PART 4 学术独白'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold text-[11px]">
                    {formatUnifiedTopicLabel(p.topicTag)}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px]">
                    {p.synthesisLabel}
                  </span>
                </div>
                <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {p.title}
                </div>
                <p className="text-slate-500 leading-relaxed">{p.subtitle}</p>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-slate-400">
                  {p.wordCount} 词 · {p.questions.length} 题 · 约 {p.recommendedMinutes} 分钟
                </span>
                <button
                  type="button"
                  onClick={() => setActivePassage(p)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold"
                >
                  开始无字幕听题 →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: BLIND EXAM -> 4-STEP INTENSIVE REVIEW ====================
  return (
    <div
      data-academic-listening-player={submitted ? 'review' : 'blind'}
      data-lookup-source={`雅思听力 · ${activePassage.part.toUpperCase()}`}
      className="space-y-4"
    >
      {/* Top Bar: Mode Banner + Audio Controls */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                handleStopAudio();
                setActivePassage(null);
              }}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回语段列表</span>
            </button>
            <span
              className={`px-2.5 py-0.5 rounded-full font-extrabold text-[11px] ${
                submitted
                  ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  : 'bg-blue-600/12 text-blue-700 dark:text-blue-300'
              }`}
            >
              {submitted ? '🔬 四步精听复盘模式' : '🎧 无字幕听题模式'}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 text-[11px] font-semibold">
              {activePassage.synthesisLabel}
            </span>
          </div>
          <div className="font-mono font-bold text-slate-500">
            作答进度：{answeredCount} / {activePassage.questions.length}
          </div>
        </div>

        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            {activePassage.title}
          </h3>
          <p className="text-slate-500 mt-0.5">{activePassage.subtitle}</p>
        </div>

        {/* Audio Bar */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {playing ? (
              <button
                type="button"
                onClick={handleStopAudio}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold inline-flex items-center gap-1.5"
              >
                <Square className="w-3.5 h-3.5" />
                <span>停止播放</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handlePlayAll()}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold inline-flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{submitted ? '完整重听语段' : '播放完整考场音频 (1.0x)'}</span>
              </button>
            )}

            {/* Intensive Review Controls ONLY unlocked after submission */}
            {submitted && (
              <>
                <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 font-mono font-bold">
                  {([0.8, 1.0, 1.2] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRate(r)}
                      className={`px-2 py-1 rounded-md ${
                        rate === r ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                      }`}
                    >
                      {r.toFixed(1)}x
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setLoopTurn((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-lg border font-bold inline-flex items-center gap-1 ${
                    loopTurn
                      ? 'border-blue-600 bg-blue-600/12 text-blue-700 dark:text-blue-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>{loopTurn ? '单句循环：开' : '单句循环：关'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold inline-flex items-center gap-1"
                >
                  {showTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showTranscript ? '隐藏听力原文' : '展开逐句精听原文'}</span>
                </button>
              </>
            )}
          </div>

          {submitted && (
            <button
              type="button"
              onClick={() => {
                handleStopAudio();
                setAnswers({});
                setSubmitted(false);
                setShowTranscript(false);
                setExpandedReviewQ(null);
                setSessionSeed(Date.now());
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-bold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置再听一遍</span>
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${Math.round((answeredCount / activePassage.questions.length) * 100)}%` }}
          />
        </div>
      </div>

      {/* Post-Submit Interactive Transcript (STRICTLY unreachable during blind exam mode!) */}
      {submitted && showTranscript && (
        <div
          data-academic-listening-transcript="true"
          className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-xs sm:text-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold">
              📜 逐句精听原文（点左侧喇叭单句精听/循环，点任意单词即可查词并保存原句到复习本）
            </span>
            <span className="text-slate-400">共 {activePassage.script.length} 轮</span>
          </div>
          <div className="space-y-2">
            {activePassage.script.map((turn, tIdx) => {
              const spkInfo = activePassage.speakers.find((s) => s.id === turn.speaker);
              const isTurnActive =
                activeCueId !== null &&
                spriteMeta?.cues.some((c) => c.cueId === activeCueId && c.turnIndex === tIdx);
              return (
                <div
                  key={turn.turnId}
                  className={`p-3 rounded-xl border flex items-start gap-2.5 transition ${
                    isTurnActive
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
                      : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handlePlayTurn(tIdx)}
                    title={`精听第 ${tIdx + 1} 段`}
                    className="mt-0.5 p-1.5 rounded-lg bg-blue-600/12 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white transition shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-1 flex-1 leading-relaxed">
                    <div className="text-[11px] font-bold text-slate-500">
                      #{tIdx + 1} · {spkInfo ? spkInfo.role : turn.speaker}
                    </div>
                    <div className="text-slate-800 dark:text-slate-100">
                      <LookupText
                        text={turn.text}
                        sourceLabel={`雅思听力 · ${activePassage.part.toUpperCase()}`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Score Banner after Submission */}
      {submitted && gradedResults && (
        <div className="p-4 rounded-2xl border border-emerald-500/35 bg-emerald-50/60 dark:bg-emerald-950/20 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
            🎯 本篇成绩：{gradedResults.right} / {gradedResults.total} 题正确（四步精听：1. 核对答案 → 2. 0.8x 听定位句 → 3. 核对干扰选项 → 4. 展开原文查词记生词）
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-3">
        {activePassage.questions.map((q, qIdx) => {
          const outcome = gradedResults?.map[q.questionId];
          const preparedMcq =
            q.qType === 'mcq' && q.options
              ? shuffleOptions(q.options, Number(q.answer), `${sessionSeed}:${q.questionId}`)
              : null;

          return (
            <div
              key={q.questionId}
              className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs sm:text-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="font-bold text-slate-900 dark:text-white leading-relaxed">
                  <span className="inline-block px-2 py-0.5 mr-2 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs text-slate-600 dark:text-slate-300">
                    Q{qIdx + 1} / {activePassage.questions.length}
                  </span>
                  {q.qType === 'gap_completion' && (
                    <span className="inline-block px-2 py-0.5 mr-2 rounded bg-amber-500/12 text-amber-800 dark:text-amber-300 font-mono text-[11px]">
                      ONE WORD ONLY
                    </span>
                  )}
                  <span>{q.prompt}</span>
                </div>
                {submitted && outcome && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold shrink-0 ${
                      outcome.correct
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {outcome.correct ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    <span>{outcome.correct ? '答对' : `正解：${outcome.expectedDisplay}`}</span>
                  </span>
                )}
              </div>

              {q.qType === 'mcq' && preparedMcq ? (
                <div className="space-y-2">
                  {preparedMcq.options.map((optText, dispIdx) => {
                    const chosen = answers[q.questionId] === String(dispIdx);
                    const isRightOpt = dispIdx === preparedMcq.correctIndex;
                    let cls =
                      'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-blue-500';
                    if (submitted) {
                      if (isRightOpt) {
                        cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200 font-bold';
                      } else if (chosen) {
                        cls = 'border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-300';
                      }
                    } else if (chosen) {
                      cls = 'border-2 border-blue-600 bg-blue-600/10 text-blue-900 dark:text-blue-200 font-bold';
                    }

                    return (
                      <button
                        key={dispIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => {
                          playKeyClick();
                          setAnswers((prev) => ({ ...prev, [q.questionId]: String(dispIdx) }));
                        }}
                        className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition ${cls}`}
                      >
                        <span className="font-mono font-extrabold mr-2">
                          {String.fromCharCode(65 + dispIdx)}.
                        </span>
                        <span>{optText}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    disabled={submitted}
                    value={answers[q.questionId] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.questionId]: e.target.value }))
                    }
                    placeholder="听音输入单个英文原词..."
                    aria-label={`第 ${qIdx + 1} 题填空`}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm w-full sm:w-72 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              {/* Post-Submit Breakdown & ContextualTutorDrawer (STRICTLY hidden during blind exam!) */}
              {submitted && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void handlePlayTurn(q.evidenceTurnIndex)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600/12 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white font-bold inline-flex items-center gap-1.5 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>精听证据原句（Turn #{q.evidenceTurnIndex + 1} · {rate.toFixed(1)}x）</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedReviewQ((cur) => (cur === q.questionId ? null : q.questionId))
                      }
                      className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
                    >
                      {expandedReviewQ === q.questionId ? '收起详细解析' : '查看干扰解析与 AI 讲解'}
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <div>
                      <span className="font-extrabold text-slate-700 dark:text-slate-200">证据原句：</span>
                      <span className="italic text-slate-700 dark:text-slate-300">
                        “<LookupText text={q.evidenceQuote} sourceLabel={`雅思听力 · ${activePassage.part.toUpperCase()}`} />”
                      </span>
                    </div>
                    <div className="text-amber-800 dark:text-amber-300">
                      <strong>⚠️ 干扰陷阱：</strong>
                      {q.distractorNoteZh}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      <strong>解析：</strong>
                      {q.explanationZh}
                    </div>
                  </div>

                  {expandedReviewQ === q.questionId && (
                    <ContextualTutorDrawer
                      scene="ielts_review"
                      contextId={`${activePassage.passageId}_${q.questionId}`}
                      title={`雅思听力 ${activePassage.part.toUpperCase()} · Q${qIdx + 1} 复盘`}
                      content={`${q.prompt}\n证据原句：${q.evidenceQuote}`}
                      exampleSentence={q.evidenceQuote}
                      userAnswer={answers[q.questionId] || '未作答'}
                      officialExplanation={`${q.distractorNoteZh} ${q.explanationZh}`}
                      staticGuide={q.tutorGuide}
                      onNotify={onNotify}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Bar */}
      {!submitted && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => void handleSubmit()}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold shadow-sm"
          >
            提交答卷并进入四步精听复盘（已答 {answeredCount}/{activePassage.questions.length}）
          </button>
        </div>
      )}
    </div>
  );
};
