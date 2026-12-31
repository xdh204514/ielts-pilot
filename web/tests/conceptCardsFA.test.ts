// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  db,
  enrollClinicRuleCards,
  enrollMasteryRuleVariants,
  serializeEmptyFsrsCard,
} from '../src/db/db';
import * as audioEngine from '../src/engine/audioEngine';
import {
  buildMixedFsrsBatchQueue,
  computeConceptAutoRating,
  gradeFsrsCard,
  isConceptFsrsCard,
  MAX_CONCEPT_CARDS_PER_BATCH,
  shuffleConceptOptionsForReview,
} from '../src/engine/fsrsScheduler';
import { ConceptCardReviewStage } from '../src/features/vocab/ConceptCardReviewStage';
import { computeVocabDeckOverview } from '../src/features/vocab/vocabCatalogHelpers';
import type { FsrsCardRecord } from '../src/types/pack';
import type { V8ClinicSpellingPack, V8FoundationSpinePack, V8IeltsGuidesPack } from '../src/types/v8';

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8Json<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, file), 'utf-8')) as T;
}

describe('V8 Concept Cards (rule / root FSRS integration, auto-grading, mixed batch cap & 180 guide L-LEN/L-POS)', () => {
  beforeEach(async () => {
    await db.fsrsCards.clear();
    await db.reviewLogs.clear();
    await db.mistakeLedger.clear();
    await db.profile.clear();
  });

  it('enrolls clinic consolidation rule: cards into FSRS and deduplicates on repeat completion', async () => {
    const clinicPack = readV8Json<V8ClinicSpellingPack>('clinic_spelling_units.json');
    const unit = clinicPack.units[0];
    expect(unit.consolidationRules.length).toBeGreaterThanOrEqual(1);

    const firstAdded = await enrollClinicRuleCards({
      atomId: unit.atomId,
      badgeTitle: unit.title,
      rules: unit.consolidationRules,
    });
    expect(firstAdded).toBe(unit.consolidationRules.length);

    const cards = await db.fsrsCards.toArray();
    expect(cards).toHaveLength(unit.consolidationRules.length);
    for (const rule of unit.consolidationRules) {
      const rec = cards.find((c) => c.cardId === `rule:${unit.atomId}:${rule.ruleIdx}`);
      expect(rec).toBeDefined();
      expect(rec?.cardType).toBe('rule');
      expect(rec?.snapshot.cardKind).toBe('rule');
      expect(rec?.snapshot.headline).toBe(rule.headline);
      expect(rec?.snapshot.question).toBe(rule.question);
      expect(rec?.snapshot.options).toEqual(rule.options);
      expect(isConceptFsrsCard(rec!)).toBe(true);
    }

    const repeatAdded = await enrollClinicRuleCards({
      atomId: unit.atomId,
      badgeTitle: unit.title,
      rules: unit.consolidationRules,
    });
    expect(repeatAdded).toBe(0);
    expect(await db.fsrsCards.count()).toBe(unit.consolidationRules.length);
  });

  it('caps concept cards (rule + root) to <= 4 per 15-card mixed FSRS batch', () => {
    const now = 1_700_000_000_000;
    const dueCards: FsrsCardRecord[] = [];

    for (let i = 0; i < 6; i++) {
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `rule:atom_clinic_${i}:r1`,
          itemId: `atom_clinic_${i}:r1`,
          source: '语法诊所',
          cardType: 'rule',
          snapshot: {
            word: `Rule ${i}`,
            cardKind: 'rule',
            prompt: `Question ${i}?`,
            answers: ['A'],
            options: ['A', 'B', 'C'],
            correctIndex: 0,
            why: 'Because A.',
          },
          now: new Date(now - 10_000 + i),
        })
      );
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `root:fam_${i}`,
          itemId: `fam_${i}`,
          source: '词根工坊',
          cardType: 'root',
          snapshot: {
            word: `Root ${i}`,
            cardKind: 'root',
            prompt: `Root Question ${i}?`,
            answers: ['A'],
            options: ['A', 'B', 'C'],
            correctIndex: 0,
            why: 'Because root.',
          },
          now: new Date(now - 8_000 + i),
        })
      );
    }

    for (let j = 0; j < 20; j++) {
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `vocab:w_${j}`,
          itemId: `w_${j}`,
          source: '词汇阶梯',
          cardType: 'vocab',
          snapshot: {
            word: `word_${j}`,
            cardKind: 'reading_synonym',
            prompt: `word_${j}`,
            answers: [`释义_${j}`],
          },
          now: new Date(now - 5_000 + j),
        })
      );
    }

    const batch = buildMixedFsrsBatchQueue(dueCards, 15, MAX_CONCEPT_CARDS_PER_BATCH);
    expect(batch).toHaveLength(15);
    const conceptInBatch = batch.filter(isConceptFsrsCard);
    expect(conceptInBatch.length).toBeLessThanOrEqual(4);
    expect(conceptInBatch.length).toBe(4);

    const onlyConcepts = dueCards.filter(isConceptFsrsCard);
    const conceptOnlyBatch = buildMixedFsrsBatchQueue(onlyConcepts, 15, MAX_CONCEPT_CARDS_PER_BATCH);
    expect(conceptOnlyBatch).toHaveLength(4);

    const overview = computeVocabDeckOverview(dueCards, now);
    expect(overview.conceptCount).toBe(12);
    expect(overview.dueConceptToday).toBe(12);
  });

  it('auto-grades wrong answers strictly as Again (1) and caps all correct concept answers at Good (3) (never Easy 4), with zero self-rating buttons', () => {
    expect(computeConceptAutoRating(false, 800)).toBe(1);
    expect(computeConceptAutoRating(false, 12_000)).toBe(1);
    expect(computeConceptAutoRating(true, 3_200)).toBe(3);
    expect(computeConceptAutoRating(true, 5_000)).toBe(3);
    expect(computeConceptAutoRating(true, 9_400)).toBe(3);

    const clinicPack = readV8Json<V8ClinicSpellingPack>('clinic_spelling_units.json');
    const rule = clinicPack.units[0].consolidationRules[0];
    const card = serializeEmptyFsrsCard({
      cardId: `rule:${clinicPack.units[0].atomId}:r1`,
      itemId: `${clinicPack.units[0].atomId}:r1`,
      source: '语法诊所',
      cardType: 'rule',
      snapshot: {
        word: rule.headline,
        cardKind: 'rule',
        headline: rule.headline,
        prompt: rule.question,
        question: rule.question,
        options: rule.options,
        correctIndex: rule.correctIndex,
        why: rule.why,
        answers: [rule.options[rule.correctIndex]],
      },
    });

    const html = renderToStaticMarkup(
      React.createElement(ConceptCardReviewStage, {
        card,
        onCommitGrade: async () => {},
      })
    );
    expect(html).toContain(rule.headline);
    expect(html).not.toContain('忘了重来');
    expect(html).not.toContain('有点吃力');
    expect(html).not.toContain('记得良好');
    expect(html).not.toContain('瞬间秒答');
  });

  it('guarantees consecutive reviews always produce a different option order', async () => {
    const clinicPack = readV8Json<V8ClinicSpellingPack>('clinic_spelling_units.json');
    const rule = clinicPack.units[0].consolidationRules[0];

    let card = serializeEmptyFsrsCard({
      cardId: `rule:${clinicPack.units[0].atomId}:r1`,
      itemId: `${clinicPack.units[0].atomId}:r1`,
      source: '语法诊所',
      cardType: 'rule',
      snapshot: {
        word: rule.headline,
        cardKind: 'rule',
        headline: rule.headline,
        prompt: rule.question,
        question: rule.question,
        options: rule.options,
        correctIndex: rule.correctIndex,
        why: rule.why,
        answers: [rule.options[rule.correctIndex]],
      },
      now: new Date(1_700_000_000_000),
    });
    await db.fsrsCards.put(card);

    let prevOrder: string[] | undefined = card.lastOptionOrder;
    for (let round = 0; round < 12; round++) {
      const seed = `${card.cardId}:rep_${card.reps}:lapses_${card.lapses}:due_${card.due}`;
      const shuffled = shuffleConceptOptionsForReview(
        card.snapshot.options!,
        card.snapshot.correctIndex!,
        seed,
        prevOrder
      );
      expect(shuffled.options[shuffled.correctIndex]).toBe(rule.options[rule.correctIndex]);
      if (prevOrder) {
        expect(shuffled.options).not.toEqual(prevOrder);
      }

      await gradeFsrsCard(card, round % 3 === 0 ? 1 : 3, undefined, {
        lastOptionOrder: shuffled.options,
        now: new Date(card.due + 60_000),
      });
      card = (await db.fsrsCards.get(card.cardId))!;
      prevOrder = card.lastOptionOrder;
    }
  });

  it('verifies all 183 V8 guide slides (144 exam in ielts_guides.json + 39 cleaned foundation in foundation_spine.json) pass L-LEN and L-POS option balance checks', () => {
    const guidesPack = readV8Json<V8IeltsGuidesPack>('ielts_guides.json');
    const spinePack = readV8Json<V8FoundationSpinePack>('foundation_spine.json');
    expect(guidesPack.foundationGrammarGuides).toHaveLength(0);
    expect(spinePack.cards).toHaveLength(39);
    const allSlides = [
      ...guidesPack.skillGuides.listening,
      ...guidesPack.skillGuides.reading,
      ...guidesPack.skillGuides.writing,
      ...guidesPack.skillGuides.speaking,
      ...spinePack.cards,
    ];
    expect(allSlides).toHaveLength(183);

    let longestIsAnswer = 0;
    const posCounts = [0, 0, 0];

    for (const g of allSlides) {
      const qc = g.quickCheck;
      expect(qc).toBeDefined();
      const opts = qc!.options;
      const cIdx = qc!.correctIndex;
      expect(opts.length).toBeGreaterThanOrEqual(3);
      posCounts[cIdx] = (posCounts[cIdx] || 0) + 1;

      const lengths = opts.map((o: string) => o.trim().length);
      const maxLen = Math.max(...lengths);
      if (lengths[cIdx] === maxLen && lengths.filter((l: number) => l === maxLen).length === 1) {
        longestIsAnswer += 1;
      }
    }

    expect(longestIsAnswer / allSlides.length).toBeLessThanOrEqual(0.43);
    for (const count of posCounts) {
      expect(count / allSlides.length).toBeLessThanOrEqual(0.42);
    }
  });

  it('cycles V10 conceptVariants via (reps + practiceAheadRound) % N, mounts data-no-context-ai until answered, and plays speakText', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const playSpy = vi.spyOn(audioEngine, 'playPronunciation').mockImplementation(() => {});

    await enrollMasteryRuleVariants({
      atomId: 'atom:clinic:phonetics_p01',
      badgeTitle: 'P01 语流重音核',
      deposits: [
        {
          cardId: 'rule:atom:clinic:phonetics_p01:r1',
          cardType: 'rule',
          ruleTitleZh: '功能词弱读与实词重音核',
          coreFormula: 'Content Words Stressed / Function Words Weakened',
          pitfallSummaryZh: '切忌逐词等重朗读导致吞音听不出核心实词',
          remediationRoute: {
            unitId: 'P01',
            atomId: 'atom:clinic:phonetics_p01',
            stageIndex: 2,
            sliceId: 'p01_s1',
            targetHash: '#/foundation/sound_spelling?sub=connected&unit=P01&stage=2',
          },
          variants: [
            {
              variantId: 'v0',
              question: 'Variant 0 stem: Which word carries the nuclear stress?',
              options: ['Option V0 Right', 'Option V0 Trap1', 'Option V0 Trap2'],
              correctIndex: 0,
              whyCorrectZh: '句子末尾新信息实词承载核心重音。',
              speakText: ' She bought a new umbrella yesterday.',
              distractorDiagnoses: [
                { optionIndex: 1, diagnosisZh: '代词属于功能词，常规语境下弱读不重读。' },
                { optionIndex: 2, diagnosisZh: '不定冠词 a 弱读为央元音 schwa。' },
              ],
            },
            {
              variantId: 'v1',
              question: 'Variant 1 stem: How is "to" pronounced before a consonant?',
              options: ['Weak schwa /tə/', 'Full vowel /tuː/', 'Silent drop'],
              correctIndex: 0,
              whyCorrectZh: '辅音前介词 to 常规弱读为 /tə/。',
              distractorDiagnoses: [
                { optionIndex: 1, diagnosisZh: '非对比强调时不读强式长元音。' },
                { optionIndex: 2, diagnosisZh: '介词 to 弱读但并非完全吞掉辅音 t。' },
              ],
            },
            {
              variantId: 'v2',
              question: 'Variant 2 stem: Identify the linked consonant-vowel boundary.',
              options: ['pick_it_up', 'good_boy', 'big_dog'],
              correctIndex: 0,
              whyCorrectZh: '辅音词尾遇元音词首自然连读成连贯音节。',
              speakText: 'Please pick it up right away.',
              distractorDiagnoses: [
                { optionIndex: 1, diagnosisZh: '这是辅音失去爆破而非辅元连读。' },
                { optionIndex: 2, diagnosisZh: '两个爆破辅音相邻属于不完全爆破。' },
              ],
            },
          ],
        },
      ],
    });

    const baseCard = (await db.fsrsCards.get('rule:atom:clinic:phonetics_p01:r1'))!;
    expect(baseCard).toBeDefined();

    // (reps=1 + ahead=0) % 3 => variant 1 (no speakText)
    const htmlRep1 = renderToStaticMarkup(
      React.createElement(ConceptCardReviewStage, {
        card: { ...baseCard, reps: 1 },
        practiceAheadRound: 0,
        onCommitGrade: async () => {},
      })
    );
    const plainRep1 = htmlRep1.replace(/<[^>]+>/g, '');
    expect(plainRep1).toContain('Variant 1 stem');
    expect(htmlRep1).toContain('data-no-context-ai="true"');
    expect(htmlRep1).not.toContain('data-concept-speak-btn="true"');

    // (reps=1 + ahead=1) % 3 => variant 2 (has speakText!)
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => {
      root.render(
        React.createElement(ConceptCardReviewStage, {
          card: { ...baseCard, reps: 1 },
          practiceAheadRound: 1,
          onCommitGrade: async () => {},
        })
      );
    });

    expect(host.textContent).toContain('Variant 2 stem');
    expect(host.querySelector('[data-no-context-ai="true"]')).not.toBeNull();
    const speakBtn = host.querySelector('[data-concept-speak-btn="true"]') as HTMLButtonElement;
    expect(speakBtn).not.toBeNull();

    await act(async () => {
      speakBtn.click();
    });
    expect(playSpy).toHaveBeenCalledWith(
      expect.objectContaining({ text: 'Please pick it up right away.' })
    );

    // Answer the card -> data-no-context-ai must clear
    const optionBtns = Array.from(host.querySelectorAll('button')).filter(
      (b) => b !== speakBtn
    );
    await act(async () => {
      optionBtns[0].click();
    });
    expect(host.querySelector('[data-no-context-ai="true"]')).toBeNull();

    await act(async () => {
      root.unmount();
    });
    host.remove();
    playSpy.mockRestore();
  });

  it('maps shuffled.rawIndices accurately under left-rotation and awaits onCommitGrade BEFORE navigating to remediationRoute', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    window.location.hash = '#/review/due';

    const rawOptions = ['Correct Alpha', 'Trap Beta', 'Trap Gamma', 'Trap Delta'];
    const baseCard = serializeEmptyFsrsCard({
      cardId: 'rule:atom:clinic:grammar_g01:r1',
      itemId: 'atom:clinic:grammar_g01:r1',
      source: 'G01 单句单谓语',
      cardType: 'rule',
      snapshot: {
        word: 'There be 禁接第二实义谓语',
        cardKind: 'rule',
        atomId: 'atom:clinic:grammar_g01',
        headline: 'There be 禁接第二实义谓语',
        prompt: 'Choose the grammatical sentence:',
        answers: ['Correct Alpha'],
        conceptVariants: [
          {
            variantId: 'g01_v0',
            question: 'Choose the grammatical sentence:',
            options: rawOptions,
            correctIndex: 0,
            whyCorrectZh: 'There be 后接实义动作须降级为非谓语现在分词或定语从句。',
            distractorDiagnoses: [
              { optionIndex: 1, errorTag: 'core:double_verb', diagnosisZh: 'DIAG_BETA_1: 典型 There be + 原形动词双谓语病句。' },
              { optionIndex: 2, errorTag: 'core:sv_agreement', diagnosisZh: 'DIAG_GAMMA_2: 主谓单复数不一致。' },
              { optionIndex: 3, errorTag: 'core:tense_boundary', diagnosisZh: 'DIAG_DELTA_3: 时间状语与完成时冲突。' },
            ],
          },
        ],
        remediationRoute: {
          unitId: 'G01',
          atomId: 'atom:clinic:grammar_g01',
          stageIndex: 2,
          sliceId: 'g01_there_be',
          targetHash: '#/foundation/grammar?unit=G01&stage=2',
        },
      },
    });

    // Force the exact 1-slot left-rotation branch by setting lastOptionOrder equal to the unrotated shuffle
    const seed = `${baseCard.cardId}:var_g01_v0:rep_1:ahead_0:lapses_0:due_${baseCard.due}`;
    const firstPass = shuffleConceptOptionsForReview(rawOptions, 0, seed);
    const rotatedPass = shuffleConceptOptionsForReview(rawOptions, 0, seed, firstPass.options);
    expect(rotatedPass.options).toEqual([...firstPass.options.slice(1), firstPass.options[0]]);
    expect(rotatedPass.rawIndices).toEqual([
      ...firstPass.rawIndices.slice(1),
      firstPass.rawIndices[0],
    ]);

    // consecutiveWrongCount = 1 => answering wrong makes (1 + 1 >= 2), triggering remediation CTA
    const cardUnderTest: FsrsCardRecord = {
      ...baseCard,
      reps: 1,
      lapses: 0,
      consecutiveWrongCount: 1,
      totalWrongCount: 1,
      lastOptionOrder: firstPass.options,
    };

    let resolveGradePromise!: () => void;
    const events: string[] = [];
    const onCommitGrade = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          events.push('commit_started');
          resolveGradePromise = () => {
            events.push('commit_resolved');
            resolve();
          };
        })
    );

    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => {
      root.render(
        React.createElement(ConceptCardReviewStage, {
          card: cardUnderTest,
          practiceAheadRound: 0,
          onCommitGrade,
        })
      );
    });

    // Find the display button corresponding to rawIndex === 2 ('Trap Gamma' -> DIAG_GAMMA_2)
    const targetDisplayIdx = rotatedPass.rawIndices.indexOf(2);
    expect(targetDisplayIdx).toBeGreaterThanOrEqual(0);
    const optionButtons = Array.from(host.querySelectorAll('button'));
    await act(async () => {
      optionButtons[targetDisplayIdx].click();
    });

    const diagEl = host.querySelector('[data-concept-option-diagnosis="true"]');
    expect(diagEl).not.toBeNull();
    expect(diagEl?.textContent).toContain('DIAG_GAMMA_2');

    const remBtn = host.querySelector('[data-concept-remediation-btn="true"]') as HTMLButtonElement;
    expect(remBtn).not.toBeNull();
    expect(remBtn.textContent).toContain('没吃透？回看原课正反对比切片');

    // Click remediation button -> MUST await onCommitGrade BEFORE changing window.location.hash!
    act(() => {
      remBtn.click();
    });
    expect(onCommitGrade).toHaveBeenCalledTimes(1);
    expect(onCommitGrade).toHaveBeenCalledWith(
      expect.objectContaining({
        ratingNum: 1,
        isCorrect: false,
        pickedOptionText: 'Trap Gamma',
      })
    );
    expect(events).toEqual(['commit_started']);
    expect(window.location.hash).toBe('#/review/due');

    await act(async () => {
      resolveGradePromise();
    });
    expect(events).toEqual(['commit_started', 'commit_resolved']);
    expect(window.location.hash).toBe('#/foundation/grammar?unit=G01&stage=2');

    await act(async () => {
      root.unmount();
    });
    host.remove();
  });
});
