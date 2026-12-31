import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Headphones, Layers } from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import { stopAllAudio } from '../../engine/audioEngine';
import { shouldSkipMotion } from '../../engine/springPhysics';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import type { WorkedExampleSpec } from '../../types/v10MasterySchema';
import { DrillAudioBar } from '../drills/DrillAudioBar';
import {
  countEnglishWords,
  DiagnosticQuickCheckCard,
  renderHighlightedText,
} from './courseShared';

export interface WorkedExampleStepperProps {
  spec: WorkedExampleSpec;
  unitId: string;
  resetKey?: string;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onCompleted?: () => void;
  onActiveWordCountChange?: (wordCount: number) => void;
}

const OPTION_KEYS = 'ABCD';

export const WorkedExampleStepper: React.FC<WorkedExampleStepperProps> = ({
  spec,
  unitId,
  resetKey = '',
  accent = 'en-GB',
  onCompleted,
  onActiveWordCountChange,
}) => {
  const [visibleStepCount, setVisibleStepCount] = useState(1);
  const [stepCheckSolved, setStepCheckSolved] = useState<Record<number, boolean>>({});
  const [isFinished, setIsFinished] = useState(false);
  const latestStepRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    stopSpriteAudio();
    stopAllAudio();
    setVisibleStepCount(1);
    setStepCheckSolved({});
    setIsFinished(false);
  }, [spec.exampleId, unitId, resetKey]);

  useEffect(() => {
    if (visibleStepCount <= 1 || shouldSkipMotion()) return;
    latestStepRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
  }, [visibleStepCount]);

  const totalSteps = spec.steps.length;
  const revealStep = spec.revealTranscriptAtStep ?? totalSteps;
  const shouldMountTranscriptOrPassage =
    spec.modality === 'reading' || visibleStepCount >= revealStep;

  const activeStepIdx = Math.min(totalSteps - 1, Math.max(0, visibleStepCount - 1));
  const activeStep = spec.steps[activeStepIdx];
  const activeHighlights = useMemo(
    () => activeStep?.focusHighlights ?? [],
    [activeStep]
  );

  const visiblePassageWordCount = useMemo(
    () =>
      shouldMountTranscriptOrPassage
        ? countEnglishWords(spec.contextPassageOrTranscript)
        : 0,
    [shouldMountTranscriptOrPassage, spec.contextPassageOrTranscript]
  );

  useEffect(() => {
    onActiveWordCountChange?.(visiblePassageWordCount);
  }, [onActiveWordCountChange, visiblePassageWordCount]);

  const isSplitDesk = shouldMountTranscriptOrPassage && visiblePassageWordCount > 180;
  const isAllDone = isFinished && visibleStepCount >= totalSteps;
  const activeGateCleared =
    !activeStep?.stepQuickCheck || Boolean(stepCheckSolved[activeStepIdx]);

  const handleAdvanceStep = () => {
    if (!activeGateCleared) return;
    if (visibleStepCount < totalSteps) {
      setVisibleStepCount((c) => Math.min(totalSteps, c + 1));
      return;
    }
    if (!isFinished) {
      setIsFinished(true);
      onCompleted?.();
    }
  };

  const passageAndAudioSection = (
    <div className="space-y-4">
      {spec.modality === 'listening' && (
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
            <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>
              {shouldMountTranscriptOrPassage
                ? '听力原声与揭晓台词对照'
                : '先盲听录音与审题锚点（台词将在后续步骤揭晓）'}
            </span>
          </span>
          <DrillAudioBar
            lessonId={unitId}
            drillIndex={0}
            audioSpriteRef={spec.audioSpriteRef}
            audioScript={spec.audioScript}
            speakText={spec.speakText}
            primaryLabel="播放慢镜头例题录音"
            allowTranscriptReveal={isAllDone}
          />
        </div>
      )}

      {shouldMountTranscriptOrPassage && (
        <div
          data-worked-example-passage="true"
          className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-inset)]/70 font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.8] text-[var(--ink-primary)] space-y-3 whitespace-pre-line transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:translate-y-1.5"
        >
          {renderHighlightedText(spec.contextPassageOrTranscript, activeHighlights)}
        </div>
      )}
    </div>
  );

  const stepsAndStemSection = (
    <div className="space-y-4">
      <div className="space-y-2.5 pb-4 border-b border-[var(--border-hairline)]">
        <div className="text-xs font-medium text-[var(--ink-muted)]">例题题干与备选项：</div>
        <div className="font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.8] text-[var(--ink-primary)]">
          {renderHighlightedText(spec.questionStem, activeHighlights)}
        </div>
        {spec.options && spec.options.length > 0 && (
          <div className="space-y-1.5 pt-1">
            {spec.options.map((opt, idx) => (
              <div
                key={idx}
                className="px-3 py-2 rounded-[10px] bg-[var(--surface-inset)]/60 text-[15px] font-editorial-serif text-[var(--ink-secondary)] flex items-start gap-2.5"
              >
                <span className="mt-0.5 w-5 h-5 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] font-sans font-mono text-xs font-medium text-[var(--ink-muted)] inline-flex items-center justify-center shrink-0">
                  {OPTION_KEYS[idx] || idx + 1}
                </span>
                <span>
                  <LookupText text={opt} />
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {spec.steps.slice(0, visibleStepCount).map((step, sIdx) => (
          <div
            key={step.stepId}
            ref={sIdx === visibleStepCount - 1 ? latestStepRef : undefined}
            data-worked-step={sIdx + 1}
            className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2.5 transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:translate-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[12.5px] font-medium text-[var(--ink-secondary)]">
                步骤 {sIdx + 1} / {totalSteps} · {step.stepBadge}
              </span>
            </div>
            <p className="text-[15.5px] leading-[1.75] text-[var(--ink-primary)]">
              <LookupText text={step.instructionZh} />
            </p>

            {step.eliminatedDistractors.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {step.eliminatedDistractors.map((el, eIdx) => (
                  <div
                    key={eIdx}
                    className="px-3 py-2 rounded-[10px] bg-[var(--surface-inset)]/70 text-xs sm:text-sm text-[var(--ink-secondary)] space-y-0.5"
                  >
                    <div className="font-medium text-[var(--status-danger)]">
                      排除 {el.label} · {el.trapTypeZh}
                    </div>
                    <div>{el.reasonZh}</div>
                  </div>
                ))}
              </div>
            )}

            {step.takeawayRuleZh && (
              <div className="text-xs sm:text-sm font-medium text-[var(--brand-text)]">
                解题铁律：{step.takeawayRuleZh}
              </div>
            )}

            {step.stepQuickCheck && (
              <DiagnosticQuickCheckCard
                check={step.stepQuickCheck}
                resetKey={`${spec.exampleId}:${resetKey}:step_${sIdx}`}
                badgeLabel={`步骤 ${sIdx + 1} 关键微判别`}
                accent={accent}
                onSolved={() =>
                  setStepCheckSolved((prev) => ({ ...prev, [sIdx]: true }))
                }
              />
            )}
          </div>
        ))}
      </div>

      {!isAllDone ? (
        <div className="flex justify-end pt-2">
          <button
            type="button"
            data-worked-example-advance="true"
            disabled={!activeGateCleared}
            onClick={handleAdvanceStep}
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-2 transition active:scale-[0.99]"
          >
            <span>
              {visibleStepCount < totalSteps
                ? `下一步推演 (${visibleStepCount} / ${totalSteps})`
                : '完成推演并揭晓答案总结'}
            </span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div
          data-worked-example-summary="true"
          className="border-l-2 border-[var(--status-success)] pl-4 py-1.5 space-y-1.5 pt-2 transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:translate-y-1.5"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-success)]">
            <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>慢镜头推演完成 · 终局答案总结</span>
          </div>
          <p className="text-[15.5px] leading-[1.75] text-[var(--ink-primary)]">
            <LookupText text={spec.answerSummaryZh} />
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div
      data-worked-example-id={spec.exampleId}
      data-no-context-ai={!isAllDone ? 'true' : undefined}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
            <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>慢镜头带做 · {spec.questionTypeLabel}</span>
          </span>
          <h3 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
            {spec.title}
          </h3>
        </div>
        <span className="text-xs font-mono font-medium text-[var(--ink-muted)] tabular-nums">
          推演进度 {visibleStepCount} / {totalSteps}
        </span>
      </div>

      {isSplitDesk ? (
        <div
          data-worked-example-split-desk="true"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-7 lg:max-h-[72dvh] lg:overflow-y-auto overscroll-contain lg:pr-2">
            {passageAndAudioSection}
          </div>
          <div className="lg:col-span-5 lg:max-h-[72dvh] lg:overflow-y-auto overscroll-contain lg:pl-1">
            {stepsAndStemSection}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {passageAndAudioSection}
          {stepsAndStemSection}
        </div>
      )}

      {!shouldMountTranscriptOrPassage && spec.modality === 'listening' && (
        <div className="text-xs text-[var(--ink-muted)] inline-flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>防透题保护中：推进至第 {revealStep} 步后自动展开听力原文台词对照</span>
        </div>
      )}
    </div>
  );
};

export default WorkedExampleStepper;
