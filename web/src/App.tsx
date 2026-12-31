import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  CircleUserRound,
  Cloud,
  CloudOff,
  Compass,
  Flame,
  Layers,
  ListChecks,
  Monitor,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { lazyWithRetry } from './app/lazyWithRetry';
import {
  buildBenchmarkHash,
  buildClinicHash,
  buildDeckHash,
  buildFoundationCourseHash,
  buildMeHash,
  buildPracticeHash,
  buildReviewHash,
  getRouteTransitionKey,
  navigateHash,
  resolveRouteTransition,
  useHashRoute,
  type AppRoute,
  type BenchmarkSkillTabId,
  type FoundationCourseId,
  type FoundationTabId,
  type MeTabId,
  type PracticeModuleId,
} from './app/Router';
import { Tooltip } from './components/Tooltip';
import {
  FLUID_EASE,
  OpticalClipTabs,
  RouteTransitionStage,
  useDelayedPresence,
  useLazyModalMount,
} from './components/FluidMotionCore';
import { isTestRuntime } from './engine/springPhysics';
import {
  applyCatExemptionsToAtoms,
  bootstrapStarterPackIfNeeded,
  buildFlowStepId,
  db,
  ensureDefaultProfileV8,
  getDueFsrsStats,
  getStudyDayKey,
  hydrateProfileV9Defaults,
  inferBaseCefrFromLegacyProfile,
  loadV8Manifest,
  markFlowStepDone,
  nextMonotonicTimestamp,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
  reconcileCatExemptionsWithRegistry,
  setAtomCooldown,
  streamReadingVocabIfNeeded,
} from './db/db';
import {
  buildDualAxisProfilePatch,
  DEFAULT_TRACK_TARGET_SCORES,
  getTrackDescriptor,
} from './tracks/registry';
import { stopAllAudio } from './engine/audioEngine';
import { getCatProfileCefrLabel } from './engine/catPlacementEngine';
import {
  evaluateFirstDaySuppression,
  getEndOfTomorrowTimestamp,
  POST_ONBOARDING_SESSION_KEY,
} from './engine/firstDayFlow';
import { buildOrUpdateDailyPlan } from './engine/localPlannerL0';
import { scheduleIdlePackPrewarm } from './engine/packPrewarmer';
import { playMilestoneChord, setSoundEnabled } from './engine/soundEffects';
import { computeStreakDays } from './engine/streak';
import { THEME_OPTIONS, useThemeMode, type ThemeMode } from './engine/theme';
import type {
  BenchmarkTrackId,
  PlaylistStep,
  StudyPlanRecord,
  UserProfileRecord,
} from './types/pack';
import type { CatProfileV8, V8Manifest } from './types/v8';

