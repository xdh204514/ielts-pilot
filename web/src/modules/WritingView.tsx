import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addOrGetFsrsCard, buildClozePattern, db } from '../db/db';
import {
  buildEssayReviewPromptForClipboard,
  loadIsolatedVault,
  parseDirtyEssayReviewText,
  runDirectApiEssayReview,
} from '../providers/aiCoach';
import type { AiEssayReview } from '../types/pack';

interface WritingViewProps {
  initialTaskType?: 'task1' | 'task2';
  onNotify: (msg: string) => void;
  onCompleteFlow?: () => void;
}

function renderMarkdownTable(md: string): React.ReactNode {
  const lines = md
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|'));
  if (lines.length < 2) return <pre className="text-xs font-mono whitespace-pre-wrap">{md}</pre>;

  const parseRow = (line: string) =>
    line
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((cell) => cell.trim().replace(/\*\*(.*?)\*\*/g, '$1'));

  const headers = parseRow(lines[0]);
  const rows = lines.slice(2).map(parseRow);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-xs text-left border-collapse">
        <thead className="bg-slate-100 dark:bg-slate-800/80">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="px-2.5 py-2 border-b border-slate-200 dark:border-slate-700 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
          {rows.map((r, rIdx) => (
            <tr key={rIdx}>
              {r.map((cell, cIdx) => (
                <td key={cIdx} className="px-2.5 py-2 font-mono">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const WritingView: React.FC<WritingViewProps> = ({ initialTaskType, onNotify, onCompleteFlow }) => {
  const allPrompts = useLiveQuery(() => db.writingItems.toArray(), []);
  const [taskType, setTaskType] = useState<'task1' | 'task2'>(initialTaskType || 'task1');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showScaffold, setShowScaffold] = useState(true);

  const [essayText, setEssayText] = useState('');
  const [saveStatus, setSaveStatus] = useState('💾 本机 IndexedDB 自动存稿已就绪');
  const [review, setReview] = useState<AiEssayReview | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [showClipboardDrawer, setShowClipboardDrawer] = useState(false);
  const [dirtyReviewInput, setDirtyReviewInput] = useState('');
  const [addedCollocs, setAddedCollocs] = useState<Record<string, boolean>>({});

  // Countdown timer (Task 1 = 20:00, Task 2 = 40:00)
  const [secondsLeft, setSecondsLeft] = useState(taskType === 'task1' ? 1200 : 2400);
  const [timerRunning, setTimerRunning] = useState(false);
  const saveTimerRef = useRef<number | null>(null);

  const promptsByType = useMemo(
    () => (allPrompts || []).filter((p) => p.taskType === taskType),
    [allPrompts, taskType]
  );
  const currentPrompt = promptsByType[selectedIdx % Math.max(1, promptsByType.length)] ?? null;

  useEffect(() => {
    if (initialTaskType) {
      setTaskType(initialTaskType);
      setSelectedIdx(0);
    }
  }, [initialTaskType]);

  // Reset countdown when switching task1 <-> task2
  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(taskType === 'task1' ? 1200 : 2400);
  }, [taskType, currentPrompt?.itemId]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Load saved draft & review from Dexie whenever currentPrompt changes
  useEffect(() => {
    if (!currentPrompt) return;
    let active = true;
    void db.writingDrafts.get(currentPrompt.itemId).then((draft) => {
      if (!active) return;
      setEssayText(draft?.content || '');
      setReview(draft?.lastReview || null);
      setSaveStatus(draft ? '💾 已恢复上次自动保存的草稿' : '💾 本机 IndexedDB 自动存稿已就绪');
    });
    return () => {
      active = false;
    };
  }, [currentPrompt?.itemId]);

  // 2-second debounced Dexie draft auto-save (zero cursor jump!)
  const handleEssayChange = (nextVal: string) => {
    setEssayText(nextVal);
    setSaveStatus('✍️ 正在输入 (2 秒后自动存盘)...');
    if (!currentPrompt) return;
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    const promptSnapshot = currentPrompt;
    saveTimerRef.current = window.setTimeout(() => {
      const wc = (nextVal.trim().match(/\S+/g) || []).length;
      void db.writingDrafts
        .put({
          draftId: promptSnapshot.itemId,
          taskType: promptSnapshot.taskType,
          promptTitle: promptSnapshot.title,
          content: nextVal,
          wordCount: wc,
          updatedAt: Date.now(),
          lastReview: review ?? undefined,
        })
        .then(() => setSaveStatus('💾 草稿已自动保存至本机 IndexedDB'));
    }, 1800);
  };

  const persistReview = async (nextReview: AiEssayReview) => {
    setReview(nextReview);
    if (!currentPrompt) return;
    const wc = (essayText.trim().match(/\S+/g) || []).length;
    await db.writingDrafts.put({
      draftId: currentPrompt.itemId,
      taskType: currentPrompt.taskType,
      promptTitle: currentPrompt.title,
      content: essayText,
      wordCount: wc,
      updatedAt: Date.now(),
      lastReview: nextReview,
    });
  };

  const handleApiReview = async () => {
    if (!currentPrompt) return;
    if (essayText.trim().length < 30) {
      onNotify('⚠️ 请先至少写一段英文草稿再提交四维精批');
      return;
    }
    const vault = loadIsolatedVault();
    if (!vault.apiKey && vault.vendor !== 'custom') {
      setShowClipboardDrawer(true);
      onNotify('💡 当前未配置 API Key，已为你展开「免 Key 网页 AI 剪贴板批改抽屉」！');
      return;
    }
    setReviewLoading(true);
    try {
      const res = await runDirectApiEssayReview({
        taskType: currentPrompt.taskType,
        promptText: currentPrompt.prompt,
        trTrapAlert: currentPrompt.trTrapAlert,
        essayText,
      });
      await persistReview(res);
      onNotify(`✨ 四维考官精批已完成（总评 Band ${res.overallBand}）！`);
    } catch (err) {
      onNotify('❌ API 精批失败：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setReviewLoading(false);
    }
  };

  const handleCopyExaminerPrompt = async () => {
    if (!currentPrompt) return;
    const promptStr = buildEssayReviewPromptForClipboard({
      taskType: currentPrompt.taskType,
      promptText: currentPrompt.prompt,
      trTrapAlert: currentPrompt.trTrapAlert,
      essayText: essayText || '(尚未填写正文)',
    });
    await navigator.clipboard.writeText(promptStr);
    onNotify('📋 已复制四维考官批改 Prompt！发给豆包/Kimi/ChatGPT 后把回复粘贴到下方框内即可自动修复解析。');
  };

  const handleApplyDirtyReview = async () => {
    try {
      const parsed = parseDirtyEssayReviewText(dirtyReviewInput);
      await persistReview(parsed);
      setShowClipboardDrawer(false);
      setDirtyReviewInput('');
      onNotify(`✅ 脏 JSON 自动修复成功！已渲染官方四维精批报告（Band ${parsed.overallBand}）。`);
    } catch (err) {
      onNotify('❌ 解析失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleAddCollocation = async (phrase: string, zh: string) => {
    const itemId = `writing_colloc:${phrase.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
    await addOrGetFsrsCard({
      itemId,
      source: `✍️ ${taskType.toUpperCase()} 高分词伙 (主动加入)`,
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        detail: `来自写作《${currentPrompt?.title || ''}》：${phrase}`,
      },
    });
    setAddedCollocs((prev) => ({ ...prev, [phrase]: true }));
    onNotify(`✅ 已将地道词伙「${phrase}」收入 FSRS 记忆库！`);
  };

  if (!currentPrompt) {
    return <div className="p-8 text-center text-xs text-slate-500">正在加载写作题库...</div>;
  }

  const wordCount = (essayText.trim().match(/\S+/g) || []).length;
  const targetWords = taskType === 'task1' ? 150 : 250;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        {/* Top Exam Control Bar */}
        <div className="px-4 py-3 bg-slate-100/80 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTaskType('task1');
                setSelectedIdx(0);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold transition ${
                taskType === 'task1'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              📊 Task 1 图表小作文 (20m/150词)
            </button>
            <button
              type="button"
              onClick={() => {
                setTaskType('task2');
                setSelectedIdx(0);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold transition ${
                taskType === 'task2'
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
              }`}
            >
              ⚖️ Task 2 议论文大作文 (40m/250词)
            </button>

            <select
              value={selectedIdx}
              onChange={(e) => setSelectedIdx(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium max-w-[230px] truncate"
            >
              {promptsByType.map((p, i) => (
                <option key={p.itemId} value={i}>
                  #{i + 1} {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold"
            >
              ⏱️ {mm}:{ss} {timerRunning ? '⏸' : '▶'}
            </button>
            <button
              type="button"
              onClick={() => setShowScaffold((s) => !s)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              💡 审题脚手架: {showScaffold ? '开' : '关'}
            </button>
            <button
              type="button"
              disabled={reviewLoading}
              onClick={() => void handleApiReview()}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
            >
              {reviewLoading ? '⏳ 考官精批中...' : '✨ 提交四维精批'}
            </button>
            <button
              type="button"
              onClick={() => setShowClipboardDrawer((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl border border-blue-500/50 text-blue-600 dark:text-blue-400 font-semibold"
            >
              📋 免Key批改
            </button>
          </div>
        </div>

        {/* Zero-Key Clipboard Examiner Drawer */}
        {showClipboardDrawer && (
          <div className="p-4 bg-blue-50/60 dark:bg-blue-950/20 border-b border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">
                📋 免 API Key 网页考官精批（自动剥离前后聊天废话，经 jsonrepair 修复中文引号与尾逗号）
              </span>
              <button
                type="button"
                onClick={() => void handleCopyExaminerPrompt()}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold"
              >
                1️⃣ 复制本文四维批改 Prompt
              </button>
            </div>
            <textarea
              rows={4}
              value={dirtyReviewInput}
              onChange={(e) => setDirtyReviewInput(e.target.value)}
              placeholder="2️⃣ 将豆包 / Kimi / ChatGPT 返回的批改结果直接粘贴在此..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 font-mono text-xs"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleApplyDirtyReview()}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
              >
                解析并渲染四维批改报告
              </button>
            </div>
          </div>
        )}

        {/* Dual-Column Official Exam Split Pane */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* Left Pane: Prompt + SVG/Table Visual + Scaffold + High-Band Collocations */}
          <div className="lg:col-span-5 p-4 space-y-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="font-bold text-sm leading-relaxed">{currentPrompt.prompt}</div>

              {currentPrompt.visualKind === 'svg' && currentPrompt.visualData && (
                <div
                  className="bg-white dark:bg-slate-900 rounded-xl"
                  dangerouslySetInnerHTML={{ __html: currentPrompt.visualData }}
                />
              )}

              {currentPrompt.visualKind === 'markdownTable' &&
                currentPrompt.visualData &&
                renderMarkdownTable(currentPrompt.visualData)}
            </div>

            {showScaffold && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5 leading-relaxed">
                <div className="font-bold text-amber-800 dark:text-amber-300">⚠️ 防跑题与高分结构提示：</div>
                <div className="text-slate-700 dark:text-slate-300">{currentPrompt.trTrapAlert}</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400 pt-1">
                  {currentPrompt.scaffold.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="font-bold text-slate-700 dark:text-slate-300">
                💎 本题地道词伙储备（点击即可主动收入记忆库）：
              </div>
              <div className="space-y-1.5">
                {currentPrompt.collocations.map((col) => {
                  const added = Boolean(addedCollocs[col.phrase]);
                  return (
                    <div
                      key={col.phrase}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-semibold truncate">{col.phrase}</div>
                        <div className="text-slate-500 truncate">{col.zh}</div>
                      </div>
                      <button
                        type="button"
                        disabled={added}
                        onClick={() => void handleAddCollocation(col.phrase, col.zh)}
                        className={`px-2 py-1 rounded-md font-bold shrink-0 ${
                          added ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'bg-blue-600 text-white'
                        }`}
                      >
                        {added ? '✓ 已入库' : '+ 入库'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Pane: 1:1 No-Spellcheck Computer-Delivered Writing Area */}
          <div className="lg:col-span-7 p-4 flex flex-col justify-between space-y-3">
            <textarea
              rows={15}
              value={essayText}
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              placeholder={`在此开始全真无拼写红线机考写作（${
                taskType === 'task1' ? '建议 20 分钟内完成 150+ 词，必含 Overall 段' : '建议 40 分钟内完成 250+ 词'
              }）...`}
              onChange={(e) => handleEssayChange(e.target.value)}
              className="w-full flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950 p-3.5 text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:border-blue-600"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>{saveStatus}</span>
              <div className="flex items-center gap-3">
                <span
                  className={`font-mono font-bold ${
                    wordCount >= targetWords ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  Word Count: {wordCount} / {targetWords}+
                </span>
                {onCompleteFlow && wordCount >= 50 && (
                  <button
                    type="button"
                    onClick={onCompleteFlow}
                    className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                  >
                    🎉 完成今日四科心流打卡
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 4-Dimension Official Review Report (TR/TA -> CC -> LR -> GRA) */}
        {review && (
          <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                📋 官方四维考官精批报告（预估总分 Band {review.overallBand} · 按提分决定性权重排序）
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <strong>
                  1. {taskType === 'task1' ? 'TA (特征覆盖与 Overall)' : 'TR (审题扣题与论证深度)'}: Band{' '}
                  {review.trOrTa.band}
                </strong>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.trOrTa.comment}</p>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <strong>2. CC (逻辑推进与指代衔接): Band {review.cc.band}</strong>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.cc.comment}</p>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <strong>3. LR (地道词伙与用词准确度): Band {review.lr.band}</strong>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.lr.comment}</p>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <strong>4. GRA (句式多样性与语法排雷): Band {review.gra.band}</strong>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{review.gra.comment}</p>
              </div>
            </div>

            {review.recommendedCollocations.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <span className="font-bold">✨ 批改推荐升级词伙：</span>
                {review.recommendedCollocations.map((col) => {
                  const added = Boolean(addedCollocs[col.phrase]);
                  return (
                    <button
                      key={col.phrase}
                      type="button"
                      disabled={added}
                      onClick={() => void handleAddCollocation(col.phrase, col.zh)}
                      className={`px-3 py-1 rounded-lg font-semibold ${
                        added
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {added ? `✓ 已入库: ${col.phrase}` : `+ 收入记忆库: ${col.phrase} (${col.zh})`}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
