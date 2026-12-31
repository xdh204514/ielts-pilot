import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { shuffleArray } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { AudioSpriteRef, DrillResult, ScaffoldedDrill } from '../../types/curriculum';
import { DrillAudioBar } from './DrillAudioBar';

type MatchingDrillUnion = Extract<ScaffoldedDrill, { kind: 'matching' | 'matching_headings' }>;

interface MatchingDrillProps {
  drill: MatchingDrillUnion;
  drillIndex: number;
  lessonId: string;
  audioSpriteRef?: AudioSpriteRef;
  attemptNumber?: number;
  deboxed?: boolean;
  onResult: (result: DrillResult) => void;
}

const LETTERS = 'ABCDEFGHIJKL';

export const MatchingDrill: React.FC<MatchingDrillProps> = ({
  drill,
  drillIndex,
  lessonId,
  audioSpriteRef,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [activeItemIdx, setActiveItemIdx] = useState(0);
  const [draftPicks, setDraftPicks] = useState<Record<number, number>>({});
  const [lockedRight, setLockedRight] = useState<Record<number, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setActiveItemIdx(0);
    setDraftPicks({});
    setLockedRight({});
    setAttempts(0);
    setStatus('answering');
    return () => {
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [lessonId, drillIndex, attemptNumber]);

  const preserveOrder = Boolean(drill.kind === 'matching' && drill.preserveOptionOrder);

  const shuffledPool = useMemo(() => {
    const tagged = drill.options.map((text, origOptIdx) => ({ text, origOptIdx }));
    const sh = preserveOrder
      ? tagged
      : shuffleArray(tagged, `${lessonId}:match:${drillIndex}:att_${attemptNumber}`).items;
    const origToDisplay = new Map<number, number>();
    sh.forEach((entry, dispIdx) => origToDisplay.set(entry.origOptIdx, dispIdx));
    return {
      displayOptions: sh.map((x) => x.text),
      expectedDisplayAnswers: drill.answer.map((origIdx) => origToDisplay.get(origIdx) ?? 0),
    };
  }, [drill.options, drill.answer, preserveOrder, lessonId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';
  const allPicked = drill.items.every((_, idx) => draftPicks[idx] !== undefined);
  const hasAudio = Boolean(
    drill.kind === 'matching' && (drill.audioScript?.length || audioSpriteRef)
  );

  const handlePickOption = (dispOptIdx: number) => {
    if (isFinal || status === 'retry' || lockedRight[activeItemIdx]) return;
    playKeyClick();
    const next = { ...draftPicks, [activeItemIdx]: dispOptIdx };
    setDraftPicks(next);
    const nextUnfilled = drill.items.findIndex(
      (_, i) => i > activeItemIdx && !lockedRight[i] && next[i] === undefined
    );
    if (nextUnfilled !== -1) setActiveItemIdx(nextUnfilled);
  };

  const handleSubmit = () => {
    if (!allPicked || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<number, boolean> = {};
    let allOk = true;
    drill.items.forEach((_, idx) => {
      const ok = draftPicks[idx] === shuffledPool.expectedDisplayAnswers[idx];
      nextRight[idx] = ok;
      if (!ok) allOk = false;
    });
    setLockedRight(nextRight);
    const userAnswer = drill.items
      .map(
        (it, idx) =>
          `${it} -> ${draftPicks[idx] !== undefined ? shuffledPool.displayOptions[draftPicks[idx]] : '?'}`
      )
      .join(' | ');

    if (allOk) {
      playSuccessDing();
      setStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
    } else {
      setStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
    }
  };

  const handleRetry = () => {
    if (status !== 'retry') return;
    const kept: Record<number, number> = {};
    let firstWrong = -1;
    drill.items.forEach((_, idx) => {
      if (lockedRight[idx]) kept[idx] = draftPicks[idx];
      else if (firstWrong === -1) firstWrong = idx;
    });
    setDraftPicks(kept);
    if (firstWrong !== -1) setActiveItemIdx(firstWrong);
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    const userAnswer = drill.items
      .map(
        (it, idx) =>
          `${it} -> ${draftPicks[idx] !== undefined ? shuffledPool.displayOptions[draftPicks[idx]] : '(放弃未配)'}`
      )
      .join(' | ');
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isFinal ? 'true' : undefined} className={outerCls}>
      <div className="space-y-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · {drill.title}
        </span>
        {hasAudio && drill.kind === 'matching' && (
          <DrillAudioBar
            lessonId={lessonId}
            drillIndex={drillIndex}
            audioSpriteRef={audioSpriteRef}
            audioScript={drill.audioScript}
            primaryLabel="播放讨论录音"
            allowTranscriptReveal={isFinal}
          />
        )}
      </div>

      {(!hasAudio || isFinal) && drill.paragraphs && drill.paragraphs.length > 0 && (
        <div className="pb-5 border-b border-[var(--border-hairline)] space-y-3.5 font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)]">
          {drill.paragraphs.map((p) => (
            <p key={p.label}>
              <strong className="inline-flex items-center justify-center px-1.5 py-0.5 mr-2 rounded-md bg-[var(--surface-inset)] font-sans font-mono text-xs font-medium text-[var(--ink-secondary)] align-baseline">
                {p.label}
              </strong>
              <LookupText text={p.text} />
            </p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left: Items to match */}
        <div className="md:col-span-5 space-y-2">
          <div className="text-xs font-medium text-[var(--ink-muted)]">1. 点选待配对题项：</div>
          {drill.items.map((itemText, idx) => {
            const pickedDisp = draftPicks[idx];
            const expDisp = shuffledPool.expectedDisplayAnswers[idx];
            const wasRight = lockedRight[idx];
            const isAct = activeItemIdx === idx && !isFinal && status !== 'retry';

            let itemRowCls =
              'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
            if (isAct) {
              itemRowCls =
                'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
            }

            let badgeCls = 'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
            if (isFinal) {
              badgeCls =
                pickedDisp === expDisp
                  ? 'bg-[var(--status-success)]/[0.12] text-[var(--status-success)]'
                  : 'bg-[var(--status-danger)]/[0.12] text-[var(--status-danger)]';
            } else if (status === 'retry') {
              badgeCls = wasRight
                ? 'bg-[var(--status-success)]/[0.12] text-[var(--status-success)]'
                : 'bg-[var(--status-danger)]/[0.12] text-[var(--status-danger)]';
            } else if (pickedDisp !== undefined) {
              badgeCls = 'bg-[var(--brand-primary)] text-white';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isFinal || status === 'retry' || Boolean(wasRight)}
                onClick={() => setActiveItemIdx(idx)}
                className={`press-soft w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${itemRowCls}`}
              >
                <span className="min-w-0 flex-1 break-words text-[15px] leading-snug">
                  <span className="font-mono text-xs font-medium text-[var(--ink-muted)] mr-2">
                    Q{idx + 1}.
                  </span>
                  <span className="font-editorial-serif">{itemText}</span>
                </span>
                <span
                  className={`px-2 min-w-6 h-6 rounded-md font-mono text-xs font-medium inline-flex items-center justify-center gap-1 shrink-0 ${badgeCls}`}
                >
                  <span>{pickedDisp !== undefined ? LETTERS[pickedDisp] : '?'}</span>
                  {isFinal && pickedDisp !== expDisp && (
                    <>
                      <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                      <span>{LETTERS[expDisp]}</span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Option box A-G */}
        <div className="md:col-span-7 space-y-2">
          <div className="text-xs font-medium text-[var(--ink-muted)]">
            2. 为当前激活的 Q{activeItemIdx + 1} 点选对应选项：
          </div>
          {shuffledPool.displayOptions.map((optText, dispIdx) => {
            const pickedForActive = draftPicks[activeItemIdx] === dispIdx;
            const rowCls = pickedForActive
              ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
              : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';

            return (
              <button
                key={dispIdx}
                type="button"
                disabled={isFinal || status === 'retry'}
                onClick={() => handlePickOption(dispIdx)}
                className={`press-soft w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-left flex items-start gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
              >
                <span className="mt-0.5 w-6 h-6 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] inline-flex items-center justify-center shrink-0">
                  {LETTERS[dispIdx]}
                </span>
                <span className="min-w-0 flex-1 break-words text-[15px] leading-relaxed font-editorial-serif">
                  {optText}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <HydraulicCollapse
        open={Boolean(isFinal && drill.explanation)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:exp`}
      >
        {drill.explanation && (
          <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-text)]">
              <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>配对定位解析</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] text-pretty">
              <LookupText text={drill.explanation} />
            </p>
          </div>
        )}
      </HydraulicCollapse>

      <HydraulicCollapse
        open={Boolean(isFinal && hasAudio && drill.kind === 'matching' && drill.audioScript)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:script`}
      >
        {hasAudio && drill.kind === 'matching' && drill.audioScript && (
          <details
            data-matching-transcript-drawer="true"
            className="group rounded-[10px] bg-[var(--surface-inset)] px-4 py-3"
          >
            <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-secondary)] select-none [&::-webkit-details-marker]:hidden">
              <span>查看听力对话原文</span>
              <ChevronDown
                className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180 shrink-0"
                aria-hidden="true"
              />
            </summary>
            <div className="pt-3 space-y-2 font-editorial-serif text-[15px] leading-relaxed text-[var(--ink-primary)]">
              {drill.audioScript.map((line, lIdx) => (
                <p key={lIdx}>
                  <span className="font-sans font-mono text-xs font-medium text-[var(--ink-muted)] mr-2">
                    Speaker {line.speaker}:
                  </span>
                  <LookupText text={line.text} />
                </p>
              ))}
            </div>
          </details>
        )}
      </HydraulicCollapse>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-2 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              放弃并查看配对解析（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="min-h-[44px] px-5 py-2 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-sm font-medium transition active:scale-[0.99]"
          >
            重配错误项（暂不揭晓答案 · 剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allPicked}
              onClick={handleSubmit}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
            >
              {attempts >= 1 ? '提交第二次配对' : '锁定并核对配对'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
