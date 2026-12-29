import type {
  BenchmarkTrackId,
  DailyActivityRecord,
  FsrsCardRecord,
  UserProfileRecord,
} from '../types/pack';
import type { AtomProgressRecord, TimeMachineSnapshotRecord } from '../types/v8';
import { FSRS_MASTERED_STABILITY_DAYS } from '../db/fsrsStore';
import { hydrateProfileV9Defaults } from '../db/schema';
import { getTrackDescriptor } from '../tracks/registry';
import { getCatProfileCefrLabel } from './catPlacementEngine';

export interface MonthlyTimeMachineComparison {
  snapshotCount: number;
  comparedMode?: 'writing' | 'speaking';
  earliestLabel?: string;
  latestLabel?: string;
  latestB2C1Pct?: number;
  b2c1DeltaPct?: number;
  latestTtr?: number;
  ttrDelta?: number;
  latestRootTtr?: number;
  rootTtrDelta?: number;
  latestCollocHits?: number;
  collocDelta?: number;
}

export interface MonthlyReviewSummary {
  yearMonth: string; // e.g. '2026-12'
  monthLabel: string; // e.g. '2026 年 12 月'
  generatedDate: string;
  trackId: BenchmarkTrackId;
  brandBadge: string;
  footerTagline: string;
  footerSlug: string;
  streakDays: number;
  activeDaysInMonth: number;
  monthlyReviews: number;
  monthlyListening: number;
  monthlyReading: number;
  monthlyOutput: number;
  /** Strictly separated per ADR-05: FSRS mastered (stability >= 21d) vs screened_known */
  masteredFsrsCount: number;
  totalFsrsCards: number;
  screenedKnownCount: number;
  masteredAtomsCount: number;
  exemptAtomsCount: number;
  passportEncountersTotal: number;
  mySentencesCount: number;
  estimatedBand: string;
  targetLabel: string;
  timeMachine: MonthlyTimeMachineComparison;
}

const TARGET_LABELS: Record<string, string> = {
  rehab_55: '基础恢复 · 5.5 目标',
  ielts_65_70: '雅思目标 · 6.5~7.0',
  mastery_75_plus: '高分精通 · 7.5+ / 原版自由',
};

