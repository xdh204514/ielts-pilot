import React, { useEffect, useMemo, useState } from 'react';
import { LocalGrammarHintsPanel } from '../../../components/LocalGrammarHintsPanel';
import { LookupText } from '../../../components/LookupText';
import { db, evaluateStar3, recordPracticeActivity } from '../../../db/db';
import { playErrorThud, playSuccessDing } from '../../../engine/soundEffects';
import { runLocalWritingCheck } from '../../../engine/writingCheck';
import {
  buildEssayReviewPromptForClipboard,
  parseDirtyEssayReviewText,
} from '../../../providers/aiCoach';
import type { AiEssayReview } from '../../../types/pack';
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
      await evaluateStar3(lessonId);
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false });
    } else {
      playErrorThud();
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false });
    }
  };

  const handleCopyPrompt = async () => {
    const promptStr = buildEssayReviewPromptForClipboard({
      taskType: baseTaskType,
      promptText: `${drill.prompt} (必须运用词伙: ${drill.mustUse.join(', ')})`,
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
    <div className="p-5 rounded-2xl border-2 border-emerald-500/30 bg-white dark:bg-slate-900 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white font-extrabold">
          ✍️ 实战产出 {drillIndex + 1} · {TASK_BADGES[drill.taskType] || drill.title}
        </span>
        <span className="font-mono font-bold text-slate-500">
          目标词数 {drill.minWords}~{drill.maxWords} 词
          {drill.timeLimitMinutes ? ` · 建议限时 ${drill.timeLimitMinutes} 分钟` : ''}
        </span>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="font-bold text-sm leading-relaxed"><LookupText text={drill.prompt} /></div>

        {drill.chartSpec && (
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="font-extrabold text-slate-700 dark:text-slate-200">
              📊 原创图表数据：{drill.chartSpec.title}
            </div>
            {drill.chartSpec.steps.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {drill.chartSpec.steps.map((st, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-lg bg-blue-500/10 font-mono">
                    {idx + 1}. <LookupText text={st} />
                  </span>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                      <th className="py-1 pr-2">类别</th>
                      {drill.chartSpec.xLabels.map((xl) => (
                        <th key={xl} className="py-1 px-2">
                          {xl}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {drill.chartSpec.series.map((ser) => (
                      <tr key={ser.name} className="border-b border-slate-100 dark:border-slate-800/60">
                        <td className="py-1 pr-2 font-bold">{ser.name}</td>
                        {ser.values.map((v, vi) => (
                          <td key={vi} className="py-1 px-2">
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

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="font-bold text-slate-500">本段必用目标词伙：</span>
          {drill.mustUse.map((phrase) => {
            const hit = check.usedMustUse.includes(phrase);
            return (
              <span
                key={phrase}
                className={`px-2.5 py-0.5 rounded-full font-mono font-bold ${
                  hit
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }`}
              >
                {hit ? '✓ ' : '○ '}
                {phrase}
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
        placeholder={`在此输入英文段落（禁拼写纠错红线，需满 ${drill.minWords}~${drill.maxWords} 词并融入上方目标词伙与学术连接词）...`}
        onChange={(e) => setText(e.target.value)}
        className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 p-3.5 font-mono text-base leading-relaxed focus:outline-none focus:border-blue-600"
      />

      {check.wordCount >= 8 && <LocalGrammarHintsPanel text={text} />}

      {/* Checklist */}
      <div className="space-y-1.5">
        <div className="font-bold text-slate-600 dark:text-slate-300">提交前逐项自检勾选：</div>
        {drill.checklist.map((item, idx) => (
          <label key={idx} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(checkedBoxes[idx])}
              onChange={(e) => setCheckedBoxes((p) => ({ ...p, [idx]: e.target.checked }))}
              className="rounded"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>

      {/* Live / Post-submit Local Writing Check Diagnostics */}
      {submitted && (
        <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
          <div className="font-extrabold">
            🔍 纯本地六维写作体检结果：{solved ? '✅ 全部达标已通关' : '⚠️ 尚有待修正项（修正后可再次提交）'}
          </div>
          <ul className="list-disc pl-5 space-y-1">
            <li className={check.wordCountOk ? 'text-emerald-600' : 'text-rose-600 font-bold'}>
              {check.wordCountMessage}
            </li>
            <li className={check.mustUseOk ? 'text-emerald-600' : 'text-rose-600 font-bold'}>
              {check.mustUseOk
                ? `已完整运用目标词伙 (${check.usedMustUse.join(', ')})`
                : `尚未用到目标词伙：${check.missingMustUse.join(', ')}`}
            </li>
            <li className={check.connectorsOk ? 'text-emerald-600' : 'text-rose-600 font-bold'}>
              {check.connectorsOk
                ? `检测到 ${check.foundConnectors.length} 处逻辑连接词 (${check.foundConnectors.join(', ')})`
                : '未检测到任何学术逻辑连接词（如 however / consequently / overall / whereas）'}
            </li>
            <li className={check.sentenceVarietyOk ? 'text-emerald-600' : 'text-rose-600 font-bold'}>
              {check.sentenceVarietyOk
                ? `共 ${check.sentenceCount} 句，句长分布正常（标准差 ${check.sentenceLengthStdDev} 词）`
                : '所有句子均不足 10 词，请尝试组合成主从复合句或非谓语结构'}
            </li>
            {!check.repetitionOk && (
              <li className="text-amber-600 font-semibold">
                用词重复提醒：{check.repeatedWords.map((r) => `${r.word} (${r.count}次)`).join(', ')}，可尝试同义替换
              </li>
            )}
            {!check.mechanicsOk &&
              check.mechanicsIssues.map((iss, i) => (
                <li key={i} className="text-rose-600 font-bold">
                  书写规范：{iss.message}
                </li>
              ))}
            {!allChecklistTicked && (
              <li className="text-rose-600 font-bold">请先勾选上方全部写作自检清单</li>
            )}
          </ul>
        </div>
      )}

      {/* Model Paragraph & Optional Web-AI Relay only revealed AFTER submission */}
      {submitted && check.wordCount >= Math.floor(drill.minWords * 0.6) && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-3">
          <div className="font-extrabold text-emerald-800 dark:text-emerald-300">
            📖 高分参考范段对照（请对比词伙衔接与句式推进）：
          </div>
          <p className="font-serif text-sm leading-relaxed text-slate-800 dark:text-slate-100">
            {drill.modelParagraph}
          </p>

          <div className="pt-2 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-amber-700 dark:text-amber-300 font-bold">
              ⚠️ AI 分数仅供参考，误差可能达到 ±1 分（不影响本课通关星级）
            </span>
            <button
              type="button"
              onClick={() => void handleCopyPrompt()}
              className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-extrabold"
            >
              📋 复制批改指令（免 Key 网页 AI 精批）
            </button>
          </div>

          {showAiRelay && (
            <div className="space-y-2 pt-1">
              {aiMsg && <div className="text-blue-600 dark:text-blue-400 font-semibold">{aiMsg}</div>}
              <div className="flex gap-2">
                <textarea
                  rows={3}
                  value={dirtyAiText}
                  onChange={(e) => setDirtyAiText(e.target.value)}
                  placeholder="将豆包 / Kimi / DeepSeek 返回的批改 JSON 粘贴在此..."
                  className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 font-mono text-base"
                />
                <button
                  type="button"
                  onClick={() => void handleApplyAiReply()}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 text-white font-extrabold shrink-0"
                >
                  解析报告
                </button>
              </div>
            </div>
          )}

          {aiReview && (
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="font-extrabold text-emerald-700 dark:text-emerald-400">
                预估 Band {aiReview.overallBand}（AI 分数仅供参考，误差可能达到 ±1 分）
              </div>
              <div>
                <strong>TR/TA ({aiReview.trOrTa.band}):</strong> {aiReview.trOrTa.comment}{' '}
                {aiReview.trOrTa.evidence && <em className="text-slate-500">“{aiReview.trOrTa.evidence}”</em>}
              </div>
              <div>
                <strong>CC ({aiReview.cc.band}):</strong> {aiReview.cc.comment}
              </div>
              <div>
                <strong>LR ({aiReview.lr.band}):</strong> {aiReview.lr.comment}
              </div>
              <div>
                <strong>GRA ({aiReview.gra.band}):</strong> {aiReview.gra.comment}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-1">
        <span className="font-mono text-slate-500">
          当前词数: <strong>{check.wordCount}</strong> / {drill.minWords}~{drill.maxWords}
        </span>
        <button
          type="button"
          onClick={() => void handleSelfCheckSubmit()}
          className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
        >
          {solved ? '✓ 已通关（可修改后重新保存）' : '运行本地自检并提交段落'}
        </button>
      </div>
    </div>
  );
};
