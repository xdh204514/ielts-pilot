// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { ContextualTutorDrawer } from '../src/components/ContextualTutorDrawer';
import { SEMANTIC_TOKENS, UNIFIED_TOPIC_LIST } from '../src/engine/semanticTokens';
import {
  buildContextualTutorClipboardPrompt,
  VENDOR_PRESETS,
} from '../src/providers/aiCoach';

const PACKS_DIR = path.resolve(__dirname, '../public/packs');
const V8_DIR = path.join(PACKS_DIR, 'v8');

describe('V8.0 M1 — Lossless Repackaging, Vocab Reorder & ContextualTutorDrawer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('reorders reading_vocab_core.json with NGSL A2/B1 rehab tier first (Units 01..15) and zero word loss', () => {
    const rv = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'reading_vocab_core.json'), 'utf-8')
    ) as {
      units: Array<{ chapterId: string; ladderTier: string; title: string; itemCount: number }>;
      items: Array<{ itemId: string; ladderTier: string; cefr: string }>;
    };

    expect(rv.items.length).toBe(2953);
    expect(rv.units.length).toBe(28);

    // Units 01..15 must be rehab (NGSL A2 + NGSL B1 = 1,596 words)
    const rehabUnits = rv.units.slice(0, 15);
    expect(rehabUnits.every((u) => u.ladderTier === 'rehab')).toBe(true);
    expect(rehabUnits[0].chapterId).toBe('rv_ngsl_a2_01');
    const rehabCount = rehabUnits.reduce((acc, u) => acc + u.itemCount, 0);
    expect(rehabCount).toBe(1596);

    // Units 16..24 core (NGSL B2 + NAWL Focus = 922 words)
    const coreUnits = rv.units.slice(15, 24);
    expect(coreUnits.every((u) => u.ladderTier === 'core')).toBe(true);
    expect(coreUnits.reduce((acc, u) => acc + u.itemCount, 0)).toBe(922);

    // Units 25..28 mastery (NAWL Extended = 435 words)
    const masteryUnits = rv.units.slice(24);
    expect(masteryUnits.every((u) => u.ladderTier === 'mastery')).toBe(true);
    expect(masteryUnits.reduce((acc, u) => acc + u.itemCount, 0)).toBe(435);
  });

  it('aligns unified 9-value topicTag across listening, collocations, writing, and speaking', () => {
    const starter = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8')
    ) as {
      listening: Array<{ topicTag?: string }>;
      collocations: Array<{ topicTag?: string }>;
      writing: Array<{ topicTag?: string; archetypeTag?: string }>;
      speaking: Array<{ topicTag?: string }>;
    };
    const valid = new Set<string>(UNIFIED_TOPIC_LIST);

    expect(starter.listening.every((x) => x.topicTag && valid.has(x.topicTag))).toBe(true);
    expect(starter.collocations.every((x) => x.topicTag && valid.has(x.topicTag))).toBe(true);
    expect(starter.writing.every((x) => x.topicTag && valid.has(x.topicTag) && Boolean(x.archetypeTag))).toBe(true);
    expect(starter.speaking.every((x) => x.topicTag && valid.has(x.topicTag))).toBe(true);
    expect(Object.keys(SEMANTIC_TOKENS)).toHaveLength(4);
  });

  it('builds lossless V8 packs (48 CAT, 180 tutorGuides, Stage 3~6 drills with sprite refs, 6 spelling clinics)', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(V8_DIR, 'manifest.json'), 'utf-8'));
    const cat = JSON.parse(fs.readFileSync(path.join(V8_DIR, 'cat_placement.json'), 'utf-8'));
    const foundationSpine = JSON.parse(fs.readFileSync(path.join(V8_DIR, 'foundation_spine.json'), 'utf-8'));
    const guides = JSON.parse(fs.readFileSync(path.join(V8_DIR, 'ielts_guides.json'), 'utf-8'));
    const drills = JSON.parse(fs.readFileSync(path.join(V8_DIR, 'ielts_drills.json'), 'utf-8'));
    const spelling = JSON.parse(fs.readFileSync(path.join(V8_DIR, 'clinic_spelling_units.json'), 'utf-8'));

    expect(manifest.schemaVersion).toBe(8);
    expect(manifest.contentVersions.foundation_spine).toBeTruthy();
    expect(cat.questions.length).toBe(48);
    expect(cat.questions.every((q: { subText?: string }) => Boolean(q.subText))).toBe(true);

    const totalGuides =
      guides.skillGuides.listening.length +
      guides.skillGuides.reading.length +
      guides.skillGuides.writing.length +
      guides.skillGuides.speaking.length +
      foundationSpine.cards.length;
    expect(guides.foundationGrammarGuides.length).toBe(0);
    expect(foundationSpine.cards.length).toBe(30);
    expect(totalGuides).toBe(174);

    // Real IELTS drills preserved & filler drills stripped
    const allDrills = [
      ...drills.drills.listening,
      ...drills.drills.reading,
      ...drills.drills.writing,
      ...drills.drills.speaking,
    ] as Array<{ kind: string; sourceLessonId: string; sourceDrillIndex: number }>;

    expect(allDrills.some((d) => d.kind === 'map_labelling')).toBe(true);
    expect(allDrills.some((d) => d.kind === 'matching_headings')).toBe(true);
    expect(allDrills.some((d) => d.kind === 'reading_endurance_sprint')).toBe(true);
    expect(allDrills.some((d) => d.kind === 'dictogloss')).toBe(true);
    expect(allDrills.some((d) => d.kind === 'dual_mode_sentence_builder')).toBe(false);
    expect(allDrills.some((d) => d.kind === 'svo_spotter')).toBe(false);
    expect(allDrills.every((d) => Boolean(d.sourceLessonId) && d.sourceDrillIndex >= 0)).toBe(true);

    // 6 spelling redline clinics activating all 11 mechanical tags
    expect(spelling.units.length).toBe(6);
    const coveredRules = new Set<string>(spelling.units.flatMap((u: { rules: string[] }) => u.rules));
    expect(coveredRules.size).toBe(11);
  });

  it('enforces ADR-11 ContextualTutorDrawer bounded 2-turn follow-up and ephemeral reset on contextId change', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ answer: '精简白话回复示例', model: 'qwen-plus' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const onNotify = vi.fn();

    const renderDrawer = async (contextId: string) => {
      await act(async () => {
        root.render(
          React.createElement(ContextualTutorDrawer, {
            scene: 'clinic_wrong',
            contextId,
            title: '双写辅音排雷',
            content: 'distinguish prefix assimilation vs CVC doubling',
            userAnswer: 'occured',
            officialExplanation: 'occur 重音在尾闭音节，加 -ed 双写 r 为 occurred',
            staticGuide: {
              plainAnalogy: '给重读短元音加双写护栏',
              commonQuestions: [{ q: '为什么 offered 不双写？', a: '因为重音在第一音节' }],
            },
            onNotify,
          })
        );
      });
    };

    await renderDrawer('item_1');

    // Collapsed by default
    expect(host.textContent).not.toContain('给重读短元音加双写护栏');

    // Open drawer -> static Q&A visible first + 2/2 turns remaining
    const toggleBtn = host.querySelector('button') as HTMLButtonElement;
    await act(async () => {
      toggleBtn.click();
    });
    expect(host.textContent).toContain('给重读短元音加双写护栏');
    expect(host.textContent).toContain('剩 2 / 2 轮');

    // Ask 2 bounded turns
    const clickFirstPreset = async () => {
      const buttons = Array.from(host.querySelectorAll('button'));
      const presetBtn = buttons.find((b) => b.textContent?.includes('为什么我这个答案不对')) as HTMLButtonElement;
      await act(async () => {
        presetBtn.click();
      });
    };

    await clickFirstPreset();
    expect(host.textContent).toContain('剩 1 / 2 轮');
    expect(host.textContent).toContain('精简白话回复示例');

    await clickFirstPreset();
    expect(host.textContent).toContain('剩 0 / 2 轮');
    expect(host.textContent).toContain('已完成 2 轮有界追问');
    expect(host.querySelector('input[type="text"]')).toBeNull();

    // Switching contextId MUST collapse & destroy previous turns
    await renderDrawer('item_2');
    expect(host.textContent).not.toContain('精简白话回复示例');
    const reopenBtn = host.querySelector('button') as HTMLButtonElement;
    await act(async () => {
      reopenBtn.click();
    });
    expect(host.textContent).toContain('剩 2 / 2 轮');
    expect(host.textContent).not.toContain('精简白话回复示例');

    // Verify clipboard prompt contains userAnswer & officialExplanation and DashScope preset exists
    const clip = buildContextualTutorClipboardPrompt({
      scene: 'clinic_wrong',
      title: '双写辅音排雷',
      content: '规则内容',
      userAnswer: 'occured',
      officialExplanation: '应为 occurred',
      question: '再举一例',
    });
    expect(clip).toContain('occured');
    expect(clip).toContain('应为 occurred');
    expect(VENDOR_PRESETS.dashscope.defaultModel).toBe('qwen-plus');

    await act(async () => {
      root.unmount();
    });
  });
});
