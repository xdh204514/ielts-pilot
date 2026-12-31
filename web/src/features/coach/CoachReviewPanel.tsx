import React, { useEffect, useState } from 'react';
import { ArrowRight, Copy, RefreshCw, Sparkles, Target } from 'lucide-react';
import { navigateHash } from '../../app/Router';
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

const L1_CARD_CLASS = 'lg:col-span-6 surface-card rounded-2xl p-5 sm:p-6 space-y-4';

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
            <h3 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <Target className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
              <span>近 30 天薄弱考点衰减统计</span>
            </h3>
            <p className="text-sm leading-6 text-[var(--ink-secondary)]">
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
            className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs sm:text-sm font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 shrink-0 transition"
          >
            <RefreshCw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>按最新薄弱项刷新今日清单</span>
          </button>
        </div>

        {WEAKNESS_DIMENSIONS.some(([k]) => (ledgerSummary[k] || 0) > 0) ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            {WEAKNESS_DIMENSIONS.map(([k, label]) => {
              const val = ledgerSummary[k] ? Math.round(ledgerSummary[k] * 10) / 10 : 0;
              return (
                <div
                  key={k}
                  className="p-3 rounded-[10px] bg-[var(--surface-inset)] flex items-center justify-between gap-2"
                >
                  <span className="text-[var(--ink-primary)]">{label}</span>
                  <strong
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      val > 0 ? 'text-[var(--brand-text)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {val}
                  </strong>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-4 rounded-[10px] bg-[var(--surface-inset)] space-y-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <p>
              当前尚无近 30 天薄弱考点记录。完成今日专注练习或课程排雷后，系统会自动按时间衰减追踪高频失分点并优先安排针对性补强。
            </p>
            <button
              type="button"
              data-coach-start-first-study-btn="true"
              onClick={() => navigateHash('#/today')}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <span>去开启今日第 1 项学习</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Right: Zero-Threshold External Web AI Review & Plan Import */}
      <section className={L1_CARD_CLASS} data-coach-clipboard-relay="true">
        <div className="space-y-1">
          <h3 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
            <span>外部网页 AI 复盘与课表导入</span>
          </h3>
          <p className="text-sm leading-6 text-[var(--ink-secondary)]">
            零门槛免配置密钥：一键复制近 30 天诊断摘要交给豆包、Kimi 或 DeepSeek 网页版复盘，再将回复粘回此处校验并应用新课表。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => void handleCopyDailyPrompt()}
            className={`min-h-[40px] px-4 py-2 rounded-[10px] font-medium inline-flex items-center gap-2 transition ${
              showRelayBox
                ? 'border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
            }`}
          >
            <Copy className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>复制诊断摘要去外部网页 AI 复盘</span>
          </button>

          {!showRelayBox && (
            <button
              type="button"
              onClick={() => setShowRelayBox(true)}
              className="text-sm font-medium text-[var(--brand-text)] hover:underline"
            >
              粘贴网页 AI 回复 →
            </button>
          )}
        </div>

        {showRelayBox && (
          <div className="space-y-2.5 pt-1">
            <textarea
              rows={4}
              aria-label="粘贴外部网页 AI 复盘回复"
              value={dirtyPlanText}
              onChange={(e) => setDirtyPlanText(e.target.value)}
              placeholder="将豆包 / Kimi / DeepSeek 的整段回复直接粘贴到这里，系统会自动提取并校验新课表..."
              className="w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3 font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
            />
            <div className="flex justify-end gap-2 text-sm">
              <button
                type="button"
                onClick={() => setShowRelayBox(false)}
                className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition"
              >
                收起
              </button>
              <button
                type="button"
                disabled={!dirtyPlanText.trim()}
                onClick={() => void handleApplyDirtyPlan()}
                className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium disabled:opacity-40 transition"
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
