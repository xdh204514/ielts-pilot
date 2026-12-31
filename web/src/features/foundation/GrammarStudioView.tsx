import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Layers } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { navigateHash } from '../../app/Router';
import {
  MasteryCourseWorkspaceShell,
  type WorkspaceShellUnit,
} from '../course/MasteryCourseWorkspaceShell';
import { db } from '../../db/db';
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import {
  normalizeCanonicalUnitId,
  resolveLegacyLessonToUnitId,
  type MasteryStageIndex,
} from '../../engine/courseCatalogResolver';
import type { MasteryUnit, V10MasteryCoursePack } from '../../types/v10MasterySchema';
import type {
  AtomProgressRecord,
  ClinicOutputCard,
  V8GuideCard,
} from '../../types/v8';

const MasteryUnitPlayer = lazyWithRetry(() =>
  import('../course/MasteryUnitPlayer').then((m) => ({ default: m.MasteryUnitPlayer }))
);

/** Legacy mapping exports preserved for backwards import compatibility */
export const SPINE_LESSON_TO_CHECKPOINT_ATOM: Record<string, string> = {
  'L1.4': 'atom:clinic:out_double_verb',
  'L1.5': 'atom:clinic:out_articles_uncountable',
  'L1.6': 'atom:clinic:out_tense_passive',
  'L2.1': 'atom:clinic:out_articles_uncountable',
  'L2.2': 'atom:clinic:out_punctuation_splice',
  'L2.3': 'atom:clinic:out_discourse_logic',
  'L2.4': 'atom:clinic:out_punctuation_splice',
  'L2.5': 'atom:clinic:out_tense_passive',
  'L2.6': 'atom:clinic:out_discourse_logic',
  G10: 'atom:clinic:out_double_verb',
  G11: 'atom:clinic:out_double_verb',
  G12: 'atom:clinic:out_discourse_logic',
};

export const CHECKPOINT_ATOM_LINKED_LESSONS: Record<string, readonly string[]> = {
  'atom:clinic:out_double_verb': ['L1.4', 'G10', 'G11'],
  'atom:clinic:out_articles_uncountable': ['L1.5', 'L2.1'],
  'atom:clinic:out_tense_passive': ['L1.6', 'L2.5'],
  'atom:clinic:out_punctuation_splice': ['L2.2', 'L2.4'],
  'atom:clinic:out_discourse_logic': ['L2.3', 'L2.6', 'G12'],
};

function countMaskBits(mask?: number): number {
  const m = (mask ?? 0) & 0b1111;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
}

function resolveRequestedGrammarUnitId(
  initialUnitId?: string,
  initialLessonId?: string
): string | undefined {
  const direct = normalizeCanonicalUnitId(initialUnitId);
  if (direct && direct.startsWith('G')) return direct;
  const fromLegacy = resolveLegacyLessonToUnitId(initialUnitId || initialLessonId);
  if (fromLegacy && fromLegacy.startsWith('G')) return fromLegacy;
  return undefined;
}

export interface GrammarStudioViewProps {
  initialSub?: string;
  initialUnitId?: string;
  initialStage?: MasteryStageIndex;
  initialLessonId?: string;
  initialCoursePack?: V10MasteryCoursePack;
  spineCards?: V8GuideCard[];
  outputCards?: readonly ClinicOutputCard[];
  atomStatusMap?: ReadonlyMap<string, AtomProgressRecord>;
  sessionSeed?: string;
  onSelectUnit?: (unitId: string) => void;
  onJumpToSentencesCategory?: (category: string) => void;
  onJumpToSentenceBuilder?: (groupId?: string) => void;
  onNotify: (msg: string) => void;
}

/**
 * V10 L2 Unified Studio #3 (`#/foundation/grammar?unit=G01&stage=1`): 语法骨架与纠错工坊
 * - Cut over from legacy `foundation_spine.json` + 5-group shared `clinic_output_cards.json`
 *   to `loadV10MasteryPack('l2_grammar_course')` (`G01..G14` 4-stage dedicated mastery units).
 * - Supports canonical `?unit=G01` AND legacy `?lesson=L1.4` (gracefully falling back to `units[0]`).
 * - V10.1: `<MasteryCourseWorkspaceShell>` collapsible catalog + sibling `<MasteryUnitPlayer />` (zero nested `.surface-card`).
 */
