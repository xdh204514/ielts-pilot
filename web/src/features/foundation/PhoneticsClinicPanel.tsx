import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  CheckCircle2,
  Headphones,
  Lightbulb,
  Scissors,
  Volume2,
} from 'lucide-react';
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
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { MinimalPairDrill } from '../drills/MinimalPairDrill';
import type { DrillResult } from '../../types/curriculum';
import type { V10MinimalPairGroup } from '../../types/v10MasterySchema';
import type { V8ClinicPhoneticsPack } from '../../types/v8';

const GrammarSpinePanel = lazyWithRetry(() =>
  import('./GrammarSpinePanel').then((m) => ({ default: m.GrammarSpinePanel }))
);

export interface PhoneticsClinicPanelProps {
  initialSubTab?: 'pairs' | 'stress' | 'connected';
  hideConnectedTab?: boolean;
  initialPack?: V8ClinicPhoneticsPack;
  v10MinimalPairGroups?: readonly V10MinimalPairGroup[];
  onBack?: () => void;
  onNotify: (msg: string) => void;
}

const PHONETICS_MASTERY_MIN_GROUPS = 10;

export const PhoneticsClinicPanel: React.FC<PhoneticsClinicPanelProps> = ({
  initialSubTab,
  hideConnectedTab = false,
  initialPack,
  v10MinimalPairGroups: externalV10Pairs,
  onBack,
  onNotify,
}) => {
  const [pack, setPack] = useState<V8ClinicPhoneticsPack | null>(() => initialPack ?? null);
  const [fetchedV10Pairs, setFetchedV10Pairs] = useState<
    readonly V10MinimalPairGroup[] | undefined
  >(() => externalV10Pairs);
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
    if (externalV10Pairs) {
      setFetchedV10Pairs(externalV10Pairs);
    }
  }, [externalV10Pairs]);

  useEffect(() => {
    if (initialPack) {
      setPack(initialPack);
      setLoading(false);
      return;
    }
    let alive = true;
    const p1 = loadV8ClinicPhonetics().then((p) => {
      if (alive) setPack(p);
    });
    const p2 = externalV10Pairs
      ? Promise.resolve()
      : loadV10MasteryPack('l2_sound_spelling_course')
          .then((cp) => {
            if (alive && cp.minimalPairGroups && cp.minimalPairGroups.length > 0) {
              setFetchedV10Pairs(cp.minimalPairGroups);
            }
          })
          .catch(() => {});
    void Promise.all([p1, p2]).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [externalV10Pairs, initialPack]);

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
      <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
        正在加载辨音与音节规律内容...
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="p-6 rounded-2xl surface-card text-center text-sm text-[var(--ink-muted)]">
        辨音数据包尚未加载，请刷新页面重试。
      </div>
    );
  }

  const activePairGroups: ReadonlyArray<
    V10MinimalPairGroup | V8ClinicPhoneticsPack['groups'][number]
  > =
    fetchedV10Pairs && fetchedV10Pairs.length > 0 ? fetchedV10Pairs : pack.groups;

  const safeGroupIdx = Math.min(groupIdx, Math.max(0, activePairGroups.length - 1));
  const activeGroup = activePairGroups[safeGroupIdx] || activePairGroups[0];
  const masteryTarget = Math.min(PHONETICS_MASTERY_MIN_GROUPS, activePairGroups.length);
  const solvedCount = activePairGroups.filter((g) => passedGroupIdSet.has(g.groupId)).length;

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
      const count = activePairGroups.filter((g) => nextSet.has(g.groupId)).length;
      const isMastered = count >= masteryTarget;
      const pct = Math.round((count / Math.max(1, activePairGroups.length)) * 100);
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
          ? `辨音练习「${activeGroup.contrastLabel}」已达标（已完成 ${count}/${activePairGroups.length} 组）`
          : `辨音练习「${activeGroup.contrastLabel}」通过（已通 ${count}/${masteryTarget} 达标组）`
      );
    }
  };

  return (
    <div data-phonetics-clinic="true" className="space-y-5">
      <div className="p-4 sm:p-5 rounded-2xl surface-card flex flex-wrap items-center justify-between gap-3">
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
                className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)] transition"
              >
                <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>返回列表</span>
              </button>
            )}
            <h2 className="text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <Headphones
                className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                aria-hidden="true"
              />
              <span>{pack.title}</span>
            </h2>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">{pack.subtitle}</p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-[var(--surface-inset)] p-1 text-xs font-medium gap-1">
          <button
            type="button"
            onClick={() => setSubTab('pairs')}
            className={`min-h-[36px] px-3 py-1.5 rounded-[10px] transition ${
              subTab === 'pairs'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            易混音辨听（{activePairGroups.length} 组）
          </button>
          <button
            type="button"
            onClick={() => setSubTab('stress')}
            className={`min-h-[36px] px-3 py-1.5 rounded-[10px] transition ${
              subTab === 'stress'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            音节拼读与重音规律（{pack.stressCards.length} 条）
          </button>
          {!hideConnectedTab && (
            <button
              type="button"
              data-phonetics-connected-tab="true"
              onClick={() => setSubTab('connected')}
              className={`min-h-[36px] px-3 py-1.5 rounded-[10px] transition ${
                subTab === 'connected'
                  ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
          <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 font-medium text-[var(--ink-secondary)]">
                <span>辨音进度</span>
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums text-[var(--ink-primary)]">
                  {safeGroupIdx + 1} / {activePairGroups.length}
                </span>
                {solvedCount > 0 && (
                  <span className="text-[var(--status-success)] font-medium">
                    已完成 {solvedCount} 组
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeGroupIdx <= 0}
                  onClick={() => setGroupIdx((i) => Math.max(0, i - 1))}
                  className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] disabled:opacity-40 font-medium transition"
                >
                  上一组
                </button>
                <button
                  type="button"
                  disabled={safeGroupIdx >= activePairGroups.length - 1}
                  onClick={() => setGroupIdx((i) => Math.min(activePairGroups.length - 1, i + 1))}
                  className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] disabled:opacity-40 font-medium transition"
                >
                  下一组
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activePairGroups.map((g, idx) => {
                const active = idx === safeGroupIdx;
                const done = passedGroupIdSet.has(g.groupId);
                return (
                  <button
                    key={g.groupId}
                    type="button"
                    onClick={() => setGroupIdx(idx)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md font-mono text-xs font-medium inline-flex items-center gap-1 transition ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white'
                        : done
                          ? 'bg-[var(--surface-inset)] text-[var(--status-success)] border border-[var(--status-success)]/30'
                          : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {done && (
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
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
            drillIndex={safeGroupIdx}
            lessonId={
              'spriteLessonId' in activeGroup && activeGroup.spriteLessonId
                ? activeGroup.spriteLessonId
                : pack.spriteLessonId
            }
            spriteStageId={
              'spriteStageId' in activeGroup && activeGroup.spriteStageId
                ? activeGroup.spriteStageId
                : pack.spriteStageId
            }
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
            className="p-5 rounded-2xl surface-card space-y-4"
          >
            <div className="space-y-1.5">
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                {card.title}
              </h3>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {card.ruleSummary}
              </p>
            </div>

            <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
              {card.examples.map((ex, idx) => (
                <div key={idx} className="pt-3 pb-3 last:pb-0 space-y-2">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({ text: ex.leftWord, rate: 0.9, accent: 'en-GB' })
                      }
                      className="min-h-[46px] px-3 py-2 rounded-[10px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-left active:scale-[0.99] transition"
                    >
                      <div className="flex items-center justify-between gap-1 font-editorial-serif text-[17px] font-semibold text-[var(--ink-primary)]">
                        <span>{ex.leftLabel}</span>
                        <Volume2
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="font-mono text-xs text-[var(--ink-muted)]">{ex.leftIpa}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({ text: ex.rightWord, rate: 0.9, accent: 'en-GB' })
                      }
                      className="min-h-[46px] px-3 py-2 rounded-[10px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-left active:scale-[0.99] transition"
                    >
                      <div className="flex items-center justify-between gap-1 font-editorial-serif text-[17px] font-semibold text-[var(--ink-primary)]">
                        <span>{ex.rightLabel}</span>
                        <Volume2
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="font-mono text-xs text-[var(--ink-muted)]">{ex.rightIpa}</div>
                    </button>
                  </div>
                  <div className="text-xs text-[var(--ink-secondary)]">{ex.noteZh}</div>
                </div>
              ))}
            </div>

            <div className="border-l-2 border-[var(--brand-text)] pl-3.5 py-0.5 flex items-start gap-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
              <Lightbulb
                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <span className="font-medium text-[var(--ink-primary)]">实战提醒：</span>
                {card.examTip}
              </div>
            </div>
          </div>
        );

        return (
          <div data-stress-quick-cards="true" className="space-y-6">
            {syllablePrincipleCards.length > 0 && (
              <div className="space-y-3.5">
                <div className="border-l-2 border-[var(--brand-primary)] pl-4 py-0.5 space-y-1">
                  <div className="text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                    <Scissors
                      className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>听音拼词：{syllablePrincipleCards.length} 条音节底层原理</span>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    先掌握按音节拆词与推导拼写的核心规律；后续在复习翻面、筛词或听写核对后都会自动展示音节拆分，在背词中反复印证。
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {syllablePrincipleCards.map(renderRuleCard)}
                </div>
              </div>
            )}

            {stressPositionCards.length > 0 && (
              <div className="space-y-3.5">
                <div className="text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2 px-0.5">
                  <Volume2
                    className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>读准重音：{stressPositionCards.length} 条多音节重音规律</span>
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
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载连读与语流微课...
            </div>
          }
        >
          <GrammarSpinePanel mode="phonetics" onNotify={onNotify} />
        </Suspense>
      )}
    </div>
  );
};
