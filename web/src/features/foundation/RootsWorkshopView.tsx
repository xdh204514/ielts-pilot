import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  BookPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { HydraulicCollapse, LiquidMorphBox, OpticalClipTabs } from '../../components/FluidMotion';
import { navigateHash } from '../../app/Router';
import {
  addOrGetFsrsCard,
  db,
  enrollClinicRuleCards,
  enrollMasteryRuleVariants,
  loadV8RootsDrills,
  recordAtomProgress,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import { playPronunciation } from '../../engine/audioEngine';
import type { MasteryStageIndex } from '../../engine/courseCatalogResolver';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillResult } from '../../types/curriculum';
import { ErrorTagSchema, type ErrorTag } from '../../types/pack';
import type {
  MasteryUnit,
  StageDrillEntry,
  V10MasteryCoursePack,
  V10RootFamilyPractice,
} from '../../types/v10MasterySchema';
import type { RootFamilyDrill, V8RootsDrillsPack } from '../../types/v8';

const MasteryUnitPlayer = lazyWithRetry(() =>
  import('../course/MasteryUnitPlayer').then((m) => ({ default: m.MasteryUnitPlayer }))
);
const Stage3LadderPanel = lazyWithRetry(() =>
  import('../course/Stage3LadderPanel').then((m) => ({ default: m.Stage3LadderPanel }))
);

interface RootsWorkshopViewProps {
  initialPack?: V8RootsDrillsPack;
  initialV10Pack?: V10MasteryCoursePack;
  v10Pack?: V10MasteryCoursePack;
  initialUnitId?: string;
  initialStage?: MasteryStageIndex;
  onNotify: (msg: string) => void;
}

function parseDeepLinkedRootId(rawUnit?: string): string | undefined {
  const s = (rawUnit || '').trim();
  if (!s) return undefined;
  const lower = s.toLowerCase();
  if (lower.startsWith('atom:root:')) return s.slice('atom:root:'.length).trim().toLowerCase();
  if (lower.startsWith('root:')) return s.slice('root:'.length).trim().toLowerCase();
  return undefined;
}

function countMaskBits(mask?: number): number {
  const m = (mask ?? 0) & 0b1111;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
}

function buildSyntheticUnitForRootLadder(fam: V10RootFamilyPractice): MasteryUnit {
  const v0 = fam.fsrsDeposit.variants[0];
  return {
    unitId: `ROOT_${fam.rootId.toUpperCase()}`,
    atomId: fam.atomId,
    domain: 'vocab',
    courseGroup: 'l2_morphology_course',
    trackScope: 'l2_shared',
    legacyAliases: [],
    order: 1,
    titleZh: `${fam.root}（${fam.coreMeaningZh}）`,
    subtitleZh: fam.affixMatrixNoteZh,
    estimatedMinutes: 8,
    passThresholdPct: 80,
    stage1Hook: {
      misconceptionHeadlineZh: `${fam.root}（${fam.coreMeaningZh}）`,
      scenarioContextZh: fam.affixMatrixNoteZh,
      contrastivePair: {
        wrongSentence: fam.root,
        wrongNoteZh: fam.coreMeaningZh,
        rightSentence: fam.members[0]?.exampleEn || fam.root,
        rightNoteZh: fam.affixMatrixNoteZh,
        highlights: [],
      },
      cognitiveInsightZh: fam.affixMatrixNoteZh,
      entryQuickCheck: {
        questionId: `synth_qc_${fam.rootId}`,
        question: v0.question,
        options: v0.options,
        correctIndex: v0.correctIndex,
        whyCorrectZh: v0.whyCorrectZh,
        distractorDiagnoses: v0.distractorDiagnoses,
      },
    },
    stage2Mechanism: { slices: [] },
    stage3Drills: [...fam.tieredDrills],
    stage4Transfer: {
      transferDrills: [],
      fsrsDeposits: [fam.fsrsDeposit],
    },
    source: {
      origin: 'Wiktionary + English Pilot V10',
      license: 'CC-BY-SA-4.0',
    },
  };
}

