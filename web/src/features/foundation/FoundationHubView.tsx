import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import {
  isFoundationStudioId,
  resolveFoundationStudioTarget,
  type FoundationCourseId,
  type FoundationStudioId,
  type FoundationTabId,
  type PhoneticsSubTabId,
  type PracticeOriginId,
} from '../../app/Router';
import {
  db,
  hydrateProfileV9Defaults,
  loadV8ClinicSpellingUnits,
  loadV8GeneralChunks,
  loadV8ImmersionLibrary,
  loadV8SentenceBuilder,
  migrateLocalStorageIslandsToDexie,
} from '../../db/db';
import { loadV10CourseCatalogIndex } from '../../db/masteryCourseLoader';
import type { MasteryStageIndex } from '../../engine/courseCatalogResolver';
import type { V10CourseCatalogIndex } from '../../types/v10MasterySchema';
import type {
  AtomProgressRecord,
  ClinicSpellingUnit,
} from '../../types/v8';
import { CourseStudioShell } from './CourseStudioShell';
import { getCachedFausaTotalActs } from '../fausa/fausaStore';
import {
  FoundationShelfView,
  type FoundationCourseMetric,
} from './FoundationShelfView';

const VocabStudioView = lazyWithRetry(() =>
  import('./VocabStudioView').then((m) => ({ default: m.VocabStudioView }))
);
const SoundSpellingStudioView = lazyWithRetry(() =>
  import('./SoundSpellingStudioView').then((m) => ({ default: m.SoundSpellingStudioView }))
);
const GrammarStudioView = lazyWithRetry(() =>
  import('./GrammarStudioView').then((m) => ({ default: m.GrammarStudioView }))
);
const SentenceStudioView = lazyWithRetry(() =>
  import('./SentenceStudioView').then((m) => ({ default: m.SentenceStudioView }))
);
const ImmersionStudioView = lazyWithRetry(() =>
  import('./ImmersionStudioView').then((m) => ({ default: m.ImmersionStudioView }))
);

const LAST_STUDIO_STORAGE_KEY = 'ielts_pilot_last_foundation_studio_v9';
const LEGACY_COURSE_STORAGE_KEY = 'ielts_pilot_last_foundation_course_v84';

