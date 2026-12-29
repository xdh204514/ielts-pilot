// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CambridgeReflowModal } from '../src/components/CambridgeReflowModal';
import {
  addOrGetFsrsCard,
  buildFlowStepId,
  computeRealtimeAtomWeakWeights,
  db,
  ERROR_TAG_TO_ATOM_IDS,
  getStudyDayKey,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
  upsertCorpusPack,
} from '../src/db/db';
import {
  buildMonthlyReviewSummary,
  renderMonthlyReviewCardSvg,
} from '../src/engine/monthlyReviewCard';
import { computePureCharDiff } from '../src/engine/spellDiff';
import { AtomUnitPlayer } from '../src/features/foundation/AtomUnitPlayer';
import { GrammarSpinePanel } from '../src/features/foundation/GrammarSpinePanel';
import { PhoneticsClinicPanel } from '../src/features/foundation/PhoneticsClinicPanel';
import { RootsWorkshopView } from '../src/features/foundation/RootsWorkshopView';
import { IeltsStrategyCoursePanel } from '../src/features/ielts/IeltsStrategyCoursePanel';
import { TimeMachinePanel } from '../src/features/me/TimeMachinePanel';
import { GradedReadingPlayer } from '../src/features/reading/GradedReadingPlayer';
import { Fluency432Modal } from '../src/features/speaking/Fluency432Modal';
import { FsrsView } from '../src/modules/FsrsView';
import { CorpusPackSchema } from '../src/types/pack';
import {
  V8ClinicOutputCardsPackSchema,
  V8ClinicPhoneticsPackSchema,
  V8ClinicSpellingPackSchema,
  V8FoundationSpinePackSchema,
  V8GradedReadingPackSchema,
  V8IeltsDrillsPackSchema,
  V8IeltsGuidesPackSchema,
  V8RootsDrillsPackSchema,
} from '../src/types/v8';

const PACKS_DIR = path.resolve(__dirname, '../public/packs');
const SRC_DIR = path.resolve(__dirname, '../src');

