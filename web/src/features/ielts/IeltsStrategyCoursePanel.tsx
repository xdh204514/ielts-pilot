import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Check, ShieldCheck } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { navigateHash } from '../../app/Router';
import { db } from '../../db/db';
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import {
  normalizeCanonicalUnitId,
  resolveLegacyLessonToUnitId,
  type MasteryStageIndex,
} from '../../engine/courseCatalogResolver';
import type { UserProfileRecord } from '../../types/pack';
import type {
  MasteryUnit,
  V10CoursePackKey,
  V10MasteryCoursePack,
} from '../../types/v10MasterySchema';
import type { AtomProgressRecord, V8GuideCard, V8IeltsDrillEntry } from '../../types/v8';

const MasteryUnitPlayer = lazyWithRetry(() =>
  import('../course/MasteryUnitPlayer').then((m) => ({ default: m.MasteryUnitPlayer }))
);

export type IeltsCourseSkill = 'listening' | 'reading' | 'writing' | 'speaking';

export interface IeltsCourseLecture {
  lessonId: string;
  title: string;
  rawTitle: string;
  cards: V8GuideCard[];
}

export interface IeltsCourseTier {
  tierIndex: number;
  label: string;
  badge?: string;
  lectures: IeltsCourseLecture[];
}

export interface IeltsStrategyCoursePanelProps {
  skill: IeltsCourseSkill;
  guides?: V8GuideCard[];
  drills?: V8IeltsDrillEntry[];
  profile?: UserProfileRecord;
  initialUnitId?: string;
  initialStage?: MasteryStageIndex;
  initialLessonId?: string;
  initialCoursePack?: V10MasteryCoursePack;
  externalKeyboardDetected?: boolean;
  sessionSeed?: string;
  onSelectUnit?: (unitId: string) => void;
  onNavigateBridge?: (targetHash: string) => void;
  onJumpToLessonDrills?: (lessonId: string) => void;
  onJumpToListeningDictation?: () => void;
  onJumpToSpeakingMotherTree?: () => void;
  onNotify: (msg: string) => void;
}

const SKILL_TO_PACK_KEY: Record<IeltsCourseSkill, V10CoursePackKey> = {
  listening: 'ielts_listening_course',
  reading: 'ielts_reading_course',
  writing: 'ielts_writing_course',
  speaking: 'ielts_speaking_course',
};

const SKILL_UNIT_PREFIX: Record<IeltsCourseSkill, string> = {
  listening: 'IL',
  reading: 'IR',
  writing: 'IW',
  speaking: 'IS',
};

const SKILL_DISPLAY_META: Record<IeltsCourseSkill, { titleZh: string; subtitleZh: string }> = {
  listening: {
    titleZh: '雅思听力四阶系统方法课',
    subtitleZh: '从 Section 1 格式排雷到 Part 2–4 地图多选与学术跟桩，每讲配慢镜头跟听、混排阶梯训练与三变式沉淀卡。',
  },
  reading: {
    titleZh: '雅思阅读四阶系统方法课',
    subtitleZh: '打通硬锚点定位与六大同义密码，配 >180 词长段落慢镜头拆解、多题型混排与平行提速。',
  },
  writing: {
    titleZh: '雅思写作四阶系统方法课',
    subtitleZh: '每讲配 5.5→7.5 升格批改手术台、病句精修、段落实战与离线语法引擎即时核验。',
  },
  speaking: {
    titleZh: '雅思口语四阶系统方法课',
    subtitleZh: '按发音重音底盘 → Part 1 自然展开 → Part 2 母题串讲 → Part 3 思辨升维四阶推进。',
  },
};

const SKILL_TIER_SPECS: Record<
  IeltsCourseSkill,
  Array<{ label: string; lessonIds: string[] }>
