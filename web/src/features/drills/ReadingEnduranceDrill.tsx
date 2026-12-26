import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { db, generateUuidV7, getStudyDayKey, recordItemOutcome } from '../../db/db';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import { isAnswerAccepted } from '../../engine/spellDiff';
import type { ErrorTag } from '../../types/pack';
import { checkGapWordLimit } from './grading';
import type { DrillComponentProps } from './types';

const SUBKIND_LABELS: Record<string, string> = { heading: '标题配对', tfng: 'TFNG 判断', gap: '原词填空', mcq: '单选细节' };

export const ReadingEnduranceDrill: React.FC<
  DrillComponentProps<'reading_endurance_sprint'>
> = ({ drill, drillIndex, lessonId, attemptNumber = 1, isActive = true, onResult }) => {
  const [secondsLeft, setSecondsLeft] = useState(drill.timeLimitSeconds || 1200);
  const [paused, setPaused] = useState(false);
  const [pauseCount, setPauseCount] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [lockedRight, setLockedRight] = useState<Record<string, boolean>>({});
  const [overLimitMap, setOverLimitMap] = useState<Record<string, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setSecondsLeft(drill.timeLimitSeconds || 1200);
    setPaused(false);
    setPauseCount(0);
    setAnswers({});
    setLockedRight({});
    setOverLimitMap({});
    setAttempts(0);
    setStatus('answering');
  }, [lessonId, drillIndex, attemptNumber, drill.timeLimitSeconds]);

  const isFinal = status === 'solved' || status === 'revealed';

  useEffect(() => {
    if (isFinal || paused || !isActive) return;
    const t = window.setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(t);
  }, [isFinal, paused, isActive]);

  const preparedQuestions = useMemo(() => {
    return drill.questions.map((q) => {
      if (q.subKind === 'mcq' || q.subKind === 'heading') {
        const sh = shuffleOptions(
          q.options,
          q.correctIndex,
          `${lessonId}:sprint:${drillIndex}:${q.qId}:att_${attemptNumber}`
        );
        return { ...q, displayOptions: sh.options, displayCorrectIndex: sh.correctIndex };
      }
      return q;
    });
  }, [drill.questions, lessonId, drillIndex, attemptNumber]);

  const passageWordCount = useMemo(() => {
    const joined = drill.paragraphs.map((p) => p.text).join(' ');
    return (joined.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  }, [drill.paragraphs]);

  const allAnswered = preparedQuestions.every((q) => {
    if (lockedRight[q.qId]) return true;
    const val = answers[q.qId];
    return q.subKind === 'gap' ? typeof val === 'string' && val.trim().length > 0 : val !== undefined;
  });

  const handleTogglePause = () => {
    if (isFinal) return;
    if (!paused) setPauseCount((c) => c + 1);
    setPaused((p) => !p);
  };

  const persistOutcomes = async (rightMap: Record<string, boolean>) => {
    const dayKey = getStudyDayKey();
    for (const q of preparedQuestions) {
      const ok = Boolean(rightMap[q.qId]);
      await recordItemOutcome({
        itemId: `sprint:${lessonId}:${q.qId}`,
        module: 'reading',
        chapterId: q.subKind,
        isCorrect: ok,
        lessonId,
      });
      if (!ok) {
        const tag: ErrorTag =
          q.subKind === 'tfng' ? 'tfng_overinference' : 'reading_anchor_miss';
        await db.mistakeLedger.add({
          eventId: generateUuidV7(),
          dayKey,
          ts: Date.now(),
          module: 'reading',
          itemId: `sprint:${lessonId}:${q.qId}`,
          target: q.subKind === 'tfng' ? q.answer : q.subKind === 'gap' ? q.acceptedAnswers[0] : 'option',
          userInput: String(answers[q.qId] ?? ''),
          errorTags: [tag],
          atomIds: [],
          deviceType: 'desktop-kb',
          synced: 0,
        });
      }
    }
  };

  const handleSubmit = () => {
    if (!allAnswered || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<string, boolean> = {};
    const nextOver: Record<string, boolean> = {};
    let rightCount = 0;

    for (const q of preparedQuestions) {
      let ok = false;
      if (q.subKind === 'tfng') {
        ok = answers[q.qId] === q.answer;
      } else if (q.subKind === 'gap') {
        const raw = String(answers[q.qId] || '');
        const lim = checkGapWordLimit(q.wordLimit, raw);
        if (!lim.withinLimit) {
          nextOver[q.qId] = true;
          ok = false;
        } else {
          ok = isAnswerAccepted(q.acceptedAnswers, raw);
        }
      } else {
        ok = answers[q.qId] === q.displayCorrectIndex;
      }
      nextRight[q.qId] = ok;
      if (ok) rightCount++;
    }

    setLockedRight(nextRight);
    setOverLimitMap(nextOver);

    const ratio = rightCount / Math.max(1, preparedQuestions.length);
    if (rightCount === preparedQuestions.length || (nextAttempts >= 2 && ratio >= 0.75)) {
      playSuccessDing();
      setStatus('solved');
      void persistOutcomes(nextRight);
      onResult({ correct: ratio >= 0.75, attempts: nextAttempts, hintsUsed: 0, revealed: false });
      return;
    }

    if (nextAttempts === 1 && ratio >= 0.75) {
      playSuccessDing();
      setStatus('solved');
      void persistOutcomes(nextRight);
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setStatus('revealed');
      void persistOutcomes(nextRight);
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true });
    } else {
      setStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false });
    }
  };

  const handleRetryWrong = () => {
    if (status !== 'retry') return;
    const kept: Record<string, string | number> = {};
    for (const q of preparedQuestions) {
      if (lockedRight[q.qId]) kept[q.qId] = answers[q.qId];
    }
    setAnswers(kept);
    setOverLimitMap({});
    setStatus('answering');
  };

  const breakdown = useMemo(() => {
    const stats: Record<string, { right: number; total: number }> = {};
    for (const q of preparedQuestions) {
      const cur = stats[q.subKind] || { right: 0, total: 0 };
      cur.total++;
      if (lockedRight[q.qId]) cur.right++;
      stats[q.subKind] = cur;
    }
    return stats;
  }, [preparedQuestions, lockedRight]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="p-5 rounded-2xl border-2 border-indigo-500/30 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">
            🏃 长篇阅读 20 分钟耐力实战 · {drill.title}
          </span>
          <div className="text-[11px] text-slate-500 mt-1">
            全文 {passageWordCount} 词 · 共 {preparedQuestions.length} 题混合题型（达标线 ≥ 75%）· 已暂停 {pauseCount} 次
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`px-3 py-1.5 rounded-xl font-mono font-extrabold ${
              secondsLeft <= 120
                ? 'bg-rose-500/15 text-rose-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
            }`}
          >
            ⏱ {mm}:{ss}
          </span>
          {!isFinal && (
            <button
              type="button"
              onClick={handleTogglePause}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
            >
              {paused ? '▶ 继续计时' : '⏸ 暂停（会记录次数）'}
            </button>
          )}
        </div>
      </div>

      {paused && !isFinal ? (
        <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-950 text-center text-xs text-slate-500">
          计时已暂停（累计暂停 {pauseCount} 次）。点击右上角「继续计时」恢复阅读与作答。
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: 700-900w Academic Passage (Independent Viewport Scroll) */}
          <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-amber-50/25 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 lg:h-[calc(100vh-15rem)] lg:min-h-[500px] overflow-y-auto space-y-3.5 font-academic-serif text-[15px] sm:text-base leading-7">
            {drill.paragraphs.map((p) => (
              <p key={p.label}>
                <strong className="inline-block px-1.5 py-0.2 mr-2 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-sans text-xs">
                  [{p.label}]
                </strong>
                <LookupText text={p.text} />
              </p>
            ))}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-sans text-slate-400 text-right">
              — {drill.attributionNote || '原创练习材料'}（{passageWordCount} words）
            </div>
          </div>

          {/* Right: 13-14 Mixed Questions (Independent Viewport Scroll) */}
          <div className="lg:col-span-6 lg:h-[calc(100vh-15rem)] lg:min-h-[500px] overflow-y-auto space-y-3 pr-1 text-sm">
            {preparedQuestions.map((q, idx) => {
              const wasRight = lockedRight[q.qId];
              const locked = isFinal || status === 'retry' || Boolean(wasRight);
              const val = answers[q.qId];

              return (
                <div
                  key={q.qId}
                  className="p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-bold text-[11px]">
                      Q{idx + 1} · {SUBKIND_LABELS[q.subKind]}
                    </span>
                    {(status === 'retry' || isFinal) && (
                      <span className={`font-extrabold ${wasRight ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {wasRight ? '✓ 正确' : status === 'retry' ? '✗ 待重审' : '✗ 错误'}
                      </span>
                    )}
                  </div>

                  {q.subKind === 'tfng' && (
                    <>
                      <div className="font-bold"><LookupText text={q.statement} /></div>
                      <div className="flex gap-1.5">
                        {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            disabled={locked}
                            onClick={() => {
                              playKeyClick();
                              setAnswers((prev) => ({ ...prev, [q.qId]: opt }));
                            }}
                            className={`px-3 py-1.5 rounded-lg border font-extrabold ${
                              val === opt
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {q.subKind === 'gap' && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono text-rose-600 font-bold">{q.wordLimit}</div>
                      <div className="font-serif"><LookupText text={q.promptTemplate.replace('[0]', ' ________ ')} /></div>
                      <input
                        type="text"
                        disabled={locked}
                        value={typeof val === 'string' ? val : ''}
                        spellCheck={false}
                        placeholder="输入原文原词..."
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [q.qId]: e.target.value }))}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-base"
                      />
                      {overLimitMap[q.qId] && (
                        <div className="text-rose-600 font-bold">⚠️ 超字数在考试中零分</div>
                      )}
                      {isFinal && !wasRight && (
                        <div className="text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                          正解: {q.acceptedAnswers[0]}
                        </div>
                      )}
                    </div>
                  )}

                  {(q.subKind === 'mcq' || q.subKind === 'heading') && 'displayOptions' in q && (
                    <div className="space-y-1.5">
                      <div className="font-bold">
                        {q.subKind === 'heading' ? (
                          `为段落 [${q.paragraphLabel}] 选择最恰当的主旨标题：`
                        ) : (
                          <LookupText text={q.prompt} />
                        )}
                      </div>
                      {q.displayOptions.map((opt, oIdx) => (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={locked}
                          onClick={() => {
                            playKeyClick();
                            setAnswers((prev) => ({ ...prev, [q.qId]: oIdx }));
                          }}
                          className={`w-full p-2 rounded-lg border text-left ${
                            isFinal && oIdx === q.displayCorrectIndex
                              ? 'border-emerald-500 bg-emerald-500/12 font-bold'
                              : val === oIdx
                                ? 'border-blue-600 bg-blue-600/10 font-bold'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {isFinal && (
                    <div className="p-2 rounded-lg bg-emerald-500/10 text-slate-700 dark:text-slate-200">
                      💡 <LookupText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(status === 'retry' || isFinal) && (
        <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex flex-wrap items-center gap-3 text-xs">
          <strong>📊 分题型正确率统计：</strong>
          {Object.entries(breakdown).map(([sk, st]) => (
            <span key={sk} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 font-mono font-bold">
              {SUBKIND_LABELS[sk]}: {st.right}/{st.total} ({Math.round((st.right / st.total) * 100)}%)
            </span>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-2">
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetryWrong}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            重答错误小题（暂不揭晓答案 · 剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allAnswered}
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              {attempts >= 1 ? '提交第二次交卷' : '交卷并生成分题型诊断'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
