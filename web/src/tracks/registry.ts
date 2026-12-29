import { registerErrorTagAtomMapper } from '../db/atomStore';
import type {
  BaseCefrLevel,
  BenchmarkTrackId,
  TrackEnrollment,
  UserProfileRecord,
} from '../types/pack';
import type { TargetLevelV8 } from '../types/v8';
import { cet4Track } from './cet4Track';
import { cet6Track } from './cet6Track';
import { generalTrack } from './generalTrack';
import { ieltsTrack } from './ieltsTrack';
import type { SkillSlotId, TrackDescriptor, TrackRubricId, TrackSkillSpec } from './types';

export type { SkillSlotId, TrackDescriptor, TrackRubricId, TrackSkillSpec };
export { cet4Track, cet6Track, generalTrack, ieltsTrack };

export const ALL_TRACK_DESCRIPTORS: ReadonlyArray<TrackDescriptor> = [
  generalTrack,
  ieltsTrack,
  cet4Track,
  cet6Track,
];

export const TRACK_REGISTRY: Readonly<Record<BenchmarkTrackId, TrackDescriptor>> = {
  general: generalTrack,
  ielts: ieltsTrack,
  cet4: cet4Track,
  cet6: cet6Track,
};

export const DEFAULT_TRACK_TARGET_SCORES: Readonly<Record<BenchmarkTrackId, string>> = {
  general: 'B2',
  ielts: '6.5',
  cet4: '425',
  cet6: '425',
};

export const TRACK_TARGET_SCORE_OPTIONS: Readonly<
  Record<BenchmarkTrackId, ReadonlyArray<{ value: string; label: string; desc: string }>>
> = {
  general: [
    { value: 'B1', label: '实用进阶 (B1)', desc: '高频生活沟通 + 常见邮件与听力捕捉' },
    { value: 'B2', label: '职场流利 (B2)', desc: '跨部门邮件会议 + 外刊精读与清晰汇报' },
    { value: 'C1', label: '原版精通 (C1)', desc: '深度外刊原著 + 高阶语域与精准表达' },
  ],
  ielts: [
    { value: '5.5', label: '基础恢复 (~5.5)', desc: '高频词复习 + 易错点纠错 + 情景对话' },
    { value: '6.5', label: '雅思目标 (6.5~7.0)', desc: '核心 5,000 词 + 听说读写四科实战' },
    { value: '7.5', label: '高分精通 (7.5+)', desc: '全三阶词表 + 长篇限时与深度输出' },
  ],
  cet4: [
    { value: '425', label: '稳过及格线 (425+)', desc: '四级 4,500 核心词 + 听读保分与基础翻译' },
    { value: '500', label: '优良进阶 (500+)', desc: '15 选 10 词性快判 + 仔细阅读与段落翻译' },
    { value: '550', label: '高分冲刺 (550+)', desc: '全题型高正确率 + 高分句式升级' },
  ],
  cet6: [
    { value: '425', label: '稳过及格线 (425+)', desc: '六级 6,000 词纲 + 讲座听力与长篇匹配' },
    { value: '500', label: '优良进阶 (500+)', desc: '学术深度阅读 + 议论文与历史文化翻译' },
    { value: '550', label: '高分冲刺 (550+)', desc: '高密度同义替换 + 复杂句式与精准语域' },
  ],
};

export function isValidBenchmarkTrackId(raw: string | undefined | null): raw is BenchmarkTrackId {
  return raw === 'general' || raw === 'ielts' || raw === 'cet4' || raw === 'cet6';
}

export function getTrackDescriptor(trackId?: BenchmarkTrackId | string | null): TrackDescriptor {
  if (isValidBenchmarkTrackId(trackId)) {
    return TRACK_REGISTRY[trackId];
  }
  return ieltsTrack;
}

/**
 * Resolves error tags across a specific track (or across all tracks as fallback)
 * into deduplicated L2 shared foundation/clinic atomIds.
 */
export function mapTrackErrorToFoundationAtoms(
  errorTag: string,
  trackId?: BenchmarkTrackId
): string[] {
  const primary = getTrackDescriptor(trackId).mapErrorToFoundationAtoms(errorTag);
  if (primary.length > 0) return Array.from(new Set(primary));
  const prefix = errorTag.includes(':') ? errorTag.split(':')[0] : '';
  if (isValidBenchmarkTrackId(prefix)) {
    return Array.from(new Set(TRACK_REGISTRY[prefix].mapErrorToFoundationAtoms(errorTag)));
  }
  return [];
}