/**
 * V10 Lazy Roots & Morphology Workshop (`#/foundation/vocab?sub=roots`):
 * - Surfaces `M00` Morphology Master Guide via `<MasteryUnitPlayer />` (`?unit=M00`).
 * - Overlays V10 upgraded `rootFamilies` (`affixMatrixNoteZh`, 6–8 `tieredDrills` with `OptionDiagnosis`
 *   + `gap_completion`, `>= 80%` / 100%-retry gate, and 3-variant `enrollMasteryRuleVariants` `root:` FSRS deposit)
 *   seamlessly over `v8/roots_drills.json`, supporting `root:spect` & `atom:root:spect` deep-links.
 */
export const RootsWorkshopView: React.FC<RootsWorkshopViewProps> = ({
  initialPack,
  initialV10Pack,
  v10Pack: propV10Pack,
  initialUnitId,
  initialStage,
  onNotify,
}) => {
  const deepLinkedRootId = useMemo(
    () => parseDeepLinkedRootId(initialUnitId),
    [initialUnitId]
  );
  const isM00Requested = (initialUnitId || '').trim().toUpperCase() === 'M00';

  const [pack, setPack] = useState<V8RootsDrillsPack | null>(() => initialPack ?? null);
  const [loadedV10Pack, setLoadedV10Pack] = useState<V10MasteryCoursePack | null>(
    () => initialV10Pack ?? propV10Pack ?? null
  );
  const [loading, setLoading] = useState(!initialPack);
  const [workshopMode, setWorkshopMode] = useState<'families' | 'm00'>(() =>
    isM00Requested ? 'm00' : 'families'
  );
  const [originFilter, setOriginFilter] = useState<'all' | 'Latin' | 'Greek'>('all');
  const [query, setQuery] = useState('');
  const [selectedRootId, setSelectedRootId] = useState<string>(
    deepLinkedRootId || initialPack?.families[0]?.rootId || ''
  );

  // Legacy V8 drill state (used for families not yet overlaid by V10 `rootFamilies`)
  const [drillIdx, setDrillIdx] = useState(0);
  const [attemptSeed] = useState(() => `roots_${Date.now()}`);
  const [retryRound, setRetryRound] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [drillScores, setDrillScores] = useState<Record<string, boolean>>({});
  const [enrolledWords, setEnrolledWords] = useState<Record<string, boolean>>({});

  // V10 tiered ladder cursor state
  const [v10Cursor, setV10Cursor] = useState(0);
  const [v10RetryRound, setV10RetryRound] = useState(0);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);

  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const rootCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('root').toArray(), []) ?? [];

  const atomMap = useMemo(() => new Map(atomRows.map((a) => [a.atomId, a])), [atomRows]);
  const enrolledRootIds = useMemo(
    () => new Set(rootCards.map((c) => c.itemId)),
    [rootCards]
  );

  useEffect(() => {
    if (propV10Pack) {
      setLoadedV10Pack(propV10Pack);
    }
  }, [propV10Pack]);

  useEffect(() => {
    if (isM00Requested) {
      setWorkshopMode('m00');
    } else if (deepLinkedRootId) {
      setWorkshopMode('families');
      setOriginFilter('all');
      setQuery('');
      setSelectedRootId(deepLinkedRootId);
    }
  }, [deepLinkedRootId, isM00Requested]);

  useEffect(() => {
    if (initialPack) return;
    let alive = true;
    const pRoots = loadV8RootsDrills().then((loaded) => {
      if (alive && loaded) {
        setPack(loaded);
        setSelectedRootId(
          (prev) => deepLinkedRootId || prev || loaded.families[0]?.rootId || ''
        );
      }
    });
    const pV10 =
      initialV10Pack || propV10Pack
        ? Promise.resolve()
        : loadV10MasteryPack('l2_morphology_paraphrase_course')
            .then((vp) => {
              if (alive) setLoadedV10Pack(vp);
            })
            .catch(() => {});
    void Promise.all([pRoots, pV10]).finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [deepLinkedRootId, initialPack, initialV10Pack, propV10Pack]);

  const activeV10Pack = initialV10Pack ?? propV10Pack ?? loadedV10Pack;
  const m00Unit = useMemo(
    () => activeV10Pack?.units.find((u) => u.unitId === 'M00') ?? null,
    [activeV10Pack]
  );
  const v10FamilyMap = useMemo(
    () => new Map((activeV10Pack?.rootFamilies || []).map((f) => [f.rootId, f])),
    [activeV10Pack]
  );

  const filteredFamilies = useMemo(() => {
    const list = pack?.families || [];
    const q = query.trim().toLowerCase();
    return list.filter((f) => {
      if (originFilter !== 'all' && f.originLang !== originFilter) return false;
      if (!q) return true;
      return (
        f.root.toLowerCase().includes(q) ||
        f.coreMeaningZh.toLowerCase().includes(q) ||
        f.members.some((m) => m.word.toLowerCase().includes(q))
      );
    });
  }, [originFilter, pack, query]);

  const activeFamily: RootFamilyDrill | null = useMemo(() => {
    if (!pack) return null;
    return (
      filteredFamilies.find((f) => f.rootId === selectedRootId) ||
      filteredFamilies[0] ||
      pack.families[0] ||
      null
    );
  }, [filteredFamilies, pack, selectedRootId]);

  const upgradedV10Family: V10RootFamilyPractice | undefined = activeFamily
    ? v10FamilyMap.get(activeFamily.rootId)
    : undefined;

  const syntheticV10Unit = useMemo(
    () => (upgradedV10Family ? buildSyntheticUnitForRootLadder(upgradedV10Family) : null),
    [upgradedV10Family]
  );

  // Synchronously reset anti-spoiler states when family changes (single-render commit + directional glide)
  const [rootSync, setRootSync] = useState<{ rootId: string; idx: number; dir: 1 | -1 | 0 }>(() => ({
    rootId: activeFamily?.rootId ?? '',
    idx: 0,
    dir: 0,
  }));
  const currentFamilyIdx = activeFamily
    ? Math.max(0, filteredFamilies.findIndex((f) => f.rootId === activeFamily.rootId))
    : 0;
  if ((activeFamily?.rootId ?? '') !== rootSync.rootId) {
    const nextDir: 1 | -1 | 0 = !rootSync.rootId ? 0 : currentFamilyIdx >= rootSync.idx ? 1 : -1;
    setRootSync({ rootId: activeFamily?.rootId ?? '', idx: currentFamilyIdx, dir: nextDir });
    setDrillIdx(0);
    setShowHint(false);
    setSelectedOpt(null);
    setDrillScores({});
    setV10Cursor(0);
    setV10RetryRound(0);
  }

  useEffect(() => {
    setShowHint(false);
    setSelectedOpt(null);
  }, [drillIdx]);

  const currentDrill = activeFamily?.drills[drillIdx] ?? null;

  const shuffledDrill = useMemo(() => {
    if (!currentDrill || !activeFamily) return null;
    return shuffleOptions(
      currentDrill.options,
      currentDrill.correctIndex,
      `${attemptSeed}:r${retryRound}:${activeFamily.rootId}:${currentDrill.questionId}`
    );
  }, [activeFamily, attemptSeed, currentDrill, retryRound]);

  const handleV10RootMistake = useCallback(
    (entry: StageDrillEntry, _res: DrillResult) => {
      if (!upgradedV10Family) return;
      const validTags: ErrorTag[] = [];
      for (const raw of entry.errorTags) {
        const parsed = ErrorTagSchema.safeParse(raw);
        if (parsed.success && !validTags.includes(parsed.data)) {
          validTags.push(parsed.data);
        }
      }
      if (validTags.length === 0) validTags.push('synonym_paraphrase');
      void recordMistakeEvent({
        itemId: `v10:${upgradedV10Family.rootId}:root:${entry.drillId}`,
        module: 'clinic',
        target: upgradedV10Family.root,
        userInput: '',
        atomIds: [upgradedV10Family.atomId],
        errorTags: validTags,
        deviceType: 'touch-pad',
      }).catch(() => {});
    },
    [upgradedV10Family]
  );

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
        正在按需加载 45 组高透明拉丁/希腊词根家族...
      </div>
    );
  }

  const m00Progress = m00Unit ? atomMap.get(m00Unit.atomId) ?? null : null;
  const m00Mask = (m00Progress?.completedStagesMask ?? 0) & 0b1111;
  const m00Mastered =
    m00Progress?.status === 'mastered' ||
    m00Progress?.status === 'exempt_by_cat' ||
    m00Mask === 0b1111;
  const m00StagesDone = m00Mastered ? 4 : countMaskBits(m00Mask);

  if (workshopMode === 'm00' && m00Unit) {
    return (
      <div data-roots-workshop="m00" className="space-y-5">
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="min-w-0 font-semibold text-[15px] text-[var(--ink-primary)] flex items-center gap-2"
            title="先打通构词三明治拆词法与高频伪否定陷阱，再横扫 45 组拉丁/希腊核心词根家族。"
          >
            <BookOpen
              className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
              aria-hidden="true"
            />
            <span className="truncate">M00 · 英语构词法总纲（前缀方向 · 词根语义核 · 词性后缀槽位）</span>
          </div>
          <OpticalClipTabs
            items={[
              {
                id: 'm00',
                label: 'M00 构词总纲母课',
                dataAttrs: { 'data-roots-mode-btn': 'm00' },
                suffix: () =>
                  m00Mastered ? (
                    <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
                  ) : (
                    <span className="font-mono tabular-nums opacity-70">{m00StagesDone}/4</span>
                  ),
              },
              { id: 'families', label: '45 词根族实战', dataAttrs: { 'data-roots-mode-btn': 'families' } },
            ]}
            value="m00"
            onChange={(id) => setWorkshopMode(id as 'm00' | 'families')}
            variant="elevated-card"
            size="sm"
            ariaLabel="词根工坊模式"
          />
        </section>

        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              正在加载 M00 构词法总纲...
            </div>
          }
        >
          <MasteryUnitPlayer
            unit={m00Unit}
            progress={m00Progress}
            initialStage={isM00Requested ? initialStage : undefined}
            onUnitMastered={() =>
              onNotify('恭喜通关「M00 · 英语构词法总纲」，三变式规则卡已沉淀至复习本！')
            }
            onNavigateBridge={(targetHash) => {
              if (targetHash.includes('sub=roots') && !targetHash.includes('unit=M00')) {
                setWorkshopMode('families');
                return;
              }
              navigateHash(targetHash);
            }}
          />
        </Suspense>
      </div>
    );
  }

  if (!pack || !activeFamily) {
    return (
      <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
        词根练习包暂未就绪，请稍后重试。
      </div>
    );
  }

  const isRootEnrolled =
    enrolledRootIds.has(activeFamily.rootId) ||
    enrolledRootIds.has(`root:${activeFamily.atomId}:1`) ||
    Boolean(
      upgradedV10Family && enrolledRootIds.has(upgradedV10Family.fsrsDeposit.cardId)
    );
  const solvedCount = Object.keys(drillScores).length;
  const correctCount = Object.values(drillScores).filter(Boolean).length;

  const handleSelectOption = async (displayIdx: number) => {
    if (!currentDrill || !shuffledDrill || selectedOpt !== null) return;
    setSelectedOpt(displayIdx);
    const isOk = displayIdx === shuffledDrill.correctIndex;
    if (isOk) {
      playSuccessDing();
    } else {
      playErrorThud();
    }
    const nextScores = { ...drillScores, [currentDrill.questionId]: isOk };
    setDrillScores(nextScores);

    if (Object.keys(nextScores).length === activeFamily.drills.length) {
      const okCnt = Object.values(nextScores).filter(Boolean).length;
      const pct = Math.round((okCnt / activeFamily.drills.length) * 100);
      const allCorrect = okCnt === activeFamily.drills.length;
      await recordAtomProgress({
        atomId: activeFamily.atomId,
        domain: 'vocab',
        score: pct,
        markMastered: allCorrect,
      });
      await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
    }
  };

  const handleEnrollRootCard = async () => {
    if (upgradedV10Family) {
      const res = await enrollMasteryRuleVariants({
        atomId: upgradedV10Family.atomId,
        badgeTitle: `词根 · ${activeFamily.title}`,
        deposits: [upgradedV10Family.fsrsDeposit],
      });
      playSuccessDing();
      onNotify(
        res.createdCount > 0 || res.upgradedCount > 0
          ? `已将三变式词根卡「${activeFamily.title}」加入复习本！`
          : `词根卡「${activeFamily.title}」已在你的复习本中。`
      );
      return;
    }

    const added = await enrollClinicRuleCards({
      atomId: activeFamily.atomId,
      badgeTitle: `词根 · ${activeFamily.title}`,
      cardType: 'root',
      rules: [activeFamily.consolidationRule],
    });
    playSuccessDing();
    onNotify(
      added > 0
        ? `已将词根巩固卡「${activeFamily.title}」加入复习本！`
        : `词根卡「${activeFamily.title}」已在你的复习本中。`
    );
  };

  const displayMembers = upgradedV10Family ? upgradedV10Family.members : activeFamily.members;

  const handleEnrollMemberWord = async (mem: {
    word: string;
    formula: string;
    pos: string;
    zh: string;
    exampleEn?: string;
  }) => {
    const siblings = displayMembers
      .map((m) => m.word)
      .filter((w) => w !== mem.word)
      .slice(0, 4);
    const res = await addOrGetFsrsCard({
      itemId: `root_mem:${mem.word.toLowerCase()}`,
      source: `词根记词 · ${activeFamily.root}`,
      cardType: 'vocab',
      snapshot: {
        word: mem.word,
        cardKind: 'reading_synonym',
        prompt: mem.word,
        answers: [mem.zh],
        pos: mem.pos,
        zhHint: mem.zh,
        contextSentence: mem.exampleEn,
        rootFormula: `${activeFamily.root}（${activeFamily.coreMeaningZh}）· ${mem.formula}`,
        rootSiblings: siblings,
      },
      encounter: mem.exampleEn
        ? { sourceLabel: `词根记词 · ${activeFamily.root}`, sentence: mem.exampleEn }
        : undefined,
    });
    setEnrolledWords((prev) => ({ ...prev, [mem.word]: true }));
    playKeyClick();
    onNotify(
      res.created
        ? `已加入「${mem.word}」（含词根公式）到背词队列！`
        : `「${mem.word}」已在复习本中，已自动补充词根例句！`
    );
  };

  const nextFamily =
    filteredFamilies.length > 1
      ? filteredFamilies[(currentFamilyIdx + 1) % filteredFamilies.length]
      : null;

  return (
    <div data-roots-workshop="families" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="min-w-0 font-semibold text-[15px] text-[var(--ink-primary)] flex items-center gap-2"
          title="源自 Wiktionary 真词源与词缀白名单，杜绝伪词根联想"
        >
          <Sparkles
            className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">
            词根记词（{pack.totalFamilies} 个常用词根 · {pack.totalMembers} 个核心派生词）
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          {m00Unit && (
            <OpticalClipTabs
              items={[
                {
                  id: 'm00',
                  label: 'M00 构词总纲母课',
                  icon: <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />,
                  dataAttrs: { 'data-roots-open-m00': 'true' },
                  suffix: () =>
                    m00Mastered ? (
                      <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
                    ) : (
                      <span className="font-mono tabular-nums opacity-70">{m00StagesDone}/4</span>
                    ),
                },
                { id: 'families', label: '45 词根族实战' },
              ]}
              value="families"
              onChange={(id) => setWorkshopMode(id as 'm00' | 'families')}
              variant="elevated-card"
              size="sm"
              ariaLabel="词根工坊模式"
            />
          )}
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜词根或单词..."
              className="min-h-[40px] pl-8 pr-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus:border-[var(--brand-text)] focus:outline-none bg-[var(--surface-card)] text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] w-44"
            />
          </div>
          <OpticalClipTabs
            items={[
              { id: 'all', label: '全部' },
              { id: 'Latin', label: '拉丁' },
              { id: 'Greek', label: '希腊' },
            ]}
            value={originFilter}
            onChange={(id) => setOriginFilter(id as 'all' | 'Latin' | 'Greek')}
            variant="subtle-pill"
            size="sm"
            ariaLabel="词源筛选"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[256px_minmax(0,1fr)] lg:grid-cols-[272px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Family Rail (Mobile compact toggle + single DOM tree) */}
        <div className="md:sticky md:top-4 space-y-2">
          <button
            type="button"
            data-roots-mobile-rail-toggle="true"
            aria-expanded={mobileRailOpen}
            onClick={() => setMobileRailOpen((v) => !v)}
            className="md:hidden w-full min-h-[44px] px-4 py-2.5 rounded-2xl surface-card flex items-center justify-between gap-2 text-left"
          >
            <span className="min-w-0 truncate text-sm font-semibold text-[var(--ink-primary)]" title={`${activeFamily.root} ${activeFamily.coreMeaningZh}`}>
              当前词根：{activeFamily.root}（{activeFamily.coreMeaningZh}）· {currentFamilyIdx + 1}/{filteredFamilies.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-text)] shrink-0">
              <span>切换词根</span>
              <ChevronDown
                className={`w-4 h-4 stroke-[1.75] transition-transform duration-200 ${mobileRailOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </span>
          </button>

          <div
            className={`${
              mobileRailOpen ? 'block' : 'hidden'
            } md:block rounded-2xl surface-card max-h-[360px] md:max-h-[calc(100vh-8rem)] overflow-y-auto [scrollbar-gutter:stable] [overflow-anchor:none] divide-y divide-[var(--border-hairline)]`}
          >
            {filteredFamilies.map((f) => {
              const active = f.rootId === activeFamily.rootId;
              const prog = atomMap.get(f.atomId);
              const hasV10Upgrade = v10FamilyMap.has(f.rootId);
              return (
                <button
                  key={f.rootId}
                  type="button"
                  data-root-family-pill={f.rootId}
                  onClick={() => {
                    setSelectedRootId(f.rootId);
                    setMobileRailOpen(false);
                  }}
                  className={`w-full min-h-[48px] text-left px-4 py-2.5 border-l-2 flex items-center justify-between gap-2 transition-colors duration-150 ${
                    active
                      ? 'bg-[var(--brand-subtle)] border-l-[var(--brand-primary)]'
                      : 'border-l-transparent hover:bg-[var(--surface-inset)]/60'
                  }`}
                >
                <div className="min-w-0">
                  <div
                    className="font-editorial-serif font-semibold text-base text-[var(--ink-primary)] truncate"
                    title={`${f.root} ${f.coreMeaningZh}`}
                  >
                    {f.root}{' '}
                    <span className="font-sans font-normal text-xs text-[var(--ink-secondary)]">
                      {f.coreMeaningZh}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    {f.originLang} · {(v10FamilyMap.get(f.rootId)?.members.length ?? f.members.length)} 词
                    {hasV10Upgrade ? ` · ${v10FamilyMap.get(f.rootId)!.tieredDrills.length} 题阶梯` : ''}
                  </div>
                </div>
                {prog?.status === 'mastered' && (
                  <Check
                    className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
          </div>
        </div>

        {/* Right Detail & Breakdown Drills */}
        <LiquidMorphBox stageKey={activeFamily.rootId} direction={rootSync.dir} axis="y" className="min-w-0">
        <div className="space-y-4">
          <div className="p-5 sm:p-6 rounded-2xl surface-card space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] font-editorial-serif text-base font-semibold">
                    {activeFamily.root}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                    {activeFamily.originLang}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[var(--ink-primary)] font-editorial-serif">
                  {activeFamily.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => void handleEnrollRootCard()}
                className={`min-h-[40px] px-3.5 py-2 rounded-[10px] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition ${
                  isRootEnrolled
                    ? 'bg-[var(--status-success)]/10 text-[var(--status-success)]'
                    : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                }`}
              >
                {isRootEnrolled ? (
                  <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
                <span>{isRootEnrolled ? '词根卡已在复习本' : '加入复习本（词根卡）'}</span>
              </button>
            </div>

            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {upgradedV10Family ? upgradedV10Family.affixMatrixNoteZh : activeFamily.overviewZh}
            </p>

            {/* Transparent Member Grid (De-Boxed via Hairline Rows) */}
            <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
              {displayMembers.map((m) => (
                <div
                  key={m.word}
                  className="py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <button
                        type="button"
                        onClick={() => playPronunciation({ text: m.word, wordOnly: m.word })}
                        className="font-editorial-serif font-semibold text-[17px] text-[var(--ink-primary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                      >
                        <span>{m.word}</span>
                        <Volume2
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                          aria-hidden="true"
                        />
                      </button>
                      <span className="text-xs font-editorial-serif italic text-[var(--ink-muted)]">
                        {m.formula}
                      </span>
                    </div>
                    <div
                      className="text-xs text-[var(--ink-secondary)] truncate"
                      title={`${m.pos} ${m.zh}`}
                    >
                      {m.pos} {m.zh}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(enrolledWords[m.word])}
                    onClick={() => void handleEnrollMemberWord(m)}
                    className="min-h-[34px] px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-50 shrink-0 transition"
                  >
                    {enrolledWords[m.word] ? '已入库' : '+ 词卡'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {upgradedV10Family && syntheticV10Unit ? (
            <div
              data-v10-root-tiered-ladder={upgradedV10Family.rootId}
              className="p-5 sm:p-6 rounded-2xl surface-card"
            >
              <Suspense
                fallback={
                  <div className="p-6 text-center text-sm text-[var(--ink-muted)]">
                    正在加载词根阶梯训练...
                  </div>
                }
              >
                <Stage3LadderPanel
                  unit={syntheticV10Unit}
                  entries={upgradedV10Family.tieredDrills}
                  stageBadgeLabel={`词根阶梯拆解与语境派生 · ${upgradedV10Family.tieredDrills.length} 题`}
                  nextStageCtaLabel={nextFamily ? '进入下一词根族' : '本词根族已通关'}
                  onAdvanceNextStage={
                    nextFamily ? () => setSelectedRootId(nextFamily.rootId) : undefined
                  }
                  activeCursor={v10Cursor}
                  onCursorChange={setV10Cursor}
                  retryRound={v10RetryRound}
                  onRetryRoundChange={setV10RetryRound}
                  resetKey={`root_v10_${upgradedV10Family.rootId}`}
                  onDrillMistake={handleV10RootMistake}
                  onStagePassed={async (scorePct) => {
                    await recordAtomProgress({
                      atomId: upgradedV10Family.atomId,
                      domain: 'vocab',
                      score: scorePct,
                      markMastered: true,
                    });
                    await enrollMasteryRuleVariants({
                      atomId: upgradedV10Family.atomId,
                      badgeTitle: `词根 · ${activeFamily.title}`,
                      deposits: [upgradedV10Family.fsrsDeposit],
                    }).catch(() => {});
                    await recordPracticeActivity({ field: 'reviewsCount', delta: 1 }).catch(
                      () => {}
                    );
                    onNotify(
                      `恭喜达标词根「${upgradedV10Family.root}」（${scorePct}%），三变式词根卡已自动沉淀至复习本！`
                    );
                  }}
                />
              </Suspense>
            </div>
          ) : (
            currentDrill &&
            shuffledDrill && (
              <div className="p-5 sm:p-6 rounded-2xl surface-card space-y-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
                    <Layers
                      className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      构词拆解小测 · 第 {drillIdx + 1} / {activeFamily.drills.length} 题
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums text-[var(--ink-secondary)]">
                    已答 {solvedCount}/{activeFamily.drills.length}（对 {correctCount}）
                  </span>
                </div>

                <div className="text-[15.5px] sm:text-[16px] font-medium text-[var(--ink-primary)] leading-[1.65] font-editorial-serif">
                  {currentDrill.prompt}
                </div>

                {currentDrill.hint && selectedOpt === null && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowHint((v) => !v)}
                      className="min-h-[44px] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <HelpCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>{showHint ? '隐藏构词提示' : '需要构词方向提示？点此查看'}</span>
                    </button>
                    <HydraulicCollapse
                      open={showHint}
                      itemKey={`${activeFamily.rootId}:${currentDrill.questionId}:hint`}
                    >
                      <div className="mt-1 border-l-2 border-[var(--border-strong)] pl-3.5 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                        {currentDrill.hint}
                      </div>
                    </HydraulicCollapse>
                  </div>
                )}

                <div className="space-y-2.5">
                  {shuffledDrill.options.map((opt, i) => {
                    const isChosen = selectedOpt === i;
                    const isCorrectOpt = i === shuffledDrill.correctIndex;
                    let rowCls =
                      'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
                    let keycapCls = 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]';
                    if (selectedOpt !== null) {
                      if (isCorrectOpt) {
                        rowCls =
                          'border-[var(--status-success)] bg-[var(--status-success)]/[0.08] text-[var(--ink-primary)] font-medium';
                        keycapCls = 'bg-[var(--status-success)] text-white';
                      } else if (isChosen) {
                        rowCls =
                          'border-[var(--status-danger)] bg-[var(--status-danger)]/[0.08] text-[var(--ink-primary)]';
                        keycapCls = 'bg-[var(--status-danger)] text-white';
                      } else {
                        rowCls =
                          'border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-55';
                      }
                    }
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={selectedOpt !== null}
                        onClick={() => void handleSelectOption(i)}
                        className={`w-full min-h-[46px] text-left px-4 py-3 rounded-[10px] border text-[15px] leading-relaxed font-editorial-serif flex items-center gap-3 active:scale-[0.99] transition ${rowCls}`}
                      >
                        <span
                          className={`relative w-6 h-6 rounded-md font-mono text-xs font-medium inline-flex items-center justify-center shrink-0 ${keycapCls}`}
                        >
                          {String.fromCharCode(65 + i)}
                          <span className="sr-only">. </span>
                        </span>
                        <span className="flex-1">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                <HydraulicCollapse
                  open={selectedOpt !== null}
                  itemKey={`${activeFamily.rootId}:${currentDrill.questionId}:r${retryRound}:explain`}
                >
                  <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2.5">
                    <div className="text-sm font-medium text-[var(--ink-primary)] flex items-center gap-1.5">
                      {selectedOpt === shuffledDrill.correctIndex ? (
                        <>
                          <CheckCircle2
                            className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>拆解精准</span>
                        </>
                      ) : (
                        <>
                          <XCircle
                            className="w-4 h-4 stroke-[1.75] text-[var(--status-danger)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>差一点，看拆解逻辑：</span>
                        </>
                      )}
                    </div>
                    <div className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {currentDrill.explanation}
                    </div>
                    {drillIdx + 1 < activeFamily.drills.length ? (
                      <button
                        type="button"
                        onClick={() => setDrillIdx((v) => v + 1)}
                        className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition-colors"
                      >
                        <span>下一题</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    ) : correctCount < activeFamily.drills.length ? (
                      <button
                        type="button"
                        data-roots-retry-family="true"
                        onClick={() => {
                          setRetryRound((r) => r + 1);
                          setDrillIdx(0);
                          setShowHint(false);
                          setSelectedOpt(null);
                          setDrillScores({});
                        }}
                        className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-inset)] hover:bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>重新作答本词根小测</span>
                      </button>
                    ) : nextFamily ? (
                      <button
                        type="button"
                        data-roots-next-family={nextFamily.rootId}
                        onClick={() => setSelectedRootId(nextFamily.rootId)}
                        className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition-colors"
                      >
                        <span>进入下一词根族</span>
                        <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </HydraulicCollapse>
              </div>
            )
          )}
        </div>
        </LiquidMorphBox>
      </div>
    </div>
  );
};
