import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  BookMarked,
  Layers,
  Plus,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import {
  buildReviewHash,
  navigateHash,
  type DeckCardTypeParam,
  type ReviewSectionId,
} from '../app/Router';
import { LiquidMorphBox, OpticalClipTabs, useLazyModalMount } from '../components/FluidMotion';
import { db, hydrateProfileV9Defaults } from '../db/db';
import type { BenchmarkTrackId, UserProfileRecord } from '../types/pack';

// Secondary lazy chunks strictly via lazyWithRetry() (Guardrails §3.1 & V9 Spec §6.1 #2)
const FsrsView = lazyWithRetry(() =>
  import('./FsrsView').then((m) => ({ default: m.FsrsView }))
);
const MistakeReflowPanel = lazyWithRetry(() =>
  import('../features/fsrs/MistakeReflowPanel').then((m) => ({ default: m.MistakeReflowPanel }))
);
const WritingRevisionDiffGroup = lazyWithRetry(() =>
  import('../features/writing/WritingRevisionDiffGroup').then((m) => ({
    default: m.WritingRevisionDiffGroup,
  }))
);
const ExamReflowModal = lazyWithRetry(() =>
  import('../components/ExamReflowModal').then((m) => ({ default: m.ExamReflowModal }))
);

export interface ReviewHubViewProps {
  section: ReviewSectionId;
  initialCardType?: DeckCardTypeParam;
  action?: 'import';
  activeTrackId?: BenchmarkTrackId;
  liveDueCount?: number;
  profile?: UserProfileRecord;
  useSoftKeyboard?: boolean;
  onSelectSection?: (section: ReviewSectionId) => void;
  onClearAction?: () => void;
  onOpenCambridgeModal?: () => void;
  onGoVocabLadder?: () => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onOpenParaphraseBank?: () => void;
  onAdvanceFlow?: () => void;
  onPlanUpdated?: () => void;
  onNotify?: (msg: string) => void;
}

const REVIEW_TABS: ReadonlyArray<{
  id: ReviewSectionId;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  label: string;
}> = [
  { id: 'due', Icon: Layers, label: '到期复习' },
  { id: 'cards', Icon: BookMarked, label: '词卡与护照' },
  { id: 'mistakes', Icon: AlertCircle, label: '错题与回流' },
];

const NOOP = () => {};

