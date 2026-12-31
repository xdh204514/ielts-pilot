import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, ChevronDown, ShieldCheck } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { navigateHash, type PhoneticsSubTabId } from '../../app/Router';
import { db } from '../../db/db';
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import {
  normalizeCanonicalUnitId,
  resolveLegacyLessonToUnitId,
  type MasteryStageIndex,
} from '../../engine/courseCatalogResolver';
import type { MasteryUnit, V10MasteryCoursePack } from '../../types/v10MasterySchema';
import type { AtomProgressRecord, ClinicSpellingUnit, V8GuideCard } from '../../types/v8';
import { SpellingStudioPanel } from './SpellingStudioPanel';

const PhoneticsClinicPanel = lazyWithRetry(() =>
  import('./PhoneticsClinicPanel').then((m) => ({ default: m.PhoneticsClinicPanel }))
);
const MasteryUnitPlayer = lazyWithRetry(() =>
  import('../course/MasteryUnitPlayer').then((m) => ({ default: m.MasteryUnitPlayer }))
);

export type SoundSpellingTabId = 'phonetics' | 'connected' | 'spelling';

export interface SoundSpellingStudioViewProps {
  initialSub?: string;
  initialPtab?: PhoneticsSubTabId;
  initialUnitId?: string;
  initialStage?: MasteryStageIndex;
  initialLessonId?: string;
  initialCoursePack?: V10MasteryCoursePack;
  spellingUnits: readonly ClinicSpellingUnit[];
  spineCards?: V8GuideCard[];
  atomStatusMap: ReadonlyMap<string, AtomProgressRecord>;
  pureEnglishMode?: boolean;
  onOpenClinicAtom: (atomId: string) => void;
  onNotify: (msg: string) => void;
}

function countMaskBits(mask?: number): number {
  const m = (mask ?? 0) & 0b1111;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
}

function resolveRequestedSoundUnitId(
  initialUnitId?: string,
  initialLessonId?: string
): string | undefined {
  const direct = normalizeCanonicalUnitId(initialUnitId);
  if (direct && (direct.startsWith('P') || direct.startsWith('SP'))) return direct;
  const fromLegacy = resolveLegacyLessonToUnitId(initialUnitId || initialLessonId);
  if (fromLegacy && (fromLegacy.startsWith('P') || fromLegacy.startsWith('SP'))) return fromLegacy;
  return undefined;
}

function resolveSoundSpellingTab(
  sub?: string,
  ptab?: PhoneticsSubTabId,
  resolvedUnitId?: string
): SoundSpellingTabId {
  if (resolvedUnitId?.startsWith('SP')) return 'spelling';
  if (resolvedUnitId?.startsWith('P')) return 'connected';
  if (sub === 'spelling') return 'spelling';
  if (sub === 'connected' || ptab === 'connected') return 'connected';
  return 'phonetics';
}

/**
 * V10 L2 Unified Studio #2 (`#/foundation/sound_spelling`): 语音与拼写工坊
 * - `phonetics` (`sub=phonetics` / `sub=pairs`): V10 3-tier (`word -> phrase -> sentence`) minimal pairs + syllable/stress rules
 * - `connected` (`sub=connected`): `P01..P06` 4-stage connected-speech units via `<MasteryUnitPlayer />`
 * - `spelling` (`sub=spelling`): `SP01..SP04` 4-stage generative morphology-spelling units via `<MasteryUnitPlayer />`
 */
