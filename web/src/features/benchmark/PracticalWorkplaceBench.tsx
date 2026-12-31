import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  BookPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Link2,
  MessageSquare,
  Mic,
  Pin,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { AiEngineBadge } from '../../components/AiEngineBadge';
import {
  HydraulicCollapse,
  LiquidMorphBox,
  OpticalClipTabs,
  useLazyModalMount,
} from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  db,
  generateUuidV7,
  nextMonotonicTimestamp,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { sanitizeSvgMarkup } from '../../engine/sanitizeSvg';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import {
  checkSentenceGrammarRedlines,
  computeWordMinimalDiff,
} from '../../engine/sentenceBuilderEngine';
import { shuffleOptions, type ShuffledOptionsResult } from '../../engine/shuffle';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import {
  loadLessonAudioSprite,
  playSpriteCueRange,
  stopSpriteAudio,
  type LessonAudioSpriteMeta,
  type SpriteCue,
} from '../../engine/spriteAudio';
import { useAudioRecorder } from '../../engine/useAudioRecorder';
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../../engine/quizKeyboard';
import { countWritingWords } from '../../engine/writingCheck';
import { useAiCapabilityStatus } from '../../hooks/useAiCapabilityStatus';
import {
  aiGateway,
  syncAiGatewayTransportWithAuth,
  TutorFallbackRequiredError,
  type AiSpeakingEvalResult,
  type AiWritingEvalResult,
} from '../../services/aiGateway';
import { getTrackDescriptor } from '../../tracks/registry';
import type {
  BaseCefrLevel,
  ErrorTag,
  LocalAcousticVadMetrics,
  SpeakingTakeRecord,
  WritingDraftRecord,
} from '../../types/pack';
import type {
  NonIeltsTrackId,
  TrackListeningPassage,
  TrackListeningQuestion,
  TrackSpeakingPrompt,
  TrackWritingPrompt,
  V8TrackBenchmarkPack,
} from '../../types/v8';
import { saveSpeakingTakeWithRetention } from '../speaking/speakingTimer';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export interface PracticalWorkplaceBenchProps {
  trackId: NonIeltsTrackId;
  skill: 'listening' | 'writing' | 'speaking';
  pack: V8TrackBenchmarkPack;
  baseCefr?: BaseCefrLevel;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  useSoftKeyboard?: boolean;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}

const LISTENING_KIND_LABELS: Record<TrackListeningPassage['sectionKind'], string> = {
  short_news: '短篇新闻',
  long_conversation: '长对话',
  passage_listening: '短文听力',
  academic_lecture: '学术讲座',
  workplace_meeting: '多口音职场会议',
  daily_service: '生活服务沟通',
};

const WRITING_TASK_LABELS: Record<TrackWritingPrompt['taskType'], string> = {
  cet4_practical_letter: '四级应用文书信',
  cet4_outline_essay: '四级图表/提纲作文',
  cet6_commentary_essay: '六级哲理与现象评论',
  workplace_email: '跨部门职场邮件',
  project_postmortem: '无指责项目复盘简报',
};

const SPEAKING_TASK_LABELS: Record<TrackSpeakingPrompt['taskKind'], string> = {
  status_report_2min: '2 分钟工作进展汇报',
  scenario_response: '情景沟通应对',
  campus_topic_talk: '校园话题个人陈述',
};

export function gradeTrackListeningQuestion(
  q: TrackListeningQuestion,
  rawAnswer: string,
  attemptSeed: string
): { isCorrect: boolean; overWordLimit: boolean; userDisplay: string; expectedDisplay: string } {
  const clean = (rawAnswer || '').trim();
  if (q.qType === 'mcq' && q.options && q.options.length >= 2) {
    const origIdx = Number.parseInt(q.answer, 10);
    const shuf = shuffleOptions(q.options, origIdx, `${attemptSeed}:${q.questionId}`);
    const pickedIdx = clean === '' ? -1 : Number.parseInt(clean, 10);
    const isCorrect = pickedIdx === shuf.correctIndex;
    const expectedLetter = String.fromCharCode(65 + shuf.correctIndex);
    const expectedText = shuf.options[shuf.correctIndex] || q.options[origIdx] || '';
    const userDisplay =
      pickedIdx >= 0 && pickedIdx < shuf.options.length
        ? `${String.fromCharCode(65 + pickedIdx)}. ${shuf.options[pickedIdx]}`
        : '(未作答)';
    return {
      isCorrect,
      overWordLimit: false,
      userDisplay,
      expectedDisplay: `${expectedLetter}. ${expectedText}`,
    };
  }

  const maxWords = q.wordLimit || 2;
  const wc = countWritingWords(clean);
  if (wc > maxWords) {
    return {
      isCorrect: false,
      overWordLimit: true,
      userDisplay: clean || '(未作答)',
      expectedDisplay: q.answer.trim(),
    };
  }

  const graded = gradeEnglishInput(clean, {
    expected: q.answer,
    acceptedAnswers: q.acceptedAnswers,
    mode: 'slot',
  });
  return {
    isCorrect: graded.isCorrect,
    overWordLimit: false,
    userDisplay: clean || '(未作答)',
    expectedDisplay: q.answer.trim(),
  };
}

