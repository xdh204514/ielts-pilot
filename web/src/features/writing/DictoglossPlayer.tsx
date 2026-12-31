import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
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

const KIND_LABELS: Record<'cohesion' | 'collocation' | 'data', string> = {
  cohesion: '衔接词',
  collocation: '常用搭配',
  data: '数据表达',
};

export interface DictoglossPlayerProps {
  paragraph: WritingModelParagraph;
  sourceTitle: string;
  readSeconds?: number;
  promptCollocations?: WritingItem['collocations'];
  lessonId?: string;
  onNotify?: (msg: string) => void;
  onCompleted?: (report: DictoglossEvaluationReport) => void;
  onNextParagraph?: () => void;
}

export const DictoglossPlayer: React.FC<DictoglossPlayerProps> = ({
  paragraph,
  sourceTitle,
  readSeconds = 75,
  promptCollocations,
  lessonId,
  onNotify,
  onCompleted,
  onNextParagraph,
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
    <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
      {/* Header & 3-Step Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
            范文复原
          </span>
          <span className="text-[15px] font-semibold text-[var(--ink-primary)]">
            {ROLE_LABELS[paragraph.role]}
          </span>
          <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
            {wordCount} 词 · {paragraph.blanks.length} 空
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
          {(
            [
              ['read', '1. 限时精读'],
              ['reconstruct', '2. 挖空复原'],
              ['compare', '3. 对照与收录'],
            ] as const
          ).map(([id, label]) => (
            <span
              key={id}
              className={`px-2.5 py-1 rounded-md transition ${
                phase === id
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-muted)]'
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Chinese Key-Point Summary (scholarly left rule) */}
      {paragraph.zhSummary && (
        <div className="border-l-2 border-[var(--brand-text)] pl-4 py-0.5 text-sm leading-relaxed">
          <span className="font-medium text-[var(--ink-primary)] mr-1.5">
            中文要点提示：
          </span>
          <span className="text-[var(--ink-secondary)]">{paragraph.zhSummary}</span>
        </div>
      )}

      {/* ==================== STEP 1: READ ==================== */}
      {phase === 'read' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--ink-secondary)]">
              请仔细阅读下方 Band 7+ 范文段落，重点留意逻辑衔接词、常用搭配与数据句型：
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono tabular-nums font-medium">
              <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>剩余 {secondsLeft}s</span>
            </span>
          </div>

          <div className="py-4 border-y border-[var(--border-hairline)] font-editorial-serif text-[17px] leading-[1.82] text-[var(--ink-primary)]">
            <LookupText text={paragraph.text} />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setPhase('reconstruct')}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition"
            >
              <span>我读完了，开始挖空复原</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 2: RECONSTRUCT ==================== */}
      {phase === 'reconstruct' && (
        <div className="space-y-5">
          <div className="text-xs text-[var(--ink-secondary)]">
            原文已隐藏。请根据上下文、中文要点及首字母与词数提示（如{' '}
            <code className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-[var(--ink-primary)]">
              w______ (1)
            </code>
            ）补全空白：
          </div>

          <div className="py-4 border-y border-[var(--border-hairline)] font-editorial-serif text-[17px] leading-[2.15] text-[var(--ink-primary)]">
            {segments.map((seg, i) => {
              if (seg.type === 'text') {
                return <span key={`t_${i}`}>{seg.value}</span>;
              }
              const b = paragraph.blanks[seg.blankIdx];
              const hint = formatDictoglossBlankHint(b.answer);
              return (
                <span
                  key={`b_${seg.blankIdx}`}
                  className="inline-flex items-center gap-1 mx-1 px-2 py-0.5 rounded-md bg-[var(--brand-subtle)] font-mono text-xs text-[var(--brand-text)] align-baseline"
                >
                  <span className="font-medium tabular-nums">#{seg.blankIdx + 1}</span>
                  <span>{hint}</span>
                </span>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {paragraph.blanks.map((b, idx) => {
              const hint = formatDictoglossBlankHint(b.answer);
              return (
                <label
                  key={`in_${idx}`}
                  className="flex items-center gap-2.5"
                >
                  <span className="font-mono tabular-nums font-medium text-xs text-[var(--ink-muted)] w-6 shrink-0">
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
                    className="flex-1 min-w-0 min-h-[42px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-canvas)] font-editorial-serif text-[16px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)] transition"
                  />
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] shrink-0">
                    {KIND_LABELS[b.kind]}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleSubmitReconstruction()}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
            >
              提交复原并对照原文
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 3 & 4: COMPARE & ENROLL ==================== */}
      {phase === 'compare' && report && (
        <div className="space-y-5 animate-fade-up">
          {/* Accuracy Metrics (de-boxed hairline strip) */}
          <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] py-3 border-y border-[var(--border-hairline)] text-center text-xs">
            <div className="px-2">
              <div className="text-[var(--ink-muted)]">总复原率</div>
              <div className="text-base sm:text-lg font-semibold text-[var(--ink-primary)] mt-0.5 font-mono tabular-nums">
                {report.acceptedCount} / {report.totalBlanks}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[var(--ink-muted)]">衔接词正确率</div>
              <div className="text-base sm:text-lg font-semibold text-[var(--ink-primary)] mt-0.5 font-mono tabular-nums">
                {fmtPct(report.cohesionAccuracy)} ({report.cohesionCorrect}/{report.cohesionTotal})
              </div>
            </div>
            <div className="px-2">
              <div className="text-[var(--ink-muted)]">搭配正确率</div>
              <div className="text-base sm:text-lg font-semibold text-[var(--ink-primary)] mt-0.5 font-mono tabular-nums">
                {fmtPct(report.collocationAccuracy)} ({report.collocationCorrect}/{report.collocationTotal})
              </div>
            </div>
          </div>

          {/* Highlighted Full Model Text */}
          <div className="font-editorial-serif text-[17px] leading-[1.88] text-[var(--ink-primary)]">
            {segments.map((seg, i) => {
              if (seg.type === 'text') {
                return <LookupText key={`ct_${i}`} text={seg.value} />;
              }
              const out = report.outcomes[seg.blankIdx];
              const cls = !out.accepted
                ? 'bg-[var(--status-danger)]/14 text-[var(--status-danger)] border-b-2 border-[var(--status-danger)]'
                : out.closeSpelling
                  ? 'bg-[var(--status-warning)]/14 text-[var(--status-warning)] border-b-2 border-[var(--status-warning)]'
                  : 'bg-[var(--status-success)]/14 text-[var(--status-success)] border-b-2 border-[var(--status-success)]';
              return (
                <mark
                  key={`cb_${seg.blankIdx}`}
                  className={`not-italic px-1.5 py-0.5 mx-0.5 rounded-sm font-medium ${cls}`}
                >
                  #{seg.blankIdx + 1} {out.blank.answer}
                </mark>
              );
            })}
          </div>

          {/* Per-Blank Breakdown (de-boxed hairline list) */}
          <div className="pt-2 border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] text-xs">
            {report.outcomes.map((out) => (
              <div
                key={`res_${out.blankIndex}`}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-[var(--ink-muted)] font-medium">
                      #{out.blankIndex + 1}
                    </span>
                    <span className="font-editorial-serif text-[16px] font-medium text-[var(--ink-primary)]">
                      {out.blank.answer}
                    </span>
                    {out.blank.zh ? (
                      <span className="text-xs text-[var(--ink-secondary)]">
                        ({out.blank.zh})
                      </span>
                    ) : null}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    你的输入：
                    <span className="font-editorial-serif text-[15px] text-[var(--ink-secondary)] ml-1">
                      {out.userInput.trim() || '(未填)'}
                    </span>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-medium text-xs ${
                    !out.accepted
                      ? 'text-[var(--status-danger)]'
                      : out.closeSpelling
                        ? 'text-[var(--status-warning)]'
                        : 'text-[var(--status-success)]'
                  }`}
                >
                  {!out.accepted ? (
                    <>
                      <XCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>需巩固</span>
                    </>
                  ) : out.closeSpelling ? (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>拼写接近</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>准确</span>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>

          {/* Step 4 Enrollment Summary */}
          {enrolledWords.length > 0 && (
            <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 text-xs space-y-1">
              <div className="font-medium text-[var(--ink-primary)] flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                <span>
                  已自动将 {enrolledWords.length} 个答错搭配加入复习本（附带范文原句语境）：
                </span>
              </div>
              <div className="font-editorial-serif text-[15.5px] text-[var(--ink-secondary)]">
                {enrolledWords.join(' · ')}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setInputs(paragraph.blanks.map(() => ''));
                setReport(null);
                setSecondsLeft(readSeconds);
                setPhase('read');
              }}
              className="btn-editorial-secondary min-h-[44px] px-4 py-2 text-sm"
            >
              再练一遍本段
            </button>
            {onNextParagraph && (
              <button
                type="button"
                onClick={onNextParagraph}
                className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <span>继续下一段</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
