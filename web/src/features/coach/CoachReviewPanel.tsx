import React, { useEffect, useState } from 'react';
import { Copy, RefreshCw, Sparkles, Target } from 'lucide-react';
import { buildOrUpdateDailyPlan, summarizeMistakeLedger } from '../../engine/localPlannerL0';
import { playSuccessDing } from '../../engine/soundEffects';
import {
  applyDirtyCoachPlanText,
  buildDailyCoachPromptForClipboard,
} from '../../providers/aiCoach';

export interface CoachReviewPanelProps {
  onPlanUpdated: () => void;
  onGoAiKeySettings?: () => void;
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

const L1_CARD_CLASS =
  'lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-4';

export const CoachReviewPanel: React.FC<CoachReviewPanelProps> = ({
  onPlanUpdated,
  onNotify,
}) => {
  const [ledgerSummary, setLedgerSummary] = useState<Record<string, number>>({});
  const [dirtyPlanText, setDirtyPlanText] = useState('');
  const [showRelayBox, setShowRelayBox] = useState(false);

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Local 30-Day Mistake Decay Radar & Instant Local Plan Refresh */}
      <section className={L1_CARD_CLASS} data-coach-decay-radar="true">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 stroke-[1.85] text-amber-600 dark:text-amber-400 shrink-0" />
              <span>近 30 天薄弱考点衰减统计</span>
            </h3>
            <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
              按时间衰减自动加权，驱动每日自适应任务清单优先补齐高频短板。
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await buildOrUpdateDailyPlan(undefined, { forceRebuild: true });
              onPlanUpdated();
              onNotify('已根据最新薄弱项与课程进度重新生成今日清单！');
            }}
            className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] hover:border-blue-500 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 shrink-0 transition"
          >
            <RefreshCw className="w-4 h-4 stroke-[1.85]" />
            <span>按最新薄弱项刷新今日清单</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
          {WEAKNESS_DIMENSIONS.map(([k, label]) => {
            const val = ledgerSummary[k] ? Math.round(ledgerSummary[k] * 10) / 10 : 0;
            return (
              <div
                key={k}
                className="p-3 rounded-xl bg-[var(--surface-inset)] flex items-center justify-between gap-2"
              >
                <span className="text-slate-700 dark:text-slate-200">{label}</span>
                <strong
                  className={`font-mono text-sm font-bold tabular-nums ${
                    val > 0
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {val}
                </strong>
              </div>
            );
          })}
        </div>
      </section>

      {/* Right: Zero-Threshold External Web AI Review & Plan Import */}
      <section className={L1_CARD_CLASS} data-coach-clipboard-relay="true">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 stroke-[1.85] text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>外部网页 AI 复盘与课表导入</span>
          </h3>
          <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
            零门槛免配置密钥：一键复制近 30 天诊断摘要交给豆包、Kimi 或 DeepSeek 网页版复盘，再将回复粘回此处校验并应用新课表。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => void handleCopyDailyPrompt()}
            className={`px-4 py-2.5 rounded-xl font-semibold inline-flex items-center gap-2 transition ${
              showRelayBox
                ? 'border border-[var(--border-strong)] hover:border-indigo-500 text-slate-800 dark:text-slate-100'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs'
            }`}
          >
            <Copy className="w-4 h-4 stroke-[1.85]" />
            <span>复制诊断摘要去外部网页 AI 复盘</span>
          </button>

          {!showRelayBox && (
            <button
              type="button"
              onClick={() => setShowRelayBox(true)}
              className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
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
              className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-inset)] p-3 font-mono text-sm text-slate-900 dark:text-slate-100"
            />
            <div className="flex justify-end gap-2 text-sm">
              <button
                type="button"
                onClick={() => setShowRelayBox(false)}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-400 transition"
              >
                收起
              </button>
              <button
                type="button"
                disabled={!dirtyPlanText.trim()}
                onClick={() => void handleApplyDirtyPlan()}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold disabled:opacity-40 transition"
              >
                校验并应用新课表
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