// ==================== 1. Multi-Track Sprite Listening Workbench ====================
const TrackListeningWorkbench: React.FC<{
  trackId: NonIeltsTrackId;
  passages: readonly TrackListeningPassage[];
  accent: 'en-GB' | 'en-US' | 'en-AU';
  useSoftKeyboard: boolean;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}> = ({ trackId, passages, accent, useSoftKeyboard, onOpenClinicAtom, onNotify }) => {
  const [selectedId, setSelectedId] = useState<string>(() => passages[0]?.passageId || '');
  const activePassage = useMemo(
    () => passages.find((p) => p.passageId === selectedId) || passages[0] || null,
    [passages, selectedId]
  );
  const activePassageIdx = useMemo(
    () => (activePassage ? passages.findIndex((p) => p.passageId === activePassage.passageId) : -1),
    [activePassage, passages]
  );
  const prevPassageIdxRef = useRef<number>(-1);
  const passageDirRef = useRef<1 | -1 | 0>(0);
  if (prevPassageIdxRef.current !== activePassageIdx) {
    passageDirRef.current =
      prevPassageIdxRef.current < 0 || activePassageIdx < 0
        ? 0
        : activePassageIdx > prevPassageIdxRef.current
          ? 1
          : -1;
    prevPassageIdxRef.current = activePassageIdx;
  }
  const passageDir = passageDirRef.current;

  const [attemptNum, setAttemptNum] = useState(1);
  const [spriteMeta, setSpriteMeta] = useState<LessonAudioSpriteMeta | null>(null);
  const [playing, setPlaying] = useState(false);
  const [activeCueId, setActiveCueId] = useState<string | null>(null);
  const [rate, setRate] = useState<0.8 | 1.0 | 1.2>(1.0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  // Strict Anti-Spoiler (Guardrails §1.1): transcript defaults to false and resets on passage switch!
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    stopSpriteAudio();
    stopAllAudio();
    setPlaying(false);
    setActiveCueId(null);
    setAnswers({});
    setActiveQuestionIdx(0);
    setSubmitted(false);
    setShowTranscript(false);
    setRate(1.0);
    setAttemptNum(1);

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

  const attemptSeed = activePassage ? `${activePassage.passageId}:try_${attemptNum}` : 'idle';

  const passageSpriteCues = useMemo<SpriteCue[]>(() => {
    if (!activePassage) return [];
    const cueIds = new Set(activePassage.cues.map((c) => c.cueId));
    if (spriteMeta) {
      const matched = spriteMeta.cues.filter((c) => cueIds.has(c.cueId));
      if (matched.length > 0) return matched;
    }
    return activePassage.cues.map((c, idx) => ({
      cueId: c.cueId,
      drillIndex: 0,
      drillKind: activePassage.sectionKind,
      turnIndex: idx,
      speaker: c.speaker,
      voice: c.voice,
      text: c.text,
      startSec: c.startSec,
      endSec: c.endSec,
      audioType: activePassage.audioType,
    }));
  }, [activePassage, spriteMeta]);

  const shuffledMap = useMemo(() => {
    const map = new Map<string, ShuffledOptionsResult>();
    if (!activePassage) return map;
    for (const q of activePassage.questions) {
      if (q.qType === 'mcq' && q.options && q.options.length >= 2) {
        map.set(
          q.questionId,
          shuffleOptions(
            q.options,
            Number.parseInt(q.answer, 10),
            `${attemptSeed}:${q.questionId}`
          )
        );
      }
    }
    return map;
  }, [activePassage, attemptSeed]);

  useEffect(() => {
    if (!activePassage || submitted) return;
    const totalQ = activePassage.questions.length;
    if (totalQ === 0) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isSafeQuizKeyEvent(e)) return;
      if (e.key === 'ArrowDown' || e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        setActiveQuestionIdx((prev) => Math.min(totalQ - 1, prev + 1));
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        setActiveQuestionIdx((prev) => Math.max(0, prev - 1));
        return;
      }
      const targetQ = activePassage.questions[activeQuestionIdx] || activePassage.questions[0];
      if (!targetQ || targetQ.qType !== 'mcq') return;
      const shuf = shuffledMap.get(targetQ.questionId);
      if (!shuf) return;
      const choiceIdx = matchChoiceKeyIndex(e.key, Math.min(4, shuf.options.length));
      if (choiceIdx >= 0) {
        e.preventDefault();
        setAnswers((prev) => ({ ...prev, [targetQ.questionId]: String(choiceIdx) }));
        setActiveQuestionIdx((prev) => (prev < totalQ - 1 ? prev + 1 : prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePassage, activeQuestionIdx, shuffledMap, submitted]);

  if (!activePassage) {
    return (
      <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
        当前标尺暂无听力实战篇目。
      </div>
    );
  }

  const track = getTrackDescriptor(trackId);
  const totalQuestions = activePassage.questions.length;
  const answeredCount = activePassage.questions.filter(
    (q) => (answers[q.questionId] || '').trim().length > 0
  ).length;
  const progressPct = Math.round((answeredCount / Math.max(1, totalQuestions)) * 100);

  const gradedQuestions = activePassage.questions.map((q) => {
    const graded = gradeTrackListeningQuestion(q, answers[q.questionId] || '', attemptSeed);
    const atomIds = track.mapErrorToFoundationAtoms(q.errorTag);
    return { q, ...graded, atomIds };
  });
  const correctCount = gradedQuestions.filter((g) => g.isCorrect).length;
  const accuracyPct = Math.round((correctCount / Math.max(1, totalQuestions)) * 100);

  const handleStopAudio = () => {
    stopSpriteAudio();
    stopAllAudio();
    setPlaying(false);
    setActiveCueId(null);
  };

  const handlePlayPassage = async (overrideRate?: number) => {
    const playRate = overrideRate ?? (submitted ? rate : 1.0);
    if (spriteMeta && passageSpriteCues.length > 0) {
      setPlaying(true);
      const ok = await playSpriteCueRange({
        meta: spriteMeta,
        cues: passageSpriteCues,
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
    playPronunciation({
      text: activePassage.cues.map((c) => c.text).join(' '),
      rate: playRate,
      accent,
      onEnd: () => setPlaying(false),
    });
  };

  const handlePlaySingleCue = async (cueId: string, fallbackText: string) => {
    if (!submitted) return;
    if (spriteMeta) {
      const targetCue = passageSpriteCues.find((c) => c.cueId === cueId);
      if (targetCue) {
        setPlaying(true);
        const ok = await playSpriteCueRange({
          meta: spriteMeta,
          cues: [targetCue],
          rate,
          loop: false,
          onActiveCue: (cid) => setActiveCueId(cid),
          onEnd: () => {
            setPlaying(false);
            setActiveCueId(null);
          },
        });
        if (ok) return;
      }
    }
    setPlaying(true);
    playPronunciation({
      text: fallbackText,
      rate,
      accent,
      onEnd: () => setPlaying(false),
    });
  };

  const handleSubmit = async () => {
    if (submitted) return;
    handleStopAudio();
    setSubmitted(true);

    if (accuracyPct >= 75) playMilestoneChord();
    else if (correctCount > 0) playSuccessDing();
    else playErrorThud();

    try {
      const now = Date.now();
      await db.examAttempts.put({
        attemptId: `attempt_${generateUuidV7(now)}`,
        trackId,
        skill: 'listening',
        itemId: activePassage.passageId,
        score: correctCount,
        maxScore: totalQuestions,
        answersJson: JSON.stringify(answers),
        createdAt: now,
        updatedAt: now,
      });
      await recordItemOutcome({
        itemId: activePassage.passageId,
        module: 'listening',
        chapterId: `${trackId}_${activePassage.sectionKind}`,
        isCorrect: accuracyPct >= 75,
      });
      await recordPracticeActivity({
        field: 'listeningCount',
        delta: 1,
        completedStepId: buildFlowStepId('listening'),
      });

      for (const item of gradedQuestions) {
        if (!item.isCorrect) {
          await recordMistakeEvent({
            trackId,
            module: 'listening',
            itemId: item.q.questionId,
            target: item.expectedDisplay,
            userInput: item.userDisplay,
            errorTags: [item.q.errorTag],
            atomIds: item.atomIds,
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
      }
    } catch {
      // Non-blocking persistence (Guardrails §2.4)
    }

    onNotify(
      `听力交卷完成：答对 ${correctCount} / ${totalQuestions}（${accuracyPct}%），现已解锁分角色精听原文与证据句重播！`
    );
  };

  const handleRetry = () => {
    handleStopAudio();
    setAttemptNum((n) => n + 1);
    setAnswers({});
    setActiveQuestionIdx(0);
    setSubmitted(false);
    setShowTranscript(false);
  };

  const handleNextPassage = () => {
    if (passages.length <= 1) return;
    const nextIdx = (Math.max(0, activePassageIdx) + 1) % passages.length;
    setSelectedId(passages[nextIdx].passageId);
  };

  return (
    <div
      data-track-listening-bench={trackId}
      data-passage-id={activePassage.passageId}
      data-submitted={submitted ? 'true' : 'false'}
      className="space-y-4 text-[14px]"
    >
      {passages.length > 1 && (
        <OpticalClipTabs
          variant="elevated-card"
          size="sm"
          ariaLabel="切换题目"
          items={passages.map((p, idx) => ({
            id: p.passageId,
            label: `${idx + 1}. ${LISTENING_KIND_LABELS[p.sectionKind]} · ${p.title}`,
            dataAttrs: { 'data-track-listening-passage-btn': p.passageId },
          }))}
          value={activePassage.passageId}
          onChange={(id) => setSelectedId(id)}
        />
      )}

      <LiquidMorphBox stageKey={activePassage.passageId} direction={passageDir}>
      <div className="space-y-4">

      <div className="surface-card rounded-2xl">
        <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {LISTENING_KIND_LABELS[activePassage.sectionKind]}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {formatUnifiedTopicLabel(activePassage.topicTag)}
            </span>
            <span className="text-[var(--ink-muted)]">{activePassage.synthesisLabel}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              data-listening-progress="true"
              className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums font-medium text-[var(--ink-primary)]"
            >
              进度 {answeredCount} / {totalQuestions}
            </span>
            {submitted && (
              <button
                type="button"
                data-track-listening-retry="true"
                onClick={handleRetry}
                className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>重听重做</span>
              </button>
            )}
          </div>
        </div>

        <div className="h-1 bg-[var(--surface-inset)] overflow-hidden">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Static Passage Title & Speakers Header */}
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
              {activePassage.title}
            </h3>
            <div className="text-xs text-[var(--ink-muted)]">
              {activePassage.subtitle} · 角色：
              {activePassage.speakers.map((s) => `${s.role}`).join(' / ')}
            </div>
          </div>

          {/* Sticky Translucent Audio Transport Bar */}
          <div className="sticky top-2 z-20 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)]/92 backdrop-blur-md px-3.5 py-2 shadow-[var(--shadow-card)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {playing ? (
                <button
                  type="button"
                  data-track-listening-stop="true"
                  onClick={handleStopAudio}
                  className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--status-danger)] text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Square className="w-3.5 h-3.5 fill-current stroke-[1.75]" aria-hidden="true" />
                  <span>停止播放</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-track-listening-play="true"
                  onClick={() => void handlePlayPassage()}
                  className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current stroke-[1.75]" aria-hidden="true" />
                  <span>{submitted ? '复盘重播全文' : '播放盲听录音'}</span>
                </button>
              )}

              {submitted && (
                <>
                  <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 text-xs font-mono font-medium">
                    {([0.8, 1.0, 1.2] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRate(r)}
                        className={`min-h-[38px] px-3 py-1 rounded-md transition-colors ${
                          rate === r
                            ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {r}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    data-toggle-listening-transcript="true"
                    onClick={() => setShowTranscript((v) => !v)}
                    className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
                  >
                    {showTranscript ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>收起听力原文</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>展开分角色精听原文</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>

            <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
              {submitted
                ? `得分 ${correctCount} / ${totalQuestions} (${accuracyPct}%)`
                : `已答 ${answeredCount} / ${totalQuestions}`}
            </span>
          </div>

          {/* Post-Submit Opt-in Multi-Speaker Transcript (NEVER rendered before submit!) */}
          <HydraulicCollapse
            open={Boolean(submitted && showTranscript)}
            itemKey={`${activePassage.passageId}:transcript`}
          >
            {submitted && (
              <div
                data-listening-transcript-panel="true"
                className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-3"
              >
                <div className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Headphones className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                  <span>分角色逐句精听原文（点击任意句单独回放）</span>
                </div>
                <div className="divide-y divide-[var(--border-hairline)]">
                  {activePassage.cues.map((cue) => {
                    const speakerMeta = activePassage.speakers.find((s) => s.id === cue.speaker);
                    const isActive = activeCueId === cue.cueId;
                    return (
                      <div
                        key={cue.cueId}
                        className={`py-3 first:pt-1 last:pb-0 flex items-start justify-between gap-3 transition-colors ${
                          isActive ? 'bg-[var(--brand-subtle)] px-3 -mx-3 rounded-[10px]' : ''
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="font-mono text-xs font-medium text-[var(--brand-text)]">
                            {speakerMeta ? speakerMeta.role : cue.speaker} ({cue.startSec.toFixed(1)}s–
                            {cue.endSec.toFixed(1)}s)
                          </div>
                          <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)] leading-[1.7]">
                            <LookupText text={cue.text} />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handlePlaySingleCue(cue.cueId, cue.text)}
                          className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] shrink-0 text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>单句</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </HydraulicCollapse>

          {/* De-Boxed Questions List */}
          <div
            data-no-context-ai={!submitted ? 'true' : undefined}
            className="divide-y divide-[var(--border-hairline)]"
          >
            {gradedQuestions.map(({ q, isCorrect, overWordLimit, expectedDisplay, atomIds }, idx) => {
              const shuf = shuffledMap.get(q.questionId);
              const curVal = answers[q.questionId] || '';
              const isFocusedQ = !submitted && activeQuestionIdx === idx;
              return (
                <div
                  key={q.questionId}
                  data-listening-question={q.questionId}
                  onClick={() => setActiveQuestionIdx(idx)}
                  className={`scroll-mt-20 py-5 first:pt-0 last:pb-0 space-y-3 transition-colors ${
                    isFocusedQ
                      ? 'border-l-2 border-l-[var(--brand-primary)] pl-3.5 -ml-3.5'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums font-medium text-[var(--ink-secondary)]">
                        Q{idx + 1} / {totalQuestions}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
                        {q.qType === 'gap_completion'
                          ? `关键信息补全（限 ≤ ${q.wordLimit || 1} 词）`
                          : '四选一单选'}
                      </span>
                    </div>

                    {submitted && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isCorrect
                            ? 'text-[var(--status-success)]'
                            : 'text-[var(--status-danger)]'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        )}
                        <span>{isCorrect ? '正确' : '失分'}</span>
                      </span>
                    )}
                  </div>

                  <div className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.65]">
                    <LookupText text={q.prompt} />
                  </div>

                  {q.qType === 'mcq' && shuf ? (
                    <div className="space-y-2">
                      {shuf.options.map((optText, oIdx) => {
                        const letter = String.fromCharCode(65 + oIdx);
                        const selected = curVal === String(oIdx);
                        const isAnswerOpt = submitted && oIdx === shuf.correctIndex;
                        let rowCls =
                          'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
                        if (submitted) {
                          if (isAnswerOpt) {
                            rowCls =
                              'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                          } else if (selected) {
                            rowCls =
                              'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                          }
                        } else if (selected) {
                          rowCls =
                            'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            data-listening-mcq-opt={`${q.questionId}:${oIdx}`}
                            disabled={submitted}
                            onFocus={() => setActiveQuestionIdx(idx)}
                            onClick={() => {
                              setActiveQuestionIdx(idx);
                              setAnswers((prev) => ({ ...prev, [q.questionId]: String(oIdx) }));
                            }}
                            className={`press-soft w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] flex items-start gap-3 ${rowCls}`}
                          >
                            <span className="mt-0.5 w-6 h-6 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] inline-flex items-center justify-center shrink-0">
                              {letter}
                            </span>
                            <span className="font-editorial-serif text-[15px] leading-relaxed">
                              <LookupText text={optText} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="space-y-1.5" data-no-lookup="true">
                      <input
                        type="text"
                        data-listening-gap-input={q.questionId}
                        disabled={submitted}
                        value={curVal}
                        onFocus={() => setActiveQuestionIdx(idx)}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [q.questionId]: e.target.value }))
                        }
                        spellCheck={false}
                        autoCorrect="off"
                        placeholder={`输入听到的原词（不超过 ${q.wordLimit || 1} 个词）...`}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-[16px] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus-visible:ring-[var(--brand-primary)]"
                      />
                      {submitted && overWordLimit && (
                        <div className="text-xs font-medium text-[var(--status-danger)] inline-flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>超出字数限制（限 {q.wordLimit || 1} 词）</span>
                        </div>
                      )}
                    </div>
                  )}

                  <HydraulicCollapse
                    open={submitted}
                    itemKey={`${activePassage.passageId}:${q.questionId}:explain`}
                  >
                    {submitted && (
                      <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[14px] text-[var(--status-success)]">
                            标准答案：{expectedDisplay}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handlePlaySingleCue(q.evidenceCueId, q.evidenceQuote)}
                            className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>重播证据句录音</span>
                          </button>
                        </div>
                        <div className="font-editorial-serif text-[16px] italic text-[var(--ink-primary)] leading-[1.7]">
                          录音证据句：“{q.evidenceQuote}”
                        </div>
                        <div className="text-[15px] leading-[1.72] text-[var(--brand-text)] font-medium flex items-start gap-1.5">
                          <Target
                            className="w-4 h-4 stroke-[1.75] shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>听辨与干扰项排雷：{q.distractorNoteZh}</span>
                        </div>
                        <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                          {q.explanationZh}
                        </p>

                        {!isCorrect && atomIds.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                            <span className="inline-flex items-center gap-1 text-[var(--status-warning)] font-medium">
                              <Link2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              <span>已回流基础补洞：</span>
                            </span>
                            {atomIds.map((aid) =>
                              onOpenClinicAtom ? (
                                <button
                                  key={aid}
                                  type="button"
                                  onClick={() => onOpenClinicAtom(aid)}
                                  className="min-h-[34px] px-2.5 py-1 rounded-md bg-[var(--surface-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-mono text-xs font-medium inline-flex items-center gap-1 transition-colors"
                                >
                                  <span>{aid}</span>
                                  <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                                </button>
                              ) : (
                                <span
                                  key={aid}
                                  className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs"
                                >
                                  {aid}
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </HydraulicCollapse>
                </div>
              );
            })}
          </div>

          {!submitted ? (
            <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-[var(--ink-muted)]">
                考场盲听阶段已隐藏录音文稿与提示，交卷后自动解锁逐句精听与证据回放
              </span>
              <button
                type="button"
                data-track-listening-submit="true"
                onClick={() => void handleSubmit()}
                className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm inline-flex items-center gap-1.5 transition-colors"
              >
                <span>交卷核对并解锁精听原文</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="btn-editorial-secondary min-h-[42px] px-4 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>重做本题</span>
              </button>
              {passages.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextPassage}
                  className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>继续下一篇</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      </div>
      </LiquidMorphBox>
    </div>
  );
};

// ==================== 2. Multi-Track Practical & CET Writing Workbench ====================
const TrackWritingWorkbench: React.FC<{
  trackId: NonIeltsTrackId;
  prompts: readonly TrackWritingPrompt[];
  useSoftKeyboard: boolean;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}> = ({ trackId, prompts, useSoftKeyboard, onOpenClinicAtom, onNotify }) => {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    () => prompts[0]?.promptId || ''
  );
  const activePrompt = useMemo(
    () => prompts.find((p) => p.promptId === selectedPromptId) || prompts[0] || null,
    [prompts, selectedPromptId]
  );
  const activePromptIdx = useMemo(
    () => (activePrompt ? prompts.findIndex((p) => p.promptId === activePrompt.promptId) : -1),
    [activePrompt, prompts]
  );
  const prevWritingIdxRef = useRef<number>(-1);
  const writingDirRef = useRef<1 | -1 | 0>(0);
  if (prevWritingIdxRef.current !== activePromptIdx) {
    writingDirRef.current =
      prevWritingIdxRef.current < 0 || activePromptIdx < 0
        ? 0
        : activePromptIdx > prevWritingIdxRef.current
          ? 1
          : -1;
    prevWritingIdxRef.current = activePromptIdx;
  }
  const writingDir = writingDirRef.current;

  // Strict Anti-Spoiler (Guardrails §1.1): outline, collocations, and model essay ALL default to false and reset on prompt switch!
  const [showOutline, setShowOutline] = useState(false);
  const [showCollocations, setShowCollocations] = useState(false);
  const [showModelEssay, setShowModelEssay] = useState(false);

  const [activeRevision, setActiveRevision] = useState<1 | 2>(1);
  const [v1Text, setV1Text] = useState('');
  const [v2Text, setV2Text] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [evalResult, setEvalResult] = useState<AiWritingEvalResult | null>(null);
  const [fallbackClipboardPrompt, setFallbackClipboardPrompt] = useState<string | null>(null);
  const [enrolledCollocs, setEnrolledCollocs] = useState<Set<string>>(() => new Set());
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);
  const aiStatus = useAiCapabilityStatus();

  const [secondsLeft, setSecondsLeft] = useState<number>(
    () => (activePrompt?.recommendedMinutes || 30) * 60
  );
  const [timerRunning, setTimerRunning] = useState(false);

  const v1DraftId = activePrompt ? `track_wr:${trackId}:${activePrompt.promptId}:v1` : '';
  const v2DraftId = activePrompt ? `track_wr:${trackId}:${activePrompt.promptId}:v2` : '';

  useEffect(() => {
    setShowOutline(false);
    setShowCollocations(false);
    setShowModelEssay(false);
    setActiveRevision(1);
    setV1Text('');
    setV2Text('');
    setSubmitting(false);
    setSubmittedOnce(false);
    setEvalResult(null);
    setFallbackClipboardPrompt(null);
    setEnrolledCollocs(new Set());
    setQuickAuthOpen(false);
    setSecondsLeft((activePrompt?.recommendedMinutes || 30) * 60);
    setTimerRunning(false);

    if (!activePrompt) return;
    let alive = true;
    void Promise.all([
      db.writingDrafts.get(`track_wr:${trackId}:${activePrompt.promptId}:v1`),
      db.writingDrafts.get(`track_wr:${trackId}:${activePrompt.promptId}:v2`),
    ]).then(([savedV1, savedV2]) => {
      if (!alive) return;
      if (savedV1?.content) setV1Text(savedV1.content);
      if (savedV2?.content) setV2Text(savedV2.content);
    });
    return () => {
      alive = false;
    };
  }, [activePrompt?.promptId, trackId]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const sanitizedSvg = useMemo(
    () => (activePrompt?.visualSvg ? sanitizeSvgMarkup(activePrompt.visualSvg) : ''),
    [activePrompt?.visualSvg]
  );

  if (!activePrompt) {
    return (
      <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
        当前标尺暂无写作实战题目。
      </div>
    );
  }

  const track = getTrackDescriptor(trackId);
  const currentText = activeRevision === 1 ? v1Text : v2Text;
  const wordCount = countWritingWords(currentText);
  const v1WordCount = countWritingWords(v1Text);
  const v2WordCount = countWritingWords(v2Text);

  const persistDraft = async (rev: 1 | 2, content: string) => {
    const draftId = rev === 1 ? v1DraftId : v2DraftId;
    const existing = await db.writingDrafts.get(draftId);
    const wc = countWritingWords(content);
    const rec: WritingDraftRecord = {
      ...(existing || {}),
      draftId,
      trackId,
      promptId: activePrompt.promptId,
      taskType: activePrompt.visualSvg ? 'task1' : 'task2',
      paragraphSubtype: activePrompt.taskType,
      promptTitle: activePrompt.title,
      content,
      wordCount: wc,
      selfCheckPassed: wc >= activePrompt.minWords && wc <= activePrompt.maxWords + 30,
      revision: rev,
      ...(rev === 2 ? { parentDraftId: v1DraftId } : {}),
      updatedAt: nextMonotonicTimestamp(existing?.updatedAt),
    };
    await db.writingDrafts.put(rec);
    return rec;
  };

  const handleTextChange = (next: string) => {
    if (activeRevision === 1) setV1Text(next);
    else setV2Text(next);
    void persistDraft(activeRevision, next).catch(() => {});
  };

  const handleStartV2Revision = () => {
    if (!v2Text.trim() && v1Text.trim()) {
      setV2Text(v1Text);
      void persistDraft(2, v1Text).catch(() => {});
    }
    setActiveRevision(2);
  };

  const localRedlines = checkSentenceGrammarRedlines(currentText);
  const matchedCollocCount = activePrompt.collocations.filter((c) =>
    currentText.toLowerCase().includes(c.phrase.split('...')[0].trim().toLowerCase())
  ).length;

  const handleSubmitWriting = async () => {
    const trimmed = currentText.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    setSubmittedOnce(true);
    setFallbackClipboardPrompt(null);

    try {
      await persistDraft(activeRevision, trimmed);
      const now = Date.now();
      await db.examAttempts.put({
        attemptId: `attempt_${generateUuidV7(now)}`,
        trackId,
        skill: 'writing',
        itemId: activePrompt.promptId,
        answersJson: JSON.stringify({ revision: activeRevision, wordCount, text: trimmed }),
        createdAt: now,
        updatedAt: now,
      });
      await recordPracticeActivity({
        field: 'outputCount',
        delta: 1,
        completedStepId: buildFlowStepId('writing'),
      });

      const redlineTags: ErrorTag[] = localRedlines.map((r) => r.errorTag);
      if (redlineTags.length > 0) {
        const atomSet = new Set<string>();
        for (const tag of redlineTags) {
          for (const aid of track.mapErrorToFoundationAtoms(tag)) atomSet.add(aid);
        }
        await recordMistakeEvent({
          trackId,
          module: 'writing',
          itemId: activePrompt.promptId,
          target: activePrompt.title,
          userInput: trimmed.slice(0, 220),
          errorTags: redlineTags,
          atomIds: Array.from(atomSet),
          deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
        });
      }

      try {
        const aiRes = await aiGateway.evaluateWriting({
          trackId,
          rubricId: activePrompt.rubricId,
          taskType: activePrompt.taskType,
          promptText: `${activePrompt.scenarioZh}\n${activePrompt.promptEn}`,
          visualSummary: activePrompt.visualSvg ? activePrompt.title : undefined,
          draftText: trimmed,
          priorDraftText:
            activeRevision === 2 && v1Text.trim() && v1Text.trim() !== trimmed
              ? v1Text.trim()
              : undefined,
        });
        setEvalResult(aiRes);
        playMilestoneChord();
        onNotify(`写作精批完成：${aiRes.overallScoreLabel}！`);
      } catch (err) {
        if (err instanceof TutorFallbackRequiredError) {
          setFallbackClipboardPrompt(err.clipboardPrompt);
          setEvalResult(null);
          playSuccessDing();
          onNotify('已完成本地语法红线与结构核验，草稿已安全保存（可复制免 Key 批改指令）！');
        } else {
          setEvalResult(null);
          onNotify('草稿已保存并完成本地句法红线诊断。');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEnrollColloc = async (phrase: string, zh: string, idx: number) => {
    await addOrGetFsrsCard({
      itemId: `track_wr_colloc:${activePrompt.promptId}:${idx}`,
      source: `${track.navLabelZh} · 写作词伙`,
      cardType: 'colloc',
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        topicTag: activePrompt.topicTag,
        detail: `${activePrompt.title} · ${phrase}（${zh}）`,
      },
    });
    setEnrolledCollocs((prev) => new Set(prev).add(phrase));
    playSuccessDing();
    onNotify(`已将词伙「${phrase}」加入 FSRS 复习库！`);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleResetWritingPrompt = () => {
    setSubmittedOnce(false);
    setEvalResult(null);
    setFallbackClipboardPrompt(null);
    setShowModelEssay(false);
    handleTextChange('');
  };

  const handleNextWritingPrompt = () => {
    if (prompts.length <= 1) return;
    const nextIdx = (Math.max(0, activePromptIdx) + 1) % prompts.length;
    setSelectedPromptId(prompts[nextIdx].promptId);
  };

  return (
    <div
      data-track-writing-bench={trackId}
      data-prompt-id={activePrompt.promptId}
      className="space-y-4 text-[14px]"
    >
      {prompts.length > 1 && (
        <OpticalClipTabs
          variant="elevated-card"
          size="sm"
          ariaLabel="切换题目"
          items={prompts.map((p, idx) => ({
            id: p.promptId,
            label: `题 ${idx + 1} · ${WRITING_TASK_LABELS[p.taskType]} · ${p.title}`,
            dataAttrs: { 'data-track-writing-prompt-btn': p.promptId },
          }))}
          value={activePrompt.promptId}
          onChange={(id) => setSelectedPromptId(id)}
        />
      )}

      <LiquidMorphBox stageKey={activePrompt.promptId} direction={writingDir}>
      <div className="space-y-4">

      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {WRITING_TASK_LABELS[activePrompt.taskType]}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {formatUnifiedTopicLabel(activePrompt.topicTag)}
            </span>
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              要求 {activePrompt.minWords}–{activePrompt.maxWords} 词 · 标尺 {activePrompt.rubricId}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono tabular-nums font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>
              {mm}:{ss} {timerRunning ? '暂停计时' : '开启限时'}
            </span>
          </button>
        </div>

        <div className="pb-5 border-b border-[var(--border-hairline)] space-y-3">
          <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
            {activePrompt.title}
          </h3>
          <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">
            {activePrompt.scenarioZh}
          </p>
          <p className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.75]">
            {activePrompt.promptEn}
          </p>

          {sanitizedSvg && (
            <div
              data-writing-visual-svg="true"
              className="p-3 rounded-[10px] bg-[var(--surface-inset)]/50 border border-[var(--border-hairline)] max-w-xl"
              dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
            />
          )}
        </div>

        {/* Anti-Spoiler Default-Collapsed Outline & Collocations Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-toggle-writing-outline="true"
            aria-expanded={showOutline}
            onClick={() => setShowOutline((v) => !v)}
            className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            {showOutline ? (
              <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            )}
            <span>{showOutline ? '收起段落结构提纲' : '展开段落结构提纲与避坑提示'}</span>
          </button>

          <button
            type="button"
            data-toggle-writing-collocs="true"
            aria-expanded={showCollocations}
            onClick={() => setShowCollocations((v) => !v)}
            className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            {showCollocations ? (
              <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            )}
            <span>{showCollocations ? '收起高分搭配词伙' : '展开本题高分搭配词伙'}</span>
          </button>

          {submittedOnce && (
            <button
              type="button"
              data-toggle-writing-model="true"
              aria-expanded={showModelEssay}
              onClick={() => setShowModelEssay((v) => !v)}
              className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              {showModelEssay ? (
                <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              )}
              <span>{showModelEssay ? '收起参考范文' : '查看高分参考范文与译文'}</span>
            </button>
          )}
        </div>

        <HydraulicCollapse open={showOutline} itemKey={`${activePrompt.promptId}:outline`}>
          <div
            data-writing-outline-panel="true"
            className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2.5"
          >
            <div className="text-sm font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
              <Compass className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
              <span>三段式结构骨架：</span>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
              {activePrompt.outlineScaffold.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
            <div className="pt-1 text-[14px] leading-[1.65] text-[var(--status-warning)] font-medium flex items-start gap-1.5">
              <AlertTriangle
                className="w-4 h-4 stroke-[1.75] shrink-0 mt-1"
                aria-hidden="true"
              />
              <span>语域与审题避坑：{activePrompt.pitfallAlertZh}</span>
            </div>
          </div>
        </HydraulicCollapse>

        <HydraulicCollapse open={showCollocations} itemKey={`${activePrompt.promptId}:collocs`}>
          <div
            data-writing-collocs-panel="true"
            className="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs"
          >
            {activePrompt.collocations.map((c, idx) => {
              const enrolled = enrolledCollocs.has(c.phrase);
              return (
                <div
                  key={c.phrase}
                  className="py-2 border-b border-[var(--border-hairline)]/70 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-editorial-serif text-[16px] font-medium text-[var(--ink-primary)]">
                      {c.phrase}
                    </div>
                    <div className="text-[13px] text-[var(--ink-muted)]">{c.zh}</div>
                  </div>
                  <button
                    type="button"
                    disabled={enrolled}
                    onClick={() => void handleEnrollColloc(c.phrase, c.zh, idx)}
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium shrink-0 inline-flex items-center gap-1 disabled:opacity-60 transition-colors"
                  >
                    {enrolled ? (
                      <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                    <span>{enrolled ? '已入库' : '+词伙'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </HydraulicCollapse>

        {/* V1 / V2 Revision Switcher & Editor */}
        <div className="space-y-3" data-no-lookup="true">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <OpticalClipTabs<'1' | '2'>
              variant="elevated-card"
              size="sm"
              ariaLabel="草稿版本切换"
              items={[
                {
                  id: '1',
                  label: `一稿写作 (V1 · ${v1WordCount}词)`,
                  dataAttrs: { 'data-writing-rev-tab': '1' },
                },
                {
                  id: '2',
                  label: `二稿升格对比 (V2 · ${v2WordCount}词)`,
                  dataAttrs: { 'data-writing-rev-tab': '2' },
                },
              ]}
              value={String(activeRevision) as '1' | '2'}
              onChange={(id) => {
                if (id === '2') handleStartV2Revision();
                else setActiveRevision(1);
              }}
            />

            <span
              className={`font-mono tabular-nums text-xs font-medium ${
                wordCount >= activePrompt.minWords && wordCount <= activePrompt.maxWords
                  ? 'text-[var(--status-success)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              当前词数：{wordCount} / {activePrompt.minWords}–{activePrompt.maxWords} 词
            </span>
          </div>

          <textarea
            rows={8}
            data-track-writing-input="true"
            value={currentText}
            onChange={(e) => handleTextChange(e.target.value)}
            spellCheck={false}
            autoCorrect="off"
            placeholder="在此撰写英文正文，系统自动实时本地保存草稿..."
            className="w-full p-4 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-[16px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
          />

          {activeRevision === 2 && v1Text.trim() && v2Text.trim() && v1Text.trim() !== v2Text.trim() && (
            <div
              data-writing-v1-v2-diff="true"
              className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1.5"
            >
              <div className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                <ArrowLeftRight
                  className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]"
                  aria-hidden="true"
                />
                <span>
                  V1 → V2 逐词修订对照（词数变化：
                  {v2WordCount - v1WordCount >= 0
                    ? `+${v2WordCount - v1WordCount}`
                    : v2WordCount - v1WordCount}{' '}
                  词）
                </span>
              </div>
              <div className="font-editorial-serif text-[16px] leading-[1.7]">
                {computeWordMinimalDiff(v1Text.trim(), v2Text.trim()).map((seg, i) => (
                  <span
                    key={i}
                    className={
                      seg.op === 'insert'
                        ? 'bg-[var(--status-success)]/[0.12] text-[var(--status-success)] font-medium px-1 rounded-sm mx-0.5'
                        : seg.op === 'delete'
                          ? 'bg-[var(--status-danger)]/[0.12] text-[var(--status-danger)] line-through px-1 rounded-sm mx-0.5'
                          : 'mx-0.5 text-[var(--ink-primary)]'
                    }
                  >
                    {seg.text}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <AiEngineBadge
              status={aiStatus}
              onClickUnlock={() => setQuickAuthOpen(true)}
            />
            <button
              type="button"
              data-track-writing-submit="true"
              disabled={submitting || !currentText.trim()}
              onClick={() => void handleSubmitWriting()}
              className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm disabled:opacity-50 inline-flex items-center gap-1.5 transition-colors"
            >
              <span>
                {submitting
                  ? '正在评阅草稿...'
                  : activeRevision === 2
                    ? '提交二稿复评（V1 → V2 提分对比）'
                    : '提交批改与句法红线诊断'}
              </span>
              {!submitting && (
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Diagnosis Output */}
      {(submittedOnce || evalResult || fallbackClipboardPrompt) && (
        <div
          data-track-writing-review="true"
          className="surface-card rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="pb-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {evalResult?.overallScoreLabel && (
                <span className="px-3 py-1 rounded-[10px] bg-[var(--brand-primary)] text-white font-mono text-[15px] font-semibold tabular-nums shadow-2xs">
                  {evalResult.overallScoreLabel}
                </span>
              )}
              <div className="font-semibold text-[15px] text-[var(--ink-primary)] inline-flex items-center gap-2">
                <FileText className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                <span>
                  {evalResult
                    ? `写作诊断报告（${evalResult.sourceLabel}）`
                    : `本地句法与结构自检报告（词数 ${wordCount} · 命中高分词伙 ${matchedCollocCount} 组）`}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AiEngineBadge
                status={aiStatus}
                onClickUnlock={() => setQuickAuthOpen(true)}
              />
              {(evalResult?.clipboardPrompt || fallbackClipboardPrompt) && (
                <button
                  type="button"
                  onClick={() => {
                    const txt = evalResult?.clipboardPrompt || fallbackClipboardPrompt || '';
                    if (txt && navigator.clipboard) {
                      void navigator.clipboard.writeText(txt).catch(() => {});
                      onNotify('已复制完整批改指令到剪贴板！');
                    }
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>复制免 Key 深度批改指令</span>
                </button>
              )}
            </div>
          </div>

          {localRedlines.length > 0 ? (
            <div className="border-l-2 border-[var(--status-danger)] pl-4 py-1 space-y-1.5 text-[15px] leading-[1.72] text-[var(--status-danger)] font-medium">
              {localRedlines.map((rl, idx) => (
                <div key={idx} className="flex items-start gap-1.5">
                  <AlertTriangle
                    className="w-4 h-4 stroke-[1.75] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>
                    {rl.titleZh}：{rl.messageZh}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="border-l-2 border-[var(--status-success)] pl-4 py-1 text-[15px] leading-[1.72] text-[var(--status-success)] font-medium inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>未检出双谓语、There be 动词冲突或主谓不一致硬伤红线。</span>
            </div>
          )}

          {evalResult && (
            <div className="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-3 gap-5">
              {evalResult.dimensions.map((d) => (
                <div
                  key={d.id}
                  className="border-l-2 border-[var(--border-strong)] pl-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-sm font-semibold text-[var(--ink-primary)]">
                    <span>{d.labelZh}</span>
                    <span className="font-mono tabular-nums text-[var(--brand-text)]">
                      {d.scoreLabel}
                    </span>
                  </div>
                  <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">{d.comment}</p>
                </div>
              ))}
            </div>
          )}

          {evalResult?.deltaReview && (
            <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1.5">
              <div className="text-sm font-semibold text-[var(--brand-text)] inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>二稿提分复评：{evalResult.deltaReview.scoreDeltaLabel || '已显著优化'}</span>
              </div>
              <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                {evalResult.deltaReview.improvedSummaryZh}
              </p>
            </div>
          )}

          {evalResult && evalResult.clinicAtomIds.length > 0 && onOpenClinicAtom && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--status-warning)]">
                <Link2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>建议回炉基础工坊：</span>
              </span>
              {evalResult.clinicAtomIds.map((aid) => (
                <button
                  key={aid}
                  type="button"
                  onClick={() => onOpenClinicAtom(aid)}
                  className="min-h-[34px] px-2.5 py-1 rounded-md bg-[var(--surface-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-mono text-xs font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <span>{aid}</span>
                  <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}

          {!aiStatus.hasLiveAi && (
            <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
              <span>
                登录免费云账号即可原页保留草稿，免 Key 开启官方云端分维精批与润色。
              </span>
              <button
                type="button"
                onClick={() => setQuickAuthOpen(true)}
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] inline-flex items-center gap-1.5 font-medium text-[var(--ai-accent)] shrink-0 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>原页登录解锁</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleResetWritingPrompt}
              className="btn-editorial-secondary min-h-[42px] px-4 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>重做本题</span>
            </button>
            {prompts.length > 1 && (
              <button
                type="button"
                onClick={handleNextWritingPrompt}
                className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <span>继续下一题</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      <HydraulicCollapse
        open={Boolean(submittedOnce && showModelEssay)}
        itemKey={`${activePrompt.promptId}:model`}
      >
        {submittedOnce && (
          <div
            data-writing-model-panel="true"
            className="surface-card rounded-2xl p-6 sm:p-8 space-y-4"
          >
            <div className="font-semibold text-[15px] text-[var(--ink-primary)] inline-flex items-center gap-2">
              <BookOpen className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
              <span>高分参考范文与中文对照</span>
            </div>
            <div className="font-editorial-serif text-[16px] sm:text-[17px] whitespace-pre-line leading-[1.75] text-[var(--ink-primary)]">
              <LookupText text={activePrompt.modelEssayEn} />
            </div>
            <div className="pt-4 border-t border-[var(--border-hairline)] text-[15px] whitespace-pre-line leading-[1.72] text-[var(--ink-secondary)]">
              {activePrompt.modelEssayZh}
            </div>
          </div>
        )}
      </HydraulicCollapse>
      </div>
      </LiquidMorphBox>

      {quickAuthMounted && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={onNotify}
            onAuthenticated={() => {
              syncAiGatewayTransportWithAuth();
            }}
            contextHint="登录后当前写作草稿 100% 原页保留，可立即免 Key 获取官方云端深度精批。"
          />
        </Suspense>
      )}
    </div>
  );
};

// ==================== 3. Multi-Track Practical & CET Speaking Workbench ====================
const SavedTakeAudioPlayer: React.FC<{ take: SpeakingTakeRecord }> = ({ take }) => {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    let objUrl: string | null = null;
    void db.audioBlobs
      .get(take.mediaId || take.takeId)
      .then((rec) => {
        if (!alive || !rec?.blob) return;
        objUrl = URL.createObjectURL(rec.blob);
        setUrl(objUrl);
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (objUrl) {
        const u = objUrl;
        window.setTimeout(() => URL.revokeObjectURL(u), 1000);
      }
    };
  }, [take.mediaId, take.takeId]);

  if (!url) return null;
  return <audio controls src={url} className="w-full h-8" />;
};

const BENCH_FILLER_SPLIT_RE = /\b(you\s+know|um+|uh+|er+|ah+|like)\b/gi;
const BENCH_FILLER_EXACT_RE = /^(?:you\s+know|um+|uh+|er+|ah+|like)$/i;

function renderBenchVerbatimWithFillers(text: string): React.ReactNode {
  const parts = text.split(BENCH_FILLER_SPLIT_RE);
  return parts.map((part, idx) =>
    BENCH_FILLER_EXACT_RE.test(part) ? (
      <mark
        key={idx}
        data-filler-token="true"
        className="px-1 py-0.5 mx-0.5 rounded-sm bg-[var(--status-warning)]/20 text-[var(--ink-primary)] font-medium"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

const TrackSpeakingWorkbench: React.FC<{
  trackId: NonIeltsTrackId;
  prompts: readonly TrackSpeakingPrompt[];
  accent: 'en-GB' | 'en-US' | 'en-AU';
  useSoftKeyboard: boolean;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}> = ({ trackId, prompts, accent, useSoftKeyboard, onOpenClinicAtom, onNotify }) => {
  const [selectedId, setSelectedId] = useState<string>(() => prompts[0]?.speakingId || '');
  const activePrompt = useMemo(
    () => prompts.find((p) => p.speakingId === selectedId) || prompts[0] || null,
    [prompts, selectedId]
  );
  const activeSpeakingIdx = useMemo(
    () => (activePrompt ? prompts.findIndex((p) => p.speakingId === activePrompt.speakingId) : -1),
    [activePrompt, prompts]
  );
  const prevSpeakingIdxRef = useRef<number>(-1);
  const speakingDirRef = useRef<1 | -1 | 0>(0);
  if (prevSpeakingIdxRef.current !== activeSpeakingIdx) {
    speakingDirRef.current =
      prevSpeakingIdxRef.current < 0 || activeSpeakingIdx < 0
        ? 0
        : activeSpeakingIdx > prevSpeakingIdxRef.current
          ? 1
          : -1;
    prevSpeakingIdxRef.current = activeSpeakingIdx;
  }
  const speakingDir = speakingDirRef.current;

  // Strict Anti-Spoiler (Guardrails §1.1): structureBullets, usefulChunks, sampleResponseEn all default to false & reset on prompt switch!
  const [showStructure, setShowStructure] = useState(false);
  const [showChunks, setShowChunks] = useState(false);
  const [showSampleAndFollowUps, setShowSampleAndFollowUps] = useState(false);

  const [transcript, setTranscript] = useState('');
  const transcriptRef = useRef('');
  const [latestVad, setLatestVad] = useState<LocalAcousticVadMetrics | null>(null);
  const [latestBlob, setLatestBlob] = useState<Blob | undefined>(undefined);
  const [latestTakeId, setLatestTakeId] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<AiSpeakingEvalResult | null>(null);
  const [enrolledChunks, setEnrolledChunks] = useState<Set<string>>(() => new Set());
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);
  const aiStatus = useAiCapabilityStatus();

  const setTranscriptSynced = (val: string) => {
    transcriptRef.current = val;
    setTranscript(val);
  };

  useEffect(() => {
    stopAllAudio();
    setShowStructure(false);
    setShowChunks(false);
    setShowSampleAndFollowUps(false);
    setTranscriptSynced('');
    setLatestVad(null);
    setLatestBlob(undefined);
    setLatestTakeId(null);
    setEvaluating(false);
    setEvalResult(null);
    setEnrolledChunks(new Set());
    setQuickAuthOpen(false);
  }, [activePrompt?.speakingId]);

  const savedTakes =
    useLiveQuery(
      () =>
        activePrompt
          ? db.speakingTakes
              .where('topicId')
              .equals(activePrompt.speakingId)
              .reverse()
              .sortBy('recordedAt')
          : [],
      [activePrompt?.speakingId]
    ) ?? [];

  const recorder = useAudioRecorder({
    itemKey: activePrompt ? activePrompt.speakingId : 'idle',
    maxSeconds: activePrompt?.speakSeconds || 120,
    enableSpeechRecognition: true,
    onTranscript: (joined) => {
      setTranscriptSynced(joined);
    },
    onRecorded: async (res) => {
      const finalTxt = (transcriptRef.current || res.transcript || '').trim();
      if (finalTxt && !transcriptRef.current.trim()) {
        setTranscriptSynced(finalTxt);
      }
      setLatestVad(res.vadMetrics);
      setLatestBlob(res.blob);
      if (!activePrompt) return;
      try {
        const saved = await saveSpeakingTakeWithRetention({
          topicId: activePrompt.speakingId,
          trackId,
          slotKey: 'main',
          blob: res.blob,
          mimeType: res.mimeType,
          durationSec: Math.max(1, Math.round(res.durationSec)),
          transcript: finalTxt || undefined,
          vadMetrics: res.vadMetrics,
        });
        setLatestTakeId(saved.takeId);
        onNotify(
          `口语原声已保存（总长 ${res.vadMetrics.totalDurationSec.toFixed(1)}s，有效发声 ${Math.round(res.vadMetrics.voicedRatio * 100)}%），可点击提交获取诊断！`
        );
      } catch {
        // Non-blocking audio blob save
      }
    },
    onError: (reason) => {
      if (reason === 'unsupported') {
        onNotify('当前环境未检测到麦克风权限，你仍可在下方文本框输入口语逐字稿进行表达诊断。');
      } else {
        onNotify('麦克风未能启动，可直接输入口语转写文本完成练习。');
      }
    },
  });

  if (!activePrompt) {
    return (
      <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
        当前标尺暂无口语实战话题。
      </div>
    );
  }

  const track = getTrackDescriptor(trackId);
  const displayVad = recorder.isRecording ? recorder.vadMetrics : latestVad;

  const handleEvaluateSpeaking = async () => {
    if (evaluating || recorder.isRecording) return;
    const cleanTranscript = transcriptRef.current.trim();
    const wc = countWritingWords(cleanTranscript);
    const effectiveVad: LocalAcousticVadMetrics = latestVad || {
      totalDurationSec: Math.max(15, Math.round((wc / 115) * 60)),
      voicedDurationSec: Math.max(12, Math.round((wc / 115) * 52)),
      voicedRatio: wc > 0 ? 0.82 : 0,
      pauseCountOver350Ms: Math.max(1, Math.floor(wc / 25)),
      maxPauseMs: 480,
    };

    setEvaluating(true);
    try {
      const matchedTake = latestTakeId
        ? savedTakes.find((t) => t.takeId === latestTakeId)
        : undefined;
      const effectiveMediaId = matchedTake?.mediaId || latestTakeId || undefined;
      const effectiveRemoteAudioKey = matchedTake?.remoteAudioKey;

      const res = await aiGateway.evaluateSpeaking({
        trackId,
        partLabel: `${track.navLabelZh} · ${SPEAKING_TASK_LABELS[activePrompt.taskKind]}`,
        promptText: `${activePrompt.scenarioZh}\n${activePrompt.promptEn}`,
        vadMetrics: effectiveVad,
        audioBlob: latestBlob,
        mediaId: effectiveMediaId,
        remoteAudioKey: effectiveRemoteAudioKey,
        transcript: cleanTranscript || undefined,
      });
      setEvalResult(res);

      if (!res.silenceBlocked) {
        playMilestoneChord();
      } else {
        playErrorThud();
      }

      const returnedVerbatim = (
        res.verbatimTranscript ||
        res.speakingReview?.verbatimTranscript ||
        ''
      ).trim();
      const returnedFixes =
        res.pronunciationFixes && res.pronunciationFixes.length > 0
          ? res.pronunciationFixes
          : res.speakingReview?.pronunciationFixes;
      const finalTranscript = cleanTranscript || returnedVerbatim;
      if (returnedVerbatim && !cleanTranscript) {
        setTranscriptSynced(returnedVerbatim);
      }

      try {
        const mergedReview = res.speakingReview
          ? {
              ...res.speakingReview,
              ...(returnedVerbatim ? { verbatimTranscript: returnedVerbatim } : {}),
              ...(returnedFixes && returnedFixes.length > 0
                ? { pronunciationFixes: returnedFixes }
                : {}),
            }
          : undefined;
        if (latestTakeId && (mergedReview || finalTranscript)) {
          await db.speakingTakes.update(latestTakeId, {
            ...(finalTranscript ? { transcript: finalTranscript } : {}),
            ...(mergedReview ? { lastReview: mergedReview } : {}),
            updatedAt: nextMonotonicTimestamp(),
          });
        }
        const now = Date.now();
        await db.examAttempts.put({
          attemptId: `attempt_${generateUuidV7(now)}`,
          trackId,
          skill: 'speaking',
          itemId: activePrompt.speakingId,
          answersJson: JSON.stringify({
            transcript: finalTranscript,
            vadMetrics: effectiveVad,
            silenceBlocked: res.silenceBlocked,
          }),
          createdAt: now,
          updatedAt: now,
        });
        if (!res.silenceBlocked) {
          await recordPracticeActivity({
            field: 'outputCount',
            delta: 1,
            completedStepId: buildFlowStepId('speaking'),
          });
        }
        if (res.silenceBlocked || res.clinicAtomIds.length > 0) {
          const atoms = Array.from(
            new Set([
              ...res.clinicAtomIds,
              ...track.mapErrorToFoundationAtoms(activePrompt.errorTag),
            ])
          );
          await recordMistakeEvent({
            trackId,
            module: 'speaking',
            itemId: activePrompt.speakingId,
            target: activePrompt.title,
            userInput: cleanTranscript || '(声学流利度采样)',
            errorTags: [activePrompt.errorTag],
            atomIds: atoms,
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
      } catch {
        // Non-blocking persistence
      }

      onNotify(
        res.silenceBlocked
          ? '有效发声时长不足，请重新开口录制后再评估。'
          : '口语声学与表达评估已完成！'
      );
    } finally {
      setEvaluating(false);
    }
  };

  const handleEnrollChunk = async (phrase: string, zh: string, idx: number) => {
    await addOrGetFsrsCard({
      itemId: `track_sp_chunk:${activePrompt.speakingId}:${idx}`,
      source: `${track.navLabelZh} · 口语表达词块`,
      cardType: 'colloc',
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        topicTag: activePrompt.topicTag,
        detail: `${activePrompt.title} · ${phrase}（${zh}）`,
      },
    });
    setEnrolledChunks((prev) => new Set(prev).add(phrase));
    playSuccessDing();
    onNotify(`已将口语词块「${phrase}」加入 FSRS 复习库！`);
  };

  const handleResetSpeakingPrompt = () => {
    stopAllAudio();
    setTranscriptSynced('');
    setLatestVad(null);
    setLatestBlob(undefined);
    setEvalResult(null);
    setShowSampleAndFollowUps(false);
  };

  const handleNextSpeakingPrompt = () => {
    if (prompts.length <= 1) return;
    const nextIdx = (Math.max(0, activeSpeakingIdx) + 1) % prompts.length;
    setSelectedId(prompts[nextIdx].speakingId);
  };

  return (
    <div
      data-track-speaking-bench={trackId}
      data-speaking-id={activePrompt.speakingId}
      className="space-y-4 text-[14px]"
    >
      {prompts.length > 1 && (
        <OpticalClipTabs
          variant="elevated-card"
          size="sm"
          ariaLabel="切换题目"
          items={prompts.map((p, idx) => ({
            id: p.speakingId,
            label: `话题 ${idx + 1} · ${SPEAKING_TASK_LABELS[p.taskKind]} · ${p.title}`,
            dataAttrs: { 'data-track-speaking-prompt-btn': p.speakingId },
          }))}
          value={activePrompt.speakingId}
          onChange={(id) => setSelectedId(id)}
        />
      )}

      <LiquidMorphBox stageKey={activePrompt.speakingId} direction={speakingDir}>
      <div className="space-y-4">

      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
            {SPEAKING_TASK_LABELS[activePrompt.taskKind]}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
            {formatUnifiedTopicLabel(activePrompt.topicTag)}
          </span>
          <span className="font-mono tabular-nums text-[var(--ink-muted)]">
            准备 {activePrompt.prepSeconds}s · 开口 {activePrompt.speakSeconds}s
          </span>
        </div>

        <div className="pb-5 border-b border-[var(--border-hairline)] space-y-2.5">
          <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
            {activePrompt.title}
          </h3>
          <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">
            {activePrompt.scenarioZh}
          </p>
          <p className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.75]">
            {activePrompt.promptEn}
          </p>
        </div>

        {/* Anti-Spoiler Default-Collapsed Scaffolds */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-toggle-speaking-structure="true"
            aria-expanded={showStructure}
            onClick={() => setShowStructure((v) => !v)}
            className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            {showStructure ? (
              <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            )}
            <span>{showStructure ? '收起表达思路骨架' : '展开表达结构提示'}</span>
          </button>

          <button
            type="button"
            data-toggle-speaking-chunks="true"
            aria-expanded={showChunks}
            onClick={() => setShowChunks((v) => !v)}
            className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            {showChunks ? (
              <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            )}
            <span>{showChunks ? '收起地道沟通词块' : '展开地道沟通词块'}</span>
          </button>

          {(evalResult || savedTakes.length > 0) && (
            <button
              type="button"
              data-toggle-speaking-sample="true"
              aria-expanded={showSampleAndFollowUps}
              onClick={() => setShowSampleAndFollowUps((v) => !v)}
              className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              {showSampleAndFollowUps ? (
                <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              )}
              <span>{showSampleAndFollowUps ? '收起追问与高分示范' : '展开追问演练与高分示范'}</span>
            </button>
          )}
        </div>

        <HydraulicCollapse open={showStructure} itemKey={`${activePrompt.speakingId}:structure`}>
          <div
            data-speaking-structure-panel="true"
            className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2"
          >
            <div className="text-sm font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
              <Mic className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
              <span>开口结构三步曲：</span>
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
              {activePrompt.structureBullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </HydraulicCollapse>

        <HydraulicCollapse open={showChunks} itemKey={`${activePrompt.speakingId}:chunks`}>
          <div
            data-speaking-chunks-panel="true"
            className="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs"
          >
            {activePrompt.usefulChunks.map((c, idx) => {
              const enrolled = enrolledChunks.has(c.phrase);
              return (
                <div
                  key={c.phrase}
                  className="py-2 border-b border-[var(--border-hairline)]/70 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-editorial-serif text-[16px] font-medium text-[var(--ink-primary)]">
                      {c.phrase}
                    </div>
                    <div className="text-[13px] text-[var(--ink-muted)]">{c.zh}</div>
                  </div>
                  <button
                    type="button"
                    disabled={enrolled}
                    onClick={() => void handleEnrollChunk(c.phrase, c.zh, idx)}
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium shrink-0 inline-flex items-center gap-1 disabled:opacity-60 transition-colors"
                  >
                    {enrolled ? (
                      <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                    <span>{enrolled ? '已入库' : '+词块'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </HydraulicCollapse>

        {/* De-Boxed Recorder & Live Acoustic VAD Metrics */}
        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {recorder.isRecording ? (
              <button
                type="button"
                data-track-speaking-record-btn="true"
                onClick={() => recorder.stopRecording()}
                className="min-h-[42px] px-4 py-2 rounded-[10px] bg-[var(--status-danger)] text-white font-medium text-xs inline-flex items-center gap-1.5 tabular-nums transition-colors"
              >
                <span
                  className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0"
                  aria-hidden="true"
                />
                <Square className="w-3.5 h-3.5 fill-current stroke-[1.75]" aria-hidden="true" />
                <span>
                  停止录音（已录 {recorder.elapsedSeconds}s / 剩余 {recorder.remainingSeconds}s）
                </span>
              </button>
            ) : (
              <button
                type="button"
                data-track-speaking-record-btn="true"
                onClick={() =>
                  void recorder.startRecording({
                    maxSeconds: activePrompt.speakSeconds,
                    enableSpeechRecognition: true,
                  })
                }
                className="min-h-[42px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <Mic className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>开始 {activePrompt.speakSeconds}s 实战开口录音</span>
              </button>
            )}

            {displayVad && (
              <div
                data-speaking-vad-panel="true"
                className="flex flex-wrap items-center gap-2 font-mono tabular-nums text-xs"
              >
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)]">
                  发声 {displayVad.voicedDurationSec.toFixed(1)}s /{' '}
                  {displayVad.totalDurationSec.toFixed(1)}s (
                  {Math.round(displayVad.voicedRatio * 100)}%)
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)]">
                  &gt;350ms 停顿 {displayVad.pauseCountOver350Ms} 次
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2.5" data-no-lookup="true">
            <textarea
              rows={4}
              data-track-speaking-transcript="true"
              value={transcript}
              onChange={(e) => setTranscriptSynced(e.target.value)}
              spellCheck={false}
              autoCorrect="off"
              placeholder="录音期间自动语音转写，也可在此直接补全或输入你的英文口语原话用于词汇与句法精批..."
              className="w-full p-3.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-[16px] leading-[1.7] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono tabular-nums text-[var(--ink-muted)]">
                  转写词数：{countWritingWords(transcript)} 词 · 本题历史录音 {savedTakes.length} 条
                </span>
                <AiEngineBadge
                  status={aiStatus}
                  multimodalHint
                  onClickUnlock={() => setQuickAuthOpen(true)}
                />
              </div>
              <button
                type="button"
                data-track-speaking-submit="true"
                disabled={evaluating || recorder.isRecording || (!latestVad && !transcript.trim())}
                onClick={() => void handleEvaluateSpeaking()}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium disabled:opacity-50 inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{evaluating ? '正在分析声学与表达...' : '提交口语声学与表达诊断'}</span>
                {!evaluating && (
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {savedTakes.length > 0 && (
            <div className="space-y-2.5 pt-3 border-t border-[var(--border-hairline)] text-xs">
              <div className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>本话题已保存原声回听：</span>
              </div>
              <div className="divide-y divide-[var(--border-hairline)]">
                {savedTakes.slice(0, 2).map((tk) => (
                  <div
                    key={tk.takeId}
                    className="py-2.5 first:pt-1 last:pb-0 space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                      <span className="inline-flex items-center gap-1">
                        {tk.pinned && (
                          <Pin className="w-3 h-3 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                        )}
                        <span>
                          {tk.pinned ? '基线起点' : '最近练习'} · {tk.durationSec}s
                        </span>
                      </span>
                      {tk.vadMetrics && (
                        <span>有效发声 {Math.round(tk.vadMetrics.voicedRatio * 100)}%</span>
                      )}
                    </div>
                    <SavedTakeAudioPlayer take={tk} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {evalResult && (() => {
        const evalVerbatim =
          evalResult.verbatimTranscript || evalResult.speakingReview?.verbatimTranscript;
        const evalFixes =
          evalResult.pronunciationFixes && evalResult.pronunciationFixes.length > 0
            ? evalResult.pronunciationFixes
            : evalResult.speakingReview?.pronunciationFixes;
        const evalUpgrades =
          evalResult.upgradedExpressions && evalResult.upgradedExpressions.length > 0
            ? evalResult.upgradedExpressions
            : evalResult.speakingReview?.upgradedExpressions || [];

        return (
          <div
            data-track-speaking-review="true"
            className="surface-card rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="pb-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                {evalResult.overallScoreLabel && (
                  <span className="px-3 py-1 rounded-[10px] bg-[var(--brand-primary)] text-white font-mono text-[15px] font-semibold tabular-nums shadow-2xs">
                    {evalResult.overallScoreLabel}
                  </span>
                )}
                <span className="font-semibold text-[15px] text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Mic className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                  <span>口语诊断结果（{evalResult.sourceLabel}）</span>
                </span>
                {evalResult.speakingReview?.pronunciationBand && (
                  <span
                    data-pronunciation-band="true"
                    className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs text-[var(--ink-secondary)] font-medium"
                  >
                    发音与语调 ({evalResult.speakingReview.pronunciationBand})
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <AiEngineBadge
                  status={aiStatus}
                  multimodalHint
                  onClickUnlock={() => setQuickAuthOpen(true)}
                />
                {evalResult.clipboardPrompt && (
                  <button
                    type="button"
                    onClick={() => {
                      if (evalResult.clipboardPrompt && navigator.clipboard) {
                        void navigator.clipboard.writeText(evalResult.clipboardPrompt).catch(() => {});
                        onNotify('已复制口语三维精批指令到剪贴板！');
                      }
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>复制口语外部精批指令</span>
                  </button>
                )}
              </div>
            </div>
            <p className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
              {evalResult.feedbackZh}
            </p>

            {evalVerbatim && (
              <div
                data-verbatim-transcript="true"
                className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1.5"
              >
                <div className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Mic className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                  <span>含语气词逐词转写</span>
                </div>
                <p className="font-editorial-serif text-[16px] leading-[1.72] text-[var(--ink-primary)]">
                  {renderBenchVerbatimWithFillers(evalVerbatim)}
                </p>
              </div>
            )}

            {evalFixes && evalFixes.length > 0 && (
              <div
                data-pronunciation-fixes="true"
                className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5"
              >
                <div className="text-sm font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Volume2
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]"
                    aria-hidden="true"
                  />
                  <span>发音与重音纠错清单</span>
                </div>
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {evalFixes.map((fix, idx) => (
                    <li
                      key={`${fix.wordOrPhrase}-${idx}`}
                      className="py-3 first:pt-1 last:pb-0 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-editorial-serif text-[16px] font-semibold text-[var(--ink-primary)]">
                          {fix.wordOrPhrase}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            playPronunciation({
                              text: fix.wordOrPhrase,
                              rate: 0.9,
                              accent,
                            })
                          }
                          className="min-h-[38px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>听读音</span>
                        </button>
                        {fix.timestampHint && (
                          <span className="font-mono text-xs text-[var(--ink-muted)]">
                            @{fix.timestampHint}
                          </span>
                        )}
                      </div>
                      <div className="text-[15px] leading-[1.72] text-[var(--status-danger)]">
                        问题：{fix.issueZh}
                      </div>
                      <div className="text-[15px] leading-[1.72] text-[var(--status-success)]">
                        纠音建议：{fix.tipZh}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {evalUpgrades.length > 0 && (
              <div
                data-upgraded-expressions="true"
                className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5"
              >
                <div className="text-sm font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                  <Sparkles
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]"
                    aria-hidden="true"
                  />
                  <span>地道表达升级建议</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {evalUpgrades.map((expr, idx) => {
                    const enrolled = enrolledChunks.has(expr.phrase);
                    return (
                      <div
                        key={`${expr.phrase}-${idx}`}
                        className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/65 text-xs"
                      >
                        <span className="font-editorial-serif text-[15.5px] font-medium text-[var(--ink-primary)]">
                          {expr.phrase}
                        </span>
                        <span className="text-[var(--ink-secondary)]">{expr.zh}</span>
                        <button
                          type="button"
                          aria-label={`朗读 ${expr.phrase}`}
                          title={`朗读 ${expr.phrase}`}
                          onClick={() =>
                            playPronunciation({
                              text: expr.phrase,
                              rate: 0.95,
                              accent,
                            })
                          }
                          className="min-h-[38px] min-w-[38px] px-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] inline-flex items-center justify-center transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={enrolled}
                          onClick={() => void handleEnrollChunk(expr.phrase, expr.zh, 100 + idx)}
                          className="min-h-[38px] px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1 disabled:opacity-60 transition-colors"
                        >
                          {enrolled ? (
                            <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          ) : (
                            <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          )}
                          <span>{enrolled ? '已入库' : '+词块'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {evalResult.clinicAtomIds.length > 0 && onOpenClinicAtom && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-[var(--status-warning)]">
                  <Link2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>建议回炉语音/语流基础项：</span>
                </span>
                {evalResult.clinicAtomIds.map((aid) => (
                  <button
                    key={aid}
                    type="button"
                    onClick={() => onOpenClinicAtom(aid)}
                    className="min-h-[34px] px-2.5 py-1 rounded-md bg-[var(--surface-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-mono text-xs font-medium inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{aid}</span>
                    <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            {!aiStatus.hasLiveAi && (
              <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                <span>
                  登录免费云账号可原页保留录音，免 Key 解锁官方多模态原声发音纠错与逐词转写。
                </span>
                <button
                  type="button"
                  onClick={() => setQuickAuthOpen(true)}
                  className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] inline-flex items-center gap-1.5 font-medium text-[var(--ai-accent)] shrink-0 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>原页登录解锁</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleResetSpeakingPrompt}
                className="btn-editorial-secondary min-h-[42px] px-4 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>重做本题</span>
              </button>
              {prompts.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextSpeakingPrompt}
                  className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>继续下一题</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        );
      })()}

      <HydraulicCollapse
        open={showSampleAndFollowUps}
        itemKey={`${activePrompt.speakingId}:sample`}
      >
        <div
          data-speaking-sample-panel="true"
          className="surface-card rounded-2xl p-6 sm:p-8 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
            <div className="font-semibold text-[15px] text-[var(--ink-primary)] inline-flex items-center gap-2">
              <MessageSquare
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]"
                aria-hidden="true"
              />
              <span>高分口语示范与追问演练</span>
            </div>
            <button
              type="button"
              onClick={() =>
                playPronunciation({
                  text: activePrompt.sampleResponseEn,
                  rate: 0.98,
                  accent,
                })
              }
              className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>听高分示范朗读</span>
            </button>
          </div>
          <p className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)]">
            <LookupText text={activePrompt.sampleResponseEn} />
          </p>
          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
            <div className="text-sm font-semibold text-[var(--ink-primary)]">
              互动追问（Follow-ups）：
            </div>
            <div className="divide-y divide-[var(--border-hairline)]">
              {activePrompt.followUpQuestions.map((fq, i) => (
                <div key={i} className="py-3 first:pt-1 last:pb-0 space-y-1">
                  <div className="font-editorial-serif text-[16px] font-medium text-[var(--ink-primary)]">
                    Q{i + 1}: {fq.questionEn}
                  </div>
                  <div className="text-[15px] leading-[1.72] text-[var(--ink-secondary)]">
                    切入角度：{fq.angleHintZh}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </HydraulicCollapse>
      </div>
      </LiquidMorphBox>

      {quickAuthMounted && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={onNotify}
            onAuthenticated={() => {
              syncAiGatewayTransportWithAuth();
            }}
            contextHint="登录后当前口语录音与转写草稿 100% 原页保留，可立即启用官方多模态原声精批。"
          />
        </Suspense>
      )}
    </div>
  );
};

/**
 * V9 PR-3.2 Unified Multi-Track Practical & CET Workbench (`PracticalWorkplaceBench.tsx`)
 * Powers Listening, Writing, and Speaking for `cet4`, `cet6`, and `general` tracks.
 */
export const PracticalWorkplaceBench: React.FC<PracticalWorkplaceBenchProps> = ({
  trackId,
  skill,
  pack,
  accent = 'en-GB',
  useSoftKeyboard = false,
  onOpenClinicAtom,
  onNotify,
}) => {
  if (skill === 'listening') {
    return (
      <TrackListeningWorkbench
        trackId={trackId}
        passages={pack.sections.listening}
        accent={accent}
        useSoftKeyboard={useSoftKeyboard}
        onOpenClinicAtom={onOpenClinicAtom}
        onNotify={onNotify}
      />
    );
  }
  if (skill === 'writing') {
    return (
      <TrackWritingWorkbench
        trackId={trackId}
        prompts={pack.sections.writing}
        useSoftKeyboard={useSoftKeyboard}
        onOpenClinicAtom={onOpenClinicAtom}
        onNotify={onNotify}
      />
    );
  }
  return (
    <TrackSpeakingWorkbench
      trackId={trackId}
      prompts={pack.sections.speaking}
      accent={accent}
      useSoftKeyboard={useSoftKeyboard}
      onOpenClinicAtom={onOpenClinicAtom}
      onNotify={onNotify}
    />
  );
};
