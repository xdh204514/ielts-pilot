import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AudioLines, ChevronDown, SpellCheck } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { navigateHash, type PhoneticsSubTabId } from '../../app/Router';
import { db } from '../../db/db';
import { LiquidMorphBox, SpringUnderlineTabs } from '../../components/FluidMotion';
import {
  MasteryCourseWorkspaceShell,
  type WorkspaceShellUnit,
} from '../course/MasteryCourseWorkspaceShell';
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

const TAB_ORDER: readonly SoundSpellingTabId[] = ['phonetics', 'connected', 'spelling'];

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
  const [tabDir, setTabDir] = useState<1 | -1>(1);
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

    const shellUnits: WorkspaceShellUnit[] = units.map((u) => {
      const rec = atomMap.get(u.atomId);
      const mask = (rec?.completedStagesMask ?? 0) & 0b1111;
      const isExempt = rec?.status === 'exempt_by_cat';
      const isMastered = rec?.status === 'mastered' || mask === 0b1111;
      return {
        unitId: u.unitId,
        titleZh: u.titleZh,
        stagesDone: isMastered || isExempt ? 4 : countMaskBits(mask),
        status: isMastered ? 'mastered' : isExempt ? 'exempt' : 'progress',
      };
    });
    const masteredCount = shellUnits.filter((u) => u.status !== 'progress').length;

    return (
      <MasteryCourseWorkspaceShell
        courseTitle={shelfHeading}
        icon={
          pillDataAttr === 'data-spelling-unit-pill' ? (
            <SpellCheck className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          ) : (
            <AudioLines className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          )
        }
        units={shellUnits}
        activeUnitId={activeUnit.unitId}
        onSelectUnit={onSelect}
        unitPillAttr={pillDataAttr}
        masteredCount={masteredCount}
        ariaLabel={`${shelfHeading}单元导航`}
      >
        {(api) => (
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
            onExpandCatalog={api.onExpandCatalog}
            fillWorkspaceColumn={!api.catalogCollapsed}
          />
        </Suspense>
        )}
      </MasteryCourseWorkspaceShell>
    );
  };

  return (
    <div data-foundation-studio="sound_spelling" className="space-y-5">
      <div className="overflow-x-auto">
        <SpringUnderlineTabs
          items={tabs.map((tab) => ({
            id: tab.id,
            label: tab.label,
            className: 'whitespace-nowrap',
            dataAttrs: { 'data-sound-spelling-tab': tab.id },
          }))}
          value={activeTab}
          onChange={(id) => {
            setTabDir(TAB_ORDER.indexOf(id) >= TAB_ORDER.indexOf(activeTab) ? 1 : -1);
            setActiveTab(id);
          }}
          ariaLabel="语音与拼写工坊分区"
        />
      </div>

      <LiquidMorphBox stageKey={activeTab} direction={tabDir}>
        <div className="space-y-5">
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
      </LiquidMorphBox>
    </div>
  );
};