function readPackJson(relPath: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(PACKS_DIR, relPath), 'utf-8'));
}

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectSourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('V9 PR-1.4: Full-Path Step Check-ins, 4 Reflow Pipelines, True Mastery Gates & Time Machine Fixes', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  const flushUi = async (ticks = 5) => {
    for (let i = 0; i < ticks; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 15));
      });
    }
  };

  const setInputValue = (
    el: HTMLInputElement | HTMLTextAreaElement,
    val: string,
    eventType: 'input' | 'change' = 'input'
  ) => {
    const proto =
      el instanceof window.HTMLTextAreaElement
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    setter?.call(el, val);
    el.dispatchEvent(new Event(eventType, { bubbles: true }));
  };

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const urlStr = typeof input === 'string' ? input : input.toString();
        const m = /\/packs\/([^?#]+)/.exec(urlStr);
        if (m) {
          const filePath = path.join(PACKS_DIR, m[1]);
          if (fs.existsSync(filePath)) {
            return new Response(fs.readFileSync(filePath, 'utf-8'), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            });
          }
        }
        return new Response('{}', { status: 404 });
      })
    );
    await db.delete();
    await db.open();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    if (root) {
      await act(async () => {
        root!.unmount();
      });
      root = null;
    }
    if (host) {
      host.remove();
      host = null;
    }
  });

  it('1) Globally eliminates hardcoded "step_output" and checks off daily steps in GradedReadingPlayer, Fluency432Modal (Round 3), and zero-due FsrsView', async () => {
    // Source audit: zero hardcoded 'step_output' anywhere in web/src
    for (const file of collectSourceFiles(SRC_DIR)) {
      const src = fs.readFileSync(file, 'utf-8');
      expect(src.includes("'step_output'") || src.includes('"step_output"')).toBe(false);
    }

    const todayKey = getStudyDayKey();

    // (a) GradedReadingPlayer submission -> checks off buildFlowStepId('reading')
    const readingPack = V8GradedReadingPackSchema.parse(readPackJson('v8/graded_reading.json'));
    const passage = readingPack.passages[0];
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(GradedReadingPlayer, {
          passage,
          useSoftKeyboard: false,
          onBack: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);

    const submitReadingBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('交卷批改')
    )!;
    expect(submitReadingBtn).toBeTruthy();
    await act(async () => {
      submitReadingBtn.click();
    });
    await flushUi(4);

    let daily = await db.dailyActivity.get(todayKey);
    expect(daily?.completedSteps).toContain(buildFlowStepId('reading', todayKey));

    // (b) Fluency432Modal finishing Round 3 -> checks off buildFlowStepId('speaking')
    const starter = CorpusPackSchema.parse(readPackJson('starter_public.json'));
    const p2Topic = starter.speaking.find((s) => s.part !== 'part1') || starter.speaking[0];

    await act(async () => {
      root!.render(
        React.createElement(Fluency432Modal, {
          topic: p2Topic,
          existingTakes: [],
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);

    const textareas = Array.from(host!.querySelectorAll('textarea')) as HTMLTextAreaElement[];
    expect(textareas).toHaveLength(3);

    // Round 1 & Round 2 must NOT check off speaking step yet
    await act(async () => {
      setInputValue(
        textareas[0],
        'First round full four-minute story about learning how to cook healthy meals at home.'
      );
    });
    await flushUi(2);
    daily = await db.dailyActivity.get(todayKey);
    expect(daily?.completedSteps || []).not.toContain(buildFlowStepId('speaking', todayKey));

    // Round 3 completion -> checks off buildFlowStepId('speaking')!
    await act(async () => {
      setInputValue(
        textareas[2],
        'Third round two-minute fluent summary about cooking healthy meals without hesitation.'
      );
    });
    await flushUi(3);
    daily = await db.dailyActivity.get(todayKey);
    expect(daily?.completedSteps).toContain(buildFlowStepId('speaking', todayKey));

    // (c) FsrsView opened in review mode with dueCount === 0 -> automatically marks buildFlowStepId('fsrs') done
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          initialSubView: 'review',
          initialDeckMode: 'review',
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);
    daily = await db.dailyActivity.get(todayKey);
    expect(daily?.completedSteps).toContain(buildFlowStepId('fsrs', todayKey));
  });

  it('2) Welds all 4 mistake reflow pipelines: AtomUnitPlayer clinic+spellDiff, vowel_order/silent_letter mapping, CambridgeReflowModal anti-spoiler & colloc routing, and mastered watermark filter', async () => {
    // (a) spellDiff emits silent_letter, double_consonant, plural_omission, vowel_order; zero black-hole spelling tags
    expect(computePureCharDiff('environment', 'enviroment').errorTags).toContain('silent_letter');
    expect(computePureCharDiff('receipt', 'receit').errorTags).toContain('silent_letter');
    expect(computePureCharDiff('island', 'iland').errorTags).toContain('silent_letter');
    expect(computePureCharDiff('receive', 'recieve').errorTags).toContain('vowel_order');
    expect(ERROR_TAG_TO_ATOM_IDS.vowel_order).toEqual(['atom:clinic:spell_silent_suffixes']);
    for (const tag of [
      'plural_omission',
      'double_consonant',
      'silent_letter',
      'vowel_order',
      'listening_wordlimit',
      'listening_distractor',
    ] as const) {
      expect((ERROR_TAG_TO_ATOM_IDS[tag] || []).length).toBeGreaterThan(0);
    }

    // (b) AtomUnitPlayer records mistakes under module: 'clinic' (both output & spelling) and emits real spellDiff errorTags
    const starter = CorpusPackSchema.parse(readPackJson('starter_public.json'));
    await upsertCorpusPack(starter);
    const spellPack = V8ClinicSpellingPackSchema.parse(
      readPackJson('v8/clinic_spelling_units.json')
    );
    const dcUnit = spellPack.units.find((u) => u.atomId === 'atom:clinic:spell_double_consonant')!;
    const outPack = V8ClinicOutputCardsPackSchema.parse(
      readPackJson('v8/clinic_output_cards.json')
    );
    const outCard = outPack.cards[0];

    root = createRoot(host!);
    // Output clinic wrong answer -> module: 'clinic' (never filtered out as 'writing'!)
    await act(async () => {
      root!.render(
        React.createElement(AtomUnitPlayer, {
          atomId: outCard.atomId,
          initialOutputCard: outCard,
          onExit: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);
    const startOutBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始')
    )!;
    await act(async () => {
      startOutBtn.click();
    });
    await flushUi(2);

    const q1RightText = outCard.questions[0].options[outCard.questions[0].correctIndex];
    const wrongOutBtn = Array.from(host!.querySelectorAll('button')).find(
      (b) =>
        /^[A-D]\./.test((b.textContent || '').trim()) &&
        (b.textContent || '').replace(/^[A-D]\.\s*/, '').trim() !== q1RightText
    )!;
    await act(async () => {
      wrongOutBtn.click();
    });
    await flushUi(3);

    // Spelling clinic wrong answer -> module: 'clinic' + real computePureCharDiff errorTags!
    await act(async () => {
      root!.render(
        React.createElement(AtomUnitPlayer, {
          atomId: dcUnit.atomId,
          initialSpellingUnit: dcUnit,
          onExit: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);
    const startSpellBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始')
    )!;
    await act(async () => {
      startSpellBtn.click();
    });
    await flushUi(3);

    const spellInput = host!.querySelector('input[type="text"]') as HTMLInputElement;
    expect(spellInput).toBeTruthy();
    await act(async () => {
      setInputValue(spellInput, 'accomodation');
    });
    const checkSpellBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('核对')
    )!;
    await act(async () => {
      checkSpellBtn.click();
    });
    await flushUi(3);

    const recordedMistakes = await db.mistakeLedger.toArray();
    expect(recordedMistakes).toHaveLength(2);
    expect(recordedMistakes.every((m) => m.module === 'clinic')).toBe(true);
    const spellMistake = recordedMistakes.find((m) => m.atomIds.includes(dcUnit.atomId))!;
    expect(spellMistake.errorTags.length).toBeGreaterThan(0);

    // (c) CambridgeReflowModal: option #6 -> synonym_paraphrase, back-only notes, multi-word non-spelling -> cardType:'colloc', zero headword collision
    await addOrGetFsrsCard({
      itemId: 'existing_deteriorate',
      source: '分级词库',
      cardType: 'vocab',
      snapshot: {
        word: 'deteriorate',
        cardKind: 'reading_synonym',
        prompt: 'deteriorate',
        answers: ['v. 恶化'],
      },
    });

    await act(async () => {
      root!.render(
        React.createElement(CambridgeReflowModal, {
          open: true,
          onClose: () => {},
          onSuccess: () => {},
        })
      );
    });
    await flushUi(2);

    // Click option #6 ("阅读：同义替换词组没认出来")
    const opt6Btn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('阅读：同义替换词组没认出来')
    )!;
    await act(async () => {
      opt6Btn.click();
    });

    const modalInputs = Array.from(host!.querySelectorAll('input[type="text"]')) as HTMLInputElement[];
    await act(async () => {
      setInputValue(modalInputs[0], 'take into account');
      setInputValue(modalInputs[1], '考虑到；顾及');
      setInputValue(modalInputs[2], '原文与 consider 同义改写，注意介词 into');
    });

    const form = host!.querySelector('form')!;
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flushUi(5);

    const collocCards = await db.fsrsCards.where('cardType').equals('colloc').toArray();
    expect(collocCards).toHaveLength(1);
    expect(collocCards[0].snapshot.word).toBe('take into account');
    expect(collocCards[0].snapshot.prompt).toBe('考虑到；顾及');
    // Anti-spoiler: personal note MUST NOT be in front-visible contextSentence or frontClozeSentence!
    expect(collocCards[0].snapshot.contextSentence).toBeUndefined();
    expect(collocCards[0].snapshot.frontClozeSentence).toBeUndefined();
    expect(collocCards[0].snapshot.detail).toContain('原文与 consider 同义改写');

    const cambridgeMistakes = (await db.mistakeLedger.toArray()).filter(
      (m) => m.module === 'cambridge'
    );
    expect(cambridgeMistakes).toHaveLength(1);
    expect(cambridgeMistakes[0].errorTags).toEqual(['synonym_paraphrase']);
    expect(cambridgeMistakes[0].atomIds).toContain(PARAPHRASE_BANK_REFLOW_ATOM_ID);

    // Re-open modal and add single-word non-spelling entry "deteriorate" -> must NOT collide with existing E->C vocab:existing_deteriorate!
    await act(async () => {
      root!.render(
        React.createElement(CambridgeReflowModal, {
          open: true,
          onClose: () => {},
          onSuccess: () => {},
        })
      );
    });
    await flushUi(2);
    const opt5Btn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('阅读：把“未提及”过度脑补')
    )!;
    await act(async () => {
      opt5Btn.click();
    });
    const modalInputs2 = Array.from(host!.querySelectorAll('input[type="text"]')) as HTMLInputElement[];
    await act(async () => {
      setInputValue(modalInputs2[0], 'deteriorate');
      setInputValue(modalInputs2[1], 'v. 恶化；变坏');
      setInputValue(modalInputs2[2], '易与 ameliorate 混淆');
    });
    await act(async () => {
      host!.querySelector('form')!.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true })
      );
    });
    await flushUi(5);
    const allVocabCards = await db.fsrsCards.where('cardType').equals('vocab').toArray();
    const cambridgeVocab = allVocabCards.find((c) => c.itemId.startsWith('cambridge:'));
    expect(cambridgeVocab).toBeDefined();
    expect(cambridgeVocab?.snapshot.prompt).toBe('v. 恶化；变坏');
    expect(cambridgeVocab?.snapshot.contextSentence).toBeUndefined();

    // (d) computeRealtimeAtomWeakWeights filters pre-mastery mistakes (ts <= lastPracticedAt) when status === 'mastered',
    //     and re-triggers only when NEW post-mastery mistakes occur!
    await db.mistakeLedger.clear();
    await db.atomProgress.clear();
    const baseNow = 1_800_000_000_000;
    const targetAtom = 'atom:clinic:spell_double_consonant';

    await db.mistakeLedger.bulkPut([
      {
        eventId: 'pre_1',
        dayKey: '2026-12-27',
        ts: baseNow - 1.5 * 86400_000,
        module: 'clinic',
        itemId: 'w1',
        target: 'committee',
        userInput: 'comittee',
        errorTags: ['double_consonant'],
        atomIds: [targetAtom],
        deviceType: 'desktop-kb',
        synced: 0,
      },
      {
        eventId: 'pre_2',
        dayKey: '2026-12-28',
        ts: baseNow - 1.0 * 86400_000,
        module: 'clinic',
        itemId: 'w2',
        target: 'accommodation',
        userInput: 'acommodation',
        errorTags: ['double_consonant'],
        atomIds: [targetAtom],
        deviceType: 'desktop-kb',
        synced: 0,
      },
      {
        eventId: 'pre_3',
        dayKey: '2026-12-28',
        ts: baseNow - 0.8 * 86400_000,
        module: 'clinic',
        itemId: 'w2b',
        target: 'occurrence',
        userInput: 'occurence',
        errorTags: ['double_consonant'],
        atomIds: [targetAtom],
        deviceType: 'desktop-kb',
        synced: 0,
      },
    ]);

    // Before mastery -> decayed weight ~2.57 >= 1.8 -> eligible for reflow
    let signals = await computeRealtimeAtomWeakWeights(baseNow);
    expect(signals.find((s) => s.atomId === targetAtom)?.eligibleForReflow).toBe(true);

    // Mastered at baseNow - 12h (even after cooldown expires, pre-mastery mistakes stay filtered!)
    await db.atomProgress.put({
      atomId: targetAtom,
      domain: 'clinic',
      status: 'mastered',
      masteryScore: 100,
      attempts: 1,
      lastPracticedAt: baseNow - 0.5 * 86400_000,
      cooldownUntil: baseNow - 1000, // cooldown already expired
      updatedAt: baseNow - 0.5 * 86400_000,
    });
    signals = await computeRealtimeAtomWeakWeights(baseNow);
    expect(signals.find((s) => s.atomId === targetAtom)).toBeUndefined();

    // New post-mastery mistakes (ts > lastPracticedAt) DO re-accumulate and trigger reflow!
    await db.mistakeLedger.bulkPut([
      {
        eventId: 'post_1',
        dayKey: '2026-12-29',
        ts: baseNow - 2 * 3600_000,
        module: 'listening',
        itemId: 'w3',
        target: 'recommend',
        userInput: 'recomend',
        errorTags: ['double_consonant'],
        atomIds: [targetAtom],
        deviceType: 'desktop-kb',
        synced: 0,
      },
      {
        eventId: 'post_2',
        dayKey: '2026-12-29',
        ts: baseNow - 1000,
        module: 'listening',
        itemId: 'w4',
        target: 'embarrass',
        userInput: 'embarass',
        errorTags: ['double_consonant'],
        atomIds: [targetAtom],
        deviceType: 'desktop-kb',
        synced: 0,
      },
    ]);
    signals = await computeRealtimeAtomWeakWeights(baseNow);
    expect(signals.find((s) => s.atomId === targetAtom)?.eligibleForReflow).toBe(true);
  });

  it('3) Enforces true micro-lesson mastery gates across GrammarSpinePanel, IeltsStrategyCoursePanel, RootsWorkshopView, and PhoneticsClinicPanel', async () => {
    const stripOptPrefix = (s?: string | null) => (s || '').replace(/^[A-D]\.\s*/, '').trim();

    // (a) GrammarSpinePanel: shuffles options, blocks mastery at 2/3 (67% < 80%), awards mastery after wrong-item retry pass!
    const spinePack = V8FoundationSpinePackSchema.parse(readPackJson('v8/foundation_spine.json'));
    const l14Cards = spinePack.cards
      .filter((c) => c.sourceLessonId === 'L1.4')
      .sort((a, b) => a.order - b.order);

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(GrammarSpinePanel, {
          mode: 'syntax_spine',
          initialCards: spinePack.cards,
          initialLessonId: 'L1.4',
          sessionSeed: 'seed_spine_verify',
        })
      );
    });
    await flushUi(4);

    // Card 1: intentionally answer WRONG; Card 2 & Card 3: answer RIGHT -> 2/3 = 67% (< 80%)
    for (let idx = 0; idx < 3; idx++) {
      const qc = l14Cards[idx].quickCheck!;
      const rightText = qc.options[qc.correctIndex];
      const btns = Array.from(
        host!.querySelectorAll('[data-spine-quickcheck] button[data-spine-quickcheck-opt]')
      ) as HTMLButtonElement[];
      const targetBtn =
        idx === 0
          ? btns.find((b) => stripOptPrefix(b.textContent) !== rightText)!
          : btns.find((b) => stripOptPrefix(b.textContent) === rightText)!;
      await act(async () => {
        targetBtn.click();
      });
      await flushUi(2);
      if (idx < 2) {
        const nextBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
          b.textContent?.includes('下一卡')
        )!;
        await act(async () => {
          nextBtn.click();
        });
        await flushUi(2);
      }
    }

    let spineAtom = await db.atomProgress.get('atom:clinic:spine_l1_4');
    expect(spineAtom?.status).toBe('in_progress');

    // Click "去重答错题" -> jumps back to Card 1, hides explanation, re-shuffles options -> answer RIGHT -> mastered!
    const retryLectureBtn = host!.querySelector('[data-lecture-retry-wrong]') as HTMLButtonElement;
    expect(retryLectureBtn).toBeTruthy();
    await act(async () => {
      retryLectureBtn.click();
    });
    await flushUi(2);
    expect(host!.querySelector('[data-spine-quickcheck-why]')).toBeNull();

    const card1RightText = l14Cards[0].quickCheck!.options[l14Cards[0].quickCheck!.correctIndex];
    const retryBtns = Array.from(
      host!.querySelectorAll('[data-spine-quickcheck] button[data-spine-quickcheck-opt]')
    ) as HTMLButtonElement[];
    const retryRightBtn = retryBtns.find((b) => stripOptPrefix(b.textContent) === card1RightText)!;
    await act(async () => {
      retryRightBtn.click();
    });
    await flushUi(4);

    spineAtom = await db.atomProgress.get('atom:clinic:spine_l1_4');
    expect(spineAtom?.status).toBe('mastered');

    // (b) IeltsStrategyCoursePanel: blocks manual mastery button & auto-mastery at 2/3, grants mastery after wrong-item retry
    const guidesPack = V8IeltsGuidesPackSchema.parse(readPackJson('v8/ielts_guides.json'));
    const drillsPack = V8IeltsDrillsPackSchema.parse(readPackJson('v8/ielts_drills.json'));
    const l31Cards = guidesPack.skillGuides.reading
      .filter((c) => c.sourceLessonId === 'L3.1')
      .sort((a, b) => a.order - b.order);

    await act(async () => {
      root!.render(
        React.createElement(IeltsStrategyCoursePanel, {
          skill: 'reading',
          guides: guidesPack.skillGuides.reading,
          drills: drillsPack.drills.reading,
          initialLessonId: 'L3.1',
          sessionSeed: 'seed_strategy_verify',
          onJumpToLessonDrills: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    // Try clicking manual "标记本讲已掌握" before passing quickChecks -> BLOCKED!
    const manualMasterBtn = host!.querySelector(
      '[data-strategy-mark-mastered="L3.1"]'
    ) as HTMLButtonElement;
    await act(async () => {
      manualMasterBtn.click();
    });
    await flushUi(2);
    expect(await db.itemProgress.get('L3.1')).toBeUndefined();

    // Answer Card 1 WRONG, Card 2 RIGHT, Card 3 RIGHT -> 2/3 (67% < 80%) -> still NOT mastered!
    for (let idx = 0; idx < 3; idx++) {
      const qc = l31Cards[idx].quickCheck!;
      const rightText = qc.options[qc.correctIndex];
      const btns = Array.from(
        host!.querySelectorAll('[data-strategy-quickcheck] button[data-strategy-quickcheck-opt]')
      ) as HTMLButtonElement[];
      const targetBtn =
        idx === 0
          ? btns.find((b) => stripOptPrefix(b.textContent) !== rightText)!
          : btns.find((b) => stripOptPrefix(b.textContent) === rightText)!;
      await act(async () => {
        targetBtn.click();
      });
      await flushUi(2);
      if (idx < 2) {
        const tabBtn = host!.querySelector(
          `[data-strategy-card-tab="${idx + 1}"]`
        ) as HTMLButtonElement;
        await act(async () => {
          tabBtn.click();
        });
        await flushUi(2);
      }
    }
    expect(await db.itemProgress.get('L3.1')).toBeUndefined();

    // Retry Card 1 and answer RIGHT -> 100% retry pass -> mastered!
    const stratRetryBtn = host!.querySelector('[data-lecture-retry-wrong]') as HTMLButtonElement;
    expect(stratRetryBtn).toBeTruthy();
    await act(async () => {
      stratRetryBtn.click();
    });
    await flushUi(2);
    const l31Card1Right = l31Cards[0].quickCheck!.options[l31Cards[0].quickCheck!.correctIndex];
    const stratRetryOpts = Array.from(
      host!.querySelectorAll('[data-strategy-quickcheck] button[data-strategy-quickcheck-opt]')
    ) as HTMLButtonElement[];
    await act(async () => {
      stratRetryOpts.find((b) => stripOptPrefix(b.textContent) === l31Card1Right)!.click();
    });
    await flushUi(3);
    expect((await db.itemProgress.get('L3.1'))?.status).toBe('mastered');

    // (c) RootsWorkshopView: 1/2 (50%) -> in_progress (NOT mastered); retry 2/2 (100%) -> mastered!
    const rootsPack = V8RootsDrillsPackSchema.parse(readPackJson('v8/roots_drills.json'));
    const fam = rootsPack.families[0];
    await act(async () => {
      root!.render(
        React.createElement(RootsWorkshopView, {
          initialPack: rootsPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);

    // Drill 1 WRONG, Drill 2 RIGHT -> 50% -> MUST NOT be mastered!
    for (let dIdx = 0; dIdx < fam.drills.length; dIdx++) {
      const dr = fam.drills[dIdx];
      const rightOpt = dr.options[dr.correctIndex];
      const optBtns = Array.from(host!.querySelectorAll('button')).filter((b) =>
        /^[A-D]\./.test((b.textContent || '').trim())
      );
      const btn =
        dIdx === 0
          ? optBtns.find((b) => stripOptPrefix(b.textContent) !== rightOpt)!
          : optBtns.find((b) => stripOptPrefix(b.textContent) === rightOpt)!;
      await act(async () => {
        btn.click();
      });
      await flushUi(2);
      if (dIdx + 1 < fam.drills.length) {
        const nextDrillBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
          b.textContent?.includes('下一题')
        )!;
        await act(async () => {
          nextDrillBtn.click();
        });
        await flushUi(2);
      }
    }
    expect((await db.atomProgress.get(fam.atomId))?.status).toBe('in_progress');

    // Retry family and get 100% (2/2) -> mastered!
    const retryFamBtn = host!.querySelector('[data-roots-retry-family]') as HTMLButtonElement;
    expect(retryFamBtn).toBeTruthy();
    await act(async () => {
      retryFamBtn.click();
    });
    await flushUi(2);
    for (let dIdx = 0; dIdx < fam.drills.length; dIdx++) {
      const dr = fam.drills[dIdx];
      const rightOpt = dr.options[dr.correctIndex];
      const optBtns = Array.from(host!.querySelectorAll('button')).filter((b) =>
        /^[A-D]\./.test((b.textContent || '').trim())
      );
      await act(async () => {
        optBtns.find((b) => stripOptPrefix(b.textContent) === rightOpt)!.click();
      });
      await flushUi(2);
      if (dIdx + 1 < fam.drills.length) {
        const nextDrillBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
          b.textContent?.includes('下一题')
        )!;
        await act(async () => {
          nextDrillBtn.click();
        });
        await flushUi(2);
      }
    }
    expect((await db.atomProgress.get(fam.atomId))?.status).toBe('mastered');

    // (d) PhoneticsClinicPanel: persists module:'phonetics' in db.itemProgress and requires >= 10/14 groups for mastered!
    const phonPack = V8ClinicPhoneticsPackSchema.parse(readPackJson('v8/clinic_phonetics.json'));
    expect(phonPack.groups).toHaveLength(14);

    // Pre-seed 8 passed groups in db.itemProgress (verifying cross-session DB hydration!)
    const now = Date.now();
    await db.itemProgress.bulkPut(
      phonPack.groups.slice(0, 8).map((g) => ({
        itemId: `phonetics:${g.groupId}`,
        module: 'phonetics' as const,
        chapterId: phonPack.atomId,
        status: 'mastered' as const,
        attempts: 1,
        correctCount: 1,
        updatedAt: now,
      }))
    );

    await act(async () => {
      root!.render(
        React.createElement(PhoneticsClinicPanel, {
          initialPack: phonPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    const passPhoneticsGroup = async (gIndex: number) => {
      const grp = phonPack.groups[gIndex];
      const groupTab = Array.from(host!.querySelectorAll('button')).find(
        (b) => (b.textContent || '').trim() === grp.contrastLabel
      )!;
      await act(async () => {
        groupTab.click();
      });
      await flushUi(2);

      for (let itemIdx = 0; itemIdx < grp.items.length; itemIdx++) {
        const pairItem = grp.items[itemIdx];
        const targetWord = pairItem.targetSide === 0 ? pairItem.wordA : pairItem.wordB;
        const choiceBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
          (b.textContent || '').includes(targetWord)
        )!;
        await act(async () => {
          choiceBtn.click();
        });
        await flushUi(1);
      }

      const submitPairsBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
        (b.textContent || '').includes('核对最小对立词辨音')
      )!;
      expect(submitPairsBtn).toBeTruthy();
      await act(async () => {
        submitPairsBtn.click();
      });
      await flushUi(3);
    };

    // Pass 9th group (index 8) -> 9 / 14 passed -> MUST stay 'in_progress'!
    await passPhoneticsGroup(8);
    await flushUi(3);
    expect((await db.itemProgress.get(`phonetics:${phonPack.groups[8].groupId}`))?.module).toBe(
      'phonetics'
    );
    expect((await db.atomProgress.get(phonPack.atomId))?.status).toBe('in_progress');

    // Pass 10th group (index 9) -> 10 / 14 passed -> MUST become 'mastered' & check off clinic step!
    await passPhoneticsGroup(9);
    await flushUi(4);
    expect((await db.atomProgress.get(phonPack.atomId))?.status).toBe('mastered');
    const todayDaily = await db.dailyActivity.get(getStudyDayKey());
    expect(todayDaily?.completedSteps).toContain(
      buildFlowStepId('clinic', getStudyDayKey(), phonPack.atomId)
    );
  });

  it('4) TimeMachinePanel enforces data-no-lookup, hides snapshots during bare test, locks input at timer 0, displays Root-TTR, and monthlyReviewCard computes strictly same-mode deltas', async () => {
    // Seed 2 writing snapshots to verify Root-TTR display AND hiding during active bare test
    await db.timeMachineSnapshots.bulkPut([
      {
        snapshotId: 'tm_w1',
        mode: 'writing',
        promptId: 'tm_write_remote_work',
        promptTitle: '月度裸写母题 A · 远程办公',
        createdAt: Date.UTC(2026, 10, 1),
        durationSec: 600,
        rawText: 'Historical baseline essay text that must stay hidden during bare test.',
        metrics: {
          wordCount: 100,
          uniqueWords: 60,
          ttr: 0.6,
          rootTtr: 6.0,
          sentenceCount: 6,
          avgSentenceLength: 16.7,
          b2c1WordCount: 12,
          b2c1Ratio: 0.12,
          targetCollocHits: 2,
          matchedCollocs: [],
          wpm: null,
          fillerTotal: 0,
          fillerRatePer100Words: 0,
        },
      },
      {
        snapshotId: 'tm_w2',
        mode: 'writing',
        promptId: 'tm_write_remote_work',
        promptTitle: '月度裸写母题 A · 远程办公',
        createdAt: Date.UTC(2026, 11, 1),
        durationSec: 600,
        rawText: 'Second historical snapshot text.',
        metrics: {
          wordCount: 144,
          uniqueWords: 90,
          ttr: 0.625,
          rootTtr: 7.5,
          sentenceCount: 8,
          avgSentenceLength: 18.0,
          b2c1WordCount: 28,
          b2c1Ratio: 0.194,
          targetCollocHits: 5,
          matchedCollocs: [],
          wpm: null,
          fillerTotal: 0,
          fillerRatePer100Words: 0,
        },
      },
    ]);

    root = createRoot(host!);
    await act(async () => {
      root!.render(React.createElement(TimeMachinePanel, { onNotify: () => {} }));
    });
    await flushUi(5);

    // Idle view shows historical comparison using Root-TTR (6.00 -> 7.50, Root-TTR +1.5)
    expect(host!.querySelector('[data-time-machine-history]')).not.toBeNull();
    expect(host!.textContent).toContain('Root-TTR');
    expect(host!.textContent).toContain('7.50');
    expect(host!.textContent).toContain('+1.5');
    expect(host!.textContent).toContain('Historical baseline essay text');

    // Switch to fake timers BEFORE launching bare writing test so we can advance 600s deterministically
    vi.useFakeTimers();

    const startBareWriteBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('裸写')
    )!;
    expect(startBareWriteBtn).toBeTruthy();
    await act(async () => {
      startBareWriteBtn.click();
    });

    // Active bare-test container MUST carry data-no-lookup="true" AND hide historical snapshots below!
    const arena = host!.querySelector('[data-time-machine-bare-session]') as HTMLElement;
    expect(arena).not.toBeNull();
    expect(arena.getAttribute('data-no-lookup')).toBe('true');
    expect(host!.querySelector('[data-time-machine-history]')).toBeNull();
    expect(host!.textContent).not.toContain('Historical baseline essay text');

    const bareInput = arena.querySelector('textarea') as HTMLTextAreaElement;
    expect(bareInput.disabled).toBe(false);
    await act(async () => {
      setInputValue(bareInput, 'Remote work enables working adults to avoid daily commuting congestion.');
    });
    expect(bareInput.value).toContain('Remote work enables');

    // Advance countdown 600 seconds to 00:00 -> input MUST lock immediately!
    await act(async () => {
      vi.advanceTimersByTime(600 * 1000);
    });
    expect(bareInput.disabled).toBe(true);
    expect(bareInput.readOnly).toBe(true);
    expect(bareInput.getAttribute('data-time-up')).toBe('true');

    // Programmatic input attempt after timer hits 0 MUST be rejected
    await act(async () => {
      setInputValue(bareInput, 'Cheating extra words after timer expired');
    });
    expect(bareInput.value).toBe(
      'Remote work enables working adults to avoid daily commuting congestion.'
    );
    vi.useRealTimers();

    // (e) monthlyReviewCard.ts: strictly compares same-mode snapshots (NEVER subtracts writing from speaking!)
    // Case 1: 1 writing snapshot (B2/C1 22%, Root-TTR 7.8) + 1 later speaking snapshot (B2/C1 9%, Root-TTR 5.1) -> ZERO cross-mode delta!
    const crossModeOnly = buildMonthlyReviewSummary({
      yearMonth: '2026-12',
      streakDays: 5,
      activityRows: [],
      fsrsCards: [],
      atomRows: [],
      screenedKnownCount: 0,
      timeMachineSnapshots: [
        {
          snapshotId: 'only_w',
          mode: 'writing',
          promptId: 'pw',
          promptTitle: 'Write 1',
          createdAt: Date.UTC(2026, 11, 2),
          durationSec: 600,
          rawText: 'writing',
          metrics: {
            wordCount: 150,
            uniqueWords: 95,
            ttr: 0.63,
            rootTtr: 7.76,
            sentenceCount: 8,
            avgSentenceLength: 18.8,
            b2c1WordCount: 33,
            b2c1Ratio: 0.22,
            targetCollocHits: 5,
            matchedCollocs: [],
            wpm: null,
            fillerTotal: 0,
            fillerRatePer100Words: 0,
          },
        },
        {
          snapshotId: 'only_s',
          mode: 'speaking',
          promptId: 'ps',
          promptTitle: 'Speak 1',
          createdAt: Date.UTC(2026, 11, 20),
          durationSec: 120,
          rawText: 'speaking',
          metrics: {
            wordCount: 180,
            uniqueWords: 68,
            ttr: 0.38,
            rootTtr: 5.07,
            sentenceCount: 12,
            avgSentenceLength: 15,
            b2c1WordCount: 16,
            b2c1Ratio: 0.09,
            targetCollocHits: 1,
            matchedCollocs: [],
            wpm: 90,
            fillerTotal: 3,
            fillerRatePer100Words: 1.7,
          },
        },
      ],
    });
    expect(crossModeOnly.timeMachine.b2c1DeltaPct).toBeUndefined();
    expect(crossModeOnly.timeMachine.rootTtrDelta).toBeUndefined();
    expect(crossModeOnly.timeMachine.collocDelta).toBeUndefined();

    // Case 2: 2 writing snapshots (10% -> 20%, Root-TTR 6.0 -> 7.5) + 1 latest speaking snapshot (9%, Root-TTR 5.0)
    // MUST compute delta strictly from writing #1 -> writing #2 (+10%, +1.5 Root-TTR), ignoring the single speaking snapshot!
    const mixedWithWritingPair = buildMonthlyReviewSummary({
      yearMonth: '2026-12',
      streakDays: 10,
      activityRows: [],
      fsrsCards: [],
      atomRows: [],
      screenedKnownCount: 0,
      timeMachineSnapshots: [
        {
          snapshotId: 'w_early',
          mode: 'writing',
          promptId: 'pw',
          promptTitle: 'Write Day 1',
          createdAt: Date.UTC(2026, 11, 1),
          durationSec: 600,
          rawText: 'w1',
          metrics: {
            wordCount: 100,
            uniqueWords: 60,
            ttr: 0.6,
            rootTtr: 6.0,
            sentenceCount: 6,
            avgSentenceLength: 16.7,
            b2c1WordCount: 10,
            b2c1Ratio: 0.1,
            targetCollocHits: 2,
            matchedCollocs: [],
            wpm: null,
            fillerTotal: 0,
            fillerRatePer100Words: 0,
          },
        },
        {
          snapshotId: 'w_late',
          mode: 'writing',
          promptId: 'pw',
          promptTitle: 'Write Day 20',
          createdAt: Date.UTC(2026, 11, 20),
          durationSec: 600,
          rawText: 'w2',
          metrics: {
            wordCount: 144,
            uniqueWords: 90,
            ttr: 0.625,
            rootTtr: 7.5,
            sentenceCount: 8,
            avgSentenceLength: 18,
            b2c1WordCount: 29,
            b2c1Ratio: 0.2,
            targetCollocHits: 5,
            matchedCollocs: [],
            wpm: null,
            fillerTotal: 0,
            fillerRatePer100Words: 0,
          },
        },
        {
          snapshotId: 's_latest',
          mode: 'speaking',
          promptId: 'ps',
          promptTitle: 'Speak Day 25',
          createdAt: Date.UTC(2026, 11, 25),
          durationSec: 120,
          rawText: 's1',
          metrics: {
            wordCount: 160,
            uniqueWords: 63,
            ttr: 0.39,
            rootTtr: 5.0,
            sentenceCount: 11,
            avgSentenceLength: 14.5,
            b2c1WordCount: 14,
            b2c1Ratio: 0.09,
            targetCollocHits: 1,
            matchedCollocs: [],
            wpm: 80,
            fillerTotal: 2,
            fillerRatePer100Words: 1.2,
          },
        },
      ],
    });
    expect(mixedWithWritingPair.timeMachine.comparedMode).toBe('writing');
    expect(mixedWithWritingPair.timeMachine.b2c1DeltaPct).toBe(10);
    expect(mixedWithWritingPair.timeMachine.rootTtrDelta).toBe(1.5);
    expect(mixedWithWritingPair.timeMachine.collocDelta).toBe(3);
    const svg = renderMonthlyReviewCardSvg(mixedWithWritingPair);
    expect(svg).toContain('Root-TTR 7.5 (+1.5)');
  });
});