function formatShortDate(ts: number): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function buildMonthlyReviewSummary(params: {
  yearMonth?: string;
  streakDays: number;
  profile?: UserProfileRecord;
  activityRows: readonly DailyActivityRecord[];
  fsrsCards: readonly FsrsCardRecord[];
  atomRows: readonly AtomProgressRecord[];
  screenedKnownCount: number;
  timeMachineSnapshots: readonly TimeMachineSnapshotRecord[];
  now?: Date;
}): MonthlyReviewSummary {
  const now = params.now ?? new Date();
  const ym =
    params.yearMonth ||
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [yStr, mStr] = ym.split('-');
  const monthLabel = `${yStr} 年 ${Number(mStr)} 月`;

  let activeDaysInMonth = 0;
  let monthlyReviews = 0;
  let monthlyListening = 0;
  let monthlyReading = 0;
  let monthlyOutput = 0;

  for (const row of params.activityRows) {
    if (!row.dayKey.startsWith(`${ym}-`)) continue;
    const total =
      (row.reviewsCount || 0) +
      (row.listeningCount || 0) +
      (row.readingCount || 0) +
      (row.outputCount || 0);
    if (total > 0) activeDaysInMonth++;
    monthlyReviews += row.reviewsCount || 0;
    monthlyListening += row.listeningCount || 0;
    monthlyReading += row.readingCount || 0;
    monthlyOutput += row.outputCount || 0;
  }

  let masteredFsrsCount = 0;
  let passportEncountersTotal = 0;
  let mySentencesCount = 0;
  for (const c of params.fsrsCards) {
    if (c.reps > 0 && c.stability >= FSRS_MASTERED_STABILITY_DAYS) {
      masteredFsrsCount++;
    }
    passportEncountersTotal += c.snapshot.encounters?.length || 0;
    if (c.snapshot.mySentence && c.snapshot.mySentence.trim()) {
      mySentencesCount++;
    }
  }

  let masteredAtomsCount = 0;
  let exemptAtomsCount = 0;
  for (const a of params.atomRows) {
    if (a.status === 'mastered') masteredAtomsCount++;
    else if (a.status === 'exempt_by_cat') exemptAtomsCount++;
  }

  const sortedSnaps = [...params.timeMachineSnapshots].sort((a, b) => a.createdAt - b.createdAt);
  const writingSnaps = sortedSnaps.filter((s) => s.mode === 'writing');
  const speakingSnaps = sortedSnaps.filter((s) => s.mode === 'speaking');

  // Strictly compare snapshots of the SAME mode (writing vs writing, speaking vs speaking)
  const sameModePairPool =
    writingSnaps.length >= 2 && speakingSnaps.length >= 2
      ? writingSnaps[writingSnaps.length - 1].createdAt >=
        speakingSnaps[speakingSnaps.length - 1].createdAt
        ? writingSnaps
        : speakingSnaps
      : writingSnaps.length >= 2
        ? writingSnaps
        : speakingSnaps.length >= 2
          ? speakingSnaps
          : null;

  let timeMachine: MonthlyTimeMachineComparison = { snapshotCount: sortedSnaps.length };
  if (sameModePairPool && sameModePairPool.length >= 2) {
    const first = sameModePairPool[0];
    const latest = sameModePairPool[sameModePairPool.length - 1];
    const firstB2 = Math.round((first.metrics.b2c1Ratio || 0) * 100);
    const latestB2 = Math.round((latest.metrics.b2c1Ratio || 0) * 100);
    timeMachine = {
      snapshotCount: sortedSnaps.length,
      comparedMode: latest.mode,
      earliestLabel: formatShortDate(first.createdAt),
      latestLabel: formatShortDate(latest.createdAt),
      latestB2C1Pct: latestB2,
      b2c1DeltaPct: latestB2 - firstB2,
      latestTtr: Number((latest.metrics.ttr || 0).toFixed(2)),
      ttrDelta: Number(((latest.metrics.ttr || 0) - (first.metrics.ttr || 0)).toFixed(2)),
      latestRootTtr: Number((latest.metrics.rootTtr || 0).toFixed(2)),
      rootTtrDelta: Number(
        ((latest.metrics.rootTtr || 0) - (first.metrics.rootTtr || 0)).toFixed(2)
      ),
      latestCollocHits: latest.metrics.targetCollocHits || 0,
      collocDelta: (latest.metrics.targetCollocHits || 0) - (first.metrics.targetCollocHits || 0),
    };
  } else if (sortedSnaps.length >= 1) {
    const latest = sortedSnaps[sortedSnaps.length - 1];
    timeMachine = {
      snapshotCount: sortedSnaps.length,
      comparedMode: latest.mode,
      earliestLabel: formatShortDate(latest.createdAt),
      latestLabel: formatShortDate(latest.createdAt),
      latestB2C1Pct: Math.round((latest.metrics.b2c1Ratio || 0) * 100),
      latestTtr: Number((latest.metrics.ttr || 0).toFixed(2)),
      latestRootTtr: Number((latest.metrics.rootTtr || 0).toFixed(2)),
      latestCollocHits: latest.metrics.targetCollocHits || 0,
    };
  }

  const hydrated = hydrateProfileV9Defaults(params.profile);
  const trackId: BenchmarkTrackId =
    hydrated.activeTrackId || (params.profile?.pureEnglishMode ? 'general' : 'ielts');
  const track = getTrackDescriptor(trackId);
  const enrolledScore = hydrated.enrolledTracks?.[trackId]?.targetScoreLabel;

  let brandBadge = 'IELTS PILOT V9';
  let footerTagline = '基于本地离线真实学习数据生成 · 英语基础 × 雅思实战';
  let footerSlug = 'ielts-pilot';
  let estimatedBand = params.profile?.catProfile?.estimatedBand || '未定级';
  let targetLabel =
    TARGET_LABELS[params.profile?.targetLevel || 'ielts_65_70'] ||
    `雅思目标 · ${track.formatTargetScore(enrolledScore || '6.5')}`;

  if (trackId === 'general') {
    brandBadge = 'ENGLISH PILOT V9';
    footerTagline = '基于本地离线真实学习数据生成 · 英语基础 × 综合实战';
    footerSlug = 'english-pilot';
    estimatedBand =
      params.profile?.catProfile?.mode === 'cat_assessed'
        ? `CEFR ${getCatProfileCefrLabel(params.profile.catProfile, true)}`
        : `底座 ${hydrated.baseCefr || 'B1'}`;
    targetLabel = `综合实战 · ${track.formatTargetScore(enrolledScore || hydrated.baseCefr || 'B2')}`;
  } else if (trackId === 'cet4') {
    brandBadge = 'ENGLISH PILOT · CET-4';
    footerTagline = '基于本地离线真实学习数据生成 · 英语基础 × 四级实战';
    footerSlug = 'cet4-pilot';
    estimatedBand =
      params.profile?.catProfile?.mode === 'cat_assessed'
        ? `CEFR ${getCatProfileCefrLabel(params.profile.catProfile, false)}`
        : '未定级';
    targetLabel = `四级目标 · ${track.formatTargetScore(enrolledScore || '425')}`;
  } else if (trackId === 'cet6') {
    brandBadge = 'ENGLISH PILOT · CET-6';
    footerTagline = '基于本地离线真实学习数据生成 · 英语基础 × 六级实战';
    footerSlug = 'cet6-pilot';
    estimatedBand =
      params.profile?.catProfile?.mode === 'cat_assessed'
        ? `CEFR ${getCatProfileCefrLabel(params.profile.catProfile, false)}`
        : '未定级';
    targetLabel = `六级目标 · ${track.formatTargetScore(enrolledScore || '425')}`;
  }

  return {
    yearMonth: ym,
    monthLabel,
    generatedDate: formatShortDate(now.getTime()),
    trackId,
    brandBadge,
    footerTagline,
    footerSlug,
    streakDays: params.streakDays,
    activeDaysInMonth,
    monthlyReviews,
    monthlyListening,
    monthlyReading,
    monthlyOutput,
    masteredFsrsCount,
    totalFsrsCards: params.fsrsCards.length,
    screenedKnownCount: params.screenedKnownCount,
    masteredAtomsCount,
    exemptAtomsCount,
    passportEncountersTotal,
    mySentencesCount,
    estimatedBand,
    targetLabel,
    timeMachine,
  };
}

function escXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtSigned(n: number, suffix = ''): string {
  if (n > 0) return `+${n}${suffix}`;
  return `${n}${suffix}`;
}

/**
 * Generates a crisp, self-contained 900x1120 SVG card (zero external assets/fonts)
 * for instant preview and lossless local PNG/SVG export.
 */
export function renderMonthlyReviewCardSvg(s: MonthlyReviewSummary): string {
  const hasSameModeDelta = s.timeMachine.b2c1DeltaPct !== undefined;
  const modeZh = s.timeMachine.comparedMode === 'speaking' ? '裸说' : '裸写';
  const tmLine1 = hasSameModeDelta
    ? `${modeZh}对比：${s.timeMachine.earliestLabel} → ${s.timeMachine.latestLabel}（共 ${s.timeMachine.snapshotCount} 次自测）`
    : s.timeMachine.snapshotCount >= 1
      ? `已建立${modeZh}基线快照：${s.timeMachine.latestLabel}（同模式再做 1 次即可对比曲线）`
      : '尚未记录阶段对比自测（可在能力总览页花 10 分钟建档）';

  const rootTtrVal = s.timeMachine.latestRootTtr ?? s.timeMachine.latestTtr ?? 0;
  const rootTtrDiff = s.timeMachine.rootTtrDelta ?? s.timeMachine.ttrDelta ?? 0;
  const tmLine2 = hasSameModeDelta
    ? `高阶词占比 ${s.timeMachine.latestB2C1Pct}% (${fmtSigned(s.timeMachine.b2c1DeltaPct || 0, '%')}) · Root-TTR ${rootTtrVal} (${fmtSigned(rootTtrDiff)}) · 搭配命中 ${s.timeMachine.latestCollocHits} (${fmtSigned(s.timeMachine.collocDelta || 0)})`
    : s.timeMachine.snapshotCount >= 1
      ? `基线指标：高阶词占比 ${s.timeMachine.latestB2C1Pct}% · Root-TTR ${rootTtrVal} · 搭配命中 ${s.timeMachine.latestCollocHits}`
      : '纯本地确定性客观指标，零 AI 主观打分';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1120" viewBox="0 0 900 1120">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#10b981"/>
    </linearGradient>
  </defs>
  <rect width="900" height="1120" rx="36" fill="url(#bgGrad)"/>
  <rect x="32" y="32" width="836" height="1056" rx="28" fill="none" stroke="#334155" stroke-width="2"/>

  <!-- Top Brand Header -->
  <rect x="64" y="68" width="220" height="36" rx="18" fill="#1d4ed8" fill-opacity="0.28" stroke="#3b82f6" stroke-width="1"/>
  <text x="174" y="92" text-anchor="middle" fill="#93c5fd" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', sans-serif" font-size="15" font-weight="700">${escXml(s.brandBadge || 'ENGLISH PILOT V9')}</text>
  <text x="836" y="92" text-anchor="end" fill="#94a3b8" font-family="ui-monospace, SFMono-Regular, monospace" font-size="15">${escXml(s.generatedDate)}</text>

  <text x="64" y="160" fill="#f8fafc" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', sans-serif" font-size="42" font-weight="800">${escXml(s.monthLabel)} · 英语成长复盘</text>
  <text x="64" y="198" fill="#94a3b8" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', sans-serif" font-size="20">目标档位：${escXml(s.targetLabel)} ｜ 水平评估：${escXml(s.estimatedBand)}</text>
  <rect x="64" y="220" width="772" height="4" rx="2" fill="url(#accentGrad)"/>

  <!-- Row 1: Streak & Active Days -->
  <rect x="64" y="252" width="372" height="152" rx="22" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
  <text x="92" y="294" fill="#94a3b8" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="600">连续坚持 / 本月活跃</text>
  <text x="92" y="356" fill="#fbbf24" font-family="ui-monospace, SFMono-Regular, monospace" font-size="48" font-weight="800">${s.streakDays} 天</text>
  <text x="92" y="388" fill="#cbd5e1" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="16">本月打卡活跃 ${s.activeDaysInMonth} 天</text>

  <rect x="464" y="252" width="372" height="152" rx="22" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
  <text x="492" y="294" fill="#94a3b8" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="600">本月复习打卡次数</text>
  <text x="492" y="356" fill="#38bdf8" font-family="ui-monospace, SFMono-Regular, monospace" font-size="48" font-weight="800">${s.monthlyReviews}</text>
  <text x="492" y="388" fill="#cbd5e1" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="16">听 ${s.monthlyListening} · 读 ${s.monthlyReading} · 输出 ${s.monthlyOutput}</text>

  <!-- Row 2: Strictly Separated Vocab Reservoir (ADR-05) -->
  <rect x="64" y="428" width="372" height="164" rx="22" fill="#1e293b" stroke="#10b981" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="92" y="470" fill="#6ee7b7" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="700">已牢记词卡 (稳固 ≥ 21天)</text>
  <text x="92" y="534" fill="#34d399" font-family="ui-monospace, SFMono-Regular, monospace" font-size="48" font-weight="800">${s.masteredFsrsCount}</text>
  <text x="92" y="568" fill="#cbd5e1" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="16">复习本共 ${s.totalFsrsCards} 张（与筛过熟词分开统计）</text>

  <rect x="464" y="428" width="372" height="164" rx="22" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
  <text x="492" y="470" fill="#94a3b8" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="600">已筛过熟词（独立统计）</text>
  <text x="492" y="534" fill="#e2e8f0" font-family="ui-monospace, SFMono-Regular, monospace" font-size="48" font-weight="800">${s.screenedKnownCount}</text>
  <text x="492" y="568" fill="#cbd5e1" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="16">跳过原本就认识的词，不虚增牢记率</text>

  <!-- Row 3: Clinic Mastery & Word Passport -->
  <rect x="64" y="616" width="372" height="148" rx="22" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
  <text x="92" y="658" fill="#a5b4fc" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="700">发音、拼写与语法进度</text>
  <text x="92" y="716" fill="#818cf8" font-family="ui-monospace, SFMono-Regular, monospace" font-size="42" font-weight="800">${s.masteredAtomsCount + s.exemptAtomsCount} 项</text>
  <text x="92" y="746" fill="#cbd5e1" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="15">已完成 ${s.masteredAtomsCount} 项 · 测试达标 ${s.exemptAtomsCount} 项</text>

  <rect x="464" y="616" width="372" height="148" rx="22" fill="#1e293b" stroke="#334155" stroke-width="1.5"/>
  <text x="492" y="658" fill="#93c5fd" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="700">例句记录 &amp; 自造例句</text>
  <text x="492" y="716" fill="#60a5fa" font-family="ui-monospace, SFMono-Regular, monospace" font-size="42" font-weight="800">${s.passportEncountersTotal} 语境</text>
  <text x="492" y="746" fill="#cbd5e1" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="15">跨模块偶遇沉淀 · 自造例句 ${s.mySentencesCount} 句</text>

  <!-- Row 4: English Time Machine Snapshot Comparison -->
  <rect x="64" y="788" width="772" height="172" rx="22" fill="#0f172a" stroke="#3b82f6" stroke-opacity="0.55" stroke-width="1.5"/>
  <text x="92" y="832" fill="#60a5fa" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="20" font-weight="800">⏳ 阶段进步对比 · 独立自测记录</text>
  <text x="92" y="876" fill="#e2e8f0" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="18" font-weight="600">${escXml(tmLine1)}</text>
  <text x="92" y="920" fill="#94a3b8" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="16">${escXml(tmLine2)}</text>

  <!-- Footer -->
  <text x="64" y="1028" fill="#64748b" font-family="-apple-system, 'PingFang SC', sans-serif" font-size="16">${escXml(s.footerTagline || '基于本地离线真实学习数据生成 · 英语基础 × 综合实战')}</text>
  <text x="836" y="1028" text-anchor="end" fill="#475569" font-family="ui-monospace, SFMono-Regular, monospace" font-size="15">${escXml(s.footerSlug || 'english-pilot')}</text>
</svg>`;
}

/**
 * Safari-safe delayed object URL download helper (Guardrails §2.4: revoke after 1000ms).
 */
export function triggerDelayedBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

/**
 * Exports the monthly review card as a high-res PNG using pure native Canvas 2D
 * (renders SVG onto Canvas; falls back cleanly to direct Canvas 2D drawing if SVG image decode fails).
 */
export async function exportMonthlyReviewCardPng(
  summary: MonthlyReviewSummary
): Promise<{ filename: string; format: 'png' | 'svg' }> {
  const svgStr = renderMonthlyReviewCardSvg(summary);
  const slug = summary.footerSlug || 'english-pilot';
  const pngName = `${slug}-monthly-${summary.yearMonth}.png`;

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return { filename: pngName, format: 'png' };
  }

  try {
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('SVG image decode failed'));
      el.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 1800;
    canvas.height = 2240;
    const ctx = canvas.getContext('2d');
    window.setTimeout(() => URL.revokeObjectURL(svgUrl), 1000);

    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.scale(2, 2);
    ctx.drawImage(img, 0, 0, 900, 1120);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
    );
    if (!pngBlob) throw new Error('toBlob returned null');

    triggerDelayedBlobDownload(pngBlob, pngName);
    return { filename: pngName, format: 'png' };
  } catch {
    // Graceful fallback: download lossless SVG directly (still Safari-safe delayed revoke)
    const svgName = `${slug}-monthly-${summary.yearMonth}.svg`;
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    triggerDelayedBlobDownload(svgBlob, svgName);
    return { filename: svgName, format: 'svg' };
  }
}
