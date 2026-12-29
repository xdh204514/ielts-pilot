import React, { useEffect, useState } from 'react';
import { Copy, KeyRound, RefreshCw, Sparkles, Zap } from 'lucide-react';
import { buildOrUpdateDailyPlan, summarizeMistakeLedger } from '../../engine/localPlannerL0';
import { playSuccessDing } from '../../engine/soundEffects';
import {
  applyDirtyCoachPlanText,
  buildDailyCoachPromptForClipboard,
  isByokConfigured,
  runDirectApiCoachPlan,
} from '../../providers/aiCoach';

interface CoachReviewPanelProps {
  onPlanUpdated: () => void;
  onGoAiKeySettings: () => void;
  onNotify: (msg: string) => void;
}

const WEAKNESS_DIMENSIONS: ReadonlyArray<readonly [string, string]> = [
  ['plural_omission', '名词复数尾音漏听'],
  ['double_consonant', '双写字母拼写失误'],
  ['slow_reflex', '听写反应速度偏慢'],
  ['tfng_overinference', '阅读未提及过度脑补'],
  ['reading_anchor_miss', '阅读同义替换未定位'],
  ['listening_wordlimit', '填空超出字数限制'],
];

export const CoachReviewPanel: React.FC<CoachReviewPanelProps> = ({
  onPlanUpdated,
  onGoAiKeySettings,
  onNotify,
}) => {
  const [ledgerSummary, setLedgerSummary] = useState<Record<string, number>>({});
  const [dirtyPlanText, setDirtyPlanText] = useState('');
  const [showRelayBox, setShowRelayBox] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void summarizeMistakeLedger().then((res) => setLedgerSummary(res.counts));
  }, []);

  const handleCopyDailyPrompt = async () => {
    const prompt = await buildDailyCoachPromptForClipboard();
    await navigator.clipboard.writeText(prompt);
    setShowRelayBox(true);
    onNotify('已复制今日学习诊断摘要！发给豆包、Kimi 或 DeepSeek 网页版后，将回复粘回下方即可。');
  };

  const handleApplyDirtyPlan = async () => {
    try {
      await applyDirtyCoachPlanText(dirtyPlanText, 'L1_CLIPBOARD');
      playSuccessDing();
      setDirtyPlanText('');
      setShowRelayBox(false);
      onPlanUpdated();
      onNotify('AI 复盘完成！今日训练重点与课表已更新。');
    } catch (err) {
      onNotify('未能识别粘贴的内容：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleDirectApiPlan = async () => {
    setBusy(true);
    try {
      await runDirectApiCoachPlan();
      playSuccessDing();
      onPlanUpdated();
      onNotify('AI 私教已完成错题复盘并更新今日课表！');
    } catch (err) {
      onNotify('直连复盘未成功：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  };

  const byokReady = isByokConfigured();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: 30-Day Mistake Decay Diagnosis */}
      <div className="lg:col-span-6 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              近 30 天薄弱考点衰减统计
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              按时间衰减自动加权，驱动每日自适应任务清单优先补齐短板
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await buildOrUpdateDailyPlan(undefined, { forceRebuild: true });
              onPlanUpdated();
              onNotify('已根据最新薄弱项与课程进度重新生成今日清单！');
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-bold inline-flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重新生成今日清单</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs sm:text-sm">
          {WEAKNESS_DIMENSIONS.map(([k, label]) => {
            const val = ledgerSummary[k] ? Math.round(ledgerSummary[k] * 10) / 10 : 0;
            return (
              <div
                key={k}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <span className="text-slate-600 dark:text-slate-300">{label}</span>
                <strong
                  className={`font-mono text-sm ${
                    val > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'
                  }`}
                >
                  {val}
                </strong>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: AI Learning Coach & Plan Customization */}
      <div className="lg:col-span-6 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="text-base font-extrabold inline-flex items-center gap-2 text-slate-900 dark:text-white">
              <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>AI 学习复盘与明日课表定制</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              无需配置密钥即可一键复制诊断摘要交给网页免费 AI 点评；若已配置个人密钥也可一键直连分析。
            </p>
          </div>
          <button
            type="button"
            onClick={onGoAiKeySettings}
            className="text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1 transition"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{byokReady ? '已配个人密钥' : '配置个人密钥'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => void handleCopyDailyPrompt()}
            className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold inline-flex items-center gap-1.5 transition"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>复制诊断摘要（免配置网页 AI 复盘）</span>
          </button>

          {byokReady && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDirectApiPlan()}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50 transition"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{busy ? '正在分析错题...' : '直连 AI 一键更新课表'}</span>
            </button>
          )}

          {!showRelayBox && (
            <button
              type="button"
              onClick={() => setShowRelayBox(true)}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              粘贴网页 AI 回复 →
            </button>
          )}
        </div>

        {showRelayBox && (
          <div className="space-y-2.5 pt-1">
            <textarea
              rows={4}
              value={dirtyPlanText}
              onChange={(e) => setDirtyPlanText(e.target.value)}
              placeholder="将豆包 / Kimi / DeepSeek 的整段回复直接粘贴到这里，系统会自动提取并校验新课表..."
              className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-sm"
            />
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowRelayBox(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
              >
                收起
              </button>
              <button
                type="button"
                disabled={!dirtyPlanText.trim()}
                onClick={() => void handleApplyDirtyPlan()}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold disabled:opacity-40"
              >
                校验并应用新课表
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
