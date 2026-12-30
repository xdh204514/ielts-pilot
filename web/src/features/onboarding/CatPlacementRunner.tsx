import React, { useEffect, useMemo, useState } from 'react';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  DIMENSION_LABELS,
  evaluateCatQuestionInput,
  getCatSessionProgress,
  prepareCatChoiceOptions,
  type CatSessionState,
} from '../../engine/catPlacementEngine';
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

  const handleStopAudio = () => {
    stopSpriteAudio();
    stopAllAudio();
    setPlayingAudio(false);
  };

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

  const handleCommit = (isUnsureClick = false) => {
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
  };

  return (
    <div className="space-y-4" data-cat-question-id={question.questionId} data-no-lookup="true">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-bold text-indigo-600 dark:text-indigo-400">
            维度 {progress.dimNumber}/{progress.dimTotal} · {DIMENSION_LABELS[question.dimension]}
          </span>
          <span className="font-mono font-bold">
            第 {progress.current} / {progress.totalLabel} 题
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="text-base sm:text-lg font-extrabold leading-snug">{question.prompt}</h3>
        {question.subText && (
          <div
            data-cat-subtext="true"
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-sm sm:text-base whitespace-pre-line"
          >
            {question.subText}
          </div>
        )}
        {hasAudio && (
          <div className="flex flex-wrap items-center gap-2">
            {playingAudio ? (
              <button
                type="button"
                onClick={handleStopAudio}
                className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                ⏹ 停止播放录音
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handlePlayAudio()}
                className="px-3.5 py-2 rounded-xl bg-blue-600/12 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-600/20 transition"
              >
                🔊 播放原音录音（可重播）
              </button>
            )}
            <span className="text-[11px] text-slate-400">
              盲听防透题：作答期间不展示录音台词原文
            </span>
          </div>
        )}
      </div>

      {question.kind === 'choice' && preparedChoices ? (
        <div className="space-y-2">
          {preparedChoices.displayOptions.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => setSelectedChoice(idx)}
              className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition ${
                selectedChoice === idx
                  ? 'border-blue-600 bg-blue-600/10 font-bold'
                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              {opt}
            </button>
          ))}
          <div className="flex items-center justify-between pt-2">
            {onSkipRemaining ? (
              <button
                type="button"
                disabled={disabled}
                onClick={() => {
                  handleStopAudio();
                  void onSkipRemaining();
                }}
                className="text-xs text-slate-400 hover:text-slate-600 underline"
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
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-extrabold disabled:opacity-40"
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
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={disabled}
                onClick={() => handleCommit(true)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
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
                  className="text-xs text-slate-400 hover:text-slate-600 underline"
                >
                  跳过剩余题目
                </button>
              )}
            </div>
            <button
              type="button"
              disabled={disabled || !typedSpell.trim()}
              onClick={() => handleCommit(false)}
              className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              提交拼写 →
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-bold ${
            feedback.ok
              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-500/12 text-amber-800 dark:text-amber-300'
          }`}
        >
          {feedback.msg}
        </div>
      )}
    </div>
  );
};