export const SoundSpellingStudioView: React.FC<SoundSpellingStudioViewProps> = ({
  initialSub,
  initialPtab,
  initialUnitId,
  initialStage,
  initialLessonId,
  initialCoursePack,
  spellingUnits,
  atomStatusMap: externalAtomMap,
  pureEnglishMode = false,
  onOpenClinicAtom,
  onNotify,
}) => {
  const requestedUnitId = useMemo(
    () => resolveRequestedSoundUnitId(initialUnitId, initialLessonId),
    [initialLessonId, initialUnitId]
  );

  const [activeTab, setActiveTab] = useState<SoundSpellingTabId>(() =>
    resolveSoundSpellingTab(initialSub, initialPtab, requestedUnitId)
  );
  const [coursePack, setCoursePack] = useState<V10MasteryCoursePack | null>(
    () => initialCoursePack ?? null
  );
  const [loadingCourse, setLoadingCourse] = useState(!initialCoursePack);
  const [selectedConnectedUnitId, setSelectedConnectedUnitId] = useState<string | undefined>(
    requestedUnitId?.startsWith('P') && !requestedUnitId.startsWith('PM')
      ? requestedUnitId
      : undefined
  );
  const [selectedSpellingUnitId, setSelectedSpellingUnitId] = useState<string | undefined>(
    requestedUnitId?.startsWith('SP') ? requestedUnitId : undefined
  );

  useEffect(() => {
    setActiveTab(resolveSoundSpellingTab(initialSub, initialPtab, requestedUnitId));
    if (requestedUnitId?.startsWith('SP')) {
      setSelectedSpellingUnitId(requestedUnitId);
    } else if (requestedUnitId?.startsWith('P')) {
      setSelectedConnectedUnitId(requestedUnitId);
    }
  }, [initialPtab, initialSub, requestedUnitId]);

  useEffect(() => {
    if (initialCoursePack) {
      setCoursePack(initialCoursePack);
      setLoadingCourse(false);
      return;
    }
    let alive = true;
    setLoadingCourse(true);
    void loadV10MasteryPack('l2_sound_spelling_course')
      .then((loaded) => {
        if (alive) setCoursePack(loaded);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoadingCourse(false);
      });
    return () => {
      alive = false;
    };
  }, [initialCoursePack]);

  const liveAtomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const atomMap = useMemo(() => {
    const merged = new Map<string, AtomProgressRecord>();
    for (const [k, v] of externalAtomMap.entries()) merged.set(k, v);
    for (const row of liveAtomRows) merged.set(row.atomId, row);
    return merged;
  }, [externalAtomMap, liveAtomRows]);

  const phoneticsUnits: MasteryUnit[] = useMemo(
    () =>
      [...(coursePack?.units || [])]
        .filter((u) => u.courseGroup === 'l2_phonetics_course')
        .sort((a, b) => a.order - b.order),
    [coursePack]
  );

  const spellingCourseUnits: MasteryUnit[] = useMemo(
    () =>
      [...(coursePack?.units || [])]
        .filter((u) => u.courseGroup === 'l2_spelling_course')
        .sort((a, b) => a.order - b.order),
    [coursePack]
  );

  const activeConnectedUnit = useMemo(() => {
    if (phoneticsUnits.length === 0) return null;
    if (selectedConnectedUnitId) {
      const hit = phoneticsUnits.find((u) => u.unitId === selectedConnectedUnitId);
      if (hit) return hit;
    }
    return phoneticsUnits[0];
  }, [phoneticsUnits, selectedConnectedUnitId]);

  const activeSpellingCourseUnit = useMemo(() => {
    if (spellingCourseUnits.length === 0) return null;
    if (selectedSpellingUnitId) {
      const hit = spellingCourseUnits.find((u) => u.unitId === selectedSpellingUnitId);
      if (hit) return hit;
    }
    return spellingCourseUnits[0];
  }, [selectedSpellingUnitId, spellingCourseUnits]);

  const pairGroupCount = coursePack?.minimalPairGroups?.length || 14;

  const tabs: ReadonlyArray<{ id: SoundSpellingTabId; label: string }> = [
    { id: 'phonetics', label: `易混音与重音规律（${pairGroupCount} 组）` },
    { id: 'connected', label: `真实语流连读课（${phoneticsUnits.length || 1} 讲）` },
    { id: 'spelling', label: `英语构词拼写课（${spellingCourseUnits.length || 1} 讲）` },
  ];

  const renderUnitShelfAndPlayer = (
    units: readonly MasteryUnit[],
    activeUnit: MasteryUnit | null,
    onSelect: (unitId: string) => void,
    pillDataAttr: 'data-connected-unit-pill' | 'data-spelling-unit-pill',
    shelfHeading: string
  ) => {
    if (loadingCourse) {
      return (
        <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
          正在加载语音与拼写四阶课程...
        </div>
      );
    }
    if (!activeUnit) {
      return (
        <div className="p-6 rounded-2xl surface-card text-center text-sm text-[var(--ink-muted)]">
          课程数据暂未就绪，请刷新页面重试。
        </div>
      );
    }
    const activeProgress = atomMap.get(activeUnit.atomId) ?? null;
    const effectiveStage =
      !requestedUnitId || activeUnit.unitId === requestedUnitId ? initialStage : undefined;

    return (
      <div className="space-y-5">
        <section className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-semibold text-[var(--ink-primary)]">
              {shelfHeading}
            </h2>
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono text-[var(--ink-secondary)] tabular-nums">
              共 {units.length} 讲
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {units.map((u) => {
              const isActive = u.unitId === activeUnit.unitId;
              const rec = atomMap.get(u.atomId);
              const mask = (rec?.completedStagesMask ?? 0) & 0b1111;
              const isExempt = rec?.status === 'exempt_by_cat';
              const isMastered = rec?.status === 'mastered' || mask === 0b1111;
              const stagesDone = isMastered || isExempt ? 4 : countMaskBits(mask);
              const pillProps = { [pillDataAttr]: u.unitId };

              return (
                <button
                  key={u.unitId}
                  type="button"
                  {...pillProps}
                  onClick={() => onSelect(u.unitId)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-[10px] border text-left flex items-center justify-between gap-2 transition ${
                    isActive
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded font-mono text-xs font-semibold shrink-0 ${
                        isActive
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {u.unitId}
                    </span>
                    <span className="text-xs sm:text-[13px] font-medium truncate" title={u.titleZh}>
                      {u.titleZh}
                    </span>
                  </div>
                  <div className="shrink-0 flex items-center gap-1">
                    {isMastered ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-success)]">
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span className="font-mono">4/4</span>
                      </span>
                    ) : isExempt ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                        <ShieldCheck className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                        <span>免修</span>
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                        {stagesDone}/4
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              正在加载四阶学习台...
            </div>
          }
        >
          <MasteryUnitPlayer
            unit={activeUnit}
            progress={activeProgress}
            initialStage={effectiveStage}
            onUnitMastered={() =>
              onNotify(`恭喜通关「${activeUnit.unitId} · ${activeUnit.titleZh}」，规则卡已沉淀至复习本！`)
            }
            onNavigateBridge={(targetHash) => navigateHash(targetHash)}
          />
        </Suspense>
      </div>
    );
  };

  return (
    <div data-foundation-studio="sound_spelling" className="space-y-5">
      <div className="border-b border-[var(--border-hairline)] overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-sound-spelling-tab={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-3.5 py-2.5 text-sm font-medium border-b-2 -mb-px transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  active
                    ? 'border-[var(--brand-primary)] text-[var(--brand-text)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'phonetics' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载辨音与重音规律...
            </div>
          }
        >
          <PhoneticsClinicPanel
            hideConnectedTab
            initialSubTab={initialPtab === 'stress' ? 'stress' : 'pairs'}
            v10MinimalPairGroups={coursePack?.minimalPairGroups}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeTab === 'connected' &&
        renderUnitShelfAndPlayer(
          phoneticsUnits,
          activeConnectedUnit,
          (uid) => setSelectedConnectedUnitId(uid),
          'data-connected-unit-pill',
          '真实语流连读、失爆与弱读四阶课程'
        )}

      {activeTab === 'spelling' && (
        <div className="space-y-5">
          {renderUnitShelfAndPlayer(
            spellingCourseUnits,
            activeSpellingCourseUnit,
            (uid) => setSelectedSpellingUnitId(uid),
            'data-spelling-unit-pill',
            '英语构词拼写派生规则四阶课程'
          )}

          {spellingUnits.length > 0 && (
            <details data-spelling-wordbank-drawer="true" className="group space-y-4">
              <summary className="list-none cursor-pointer min-h-[42px] px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition">
                <span>展开海量拼写词表分组快刷（双写辅音 / 哑音后缀 / 不规则复数词库）</span>
                <ChevronDown
                  className="w-4 h-4 stroke-[1.75] transition-transform group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <SpellingStudioPanel
                units={spellingUnits}
                atomStatusMap={atomMap}
                pureEnglishMode={pureEnglishMode}
                onOpenClinicAtom={onOpenClinicAtom}
              />
            </details>
          )}
        </div>
      )}
    </div>
  );
};
