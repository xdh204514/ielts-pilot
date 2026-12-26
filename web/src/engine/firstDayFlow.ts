import type { OnboardingStage, UserProfileRecord } from '../types/pack';

export const POST_ONBOARDING_SESSION_KEY = 'ielts_v8_post_onboarding_open_counted';

export function resolveEffectiveOnboardingStage(
  profile?: Pick<UserProfileRecord, 'onboardingStage' | 'onboardingDone'>,
  hasExistingProgress = false
): OnboardingStage {
  if (!profile) return 'welcome';
  if (profile.onboardingStage) return profile.onboardingStage;
  if (profile.onboardingDone || hasExistingProgress) return 'done';
  return 'welcome';
}

export interface FirstDaySuppressionState {
  stage: OnboardingStage;
  isCompleted: boolean;
  showFirstDayFlow: boolean;
  allowInstallBanner: boolean;
  allowBackupReminder: boolean;
}

/**
 * V8 First-Day Suppression Guardrails (Guardrails §2.2 & §3.4):
 *  - Before `onboardingStage === 'done'`: NEVER show iPad install banner or backup reminder.
 *  - On completion (or skip): `postOnboardingOpens: 0` + sessionStorage mark;
 *    only a NEW session increments it to >= 1, unlocking install banner.
 */
export function evaluateFirstDaySuppression(
  profile?: Pick<UserProfileRecord, 'onboardingStage' | 'onboardingDone' | 'postOnboardingOpens'>,
  hasExistingProgress = false
): FirstDaySuppressionState {
  const stage = resolveEffectiveOnboardingStage(profile, hasExistingProgress);
  const isCompleted = stage === 'done';
  const opensAfterDone = profile?.postOnboardingOpens ?? (isCompleted ? 1 : 0);

  return {
    stage,
    isCompleted,
    showFirstDayFlow: Boolean(profile && !isCompleted),
    allowInstallBanner: isCompleted && opensAfterDone >= 1,
    allowBackupReminder: isCompleted,
  };
}

export function isWithinFirstDayTomorrowPreviewWindow(
  profile?: Pick<UserProfileRecord, 'onboardingStage' | 'onboardingDone' | 'firstDayCompletedAt'>,
  nowMs = Date.now()
): boolean {
  if (!profile) return false;
  if (resolveEffectiveOnboardingStage(profile) !== 'done') return false;
  if (!profile.firstDayCompletedAt) return false;
  const elapsed = nowMs - profile.firstDayCompletedAt;
  return elapsed >= 0 && elapsed <= 24 * 3600 * 1000;
}

export function getEndOfTomorrowTimestamp(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2, 0, 0, 0, 0).getTime() - 1;
}
