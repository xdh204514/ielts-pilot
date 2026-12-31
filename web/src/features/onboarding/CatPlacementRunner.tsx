import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { LiquidMorphBox } from '../../components/FluidMotion';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  DIMENSION_LABELS,
  evaluateCatQuestionInput,
  getCatSessionProgress,
  prepareCatChoiceOptions,
  type CatSessionState,
} from '../../engine/catPlacementEngine';
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../../engine/quizKeyboard';
import {
  loadLessonAudioSprite,
  playSpriteCueRange,
  stopSpriteAudio,
} from '../../engine/spriteAudio';
import type { AssessmentDimension, PlacementQuestion } from '../../types/curriculum';

export interface CatPlacementRunnerProps {
  question: PlacementQuestion;
  catState: CatSessionState;
  activeDimensions: AssessmentDimension[];
  onSubmitAnswer: (outcome: { isCorrect: boolean; isUnsure: boolean }) => void | Promise<void>;
  onSkipRemaining?: () => void | Promise<void>;
  feedback?: { ok: boolean; msg: string } | null;
  submitChoiceLabel?: string;
  disabled?: boolean;
}

/**
 * Shared V9 CAT v2 Placement Runner (used by FirstDayPlacementCard & StageZeroAndCatModal):
 * - Renders live adaptive `x / y` progress via `getCatSessionProgress()`.
 * - Plays pre-generated multi-speaker sentence audio sprite cues (`audio/v8/cat_listening.mp3`)
 *   with seamless fallback to `playPronunciation(q.speakText)`.
 * - Enforces zero transcript spoiler: NEVER renders `speakText` or `audioScript` lines on screen.
 * - Uses the exact same `catState.sessionSeed` for `prepareCatChoiceOptions` & `evaluateCatQuestionInput`.
 */
