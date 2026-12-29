import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, CheckCircle2, Headphones, Volume2 } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import {
  buildFlowStepId,
  db,
  getStudyDayKey,
  loadV8ClinicPhonetics,
  markFlowStepDone,
  recordAtomProgress,
  recordItemOutcome,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { MinimalPairDrill } from '../drills/MinimalPairDrill';
import type { DrillResult } from '../../types/curriculum';
import type { V8ClinicPhoneticsPack } from '../../types/v8';

const GrammarSpinePanel = lazyWithRetry(() =>
  import('./GrammarSpinePanel').then((m) => ({ default: m.GrammarSpinePanel }))
);

export interface PhoneticsClinicPanelProps {
  initialSubTab?: 'pairs' | 'stress' | 'connected';
  hideConnectedTab?: boolean;
  initialPack?: V8ClinicPhoneticsPack;
  onBack?: () => void;
  onNotify: (msg: string) => void;
}

const PHONETICS_MASTERY_MIN_GROUPS = 10;

export const PhoneticsClinicPanel: React.FC<PhoneticsClinicPanelProps> = ({
  initialSubTab,
  hideConnectedTab = false,
  initialPack,
  onBack,
  onNotify,
}) => {
  const [pack, setPack] = useState<V8ClinicPhoneticsPack | null>(() => initialPack ?? null);
  const [loading, setLoading] = useState(!initialPack);
  const [subTab, setSubTab] = useState<'pairs' | 'stress' | 'connected'>(initialSubTab || 'pairs');
  const [groupIdx, setGroupIdx] = useState(0);
  const [solvedGroups, setSolvedGroups] = useState<Record<string, boolean>>({});

  const phoneticsProgressRows = useLiveQuery(
    () => db.itemProgress.where('module').equals('phonetics').toArray(),
    []
  );

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (initialPack) {
      setPack(initialPack);
      setLoading(false);
      return;
    }
    let alive = true;
    void loadV8ClinicPhonetics()
      .then((p) => {
        if (alive) setPack(p);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [initialPack]);

  const passedGroupIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const row of phoneticsProgressRows || []) {
      if (row.status === 'mastered') {
        set.add(row.itemId.replace(/^phonetics:/, ''));
      }
    }
    for (const [gid, ok] of Object.entries(solvedGroups)) {
      if (ok) set.add(gid);
    }
    return set;
  }, [phoneticsProgressRows, solvedGroups]);

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        正在加载辨音与音节规律内容...
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
        辨音数据包尚未加载，请刷新页面重试。
      </div>
    );
  }

  const activeGroup = pack.groups[groupIdx] || pack.groups[0];
  const masteryTarget = Math.min(PHONETICS_MASTERY_MIN_GROUPS, pack.groups.length);
  const solvedCount = pack.groups.filter((g) => passedGroupIdSet.has(g.groupId)).length;

  const handleDrillResult = async (res: DrillResult) => {
    if (!activeGroup) return;
    await recordItemOutcome({
      itemId: `phonetics:${activeGroup.groupId}`,
      module: 'phonetics',
      chapterId: pack.atomId,
      isCorrect: res.correct,
    });
    if (res.correct) {
      const nextSet = new Set(passedGroupIdSet);
      nextSet.add(activeGroup.groupId);
      setSolvedGroups((prev) => ({ ...prev, [activeGroup.groupId]: true }));
      const count = pack.groups.filter((g) => nextSet.has(g.groupId)).length;
      const isMastered = count >= masteryTarget;
      const pct = Math.round((count / pack.groups.length) * 100);
      await recordAtomProgress({
        atomId: pack.atomId,
        domain: 'clinic',
        score: isMastered ? Math.max(pct, 80) : pct,
        markMastered: isMastered,
      });
      if (isMastered) {
        try {
          await markFlowStepDone(buildFlowStepId('clinic', getStudyDayKey(), pack.atomId));
        } catch {
          // Non-blocking daily step checkoff
        }
      }
      await recordPracticeActivity({ field: 'listeningCount', delta: activeGroup.items.length });
      onNotify(
        isMastered
          ? `✅ 辨音练习「${activeGroup.contrastLabel}」已达标！（已完成 ${count}/${pack.groups.length} 组）`
          : `✓ 辨音练习「${activeGroup.contrastLabel}」通过！（已通 ${count}/${masteryTarget} 达标组）`
      );
    }
  };

  return (
    <div data-phonetics-clinic="true" className="space-y-4">
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                type="button"
                onClick={() => {
                  stopSpriteAudio();
                  stopAllAudio();
                  onBack();
                }}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 inline-flex items-center gap-1 font-bold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>返回列表</span>
              </button>
            )}
            <span className="text-sm font-extrabold flex items-center gap-1.5">
              <Headphones className="w-4 h-4 text-violet-600" />
              <span>{pack.title}</span>
            </span>
          </div>
          <div className="text-slate-500">{pack.subtitle}</div>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 font-bold gap-0.5">
          <button
            type="button"
            onClick={() => setSubTab('pairs')}
            className={`px-3 py-1.5 rounded-lg ${
              subTab === 'pairs' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
            }`}
          >
            易混音辨听（{pack.totalGroups} 组）
          </button>
          <button
            type="button"
            onClick={() => setSubTab('stress')}
            className={`px-3 py-1.5 rounded-lg ${
              subTab === 'stress' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
            }`}
          >
            音节拼读与重音规律（{pack.stressCards.length} 条）
          </button>
          {!hideConnectedTab && (
            <button
              type="button"
              data-phonetics-connected-tab="true"
              onClick={() => setSubTab('connected')}
              className={`px-3 py-1.5 rounded-lg ${
                subTab === 'connected' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              连读与语流微课（3 卡）
            </button>
          )}
        </div>
      </div>

      {subTab === 'pairs' && activeGroup && (
        <div className="space-y-4">
          {/* Progress x / y + Contrast Group Selector */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-extrabold">
                辨音进度：<span className="font-mono text-blue-600">{groupIdx + 1} / {pack.groups.length}</span>
                {solvedCount > 0 && (
                  <span className="ml-2 text-emerald-600 font-semibold">
                    （本次已完成 {solvedCount} 组）
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={groupIdx <= 0}
                  onClick={() => setGroupIdx((i) => Math.max(0, i - 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
                >
                  上一组
                </button>
                <button
                  type="button"
                  disabled={groupIdx >= pack.groups.length - 1}
                  onClick={() => setGroupIdx((i) => Math.min(pack.groups.length - 1, i + 1))}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
                >
                  下一组
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {pack.groups.map((g, idx) => {
                const active = idx === groupIdx;
                const done = passedGroupIdSet.has(g.groupId);
                return (
                  <button
                    key={g.groupId}
                    type="button"
                    onClick={() => setGroupIdx(idx)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold inline-flex items-center gap-1 transition ${
                      active
                        ? 'bg-violet-600 text-white'
                        : done
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {done && <CheckCircle2 className="w-3 h-3" />}
                    <span>{g.contrastLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <MinimalPairDrill
            drill={{
              kind: 'minimal_pair',
              title: activeGroup.title,
              contrastLabel: activeGroup.contrastLabel,
              tip: activeGroup.tip,
              audioType: activeGroup.audioType,
              items: activeGroup.items,
            }}
            drillIndex={groupIdx}
            lessonId={pack.spriteLessonId}
            spriteStageId={pack.spriteStageId}
            onResult={(r) => void handleDrillResult(r)}
          />
        </div>
      )}

      {subTab === 'stress' && (() => {
        const syllablePrincipleCards = pack.stressCards.filter((c) => c.cardId.startsWith('syl_'));
        const stressPositionCards = pack.stressCards.filter((c) => !c.cardId.startsWith('syl_'));
        const renderRuleCard = (card: V8ClinicPhoneticsPack['stressCards'][number]) => (
          <div
            key={card.cardId}
            className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {card.title}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {card.ruleSummary}
              </p>
            </div>

            <div className="space-y-2">
              {card.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({ text: ex.leftWord, rate: 0.9, accent: 'en-GB' })
                      }
                      className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-left transition"
                    >
                      <div className="flex items-center justify-between gap-1 font-extrabold text-slate-900 dark:text-white">
                        <span>{ex.leftLabel}</span>
                        <Volume2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">{ex.leftIpa}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({ text: ex.rightWord, rate: 0.9, accent: 'en-GB' })
                      }
                      className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-left transition"
                    >
                      <div className="flex items-center justify-between gap-1 font-extrabold text-slate-900 dark:text-white">
                        <span>{ex.rightLabel}</span>
                        <Volume2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">{ex.rightIpa}</div>
                    </button>
                  </div>
                  <div className="text-[11px] text-slate-500">{ex.noteZh}</div>
                </div>
              ))}
            </div>

            <div className="p-2.5 rounded-xl bg-amber-500/8 border border-amber-500/25 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
              🎯 <strong>实战提醒：</strong>
              {card.examTip}
            </div>
          </div>
        );

        return (
          <div data-stress-quick-cards="true" className="space-y-6 text-xs">
            {syllablePrincipleCards.length > 0 && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl border border-indigo-500/25 bg-indigo-50/60 dark:bg-indigo-950/20 space-y-1">
                  <div className="text-sm font-extrabold text-indigo-900 dark:text-indigo-200">
                    ✂️ 听音拼词：{syllablePrincipleCards.length} 条音节底层原理
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    先花 3 分钟看懂「怎么按音节拆词、推出拼写」；之后在复习翻面、筛词或听写核对后都会自动显示 <strong>✂️ 音节拆分</strong>，帮你在背词中反复巩固。
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {syllablePrincipleCards.map(renderRuleCard)}
                </div>
              </div>
            )}

            {stressPositionCards.length > 0 && (
              <div className="space-y-3">
                <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 px-0.5">
                  🎵 读准重音：{stressPositionCards.length} 条多音节重音规律
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stressPositionCards.map(renderRuleCard)}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {subTab === 'connected' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载连读与语流微课...</div>}>
          <GrammarSpinePanel mode="phonetics" onNotify={onNotify} />
        </Suspense>
      )}
    </div>
  );
};