> = {
  listening: [
    {
      label: '第一阶 · 生存场景与基础排雷',
      lessonIds: ['L1.7', 'L1.8', 'L2.7', 'L2.8', 'L2.9', 'L2.10', 'L2.11', 'L2.12'],
    },
    {
      label: '第二阶 · Part 2–4 全题型破局',
      lessonIds: ['L4.1', 'L4.2', 'L4.3', 'L4.4', 'L4.5', 'L4.6', 'L4.7', 'L4.8'],
    },
    {
      label: '第三阶 · 考前压测与复盘',
      lessonIds: ['L6.5'],
    },
  ],
  reading: [
    {
      label: '第一阶 · 底层定位与同义密码',
      lessonIds: ['L3.1', 'L3.2'],
    },
    {
      label: '第二阶 · 八大题型逐个击破',
      lessonIds: ['L3.3', 'L3.4', 'L3.5', 'L3.6', 'L3.7', 'L3.8', 'L3.9', 'L3.10'],
    },
    {
      label: '第三阶 · 平行提速与配速止损',
      lessonIds: ['L3.11', 'L3.12', 'L6.6'],
    },
  ],
  writing: [
    {
      label: '第一阶 · Task 1 五大图表全解',
      lessonIds: ['L5.1', 'L5.2', 'L5.3', 'L5.4', 'L5.5'],
    },
    {
      label: '第二阶 · Task 2 审题、因果链与四大题型',
      lessonIds: ['L5.6', 'L5.7', 'L5.8', 'L5.9', 'L5.10', 'L5.11', 'L5.12'],
    },
    {
      label: '第三阶 · 考前盲打与排雷',
      lessonIds: ['L6.7'],
    },
  ],
  speaking: [
    {
      label: '口语实战路径（底盘纠偏 → Part 1 → Part 2 母题树 → Part 3 升维 → 模考复盘）',
      lessonIds: ['L6.1', 'L6.2', 'L6.3', 'L6.4', 'L6.8'],
    },
  ],
};

/**
 * Strips legacy V7 stage exam suffixes such as " & 第一阶通关考" / " & 第二阶通关考" / " & 第 5 阶通关考".
 * Preserved as pure helper export for test & legacy title normalization.
 */
export function cleanLegacyLessonTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\s*&\s*第\s*[一二三四五六七八九十\d]+\s*阶通关考/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Groups flat skill guides into ordered 3-tier course lectures (preserved pure helper export).
 */
export function groupIeltsGuidesByTier(
  skill: IeltsCourseSkill,
  guides: V8GuideCard[],
  profile?: UserProfileRecord
): IeltsCourseTier[] {
  const byLesson = new Map<string, V8GuideCard[]>();
  for (const card of guides) {
    const arr = byLesson.get(card.sourceLessonId) || [];
    arr.push(card);
    byLesson.set(card.sourceLessonId, arr);
  }

  const lectureMap = new Map<string, IeltsCourseLecture>();
  for (const [lessonId, cards] of byLesson.entries()) {
    const sortedCards = [...cards].sort((a, b) => a.order - b.order);
    const rawTitle = sortedCards[0]?.sourceLessonTitle || lessonId;
    lectureMap.set(lessonId, {
      lessonId,
      rawTitle,
      title: cleanLegacyLessonTitle(rawTitle),
      cards: sortedCards,
    });
  }

  const assigned = new Set<string>();
  const specs = SKILL_TIER_SPECS[skill];
  const listeningExempt =
    skill === 'listening' && (profile?.catProfile?.dimLevels.listening ?? 0) >= 3;

  const tiers: IeltsCourseTier[] = specs.map((spec, idx) => {
    const lectures: IeltsCourseLecture[] = [];
    for (const lid of spec.lessonIds) {
      const lec = lectureMap.get(lid);
      if (lec) {
        lectures.push(lec);
        assigned.add(lid);
      }
    }
    return {
      tierIndex: idx + 1,
      label: spec.label,
      badge:
        idx === 0 && listeningExempt
          ? '听力基础已达标·可直接从阶段②开练'
          : undefined,
      lectures,
    };
  });

  const extras: IeltsCourseLecture[] = [];
  for (const [lid, lec] of lectureMap.entries()) {
    if (!assigned.has(lid)) extras.push(lec);
  }
  if (extras.length > 0 && tiers.length > 0) {
    tiers[tiers.length - 1].lectures.push(...extras);
  }

  return tiers.filter((t) => t.lectures.length > 0);
}

