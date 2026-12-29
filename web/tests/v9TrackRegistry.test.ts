// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildFlowStepId,
  db,
  hydrateProfileV9Defaults,
  isFlowStepCompleted,
  recordMistakeEvent,
} from '../src/db/db';
import { buildDailyReminderIcs, parseIcsBasic } from '../src/engine/icsReminder';
import { buildOrUpdateDailyPlan } from '../src/engine/localPlannerL0';
import {
  buildMonthlyReviewSummary,
  renderMonthlyReviewCardSvg,
} from '../src/engine/monthlyReviewCard';
import { BenchmarkArenaHub } from '../src/features/benchmark/BenchmarkArenaHub';
import {
  ALL_TRACK_DESCRIPTORS,
  getTrackDescriptor,
  mapTrackErrorToFoundationAtoms,
} from '../src/tracks/registry';
import { V8ManifestSchema, type V8Manifest } from '../src/types/v8';

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');
const IELTS_LEAK_RE = /雅思|IELTS|Band|烤鸭|剑雅/i;

function readManifest(): V8Manifest {
  return V8ManifestSchema.parse(
    JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, 'manifest.json'), 'utf-8'))
  );
}

describe('PR-2.1 — TrackDescriptor Plugin Registry, FlowStep Parity, Cross-Track Reflow & Zero IELTS Leakage', () => {
  const manifest = readManifest();
  const registeredAtomIds = new Set(manifest.clinicAtomRegistry.map((a) => a.atomId));

  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('1) registers all 4 tracks (general, ielts, cet4, cet6) with exact navLabelZh, countdown flags, rubrics, and score formatters', () => {
    expect(ALL_TRACK_DESCRIPTORS.map((t) => t.trackId)).toEqual([
      'general',
      'ielts',
      'cet4',
      'cet6',
    ]);

    const general = getTrackDescriptor('general');
    expect(general.navLabelZh).toBe('综合实战');
    expect(general.hasExamCountdown).toBe(false);
    expect(general.formatTargetScore('B2')).toBe('CEFR B2');
    expect(general.skills.every((s) => s.rubricId === 'cefr_practical_v1')).toBe(true);

    const ielts = getTrackDescriptor('ielts');
    expect(ielts.navLabelZh).toBe('雅思实战');
    expect(ielts.hasExamCountdown).toBe(true);
    expect(ielts.formatTargetScore('6.5')).toBe('Band 6.5');
    expect(ielts.skills.every((s) => s.rubricId === 'ielts_band9_v1')).toBe(true);

    const cet4 = getTrackDescriptor('cet4');
    expect(cet4.navLabelZh).toBe('四级实战');
    expect(cet4.hasExamCountdown).toBe(true);
    expect(cet4.formatTargetScore('425')).toBe('CET-4 425 分');
    expect(cet4.skills.map((s) => s.skillId)).toContain('translation');
    expect(cet4.skills.every((s) => s.rubricId === 'cet4_15pt_v1')).toBe(true);

    const cet6 = getTrackDescriptor('cet6');
    expect(cet6.navLabelZh).toBe('六级实战');
    expect(cet6.hasExamCountdown).toBe(true);
    expect(cet6.formatTargetScore('550')).toBe('CET-6 550 分');
    expect(cet6.skills.map((s) => s.skillId)).toContain('translation');
    expect(cet6.skills.every((s) => s.rubricId === 'cet6_15pt_v1')).toBe(true);
  });

  it('2) enforces strict mathematical parity between TrackSkillSpec.flowStepPrefix, buildFlowStepId, and isFlowStepCompleted', () => {
    const sampleDay = '2026-12-29';
    for (const track of ALL_TRACK_DESCRIPTORS) {
      for (const spec of track.skills) {
        const builtStepId = buildFlowStepId(spec.planModuleId, sampleDay);
        expect(builtStepId).toBe(`${spec.flowStepPrefix}_${sampleDay}`);
        expect(
          isFlowStepCompleted(
            { stepId: builtStepId, module: spec.planModuleId },
            [`${spec.flowStepPrefix}_${sampleDay}`]
          )
        ).toBe(true);
      }
    }
  });

  it('3) maps core, legacy, and track-namespaced error tags across all 4 tracks to valid registered L2 foundation atoms and persists into mistakeLedger', async () => {
    const samples: Array<{ trackId: 'general' | 'ielts' | 'cet4' | 'cet6'; tag: string }> = [
      { trackId: 'general', tag: 'core:double_predicate' },
      { trackId: 'general', tag: 'core:sva_error' },
      { trackId: 'general', tag: 'general:writing_register_tone' },
      { trackId: 'general', tag: 'general:listening_connected_speech' },
      { trackId: 'ielts', tag: 'ielts:section1_postcode' },
      { trackId: 'ielts', tag: 'ielts:writing_cohesion' },
      { trackId: 'ielts', tag: 'synonym_paraphrase' },
      { trackId: 'cet4', tag: 'cet4:banked_cloze_pos' },
      { trackId: 'cet4', tag: 'cet4:paragraph_matching' },
      { trackId: 'cet4', tag: 'cet4:translation_double_verb' },
      { trackId: 'cet6', tag: 'cet6:academic_reading_logic' },
      { trackId: 'cet6', tag: 'cet6:translation_nonfinite' },
    ];

    for (const { trackId, tag } of samples) {
      const atoms = getTrackDescriptor(trackId).mapErrorToFoundationAtoms(tag);
      expect(atoms.length).toBeGreaterThan(0);
      for (const atomId of atoms) {
        expect(registeredAtomIds.has(atomId)).toBe(true);
      }
    }

    // Cross-track fallback lookup via mapTrackErrorToFoundationAtoms
    expect(mapTrackErrorToFoundationAtoms('cet4:translation_double_verb', 'general')).toContain(
      'atom:clinic:out_double_verb'
    );

    // End-to-end mistakeLedger integration
    const eventId = await recordMistakeEvent({
      trackId: 'cet4',
      module: 'clinic',
      itemId: 'cet4_trans_01',
      target: 'Many students prefer online courses.',
      userInput: 'There are many students like online courses.',
      errorTags: ['cet4:translation_double_verb'],
      deviceType: 'desktop-kb',
    });
    const saved = await db.mistakeLedger.get(eventId);
    expect(saved?.trackId).toBe('cet4');
    expect(saved?.atomIds).toContain('atom:clinic:out_double_verb');
  });

  it('4) guarantees 100% ZERO IELTS wording leakage across .ics reminder, monthly review SVG poster, daily L0 plan, and BenchmarkArenaHub under activeTrackId === "general"', async () => {
    const generalProfile = hydrateProfileV9Defaults({
      id: 'singleton',
      activeTrackId: 'general',
      baseCefr: 'B2',
      pureEnglishMode: true,
      dailyMinutes: 60,
      reminderTime: '20:00',
      catProfile: {
        assessedAt: 1_700_000_000_000,
        mode: 'cat_assessed',
        dimLevels: { vocab: 3, grammar: 3, listening: 2, logic: 3 },
        dimScores: { vocab: 78, grammar: 76, listening: 65, logic: 75 },
        estimatedBand: '5.5-6.5',
        weakestDimension: 'listening',
        exemptedAtomIds: [],
        untestedDimensions: ['logic'],
      },
    });
    await db.profile.put(generalProfile);

    // (a) .ics calendar reminder
    const ics = buildDailyReminderIcs({
      reminderTime: '20:00',
      dailyMinutes: 30,
      trackId: 'general',
      nextLessonId: '今日整块计划',
      now: new Date('2026-12-29T10:00:00Z'),
    });
    expect(parseIcsBasic(ics).validCalendar).toBe(true);
    expect(ics).not.toMatch(IELTS_LEAK_RE);

    // (b) Monthly review summary + rendered SVG poster
    const summary = buildMonthlyReviewSummary({
      yearMonth: '2026-12',
      streakDays: 12,
      profile: generalProfile,
      activityRows: [
        {
          dayKey: '2026-12-10',
          reviewsCount: 30,
          listeningCount: 5,
          readingCount: 2,
          outputCount: 3,
          completedSteps: ['step_fsrs_2026-12-10'],
        },
      ],
      fsrsCards: [],
      atomRows: [],
      screenedKnownCount: 50,
      timeMachineSnapshots: [],
      now: new Date('2026-12-29T10:00:00Z'),
    });
    const svg = renderMonthlyReviewCardSvg(summary);
    const visibleSummaryText = [
      summary.monthLabel,
      summary.brandBadge,
      summary.footerTagline,
      summary.footerSlug,
      summary.targetLabel,
      summary.estimatedBand,
    ].join(' | ');
    expect(visibleSummaryText).not.toMatch(IELTS_LEAK_RE);
    expect(svg).not.toMatch(IELTS_LEAK_RE);

    // (c) L0 Daily Study Plan across 15m / 30m / 60m / 90m schedules
    for (const mins of [15, 30, 60, 90] as const) {
      await db.profile.update('singleton', { dailyMinutes: mins });
      const plan = await buildOrUpdateDailyPlan(undefined, {
        manifest,
        dayKey: `2026-12-0${mins === 15 ? 1 : mins === 30 ? 2 : mins === 60 ? 3 : 4}`,
        forceRebuild: true,
      });
      expect(plan.headline).not.toMatch(IELTS_LEAK_RE);
      expect(plan.summary).not.toMatch(IELTS_LEAK_RE);
      for (const step of plan.playlist) {
        expect(step.badge).not.toMatch(IELTS_LEAK_RE);
        expect(step.title).not.toMatch(IELTS_LEAK_RE);
        expect(step.description).not.toMatch(IELTS_LEAK_RE);
      }
    }

    // (d) BenchmarkArenaHub overview & skill scaffold under `general`
    for (const sk of ['overview', 'listening', 'reading', 'writing', 'speaking'] as const) {
      const html = renderToStaticMarkup(
        React.createElement(BenchmarkArenaHub, {
          trackId: 'general',
          skill: sk,
          profile: generalProfile,
          useSoftKeyboard: false,
          onSelectSkill: () => {},
          onOpenStageZero: () => {},
          onOpenCambridgeModal: () => {},
          onNotify: () => {},
        })
      );
      expect(html).not.toMatch(IELTS_LEAK_RE);
    }
  });
});
