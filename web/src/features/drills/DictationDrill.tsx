import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Ear, EyeOff, Lightbulb } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import { DrillAudioBar } from './DrillAudioBar';
import type { DrillComponentProps } from './types';

export const DictationDrill: React.FC<DrillComponentProps<'sentence_dictation'>> = ({
  drill,
  drillIndex,
  lessonId,
  audioSpriteRef,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [attempts, setAttempts] = useState(0);
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');
  const [slotResults, setSlotResults] = useState<Record<number, boolean>>({});
  const [showPhoneticTip, setShowPhoneticTip] = useState(false);

  useEffect(() => {
    setInputs({});
    setAttempts(0);
    setCheckedStatus('idle');
    setSlotResults({});
    setShowPhoneticTip(false);
  }, [lessonId, drillIndex, attemptNumber]);

  const chunks = drill.template.split(/(\[\d+\])/g);
  const slotCnt = drill.expectedWords.length;
  const allFilled = Array.from({ length: slotCnt }).every((_, i) => Boolean(inputs[i]?.trim()));
  const locked = checkedStatus === 'solved' || checkedStatus === 'revealed';

  const handleCheck = () => {
    if (locked || !allFilled) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const perSlot: Record<number, boolean> = {};
    let allOk = true;
    drill.expectedWords.forEach((exp, i) => {
      const ok = gradeEnglishInput(inputs[i] || '', exp).isCorrect;
      perSlot[i] = ok;
      if (!ok) allOk = false;
    });
    setSlotResults(perSlot);

    const userAnswer = Array.from({ length: slotCnt })
      .map((_, i) => (inputs[i] || '').trim() || '(未填)')
      .join(' / ');

    if (allOk) {
      playSuccessDing();
      setCheckedStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setCheckedStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
    } else {
      setCheckedStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
    }
  };

  const handleGiveUp = () => {
    if (locked) return;
    const nextAttempts = attempts + 1;
    const userAnswer = Array.from({ length: slotCnt })
      .map((_, i) => (inputs[i] || '').trim() || '(放弃未填)')
      .join(' / ');
    setAttempts(nextAttempts);
    setCheckedStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  const outerCls = deboxed
    ? 'space-y-5'
    : 'p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] space-y-5';

  return (
    <div data-no-context-ai={!locked ? 'true' : undefined} className={outerCls}>
      <div className="space-y-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · 连读语流逐句精听挖空
        </span>
        <DrillAudioBar
          lessonId={lessonId}
          drillIndex={drillIndex}
          audioSpriteRef={audioSpriteRef}
          speakText={drill.speakText}
          primaryLabel="播放精听语流"
          allowTranscriptReveal={locked}
        />
      </div>

      {drill.phoneticTip && (
        <div className="space-y-2">
          {!locked && (
            <button
              type="button"
              onClick={() => setShowPhoneticTip((v) => !v)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition"
            >
              {showPhoneticTip ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>隐藏听辨要点</span>
                </>
              ) : (
                <>
                  <Ear className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>查看听辨要点</span>
                </>
              )}
            </button>
          )}
          <HydraulicCollapse
            open={showPhoneticTip || locked}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:ptip`}
          >
            <div className="border-l-2 border-[var(--border-strong)] pl-3.5 py-1 text-sm text-[var(--ink-secondary)] flex items-start gap-2 leading-relaxed">
              <Ear className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--ink-secondary)]" aria-hidden="true" />
              <div>
                <span className="font-medium text-[var(--ink-primary)]">听辨要点：</span>
                {drill.phoneticTip}
              </div>
            </div>
          </HydraulicCollapse>
        </div>
      )}

      <div className="pt-3 border-t border-[var(--border-hairline)] font-editorial-serif text-[17px] leading-[2.4] text-[var(--ink-primary)]">
        {chunks.map((c, idx) => {
          const m = c.match(/^\[(\d+)\]$/);
          if (!m) return <LookupText key={idx} text={c} />;
          const sIdx = Number(m[1]);
          const val = inputs[sIdx] || '';
          const evaluated = checkedStatus !== 'idle';
          const slotOk = slotResults[sIdx];
          return (
            <input
              key={idx}
              type="text"
              aria-label={`精听填空第 ${sIdx + 1} 空`}
              value={val}
              disabled={locked}
              onChange={(e) => {
                if (locked) return;
                if (checkedStatus === 'retry') setCheckedStatus('idle');
                setInputs((prev) => ({ ...prev, [sIdx]: e.target.value }));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && allFilled && !locked) {
                  handleCheck();
                }
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder={`第${sIdx + 1}空`}
              className={`mx-1.5 px-3 py-1 min-h-[42px] rounded-[10px] border font-editorial-serif text-[16px] w-36 max-w-full align-baseline placeholder:font-sans placeholder:text-xs placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] transition ${
                !evaluated
                  ? 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] focus:border-[var(--brand-text)]'
                  : slotOk
                    ? 'border-[var(--status-success)] bg-[var(--surface-inset)] text-[var(--status-success)] font-medium'
                    : 'border-[var(--status-danger)] bg-[var(--surface-inset)] text-[var(--status-danger)] font-medium'
              }`}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          {attempts >= 1 && !locked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-1 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              放弃并查看标准答案（排入课末重练）
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={!allFilled || locked}
          onClick={handleCheck}
          className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium disabled:opacity-45 transition"
        >
          {attempts >= 1 && !locked ? '第二次核对答案' : '核对精听答案'}
        </button>
      </div>

      <HydraulicCollapse
        open={checkedStatus === 'retry'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:retry`}
      >
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] font-medium flex items-start gap-2 leading-relaxed">
          <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          <span>标红空格拼写或词尾有误，请重听音频修正（还剩 1 次独立提交机会，暂不揭晓答案）</span>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={checkedStatus === 'solved'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:solved`}
      >
        <div className="border-l-2 border-[var(--status-success)] pl-4 py-1 space-y-1.5">
          <div className="text-sm font-medium text-[var(--status-success)] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>连贯语流精听全对！</span>
          </div>
          <div className="font-editorial-serif text-[16px] leading-relaxed text-[var(--ink-primary)]">
            <span className="font-sans text-xs text-[var(--ink-muted)] mr-1.5">原文：</span>
            <LookupText text={drill.speakText} />
          </div>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={checkedStatus === 'revealed'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:rev`}
      >
        <div className="border-l-2 border-[var(--status-danger)] pl-4 py-1 space-y-1.5">
          <div className="text-sm font-medium text-[var(--status-danger)] flex items-start gap-1.5 leading-relaxed">
            <Lightbulb className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              标准填词（本题已排入本课末尾重练队列）：
              <span className="font-editorial-serif text-[16px] text-[var(--ink-primary)] ml-1">
                <LookupText text={drill.expectedWords.join(' / ')} />
              </span>
            </span>
          </div>
          <div className="font-editorial-serif text-[16px] leading-relaxed text-[var(--ink-primary)]">
            <span className="font-sans text-xs text-[var(--ink-muted)] mr-1.5">原文：</span>
            <LookupText text={drill.speakText} />
          </div>
        </div>
      </HydraulicCollapse>
    </div>
  );
};
