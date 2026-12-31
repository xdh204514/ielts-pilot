import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, ChevronDown, FileText } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import { checkGapWordLimit } from './grading';
import { DrillAudioBar } from './DrillAudioBar';
import type { DrillComponentProps } from './types';

const VARIANT_LABELS: Record<string, string> = {
  summary: '摘要原词填空 (Summary)',
  sentence: '句子原词填空',
  note: '笔记提纲填空 (Note)',
  table: '表格结构化填空 (Table)',
  flowchart: '工序流程图填空 (Flowchart)',
};

const BANK_KEYS = 'ABCDEFGHIJKLMNOP';

export const GapCompletionDrill: React.FC<DrillComponentProps<'gap_completion'>> = ({
  drill,
  drillIndex,
  lessonId,
  audioSpriteRef,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [inputs, setInputs] = useState<string[]>(() => drill.answers.map(() => ''));
  const [activeGapIdx, setActiveGapIdx] = useState<number>(0);
  const [lockedRight, setLockedRight] = useState<Record<number, boolean>>({});
  const [overLimitSlots, setOverLimitSlots] = useState<Record<number, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setInputs(drill.answers.map(() => ''));
    setActiveGapIdx(0);
    setLockedRight({});
    setOverLimitSlots({});
    setAttempts(0);
    setStatus('answering');
    return () => {
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [lessonId, drillIndex, attemptNumber, drill.answers]);

  const isFinal = status === 'solved' || status === 'revealed';
  const allNonEmpty = inputs.every((val, idx) => Boolean(lockedRight[idx] || val.trim()));

  const handleSubmit = () => {
    if (!allNonEmpty || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<number, boolean> = {};
    const nextOver: Record<number, boolean> = {};
    let allOk = true;

    drill.answers.forEach((acceptedList, idx) => {
      const val = inputs[idx] || '';
      const limitCheck = checkGapWordLimit(drill.wordLimit, val);
      if (!limitCheck.withinLimit) {
        nextOver[idx] = true;
        nextRight[idx] = false;
        allOk = false;
        return;
      }
      const ok = gradeEnglishInput(val, { acceptedAnswers: acceptedList }).isCorrect;
      nextRight[idx] = ok;
      if (!ok) allOk = false;
    });

    setLockedRight(nextRight);
    setOverLimitSlots(nextOver);
    const userAnswer = inputs.map((v) => v.trim() || '(未填)').join(' / ');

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
    setInputs((prev) => prev.map((v, idx) => (lockedRight[idx] ? v : '')));
    setOverLimitSlots({});
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    const userAnswer = inputs.map((v) => v.trim() || '(放弃未填)').join(' / ');
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  const handlePickBankChip = (word: string) => {
    if (isFinal || status === 'retry') return;
    playKeyClick();
    let targetSlot = activeGapIdx;
    if (targetSlot < 0 || targetSlot >= inputs.length || lockedRight[targetSlot]) {
      const firstEmpty = inputs.findIndex((val, i) => !lockedRight[i] && !val.trim());
      targetSlot = firstEmpty !== -1 ? firstEmpty : inputs.findIndex((_, i) => !lockedRight[i]);
    }
    if (targetSlot < 0) return;
    setInputs((prev) => prev.map((x, i) => (i === targetSlot ? word : x)));
    const nextOpen = inputs.findIndex((val, i) => i > targetSlot && !lockedRight[i] && !val.trim());
    if (nextOpen !== -1) setActiveGapIdx(nextOpen);
  };

  // Render template lines with inline input boxes for [0], [1], ...
  const renderTemplateWithGaps = () => {
    const lines = drill.template.split('\n');
    return lines.map((line, lIdx) => {
      const parts = line.split(/(\[\d+\])/g);
      return (
        <div key={lIdx} className="leading-[2.15]">
          {parts.map((part, pIdx) => {
            const m = part.match(/^\[(\d+)\]$/);
            if (!m) return <LookupText key={pIdx} text={part} />;
            const slotIdx = Number(m[1]);
            const locked = isFinal || status === 'retry' || Boolean(lockedRight[slotIdx]);
            const wasRight = lockedRight[slotIdx];
            const overLim = overLimitSlots[slotIdx];

            let borderCls =
              'bg-[var(--surface-card)] border-[var(--border-strong)] text-[var(--ink-primary)] focus:border-[var(--brand-text)] focus:ring-2 focus:ring-[var(--brand-primary)]/20';
            if (isFinal || status === 'retry') {
              borderCls = wasRight
                ? 'border-[var(--status-success)]/60 bg-[var(--status-success)]/[0.06] text-[var(--status-success)] font-medium'
                : 'border-[var(--status-danger)]/60 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
            }

            return (
              <span key={pIdx} className="inline-flex flex-wrap items-center gap-1.5 mx-1 align-middle max-w-full">
                <span className="text-xs font-sans font-mono font-medium text-[var(--ink-muted)]">
                  ({slotIdx + 1})
                </span>
                <input
                  type="text"
                  aria-label={`填空题第 ${slotIdx + 1} 空`}
                  value={inputs[slotIdx] || ''}
                  disabled={locked}
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="off"
                  placeholder={`空 ${slotIdx + 1}`}
                  onFocus={() => setActiveGapIdx(slotIdx)}
                  onChange={(e) => {
                    const val = e.target.value;
                    setActiveGapIdx(slotIdx);
                    setInputs((prev) => prev.map((x, i) => (i === slotIdx ? val : x)));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && allNonEmpty && status === 'answering') {
                      handleSubmit();
                    }
                  }}
                  className={`w-40 sm:w-48 max-w-full min-h-[44px] px-3 py-1.5 rounded-[10px] border text-[16px] font-editorial-serif focus:outline-none transition ${borderCls}`}
                />
                {overLim && (
                  <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[var(--status-warning)]">
                    <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>超字数在考试中零分</span>
                  </span>
                )}
                {isFinal && !wasRight && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--status-success)]/[0.1] text-[var(--status-success)] font-editorial-serif text-[15px] font-medium">
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{drill.answers[slotIdx]?.[0]}</span>
                  </span>
                )}
              </span>
            );
          })}
        </div>
      );
    });
  };

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isFinal ? 'true' : undefined} className={outerCls}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
            微练 {drillIndex + 1} · {drill.title || VARIANT_LABELS[drill.variant]}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] border border-[var(--border-hairline)] font-mono text-xs font-medium text-[var(--ink-primary)]">
            字数限制: {drill.wordLimit}
          </span>
        </div>

        {drill.source === 'listening' && (Boolean(drill.audioScript?.length) || Boolean(audioSpriteRef)) && (
          <DrillAudioBar
            lessonId={lessonId}
            drillIndex={drillIndex}
            audioSpriteRef={audioSpriteRef}
            audioScript={drill.audioScript}
            primaryLabel="播放录音"
            allowTranscriptReveal={isFinal}
          />
        )}
      </div>

      {drill.source === 'reading' && drill.passage && (
        <div className="pb-5 border-b border-[var(--border-hairline)] font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)]">
          <LookupText text={drill.passage} />
        </div>
      )}

      {drill.wordBank && drill.wordBank.length > 0 && (
        <div
          data-word-bank="true"
          className="p-3.5 rounded-[10px] bg-[var(--surface-inset)] space-y-2"
        >
          <div className="text-xs font-medium text-[var(--ink-muted)]">
            候选词库（点击词块填入当前激活空位 #{activeGapIdx + 1}）：
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {drill.wordBank.map((word, wIdx) => {
              const used = inputs.some(
                (inp) => inp.trim().toLowerCase() === word.trim().toLowerCase()
              );
              return (
                <button
                  key={`${word}_${wIdx}`}
                  type="button"
                  data-word-bank-chip={word}
                  disabled={isFinal || status === 'retry'}
                  onClick={() => handlePickBankChip(word)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-[10px] border text-left inline-flex items-center gap-2 transition active:scale-[0.99] ${
                    used
                      ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="w-5 h-5 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center justify-center shrink-0">
                    {BANK_KEYS[wIdx] || wIdx + 1}
                  </span>
                  <span className="font-editorial-serif text-[15px]">{word}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="font-editorial-serif text-[16.5px] sm:text-[17px] text-[var(--ink-primary)] space-y-3">
        {renderTemplateWithGaps()}
      </div>

      <HydraulicCollapse
        open={Object.values(overLimitSlots).some(Boolean)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:overlim`}
      >
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 stroke-[1.75]" aria-hidden="true" />
          <span>
            检测到超字数答案：超字数在考试中零分。本题严格要求{' '}
            <code className="font-mono font-medium">{drill.wordLimit}</code>。
          </span>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={Boolean(isFinal && drill.explanation)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:exp`}
      >
        {drill.explanation && (
          <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-text)]">
              <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>原词定位解析</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] text-pretty">
              <LookupText text={drill.explanation} />
            </p>
          </div>
        )}
      </HydraulicCollapse>

      <HydraulicCollapse
        open={Boolean(isFinal && drill.audioScript)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:script`}
      >
        {drill.audioScript && (
          <details className="group pt-4 border-t border-[var(--border-hairline)]">
            <summary className="list-none inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer select-none [&::-webkit-details-marker]:hidden">
              <FileText className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>查看本段听力录音原文</span>
              <ChevronDown
                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-3 border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2 font-editorial-serif text-[15.5px] leading-[1.7] text-[var(--ink-primary)]">
              {drill.audioScript.map((line, i) => (
                <p key={i}>
                  <strong className="font-sans text-xs font-mono font-semibold text-[var(--ink-secondary)] mr-2">
                    Speaker {line.speaker}:
                  </strong>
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
              放弃并揭晓原词答案（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="min-h-[44px] px-5 py-2 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-sm font-medium transition active:scale-[0.99]"
          >
            重填错误空位（暂不揭晓答案 · 剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allNonEmpty}
              onClick={handleSubmit}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
            >
              {attempts >= 1 ? '提交第二次填写' : '核对字数与拼写'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