export const GrammarStudioView: React.FC<GrammarStudioViewProps> = ({
  initialUnitId,
  initialStage,
  initialLessonId,
  initialCoursePack,
  atomStatusMap: externalAtomMap,
  onSelectUnit,
  onJumpToSentencesCategory,
  onJumpToSentenceBuilder,
  onNotify,
}) => {
  const [coursePack, setCoursePack] = useState<V10MasteryCoursePack | null>(
    () => initialCoursePack ?? null
  );
  const [loading, setLoading] = useState(!initialCoursePack);
  const [loadError, setLoadError] = useState<string | null>(null);

  const requestedUnitId = useMemo(
    () => resolveRequestedGrammarUnitId(initialUnitId, initialLessonId),
    [initialLessonId, initialUnitId]
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string | undefined>(requestedUnitId);

  useEffect(() => {
    if (requestedUnitId) {
      setSelectedUnitId(requestedUnitId);
    }
  }, [requestedUnitId]);

  useEffect(() => {
    if (initialCoursePack) {
      setCoursePack(initialCoursePack);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    void loadV10MasteryPack('l2_grammar_course')
      .then((loaded) => {
        if (!alive) return;
        setCoursePack(loaded);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : '语法课程包加载失败');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [initialCoursePack]);

  const liveAtomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const atomMap = useMemo(() => {
    const merged = new Map<string, AtomProgressRecord>();
    if (externalAtomMap) {
      for (const [k, v] of externalAtomMap.entries()) merged.set(k, v);
    }
    for (const row of liveAtomRows) {
      merged.set(row.atomId, row);
    }
    return merged;
  }, [externalAtomMap, liveAtomRows]);

  const sortedUnits: MasteryUnit[] = useMemo(() => {
    if (!coursePack) return [];
    return [...coursePack.units].sort((a, b) => a.order - b.order);
  }, [coursePack]);

  const activeUnit: MasteryUnit | null = useMemo(() => {
    if (sortedUnits.length === 0) return null;
    if (selectedUnitId) {
      const exact = sortedUnits.find((u) => u.unitId === selectedUnitId);
      if (exact) return exact;
    }
    return sortedUnits[0];
  }, [selectedUnitId, sortedUnits]);

  const masteredCount = useMemo(
    () =>
      sortedUnits.filter((u) => {
        const rec = atomMap.get(u.atomId);
        return (
          rec?.status === 'mastered' ||
          rec?.status === 'exempt_by_cat' ||
          ((rec?.completedStagesMask ?? 0) & 0b1111) === 0b1111
        );
      }).length,
    [atomMap, sortedUnits]
  );

  const shellUnits: WorkspaceShellUnit[] = useMemo(
    () =>
      sortedUnits.map((u) => {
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
      }),
    [atomMap, sortedUnits]
  );

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
        正在加载四阶语法骨架与纠错课程...
      </div>
    );
  }

  if (loadError || !coursePack || !activeUnit) {
    return (
      <div className="p-6 rounded-2xl surface-card text-center text-sm text-[var(--ink-muted)]">
        {loadError || '语法课程数据包暂未就绪，请稍后刷新重试。'}
      </div>
    );
  }

  const activeProgress = atomMap.get(activeUnit.atomId) ?? null;
  const effectiveInitialStage =
    !requestedUnitId || activeUnit.unitId === requestedUnitId ? initialStage : undefined;

  const handlePickUnit = (nextUnitId: string) => {
    setSelectedUnitId(nextUnitId);
    onSelectUnit?.(nextUnitId);
  };

  const handleNavigateBridge = (targetHash: string) => {
    if (targetHash.includes('sub=builder') && onJumpToSentenceBuilder) {
      onJumpToSentenceBuilder();
      return;
    }
    if (targetHash.includes('sub=s100') && onJumpToSentencesCategory) {
      onJumpToSentencesCategory('all');
      return;
    }
    navigateHash(targetHash);
  };

  return (
    <div data-foundation-studio="grammar" className="space-y-5">
      <MasteryCourseWorkspaceShell
        courseTitle="四阶句法骨架与中式病句排雷体系课"
        icon={<Layers className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />}
        units={shellUnits}
        activeUnitId={activeUnit.unitId}
        onSelectUnit={handlePickUnit}
        unitPillAttr="data-grammar-unit-pill"
        masteredCount={masteredCount}
        summaryAttr={['data-grammar-mastery-summary', 'true']}
        ariaLabel="语法课程单元导航"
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
          initialStage={effectiveInitialStage}
          onUnitMastered={() =>
            onNotify(`恭喜通关「${activeUnit.unitId} · ${activeUnit.titleZh}」，三变式规则卡已沉淀至复习本！`)
          }
          onNavigateBridge={handleNavigateBridge}
          onExpandCatalog={api.onExpandCatalog}
          fillWorkspaceColumn={!api.catalogCollapsed}
        />
      </Suspense>
        )}
      </MasteryCourseWorkspaceShell>
    </div>
  );
};
