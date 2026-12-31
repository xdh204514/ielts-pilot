import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  EyeOff,
  Wrench,
  X,
} from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../../engine/quizKeyboard';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { ErrorTag } from '../../types/pack';
import type { DrillComponentProps } from './types';

const OPTION_KEYS = 'ABCD';

export const SpotAndFixDrill: React.FC<DrillComponentProps<'spot_and_fix'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  isActive = true,
  deboxed = false,
  onResult,
}) => {
  const [phase, setPhase] = useState<'locate' | 'fix'>('locate');
  const [showGrammarHint, setShowGrammarHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [locateTries, setLocateTries] = useState(0);
  const [wrongSegIndices, setWrongSegIndices] = useState<number[]>([]);
  const [locateAutoRevealed, setLocateAutoRevealed] = useState(false);

  const [pickedChoiceIdx, setPickedChoiceIdx] = useState<number | null>(null);
  const [fixInput, setFixInput] = useState('');
  const [fixTries, setFixTries] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setPhase('locate');
    setShowGrammarHint(false);
    setHintsUsed(0);
    setLocateTries(0);
    setWrongSegIndices([]);
    setLocateAutoRevealed(false);
    setPickedChoiceIdx(null);
    setFixInput('');
    setFixTries(0);
    setStatus('answering');
  }, [lessonId, drillIndex, attemptNumber]);

  const shuffledChoices = useMemo(() => {
    if (drill.fixMode !== 'choice' || !drill.fixOptions || drill.fixOptions.length === 0) {
      return null;
    }
    const sh = shuffleOptions(
      drill.fixOptions,
      drill.correctFixIndex ?? 0,
      `${lessonId}:${drillIndex}:try${attemptNumber}`
    );
    return {
      options: sh.options,
      correctDisplayIndex: sh.correctIndex,
      rawIndices: sh.map,
    };
  }, [drill.correctFixIndex, drill.fixMode, drill.fixOptions, lessonId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';

  const activeChoiceDiagnosis = useMemo(() => {
    if (
      drill.fixMode !== 'choice' ||
      !shuffledChoices ||
      pickedChoiceIdx === null ||
      pickedChoiceIdx === shuffledChoices.correctDisplayIndex
    ) {
      return undefined;
    }
    const rawIdx = shuffledChoices.rawIndices[pickedChoiceIdx];
    return (drill.distractorDiagnoses || []).find((d) => d.optionIndex === rawIdx);
  }, [drill.distractorDiagnoses, drill.fixMode, pickedChoiceIdx, shuffledChoices]);

  const buildErrorTags = (extraTag?: ErrorTag): ErrorTag[] => {
    const tags: ErrorTag[] = [];
    if (extraTag) tags.push(extraTag);
    if (drill.errorTag && !tags.includes(drill.errorTag)) tags.push(drill.errorTag);
    return tags;
  };

  const handleToggleHint = () => {
    setShowGrammarHint((prev) => {
      if (!prev && !isFinal) {
        setHintsUsed((h) => (h === 0 ? 1 : h));
      }
      return !prev;
    });
  };

  const handlePickSegment = (segIdx: number) => {
    if (phase !== 'locate' || isFinal) return;
    playKeyClick();

    if (segIdx === drill.flawedSegmentIndex) {
      playSuccessDing();
      setPhase('fix');
      return;
    }

    playErrorThud();
    const nextLocateTries = locateTries + 1;
    setLocateTries(nextLocateTries);
    setWrongSegIndices((prev) => (prev.includes(segIdx) ? prev : [...prev, segIdx]));

    if (nextLocateTries >= 2) {
      setLocateAutoRevealed(true);
      setHintsUsed((h) => h + 1);
      setPhase('fix');
    }
  };

  const handleSubmitChoiceFix = (dispIdx: number) => {
    if (phase !== 'fix' || isFinal || status === 'retry' || !shuffledChoices) return;
    playKeyClick();
    setPickedChoiceIdx(dispIdx);
    const nextFixTries = fixTries + 1;
    setFixTries(nextFixTries);
    const userAnswer = shuffledChoices.options[dispIdx] || '';

    if (dispIdx === shuffledChoices.correctDisplayIndex) {
      if (locateAutoRevealed) {
        playErrorThud();
        setStatus('revealed');
        onResult({
          correct: false,
          score: 50,
          attempts: nextFixTries + locateTries,
          hintsUsed,
          revealed: true,
          userAnswer,
          diagnosticErrorTags: buildErrorTags(),
        });
      } else {
        playSuccessDing();
        const score = locateTries === 0 && nextFixTries === 1 && hintsUsed === 0 ? 100 : 85;
        setStatus('solved');
        onResult({
          correct: true,
          score,
          attempts: nextFixTries + locateTries,
          hintsUsed,
          revealed: false,
          userAnswer,
        });
      }
      return;
    }

    playErrorThud();
    const rawIdx = shuffledChoices.rawIndices[dispIdx];
    const diag = (drill.distractorDiagnoses || []).find((d) => d.optionIndex === rawIdx);
    const tags = buildErrorTags(diag?.errorTag);

    if (nextFixTries >= 2) {
      setStatus('revealed');
      onResult({
        correct: false,
        score: 0,
        attempts: nextFixTries + locateTries,
        hintsUsed,
        revealed: true,
        userAnswer,
        diagnosticErrorTags: tags,
      });
    } else {
      setStatus('retry');
      onResult({
        correct: false,
        score: 0,
        attempts: nextFixTries + locateTries,
        hintsUsed,
        revealed: false,
        userAnswer,
        diagnosticErrorTags: tags,
      });
    }
  };

  const handleSubmitInputFix = () => {
    if (phase !== 'fix' || isFinal || !fixInput.trim()) return;
    const nextFixTries = fixTries + 1;
    setFixTries(nextFixTries);
    const cleanedUser = fixInput.trim();
    const acceptedPool = [
      ...(drill.acceptedFixes || []),
      drill.correctedFullSentence,
    ].filter(Boolean);
    const ok = gradeEnglishInput(cleanedUser, { acceptedAnswers: acceptedPool }).isCorrect;

    if (ok) {
      if (locateAutoRevealed) {
        playErrorThud();
        setStatus('revealed');
        onResult({
          correct: false,
          score: 50,
          attempts: nextFixTries + locateTries,
          hintsUsed,
          revealed: true,
          userAnswer: cleanedUser,
          diagnosticErrorTags: buildErrorTags(),
        });
      } else {
        playSuccessDing();
        const score = locateTries === 0 && nextFixTries === 1 && hintsUsed === 0 ? 100 : 85;
        setStatus('solved');
        onResult({
          correct: true,
          score,
          attempts: nextFixTries + locateTries,
          hintsUsed,
          revealed: false,
          userAnswer: cleanedUser,
        });
      }
      return;
    }

    playErrorThud();
    const tags = buildErrorTags();
    if (nextFixTries >= 2) {
      setStatus('revealed');
      onResult({
        correct: false,
        score: 0,
        attempts: nextFixTries + locateTries,
        hintsUsed,
        revealed: true,
        userAnswer: cleanedUser,
        diagnosticErrorTags: tags,
      });
    } else {
      setStatus('retry');
      onResult({
        correct: false,
        score: 0,
        attempts: nextFixTries + locateTries,
        hintsUsed,
        revealed: false,
        userAnswer: cleanedUser,
        diagnosticErrorTags: tags,
      });
    }
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextFixTries = fixTries + 1;
    setFixTries(nextFixTries);
    setPhase('fix');
    setStatus('revealed');
    onResult({
      correct: false,
      score: 0,
      attempts: nextFixTries + locateTries,
      hintsUsed,
      revealed: true,
      userAnswer: fixInput.trim() || '(放弃)',
      diagnosticErrorTags: buildErrorTags(),
    });
  };

  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyActionRef.current = (e: KeyboardEvent) => {
    if (isFinal) return;
    if (phase === 'locate') {
      if (!isSafeQuizKeyEvent(e) || !/^[1-9]$/.test(e.key)) return;
      const segIdx = Number(e.key) - 1;
      if (segIdx < drill.segments.length && !wrongSegIndices.includes(segIdx)) {
        e.preventDefault();
        handlePickSegment(segIdx);
      }
      return;
    }
    if (drill.fixMode === 'choice' && shuffledChoices) {
      if (status === 'retry' && e.key === 'Enter') {
        if (!isSafeQuizKeyEvent(e, { isEnterAction: true })) return;
        e.preventDefault();
        setPickedChoiceIdx(null);
        setStatus('answering');
        return;
      }
      if (status === 'answering' && isSafeQuizKeyEvent(e)) {
        const optIdx = matchChoiceKeyIndex(e.key, Math.min(4, shuffledChoices.options.length));
        if (optIdx >= 0) {
          e.preventDefault();
          handleSubmitChoiceFix(optIdx);
        }
      }
    }
  };

  useEffect(() => {
    if (!isActive || isFinal) return;
    const onKeyDown = (e: KeyboardEvent) => keyActionRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, isFinal]);

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isFinal ? 'true' : undefined} className={outerCls}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          <Wrench className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>微练 {drillIndex + 1} · {drill.title}</span>
        </span>
        <span className="text-xs font-medium text-[var(--ink-muted)]">
          {phase === 'locate' ? '第一步：点击句中语法/搭配病灶片段' : '第二步：修正已定位病灶'}
        </span>
      </div>

      <p className="text-[15px] sm:text-base font-medium text-[var(--ink-primary)] leading-relaxed">
        {drill.zhIntent}
      </p>

      {drill.grammarHint && (
        <div className="space-y-2">
          {!isFinal && (
            <button
              type="button"
              data-spot-fix-hint-btn="true"
              onClick={handleToggleHint}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
            >
              {showGrammarHint ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>隐藏句法线索</span>
                </>
              ) : (
                <>
                  <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>查看句法线索</span>
                </>
              )}
            </button>
          )}
          <HydraulicCollapse
            open={showGrammarHint || isFinal}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:ghint`}
          >
            <div
              data-spot-fix-hint-body="true"
              className="border-l-2 border-[var(--brand-text)] pl-4 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed"
            >
              <strong className="font-semibold text-[var(--ink-primary)]">句法线索：</strong>
              {drill.grammarHint}
            </div>
          </HydraulicCollapse>
        </div>
      )}

      {/* Phase A: Segment Chips (zero upfront underline/highlight before click!) */}
      <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap gap-2">
        {drill.segments.map((seg, idx) => {
          const isFlawed = idx === drill.flawedSegmentIndex;
          const isWrongClicked = wrongSegIndices.includes(idx);
          let chipCls =
            'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]';

          if (phase === 'fix' && isFlawed) {
            chipCls =
              'border-[var(--status-danger)] bg-[var(--status-danger)]/[0.08] text-[var(--status-danger)] line-through font-medium';
          } else if (isWrongClicked) {
            chipCls =
              'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-muted)] opacity-65';
          }

          return (
            <button
              key={`${seg}_${idx}`}
              type="button"
              data-spot-segment={idx}
              disabled={phase !== 'locate' || isWrongClicked}
              onClick={() => handlePickSegment(idx)}
              className={`min-h-[44px] px-3.5 py-2 rounded-[10px] border font-editorial-serif text-[16px] leading-snug transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${chipCls}`}
            >
              {seg}
            </button>
          );
        })}
      </div>

      <HydraulicCollapse
        open={phase === 'locate' && locateTries === 1}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:loc1`}
      >
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 stroke-[1.75]" aria-hidden="true" />
          <span>所选片段语法正确，请重新审视谓语、主谓一致或搭配边界（还剩 1 次定位机会）</span>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={locateAutoRevealed && phase === 'fix' && !isFinal}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:locauto`}
      >
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 stroke-[1.75]" aria-hidden="true" />
          <span>已自动标出病灶片段（本题将排入本阶末尾重练），请继续完成下方微改写修复。</span>
        </div>
      </HydraulicCollapse>

      {/* Phase B: Fix Mode (choice or input) */}
      <HydraulicCollapse
        open={phase === 'fix'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:phaseb`}
      >
        <div data-spot-fix-phase-b="true" className="pt-3 border-t border-[var(--border-hairline)] space-y-4">
          {drill.fixMode === 'choice' && shuffledChoices ? (
            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                请选择可替换病灶「{drill.segments[drill.flawedSegmentIndex]}」的正确表达：
              </div>
              {shuffledChoices.options.map((opt, oIdx) => {
                const isChosen = pickedChoiceIdx === oIdx;
                const isRight = shuffledChoices.correctDisplayIndex === oIdx;
                let rowCls =
                  'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]';
                if (isFinal) {
                  if (isRight) {
                    rowCls =
                      'border-[var(--status-success)] bg-[var(--status-success)]/[0.08] text-[var(--status-success)] font-medium';
                  } else if (isChosen) {
                    rowCls =
                      'border-[var(--status-danger)] bg-[var(--status-danger)]/[0.08] text-[var(--status-danger)] line-through';
                  }
                } else if (status === 'retry' && isChosen) {
                  rowCls =
                    'border-[var(--status-danger)] bg-[var(--status-danger)]/[0.08] text-[var(--status-danger)]';
                }

                return (
                  <button
                    key={oIdx}
                    type="button"
                    data-spot-fix-option={oIdx}
                    disabled={isFinal || status === 'retry'}
                    onClick={() => handleSubmitChoiceFix(oIdx)}
                    className={`press-soft w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-left flex items-start gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${rowCls}`}
                  >
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-md text-xs font-mono font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                        isFinal && isRight
                          ? 'bg-[var(--status-success)] text-white'
                          : (isFinal && isChosen && !isRight) || (status === 'retry' && isChosen)
                            ? 'bg-[var(--status-danger)] text-white'
                            : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {isFinal && isRight ? (
                        <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                      ) : (isFinal && isChosen && !isRight) || (status === 'retry' && isChosen) ? (
                        <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                      ) : (
                        OPTION_KEYS[oIdx] || oIdx + 1
                      )}
                    </span>
                    <span className="min-w-0 flex-1 break-words font-editorial-serif text-[15.5px] leading-relaxed">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                请输入修正后的局部片段或完整正确整句：
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  aria-label="输入修正后的词组或完整整句"
                  data-spot-fix-input="true"
                  value={fixInput}
                  disabled={isFinal}
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="off"
                  placeholder="输入修正后的词组或完整整句..."
                  onChange={(e) => {
                    setFixInput(e.target.value);
                    if (status === 'retry') setStatus('answering');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && fixInput.trim() && !isFinal) {
                      handleSubmitInputFix();
                    }
                  }}
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-[16px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-text)] focus:ring-2 focus:ring-[var(--brand-primary)]"
                />
                {!isFinal && (
                  <button
                    type="button"
                    data-spot-fix-submit="true"
                    disabled={!fixInput.trim()}
                    onClick={handleSubmitInputFix}
                    className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium shrink-0 transition"
                  >
                    {fixTries >= 1 ? '提交第二次改写' : '核对改写'}
                  </button>
                )}
              </div>
            </div>
          )}

          <HydraulicCollapse
            open={Boolean(activeChoiceDiagnosis && (status === 'retry' || isFinal))}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:cdiag`}
          >
            {activeChoiceDiagnosis && (
              <div
                data-spot-fix-diagnosis="true"
                className="border-l-2 border-[var(--status-danger)] pl-3.5 py-1 space-y-1 text-sm leading-relaxed"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
                  <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>错改病因诊断</span>
                </div>
                <p className="text-[var(--ink-primary)] text-pretty">
                  <LookupText text={activeChoiceDiagnosis.diagnosisZh} />
                </p>
              </div>
            )}
          </HydraulicCollapse>

          {status === 'retry' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleGiveUp}
                className="min-h-[38px] px-2 text-xs font-medium text-[var(--status-danger)] hover:underline"
              >
                放弃并揭晓标准升格句
              </button>
              {drill.fixMode === 'choice' && (
                <button
                  type="button"
                  data-spot-fix-retry-btn="true"
                  onClick={() => {
                    setPickedChoiceIdx(null);
                    setStatus('answering');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-xs sm:text-sm font-medium transition"
                >
                  重新选择（剩 1 次机会）
                </button>
              )}
            </div>
          )}
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={isFinal}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:final`}
      >
        <div
          data-spot-fix-final="true"
          className={`border-l-2 pl-4 py-1.5 space-y-2 ${
            status === 'solved' ? 'border-[var(--status-success)]' : 'border-[var(--brand-text)]'
          }`}
        >
          <div
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              status === 'solved' ? 'text-[var(--status-success)]' : 'text-[var(--brand-text)]'
            }`}
          >
            {status === 'solved' ? (
              <>
                <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>病灶定位与改写准确</span>
              </>
            ) : (
              <>
                <BookOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>标准升格整句与病理拆解</span>
              </>
            )}
          </div>
          <p className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)] font-medium">
            <LookupText text={drill.correctedFullSentence} />
          </p>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)] text-pretty">
            <LookupText text={drill.explanationZh} />
          </p>
        </div>
      </HydraulicCollapse>
    </div>
  );
};

export default SpotAndFixDrill;
