// @vitest-environment happy-dom
import 'fake-indexeddb/auto';
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildClinicHash, buildDeckHash, parseHashRoute } from '../src/app/Router';
import {
  addOrGetFsrsCard,
  db,
  enrollClinicRuleCards,
  enrollUnitToFsrs,
  recordMistakeEvent,
} from '../src/db/db';
import { isListeningZhSpoilerItem } from '../src/db/schema';
import { buildOrUpdateDailyPlan } from '../src/engine/localPlannerL0';
import { UNIFIED_TOPIC_LIST } from '../src/engine/semanticTokens';
import { injectLookupDictForTests } from '../src/engine/wordLookup';
import { FsrsView } from '../src/modules/FsrsView';
import { SpeakingView } from '../src/modules/SpeakingView';
import {
  AtomUnitPlayer,
  extractSpeakableEnglishFromDiagram,
} from '../src/features/foundation/AtomUnitPlayer';
import { FoundationHubView } from '../src/features/foundation/FoundationHubView';
import type { ClinicSpellingUnit, V8Manifest } from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function flushUi(ticks = 6) {
  for (let i = 0; i < ticks; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 25));
    });
  }
}

async function resetDb() {
  await db.fsrsCards.clear();
  await db.mistakeLedger.clear();
  await db.atomProgress.clear();
  await db.speakingTakes.clear();
  await db.audioBlobs.clear();
  await db.speakingItems.clear();
  await db.listeningItems.clear();
  await db.readingVocabItems.clear();
  await db.chapterMeta.clear();
  await db.studyPlans.clear();
  await db.profile.clear();
  localStorage.clear();
}