export const CatPlacementRunner: React.FC<CatPlacementRunnerProps> = ({
  question,
  catState,
  activeDimensions,
  onSubmitAnswer,
  onSkipRemaining,
  feedback = null,
  submitChoiceLabel = '下一题 →',
  disabled = false,
}) => {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [typedSpell, setTypedSpell] = useState('');
  const [playingAudio, setPlayingAudio] = useState(false);

  useEffect(() => {
    setSelectedChoice(null);
    setTypedSpell('');
    setPlayingAudio(false);
    stopSpriteAudio();
    stopAllAudio();
    return () => {
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [question.questionId, catState.sessionSeed]);

  const progress = useMemo(
    () => getCatSessionProgress(catState, activeDimensions),
    [catState, activeDimensions]
  );

  const preparedChoices = useMemo(
    () =>
      question.kind === 'choice'
        ? prepareCatChoiceOptions(question, catState.sessionSeed)
        : null,
    [question, catState.sessionSeed]
  );

  const hasAudio = Boolean(question.audioSprite || question.speakText);

  const handleStopAudio = useCallback(() => {
    stopSpriteAudio();
    stopAllAudio();
    setPlayingAudio(false);
  }, []);

  const handlePlayAudio = async () => {
    if (!hasAudio) return;
    setPlayingAudio(true);

    const spriteRef = question.audioSprite;
    if (spriteRef) {
      const meta = await loadLessonAudioSprite(spriteRef.lessonId, spriteRef.stageId);
      if (meta) {
        const cueSet = new Set(spriteRef.cueIds);
        const cues = meta.cues.filter(
          (c) => cueSet.has(c.cueId) || c.drillIndex === spriteRef.drillIndex
        );
        if (cues.length > 0) {
          const ok = await playSpriteCueRange({
            meta,
            cues,
            rate: 1.0,
            loop: false,
            onEnd: () => setPlayingAudio(false),
          });
          if (ok) return;
        }
      }
    }

    if (question.speakText) {
      playPronunciation({
        text: question.speakText,
        rate: 0.95,
        accent: 'en-GB',
        onEnd: () => setPlayingAudio(false),
      });
    } else {
      setPlayingAudio(false);
    }
  };

  const handleCommit = useCallback(
    (isUnsureClick = false) => {
      if (disabled) return;
      handleStopAudio();
      const outcome = evaluateCatQuestionInput(
        question,
        {
          selectedIndex: selectedChoice ?? undefined,
          typedText: typedSpell,
          isUnsureClick,
        },
        catState.sessionSeed
      );
      void onSubmitAnswer(outcome);
    },
    [catState.sessionSeed, disabled, handleStopAudio, onSubmitAnswer, question, selectedChoice, typedSpell]
  );

  useEffect(() => {
    if (question.kind !== 'choice' || !preparedChoices || disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const activeEl =
        typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const isFocusedOnCatOption = Boolean(activeEl?.hasAttribute('data-cat-option-idx'));

      if (e.key === 'Enter') {
        if (
          selectedChoice !== null &&
          (isSafeQuizKeyEvent(e, { isEnterAction: true }) ||
            (isFocusedOnCatOption && isSafeQuizKeyEvent(e)))
        ) {
          e.preventDefault();
          handleCommit(false);
        }
        return;
      }

      if (!isSafeQuizKeyEvent(e)) return;

      if (e.key === '?' || e.key === '/') {
        if (
          preparedChoices.unsureDisplayIndex >= 0 &&
          preparedChoices.unsureDisplayIndex < preparedChoices.displayOptions.length
        ) {
          e.preventDefault();
          setSelectedChoice(preparedChoices.unsureDisplayIndex);
        }
        return;
      }

      if (/^[1-5]$/.test(e.key)) {
        const idx = matchChoiceKeyIndex(e.key, preparedChoices.displayOptions.length);
        if (idx >= 0) {
          e.preventDefault();
          setSelectedChoice(idx);
        }
        return;
      }

      if (/^[a-d]$/i.test(e.key)) {
        const idx = matchChoiceKeyIndex(e.key, Math.min(4, preparedChoices.displayOptions.length));
        if (idx >= 0 && idx !== preparedChoices.unsureDisplayIndex) {
          e.preventDefault();
          setSelectedChoice(idx);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, handleCommit, preparedChoices, question.kind, selectedChoice]);

  return (
    <div className="space-y-5" data-cat-question-id={question.questionId} data-no-lookup="true">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--brand-text)]">
            维度 {progress.dimNumber}/{progress.dimTotal} · {DIMENSION_LABELS[question.dimension]}
          </span>
          <span className="font-mono font-medium text-[var(--ink-muted)] tabular-nums">
            第 {progress.current} / {progress.totalLabel} 题
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>

      <LiquidMorphBox
        stageKey={question.questionId}
        direction={1}
        clipExit
        innerClassName="space-y-5"
      >
        <div className="space-y-3">
          <h3 className="text-[16.5px] sm:text-[17.5px] font-semibold leading-relaxed text-[var(--ink-primary)] font-editorial-serif">
            {question.prompt}
          </h3>
          {question.subText && (
            <div
              data-cat-subtext="true"
              className="border-l-2 border-[var(--brand-primary)] pl-4 py-1.5 font-serif font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.72] text-[var(--ink-primary)] whitespace-pre-line"
            >
              {question.subText}
            </div>
          )}
          {hasAudio && (
            <div className="flex flex-wrap items-center gap-2.5">
              {playingAudio ? (
                <button
                  type="button"
                  onClick={handleStopAudio}
                  className="min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[var(--status-danger)]/40 bg-[var(--status-danger)]/10 text-[var(--status-danger)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Square className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>停止播放录音</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handlePlayAudio()}
                  className="min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-inset)] hover:bg-[var(--surface-card)] text-[var(--brand-text)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Volume2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>播放原音录音（可重播）</span>
                </button>
              )}
              <span className="text-xs text-[var(--ink-muted)]">
                盲听防透题：作答期间不展示录音台词原文
              </span>
            </div>
          )}
        </div>

        {question.kind === 'choice' && preparedChoices ? (
          <div className="space-y-2.5">
            {preparedChoices.displayOptions.map((opt, idx) => {
              const isSelected = selectedChoice === idx;
              const keycap =
                idx === preparedChoices.unsureDisplayIndex
                  ? '?'
                  : String.fromCharCode(65 + idx);
              return (
                <button
                  key={idx}
                  type="button"
                  data-cat-option-idx={idx}
                  disabled={disabled}
                  onClick={() => setSelectedChoice(idx)}
                  className={`press-soft w-full min-h-[44px] px-4 py-3 rounded-[10px] border text-left text-[15px] leading-relaxed font-editorial-serif flex items-center gap-3 transition-colors ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--ink-primary)] font-medium'
                      : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    data-keycap={keycap}
                    className={`w-6 h-6 rounded-md font-mono text-xs font-medium inline-flex items-center justify-center shrink-0 before:content-[attr(data-keycap)] ${
                      isSelected
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                    }`}
                  />
                  <span>{opt}</span>
                </button>
              );
            })}
            <div className="flex items-center justify-between pt-2">
              {onSkipRemaining ? (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    handleStopAudio();
                    void onSkipRemaining();
                  }}
                  className="min-h-[44px] px-2 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline transition-colors"
                >
                  跳过剩余题目
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                disabled={disabled || selectedChoice === null}
                onClick={() => handleCommit(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition-colors disabled:opacity-40"
              >
                {submitChoiceLabel}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="text"
              value={typedSpell}
              disabled={disabled}
              onChange={(e) => setTypedSpell(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && typedSpell.trim()) handleCommit(false);
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="听音输入英文拼写（回车提交）..."
              className="w-full min-h-[46px] px-4 py-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] font-mono text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]/40 focus:border-[var(--brand-primary)]"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleCommit(true)}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium transition-colors"
                >
                  不确定 / 没听清
                </button>
                {onSkipRemaining && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      handleStopAudio();
                      void onSkipRemaining();
                    }}
                    className="min-h-[44px] px-2 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline transition-colors"
                  >
                    跳过剩余题目
                  </button>
                )}
              </div>
              <button
                type="button"
                disabled={disabled || !typedSpell.trim()}
                onClick={() => handleCommit(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium transition-colors disabled:opacity-40"
              >
                提交拼写 →
              </button>
            </div>
          </div>
        )}
      </LiquidMorphBox>

      {feedback && (
        <div
          className={`border-l-2 pl-3.5 py-2 text-xs font-medium ${
            feedback.ok
              ? 'border-[var(--status-success)] text-[var(--status-success)]'
              : 'border-[var(--status-warning)] text-[var(--status-warning)]'
          }`}
        >
          {feedback.msg}
        </div>
      )}
    </div>
  );
};