registerErrorTagAtomMapper(mapTrackErrorToFoundationAtoms);

export function inferLegacyTargetLevelFromTrackScore(
  trackId: BenchmarkTrackId,
  targetScoreLabel: string,
  baseCefr?: BaseCefrLevel
): TargetLevelV8 {
  const clean = (targetScoreLabel || '').trim().toUpperCase();
  if (trackId === 'ielts') {
    const n = Number.parseFloat(clean.replace(/^BAND\s+/i, ''));
    if (Number.isFinite(n)) {
      if (n <= 5.5) return 'rehab_55';
      if (n >= 7.5) return 'mastery_75_plus';
      return 'ielts_65_70';
    }
  } else if (trackId === 'cet4') {
    const n = Number.parseInt(clean.replace(/\D+/g, ''), 10);
    if (Number.isFinite(n)) {
      if (n <= 450) return 'rehab_55';
      if (n >= 550) return 'mastery_75_plus';
      return 'ielts_65_70';
    }
  } else if (trackId === 'cet6') {
    const n = Number.parseInt(clean.replace(/\D+/g, ''), 10);
    if (Number.isFinite(n)) {
      if (n >= 520) return 'mastery_75_plus';
      return 'ielts_65_70';
    }
  } else if (trackId === 'general') {
    if (clean.includes('A2') || clean.includes('B1') || baseCefr === 'Pre-A2' || baseCefr === 'A2') {
      return 'rehab_55';
    }
    if (clean.includes('C1') || baseCefr === 'C1') {
      return 'mastery_75_plus';
    }
    return 'ielts_65_70';
  }
  return 'ielts_65_70';
}

/**
 * Computes a consistent dual-axis + legacy-synced profile patch whenever `activeTrackId`,
 * `baseCefr`, `targetScoreLabel`, or `examDate` is updated in Onboarding or Settings.
 */
export function buildDualAxisProfilePatch(params: {
  current?: Partial<UserProfileRecord>;
  activeTrackId?: BenchmarkTrackId;
  baseCefr?: BaseCefrLevel;
  targetScoreLabel?: string;
  examDate?: string;
  nowMs?: number;
}): Partial<UserProfileRecord> {
  const nowMs = params.nowMs ?? Date.now();
  const prevUpdated = params.current?.updatedAt ?? 0;
  const updatedAt = Math.max(nowMs, prevUpdated + 1);

  const activeTrackId: BenchmarkTrackId =
    params.activeTrackId ||
    params.current?.activeTrackId ||
    (params.current?.pureEnglishMode ? 'general' : 'ielts');

  const track = getTrackDescriptor(activeTrackId);
  const baseCefr: BaseCefrLevel = params.baseCefr || params.current?.baseCefr || 'B1';
  const prevEnrolled = params.current?.enrolledTracks || {};
  const existingForTrack = prevEnrolled[activeTrackId];

  const targetScoreLabel =
    params.targetScoreLabel ||
    existingForTrack?.targetScoreLabel ||
    DEFAULT_TRACK_TARGET_SCORES[activeTrackId];

  const rawExamDate =
    params.examDate !== undefined
      ? params.examDate.trim() || undefined
      : existingForTrack?.examDate ?? params.current?.examDate;
  const effectiveExamDate = track.hasExamCountdown ? rawExamDate : undefined;

  const nextEnrollment: TrackEnrollment = {
    trackId: activeTrackId,
    targetScoreLabel,
    ...(effectiveExamDate ? { examDate: effectiveExamDate } : {}),
    updatedAt,
  };

  const enrolledTracks: Partial<Record<BenchmarkTrackId, TrackEnrollment>> = {
    ...prevEnrolled,
    [activeTrackId]: nextEnrollment,
  };

  const pureEnglishMode = activeTrackId === 'general';
  const targetLevel = inferLegacyTargetLevelFromTrackScore(
    activeTrackId,
    targetScoreLabel,
    baseCefr
  );

  return {
    activeTrackId,
    baseCefr,
    enrolledTracks,
    pureEnglishMode,
    targetLevel,
    examDate: effectiveExamDate,
    updatedAt,
  };
}