export const ReviewHubView: React.FC<ReviewHubViewProps> = ({
  section,
  initialCardType,
  action,
  activeTrackId,
  liveDueCount,
  profile,
  useSoftKeyboard = false,
  onSelectSection,
  onClearAction,
  onOpenCambridgeModal,
  onGoVocabLadder,
  onOpenClinicAtom,
  onOpenParaphraseBank,
  onAdvanceFlow,
  onPlanUpdated,
  onNotify = NOOP,
}) => {
  const [localReflowOpen, setLocalReflowOpen] = useState(false);
  const localReflowMounted = useLazyModalMount(localReflowOpen);
  const prevTabIdxRef = useRef(-1);
  const tabDirRef = useRef<1 | -1 | 0>(0);
  const currentTabIdx = REVIEW_TABS.findIndex((t) => t.id === section);
  if (prevTabIdxRef.current !== currentTabIdx) {
    tabDirRef.current =
      prevTabIdxRef.current < 0 ? 0 : currentTabIdx > prevTabIdxRef.current ? 1 : -1;
    prevTabIdxRef.current = currentTabIdx;
  }
  const tabDir = tabDirRef.current;

  const hydratedProfile = hydrateProfileV9Defaults(profile);
  const resolvedTrackId: BenchmarkTrackId =
    activeTrackId || hydratedProfile.activeTrackId || 'ielts';

  const allCardsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const queriedDueCount =
    useLiveQuery(
      async () =>
        liveDueCount !== undefined
          ? liveDueCount
          : await db.fsrsCards.where('due').belowOrEqual(Date.now()).count(),
      [liveDueCount, allCardsCount]
    ) ?? 0;
  const dueCount = liveDueCount ?? queriedDueCount;

  const mistakeCount =
    useLiveQuery(() => db.mistakeLedger.filter((m) => !m.revokedAt).count(), []) ?? 0;

  const handleOpenReflowModal = () => {
    if (onOpenCambridgeModal) {
      onOpenCambridgeModal();
    } else {
      setLocalReflowOpen(true);
    }
  };

  // Support `#/review/mistakes?action=import` deep-link auto-opening the exam reflow modal
  useEffect(() => {
    if (section === 'mistakes' && action === 'import') {
      if (onOpenCambridgeModal) {
        onOpenCambridgeModal();
      } else {
        setLocalReflowOpen(true);
      }
      onClearAction?.();
    }
  }, [action, onClearAction, onOpenCambridgeModal, section]);

  const handleSelectTab = (next: ReviewSectionId) => {
    if (onSelectSection) {
      onSelectSection(next);
    } else {
      navigateHash(buildReviewHash(next));
    }
  };

  return (
    <div className="space-y-6" data-review-hub-section={section}>
      {/* Open Editorial Header & Monochrome Segmented Sub-Tabs */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            复习库
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            动态抗遗忘队列、词卡护照与错题拆卡回流
          </p>
        </div>

        <OpticalClipTabs
            items={REVIEW_TABS.map((t) => {
              const TabIcon = t.Icon;
              return {
                id: t.id,
                label: t.label,
                icon: <TabIcon className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />,
                className: 'whitespace-nowrap',
                dataAttrs: { 'data-review-subtab': t.id },
                suffix: ({ mirror, active }: { mirror: boolean; active: boolean }) => {
                  const countCls = `px-1.5 py-0.5 rounded-md text-xs leading-none font-medium tabular-nums ${
                    active
                      ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                      : 'bg-zinc-900/[0.06] dark:bg-zinc-100/[0.08] text-[var(--ink-secondary)]'
                  }`;
                  if (t.id === 'due') {
                    if (dueCount <= 0) return null;
                    return (
                      <span
                        {...(mirror ? {} : { 'data-review-tab-due-badge': 'true' })}
                        className="px-1.5 py-0.5 rounded-md bg-[var(--brand-primary)] text-white text-xs leading-none font-medium tabular-nums"
                      >
                        {dueCount > 99 ? '99+' : dueCount}
                      </span>
                    );
                  }
                  if (t.id === 'cards') {
                    return (
                      <span
                        {...(mirror ? {} : { 'data-review-tab-cards-count': 'true' })}
                        className={countCls}
                      >
                        {allCardsCount}
                      </span>
                    );
                  }
                  if (t.id === 'mistakes') {
                    return (
                      <span
                        {...(mirror ? {} : { 'data-review-tab-mistakes-count': 'true' })}
                        className={countCls}
                      >
                        {mistakeCount}
                      </span>
                    );
                  }
                  return null;
                },
              };
            })}
            value={section}
            onChange={(id) => handleSelectTab(id as ReviewSectionId)}
            variant="elevated-card"
            ariaLabel="复习库分区"
          />
      </header>

      <LiquidMorphBox stageKey={section} direction={tabDir} clipExit>
        <div className="space-y-6">

      {section === 'due' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载到期复习舞台...
            </div>
          }
        >
          <FsrsView
            key="review-due"
            profile={profile}
            initialSubView="review"
            initialDeckMode="review"
            initialTypeFilter={initialCardType}
            useSoftKeyboard={useSoftKeyboard}
            onNotify={onNotify}
            onGoVocabLadder={onGoVocabLadder}
            onAdvanceFlow={onAdvanceFlow}
          />
        </Suspense>
      )}

      {section === 'cards' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载词卡与护照检索...
            </div>
          }
        >
          <FsrsView
            key="review-cards"
            profile={profile}
            initialSubView="review"
            initialDeckMode="deck_list"
            initialTypeFilter={initialCardType}
            useSoftKeyboard={useSoftKeyboard}
            onNotify={onNotify}
            onGoVocabLadder={onGoVocabLadder}
            onAdvanceFlow={onAdvanceFlow}
          />
        </Suspense>
      )}

      {section === 'mistakes' && (
        <div className="space-y-5">
          {/* Authoritative entry card for Mock Exam Mistake Entry & AI Batch Note Splitting */}
          <div className="p-5 sm:p-6 rounded-2xl surface-card flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                线下套卷与模考错题回流工作台
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                粘贴整段错题笔记或生词句即可自动拆解为防透题抗遗忘词卡，并将高频薄弱考点回流至对应基础工坊。
              </p>
            </div>
            <button
              type="button"
              data-review-open-exam-reflow="true"
              onClick={handleOpenReflowModal}
              className="min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 active:scale-[0.99] transition shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>录入错题 / AI 批量拆卡</span>
            </button>
          </div>

          <Suspense fallback={null}>
            <WritingRevisionDiffGroup />
          </Suspense>

          <Suspense
            fallback={
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                加载错题雷达与回流清单...
              </div>
            }
          >
            <MistakeReflowPanel
              onNotify={onNotify}
              onOpenClinicAtom={onOpenClinicAtom}
              onOpenParaphraseBank={onOpenParaphraseBank}
              onPlanUpdated={onPlanUpdated}
            />
          </Suspense>

          {!onOpenCambridgeModal && localReflowMounted && (
            <Suspense fallback={null}>
              <ExamReflowModal
                open={localReflowOpen}
                activeTrackId={resolvedTrackId}
                onClose={() => setLocalReflowOpen(false)}
                onSuccess={(msg) => {
                  onNotify(msg);
                  onPlanUpdated?.();
                }}
              />
            </Suspense>
          )}
        </div>
      )}
        </div>
      </LiquidMorphBox>
    </div>
  );
};