// V10.1: shared loaders so lazy views and the 600ms idle prewarm reuse one dynamic import each
const loadFlowRunnerView = () => import('./modules/FlowRunnerView');
const loadFoundationHubView = () => import('./features/foundation/FoundationHubView');
const loadBenchmarkArenaHub = () => import('./features/benchmark/BenchmarkArenaHub');
const loadReviewHubView = () => import('./modules/ReviewHubView');
const loadMeHubView = () => import('./modules/MeHubView');
// All route/feature views strictly use lazyWithRetry() (Guardrails §3.1)
const FlowRunnerView = lazyWithRetry(() =>
  loadFlowRunnerView().then((m) => ({ default: m.FlowRunnerView }))
);
const FoundationHubView = lazyWithRetry(() =>
  loadFoundationHubView().then((m) => ({
    default: m.FoundationHubView,
  }))
);
const AtomUnitPlayer = lazyWithRetry(() =>
  import('./features/foundation/AtomUnitPlayer').then((m) => ({
    default: m.AtomUnitPlayer,
  }))
);
const BenchmarkArenaHub = lazyWithRetry(() =>
  loadBenchmarkArenaHub().then((m) => ({
    default: m.BenchmarkArenaHub,
  }))
);
const ReviewHubView = lazyWithRetry(() =>
  loadReviewHubView().then((m) => ({ default: m.ReviewHubView }))
);
const MeHubView = lazyWithRetry(() =>
  loadMeHubView().then((m) => ({ default: m.MeHubView }))
);
const ListeningView = lazyWithRetry(() =>
  import('./modules/ListeningView').then((m) => ({ default: m.ListeningView }))
);
const ReadingView = lazyWithRetry(() =>
  import('./modules/ReadingView').then((m) => ({ default: m.ReadingView }))
);
const WritingView = lazyWithRetry(() =>
  import('./modules/WritingView').then((m) => ({ default: m.WritingView }))
);
const SpeakingView = lazyWithRetry(() =>
  import('./modules/SpeakingView').then((m) => ({ default: m.SpeakingView }))
);
const ParaphraseReflexView = lazyWithRetry(() =>
  import('./modules/ParaphraseReflexView').then((m) => ({ default: m.ParaphraseReflexView }))
);
const HundredSentencesView = lazyWithRetry(() =>
  import('./modules/HundredSentencesView').then((m) => ({ default: m.HundredSentencesView }))
);
const StageZeroAndCatModal = lazyWithRetry(() =>
  import('./components/StageZeroAndCatModal').then((m) => ({ default: m.StageZeroAndCatModal }))
);
const ExamReflowModal = lazyWithRetry(() =>
  import('./components/ExamReflowModal').then((m) => ({ default: m.ExamReflowModal }))
);
const GlobalWordLookupLayer = lazyWithRetry(() =>
  import('./components/GlobalWordLookupLayer').then((m) => ({
    default: m.GlobalWordLookupLayer,
  }))
);
const FirstDayExperience = lazyWithRetry(() =>
  import('./features/onboarding/FirstDayExperience').then((m) => ({
    default: m.FirstDayExperience,
  }))
);
const IpadInstallBanner = lazyWithRetry(() =>
  import('./components/IpadInstallBanner').then((m) => ({
    default: m.IpadInstallBanner,
  }))
);
const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('./components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

const CLOUD_AUTH_STORAGE_KEY = 'ielts_pilot_cloud_auth_v9';

const TRACK_SHORT_LABELS: Readonly<Record<BenchmarkTrackId, string>> = {
  ielts: '雅思',
  cet4: '四级',
  cet6: '六级',
  general: '综合',
};

const TRACK_SWITCHER_ORDER: readonly BenchmarkTrackId[] = [
  'ielts',
  'cet4',
  'cet6',
  'general',
];

function formatTrackPillScore(trackId: BenchmarkTrackId, rawScore: string): string {
  const clean = rawScore.trim();
  if ((trackId === 'cet4' || trackId === 'cet6') && /^\d+$/.test(clean)) {
    return `${clean}+`;
  }
  return clean;
}

interface LiteCloudSessionSnap {
  loggedIn: boolean;
  lastSyncedAt?: number;
}

function readLiteCloudSessionSnap(): LiteCloudSessionSnap {
  if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
    return { loggedIn: false };
  }
  try {
    const raw = localStorage.getItem(CLOUD_AUTH_STORAGE_KEY);
    if (!raw) return { loggedIn: false };
    const parsed = JSON.parse(raw) as { token?: unknown; lastSyncedAt?: unknown };
    if (typeof parsed?.token === 'string' && parsed.token.trim().length > 0) {
      return {
        loggedIn: true,
        lastSyncedAt:
          typeof parsed.lastSyncedAt === 'number' && Number.isFinite(parsed.lastSyncedAt)
            ? parsed.lastSyncedAt
            : undefined,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { loggedIn: false };
}

function resolveImmersiveBackHash(route: AppRoute, activeTrackId: BenchmarkTrackId): string {
  if (route.top === 'clinic') {
    if (route.from === 'today') return '#/today';
    if (route.from === 'ielts' || route.from === 'benchmark') {
      return buildBenchmarkHash(activeTrackId, route.ieltsSkill || 'overview');
    }
    if (route.from === 'me' || route.from === 'review') {
      return '#/review/mistakes';
    }
    if (route.atomId.startsWith('atom:clinic:spell_')) {
      return '#/foundation/sound_spelling?sub=spelling';
    }
    if (route.atomId.startsWith('atom:clinic:out_')) {
      return '#/foundation/grammar?sub=checkpoints';
    }
    return '#/foundation';
  }
  if (route.top === 'practice') {
    if (route.from === 'ielts' || route.from === 'benchmark') {
      return buildBenchmarkHash(activeTrackId, 'overview');
    }
    if (route.from === 'me' || route.from === 'review') {
      return '#/review/mistakes';
    }
    if (route.from === 'foundation') {
      return '#/foundation/sentences';
    }
    return '#/today';
  }
  return '#/today';
}

function detectTouchTablet(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIpadUa = /iPad|Android|Mobile/i.test(ua);
  const isMacTouch = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return isIpadUa || isMacTouch || navigator.maxTouchPoints > 1;
}

function detectStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return Boolean(nav.standalone) || window.matchMedia('(display-mode: standalone)').matches;
}

// V9 Symmetric 5-Slot Primary Navigation (Desktop top bar === Mobile bottom bar)
function buildTopDestinations(activeTrackId: BenchmarkTrackId) {
  const track = getTrackDescriptor(activeTrackId);
  return [
    {
      id: 'today' as const,
      hash: '#/today',
      Icon: ListChecks,
      label: '今天',
      mobileLabel: '今天',
      hint: '每日整块学习计划（每次专注 15 分钟以上）',
    },
    {
      id: 'foundation' as const,
      hash: '#/foundation',
      Icon: BookOpen,
      label: '英语基础',
      mobileLabel: '基础',
      hint: '五大跨标尺共享底座工坊（词汇词块、语音拼写、语法、造句、精读）',
    },
    {
      id: 'benchmark' as const,
      hash: buildBenchmarkHash(track.trackId, 'overview'),
      Icon: Target,
      label: track.navLabelZh,
      mobileLabel: TRACK_SHORT_LABELS[track.trackId],
      hint: `${track.titleZh}（分科真题实战工作台）`,
    },
    {
      id: 'review' as const,
      hash: '#/review/due',
      Icon: Layers,
      label: '复习库',
      mobileLabel: '复习',
      hint: '到期复习、词卡与护照、错题与回流',
    },
    {
      id: 'me' as const,
      hash: '#/me/overview',
      Icon: CircleUserRound,
      label: '我的',
      mobileLabel: '我的',
      hint: '成长总览、云端与 AI、学习设置与上手指南',
    },
  ];
}

export const App: React.FC = () => {
  const route = useHashRoute();
  const { themeMode, setThemeMode } = useThemeMode();
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [manifest, setManifest] = useState<V8Manifest | null>(null);
  const [plan, setPlan] = useState<StudyPlanRecord | null>(null);
  const [activeFlowStepId, setActiveFlowStepId] = useState<string | null>(null);
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);

  const [stageZeroModal, setStageZeroModal] = useState<{
    open: boolean;
    mode: 'guide' | 'cat_quiz';
  }>({ open: false, mode: 'guide' });
  const [cambridgeOpen, setCambridgeOpen] = useState(false);
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const [trackMenuOpen, setTrackMenuOpen] = useState(false);
  const trackMenuRef = useRef<HTMLDivElement | null>(null);
  const [cloudSnap, setCloudSnap] = useState<LiteCloudSessionSnap>(() =>
    readLiteCloudSessionSnap()
  );
  const [syncState, setSyncState] = useState<{ syncing: boolean; lastError: string | null }>({
    syncing: false,
    lastError: null,
  });
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isTouchDevice = useMemo(() => detectTouchTablet(), []);
  const isStandalone = useMemo(() => detectStandalonePwa(), []);
  const [useSoftKeyboard, setUseSoftKeyboard] = useState<boolean>(() => detectTouchTablet());
  const [externalKeyboardDetected, setExternalKeyboardDetected] = useState(false);
  const [bootProfile, setBootProfile] = useState<UserProfileRecord | undefined>(undefined);

  const liveProfile = useLiveQuery(() => db.profile.get('singleton'), []);
  const profile = liveProfile ?? bootProfile;
  const hydratedProfile = useMemo(() => hydrateProfileV9Defaults(profile), [profile]);
  const activeTrackId = hydratedProfile.activeTrackId || 'ielts';
  const activeTrack = useMemo(() => getTrackDescriptor(activeTrackId), [activeTrackId]);
  const topDestinations = useMemo(() => buildTopDestinations(activeTrackId), [activeTrackId]);
  const [headerLabTracksOpen, setHeaderLabTracksOpen] = useState(activeTrackId !== 'ielts');

  useEffect(() => {
    if (activeTrackId !== 'ielts') {
      setHeaderLabTracksOpen(true);
    }
  }, [activeTrackId]);
  const totalFsrsCardsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const dueStats = useLiveQuery(
    () => getDueFsrsStats(Date.now()),
    [route.top, profile?.onboardingStage, totalFsrsCardsCount]
  );
  const dueCount = dueStats?.total ?? 0;
  const dueConceptCount = dueStats?.concept ?? 0;

  const tomorrowDueCount =
    useLiveQuery(
      () => db.fsrsCards.where('due').belowOrEqual(getEndOfTomorrowTimestamp()).count(),
      [route.top, profile?.onboardingStage, totalFsrsCardsCount]
    ) ?? dueCount;

  const allDailyActivities = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const liveStreakDays = useMemo(
    () => computeStreakDays(allDailyActivities),
    [allDailyActivities]
  );

  const soundOn = profile?.soundEnabled !== false;

  useEffect(() => {
    const win = window as unknown as {
      __IELTS_PILOT_READY__?: boolean;
      __IELTS_APPLY_SW_UPDATE__?: () => Promise<void>;
    };
    win.__IELTS_PILOT_READY__ = true;
    if (typeof win.__IELTS_APPLY_SW_UPDATE__ === 'function') {
      setSwUpdateAvailable(true);
    }
    const onSwReady = () => setSwUpdateAvailable(true);
    window.addEventListener('ielts-sw-update-ready', onSwReady);
    return () => window.removeEventListener('ielts-sw-update-ready', onSwReady);
  }, []);

  useEffect(() => {
    setSoundEnabled(soundOn);
  }, [soundOn]);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const refreshPlan = useCallback(
    async (forceRecalc = false, explicitManifest?: V8Manifest | null, forceRebuild = false) => {
      const m = explicitManifest ?? manifest;
      if (!forceRecalc && !forceRebuild) {
        const existing = await db.studyPlans.get(getStudyDayKey());
        if (existing) {
          setPlan(existing);
          return;
        }
      }
      const built = await buildOrUpdateDailyPlan(undefined, {
        manifest: m,
        forceRebuild,
      });
      setPlan(built);
    },
    [manifest]
  );

  useEffect(() => {
    let mounted = true;
    void (async () => {
      let loadedManifest: V8Manifest | null = null;
      try {
        // V9 Instant Cold Start: ONLY await lightweight manifest (< 20 KB) + Dexie singleton profile!
        const [fastManifest, currentProfile] = await Promise.all([
          loadV8Manifest(),
          ensureDefaultProfileV8(),
        ]);
        loadedManifest = fastManifest;
        if (currentProfile?.catProfile?.mode === 'cat_assessed') {
          await reconcileCatExemptionsWithRegistry(
            currentProfile.catProfile.dimLevels,
            fastManifest.clinicAtomRegistry
          );
        }
        if (!mounted) return;
        setBootProfile(currentProfile);
        setManifest(fastManifest);
        await refreshPlan(false, fastManifest);
      } catch (err) {
        if (mounted) {
          setBootError(err instanceof Error ? err.message : String(err));
        }
        return;
      } finally {
        if (mounted) setBooting(false);
      }

      // Non-blocking background sync of starter_public.json & reading_vocab_core.json after first paint
      void (async () => {
        try {
          const bootRes = await bootstrapStarterPackIfNeeded(loadedManifest);
          await streamReadingVocabIfNeeded(
            loadedManifest?.contentVersions?.reading_vocab_core
          );
          if (!mounted) return;
          if (bootRes.errataUpdatedCards > 0) {
            setToastMsg(`题库已更新 ${bootRes.errataUpdatedCards} 处修正`);
          }
          if (
            bootRes.importedStarter ||
            bootRes.importedReadingVocab ||
            bootRes.errataUpdatedCards > 0
          ) {
            await refreshPlan(true, loadedManifest, bootRes.importedStarter);
          }
        } catch {
          // Non-blocking background pack hydration (Guardrails §2.4)
        }
      })();
    })();
    return () => {
      mounted = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Idle background prewarm of active L3 track JSON pack(s) + core L2 JSON packs into CacheStorage
  useEffect(() => {
    if (booting || !manifest) return;
    const prewarmer = scheduleIdlePackPrewarm({
      activeTrackId,
      manifest,
    });
    return () => {
      prewarmer.cancel();
    };
  }, [booting, manifest, activeTrackId]);

  // Sync document.title dynamically with active benchmark track (§1.1 & §8.1)
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `English Pilot · ${activeTrack.navLabelZh}`;
    }
  }, [activeTrack.navLabelZh]);

  // Track online/offline & cross-tab storage updates for Cloud Status Pill
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onStorage = (ev: StorageEvent) => {
      if (!ev.key || ev.key === CLOUD_AUTH_STORAGE_KEY) {
        setCloudSnap(readLiteCloudSessionSnap());
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Dismiss Track Pill popover on outside click, Escape, or route change
  useEffect(() => {
    setTrackMenuOpen(false);
  }, [route]);

  const trackMenuPresence = useDelayedPresence(trackMenuOpen, 150);
  const toastPresence = useDelayedPresence(Boolean(toastMsg), 180);
  const lastToastRef = useRef<string>('');
  if (toastMsg) lastToastRef.current = toastMsg;
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);
  const stageZeroMounted = useLazyModalMount(stageZeroModal.open);
  const cambridgeMounted = useLazyModalMount(cambridgeOpen);
  const prevRouteRef = useRef<AppRoute | null>(null);
  const routeTransitionKey = getRouteTransitionKey(route);
  const routeTransitionKind = useMemo(
    () => resolveRouteTransition(prevRouteRef.current, route),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [routeTransitionKey]
  );
  useEffect(() => {
    prevRouteRef.current = route;
  }, [route]);

  // V10.1: silently prewarm the five primary-slot chunks 600ms after first paint (never under Vitest)
  useEffect(() => {
    if (isTestRuntime() || typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      void Promise.allSettled([
        loadFlowRunnerView(),
        loadFoundationHubView(),
        loadBenchmarkArenaHub(),
        loadReviewHubView(),
        loadMeHubView(),
      ]);
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!trackMenuOpen) return;
    const onPointerDown = (ev: MouseEvent) => {
      if (trackMenuRef.current && !trackMenuRef.current.contains(ev.target as Node)) {
        setTrackMenuOpen(false);
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setTrackMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [trackMenuOpen]);

  // Non-blocking lazy cloud auth + sync status subscription & bootstrap after first paint
  // Strictly avoids static imports of authClient/syncEngine to protect app-v8 bundle budget
  useEffect(() => {
    if (booting) return;
    let cancelled = false;
    let unsubAuth: (() => void) | null = null;
    let unsubSync: (() => void) | null = null;
    let stopAutoSync: (() => void) | null = null;
    const initiallyLoggedIn = readLiteCloudSessionSnap().loggedIn;

    void import('./sync/authClient')
      .then((authMod) => {
        if (cancelled) return;
        const cur = authMod.getCloudAuthSession();
        setCloudSnap(
          cur?.token ? { loggedIn: true, lastSyncedAt: cur.lastSyncedAt } : { loggedIn: false }
        );
        unsubAuth = authMod.subscribeCloudAuth((nextSession) => {
          setCloudSnap(
            nextSession?.token
              ? { loggedIn: true, lastSyncedAt: nextSession.lastSyncedAt }
              : { loggedIn: false }
          );
          if (nextSession?.token) {
            setSyncState((prev) => ({ ...prev, lastError: null }));
          }
        });
      })
      .catch(() => {
        // Non-blocking lazy chunk load
      });

    void import('./sync/syncEngine')
      .then((syncMod) => {
        if (cancelled) return;
        const curSnap = syncMod.getSyncStatusSnapshot();
        setSyncState({ syncing: curSnap.syncing, lastError: curSnap.lastError || null });
        unsubSync = syncMod.subscribeSyncStatus((st) => {
          setSyncState({ syncing: st.syncing, lastError: st.lastError || null });
          if (st.lastSyncedAt !== undefined) {
            setCloudSnap((prev) =>
              prev.loggedIn ? { ...prev, lastSyncedAt: st.lastSyncedAt } : prev
            );
          }
        });
        if (initiallyLoggedIn) {
          syncMod.installSyncOutboxHooks();
          stopAutoSync = syncMod.startAutoSyncLifecycle();
          void syncMod.syncNow().catch(() => {
            // Non-blocking background cloud sync (Guardrails §2.4)
          });
        }
      })
      .catch(() => {
        // Non-blocking lazy chunk load
      });

    return () => {
      cancelled = true;
      unsubAuth?.();
      unsubSync?.();
      stopAutoSync?.();
    };
  }, [booting]);

  // Non-blocking lazy Cloud Auth <-> AiGateway auto-switch binding after first paint
  // Runs even if initially logged out so logging in later via AccountSyncPanel immediately enables BackendApiTransport
  useEffect(() => {
    if (booting) return;
    let cancelled = false;
    let unsubAi: (() => void) | null = null;

    void import('./services/aiGateway')
      .then((mod) => {
        if (cancelled) return;
        unsubAi = mod.bindAiGatewayToCloudAuth();
      })
      .catch(() => {
        // Non-blocking lazy chunk load
      });

    return () => {
      cancelled = true;
      unsubAi?.();
    };
  }, [booting]);

  useEffect(() => {
    stopAllAudio();
  }, [route]);

  const prevTopRouteRef = useRef(route.top);
  useEffect(() => {
    const prevTop = prevTopRouteRef.current;
    prevTopRouteRef.current = route.top;
    if (!booting && prevTop !== 'today' && route.top === 'today') {
      void refreshPlan(true);
    }
  }, [booting, refreshPlan, route.top]);

  useEffect(() => {
    if (!isTouchDevice) return;
    const onPhysicalKey = (e: KeyboardEvent) => {
      if (e.isTrusted && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        setUseSoftKeyboard(false);
        setExternalKeyboardDetected(true);
      }
    };
    window.addEventListener('keydown', onPhysicalKey);
    return () => window.removeEventListener('keydown', onPhysicalKey);
  }, [isTouchDevice]);

  const handleApplyCatProfile = async (catProfile: CatProfileV8) => {
    const exempted = manifest
      ? await applyCatExemptionsToAtoms(catProfile.dimLevels, manifest.clinicAtomRegistry)
      : catProfile.exemptedAtomIds;
    const nextCat = { ...catProfile, exemptedAtomIds: exempted };
    const nextBaseCefr = inferBaseCefrFromLegacyProfile({
      ...profile,
      baseCefr: undefined,
      activeTrackId,
      pureEnglishMode: activeTrackId === 'general',
      catProfile: nextCat,
    });
    await db.profile.update('singleton', {
      catProfile: nextCat,
      baseCefr: nextBaseCefr,
      updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
    });
    await refreshPlan(true, undefined, true);
    notify(
      catProfile.mode === 'cat_assessed'
        ? activeTrackId !== 'ielts'
          ? `水平测试已生效（CEFR ${getCatProfileCefrLabel(catProfile, activeTrackId === 'general' || Boolean(profile?.pureEnglishMode))}），${exempted.length} 项基础练习已标记达标`
          : `水平测试已生效（估分 ${catProfile.estimatedBand}），${exempted.length} 项基础练习已标记达标`
        : '已切换为基础起步路线'
    );
  };

  const handleStartTodayStep = (step: PlaylistStep) => {
    setActiveFlowStepId(step.stepId);
    if (step.targetHash) {
      navigateHash(step.targetHash);
      return;
    }
    if (step.module === 'fsrs') {
      navigateHash(buildDeckHash({ from: 'today' }));
      return;
    }
    if (step.module === 'vocab_screener') {
      navigateHash(buildFoundationCourseHash('vocab', { sub: 'screener', from: 'today' }));
      return;
    }
    if (step.module === 'clinic') {
      navigateHash(
        step.atomId
          ? buildClinicHash(step.atomId, { from: 'today', stage: step.stageIndex })
          : '#/foundation'
      );
      return;
    }
    if (step.module === 'sentence_builder') {
      navigateHash(buildFoundationCourseHash('sentences', { sub: 'builder', from: 'today' }));
      return;
    }
    if (step.module === 'paraphrase' && step.isRemediation) {
      navigateHash(buildFoundationCourseHash('vocab', { sub: 'paraphrase', from: 'today' }));
      return;
    }
    if (step.module === 'immersion_library') {
      navigateHash(buildFoundationCourseHash('immersion', { sub: 'articles', from: 'today' }));
      return;
    }
    if (step.module === 'fausa') {
      navigateHash(buildFoundationCourseHash('immersion', { sub: 'fausa', from: 'today' }));
      return;
    }
    if (
      activeTrackId !== 'ielts' &&
      (step.module === 'listening' ||
        step.module === 'reading' ||
        step.module === 'writing' ||
        step.module === 'speaking')
    ) {
      navigateHash(
        buildBenchmarkHash(
          activeTrackId,
          step.module,
          step.itemIds?.[0] ? { drillId: step.itemIds[0] } : undefined
        )
      );
      return;
    }
    navigateHash(
      buildPracticeHash({
        module: step.module as PracticeModuleId,
        itemIds: step.itemIds,
        filterTag: step.filterTag,
        from: 'today',
      })
    );
  };

  const handleDismissRemediation = async (step: PlaylistStep) => {
    const targetAtomId =
      step.atomId || (step.module === 'paraphrase' ? PARAPHRASE_BANK_REFLOW_ATOM_ID : '');
    if (!targetAtomId) return;
    await setAtomCooldown(
      targetAtomId,
      targetAtomId === PARAPHRASE_BANK_REFLOW_ATOM_ID ? 'vocab' : 'clinic',
      7
    );
    await refreshPlan(true);
    notify('已将该补漏项静音 7 天，不会打扰近期主线学习');
  };

  const handleCompleteActivePractice = async () => {
    if (activeFlowStepId) {
      await markFlowStepDone(activeFlowStepId);
      setActiveFlowStepId(null);
    } else if (route.top === 'practice') {
      await markFlowStepDone(buildFlowStepId(route.module));
    } else if (route.top === 'review' && route.section === 'due') {
      await markFlowStepDone(buildFlowStepId('fsrs'));
    }
    playMilestoneChord();
    const backHash =
      (route.top === 'practice' || route.top === 'clinic') &&
      (route.from === 'me' || route.from === 'review')
        ? '#/review/mistakes'
        : route.top === 'practice' && (route.from === 'ielts' || route.from === 'benchmark')
          ? buildBenchmarkHash(activeTrackId, 'overview')
          : route.top === 'practice' && route.from === 'foundation'
            ? '#/foundation/sentences'
            : route.top === 'clinic' && (route.from === 'ielts' || route.from === 'benchmark')
              ? buildBenchmarkHash(activeTrackId, route.ieltsSkill || 'overview')
              : route.top === 'clinic' && route.from === 'foundation'
                ? '#/foundation/grammar'
                : '#/today';
    navigateHash(backHash);
    notify('本项训练已完成！');
  };

  const hasExistingProgress = allDailyActivities.length > 0 || totalFsrsCardsCount > 0;
  const firstDaySuppression = useMemo(
    () => evaluateFirstDaySuppression(profile, hasExistingProgress),
    [hasExistingProgress, profile]
  );

  // Post-onboarding session tracking (new session unlocks install banner)
  useEffect(() => {
    if (!profile || !firstDaySuppression.isCompleted) return;
    try {
      if (sessionStorage.getItem(POST_ONBOARDING_SESSION_KEY) === '1') return;
      sessionStorage.setItem(POST_ONBOARDING_SESSION_KEY, '1');
      const currentOpens = profile.postOnboardingOpens ?? 1;
      void db.profile.update('singleton', {
        postOnboardingOpens: currentOpens + 1,
        ...(profile.onboardingStage === undefined
          ? { onboardingStage: 'done' as const, onboardingDone: true }
          : {}),
        updatedAt: nextMonotonicTimestamp(profile.updatedAt),
      });
    } catch {
      // Ignore
    }
  }, [firstDaySuppression.isCompleted, profile?.onboardingStage]);

  // V9 §2.1 Tab 2: Cloud-synced users within 7d NEVER trigger false backupOverdue;
  // only pure-offline unauthenticated active profiles > 14 days without local export trigger amber reminder
  const recentlyCloudSynced =
    cloudSnap.loggedIn &&
    Boolean(cloudSnap.lastSyncedAt) &&
    Date.now() - (cloudSnap.lastSyncedAt || 0) <= 7 * 86_400_000;

  const backupOverdue = Boolean(
    !recentlyCloudSynced &&
      !cloudSnap.loggedIn &&
      firstDaySuppression.allowBackupReminder &&
      profile &&
      !profile.backupReminderDisabled &&
      (allDailyActivities.length >= 1 || totalFsrsCardsCount >= 1) &&
      Date.now() - (profile.lastBackupExportedAt || 0) > 14 * 86_400_000
  );

  const isCloudAuthExpired = Boolean(
    syncState.lastError &&
      /401|UNAUTHORIZED|TOKEN_|凭证|过期|失效|重新登录/i.test(syncState.lastError)
  );
  const showMeAmberDot = isCloudAuthExpired || (!cloudSnap.loggedIn && backupOverdue);
  const meAmberDotTitle = isCloudAuthExpired
    ? '云端登录凭证已失效，请前往「我的 → 云端与 AI」重新登录'
    : '纯离线模式已超过 14 天未导出备份，建议前往「我的 → 云端与 AI」备份或登录同步';

  if (booting) {
    return (
      <div className="h-dvh bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex items-center justify-center p-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight">
            <Compass className="w-6 h-6 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
            <span>English Pilot</span>
          </div>
          <div className="text-sm text-[var(--ink-muted)]">正在加载英语底座与多标尺实战本地数据包...</div>
        </div>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="h-dvh bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 shadow-[var(--shadow-card)] space-y-3 text-xs">
          <div className="text-base font-semibold text-[var(--status-danger)]">资源加载遇到问题</div>
          <p className="text-[var(--ink-secondary)] leading-relaxed">{bootError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 min-h-[40px] rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  // Distraction-free V8 First-Day Experience before `onboardingStage === 'done'`
  if (profile && manifest && firstDaySuppression.showFirstDayFlow) {
    return (
      <Suspense
        fallback={
          <div className="min-h-dvh flex items-center justify-center bg-[var(--surface-canvas)] text-xs text-[var(--ink-muted)]">
            正在准备首日体验...
          </div>
        }
      >
        <FirstDayExperience
          profile={profile}
          manifest={manifest}
          onFinishedOnboarding={async () => {
            await refreshPlan(true, undefined, true);
            navigateHash('#/today');
          }}
          onNotify={notify}
        />
        {toastMsg && (
          <div className="fixed top-4 right-4 z-50 max-w-sm rounded-[10px] bg-[var(--ink-primary)] text-[var(--surface-canvas)] px-4 py-2.5 text-xs font-medium shadow-[var(--shadow-popover)]">
            {toastMsg}
          </div>
        )}
      </Suspense>
    );
  }

  const rawOriginTab =
    route.top === 'practice' || route.top === 'clinic'
      ? route.from || (route.top === 'clinic' ? 'foundation' : 'today')
      : route.top;
  const activeTopTab = rawOriginTab === 'ielts' ? 'benchmark' : rawOriginTab;
  const isImmersiveShell = route.top === 'practice' || route.top === 'clinic';

  const handleSelectThemeMode = (next: ThemeMode) => {
    setThemeMode(next);
    const meta = THEME_OPTIONS.find((o) => o.id === next) || THEME_OPTIONS[2];
    notify(`已切换外观主题：${meta.label}`);
  };

  const handleToggleSound = () => {
    const next = !soundOn;
    void db.profile.update('singleton', {
      soundEnabled: next,
      updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
    });
    notify(next ? '已开启交互音效' : '已关闭交互音效');
  };

  const handleCycleThemeMode = () => {
    const order: readonly ThemeMode[] = ['light', 'dark', 'system'];
    const idx = order.indexOf(themeMode);
    const next = order[(idx + 1) % order.length] || 'system';
    handleSelectThemeMode(next);
  };

  const handleQuickSwitchTrack = async (nextTrackId: BenchmarkTrackId) => {
    setTrackMenuOpen(false);
    if (nextTrackId === activeTrackId) return;
    const patch = buildDualAxisProfilePatch({
      current: profile,
      activeTrackId: nextTrackId,
    });
    await db.profile.update('singleton', patch);
    await refreshPlan(true, undefined, true);
    if (route.top === 'benchmark') {
      navigateHash(buildBenchmarkHash(nextTrackId, 'overview'));
    }
    notify(`已切换实战标尺：${getTrackDescriptor(nextTrackId).navLabelZh}`);
  };

  const activeTargetScoreRaw =
    hydratedProfile.enrolledTracks?.[activeTrackId]?.targetScoreLabel ||
    DEFAULT_TRACK_TARGET_SCORES[activeTrackId];
  const activeTrackPillText = `${TRACK_SHORT_LABELS[activeTrackId]} · ${formatTrackPillScore(
    activeTrackId,
    activeTargetScoreRaw
  )}`;
  const dueBadgeText = dueCount > 99 ? '99+' : String(dueCount);
  const currentThemeMeta = THEME_OPTIONS.find((o) => o.id === themeMode) || THEME_OPTIONS[2];
  const ThemeCycleIcon =
    themeMode === 'light' ? Sun : themeMode === 'dark' ? Moon : Monitor;

  return (
    <div className="h-dvh overflow-hidden bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex flex-col">
      {swUpdateAvailable && (
        <div className="bg-[var(--brand-primary)] text-[var(--brand-on-primary)] px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>新版本可用！题库或功能已更新（你的本地进度与录音不会受影响）</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const win = window as unknown as { __IELTS_APPLY_SW_UPDATE__?: () => Promise<void> };
                if (win.__IELTS_APPLY_SW_UPDATE__) void win.__IELTS_APPLY_SW_UPDATE__();
                else window.location.reload();
              }}
              className="px-3 py-1 rounded-[10px] bg-[var(--surface-card)] text-[var(--ink-primary)] font-medium hover:opacity-90 transition"
            >
              点击刷新升级
            </button>
            <button
              type="button"
              onClick={() => setSwUpdateAvailable(false)}
              className="px-2 py-1 rounded-[10px] font-medium opacity-85 hover:opacity-100 transition"
            >
              稍后
            </button>
          </div>
        </div>
      )}

      {!isImmersiveShell && firstDaySuppression.allowInstallBanner && (
        <Suspense fallback={null}>
          <IpadInstallBanner
            isTouchTablet={isTouchDevice}
            isStandalone={isStandalone}
            onNotify={notify}
            onDataRestored={() => void refreshPlan(true)}
          />
        </Suspense>
      )}

      {/* Top Desktop Header / Immersive Bar */}
      <header className="h-14 border-b border-[var(--border-hairline)] bg-[var(--surface-canvas)]/92 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
        {isImmersiveShell ? (
          <button
            type="button"
            onClick={() => navigateHash(resolveImmersiveBackHash(route, activeTrackId))}
            className="px-3 py-1.5 rounded-[10px] bg-[var(--surface-inset)] hover:opacity-90 text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>返回</span>
          </button>
        ) : (
          <div className="flex items-center gap-3 lg:gap-5 min-w-0">
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigateHash('#/today')}
                className="inline-flex items-center gap-2 font-semibold text-[15px] tracking-tight text-[var(--ink-primary)] shrink-0"
                title="English Pilot — 领航英语"
              >
                <Compass className="w-[18px] h-[18px] stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                <span>English Pilot</span>
              </button>

              {/* Dynamic Track Quick-Switcher Pill (§1.1) */}
              <div ref={trackMenuRef} className="relative">
                <button
                  type="button"
                  data-header-track-pill="true"
                  aria-haspopup="menu"
                  aria-expanded={trackMenuOpen}
                  onClick={() => setTrackMenuOpen((v) => !v)}
                  title={`当前实战标尺：${activeTrack.navLabelZh}（点击一键切换）`}
                  className="px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1 tabular-nums transition"
                >
                  <span>{activeTrackPillText}</span>
                  <ChevronDown className="w-3 h-3 stroke-[1.75] text-[var(--ink-muted)]" aria-hidden="true" />
                </button>

                {trackMenuPresence.mounted && (
                  <div
                    role="menu"
                    data-header-track-popover="true"
                    data-state={trackMenuPresence.shown ? 'open' : 'closed'}
                    className="absolute left-0 top-full mt-2 z-50 w-64 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-popover)] p-2 shadow-[var(--shadow-popover)] space-y-1"
                    style={{
                      opacity: trackMenuPresence.shown ? 1 : 0,
                      transform: trackMenuPresence.shown ? 'none' : 'translate3d(0,-4px,0) scale(0.96)',
                      transformOrigin: 'top left',
                      pointerEvents: trackMenuPresence.shown ? undefined : 'none',
                      transition:
                        'opacity 150ms cubic-bezier(0.22, 1, 0.36, 1), transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    {(() => {
                      const renderTrackOption = (tid: BenchmarkTrackId) => {
                        const desc = getTrackDescriptor(tid);
                        const scoreRaw =
                          hydratedProfile.enrolledTracks?.[tid]?.targetScoreLabel ||
                          DEFAULT_TRACK_TARGET_SCORES[tid];
                        const selected = tid === activeTrackId;
                        return (
                          <button
                            key={tid}
                            type="button"
                            role="menuitemradio"
                            aria-checked={selected}
                            data-header-track-option={tid}
                            onClick={() => void handleQuickSwitchTrack(tid)}
                            className={`w-full px-3 py-2 rounded-[10px] text-left text-xs font-medium flex items-center justify-between gap-2 transition ${
                              selected
                                ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                                : 'text-[var(--ink-primary)] hover:bg-[var(--surface-inset)]'
                            }`}
                          >
                            <span>{desc.navLabelZh}</span>
                            <span className="inline-flex items-center gap-1.5 text-[var(--ink-muted)] tabular-nums">
                              <span>目标 {formatTrackPillScore(tid, scoreRaw)}</span>
                              {selected && (
                                <Check
                                  className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]"
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          </button>
                        );
                      };
                      const labIds = TRACK_SWITCHER_ORDER.filter((t) => t !== 'ielts');
                      return (
                        <>
                          {renderTrackOption('ielts')}
                          <details
                            data-header-lab-tracks="true"
                            open={headerLabTracksOpen}
                            onToggle={(e) => setHeaderLabTracksOpen(e.currentTarget.open)}
                            className="group rounded-[10px] bg-[var(--surface-inset)]/60 px-1.5 py-1"
                          >
                            <summary className="cursor-pointer list-none px-1.5 py-1 flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-secondary)] select-none [&::-webkit-details-marker]:hidden">
                              <span>其他标尺预览</span>
                              <ChevronDown
                                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform group-open:rotate-180 shrink-0"
                                aria-hidden="true"
                              />
                            </summary>
                            <div className="pt-1 space-y-0.5">
                              {labIds.map((tid) => renderTrackOption(tid))}
                            </div>
                          </details>
                        </>
                      );
                    })()}
                    <div className="mt-1 px-2.5 py-2 rounded-[10px] bg-[var(--surface-inset)] text-xs leading-4 text-[var(--ink-muted)]">
                      词库与记忆进度跨标尺 100% 共享
                    </div>
                  </div>
                )}
              </div>
            </div>

            <nav data-desktop-top-nav="true" className="hidden md:flex items-center">
              <OpticalClipTabs
                variant="subtle-pill"
                tabRole={false}
                ariaLabel="主导航"
                value={activeTopTab as (typeof topDestinations)[number]['id']}
                onChange={(id) => {
                  const dest = topDestinations.find((d) => d.id === id);
                  if (dest) navigateHash(dest.hash);
                }}
                items={topDestinations.map((dest) => {
                  const Icon = dest.Icon;
                  return {
                    id: dest.id,
                    label: dest.label,
                    icon: <Icon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />,
                    tooltip: dest.hint,
                    dataAttrs: { 'data-top-nav-tab': dest.id },
                    suffix: ({ mirror }: { mirror: boolean }) => (
                      <>
                        {dest.id === 'review' && dueCount > 0 && (
                          <span
                            {...(mirror ? {} : { 'data-nav-due-badge': 'true' })}
                            className="px-1.5 py-0.5 rounded-full bg-[var(--brand-primary)] text-white text-[11px] leading-none font-medium tabular-nums"
                          >
                            {dueBadgeText}
                          </span>
                        )}
                        {dest.id === 'me' && showMeAmberDot && (
                          <span
                            {...(mirror ? {} : { 'data-nav-me-amber-dot': 'true', title: meAmberDotTitle })}
                            className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] shrink-0"
                          />
                        )}
                      </>
                    ),
                  };
                })}
              />
            </nav>
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span
            title={`连续坚持学习 ${liveStreakDays} 天`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium tabular-nums"
          >
            <Flame className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]" aria-hidden="true" />
            <span>{liveStreakDays}d</span>
          </span>

          {cloudSnap.loggedIn ? (
            <button
              type="button"
              data-header-cloud-pill="true"
              onClick={() => navigateHash(buildMeHash('account'))}
              title={
                !isOnline
                  ? '当前离线，学习记录已安全暂存本地，联网后自动同步'
                  : isCloudAuthExpired
                    ? meAmberDotTitle
                    : '云同步与官方 AI 已激活（点击管理云端账号与配额）'
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] hover:border-[var(--border-strong)] border border-transparent text-xs font-medium text-[var(--ink-secondary)] transition"
            >
              {!isOnline ? (
                <CloudOff className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]" aria-hidden="true" />
              ) : syncState.syncing ? (
                <RefreshCw className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] animate-spin" aria-hidden="true" />
              ) : (
                <Cloud className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]" aria-hidden="true" />
              )}
              <span>
                {!isOnline
                  ? '离线暂存'
                  : isCloudAuthExpired
                    ? '凭证待更新'
                    : '已同步'}
              </span>
              {isOnline && isCloudAuthExpired && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] shrink-0"
                  aria-hidden="true"
                />
              )}
            </button>
          ) : (
            <button
              type="button"
              data-header-cloud-pill="true"
              onClick={() => setQuickAuthOpen(true)}
              title="当前本地离线免费可用；点击原页登录即可免 Key 解锁官方 AI 与多端同步"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ai-accent)] text-xs font-medium transition"
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span className="hidden sm:inline">本地离线 · 登录享 AI</span>
              <span className="sm:hidden">登录享 AI</span>
            </button>
          )}

          <Tooltip
            content={`交互音效：${soundOn ? '已开启' : '已静音'}（点击切换）`}
            side="bottom"
          >
            <button
              type="button"
              data-header-sound-toggle="true"
              onClick={handleToggleSound}
              aria-pressed={soundOn}
              aria-label={`切换交互音效（当前：${soundOn ? '已开启' : '已静音'}）`}
              className="p-2 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition-colors"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              )}
            </button>
          </Tooltip>

          <Tooltip content={`外观主题：${currentThemeMeta.label}（点击切换）`} side="bottom">
            <button
              type="button"
              data-header-theme-toggle="true"
              onClick={handleCycleThemeMode}
              aria-label={`切换外观主题（当前：${currentThemeMeta.label}）`}
              className="p-2 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
            >
              <ThemeCycleIcon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </Tooltip>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto [scrollbar-gutter:stable] px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <RouteTransitionStage
          transitionKey={routeTransitionKey}
          kind={routeTransitionKind}
          className="w-full max-w-6xl mx-auto pb-20 md:pb-8"
        >
          <Suspense
            fallback={
              <div className="p-12 text-center text-xs text-[var(--ink-muted)]">正在加载学习模块...</div>
            }
          >
            {route.top === 'today' && (
              <FlowRunnerView
                plan={plan}
                profile={profile}
                streakDays={liveStreakDays}
                liveDueCount={dueCount}
                liveDueConceptCount={dueConceptCount}
                tomorrowDueCount={tomorrowDueCount}
                onStartStep={(step) => handleStartTodayStep(step)}
                onDismissRemediation={(step) => void handleDismissRemediation(step)}
                onGoFoundation={(tab) => navigateHash(tab ? `#/foundation/${tab}` : '#/foundation')}
                onGoIelts={() => navigateHash(buildBenchmarkHash(activeTrack.trackId, 'overview'))}
                onGoMe={(sec = 'overview') =>
                  navigateHash(
                    sec === 'deck'
                      ? buildReviewHash('due')
                      : sec === 'mistakes'
                        ? buildReviewHash('mistakes')
                        : buildMeHash('overview')
                  )
                }
                onRefreshL0Plan={() => void refreshPlan(true, undefined, true)}
                onOpenStageZero={(m) => setStageZeroModal({ open: true, mode: m })}
                onNotify={notify}
              />
            )}

            {route.top === 'foundation' && (
              <FoundationHubView
                tab={route.tab}
                studio={route.studio}
                course={route.course}
                sub={route.sub}
                lesson={route.lesson}
                unit={route.unit}
                stage={route.stage}
                ptab={route.ptab}
                from={route.from}
                activeActId={route.actId}
                pureEnglishMode={activeTrackId === 'general' || Boolean(profile?.pureEnglishMode)}
                onSelectTab={(t: FoundationTabId) => navigateHash(`#/foundation/${t}`)}
                onSelectCourse={(c: FoundationCourseId, opts) =>
                  navigateHash(buildFoundationCourseHash(c, opts))
                }
                onBackToShelf={() => navigateHash('#/foundation')}
                onBackToToday={() => navigateHash('#/today')}
                onOpenClinicAtom={(atomId) => navigateHash(buildClinicHash(atomId, 'foundation'))}
                onSelectFausaAct={(actId) =>
                  navigateHash(
                    actId
                      ? buildFoundationCourseHash('immersion', { sub: 'fausa', actId })
                      : buildFoundationCourseHash('immersion', { sub: 'fausa' })
                  )
                }
                onGoDeck={() => navigateHash(buildReviewHash('due'))}
                onNotify={notify}
              />
            )}

            {route.top === 'benchmark' && (
              <BenchmarkArenaHub
                trackId={route.trackId}
                skill={route.skill}
                drillId={route.drillId}
                unit={route.unit}
                stage={route.stage}
                profile={profile}
                useSoftKeyboard={useSoftKeyboard}
                externalKeyboardDetected={externalKeyboardDetected}
                onSelectTrack={async (nextTrackId) => {
                  const patch = buildDualAxisProfilePatch({
                    current: profile,
                    activeTrackId: nextTrackId,
                  });
                  await db.profile.update('singleton', patch);
                  await refreshPlan(true, undefined, true);
                  navigateHash(buildBenchmarkHash(nextTrackId, 'overview'));
                  notify(`已切换实战标尺：${getTrackDescriptor(nextTrackId).navLabelZh}`);
                }}
                onSelectSkill={(s: BenchmarkSkillTabId) =>
                  navigateHash(buildBenchmarkHash(route.trackId, s))
                }
                onOpenStageZero={(m) => setStageZeroModal({ open: true, mode: m })}
                onOpenCambridgeModal={() => setCambridgeOpen(true)}
                onOpenClinicAtom={(atomId, ieltsSkill) =>
                  navigateHash(
                    buildClinicHash(
                      atomId,
                      'ielts',
                      ieltsSkill ||
                        (route.skill !== 'translation' ? route.skill : 'overview')
                    )
                  )
                }
                onOpenFoundationCourse={(course) =>
                  navigateHash(buildFoundationCourseHash(course))
                }
                onNotify={notify}
              />
            )}

            {route.top === 'review' && (
              <ReviewHubView
                section={route.section}
                initialCardType={route.cardType}
                action={route.action}
                activeTrackId={activeTrackId}
                liveDueCount={dueCount}
                profile={profile}
                useSoftKeyboard={useSoftKeyboard}
                onSelectSection={(sec) => navigateHash(buildReviewHash(sec))}
                onClearAction={() =>
                  navigateHash(buildReviewHash(route.section, { from: route.from }))
                }
                onOpenCambridgeModal={() => setCambridgeOpen(true)}
                onGoVocabLadder={() => navigateHash('#/foundation/vocab')}
                onOpenClinicAtom={(atomId) => navigateHash(buildClinicHash(atomId, 'review'))}
                onOpenParaphraseBank={() => navigateHash('#/foundation/vocab?sub=paraphrase')}
                onAdvanceFlow={() => void handleCompleteActivePractice()}
                onPlanUpdated={() => void refreshPlan(true)}
                onNotify={notify}
              />
            )}

            {route.top === 'me' && (
              <MeHubView
                tab={route.tab}
                focus={route.focus}
                guideSection={route.section}
                onSelectTab={(nextTab: MeTabId) => navigateHash(buildMeHash(nextTab))}
                profile={profile}
                streakDays={liveStreakDays}
                themeMode={themeMode}
                onThemeModeChange={handleSelectThemeMode}
                soundOn={soundOn}
                onToggleSound={handleToggleSound}
                useSoftKeyboard={useSoftKeyboard}
                onToggleSoftKeyboard={() => {
                  const next = !useSoftKeyboard;
                  setUseSoftKeyboard(next);
                  notify(next ? '已开启内嵌防联想软键盘' : '已切换为实体键盘输入');
                }}
                backupOverdue={backupOverdue}
                onOpenStageZero={(m) => setStageZeroModal({ open: true, mode: m })}
                onPlanUpdated={() => void refreshPlan(true, undefined, true)}
                onNotify={notify}
              />
            )}

            {route.top === 'clinic' && (
              <AtomUnitPlayer
                atomId={route.atomId}
                useSoftKeyboard={useSoftKeyboard}
                accent={profile?.accent || 'en-GB'}
                onOpenDeck={({ mode, cardType }) => {
                  void refreshPlan(true);
                  navigateHash(buildDeckHash({ mode, cardType }));
                }}
                onExit={() => {
                  void refreshPlan(true);
                  navigateHash(resolveImmersiveBackHash(route, activeTrackId));
                }}
                onNotify={notify}
              />
            )}

            {route.top === 'practice' && route.module === 'listening' && (
              <ListeningView
                profile={profile}
                initialFilterTag={route.filterTag}
                initialItemIds={route.itemIds}
                useSoftKeyboard={useSoftKeyboard}
                onNotify={notify}
                onAdvanceFlow={() => void handleCompleteActivePractice()}
              />
            )}
            {route.top === 'practice' && route.module === 'reading' && (
              <ReadingView
                initialTrapFilter={route.filterTag}
                initialItemIds={route.itemIds}
                useSoftKeyboard={useSoftKeyboard}
                onNotify={notify}
                onAdvanceFlow={() => void handleCompleteActivePractice()}
              />
            )}
            {route.top === 'practice' && route.module === 'writing' && (
              <WritingView
                initialTaskType={
                  route.filterTag === 'task1' || route.filterTag === 'task2'
                    ? route.filterTag
                    : undefined
                }
                initialMode={route.writingMode}
                onNotify={notify}
                onCompleteFlow={() => void handleCompleteActivePractice()}
              />
            )}
            {route.top === 'practice' && route.module === 'speaking' && (
              <SpeakingView
                onNotify={notify}
                onCompleteFlow={() => void handleCompleteActivePractice()}
              />
            )}
            {route.top === 'practice' && route.module === 'paraphrase' && (
              <ParaphraseReflexView onNotify={notify} />
            )}
            {route.top === 'practice' && route.module === 'sentences100' && (
              <HundredSentencesView
                initialAtomId={route.filterTag}
                onOpenSpineLesson={(lessonId) =>
                  navigateHash(buildFoundationCourseHash('grammar', { sub: 'spine', lesson: lessonId, from: route.from }))
                }
                onNotify={notify}
                onPlanUpdated={() => void refreshPlan(true)}
              />
            )}
          </Suspense>
        </RouteTransitionStage>
      </main>

      {/* Mobile Bottom Symmetric 5-Tab Bar */}
      {!isImmersiveShell && (
        <nav
          data-mobile-bottom-nav="true"
          className="md:hidden h-14 pb-[env(safe-area-inset-bottom)] box-content border-t border-[var(--border-hairline)] bg-[var(--surface-canvas)]/95 backdrop-blur-md grid grid-cols-5 shrink-0"
        >
          {topDestinations.map((dest) => {
            const active = activeTopTab === dest.id;
            const Icon = dest.Icon;
            return (
              <button
                key={dest.id}
                type="button"
                data-mobile-nav-tab={dest.id}
                aria-current={active ? 'page' : undefined}
                onClick={() => navigateHash(dest.hash)}
                className={`relative select-none flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium transition-colors ${
                  active ? 'text-[var(--brand-text)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                <span className="relative inline-flex items-center justify-center">
                  <Icon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  {dest.id === 'review' && dueCount > 0 && (
                    <span
                      data-nav-due-badge="true"
                      className="absolute -top-1.5 -right-4 px-1 min-w-[16px] h-4 inline-flex items-center justify-center rounded-full bg-[var(--brand-primary)] text-white text-[10px] leading-none font-medium tabular-nums"
                    >
                      {dueBadgeText}
                    </span>
                  )}
                  {dest.id === 'me' && showMeAmberDot && (
                    <span
                      data-nav-me-amber-dot="true"
                      className="absolute -top-0.5 -right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--status-warning)]"
                      title={meAmberDotTitle}
                    />
                  )}
                </span>
                <span>{dest.mobileLabel}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Global Word Lookup Layer */}
      <Suspense fallback={null}>
        <GlobalWordLookupLayer accent={profile?.accent || 'en-GB'} onNotify={notify} />
      </Suspense>

      {/* In-Place Zero-Navigation Quick Cloud Auth Sheet */}
      {quickAuthMounted && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={notify}
          />
        </Suspense>
      )}

      {/* Modals */}
      {stageZeroMounted && manifest && (
        <Suspense fallback={null}>
          <StageZeroAndCatModal
            open={stageZeroModal.open}
            initialMode={stageZeroModal.mode}
            pureEnglishMode={activeTrackId === 'general' || Boolean(profile?.pureEnglishMode)}
            manifest={manifest}
            onClose={() => setStageZeroModal((s) => ({ ...s, open: false }))}
            onApplyCatProfile={handleApplyCatProfile}
          />
        </Suspense>
      )}

      {cambridgeMounted && (
        <Suspense fallback={null}>
          <ExamReflowModal
            open={cambridgeOpen}
            activeTrackId={route.top === 'benchmark' ? route.trackId : activeTrackId}
            onClose={() => setCambridgeOpen(false)}
            onSuccess={(msg) => {
              notify(msg);
              void refreshPlan(true);
            }}
          />
        </Suspense>
      )}

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={
          toastPresence.mounted
            ? 'fixed top-16 right-4 z-50 max-w-sm rounded-[10px] bg-[var(--ink-primary)] text-[var(--surface-canvas)] px-4 py-2.5 text-xs font-medium shadow-[var(--shadow-popover)] pointer-events-none'
            : 'sr-only pointer-events-none'
        }
        style={
          toastPresence.mounted
            ? {
                opacity: toastPresence.shown ? 1 : 0,
                transform: toastPresence.shown
                  ? 'translate3d(0,0,0) scale(1)'
                  : 'translate3d(0,-6px,0) scale(0.97)',
                transition: `opacity 180ms ${FLUID_EASE}, transform 180ms ${FLUID_EASE}`,
              }
            : undefined
        }
      >
        {toastPresence.mounted ? (toastMsg ?? lastToastRef.current) : ''}
      </div>
    </div>
  );
};
