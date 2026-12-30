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
  loadV8ClinicOutputCards,
  loadV8ClinicSpellingUnits,
  loadV8FoundationSpine,
  loadV8GeneralChunks,
  loadV8ImmersionLibrary,
  loadV8SentenceBuilder,
  migrateLocalStorageIslandsToDexie,
} from '../../db/db';
import { IELTS_ONLY_SPELLING_ATOMS } from '../../engine/localPlannerL0';
import { groupFoundationGuidesByLesson } from '../../engine/sentenceBuilderEngine';
import type {
  ClinicOutputCard,
  ClinicSpellingUnit,
  V8GuideCard,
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

export interface FoundationHubViewProps {
  tab: FoundationTabId;
  studio?: FoundationStudioId;
  course?: FoundationCourseId;
  sub?: string;
  lesson?: string;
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
  const [localPtab, setLocalPtab] = useState<PhoneticsSubTabId | undefined>(
    incomingResolved?.ptab ?? ptab
  );
  const [lastStudioId, setLastStudioId] = useState<FoundationStudioId>(() => readLastStudioId());
  const [activeBuilderGroupId, setActiveBuilderGroupId] = useState<string | undefined>(undefined);
  const [activeS100Category, setActiveS100Category] = useState<string | undefined>(undefined);

  const [spellingUnits, setSpellingUnits] = useState<ClinicSpellingUnit[]>([]);
  const [outputCards, setOutputCards] = useState<ClinicOutputCard[]>([]);
  const [spineCards, setSpineCards] = useState<V8GuideCard[]>([]);
  const [sentenceBuilderTotal, setSentenceBuilderTotal] = useState(80);
  const [generalChunksTotal, setGeneralChunksTotal] = useState(0);
  const [immersionArticlesTotal, setImmersionArticlesTotal] = useState(18);

  useEffect(() => {
    setLocalStudio(incomingResolved?.studio);
    setLocalSub(incomingResolved?.sub ?? sub);
    setLocalLesson(incomingResolved?.lesson ?? lesson);
    setLocalPtab(incomingResolved?.ptab ?? ptab);
  }, [incomingResolved, lesson, ptab, sub]);

  const activeStudio = onSelectCourse ? incomingResolved?.studio : localStudio;
  const effectiveSub = onSelectCourse ? (incomingResolved?.sub ?? sub) : localSub;
  const effectiveLesson = onSelectCourse ? (incomingResolved?.lesson ?? lesson) : localLesson;
  const effectivePtab = onSelectCourse ? (incomingResolved?.ptab ?? ptab) : localPtab;

  useEffect(() => {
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
    void loadV8ClinicSpellingUnits()
      .then((p) => {
        if (alive) setSpellingUnits(p.units);
      })
      .catch(() => {});
    void loadV8ClinicOutputCards()
      .then((p) => {
        if (alive && p) setOutputCards(p.cards);
      })
      .catch(() => {});
    void loadV8FoundationSpine()
      .then((p) => {
        if (alive && p) setSpineCards(p.cards);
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

  const spineLectures = useMemo(
    () => groupFoundationGuidesByLesson(spineCards, 'syntax_spine'),
    [spineCards]
  );

  const shelfMetrics: Partial<Record<FoundationStudioId, FoundationCourseMetric>> = useMemo(() => {
    const screenedKnown = screeningRows.filter((r) => r.decision === 'known').length;
    const l2CollocTotal =
      collocChapters
        .filter((c) => c.chapterId !== 'wcolloc_d01' && c.examScope !== 'ielts')
        .reduce((sum, c) => sum + c.itemCount, 0) + generalChunksTotal;
    const masteredRoots = atomRows.filter(
      (a) => a.domain === 'vocab' && a.atomId.startsWith('atom:root:') && a.status === 'mastered'
    ).length;

    const phoneticsDone = ['atom:clinic:phonetics_l1_1', 'atom:clinic:phonetics_minimal_pairs'].filter(
      (id) => atomStatusMap.get(id)?.status === 'mastered'
    ).length;
    const generalSpelling = spellingUnits.filter((u) => !IELTS_ONLY_SPELLING_ATOMS.has(u.atomId));
    const generalSpellingTotal = generalSpelling.length || 3;
    const generalSpellingDone = generalSpelling.filter(
      (u) => atomStatusMap.get(u.atomId)?.status === 'mastered'
    ).length;
    const soundTotal = 2 + generalSpellingTotal;
    const soundDone = phoneticsDone + generalSpellingDone;

    const spineTotal = spineLectures.length || 12;
    const spineDone = spineLectures.filter(
      (l) => atomStatusMap.get(l.atomId)?.status === 'mastered'
    ).length;
    const checkpointsTotal = outputCards.length || 5;
    const checkpointsDone = outputCards.filter(
      (c) => atomStatusMap.get(c.atomId)?.status === 'mastered'
    ).length;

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

    return {
      vocab: {
        metaText: `已收 ${enrolledVocabCards.length} 词 · 词块 ${enrolledCollocCards.length}/${l2CollocTotal || 500} · 词根 ${masteredRoots}/45${screenedKnown > 0 ? ` · 熟词 ${screenedKnown}` : ''}`,
        progressPct: Math.min(
          100,
          Math.round(
            ((enrolledVocabCards.length + enrolledCollocCards.length + masteredRoots * 5) / 600) * 100
          )
        ),
      },
      sound_spelling: {
        metaText: `语音 ${phoneticsDone}/2 · 通用拼写 ${generalSpellingDone}/${generalSpellingTotal}`,
        progressPct: Math.round((soundDone / soundTotal) * 100),
      },
      grammar: {
        metaText: `骨架 ${spineDone}/${spineTotal} 讲 · 实战检 ${checkpointsDone}/${checkpointsTotal} 组`,
        progressPct: Math.round(
          ((spineDone + checkpointsDone) / (spineTotal + checkpointsTotal)) * 100
        ),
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
    collocChapters,
    enrolledCollocCards.length,
    enrolledVocabCards.length,
    generalChunksTotal,
    immersionArticlesTotal,
    itemProgressRows,
    outputCards,
    screeningRows,
    sentenceBuilderTotal,
    spellingUnits,
    spineLectures,
  ]);

  const openStudio = (
    nextCourse: FoundationCourseId,
    opts?: {
      sub?: string;
      lesson?: string;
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
    <CourseStudioShell courseId={activeStudio} from={from} onBack={handleBack}>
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
            spellingUnits={spellingUnits}
            spineCards={spineCards}
            atomStatusMap={atomStatusMap}
            pureEnglishMode={pureEnglishMode}
            onOpenClinicAtom={onOpenClinicAtom}
            onNotify={onNotify}
          />
        )}

        {activeStudio === 'grammar' && (
          <GrammarStudioView
            initialSub={effectiveSub}
            initialLessonId={effectiveLesson}
            spineCards={spineCards}
            outputCards={outputCards}
            atomStatusMap={atomStatusMap}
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
            onJumpToGrammarLesson={(lid) => openStudio('grammar', { sub: 'spine', lesson: lid })}
            onNotify={onNotify}
          />
        )}

        {activeStudio === 'immersion' && (
          <ImmersionStudioView
            initialSub={effectiveSub}
            activeActId={activeActId}
            onSelectFausaAct={onSelectFausaAct}
            onNotify={onNotify}
          />
        )}
      </Suspense>
    </CourseStudioShell>
  );
};
