import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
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
      onNotify(`无字幕听题全对（${right}/${activePassage.questions.length}）！现已解锁四步精听复盘。`);
    } else {
      playErrorThud();
      onNotify(
        `已交卷：${right}/${activePassage.questions.length} 题正确，已解锁四步精听（变速/单句循环/原文/AI 讲解）！`
      );
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
        正在加载雅思听力 Part 3/4 学术语段库...
      </div>
    );
  }

  if (!pack || pack.passages.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
        学术听力语段库尚未加载，请刷新页面重试。
      </div>
    );
  }

  // ==================== VIEW 1: PASSAGE DIRECTORY ====================
  if (!activePassage) {
    return (
      <div data-academic-listening-dir="true" className="space-y-4">
        <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <Headphones
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span>
                雅思听力 Part 3 / Part 4 连贯学术语段精听（{pack.totalPassages} 段 · {pack.totalQuestions} 题）
              </span>
            </div>
            <p className="text-[var(--ink-secondary)]">
              严格区隔「无字幕做题（隐藏原文与提示）」与「四步精听复盘（0.8x/1.0x/1.2x 变速 · 单句循环 · 错因解析 · AI 讲解）」。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
              {pack.synthesisLabel}
            </span>
            <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 font-medium">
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
                  className={`px-2.5 py-1 rounded-md transition ${
                    partFilter === f.id
                      ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {filteredPassages.map((p) => (
            <div
              key={p.passageId}
              className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] font-mono font-medium text-xs">
                    {p.part === 'part3' ? 'PART 3 双人讨论' : 'PART 4 学术独白'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
                    {formatUnifiedTopicLabel(p.topicTag)}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] text-xs">
                    {p.synthesisLabel}
                  </span>
                </div>
                <div className="font-editorial-serif text-[17px] font-semibold text-[var(--ink-primary)] leading-snug">
                  {p.title}
                </div>
                <p className="text-[var(--ink-secondary)] leading-relaxed">{p.subtitle}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-hairline)]">
                <span className="font-mono text-[var(--ink-muted)] tabular-nums">
                  {p.wordCount} 词 · {p.questions.length} 题 · 约 {p.recommendedMinutes} 分钟
                </span>
                <button
                  type="button"
                  onClick={() => setActivePassage(p)}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                >
                  <span>开始无字幕听题</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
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
      className="max-w-4xl mx-auto space-y-4"
    >
      {/* Static Passage Header Card */}
      <div className="surface-card rounded-2xl p-4 sm:p-6 space-y-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                handleStopAudio();
                setActivePassage(null);
              }}
              className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>返回语段列表</span>
            </button>
            <span
              className={`px-2.5 py-1 rounded-md font-medium text-xs inline-flex items-center gap-1.5 ${
                submitted
                  ? 'bg-[var(--surface-inset)] text-[var(--status-success)]'
                  : 'bg-[var(--surface-inset)] text-[var(--brand-text)]'
              }`}
            >
              {submitted ? (
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              ) : (
                <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              )}
              <span>{submitted ? '四步精听复盘模式' : '无字幕听题模式'}</span>
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] text-xs font-medium">
              {activePassage.synthesisLabel}
            </span>
          </div>
          <div className="font-mono font-medium text-[var(--ink-secondary)] tabular-nums">
            作答进度：{answeredCount} / {activePassage.questions.length}
          </div>
        </div>

        <div>
          <h3 className="font-editorial-serif text-lg sm:text-xl font-semibold text-[var(--ink-primary)]">
            {activePassage.title}
          </h3>
          <p className="text-[var(--ink-secondary)] mt-0.5">{activePassage.subtitle}</p>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${Math.round((answeredCount / activePassage.questions.length) * 100)}%` }}
          />
        </div>
      </div>

      {/* Compact Sticky Audio Transport Bar (<=52px on mobile) */}
      <div className="sticky top-2 z-20 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)]/92 backdrop-blur-md px-3 py-1.5 shadow-[var(--shadow-card)] flex items-center justify-between gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden text-xs">
        <div className="flex items-center gap-2 shrink-0">
          {playing ? (
            <button
              type="button"
              onClick={handleStopAudio}
              className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--status-danger)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Square className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>停止播放</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handlePlayAll()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Play className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{submitted ? '完整重听语段' : '播放完整考场音频 (1.0x)'}</span>
            </button>
          )}

          {/* Intensive Review Controls ONLY unlocked after submission */}
          {submitted && (
            <>
              <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-0.5 font-mono font-medium tabular-nums shrink-0">
                {([0.8, 1.0, 1.2] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRate(r)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md transition-colors ${
                      rate === r
                        ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {r.toFixed(1)}x
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLoopTurn((v) => !v)}
                className={`min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                  loopTurn
                    ? 'bg-[var(--brand-subtle)] border border-[var(--brand-text)] text-[var(--brand-text)]'
                    : 'btn-editorial-secondary'
                }`}
              >
                <Repeat className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>{loopTurn ? '单句循环：开' : '单句循环：关'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 shrink-0"
              >
                {showTranscript ? (
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
                <span>{showTranscript ? '隐藏听力原文' : '展开逐句精听原文'}</span>
              </button>
            </>
          )}
        </div>

        {submitted ? (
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
            className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>重置再听一遍</span>
          </button>
        ) : (
          <span className="font-mono tabular-nums text-[var(--ink-muted)] shrink-0">
            {answeredCount}/{activePassage.questions.length}
          </span>
        )}
      </div>

      {/* Post-Submit Interactive Transcript (STRICTLY unreachable during blind exam mode!) */}
      {submitted && showTranscript && (
        <div
          data-academic-listening-transcript="true"
          className="surface-card rounded-2xl p-5 sm:p-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)] text-xs">
            <span className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
              <FileText
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span>
                逐句精听原文（点左侧喇叭单句精听/循环，点任意单词即可查词并保存原句到复习本）
              </span>
            </span>
            <span className="text-[var(--ink-muted)] font-mono tabular-nums">
              共 {activePassage.script.length} 轮
            </span>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {activePassage.script.map((turn, tIdx) => {
              const spkInfo = activePassage.speakers.find((s) => s.id === turn.speaker);
              const isTurnActive =
                activeCueId !== null &&
                spriteMeta?.cues.some((c) => c.cueId === activeCueId && c.turnIndex === tIdx);
              return (
                <div
                  key={turn.turnId}
                  className={`py-3.5 first:pt-1 last:pb-1 flex items-start gap-3 transition ${
                    isTurnActive
                      ? 'border-l-2 border-l-[var(--brand-text)] bg-[var(--brand-subtle)] pl-3 rounded-r-[10px]'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handlePlayTurn(tIdx)}
                    aria-label={`精听第 ${tIdx + 1} 段`}
                    title={`精听第 ${tIdx + 1} 段`}
                    className="mt-0.5 p-2 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-primary)] text-[var(--brand-text)] hover:text-white transition shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                  <div className="space-y-1 flex-1">
                    <div className="text-xs font-mono font-medium text-[var(--ink-muted)]">
                      #{tIdx + 1} · {spkInfo ? spkInfo.role : turn.speaker}
                    </div>
                    <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.72] text-[var(--ink-primary)]">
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
        <div className="surface-card rounded-2xl px-5 py-4 border-l-2 border-l-[var(--status-success)] flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="font-medium text-[var(--ink-primary)] inline-flex items-center gap-2">
            <Award
              className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
              aria-hidden="true"
            />
            <span>
              本篇成绩：{gradedResults.right} / {gradedResults.total} 题正确（四步精听：1. 核对答案 → 2. 0.8x 听定位句 → 3. 核对干扰选项 → 4. 展开原文查词记生词）
            </span>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div
        data-no-context-ai={!submitted ? 'true' : undefined}
        className="space-y-4"
      >
        {activePassage.questions.map((q, qIdx) => {
          const outcome = gradedResults?.map[q.questionId];
          const preparedMcq =
            q.qType === 'mcq' && q.options
              ? shuffleOptions(q.options, Number(q.answer), `${sessionSeed}:${q.questionId}`)
              : null;

          return (
            <div
              key={q.questionId}
              className="scroll-mt-20 surface-card rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.65] text-[var(--ink-primary)]">
                  <span className="inline-block px-2 py-0.5 mr-2 rounded-md bg-[var(--surface-inset)] font-sans font-mono text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                    Q{qIdx + 1} / {activePassage.questions.length}
                  </span>
                  {q.qType === 'gap_completion' && (
                    <span className="inline-block px-2 py-0.5 mr-2 rounded-md bg-[var(--surface-inset)] text-[var(--status-warning)] font-sans font-mono text-xs font-medium">
                      ONE WORD ONLY
                    </span>
                  )}
                  <LookupText
                    text={q.prompt}
                    sourceLabel={`雅思听力 · ${activePassage.part.toUpperCase()}`}
                  />
                </div>
                {submitted && outcome && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium shrink-0 ${
                      outcome.correct
                        ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                        : 'bg-[var(--status-danger)]/12 text-[var(--status-danger)]'
                    }`}
                  >
                    {outcome.correct ? (
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                    <span>{outcome.correct ? '答对' : `正解：${outcome.expectedDisplay}`}</span>
                  </span>
                )}
              </div>

              {q.qType === 'mcq' && preparedMcq ? (
                <div className="space-y-2.5">
                  {preparedMcq.options.map((optText, dispIdx) => {
                    const chosen = answers[q.questionId] === String(dispIdx);
                    const isRightOpt = dispIdx === preparedMcq.correctIndex;
                    let cls =
                      'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/50 text-[var(--ink-primary)]';
                    let keycapCls = 'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
                    if (submitted) {
                      if (isRightOpt) {
                        cls =
                          'border-[var(--status-success)]/60 bg-[var(--status-success)]/[0.06] text-[var(--ink-primary)] font-medium';
                        keycapCls = 'bg-[var(--status-success)]/15 text-[var(--status-success)]';
                      } else if (chosen) {
                        cls =
                          'border-[var(--status-danger)]/60 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                        keycapCls = 'bg-[var(--status-danger)]/15 text-[var(--status-danger)]';
                      }
                    } else if (chosen) {
                      cls =
                        'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--brand-primary)] text-white';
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
                        className={`w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-left flex items-start gap-3 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${cls}`}
                      >
                        <span
                          className={`mt-0.5 w-6 h-6 rounded-md font-sans font-mono text-xs font-medium inline-flex items-center justify-center shrink-0 ${keycapCls}`}
                        >
                          {String.fromCharCode(65 + dispIdx)}
                          <span className="sr-only">. </span>
                        </span>
                        <span className="font-editorial-serif text-[15px] sm:text-[16px] leading-[1.6]">
                          <LookupText
                            text={optText}
                            sourceLabel={`雅思听力 · ${activePassage.part.toUpperCase()}`}
                          />
                        </span>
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
                    className="min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-[16px] text-[var(--ink-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--ink-muted)] w-full sm:w-80 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                  />
                </div>
              )}

              {/* Post-Submit Breakdown & ContextualTutorDrawer (STRICTLY hidden during blind exam!) */}
              {submitted && (
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void handlePlayTurn(q.evidenceTurnIndex)}
                      className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>
                        精听证据原句（Turn #{q.evidenceTurnIndex + 1} · {rate.toFixed(1)}x）
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedReviewQ((cur) => (cur === q.questionId ? null : q.questionId))
                      }
                      className="text-[var(--brand-text)] font-medium hover:underline"
                    >
                      {expandedReviewQ === q.questionId ? '收起详细解析' : '查看干扰解析与 AI 讲解'}
                    </button>
                  </div>

                  <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2 text-sm leading-relaxed">
                    <div>
                      <span className="font-semibold text-[var(--ink-primary)]">证据原句：</span>
                      <span className="font-editorial-serif italic text-[16px] text-[var(--ink-primary)]">
                        “
                        <LookupText
                          text={q.evidenceQuote}
                          sourceLabel={`雅思听力 · ${activePassage.part.toUpperCase()}`}
                        />
                        ”
                      </span>
                    </div>
                    <div className="text-[var(--status-warning)] flex items-start gap-1.5">
                      <AlertTriangle
                        className="w-4 h-4 stroke-[1.75] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <div>
                        <strong className="font-semibold">干扰陷阱：</strong>
                        <span>{q.distractorNoteZh}</span>
                      </div>
                    </div>
                    <div className="text-[var(--ink-secondary)]">
                      <strong className="font-semibold text-[var(--ink-primary)]">解析：</strong>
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
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition active:scale-[0.99]"
          >
            提交答卷并进入四步精听复盘（已答 {answeredCount}/{activePassage.questions.length}）
          </button>
        </div>
      )}
    </div>
  );
};
