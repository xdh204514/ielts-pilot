import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCopy,
  PenLine,
  SearchCheck,
} from 'lucide-react';
import { LocalGrammarHintsPanel } from '../../components/LocalGrammarHintsPanel';
import { LookupText } from '../../components/LookupText';
import { db, recordPracticeActivity } from '../../db/db';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import { runLocalWritingCheck } from '../../engine/writingCheck';
import {
  buildEssayReviewPromptForClipboard,
  parseDirtyEssayReviewText,
} from '../../providers/aiCoach';
import type { AiEssayReview } from '../../types/pack';
import type { DrillComponentProps } from './types';

const TASK_BADGES: Record<string, string> = {
  task1_overview: 'Task 1 · 图表总览段 (Overview)',
  task1_detail: 'Task 1 · 数据对比主体段',
  task1_full: 'Task 1 · 完整图表小作文 (150+ 词)',
  task2_intro: 'Task 2 · 审题改写与立场开头段',
  task2_body: 'Task 2 · 四步因果主体论证段',
  task2_conclusion: 'Task 2 · 让步转折或收束结尾段',
  task2_full: 'Task 2 · 完整学术大作文 (250+ 词)',
};

export const ParagraphWritingDrill: React.FC<DrillComponentProps<'paragraph_writing'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [text, setText] = useState('');
  const [checkedBoxes, setCheckedBoxes] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [solved, setSolved] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [showAiRelay, setShowAiRelay] = useState(false);
  const [dirtyAiText, setDirtyAiText] = useState('');
  const [aiReview, setAiReview] = useState<AiEssayReview | null>(null);
  const [aiMsg, setAiMsg] = useState('');

  useEffect(() => {
    setText('');
    setCheckedBoxes({});
    setSubmitted(false);
    setSolved(false);
    setAttempts(0);
    setShowAiRelay(false);
    setDirtyAiText('');
    setAiReview(null);
    setAiMsg('');
  }, [lessonId, drillIndex, attemptNumber]);

  const check = useMemo(
    () =>
      runLocalWritingCheck({
        text,
        minWords: drill.minWords,
        maxWords: drill.maxWords,
        mustUse: drill.mustUse,
      }),
    [text, drill.minWords, drill.maxWords, drill.mustUse]
  );

  const allChecklistTicked = drill.checklist.every((_, i) => Boolean(checkedBoxes[i]));
  const baseTaskType: 'task1' | 'task2' = drill.taskType.startsWith('task1') ? 'task1' : 'task2';
  const draftId = `lesson_pw:${lessonId}:${drillIndex}`;

  const handleSelfCheckSubmit = async () => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setSubmitted(true);

    const passed = check.passed && allChecklistTicked;
    await db.writingDrafts.put({
      draftId,
      taskType: baseTaskType,
      paragraphSubtype: drill.taskType,
      lessonId,
      promptTitle: drill.title,
      content: text,
      wordCount: check.wordCount,
      selfCheckPassed: passed,
      updatedAt: Date.now(),
      lastReview: aiReview || undefined,
    });

    if (passed) {
      playSuccessDing();
      setSolved(true);
      await recordPracticeActivity({ field: 'outputCount', delta: 1 });
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false });
    } else {
      playErrorThud();
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false });
    }
  };

  const handleCopyPrompt = async () => {
    const promptStr = buildEssayReviewPromptForClipboard({
      taskType: baseTaskType,
      promptText: `${drill.prompt} (必须运用搭配: ${drill.mustUse.join(', ')})`,
      essayText: text,
    });
    await navigator.clipboard.writeText(promptStr);
    setShowAiRelay(true);
    setAiMsg('已复制批改指令！发给豆包 / Kimi / DeepSeek 网页版后，将返回的 JSON 粘贴在下方即可。');
  };

  const handleApplyAiReply = async () => {
    try {
      const parsed = parseDirtyEssayReviewText(dirtyAiText);
      setAiReview(parsed);
      await db.writingDrafts.update(draftId, { lastReview: parsed, updatedAt: Date.now() });
      setAiMsg(`已解析四维批改报告（预估 Band ${parsed.overallBand}）`);
    } catch (err) {
      setAiMsg('解析失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          <PenLine className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>实战产出 {drillIndex + 1} · {TASK_BADGES[drill.taskType] || drill.title}</span>
        </span>
        <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
          目标词数 {drill.minWords}~{drill.maxWords} 词
          {drill.timeLimitMinutes ? ` · 建议限时 ${drill.timeLimitMinutes} 分钟` : ''}
        </span>
      </div>

      <div className="space-y-4 pt-3 border-t border-[var(--border-hairline)]">
        <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.72] text-[var(--ink-primary)]">
          <LookupText text={drill.prompt} />
        </div>

        {drill.chartSpec && (
          <div className="p-4 rounded-[10px] bg-[var(--surface-inset)] space-y-2.5">
            <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
              <span>原创图表数据：{drill.chartSpec.title}</span>
            </div>
            {drill.chartSpec.steps.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                {drill.chartSpec.steps.map((st, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] font-editorial-serif text-[15px] text-[var(--ink-primary)]"
                  >
                    <span className="font-sans text-xs text-[var(--ink-muted)] mr-1">{idx + 1}.</span>
                    <LookupText text={st} />
                  </span>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-strong)] text-[var(--ink-muted)]">
                      <th className="py-1.5 pr-3 font-medium">类别</th>
                      {drill.chartSpec.xLabels.map((xl) => (
                        <th key={xl} className="py-1.5 px-2.5 font-medium">
                          {xl}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {drill.chartSpec.series.map((ser) => (
                      <tr key={ser.name} className="border-b border-[var(--border-hairline)] text-[var(--ink-primary)]">
                        <td className="py-1.5 pr-3 font-medium">{ser.name}</td>
                        {ser.values.map((v, vi) => (
                          <td key={vi} className="py-1.5 px-2.5">
                            {v}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--ink-muted)]">本段必用目标搭配：</span>
          {drill.mustUse.map((phrase) => {
            const hit = check.usedMustUse.includes(phrase);
            return (
              <span
                key={phrase}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-editorial-serif text-[15px] font-medium ${
                  hit ? 'text-[var(--status-success)]' : 'text-[var(--ink-secondary)]'
                }`}
              >
                {hit ? (
                  <Check className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                )}
                <span>{phrase}</span>
              </span>
            );
          })}
        </div>
      </div>

      <textarea
        rows={drill.minWords >= 150 ? 11 : 6}
        value={text}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        placeholder={`在此输入英文段落（已关闭拼写纠错，需满 ${drill.minWords}~${drill.maxWords} 词并融入上方目标搭配与学术连接词）...`}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-4 font-editorial-serif text-[16px] leading-[1.72] text-[var(--ink-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-text)] focus:ring-2 focus:ring-[var(--brand-primary)] transition"
      />

      {check.wordCount >= 8 && <LocalGrammarHintsPanel text={text} />}

      {/* Checklist */}
      <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
        <div className="text-xs font-medium text-[var(--ink-muted)]">提交前逐项检查勾选：</div>
        {drill.checklist.map((item, idx) => (
          <label
            key={idx}
            className="min-h-[36px] flex items-center gap-2.5 text-sm text-[var(--ink-secondary)] cursor-pointer select-none"
          >
            <input
              type="checkbox"
              checked={Boolean(checkedBoxes[idx])}
              onChange={(e) => setCheckedBoxes((p) => ({ ...p, [idx]: e.target.checked }))}
              className="w-4 h-4 rounded accent-[var(--brand-primary)]"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>

      {/* Live / Post-submit Local Writing Check Diagnostics */}
      {submitted && (
        <div
          className={`border-l-2 pl-4 py-1 space-y-2 text-sm ${
            solved ? 'border-[var(--status-success)]' : 'border-[var(--status-warning)]'
          }`}
        >
          <div className="font-semibold text-[var(--ink-primary)] flex flex-wrap items-center gap-1.5">
            <SearchCheck className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
            <span>本地六项写作检查结果：</span>
            {solved ? (
              <span className="inline-flex items-center gap-1 text-[var(--status-success)] font-medium">
                <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>全部达标</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[var(--status-warning)] font-medium">
                <AlertTriangle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>尚有待修正项（修正后可再次提交）</span>
              </span>
            )}
          </div>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm leading-relaxed">
            <li className={check.wordCountOk ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)] font-medium'}>
              {check.wordCountMessage}
            </li>
            <li className={check.mustUseOk ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)] font-medium'}>
              {check.mustUseOk
                ? `已完整运用目标搭配 (${check.usedMustUse.join(', ')})`
                : `尚未用到目标搭配：${check.missingMustUse.join(', ')}`}
            </li>
            <li className={check.connectorsOk ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)] font-medium'}>
              {check.connectorsOk
                ? `检测到 ${check.foundConnectors.length} 处逻辑连接词 (${check.foundConnectors.join(', ')})`
                : '未检测到任何学术逻辑连接词（如 however / consequently / overall / whereas）'}
            </li>
            <li className={check.sentenceVarietyOk ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)] font-medium'}>
              {check.sentenceVarietyOk
                ? `共 ${check.sentenceCount} 句，句长分布正常（标准差 ${check.sentenceLengthStdDev} 词）`
                : '所有句子均不足 10 词，请尝试组合成主从复合句或非谓语结构'}
            </li>
            {!check.repetitionOk && (
              <li className="text-[var(--status-warning)] font-medium">
                用词重复提醒：{check.repeatedWords.map((r) => `${r.word} (${r.count}次)`).join(', ')}，可尝试同义替换
              </li>
            )}
            {!check.mechanicsOk &&
              check.mechanicsIssues.map((iss, i) => (
                <li key={i} className="text-[var(--status-danger)] font-medium">
                  书写规范：{iss.message}
                </li>
              ))}
            {!allChecklistTicked && (
              <li className="text-[var(--status-danger)] font-medium">请先勾选上方全部检查项</li>
            )}
          </ul>
        </div>
      )}

      {/* Model Paragraph & Optional Web-AI Relay only revealed AFTER submission */}
      {submitted && check.wordCount >= Math.floor(drill.minWords * 0.6) && (
        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
          <div className="border-l-2 border-[var(--brand-text)] pl-4 space-y-2">
            <div className="text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>高分参考范段对照（请对比搭配衔接与句式推进）：</span>
            </div>
            <p className="font-editorial-serif text-[16px] leading-[1.75] text-[var(--ink-primary)]">
              {drill.modelParagraph}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-muted)] inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-warning)] shrink-0" aria-hidden="true" />
              <span>AI 分数仅供参考，误差可能达到 ±1 分（不影响本课完成状态）</span>
            </span>
            <button
              type="button"
              onClick={() => void handleCopyPrompt()}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition"
            >
              <ClipboardCopy className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>复制批改指令（免 Key 网页 AI 精批）</span>
            </button>
          </div>

          {showAiRelay && (
            <div className="space-y-2.5 pt-1">
              {aiMsg && <div className="text-xs text-[var(--brand-text)] font-medium">{aiMsg}</div>}
              <div className="flex flex-col sm:flex-row gap-2">
                <textarea
                  rows={3}
                  value={dirtyAiText}
                  onChange={(e) => setDirtyAiText(e.target.value)}
                  placeholder="将豆包 / Kimi / DeepSeek 返回的批改 JSON 粘贴在此..."
                  className="flex-1 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 font-mono text-base text-[var(--ink-primary)] placeholder:font-sans placeholder:text-xs placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-text)]"
                />
                <button
                  type="button"
                  onClick={() => void handleApplyAiReply()}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium shrink-0 transition"
                >
                  解析报告
                </button>
              </div>
            </div>
          )}

          {aiReview && (
            <div className="border-l-2 border-[var(--ai-accent)] pl-4 py-1 space-y-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
              <div className="font-semibold text-[var(--ink-primary)]">
                预估 Band {aiReview.overallBand}（AI 分数仅供参考，误差可能达到 ±1 分）
              </div>
              <div>
                <strong className="text-[var(--ink-primary)]">TR/TA ({aiReview.trOrTa.band}):</strong>{' '}
                {aiReview.trOrTa.comment}{' '}
                {aiReview.trOrTa.evidence && (
                  <em className="font-editorial-serif text-[var(--ink-muted)]">“{aiReview.trOrTa.evidence}”</em>
                )}
              </div>
              <div>
                <strong className="text-[var(--ink-primary)]">CC ({aiReview.cc.band}):</strong> {aiReview.cc.comment}
              </div>
              <div>
                <strong className="text-[var(--ink-primary)]">LR ({aiReview.lr.band}):</strong> {aiReview.lr.comment}
              </div>
              <div>
                <strong className="text-[var(--ink-primary)]">GRA ({aiReview.gra.band}):</strong> {aiReview.gra.comment}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)]">
        <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
          当前词数: <strong className="text-[var(--ink-primary)]">{check.wordCount}</strong> / {drill.minWords}~{drill.maxWords}
        </span>
        <button
          type="button"
          onClick={() => void handleSelfCheckSubmit()}
          className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
        >
          {solved ? (
            <>
              <Check className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>已达标（可修改后重新保存）</span>
            </>
          ) : (
            <span>运行本地检查并提交段落</span>
          )}
        </button>
      </div>
    </div>
  );
};