describe('V8.2.1 Red-Team P0/P1 Regression Suite', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    await resetDb();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    if (host) {
      host.remove();
      host = null;
    }
  });

  it('P0-1: routes atom:syntax:s100_* to sentences100 in Router and localPlannerL0 instead of AtomUnitPlayer dead-end', async () => {
    const built = buildClinicHash('atom:syntax:s100_l1', 'me');
    expect(built).toBe('#/practice/sentences100?tag=atom%3Asyntax%3As100_l1&from=me');

    const parsedDirect = parseHashRoute('#/clinic/atom%3Asyntax%3As100_l2?from=today');
    expect(parsedDirect).toEqual({
      top: 'practice',
      module: 'sentences100',
      filterTag: 'atom:syntax:s100_l2',
      from: 'today',
    });

    await recordMistakeEvent({
      module: 'reading',
      itemId: 'gr_01_q1',
      target: 'FALSE',
      userInput: 'TRUE',
      errorTags: ['subject_reversal'],
      deviceType: 'desktop-kb',
    });
    await recordMistakeEvent({
      module: 'reading',
      itemId: 'gr_02_q2',
      target: 'FALSE',
      userInput: 'TRUE',
      errorTags: ['subject_reversal'],
      deviceType: 'desktop-kb',
    });

    const manifestStub: V8Manifest = {
      packId: 'v8_manifest',
      version: '8.2.1',
      schemaVersion: 8,
      topicTags: [],
      contentVersions: {
        starter_public: '1',
        reading_vocab_core: '1',
        cat_placement: '1',
        clinic_spelling_units: '1',
        clinic_output_cards: '1',
        roots_drills: '1',
        root_lookup_index: '1',
        ielts_guides: '1',
        ielts_drills: '1',
        paraphrase_bank: '1',
        sentences_100: '1',
      },
      clinicAtomRegistry: [
        {
          atomId: 'atom:syntax:s100_l1',
          domain: 'clinic',
          group: 'syntax_tree',
          title: '第 1 级 · 简单句主干与介词括号剥离',
        },
        {
          atomId: 'atom:clinic:spell_double_consonant',
          domain: 'clinic',
          group: 'spelling_redline',
          title: '高频双写辅音',
        },
      ],
    };

    const plan = await buildOrUpdateDailyPlan(undefined, { manifest: manifestStub, dayKey: '2026-12-27' });
    const remStep = plan.playlist.find((s) => s.isRemediation);
    expect(remStep).toBeDefined();
    expect(remStep?.module).toBe('sentences100');
    expect(remStep?.filterTag).toBe('atom:syntax:s100_l1');
    expect(remStep?.atomId).toBe('atom:syntax:s100_l1');

    const nonRemClinic = plan.playlist.find((s) => !s.isRemediation && s.module === 'clinic');
    if (nonRemClinic) {
      expect(nonRemClinic.atomId).not.toMatch(/^atom:syntax:/);
    }
  });

  it('P0-2 & P1-1: FsrsView renders Chinese meaning on back face even for legacy answers=[word] cards and supports Chinese deck display/search', async () => {
    await addOrGetFsrsCard({
      itemId: 'byoc_vocab:ubiquitous',
      source: 'BYOC 个人语料',
      cardType: 'vocab',
      dueOffsetMs: -1000,
      snapshot: {
        word: 'ubiquitous',
        cardKind: 'reading_synonym',
        prompt: 'ubiquitous',
        answers: ['ubiquitous'],
        zhHint: 'adj. 无处不在的',
        detail: 'adj. 无处不在的',
      },
    });

    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // Before flip: Chinese meaning must stay hidden!
    expect(host!.textContent).toContain('ubiquitous');
    expect(host!.textContent).not.toContain('无处不在的');

    // Flip card -> back face MUST display Chinese meaning fallback
    const flipBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('点此翻面核对答案')
    );
    expect(flipBtn).toBeTruthy();
    await act(async () => {
      flipBtn!.click();
    });
    await flushUi();
    expect(host!.querySelector('[data-fsrs-back-meaning="true"]')?.textContent).toContain('无处不在的');

    // Switch to deck_list -> Chinese meaning shown (not duplicate English) & searchable in Chinese
    const deckBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('已入库检索')
    );
    expect(deckBtn).toBeTruthy();
    await act(async () => {
      deckBtn!.click();
    });
    await flushUi();
    expect(host!.textContent).toContain('adj. 无处不在的');

    const searchInput = host!.querySelector('input[type="search"]') as HTMLInputElement | null;
    expect(searchInput).toBeTruthy();
    await act(async () => {
      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;
      nativeSetter?.call(searchInput, '无处不在');
      searchInput!.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await flushUi();
    expect(host!.textContent).toContain('ubiquitous');
  });

  it('P0-3: SpeakingView excludes time_machine:* takes from IELTS Speaking archive count and groups', async () => {
    await db.speakingItems.put({
      itemId: 'spk_p2_env',
      module: 'speaking',
      part: 'part2_3',
      category: 'Place',
      topicTag: 'environment',
      title: 'Describe a quiet green park',
      linkedThemes: ['environment'],
      cueCard: 'Describe a quiet green park you enjoy visiting.',
      bullets: ['Where it is', 'What you do there'],
      sampleKeywords: 'green space, urban oasis',
      hiddenStoryNotes: 'Quiet morning walks.',
      part3Questions: [{ question: 'Why do cities need green parks?', angle_hint: 'wellbeing' }],
      collocations: [{ phrase: 'green space', zh: '绿地空间' }],
      tags: ['speaking'],
      contentHash: 'hash_spk_test',
    });
    const dummyBlob = new Blob(['test'], { type: 'audio/webm' });
    const nowTs = Date.now();
    await db.audioBlobs.bulkPut([
      {
        mediaId: 'take_ielts_1',
        blob: dummyBlob,
        mimeType: 'audio/webm',
        byteSize: dummyBlob.size,
        uploadStatus: 'local_only',
        createdAt: nowTs - 2000,
      },
      {
        mediaId: 'take_tm_1',
        blob: dummyBlob,
        mimeType: 'audio/webm',
        byteSize: dummyBlob.size,
        uploadStatus: 'local_only',
        createdAt: nowTs - 1000,
      },
    ]);
    await db.speakingTakes.bulkPut([
      {
        takeId: 'take_ielts_1',
        topicId: 'spk_p2_env',
        slotKey: 'part2_main',
        mediaId: 'take_ielts_1',
        hasLocalBlob: true,
        mimeType: 'audio/webm',
        durationSec: 45,
        recordedAt: nowTs - 2000,
        updatedAt: nowTs - 2000,
        pinned: true,
      },
      {
        takeId: 'take_tm_1',
        topicId: 'time_machine:tm_speak_city_change',
        slotKey: 'tm_1',
        mediaId: 'take_tm_1',
        hasLocalBlob: true,
        mimeType: 'audio/webm',
        durationSec: 90,
        recordedAt: nowTs - 1000,
        updatedAt: nowTs - 1000,
        pinned: true,
      },
    ]);

    await act(async () => {
      root!.render(
        React.createElement(SpeakingView, {
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // Archive button count MUST be 1 (excluding time_machine take), never 2!
    const archiveBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('历史多版录音库')
    );
    expect(archiveBtn?.textContent).toContain('(1 段)');
  });

  it('P0-4: academic_listening.json passages strictly align with UNIFIED_TOPIC_LIST (zero urban/society drift)', () => {
    const packPath = path.resolve(process.cwd(), 'public/packs/v8/academic_listening.json');
    const data = JSON.parse(fs.readFileSync(packPath, 'utf-8')) as {
      passages: Array<{ passageId: string; topicTag: string }>;
    };
    const allowed = new Set<string>(UNIFIED_TOPIC_LIST);
    expect(data.passages.length).toBeGreaterThanOrEqual(6);
    for (const p of data.passages) {
      expect(allowed.has(p.topicTag), `${p.passageId} has invalid topicTag ${p.topicTag}`).toBe(true);
    }
  });

  it('P1-2 & P1-3: enrollUnitToFsrs unifies Word Passport encounters/dedup and enrollClinicRuleCards supports multi-rule root keys', async () => {
    await db.readingVocabItems.put({
      itemId: 'lex:read:resilient',
      tier: 'reading_vocab',
      ladderTier: 'core',
      chapterId: 'rv_test_1',
      chapterTitle: 'Unit Test',
      word: 'resilient',
      phonetic: '/rɪˈzɪliənt/',
      pos: 'adj.',
      zh: '有韧性的；能迅速恢复的',
      cefr: 'B2',
      ieltsFocus: false,
      exampleEn: 'Coastal ecosystems are remarkably resilient after storms.',
      exampleZh: '沿海生态系统在风暴后具有惊人的恢复力。',
    });

    const added = await enrollUnitToFsrs('reading_vocab', 'rv_test_1', 10);
    expect(added).toBe(1);

    const card = await db.fsrsCards.get('vocab:lex:read:resilient');
    expect(card).toBeDefined();
    expect(card?.snapshot.prompt).toBe('resilient');
    expect(card?.snapshot.answers[0]).toBe('有韧性的；能迅速恢复的');
    expect(card?.snapshot.encounters?.length).toBe(1);
    expect(card?.snapshot.encounters?.[0]?.sentence).toContain('Coastal ecosystems');

    const rootAdded = await enrollClinicRuleCards({
      atomId: 'atom:root:port',
      badgeTitle: '词根 · port',
      cardType: 'root',
      rules: [
        {
          ruleIdx: 0,
          headline: 'port = carry',
          question: 'What does port mean?',
          options: ['carry', 'write', 'see'],
          correctIndex: 0,
          why: 'Latin portare means to carry.',
        },
        {
          ruleIdx: 1,
          headline: 'portable vs export',
          question: 'Which means carry out?',
          options: ['import', 'export', 'support'],
          correctIndex: 1,
          why: 'ex- (out) + port (carry).',
        },
      ],
    });
    expect(rootAdded).toBe(2);
    expect(await db.fsrsCards.get('root:port')).toBeDefined();
    expect(await db.fsrsCards.get('root:port:1')).toBeDefined();
  });

  it('V8.2.2 Foundation Plan A: shows collapsible tab guide, self-explanatory intake buttons, live unit enrolled count, and post-enroll Go-to-Deck CTA', async () => {
    await db.chapterMeta.put({
      chapterId: 'rv_ngsl_a2_01',
      tier: 'reading_vocab',
      ladderTier: 'rehab',
      title: 'Unit 01 · 复健基石词',
      subtitle: 'NGSL A2 基础高频词',
      itemCount: 1,
    });
    await db.readingVocabItems.put({
      itemId: 'lex:read:ability',
      tier: 'reading_vocab',
      ladderTier: 'rehab',
      chapterId: 'rv_ngsl_a2_01',
      chapterTitle: 'Unit 01 · 复健基石词',
      word: 'ability',
      phonetic: '/əˈbɪləti/',
      pos: 'n.',
      zh: '能力，才能',
      cefr: 'A2',
      ieltsFocus: false,
      exampleEn: 'She has the ability to explain complex ideas clearly.',
    });

    let wentToDeck = false;
    await act(async () => {
      root!.render(
        React.createElement(FoundationHubView, {
          tab: 'vocab',
          course: 'vocab_ladder',
          onSelectTab: () => {},
          onOpenClinicAtom: () => {},
          onSelectFausaAct: () => {},
          onGoDeck: () => {
            wentToDeck = true;
          },
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // Focused vocab_ladder studio: no topic filter bar on difficulty-tiered ladder
    expect(host!.querySelector('[data-vocab-ladder-studio="true"]')).toBeTruthy();
    expect(host!.querySelector('[data-vocab-topic-filter="true"]')).toBeNull();

    // Click "+25 加入复习" -> updates live enrolled badge and shows Go-to-Deck banner
    const enrollBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('+25 加入复习')
    );
    expect(enrollBtn).toBeTruthy();
    await act(async () => {
      enrollBtn!.click();
    });
    await flushUi();

    expect(host!.querySelector('[data-unit-enrolled-badge="rv_ngsl_a2_01"]')?.textContent).toContain(
      '已加入复习 1'
    );
    const banner = host!.querySelector('[data-enroll-feedback-banner="true"]');
    expect(banner).toBeTruthy();

    const goDeckBtn = Array.from(banner!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('去复习本开背')
    );
    expect(goDeckBtn).toBeTruthy();
    await act(async () => {
      goDeckBtn!.click();
    });
    expect(wentToDeck).toBe(true);

    // Collocations focused studio shows the real unified topic filter bar
    await act(async () => {
      root!.render(
        React.createElement(FoundationHubView, {
          tab: 'vocab',
          course: 'collocations',
          onSelectTab: () => {},
          onOpenClinicAtom: () => {},
          onSelectFausaAct: () => {},
          onGoDeck: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi();
    expect(host!.querySelector('[data-vocab-topic-filter="true"]')).toBeTruthy();
  });

  it('V8.2.3 FsrsView: keeps E->C sentence unmasked with highlighted word + speak-sentence button, shows total due count when >15, and still masks spelling cards', async () => {
    // 1. Seed 16 due E->C vocab cards so batch is 1/15 out of 16 total due
    for (let i = 0; i < 16; i++) {
      await addOrGetFsrsCard({
        itemId: `lex:read:acc_${i}`,
        source: 'Unit 01',
        cardType: 'vocab',
        dueOffsetMs: -10000 + i * 100,
        snapshot: {
          word: i === 0 ? 'accurately' : `word${i}`,
          cardKind: 'reading_synonym',
          prompt: i === 0 ? 'accurately' : `word${i}`,
          answers: [i === 0 ? '准确地' : `中文${i}`],
          zhHint: i === 0 ? '准确地' : `中文${i}`,
          contextSentence:
            i === 0
              ? 'Modern weather satellites predict coastal storms far more accurately now.'
              : `Sample sentence for word${i}.`,
        },
      });
    }

    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // Batch progress explains 1/15 out of 16 total due
    expect(host!.textContent).toContain('本批 1 / 15（今日共 16 张到期，每批 15 张）');
    // Top button clearly says 读单词, context sentence shows full word (no blank!) + 听例句 button
    expect(host!.textContent).toContain('读单词');
    const ctxEl = host!.querySelector('[data-fsrs-context-sentence="true"]');
    expect(ctxEl?.textContent).toContain('accurately');
    expect(ctxEl?.textContent).not.toContain('________');
    expect(host!.querySelector('[data-fsrs-speak-sentence="true"]')).toBeTruthy();
    // Chinese meaning still strictly hidden before flip
    expect(host!.textContent).not.toContain('准确地');

    // 2. Verify spelling card STILL masks contextSentence and hides 听例句 before flip
    await db.fsrsCards.clear();
    await addOrGetFsrsCard({
      itemId: 'lis:accommodation',
      source: '听力拼写',
      cardType: 'spell',
      dueOffsetMs: -1000,
      snapshot: {
        word: 'accommodation',
        cardKind: 'listening_spell',
        prompt: 'n. 住宿',
        answers: ['accommodation'],
        contextSentence: 'Students must book campus accommodation before August.',
      },
    });

    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    const spellCtx = host!.querySelector('[data-fsrs-context-sentence="true"]');
    expect(spellCtx?.textContent).toContain('________');
    expect(spellCtx?.textContent).not.toContain('accommodation');
    expect(host!.querySelector('[data-fsrs-speak-sentence="true"]')).toBeNull();
  });

  it('V8.2.4 Clinic & Dictation: hides numeric Chinese spoiler before submit, hides Chinese-mixed Step 1 TTS, and deep-links Step 3 settlement pills into filtered deck', async () => {
    // 1. Router deck deep-link round-trip (V9 canonical Review Hub + legacy `#/me/deck` backward compat)
    const ruleHash = buildDeckHash({ mode: 'deck_list', cardType: 'rule' });
    expect(ruleHash).toBe('#/review/cards?type=rule');
    expect(parseHashRoute(ruleHash)).toEqual({
      top: 'review',
      section: 'cards',
      cardType: 'rule',
    });
    expect(parseHashRoute('#/me/deck?mode=deck_list&type=rule')).toEqual({
      top: 'review',
      section: 'cards',
      cardType: 'rule',
    });

    // 2. isListeningZhSpoilerItem flags numeric/date/currency/day items
    expect(isListeningZhSpoilerItem({ word: '400', pos: 'num.', tags: ['numbers'] })).toBe(true);
    expect(isListeningZhSpoilerItem({ word: 'Wednesday', pos: 'n.', tags: ['days_months'] })).toBe(true);
    expect(isListeningZhSpoilerItem({ word: 'accommodation', pos: 'n.', tags: ['double_consonant'] })).toBe(false);

    await db.listeningItems.put({
      itemId: 'lis_num_400',
      module: 'listening',
      chapterId: 'ch_num',
      chapterTitle: '数字金额',
      word: '400',
      answers: ['400'],
      wordLimit: 'ONE WORD AND/OR A NUMBER',
      phonetic: '/fɔː ˈhʌndrəd/',
      pos: 'num.',
      zh: '四百微克叶酸含量',
      contextBefore: 'Health guidelines advise taking',
      contextAfter: 'micrograms of folic acid daily.',
      speakText: 'Health guidelines advise taking 400 micrograms of folic acid daily.',
      tags: ['numbers'],
      contentHash: 'h_400',
    });

    const spellUnit: ClinicSpellingUnit = {
      atomId: 'atom:clinic:spell_numbers_currency',
      domain: 'clinic',
      group: 'spelling_redline',
      title: '数字、金额与时间格式红线',
      subtitle: '专杀 13 vs 30 尾音、小数点、货币符号与 12/24 小时制听写失分',
      rules: ['重音辨 -teen/-ty'],
      itemIds: ['lis_num_400'],
      itemCount: 1,
      diagram: {
        headline: '数字听写三秒自检',
        wrongExample: '£13.50 听成 £30.50',
        rightExample: 'thirTEEN（尾重读+长 /i:/）vs THIRty（首重读+短 /i/）',
        explanation: '听音先锁重音位置。',
      },
      consolidationRules: [
        {
          ruleIdx: 1,
          headline: '-teen vs -ty 重音辨别',
          question: 'thirteen 的重音在哪里？',
          options: ['尾音节 -teen', '首音节 thir-', '无重音'],
          correctIndex: 0,
          why: '-teen 尾音节重读且元音偏长。',
        },
      ],
    };

    const openedDeckCalls: Array<{ mode: string; cardType: string }> = [];
    await act(async () => {
      root!.render(
        React.createElement(AtomUnitPlayer, {
          atomId: spellUnit.atomId,
          initialSpellingUnit: spellUnit,
          onOpenDeck: (p) => openedDeckCalls.push(p),
          onExit: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // Step 1: plain-Chinese step labels & clean English-only TTS button preserved
    expect(host!.textContent).toContain('1. 要点速览');
    expect(host!.querySelector('[data-clinic-diagram-speak="true"]')).toBeTruthy();
    const speakText = extractSpeakableEnglishFromDiagram(
      'thirTEEN（尾重读+长 /iː/）vs THIRty（首重读+短 /i/）；统一记 £13.50 / $45 / 9.30 a.m.'
    );
    expect(speakText).not.toMatch(/[\u4e00-\u9fff]/);
    expect(speakText).toContain('thirTEEN');
    expect(speakText).toContain('£13.50');
    expect(
      extractSpeakableEnglishFromDiagram('en·vi·ron·ment / ac-com-modation (ad+com+mod)')
    ).toBe('environment, accommodation');

    // Advance to Step 2
    const enterStep2 = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始 1 题练习')
    );
    expect(enterStep2).toBeTruthy();
    await act(async () => {
      enterStep2!.click();
    });
    await flushUi();

    // Step 2 before submit: MUST NOT spoil "四百微克叶酸含量"!
    expect(host!.textContent).not.toContain('四百微克叶酸含量');
    expect(host!.querySelector('[data-spell-zh-hidden="true"]')).toBeTruthy();

    // Submit wrong answer ("300") so both rule card and missed spelling word get enrolled
    const input = host!.querySelector('input[type="text"]') as HTMLInputElement | null;
    expect(input).toBeTruthy();
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
      setter?.call(input, '300');
      input!.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const submitBtn = Array.from(host!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '核对'
    );
    expect(submitBtn).toBeTruthy();
    await act(async () => {
      submitBtn!.click();
    });
    await flushUi();

    // After submit, Chinese meaning is revealed
    expect(host!.textContent).toContain('四百微克叶酸含量');

    // Finish into Step 3 settlement -> click both deep-link pills
    const finishBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('完成练习并保存要点卡')
    );
    expect(finishBtn).toBeTruthy();
    await act(async () => {
      finishBtn!.click();
    });
    await flushUi();

    const rulePill = host!.querySelector('[data-settlement-open-rules="true"]') as HTMLButtonElement | null;
    const missedPill = host!.querySelector('[data-settlement-open-missed="true"]') as HTMLButtonElement | null;
    expect(rulePill).toBeTruthy();
    expect(missedPill).toBeTruthy();

    await act(async () => {
      rulePill!.click();
      missedPill!.click();
    });
    expect(openedDeckCalls).toEqual([
      { mode: 'deck_list', cardType: 'rule' },
      { mode: 'deck_list', cardType: 'spell' },
    ]);
  });

  it('V8.2.7 Syllable Principles & Post-Reveal Scaffold: clinic_phonetics has 4 syl + 4 stress cards and FsrsView reveals syllable breakdown strictly AFTER flip', async () => {
    const phoneticsPath = path.resolve(process.cwd(), 'public/packs/v8/clinic_phonetics.json');
    const phonetics = JSON.parse(fs.readFileSync(phoneticsPath, 'utf-8')) as {
      totalStressCards: number;
      stressCards: Array<{ cardId: string; title: string }>;
    };
    expect(phonetics.totalStressCards).toBe(8);
    expect(phonetics.stressCards.filter((c) => c.cardId.startsWith('syl_')).length).toBe(4);
    expect(phonetics.stressCards.filter((c) => c.cardId.startsWith('stress_')).length).toBe(4);

    injectLookupDictForTests({
      version: 'test-v827',
      entries: {
        environment: {
          p: '/ɪnˈvaɪrənmənt/',
          s: 'en·VI·ron·ment',
          pos: 'n.',
          zh: '环境',
          cefr: 'B1',
        },
      },
      inflections: {},
    });

    await addOrGetFsrsCard({
      itemId: 'lex:read:environment',
      source: 'Unit 01',
      cardType: 'vocab',
      dueOffsetMs: -1000,
      snapshot: {
        word: 'environment',
        cardKind: 'reading_synonym',
        prompt: 'environment',
        answers: ['环境'],
        zhHint: '环境',
      },
    });

    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // Strictly hidden before flip!
    expect(host!.querySelector('[data-fsrs-syllables-back="true"]')).toBeNull();
    expect(host!.textContent).not.toContain('en·VI·ron·ment');

    // Revealed strictly after flip!
    const flipBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('点此翻面核对答案')
    );
    expect(flipBtn).toBeTruthy();
    await act(async () => {
      flipBtn!.click();
    });
    await flushUi();
    expect(host!.querySelector('[data-fsrs-syllables-back="true"]')?.textContent).toContain(
      'en·VI·ron·ment'
    );

    injectLookupDictForTests(null);
  });

  it('V8.2.8 Plain-Chinese UI & Clinic Peer Tabs: removes redundant back button, removes duplicate phonetics CTA, and renders standalone syllable & stress headings', async () => {
    const phoneticsPack = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'public/packs/v8/clinic_phonetics.json'), 'utf-8')
    );
    const spellingPack = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'public/packs/v8/clinic_spelling_units.json'), 'utf-8')
    );
    const outputPack = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'public/packs/v8/clinic_output_cards.json'), 'utf-8')
    );

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('clinic_phonetics.json')) {
        return new Response(JSON.stringify(phoneticsPack), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      if (url.includes('clinic_spelling_units.json')) {
        return new Response(JSON.stringify(spellingPack), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      if (url.includes('clinic_output_cards.json')) {
        return new Response(JSON.stringify(outputPack), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response('', { status: 404 });
    });

    await act(async () => {
      root!.render(
        React.createElement(FoundationHubView, {
          tab: 'clinic',
          onSelectTab: () => {},
          onOpenClinicAtom: () => {},
          onSelectFausaAct: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // V9 5-studio shelf lobby: clean plain-Chinese titles & zero jargon
    expect(host!.querySelector('[data-foundation-shelf="true"]')).toBeTruthy();
    expect(host!.textContent).toContain('词汇与词块工坊');
    expect(host!.textContent).toContain('语音与拼写工坊');
    expect(host!.textContent).toContain('语法骨架与纠错工坊');
    expect(host!.textContent).toContain('句子工坊');
    expect(host!.textContent).toContain('分级精读与视听馆');
    expect(host!.textContent).not.toContain('红线诊所总览');
    expect(host!.textContent).not.toContain('排雷急救箱');
    expect(host!.textContent).not.toContain('进入辨音与重音诊所');

    // Open sound & spelling studio -> NO redundant "返回诊所总览" / "返回列表" button
    const phoneticsCard = host!.querySelector(
      '[data-shelf-course-card="sound_spelling"]'
    ) as HTMLButtonElement;
    expect(phoneticsCard).toBeTruthy();
    await act(async () => {
      phoneticsCard.click();
    });
    await flushUi();
    expect(host!.textContent).toContain('返回英语基础');
    expect(host!.textContent).not.toContain('返回诊所总览');
    expect(host!.textContent).not.toContain('返回列表');

    // Open syllable & stress tab -> standalone headings (NO dangling "第二部分")
    const rulesBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('音节拼读与重音规律')
    );
    expect(rulesBtn).toBeTruthy();
    await act(async () => {
      rulesBtn!.click();
    });
    await flushUi();
    expect(host!.textContent).toContain('听音拼词：4 条音节底层原理');
    expect(host!.textContent).toContain('读准重音：4 条多音节重音规律');
    expect(host!.textContent).not.toContain('第二部分');

    fetchSpy.mockRestore();
  });
});