function countMaskBits(mask?: number): number {
  const m = (mask ?? 0) & 0b1111;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
}

function resolveRequestedSkillUnitId(
  skill: IeltsCourseSkill,
  initialUnitId?: string,
  initialLessonId?: string
): string | undefined {
  const expectedPrefix = SKILL_UNIT_PREFIX[skill];
  const direct = normalizeCanonicalUnitId(initialUnitId);
  if (direct && direct.startsWith(expectedPrefix)) return direct;
  const fromAlias = resolveLegacyLessonToUnitId(initialUnitId || initialLessonId);
  if (fromAlias && fromAlias.startsWith(expectedPrefix)) return fromAlias;
  return undefined;
}

/**
 * V10 L3 IELTS Strategy Course Panel (`#/benchmark/ielts/:skill?unit=IL01&stage=2`):
 * - Cut over from legacy flat `ielts_guides.json` to `loadV10MasteryPack(\`ielts_\${skill}_course\`)`.
 * - Renders `IL01..IL17`, `IR01..IR13`, `IW01..IW13`, `IS01..IS09` with 4-stage `completedStagesMask`
 *   progress indicators and mounts `<MasteryUnitPlayer />` via `lazyWithRetry()` as a sibling card (`P0-12`).
 */
export const IeltsStrategyCoursePanel: React.FC<IeltsStrategyCoursePanelProps> = ({
  skill,
  profile,
  initialUnitId,
  initialStage,
  initialLessonId,
  initialCoursePack,
  externalKeyboardDetected = false,
  onSelectUnit,
  onNavigateBridge,
  onJumpToLessonDrills,
  onJumpToListeningDictation,
  onJumpToSpeakingMotherTree,
  onNotify,
}) => {
  const packKey = SKILL_TO_PACK_KEY[skill];
  const requestedUnitId = useMemo(
    () => resolveRequestedSkillUnitId(skill, initialUnitId, initialLessonId),
    [initialLessonId, initialUnitId, skill]
  );

  const [coursePack, setCoursePack] = useState<V10MasteryCoursePack | null>(() =>
    initialCoursePack && initialCoursePack.packKey === packKey ? initialCoursePack : null
  );
  const [loading, setLoading] = useState(
    !(initialCoursePack && initialCoursePack.packKey === packKey)
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | undefined>(requestedUnitId);

  useEffect(() => {
    setSelectedUnitId(requestedUnitId);
  }, [requestedUnitId, skill]);

  useEffect(() => {
    if (initialCoursePack && initialCoursePack.packKey === packKey) {
      setCoursePack(initialCoursePack);
      setLoading(false);
      setLoadError(null);
      return;
    }
    let alive = true;
    setLoading(true);
    setLoadError(null);
    void loadV10MasteryPack(packKey)
      .then((loaded) => {
        if (!alive) return;
        setCoursePack(loaded);
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : '方法课数据包加载失败');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [initialCoursePack, packKey]);

  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const atomMap = useMemo(
    () => new Map<string, AtomProgressRecord>(atomRows.map((a) => [a.atomId, a])),
    [atomRows]
  );

  const sortedUnits: MasteryUnit[] = useMemo(() => {
    if (!coursePack) return [];
    return [...coursePack.units].sort((a, b) => a.order - b.order);
  }, [coursePack]);

  const activeUnit: MasteryUnit | null = useMemo(() => {
    if (sortedUnits.length === 0) return null;
    if (selectedUnitId) {
      const hit = sortedUnits.find((u) => u.unitId === selectedUnitId);
      if (hit) return hit;
    }
    return sortedUnits[0];
  }, [selectedUnitId, sortedUnits]);

  const masteredUnitsCount = useMemo(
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

  const listeningSurvivalBypassSuggested =
    skill === 'listening' && (profile?.catProfile?.dimLevels.listening ?? 0) >= 3;

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
        正在加载雅思四阶系统方法课...
      </div>
    );
  }

  if (loadError || !coursePack || !activeUnit) {
    return (
      <div className="p-6 rounded-2xl surface-card text-center text-sm text-[var(--ink-muted)]">
        {loadError || '方法课数据包尚未就绪，请刷新重试。'}
      </div>
    );
  }

  const activeProgress = atomMap.get(activeUnit.atomId) ?? null;
  const effectiveStage =
    !requestedUnitId || activeUnit.unitId === requestedUnitId ? initialStage : undefined;

  const handleSelect = (nextUnitId: string) => {
    setSelectedUnitId(nextUnitId);
    onSelectUnit?.(nextUnitId);
  };

  const handleBridge = (targetHash: string) => {
    if (onNavigateBridge) {
      onNavigateBridge(targetHash);
      return;
    }
    if (targetHash.includes('mother_tree') && onJumpToSpeakingMotherTree) {
      onJumpToSpeakingMotherTree();
      return;
    }
    if (
      skill === 'listening' &&
      targetHash === '#/benchmark/ielts/listening' &&
      onJumpToListeningDictation
    ) {
      onJumpToListeningDictation();
      return;
    }
    if (targetHash.includes('mode=drills') && onJumpToLessonDrills) {
      onJumpToLessonDrills('all');
      return;
    }
    navigateHash(targetHash);
  };

  return (
    <div data-ielts-strategy-course={skill} className="space-y-5">
      {/* Single-layer Unit Catalog Shelf (sibling to MasteryUnitPlayer, P0-12) */}
      <section
        data-ielts-strategy-shelf={skill}
        className="surface-card rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <BookOpen
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                {SKILL_DISPLAY_META[skill].titleZh}
              </h2>
              {listeningSurvivalBypassSuggested && (
                <span
                  data-cat-listening-bypass-tip="true"
                  className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--brand-text)]"
                >
                  听力摸底 B2+ · 生存格式讲可快刷直奔 Part 2–4 题型讲
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              {SKILL_DISPLAY_META[skill].subtitleZh}
            </p>
          </div>
          <span
            data-ielts-course-mastery-summary={skill}
            className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] tabular-nums shrink-0"
          >
            已达标 {masteredUnitsCount} / {sortedUnits.length} 讲
          </span>
        </div>

        <div
          role="tablist"
          aria-label={`${SKILL_DISPLAY_META[skill].titleZh}单元列表`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
        >
          {sortedUnits.map((u) => {
            const isActive = u.unitId === activeUnit.unitId;
            const rec = atomMap.get(u.atomId);
            const mask = (rec?.completedStagesMask ?? 0) & 0b1111;
            const isExempt = rec?.status === 'exempt_by_cat';
            const isMastered = rec?.status === 'mastered' || mask === 0b1111;
            const stagesDone = isMastered || isExempt ? 4 : countMaskBits(mask);

            return (
              <button
                key={u.unitId}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-ielts-unit-pill={u.unitId}
                onClick={() => handleSelect(u.unitId)}
                className={`min-h-[46px] px-3.5 py-2.5 rounded-[10px] border text-left flex items-center justify-between gap-2.5 transition ${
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
                  <span
                    className="text-xs sm:text-[13px] font-medium truncate"
                    title={u.titleZh}
                  >
                    {u.titleZh}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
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
          trackId="ielts"
          accent={profile?.accent || 'en-GB'}
          externalKeyboardDetected={externalKeyboardDetected}
          onUnitMastered={() =>
            onNotify(`恭喜通关「${activeUnit.unitId} · ${activeUnit.titleZh}」，方法规则卡已沉淀至复习本！`)
          }
          onNavigateBridge={handleBridge}
        />
      </Suspense>
    </div>
  );
};
