// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DualModeSentenceBuilder } from '../src/components/DualModeSentenceBuilder';
import {
  expandOptionalAnswerBrackets,
  gradeEnglishInput,
  normalizeSmartQuotesAndDashes,
} from '../src/engine/gradeEnglishInput';
import { isAnswerAccepted } from '../src/engine/spellDiff';
import { gradeAcademicListeningQuestion } from '../src/features/ielts/AcademicListeningPanel';
import { evaluateGradedReadingSubmission } from '../src/features/reading/GradedReadingPlayer';
import { gradeHundredSentenceBackTranslation } from '../src/modules/HundredSentencesView';
import type { CorpusPack } from '../src/types/pack';
import type {
  V8AcademicListeningQuestion,
  V8ClinicSpellingPack,
  V8GradedReadingPassage,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

describe('V9 PR-1.5a Unified English Grader (gradeEnglishInput) & Spelling Unit Purity', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    vi.restoreAllMocks();
  });

  it('normalizes iPadOS/Safari smart curly apostrophes, quotes, and typographic dashes', () => {
    expect(normalizeSmartQuotesAndDashes('don’t ‘panic’ “well–known”')).toBe(
      'don\'t \'panic\' "well-known"'
    );
    expect(gradeEnglishInput('don’t', "don't").isCorrect).toBe(true);
    expect(gradeEnglishInput("don't", 'don’t').isCorrect).toBe(true);
    expect(gradeEnglishInput('children’s museum', "children's museum").isCorrect).toBe(true);
    expect(gradeEnglishInput('students’ union', "students' union").isCorrect).toBe(true);
    // Plural possessive vs singular possessive must NOT cross-match
    expect(gradeEnglishInput('student’s union', "students' union").isCorrect).toBe(false);
  });

  it('expands optional leading bracketed articles/determiners in answer keys without wildcarding user input', () => {
    expect(expandOptionalAnswerBrackets('(a) deposit')).toEqual(['deposit', 'a deposit']);
    expect(expandOptionalAnswerBrackets('(the) library')).toEqual(['library', 'the library']);

    expect(gradeEnglishInput('deposit', '(a) deposit').isCorrect).toBe(true);
    expect(gradeEnglishInput('a deposit', '(a) deposit').isCorrect).toBe(true);
    expect(gradeEnglishInput('the deposit', '(a) deposit').isCorrect).toBe(false);

    expect(gradeEnglishInput('library', '(the) library').isCorrect).toBe(true);
    expect(gradeEnglishInput('the library', '(the) library').isCorrect).toBe(true);
    expect(gradeEnglishInput('a library', '(the) library').isCorrect).toBe(false);

    expect(gradeEnglishInput('youth hostel', '(a/the) youth hostel').isCorrect).toBe(true);
    expect(gradeEnglishInput('a youth hostel', '(a/the) youth hostel').isCorrect).toBe(true);
    expect(gradeEnglishInput('the youth hostel', '(a/the) youth hostel').isCorrect).toBe(true);
  });

  it('supports hyphen <-> space compound equivalence without merging distinct unrelated tokens', () => {
    expect(gradeEnglishInput('well known', 'well-known').isCorrect).toBe(true);
    expect(gradeEnglishInput('well-known', 'well known').isCorrect).toBe(true);
    expect(gradeEnglishInput('part time', 'part-time').isCorrect).toBe(true);
    expect(gradeEnglishInput('part-time', 'part time').isCorrect).toBe(true);
    expect(gradeEnglishInput('up to date', 'up-to-date').isCorrect).toBe(true);
    expect(gradeEnglishInput('drop in center', 'drop-in centre').isCorrect).toBe(true);

    // Must NOT smash distinct tokens into one single token or vice versa
    expect(gradeEnglishInput('wellknown', 'well-known').isCorrect).toBe(false);
    expect(gradeEnglishInput('parttime', 'part-time').isCorrect).toBe(false);
    expect(gradeEnglishInput('alot', 'a lot').isCorrect).toBe(false);
    expect(gradeEnglishInput('everyday', 'every day').isCorrect).toBe(false);

    // Must NOT corrupt negative numbers or numeric ranges
    expect(gradeEnglishInput('5', '-5').isCorrect).toBe(false);
    expect(gradeEnglishInput('10 15', '10-15').isCorrect).toBe(false);
  });

  it('evaluates multi-answer acceptedAnswers arrays and reports matchedAnswer', () => {
    const res1 = gradeEnglishInput('9.30 am', {
      acceptedAnswers: ['9:30 a.m.', '9.30 am', '9:30 am'],
    });
    expect(res1.isCorrect).toBe(true);
    expect(res1.matchedAnswer).toBe('9.30 am');

    const res2 = gradeEnglishInput('inquiries', ['(an) enquiry', 'enquiries']);
    expect(res2.isCorrect).toBe(true);
    expect(res2.matchedAnswer).toBe('enquiries');

    expect(isAnswerAccepted(['(the) sports centre', 'leisure centre'], 'sports center')).toBe(
      true
    );
  });

  it('equates core British and American spelling pairs in both directions', () => {
    const ukUsPairs: ReadonlyArray<readonly [string, string]> = [
      ['centre', 'center'],
      ['theatre', 'theater'],
      ['metre', 'meter'],
      ['litre', 'liter'],
      ['fibre', 'fiber'],
      ['colour', 'color'],
      ['favour', 'favor'],
      ['behaviour', 'behavior'],
      ['neighbour', 'neighbor'],
      ['labour', 'labor'],
      ['honour', 'honor'],
      ['humour', 'humor'],
      ['organisation', 'organization'],
      ['realise', 'realize'],
      ['recognise', 'recognize'],
      ['analyse', 'analyze'],
      ['apologise', 'apologize'],
      ['criticise', 'criticize'],
      ['emphasise', 'emphasize'],
      ['travelling', 'traveling'],
      ['travelled', 'traveled'],
      ['traveller', 'traveler'],
      ['cancelling', 'canceling'],
      ['cancelled', 'canceled'],
      ['modelling', 'modeling'],
      ['labelled', 'labeled'],
      ['counsellor', 'counselor'],
      ['programme', 'program'],
      ['catalogue', 'catalog'],
      ['dialogue', 'dialog'],
      ['defence', 'defense'],
      ['offence', 'offense'],
      ['licence', 'license'],
      ['practise', 'practice'],
      ['grey', 'gray'],
      ['jewellery', 'jewelry'],
      ['cheque', 'check'],
      ['tyre', 'tire'],
      ['enrolment', 'enrollment'],
      ['fulfil', 'fulfill'],
      ['skilful', 'skillful'],
    ];

    for (const [uk, us] of ukUsPairs) {
      expect(gradeEnglishInput(us, uk).isCorrect, `US "${us}" should match UK "${uk}"`).toBe(true);
      expect(gradeEnglishInput(uk, us).isCorrect, `UK "${uk}" should match US "${us}"`).toBe(true);
    }
  });

  it('strictly rejects singular/plural, tense/aspect, lexical-pair, and number discrepancies (Guardrails §4.2)', () => {
    // Singular vs plural
    expect(gradeEnglishInput('student', 'students').isCorrect).toBe(false);
    expect(gradeEnglishInput('students', 'student').isCorrect).toBe(false);
    expect(gradeEnglishInput('centers', 'centre').isCorrect).toBe(false);
    expect(gradeEnglishInput('centre', 'centers').isCorrect).toBe(false);
    expect(gradeEnglishInput('summary', 'summaries').isCorrect).toBe(false);
    expect(gradeEnglishInput('labor cost', 'labour costs').isCorrect).toBe(false);

    // Verb tense / aspect
    expect(gradeEnglishInput('travel', 'travelled').isCorrect).toBe(false);
    expect(gradeEnglishInput('travelling', 'traveled').isCorrect).toBe(false);
    expect(gradeEnglishInput('walk', 'walked').isCorrect).toBe(false);
    expect(gradeEnglishInput('walked', 'walking').isCorrect).toBe(false);
    expect(gradeEnglishInput('go', 'went').isCorrect).toBe(false);
    expect(gradeEnglishInput('organize', 'organized').isCorrect).toBe(false);

    // Distinct English words that are NOT UK/US variants in either variety
    expect(gradeEnglishInput('advise', 'advice').isCorrect).toBe(false);
    expect(gradeEnglishInput('devise', 'device').isCorrect).toBe(false);

    // Numeric discrepancies
    expect(gradeEnglishInput('13', '30').isCorrect).toBe(false);
    expect(gradeEnglishInput('30', '13').isCorrect).toBe(false);
    expect(gradeEnglishInput('15', '50').isCorrect).toBe(false);
    expect(gradeEnglishInput('14', '40').isCorrect).toBe(false);
    expect(gradeEnglishInput('2015', '2016').isCorrect).toBe(false);
    expect(gradeEnglishInput('£13.50', '£30.50').isCorrect).toBe(false);
  });

  it('integrates with AcademicListeningPanel, GradedReadingPlayer, HundredSentencesView, and DualModeSentenceBuilder', async () => {
    // 1. AcademicListeningPanel gap question
    const listeningGapQ: V8AcademicListeningQuestion = {
      questionId: 'al_test_gap',
      qType: 'gap_completion',
      prompt: 'Students must submit written ________ before Friday.',
      answer: '(the) programme',
      wordLimit: 2,
      evidenceTurnIndex: 1,
      evidenceQuote: 'submit the programme before Friday',
      distractorNoteZh: '干扰项为口头汇报',
      explanationZh: '填 programme / program',
      errorTag: 'silent_letter',
      tutorGuide: {
        stepByStep: ['定位截止日期前的提交物', '核对单复数与英美拼写'],
        commonQuestions: [{ q: '美式拼写算对吗？', a: 'program 与 programme 均判正确。' }],
      },
    };
    expect(gradeAcademicListeningQuestion(listeningGapQ, 'program', 42).correct).toBe(true);
    expect(gradeAcademicListeningQuestion(listeningGapQ, 'the program', 42).correct).toBe(true);
    expect(gradeAcademicListeningQuestion(listeningGapQ, 'programs', 42).correct).toBe(false);

    // 2. GradedReadingPlayer gap_completion question (real production passage `gr_full_01` with `labour costs`)
    const gradedReadingPack = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'v8/graded_reading.json'), 'utf-8')
    ) as { passages: V8GradedReadingPassage[] };
    const labourPassage = gradedReadingPack.passages.find((p) =>
      p.questions.some((q) => q.qType === 'gap_completion' && q.answer === 'labour costs')
    )!;
    expect(labourPassage).toBeDefined();
    const labourQ = labourPassage.questions.find((q) => q.answer === 'labour costs')!;
    const usOut = evaluateGradedReadingSubmission({
      passage: labourPassage,
      answers: { [labourQ.questionId]: 'labor costs' },
      attemptSeed: 'seed_1',
    }).outcomes.find((o) => o.questionId === labourQ.questionId);
    expect(usOut?.isCorrect).toBe(true);

    const wrongPluralOut = evaluateGradedReadingSubmission({
      passage: labourPassage,
      answers: { [labourQ.questionId]: 'labor cost' },
      attemptSeed: 'seed_1',
    }).outcomes.find((o) => o.questionId === labourQ.questionId);
    expect(wrongPluralOut?.isCorrect).toBe(false);

    // 3. HundredSentencesView back-translation helper
    expect(
      gradeHundredSentenceBackTranslation(
        'They don’t realize the neighbor’s center is well known.',
        "They don't realise the neighbour's centre is well-known."
      )
    ).toBe(true);

    // 4. DualModeSentenceBuilder DOM word-by-word typing with iPad curly apostrophe & US spelling
    const onSolved = vi.fn();
    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(DualModeSentenceBuilder, {
          questionId: 'sb_v9_test',
          zhPrompt: '他们没有意识到市中心很著名。',
          chunks: ["They don't", 'realise', 'the centre.'],
          fullSentence: "They don't realise the centre.",
          forceKeyboardOnly: true,
          onSolved,
        })
      );
    });

    const typeWord = async (wordWithOptionalSpace: string) => {
      const input = container.querySelector('input[type="text"]') as HTMLInputElement;
      expect(input).not.toBeNull();
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      await act(async () => {
        setter?.call(input, wordWithOptionalSpace);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    };

    await typeWord('They ');
    await typeWord('don’t '); // iPad Safari smart curly apostrophe!
    await typeWord('realize '); // US -ize for UK -ise!
    await typeWord('the ');
    await typeWord('center'); // US -er for UK -re on final word!

    expect(onSolved).toHaveBeenCalledTimes(1);
    expect(container.textContent).toContain('整句盲敲通关');
  });

  it('enforces 100% mutual exclusion and zero cross-contamination across all 6 clinic_spelling_units', () => {
    const starter = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8')
    ) as CorpusPack;
    const spellingPack = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'v8/clinic_spelling_units.json'), 'utf-8')
    ) as V8ClinicSpellingPack;

    const lisById = new Map(starter.listening.map((it) => [it.itemId, it]));
    const claimed = new Map<string, string>();
    const dayMonthRe =
      /\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december)\b/i;
    const consonantIesRe = /[bcdfghjklmnpqrstvwxz]ies$/i;

    expect(spellingPack.units).toHaveLength(6);
    for (const unit of spellingPack.units) {
      expect(unit.itemIds.length).toBeGreaterThanOrEqual(30);
      for (const iid of unit.itemIds) {
        expect(claimed.has(iid), `Duplicate itemId ${iid} across units`).toBe(false);
        claimed.set(iid, unit.atomId);
        const item = lisById.get(iid);
        expect(item).toBeDefined();
        const w = item!.word.trim();
        const rules = item!.rules ?? [];
        if (unit.atomId === 'atom:clinic:spell_letters_postcodes') {
          expect(dayMonthRe.test(w)).toBe(false);
          expect(rules.includes('days_months')).toBe(false);
        }
        if (unit.atomId === 'atom:clinic:spell_numbers_currency') {
          expect(dayMonthRe.test(w)).toBe(false);
          expect(rules.includes('dates')).toBe(false);
          expect(rules.includes('letter_spelling')).toBe(false);
        }
        if (unit.atomId === 'atom:clinic:spell_dates_days') {
          expect(
            dayMonthRe.test(w) || rules.includes('dates') || rules.includes('days_months')
          ).toBe(true);
        }
        if (unit.atomId === 'atom:clinic:spell_silent_suffixes') {
          expect(/\d/.test(w)).toBe(false);
          expect(consonantIesRe.test(w)).toBe(false);
          expect(dayMonthRe.test(w)).toBe(false);
        }
      }
    }
  });
});