function readLastStudioId(): FoundationStudioId {
  try {
    const v9Raw = localStorage.getItem(LAST_STUDIO_STORAGE_KEY);
    if (isFoundationStudioId(v9Raw)) return v9Raw;
    const legacyRaw = localStorage.getItem(LEGACY_COURSE_STORAGE_KEY);
    if (legacyRaw) {
      const resolved = resolveFoundationStudioTarget({ segment: legacyRaw });
      if (resolved) return resolved.studio;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'grammar';
}

function countCompletedStages(rec?: AtomProgressRecord): number {
  if (!rec) return 0;
  if (rec.status === 'mastered' || rec.status === 'exempt_by_cat') return 4;
  const m = (rec.completedStagesMask ?? 0) & 0b1111;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
}

function isUnitDone(rec?: AtomProgressRecord): boolean {
  if (!rec) return false;
  return (
    rec.status === 'mastered' ||
    rec.status === 'exempt_by_cat' ||
    ((rec.completedStagesMask ?? 0) & 0b1111) === 0b1111
  );
}

export interface FoundationHubViewProps {
  tab: FoundationTabId;
  studio?: FoundationStudioId;
  course?: FoundationCourseId;
  sub?: string;
  lesson?: string;
  unit?: string;
  stage?: MasteryStageIndex;
  ptab?: PhoneticsSubTabId;
  from?: PracticeOriginId;
  activeActId?: string;
  pureEnglishMode?: boolean;
  onSelectTab: (tab: FoundationTabId) => void;
  onSelectCourse?: (
    course: FoundationCourseId,
    opts?: {
      sub?: string;
      lesson?: string;
      unit?: string;
      stage?: number;
      ptab?: PhoneticsSubTabId;
      actId?: string;
      from?: PracticeOriginId;
    }
  ) => void;
  onBackToShelf?: () => void;
  onBackToToday?: () => void;
  onOpenClinicAtom: (atomId: string) => void;
  onSelectFausaAct: (actId?: string) => void;
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

/**
 * V9 L2 Foundation Hub (`12 → 5` Unified Studios):
 * - Lobby (`studio === undefined`): 5 Unified Studios Shelf (`vocab`, `sound_spelling`, `grammar`, `sentences`, `immersion`).
 * - Focused Studio: Full-width `CourseStudioShell` rendering the selected unified studio.
 * - Seamlessly resolves any legacy 12-course `course` prop or `#/foundation/:tab?sub=...` deep link.
 */
export const FoundationHubView: React.FC<FoundationHubViewProps> = ({
  studio: studioProp,
  course,
  sub,
  lesson,
  unit,
  stage,
  ptab,
  from,
  activeActId,
  pureEnglishMode: pureEnglishModeProp,
  onSelectCourse,
  onBackToShelf,
  onBackToToday,
  onOpenClinicAtom,
  onSelectFausaAct,
  onGoDeck,
  onNotify,
}) => {
  const incomingResolved = useMemo(() => {
    const seg = studioProp || course;
    if (!seg) return null;
    return resolveFoundationStudioTarget({
      segment: seg,
      sub,
      lesson,
      ptab,
      actId: activeActId,
    });
  }, [activeActId, course, lesson, ptab, studioProp, sub]);

  const [localStudio, setLocalStudio] = useState<FoundationStudioId | undefined>(
    incomingResolved?.studio
  );
  const [localSub, setLocalSub] = useState<string | undefined>(incomingResolved?.sub ?? sub);
  const [localLesson, setLocalLesson] = useState<string | undefined>(
    incomingResolved?.lesson ?? lesson
  );
  const [localUnit, setLocalUnit] = useState<string | undefined>(unit);
  const [localStage, setLocalStage] = useState<MasteryStageIndex | undefined>(stage);
  const [localPtab, setLocalPtab] = useState<PhoneticsSubTabId | undefined>(
    incomingResolved?.ptab ?? ptab
  );
  const [lastStudioId, setLastStudioId] = useState<FoundationStudioId>(() => readLastStudioId());
  const [activeBuilderGroupId, setActiveBuilderGroupId] = useState<string | undefined>(undefined);
  const [activeS100Category, setActiveS100Category] = useState<string | undefined>(undefined);
  const [studioSubTitle, setStudioSubTitle] = useState<string | undefined>(undefined);

  const [catalogIndex, setCatalogIndex] = useState<V10CourseCatalogIndex | null>(null);
  const [spellingUnits, setSpellingUnits] = useState<ClinicSpellingUnit[]>([]);
  const [sentenceBuilderTotal, setSentenceBuilderTotal] = useState(80);
  const [generalChunksTotal, setGeneralChunksTotal] = useState(0);
  const [immersionArticlesTotal, setImmersionArticlesTotal] = useState(18);

  useEffect(() => {
    setLocalStudio(incomingResolved?.studio);
    setLocalSub(incomingResolved?.sub ?? sub);
    setLocalLesson(incomingResolved?.lesson ?? lesson);
    setLocalUnit(unit);
    setLocalStage(stage);
    setLocalPtab(incomingResolved?.ptab ?? ptab);
  }, [incomingResolved, lesson, ptab, stage, sub, unit]);

  const activeStudio = onSelectCourse ? incomingResolved?.studio : localStudio;
  const effectiveSub = onSelectCourse ? (incomingResolved?.sub ?? sub) : localSub;
  const effectiveLesson = onSelectCourse ? (incomingResolved?.lesson ?? lesson) : localLesson;
  const effectiveUnit = onSelectCourse ? unit : localUnit;
  const effectiveStage = onSelectCourse ? stage : localStage;
  const effectivePtab = onSelectCourse ? (incomingResolved?.ptab ?? ptab) : localPtab;

  useEffect(() => {
    if (activeStudio !== 'immersion') {
      setStudioSubTitle(undefined);
    }
    if (!activeStudio) return;
    setLastStudioId(activeStudio);
    try {
      localStorage.setItem(LAST_STUDIO_STORAGE_KEY, activeStudio);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeStudio]);

  useEffect(() => {
    let alive = true;
    void migrateLocalStorageIslandsToDexie().catch(() => {});
    void loadV10CourseCatalogIndex()
      .then((idx) => {
        if (alive) setCatalogIndex(idx);
      })
      .catch(() => {});
    void loadV8ClinicSpellingUnits()
      .then((p) => {
        if (alive) setSpellingUnits(p.units);
      })
      .catch(() => {});
    void loadV8SentenceBuilder()
      .then((p) => {
        if (alive && p) setSentenceBuilderTotal(p.items.length);
      })
      .catch(() => {});
    void loadV8GeneralChunks()
      .then((p) => {
        if (alive && p) setGeneralChunksTotal(p.items.length);
      })
      .catch(() => {});
    void loadV8ImmersionLibrary()
      .then((p) => {
        if (alive && p) setImmersionArticlesTotal(p.articles.length);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const hydratedProfile = useMemo(() => hydrateProfileV9Defaults(profile), [profile]);
  const pureEnglishMode =
    pureEnglishModeProp !== undefined
      ? pureEnglishModeProp
      : hydratedProfile.activeTrackId === 'general' || Boolean(profile?.pureEnglishMode);

  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const screeningRows = useLiveQuery(() => db.vocabScreening.toArray(), []) ?? [];
  const enrolledVocabCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('vocab').toArray(), []) ?? [];
  const enrolledCollocCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('colloc').toArray(), []) ?? [];
  const allFsrsCardsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const collocChapters =
    useLiveQuery(() => db.chapterMeta.where('tier').equals('collocation').toArray(), []) ?? [];
  const itemProgressRows = useLiveQuery(() => db.itemProgress.toArray(), []) ?? [];
  const byocDocsCount = useLiveQuery(() => db.byocDocuments.count(), []) ?? 0;

  const atomStatusMap = useMemo(
    () => new Map(atomRows.map((a) => [a.atomId, a])),
    [atomRows]
  );

  const shelfMetrics: Partial<Record<FoundationStudioId, FoundationCourseMetric>> = useMemo(() => {
    const screenedKnown = screeningRows.filter((r) => r.decision === 'known').length;
    const l2CollocTotal =
      collocChapters
        .filter((c) => c.chapterId !== 'wcolloc_d01' && c.examScope !== 'ielts')
        .reduce((sum, c) => sum + c.itemCount, 0) + generalChunksTotal;
    const masteredRoots = atomRows.filter(
      (a) => a.domain === 'vocab' && a.atomId.startsWith('atom:root:') && isUnitDone(a)
    ).length;

    const l2Entries = (catalogIndex?.entries || []).filter(
      (e) => e.trackScope === 'l2_shared' && !e.atomId.startsWith('atom:ielts:')
    );
    const findPackUnits = (packKey: string) =>
      l2Entries.filter((e) => e.packKey === packKey);

    const morphParaUnits = findPackUnits('l2_morphology_paraphrase_course');
    const morphParaDone = morphParaUnits.filter((u) =>
      isUnitDone(atomStatusMap.get(u.atomId))
    ).length;

    const soundUnits = findPackUnits('l2_sound_spelling_course');
    const phoneticsUnits = soundUnits.filter((u) => u.courseGroup === 'l2_phonetics_course');
    const spellingCourseUnits = soundUnits.filter((u) => u.courseGroup === 'l2_spelling_course');
    const phoneticsTotal = phoneticsUnits.length || 1;
    const phoneticsDone = phoneticsUnits.filter((u) =>
      isUnitDone(atomStatusMap.get(u.atomId))
    ).length;
    const spellingCourseTotal = spellingCourseUnits.length || 1;
    const spellingCourseDone = spellingCourseUnits.filter((u) =>
      isUnitDone(atomStatusMap.get(u.atomId))
    ).length;
    const minimalPairsDone = isUnitDone(atomStatusMap.get('atom:clinic:phonetics_minimal_pairs'))
      ? 1
      : 0;
    const soundStageEarned =
      soundUnits.reduce(
        (sum, u) => sum + countCompletedStages(atomStatusMap.get(u.atomId)),
        0
      ) +
      minimalPairsDone * 4;
    const soundStageTotal = Math.max(1, (phoneticsTotal + spellingCourseTotal + 1) * 4);

    const grammarUnits = findPackUnits('l2_grammar_course');
    const grammarTotal = grammarUnits.length || 1;
    const grammarDone = grammarUnits.filter((u) =>
      isUnitDone(atomStatusMap.get(u.atomId))
    ).length;
    const grammarStagesDone = grammarUnits.reduce(
      (sum, u) => sum + countCompletedStages(atomStatusMap.get(u.atomId)),
      0
    );
    const grammarStagesTotal = Math.max(1, grammarTotal * 4);

    const sbMastered = itemProgressRows.filter(
      (r) => r.module === 'sentence_builder' && r.status === 'mastered'
    ).length;
    const s100Solved = itemProgressRows.filter(
      (r) => r.module === 'sentences100' && r.status === 'mastered'
    ).length;
    const sentencesTotal = (sentenceBuilderTotal || 80) + 100;

    const fausaSolved = itemProgressRows.filter(
      (r) => r.module === 'fausa' && r.status === 'mastered'
    ).length;
    const fausaTotalActs = getCachedFausaTotalActs();
    const immersionMastered = itemProgressRows.filter(
      (r) => r.module === 'immersion_library' && r.status === 'mastered'
    ).length;

    const morphSummary =
      morphParaUnits.length > 0 ? ` · 母课 ${morphParaDone}/${morphParaUnits.length}` : '';

    const vocabEarned =
      enrolledVocabCards.length +
      enrolledCollocCards.length +
      screenedKnown +
      masteredRoots * 5 +
      morphParaDone * 10;
    const fullVocabCap = Math.max(
      300,
      (l2CollocTotal || 300) + 45 * 5 + morphParaUnits.length * 10 + 500
    );
    const vocabMilestones = [120, 300, 600, 1000, fullVocabCap];
    const activeVocabMilestone =
      vocabMilestones.find((m) => vocabEarned < m) ?? fullVocabCap;

    const totalVocabActivity =
      enrolledVocabCards.length +
      enrolledCollocCards.length +
      masteredRoots +
      morphParaDone +
      screenedKnown;
    const collocSegment =
      enrolledCollocCards.length > 0
        ? `词块 ${enrolledCollocCards.length}${l2CollocTotal > 0 ? `/${l2CollocTotal}` : ''}`
        : '词块按需选收';
    const vocabMetaText =
      totalVocabActivity === 0
        ? '从 30 秒快筛起步 · 按需收录高频词块与 45 词根'
        : `已收 ${enrolledVocabCards.length} 词 · ${collocSegment} · 词根 ${masteredRoots}/45${morphSummary}${screenedKnown > 0 ? ` · 熟词 ${screenedKnown}` : ''}`;

    return {
      vocab: {
        metaText: vocabMetaText,
        progressPct: Math.min(
          100,
          Math.round((vocabEarned / Math.max(1, activeVocabMilestone)) * 100)
        ),
      },
      sound_spelling: {
        metaText: `语流 ${phoneticsDone}/${phoneticsTotal} 讲 · 构词拼写 ${spellingCourseDone}/${spellingCourseTotal} 讲 · 辨音 ${minimalPairsDone}/1`,
        progressPct: Math.min(100, Math.round((soundStageEarned / soundStageTotal) * 100)),
      },
      grammar: {
        metaText: `四阶语法 ${grammarDone}/${grammarTotal} 讲 · 已通 ${grammarStagesDone}/${grammarStagesTotal} 阶`,
        progressPct: Math.min(100, Math.round((grammarStagesDone / grammarStagesTotal) * 100)),
      },
      sentences: {
        metaText: `造句 ${sbMastered}/${sentenceBuilderTotal || 80} · 长难句 ${s100Solved}/100`,
        progressPct: Math.min(100, Math.round(((sbMastered + s100Solved) / sentencesTotal) * 100)),
      },
      immersion: {
        metaText: `精读 ${immersionMastered} / ${immersionArticlesTotal} 篇 · 剧场 ${fausaSolved} / ${fausaTotalActs} 幕${byocDocsCount > 0 ? ` · 自导 ${byocDocsCount} 篇` : ''}`,
        progressPct: Math.min(
          100,
          Math.round(
            ((immersionMastered * 3 + fausaSolved) / (immersionArticlesTotal * 3 + fausaTotalActs)) *
              100
          )
        ),
      },
    };
  }, [
    atomRows,
    atomStatusMap,
    byocDocsCount,
    catalogIndex,
    collocChapters,
    enrolledCollocCards.length,
    enrolledVocabCards.length,
    generalChunksTotal,
    immersionArticlesTotal,
    itemProgressRows,
    screeningRows,
    sentenceBuilderTotal,
  ]);

  const openStudio = (
    nextCourse: FoundationCourseId,
    opts?: {
      sub?: string;
      lesson?: string;
      unit?: string;
      stage?: MasteryStageIndex;
      ptab?: PhoneticsSubTabId;
      actId?: string;
      from?: PracticeOriginId;
    }
  ) => {
    const resolved = resolveFoundationStudioTarget({
      segment: nextCourse,
      sub: opts?.sub,
      lesson: opts?.lesson,
      ptab: opts?.ptab,
      actId: opts?.actId,
    });
    const targetStudio = resolved?.studio || 'vocab';
    const nextOpts = {
      sub: resolved?.sub ?? opts?.sub,
      lesson: resolved?.lesson ?? opts?.lesson,
      unit: opts?.unit,
      stage: opts?.stage,
      ptab: resolved?.ptab ?? opts?.ptab,
      actId: resolved?.actId ?? opts?.actId,
      from: opts?.from,
    };
    if (onSelectCourse) {
      onSelectCourse(targetStudio, nextOpts);
    } else {
      setLocalStudio(targetStudio);
      setLocalSub(nextOpts.sub);
      setLocalLesson(nextOpts.lesson);
      setLocalUnit(nextOpts.unit);
      setLocalStage(nextOpts.stage);
      setLocalPtab(nextOpts.ptab);
    }
  };

  const handleBack = () => {
    if (from === 'today' && onBackToToday) {
      onBackToToday();
      return;
    }
    if (onBackToShelf) {
      onBackToShelf();
      return;
    }
    setLocalStudio(undefined);
  };

  if (!activeStudio) {
    return (
      <FoundationShelfView
        lastCourseId={lastStudioId}
        metrics={shelfMetrics}
        onOpenCourse={(sid) => openStudio(sid)}
        onGoDeck={onGoDeck}
        totalDeckCardsCount={allFsrsCardsCount}
      />
    );
  }

  return (
    <CourseStudioShell
      courseId={activeStudio}
      from={from}
      subTitle={activeStudio === 'immersion' ? studioSubTitle : undefined}
      onBack={handleBack}
    >
      <Suspense
        fallback={
          <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
            正在加载工坊内容...
          </div>
        }
      >
        {activeStudio === 'vocab' && (
          <VocabStudioView
            initialSub={effectiveSub}
            initialUnitId={effectiveUnit}
            initialStage={effectiveStage}
            pureEnglishMode={pureEnglishMode}
            targetLevel={profile?.targetLevel}
            onGoDeck={onGoDeck}
            onNotify={onNotify}
          />
        )}

        {activeStudio === 'sound_spelling' && (
          <SoundSpellingStudioView
            initialSub={effectiveSub}
            initialPtab={effectivePtab}
            initialUnitId={effectiveUnit}
            initialStage={effectiveStage}
            initialLessonId={effectiveLesson}
            spellingUnits={spellingUnits}
            atomStatusMap={atomStatusMap}
            pureEnglishMode={pureEnglishMode}
            onOpenClinicAtom={onOpenClinicAtom}
            onNotify={onNotify}
          />
        )}

        {activeStudio === 'grammar' && (
          <GrammarStudioView
            initialSub={effectiveSub}
            initialUnitId={effectiveUnit}
            initialStage={effectiveStage}
            initialLessonId={effectiveLesson}
            atomStatusMap={atomStatusMap}
            onSelectUnit={(nextUnitId) => openStudio('grammar', { unit: nextUnitId, from })}
            onJumpToSentencesCategory={(cat) => {
              setActiveS100Category(cat);
              openStudio('sentences', { sub: 's100' });
            }}
            onJumpToSentenceBuilder={(gid) => {
              setActiveBuilderGroupId(gid);
              openStudio('sentences', { sub: 'builder' });
            }}
            onNotify={onNotify}
          />
        )}

        {activeStudio === 'sentences' && (
          <SentenceStudioView
            initialSub={effectiveSub}
            initialBuilderGroupId={activeBuilderGroupId}
            initialS100Category={activeS100Category}
            initialLessonId={effectiveLesson}
            onJumpToGrammarLesson={(lid) => openStudio('grammar', { lesson: lid })}
            onNotify={onNotify}
          />
        )}

        {activeStudio === 'immersion' && (
          <ImmersionStudioView
            initialSub={effectiveSub}
            activeActId={activeActId}
            onSelectFausaAct={onSelectFausaAct}
            onSubTitleChange={setStudioSubTitle}
            onNotify={onNotify}
          />
        )}
      </Suspense>
    </CourseStudioShell>
  );
};
