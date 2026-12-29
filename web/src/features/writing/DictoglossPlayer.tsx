import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { buildFlowStepId, recordPracticeActivity } from '../../db/db';
import {
  enrollMissedDictoglossCollocations,
  evaluateDictoglossSubmission,
  formatDictoglossBlankHint,
  type DictoglossEvaluationReport,
} from '../../engine/dictoglossEngine';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import type { WritingItem, WritingModelParagraph } from '../../types/pack';

const ROLE_LABELS: Record<WritingModelParagraph['role'], string> = {
  intro: '首段 · 题干改写与引入',
  overview: '总览段 · Overall 核心特征',
  body1: '主体段一 · 核心论证 / 主特征',
  body2: '主体段二 · 对比展开 / 次特征',
  body3: '主体段三 · 补充层次',
  conclusion: '结尾段 · 立场收束',
};

const KIND_BADGES: Record<'cohesion' | 'collocation' | 'data', { label: string; cls: string }> = {
  cohesion: { label: '衔接词', cls: 'bg-blue-600/12 text-blue-700 dark:text-blue-300' },
  collocation: { label: '常用搭配', cls: 'bg-violet-600/12 text-violet-700 dark:text-violet-300' },
  data: { label: '数据表达', cls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300' },
};

export interface DictoglossPlayerProps {
  paragraph: WritingModelParagraph;
  sourceTitle: string;
  readSeconds?: number;
  promptCollocations?: WritingItem['collocations'];
  lessonId?: string;
  onNotify?: (msg: string) => void;
  onCompleted?: (report: DictoglossEvaluationReport) => void;
}

export const DictoglossPlayer: React.FC<DictoglossPlayerProps> = ({
  paragraph,
  sourceTitle,
  readSeconds = 75,
  promptCollocations,
  lessonId,
  onNotify,
  onCompleted,
}) => {
  const [phase, setPhase] = useState<'read' | 'reconstruct' | 'compare'>('read');
  const [secondsLeft, setSecondsLeft] = useState(readSeconds);
  const [inputs, setInputs] = useState<string[]>(() =>
    paragraph.blanks.map(() => '')
  );
  const [report, setReport] = useState<DictoglossEvaluationReport | null>(null);
  const [enrolledWords, setEnrolledWords] = useState<string[]>([]);

  useEffect(() => {
    setPhase('read');
    setSecondsLeft(readSeconds);
    setInputs(paragraph.blanks.map(() => ''));
    setReport(null);
    setEnrolledWords([]);
  }, [paragraph.paraId, paragraph.blanks, readSeconds]);

  useEffect(() => {
    if (phase !== 'read') return;
    if (secondsLeft <= 0) {
      setPhase('reconstruct');
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, secondsLeft]);

  const fallbackZhMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of promptCollocations || []) {
      map.set(c.phrase.trim().toLowerCase(), c.zh);
    }
    return map;
  }, [promptCollocations]);

  const wordCount = useMemo(
    () => (paragraph.text.trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length,
    [paragraph.text]
  );

  const segments = useMemo(() => {
    const out: Array<
      | { type: 'text'; value: string }
      | { type: 'blank'; blankIdx: number }
    > = [];
    let cursor = 0;
    paragraph.blanks.forEach((b, idx) => {
      if (b.start > cursor) {
        out.push({ type: 'text', value: paragraph.text.slice(cursor, b.start) });
      }
      out.push({ type: 'blank', blankIdx: idx });
      cursor = b.end;
    });
    if (cursor < paragraph.text.length) {
      out.push({ type: 'text', value: paragraph.text.slice(cursor) });
    }
    return out;
  }, [paragraph.blanks, paragraph.text]);

  const handleSubmitReconstruction = async () => {
    const rep = evaluateDictoglossSubmission(paragraph, inputs, fallbackZhMap, promptCollocations);
    setReport(rep);
    setPhase('compare');

    if (rep.acceptedCount >= Math.ceil(rep.totalBlanks * 0.7)) {
      playMilestoneChord();
    } else if (rep.acceptedCount >= Math.ceil(rep.totalBlanks * 0.5)) {
      playSuccessDing();
    } else {
      playErrorThud();
    }

    try {
      await recordPracticeActivity({
        field: 'outputCount',
        delta: 1,
        completedStepId: buildFlowStepId('writing'),
      });
    } catch {
      // Non-blocking daily checkoff (Guardrails §2.4)
    }

    // Step 4 入库: Auto-enroll missed collocations with model sentence context
    // Never let enrollment failure block onCompleted / DictoglossDrill onResult
    if (rep.missedCollocations.length > 0) {
      try {
        const cards = await enrollMissedDictoglossCollocations({
          missed: rep.missedCollocations,
          sourceTitle,
          lessonId,
        });
        const words = cards.map((c) => c.snapshot.word);
        setEnrolledWords(words);
        onNotify?.(`已将 ${words.length} 个未填出的常用搭配（附范文原句）自动加入复习本`);
      } catch {
        onNotify?.('部分搭配自动加入暂未完成，本次复原成绩已正常记录');
      }
    }
    onCompleted?.(rep);
  };

  const fmtPct = (v: number | null) =>
    v === null ? '—' : `${Math.round(v * 100)}%`;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs sm:text-sm">
      {/* Header & 4-Step Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md bg-violet-600 text-white font-bold text-xs">
            范文复原
          </span>
          <span className="font-extrabold text-slate-900 dark:text-white">
            {ROLE_LABELS[paragraph.role]}
          </span>
          <span className="text-xs text-slate-500 font-mono">
            {wordCount} 词 · {paragraph.blanks.length} 空
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold">
          {([
            ['read', '1. 限时精读', 'bg-blue-600 text-white'],
            ['reconstruct', '2. 挖空复原', 'bg-blue-600 text-white'],
            ['compare', '3. 对照 & 搭配加入复习', 'bg-emerald-600 text-white'],
          ] as const).map(([id, label, activeCls]) => (
            <span
              key={id}
              className={`px-2.5 py-1 rounded-lg ${phase === id ? activeCls : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Chinese Key-Point Summary (visible across all steps as semantic anchor) */}
      {paragraph.zhSummary && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs sm:text-sm leading-relaxed">
          <span className="font-extrabold text-amber-800 dark:text-amber-300 mr-1.5">
            中文要点提示：
          </span>
          <span className="text-slate-700 dark:text-slate-200">{paragraph.zhSummary}</span>
        </div>
      )}

      {/* ==================== STEP 1: READ ==================== */}
      {phase === 'read' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-semibold">
              请仔细阅读下方 Band 7+ 范文段落，重点留意逻辑衔接词、常用搭配与数据句型：
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-600/12 text-blue-700 dark:text-blue-300 font-mono font-extrabold">
              ⏱️ 剩余 {secondsLeft}s
            </span>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-[15px] sm:text-base leading-8 text-slate-900 dark:text-slate-100">
            <LookupText text={paragraph.text} />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPhase('reconstruct')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
            >
              我读完了，开始挖空复原 →
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 2: RECONSTRUCT ==================== */}
      {phase === 'reconstruct' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-500">
            原文已隐藏。请根据上下文、中文要点及首字母与词数提示（如 <code className="font-mono">w______ (1)</code>）补全空白：
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-[15px] sm:text-base leading-9 text-slate-900 dark:text-slate-100">
            {segments.map((seg, i) => {
              if (seg.type === 'text') {
                return <span key={`t_${i}`}>{seg.value}</span>;
              }
              const b = paragraph.blanks[seg.blankIdx];
              const hint = formatDictoglossBlankHint(b.answer);
              return (
                <span
                  key={`b_${seg.blankIdx}`}
                  className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-lg bg-blue-600/10 border border-blue-500/30 font-mono text-xs sm:text-sm text-blue-700 dark:text-blue-300 align-baseline"
                >
                  <span className="font-extrabold">#{seg.blankIdx + 1}</span>
                  <span>{hint}</span>
                </span>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {paragraph.blanks.map((b, idx) => {
              const hint = formatDictoglossBlankHint(b.answer);
              const badge = KIND_BADGES[b.kind];
              return (
                <label
                  key={`in_${idx}`}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 flex items-center gap-2"
                >
                  <span className="font-mono font-extrabold text-xs text-slate-500 w-6 shrink-0">
                    #{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={inputs[idx] || ''}
                    spellCheck={false}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    placeholder={hint}
                    onChange={(e) => {
                      const val = e.target.value;
                      setInputs((prev) => {
                        const copy = [...prev];
                        copy[idx] = val;
                        return copy;
                      });
                    }}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs sm:text-sm focus:outline-none focus:border-blue-600"
                  />
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold shrink-0 ${badge.cls}`}>
                    {badge.label}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleSubmitReconstruction()}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
            >
              提交复原并对照原文
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 3 & 4: COMPARE & ENROLL ==================== */}
      {phase === 'compare' && report && (
        <div className="space-y-4 animate-fade-up">
          {/* Accuracy Metrics */}
          <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500">总复原率</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">
                {report.acceptedCount} / {report.totalBlanks}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/8 border border-blue-500/25">
              <div className="text-blue-700 dark:text-blue-300 font-semibold">衔接词正确率</div>
              <div className="text-base sm:text-lg font-extrabold text-blue-700 dark:text-blue-300 mt-0.5 font-mono">
                {fmtPct(report.cohesionAccuracy)} ({report.cohesionCorrect}/{report.cohesionTotal})
              </div>
            </div>
            <div className="p-3 rounded-xl bg-violet-500/8 border border-violet-500/25">
              <div className="text-violet-700 dark:text-violet-300 font-semibold">搭配正确率</div>
              <div className="text-base sm:text-lg font-extrabold text-violet-700 dark:text-violet-300 mt-0.5 font-mono">
                {fmtPct(report.collocationAccuracy)} ({report.collocationCorrect}/{report.collocationTotal})
              </div>
            </div>
          </div>

          {/* Highlighted Full Model Text */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-[15px] sm:text-base leading-8">
            {segments.map((seg, i) => {
              if (seg.type === 'text') {
                return <LookupText key={`ct_${i}`} text={seg.value} />;
              }
              const out = report.outcomes[seg.blankIdx];
              const cls = !out.accepted
                ? 'bg-rose-500/18 text-rose-800 dark:text-rose-200 border-b-2 border-rose-500'
                : out.closeSpelling
                  ? 'bg-amber-400/25 text-amber-900 dark:text-amber-200 border-b-2 border-amber-500'
                  : 'bg-emerald-500/18 text-emerald-900 dark:text-emerald-200 border-b-2 border-emerald-500';
              return (
                <mark
                  key={`cb_${seg.blankIdx}`}
                  className={`not-italic px-1.5 py-0.5 mx-0.5 rounded font-bold ${cls}`}
                >
                  #{seg.blankIdx + 1} {out.blank.answer}
                </mark>
              );
            })}
          </div>

          {/* Per-Blank Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {report.outcomes.map((out) => (
              <div
                key={`res_${out.blankIndex}`}
                className={`p-2.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                  !out.accepted
                    ? 'border-rose-500/40 bg-rose-500/5'
                    : out.closeSpelling
                      ? 'border-amber-500/45 bg-amber-500/10'
                      : 'border-emerald-500/35 bg-emerald-500/5'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="font-mono font-bold">
                    #{out.blankIndex + 1} {out.blank.answer}
                    {out.blank.zh ? (
                      <span className="font-sans font-normal text-slate-500 ml-1.5">
                        ({out.blank.zh})
                      </span>
                    ) : null}
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    你的输入：{out.userInput.trim() || '(未填)'}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full font-extrabold text-[11px] ${
                    !out.accepted
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : out.closeSpelling
                        ? 'bg-amber-500/25 text-amber-900 dark:text-amber-200'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {!out.accepted ? '✗ 需巩固' : out.closeSpelling ? '⚠ 拼写接近' : '✓ 准确'}
                </span>
              </div>
            ))}
          </div>

          {/* Step 4 Enrollment Summary */}
          {enrolledWords.length > 0 && (
            <div className="p-3.5 rounded-xl border border-violet-500/35 bg-violet-500/10 text-xs space-y-1">
              <div className="font-extrabold text-violet-800 dark:text-violet-200">
                📥 已自动将 {enrolledWords.length} 个答错搭配加入复习本（附带范文原句语境）：
              </div>
              <div className="font-mono text-violet-700 dark:text-violet-300">
                {enrolledWords.join(' · ')}
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setInputs(paragraph.blanks.map(() => ''));
                setReport(null);
                setSecondsLeft(readSeconds);
                setPhase('read');
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-xs hover:border-blue-500 transition"
            >
              再练一遍本段
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
