import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, Compass, EyeOff } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import {
  computePureCharDiff,
  type PureSpellDiffResult,
} from '../../engine/spellDiff';
import { DrillAudioBar } from './DrillAudioBar';
import type { DrillComponentProps } from './types';

export const ListeningClozeDrill: React.FC<DrillComponentProps<'guided_listening_cloze'>> = ({
  drill,
  drillIndex,
  lessonId,
  audioSpriteRef,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');
  const [diff, setDiff] = useState<PureSpellDiffResult | null>(null);
  const [showGrammarTip, setShowGrammarTip] = useState(false);

  useEffect(() => {
    setInput('');
    setAttempts(0);
    setStatus('idle');
    setDiff(null);
    setShowGrammarTip(false);
  }, [lessonId, drillIndex, attemptNumber]);

  const isLocked = status === 'solved' || status === 'revealed';

  const handleCheck = () => {
    if (isLocked || !input.trim()) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const userAnswer = input.trim() || '(未填)';
    const ok = gradeEnglishInput(input, { acceptedAnswers: drill.answers }).isCorrect;
    if (ok) {
      playSuccessDing();
      setStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setDiff(computePureCharDiff(drill.answers[0], input));
      setStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
    } else {
      setStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
    }
  };

  const handleGiveUp = () => {
    if (isLocked) return;
    const nextAttempts = attempts + 1;
    const userAnswer = input.trim() || '(放弃未填)';
    setAttempts(nextAttempts);
    setDiff(computePureCharDiff(drill.answers[0], input));
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isLocked ? 'true' : undefined} className={outerCls}>
      <div className="space-y-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · 语法预判 + 语境听写
        </span>
        <DrillAudioBar
          lessonId={lessonId}
          drillIndex={drillIndex}
          audioSpriteRef={audioSpriteRef}
          speakText={drill.speakText}
          primaryLabel="播放语境听写"
          allowTranscriptReveal={isLocked}
        />
      </div>

      {drill.grammarTip && (
        <div className="space-y-2">
          {!isLocked && (
            <button
              type="button"
              onClick={() => setShowGrammarTip((v) => !v)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
            >
              {showGrammarTip ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>隐藏审题预判</span>
                </>
              ) : (
                <>
                  <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>查看审题预判提示</span>
                </>
              )}
            </button>
          )}
          <HydraulicCollapse
            open={showGrammarTip || isLocked}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:gtip`}
          >
            <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
              <strong className="font-semibold text-[var(--ink-primary)]">考场先审题预判：</strong>
              {drill.grammarTip}
            </div>
          </HydraulicCollapse>
        </div>
      )}

      <div className="py-3 border-y border-[var(--border-hairline)] font-editorial-serif text-[16.5px] sm:text-[17px] leading-[2.1] text-[var(--ink-primary)] flex flex-wrap items-center gap-2.5">
        <span>
          <LookupText text={drill.contextBefore} />
        </span>
        <input
          type="text"
          aria-label="语境听写答案输入"
          value={input}
          disabled={isLocked}
          onChange={(e) => {
            if (isLocked) return;
            setInput(e.target.value);
            if (status === 'retry') setStatus('idle');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim() && !isLocked) {
              handleCheck();
            }
          }}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="听音填入答案词..."
          className={`min-h-[44px] w-48 max-w-full px-3.5 py-1.5 rounded-[10px] border text-[16px] font-editorial-serif focus:outline-none transition ${
            status === 'solved'
              ? 'border-[var(--status-success)]/60 bg-[var(--status-success)]/[0.06] text-[var(--status-success)] font-medium'
              : status === 'retry' || status === 'revealed'
                ? 'border-[var(--status-danger)]/60 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]'
                : 'bg-[var(--surface-card)] border-[var(--border-strong)] text-[var(--ink-primary)] focus:border-[var(--brand-text)] focus:ring-2 focus:ring-[var(--brand-primary)]/20'
          }`}
        />
        <span>
          <LookupText text={drill.contextAfter} />
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {attempts >= 1 && !isLocked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-2 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              放弃并查看答案（排入课末重练）
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={!input.trim() || isLocked}
          onClick={handleCheck}
          className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
        >
          {attempts >= 1 && !isLocked ? '第二次核对拼写' : '核对拼写'}
        </button>
      </div>

      <HydraulicCollapse
        open={status === 'retry'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:retry`}
      >
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 stroke-[1.75]" aria-hidden="true" />
          <span>拼写或单复数词尾有误，请结合审题语法线索重听再试一次（暂不揭晓答案）</span>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={status === 'solved'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:solved`}
      >
        <div className="border-l-2 border-[var(--status-success)] pl-4 py-1 text-sm text-[var(--status-success)] flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 stroke-[1.75]" aria-hidden="true" />
          <span>
            拼写完全准确 · 标准答案：
            <span className="font-editorial-serif text-base ml-1">
              <LookupText text={drill.answers[0]} />
            </span>
          </span>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={status === 'revealed'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:rev`}
      >
        <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2">
          <div className="inline-flex flex-wrap items-center gap-1.5 text-sm text-[var(--ink-primary)] font-medium">
            <BookOpen
              className="w-4 h-4 shrink-0 stroke-[1.75] text-[var(--brand-text)]"
              aria-hidden="true"
            />
            <span>标准拼写揭晓（已排入课末重练）：</span>
            <span className="font-editorial-serif text-base font-semibold">
              <LookupText text={drill.answers[0]} />
            </span>
          </div>
          {diff && (
            <div className="font-mono text-sm tracking-wide">
              {diff.segments.map((op, i) => (
                <span
                  key={i}
                  className={
                    op.type === 'eq'
                      ? 'text-[var(--status-success)]'
                      : op.type === 'missing'
                        ? 'px-0.5 underline decoration-2 text-[var(--status-warning)] font-semibold'
                        : 'line-through text-[var(--status-danger)]'
                  }
                >
                  {op.type === 'missing' ? `[漏:${op.ch}]` : op.ch}
                </span>
              ))}
            </div>
          )}
        </div>
      </HydraulicCollapse>
    </div>
  );
};
