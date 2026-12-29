// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addOrGetFsrsCard,
  clearV8MemoryCaches,
  db,
  FSRS_MASTERED_STABILITY_DAYS,
  injectV8ManifestForTests,
  loadV8TrackPack,
  upsertReadingVocabPack,
} from '../src/db/db';
import { buildPrewarmPackUrls, resetPackPrewarmerForTests } from '../src/engine/packPrewarmer';
import {
  computeMultiTrackSyllabusCoverage,
  hasExamSyllabusTag,
} from '../src/features/foundation/VocabLadderPanel';
import {
  evaluatePassageExamSubmission,
  preparePassageMcqOptions,
  type PassageExamPassage,
} from '../src/features/reading/PassageExamPlayer';
import { getTrackDescriptor } from '../src/tracks/registry';
import { ReadingVocabPackSchema } from '../src/types/pack';
import {
  V8GeneralChunksPackSchema,
  V8ManifestSchema,
  V8TrackBenchmarkPackSchema,
} from '../src/types/v8';

const PUBLIC_DIR = path.resolve(__dirname, '../public');
const PACKS_DIR = path.join(PUBLIC_DIR, 'packs');
const PACKS_V8_DIR = path.join(PACKS_DIR, 'v8');
const AUDIO_V8_DIR = path.join(PUBLIC_DIR, 'audio', 'v8');
const HANZI_RE = /[\u4e00-\u9fff]/g;

function readJsonFile(absPath: string): unknown {
  return JSON.parse(fs.readFileSync(absPath, 'utf-8'));
}

function countHanzi(text: string): number {
  return (text.match(HANZI_RE) || []).length;
}

describe('PR-3.1 — Multi-Syllabus examTags, Zero-Duplicate Cross-Track Coverage & CET-4/CET-6/General Packs + Sprites', () => {
  beforeEach(async () => {
    clearV8MemoryCaches();
    resetPackPrewarmerForTests();
    await db.delete();
    await db.open();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearV8MemoryCaches();
  });

  it('1) validates examTags distribution across reading_vocab_core.json & general_chunks.json and preserves examTags in IndexedDB', async () => {
    const vocabPack = ReadingVocabPackSchema.parse(
      readJsonFile(path.join(PACKS_DIR, 'reading_vocab_core.json'))
    );
    const chunksPack = V8GeneralChunksPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'general_chunks.json'))
    );

    expect(vocabPack.items.length).toBeGreaterThanOrEqual(2900);
    expect(chunksPack.items.length).toBeGreaterThanOrEqual(120);

    const cet4Vocab = vocabPack.items.filter((x) => hasExamSyllabusTag(x, 'cet4'));
    const cet6Vocab = vocabPack.items.filter((x) => hasExamSyllabusTag(x, 'cet6'));
    const ieltsVocab = vocabPack.items.filter((x) => hasExamSyllabusTag(x, 'ielts'));
    const cet6UpperOnly = vocabPack.items.filter(
      (x) => hasExamSyllabusTag(x, 'cet6') && !hasExamSyllabusTag(x, 'cet4')
    );
    const allThreeShared = vocabPack.items.filter(
      (x) =>
        hasExamSyllabusTag(x, 'ielts') &&
        hasExamSyllabusTag(x, 'cet4') &&
        hasExamSyllabusTag(x, 'cet6')
    );

    expect(cet4Vocab.length).toBeGreaterThan(1800);
    expect(cet6Vocab.length).toBeGreaterThan(cet4Vocab.length + 250);
    expect(ieltsVocab.length).toBeGreaterThan(1500);
    expect(cet6UpperOnly.length).toBeGreaterThan(250);
    expect(allThreeShared.length).toBeGreaterThan(1000);

    const cet4Chunks = chunksPack.items.filter((c) => c.examTags?.includes('cet4'));
    const cet6Chunks = chunksPack.items.filter((c) => c.examTags?.includes('cet6'));
    const ieltsChunks = chunksPack.items.filter((c) => c.examTags?.includes('ielts'));
    expect(cet4Chunks.length).toBeGreaterThanOrEqual(100);
    expect(cet6Chunks.length).toBeGreaterThan(cet4Chunks.length);
    expect(ieltsChunks.length).toBeGreaterThanOrEqual(120);

    // Verify IndexedDB upsertReadingVocabPack preserves examTags lossless
    const sampleUnit = vocabPack.units[0];
    const sampleSlice = vocabPack.items.slice(0, 40);
    const upsertRes = await upsertReadingVocabPack({
      packId: vocabPack.packId,
      version: vocabPack.version,
      units: [sampleUnit],
      items: sampleSlice,
    });
    expect(upsertRes.imported).toBe(40);
    const storedRow = await db.readingVocabItems.get(sampleSlice[0].itemId);
    expect(storedRow?.examTags).toEqual(sampleSlice[0].examTags);
  });

  it('2) computes real-time CET-4 / CET-6 / IELTS / General syllabus coverage from screened & FSRS-mastered items with ZERO duplicate FSRS cards across tracks', async () => {
    const vocabPack = ReadingVocabPackSchema.parse(
      readJsonFile(path.join(PACKS_DIR, 'reading_vocab_core.json'))
    );
    const chunksPack = V8GeneralChunksPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'general_chunks.json'))
    );

    const sharedTriWord = vocabPack.items.find(
      (x) =>
        x.examTags?.includes('ielts') &&
        x.examTags?.includes('cet4') &&
        x.examTags?.includes('cet6')
    )!;
    const cet6OnlyWord = vocabPack.items.find(
      (x) =>
        x.examTags?.includes('cet6') &&
        !x.examTags?.includes('cet4') &&
        !x.examTags?.includes('ielts')
    )!;
    const ieltsOnlyWord = vocabPack.items.find(
      (x) =>
        x.examTags?.includes('ielts') &&
        !x.examTags?.includes('cet4') &&
        !x.examTags?.includes('cet6')
    )!;
    const sharedChunk = chunksPack.items.find(
      (c) =>
        c.examTags?.includes('ielts') &&
        c.examTags?.includes('cet4') &&
        c.examTags?.includes('cet6')
    )!;

    // Attempting to enroll the same shared word twice (e.g. after switching track) creates ONLY 1 FSRS card
    const firstEnroll = await addOrGetFsrsCard({
      itemId: sharedTriWord.itemId,
      source: 'Unit 01',
      cardType: 'vocab',
      snapshot: {
        word: sharedTriWord.word,
        cardKind: 'reading_synonym',
        prompt: sharedTriWord.word,
        answers: [sharedTriWord.zh],
        zhHint: sharedTriWord.zh,
      },
    });
    const secondEnrollAfterTrackSwitch = await addOrGetFsrsCard({
      itemId: sharedTriWord.itemId,
      source: 'CET-4 Track',
      cardType: 'vocab',
      snapshot: {
        word: sharedTriWord.word,
        cardKind: 'reading_synonym',
        prompt: sharedTriWord.word,
        answers: [sharedTriWord.zh],
        zhHint: sharedTriWord.zh,
      },
    });
    expect(firstEnroll.created).toBe(true);
    expect(secondEnrollAfterTrackSwitch.created).toBe(false);
    expect(secondEnrollAfterTrackSwitch.card.cardId).toBe(firstEnroll.card.cardId);

    // Promote sharedTriWord to FSRS mastered stability, keep ieltsOnlyWord in learning, and mark cet6OnlyWord screened 'known'
    await db.fsrsCards.update(firstEnroll.card.cardId, {
      stability: FSRS_MASTERED_STABILITY_DAYS + 5,
    });
    await addOrGetFsrsCard({
      itemId: ieltsOnlyWord.itemId,
      source: 'Unit NAWL',
      cardType: 'vocab',
      snapshot: {
        word: ieltsOnlyWord.word,
        cardKind: 'reading_synonym',
        prompt: ieltsOnlyWord.word,
        answers: [ieltsOnlyWord.zh],
      },
    });
    const chunkCardRes = await addOrGetFsrsCard({
      itemId: `gchunk:${sharedChunk.chunkId}`,
      source: 'General Chunks',
      cardType: 'colloc',
      snapshot: {
        word: sharedChunk.phrase,
        cardKind: 'writing_collocation',
        prompt: sharedChunk.zh,
        answers: [sharedChunk.phrase],
        contextSentence: sharedChunk.exampleEn,
        frontClozeSentence: sharedChunk.clozeSentence,
      },
    });
    await db.fsrsCards.update(chunkCardRes.card.cardId, {
      stability: FSRS_MASTERED_STABILITY_DAYS + 2,
    });

    const allCards = await db.fsrsCards.toArray();
    expect(allCards).toHaveLength(3);

    const report = computeMultiTrackSyllabusCoverage({
      vocabItems: vocabPack.items,
      generalChunks: chunksPack.items,
      screeningRows: [{ itemId: cet6OnlyWord.itemId, decision: 'known' }],
      fsrsCards: allCards,
    });

    expect(report.duplicateCardIdsDetected).toBe(0);
    expect(report.uniqueVocabAndCollocCardIds).toBe(3);

    // sharedTriWord + sharedChunk credit CET-4, CET-6, and IELTS simultaneously!
    // cet6OnlyWord (screened 'known') credits CET-6 + General, NOT CET-4 or IELTS.
    // ieltsOnlyWord (in-progress FSRS) increments inProgressFsrsCount for IELTS + General only.
    expect(report.byTrack.cet4.masteredCount).toBe(2);
    expect(report.byTrack.cet4.inProgressFsrsCount).toBe(0);

    expect(report.byTrack.cet6.masteredCount).toBe(3);
    expect(report.byTrack.cet6.inProgressFsrsCount).toBe(0);

    expect(report.byTrack.ielts.masteredCount).toBe(2);
    expect(report.byTrack.ielts.inProgressFsrsCount).toBe(1);

    expect(report.byTrack.general.masteredCount).toBe(3);
    expect(report.byTrack.general.inProgressFsrsCount).toBe(1);
  });

  it('3) parses manifest.contentVersions, loads track_cet4 / track_cet6 / track_general via loadV8TrackPack, and prioritizes active track in packPrewarmer', async () => {
    const manifest = V8ManifestSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'manifest.json'))
    );
    const rawCet4 = V8TrackBenchmarkPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'track_cet4.json'))
    );
    const rawCet6 = V8TrackBenchmarkPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'track_cet6.json'))
    );
    const rawGeneral = V8TrackBenchmarkPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'track_general.json'))
    );

    expect(manifest.contentVersions.track_cet4).toBe(rawCet4.version);
    expect(manifest.contentVersions.track_cet6).toBe(rawCet6.version);
    expect(manifest.contentVersions.track_general).toBe(rawGeneral.version);

    // Verify packPrewarmer includes content-version-addressed track pack URL first
    for (const trackId of ['cet4', 'cet6', 'general'] as const) {
      const urls = buildPrewarmPackUrls(trackId, manifest);
      const expectedVer = manifest.contentVersions[`track_${trackId}`];
      expect(urls[0]).toBe(`/packs/v8/track_${trackId}.json?v=${expectedVer}`);
      expect(urls.some((u) => u.includes('v8/general_chunks.json'))).toBe(true);
    }

    // Verify loadV8TrackPack resolves and caches via fetch
    injectV8ManifestForTests(manifest);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const urlStr = String(input).replace(/\?.*$/, '').replace(/^\/+/, '');
      const diskPath = path.join(PUBLIC_DIR, urlStr);
      const body = fs.readFileSync(diskPath, 'utf-8');
      return new Response(body, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const loadedCet4 = await loadV8TrackPack('cet4');
    const loadedCet6 = await loadV8TrackPack('cet6');
    const loadedGen = await loadV8TrackPack('general');
    const loadedIelts = await loadV8TrackPack('ielts');

    expect(loadedCet4.trackId).toBe('cet4');
    expect(loadedCet6.trackId).toBe('cet6');
    expect(loadedGen.trackId).toBe('general');
    expect(loadedIelts).toBeNull();

    // Second call hits memory cache without extra fetch
    const callsAfterFirstLoad = fetchSpy.mock.calls.length;
    await loadV8TrackPack('cet4');
    expect(fetchSpy.mock.calls.length).toBe(callsAfterFirstLoad);
  });

  it('4) enforces translation Hanzi bounds (CET-4 140–160, CET-6 180–200), 15-choose-10 Banked Cloze, A–J/K Paragraph Matching, PassageExamPlayer compatibility, cross-track atom mapping, and real audio sprites', () => {
    const manifest = V8ManifestSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'manifest.json'))
    );
    const registeredAtoms = new Set([
      ...manifest.clinicAtomRegistry.map((a) => a.atomId),
      'atom:reflow:paraphrase_bank',
      'atom:syntax:s100_l1',
      'atom:syntax:s100_l2',
      'atom:syntax:s100_l3',
      'atom:syntax:s100_l4',
      'atom:syntax:s100_l5',
    ]);

    const cet4 = V8TrackBenchmarkPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'track_cet4.json'))
    );
    const cet6 = V8TrackBenchmarkPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'track_cet6.json'))
    );
    const general = V8TrackBenchmarkPackSchema.parse(
      readJsonFile(path.join(PACKS_V8_DIR, 'track_general.json'))
    );

    // (a) Section coverage checks
    expect(cet4.sections.listening.map((x) => x.sectionKind)).toEqual(
      expect.arrayContaining(['short_news', 'long_conversation', 'passage_listening'])
    );
    expect(cet6.sections.listening.map((x) => x.sectionKind)).toEqual(
      expect.arrayContaining(['long_conversation', 'passage_listening', 'academic_lecture'])
    );
    expect(general.sections.listening.map((x) => x.sectionKind)).toEqual(
      expect.arrayContaining(['workplace_meeting', 'daily_service'])
    );
    expect(general.sections.writing.map((x) => x.taskType)).toEqual(
      expect.arrayContaining(['workplace_email', 'project_postmortem'])
    );
    expect(general.sections.speaking.map((x) => x.taskKind)).toEqual(
      expect.arrayContaining(['status_report_2min', 'scenario_response'])
    );

    // (b) Translation character bounds: CET-4 [140, 160], CET-6 [180, 200]
    expect(cet4.sections.translation.length).toBeGreaterThanOrEqual(2);
    for (const tr of cet4.sections.translation) {
      const hz = countHanzi(tr.sourceParagraphZh);
      expect(tr.hanziCount).toBe(hz);
      expect(hz).toBeGreaterThanOrEqual(140);
      expect(hz).toBeLessThanOrEqual(160);
      expect(tr.sourceParagraphZh.length).toBeGreaterThanOrEqual(140);
      expect(tr.sourceParagraphZh.length).toBeLessThanOrEqual(160);
      expect(tr.segments.map((s) => s.zh).join('')).toBe(tr.sourceParagraphZh);
    }

    expect(cet6.sections.translation.length).toBeGreaterThanOrEqual(2);
    for (const tr of cet6.sections.translation) {
      const hz = countHanzi(tr.sourceParagraphZh);
      expect(tr.hanziCount).toBe(hz);
      expect(hz).toBeGreaterThanOrEqual(180);
      expect(hz).toBeLessThanOrEqual(200);
      expect(tr.sourceParagraphZh.length).toBeGreaterThanOrEqual(180);
      expect(tr.sourceParagraphZh.length).toBeLessThanOrEqual(200);
      expect(tr.segments.map((s) => s.zh).join('')).toBe(tr.sourceParagraphZh);
    }

    // (c) 15-choose-10 Banked Cloze checks across CET-4 & CET-6
    for (const pack of [cet4, cet6]) {
      expect(pack.sections.bankedCloze.length).toBeGreaterThanOrEqual(2);
      for (const bc of pack.sections.bankedCloze) {
        expect(bc.wordBank).toHaveLength(15);
        expect(new Set(bc.wordBank.map((w) => w.word.toLowerCase())).size).toBe(15);
        expect(bc.blanks).toHaveLength(10);
        expect(new Set(bc.blanks.map((b) => b.answerLetter)).size).toBe(10);
        const strippedTokens = new Set(
          (bc.passageText.replace(/\[\d+\]/g, ' ').toLowerCase().match(/[a-z]+/g) || [])
        );
        for (let i = 1; i <= 10; i++) {
          expect(bc.passageText).toContain(`[${i}]`);
        }
        for (const b of bc.blanks) {
          const bw = bc.wordBank.find((w) => w.letter === b.answerLetter)!;
          expect(bw.word).toBe(b.answerWord);
          expect(bw.pos).toBe(b.expectedPos);
          expect(strippedTokens.has(b.answerWord.toLowerCase())).toBe(false);
        }
      }
    }

    // (d) Paragraph Matching A–J / A–K structure
    for (const pack of [cet4, cet6]) {
      expect(pack.sections.paragraphMatching.length).toBeGreaterThanOrEqual(1);
      for (const pm of pack.sections.paragraphMatching) {
        expect(pm.paragraphs.length).toBeGreaterThanOrEqual(10);
        expect(pm.paragraphs[0].label).toBe('A');
        expect(pm.paragraphs[9].label).toBe('J');
        expect(pm.statements).toHaveLength(10);
        const matched = new Set(pm.statements.map((s) => s.answerParagraph));
        const unmatched = pm.paragraphs
          .map((p) => p.label)
          .filter((lbl) => !matched.has(lbl));
        expect(unmatched.sort()).toEqual([...pm.distractorParagraphs].sort());
        const ratio = unmatched.length / pm.paragraphs.length;
        expect(ratio).toBeGreaterThanOrEqual(0.15);
        expect(ratio).toBeLessThanOrEqual(0.4);
        for (const st of pm.statements) {
          const targetPara = pm.paragraphs.find((p) => p.label === st.answerParagraph)!;
          expect(targetPara.text).toContain(st.evidenceQuote);
        }
      }
    }

    // (e) Careful Reading compatibility with PassageExamPlayer + Audio Sprite existence + Atom mapping
    for (const pack of [cet4, cet6, general]) {
      const td = getTrackDescriptor(pack.trackId);

      // Careful Reading -> PassageExamPlayer 100% correct grading with shared attemptSeed
      for (const cr of pack.sections.carefulReading) {
        const seed = `seed_${cr.passageId}`;
        const perfectAnswers: Record<string, string> = {};
        for (const q of cr.questions) {
          const shuffled = preparePassageMcqOptions(q, seed);
          perfectAnswers[q.questionId] = String(shuffled.correctIndex);
          expect(td.mapErrorToFoundationAtoms(q.errorTag).length).toBeGreaterThan(0);
        }
        const sub = evaluatePassageExamSubmission({
          passage: cr as unknown as PassageExamPassage,
          answers: perfectAnswers,
          attemptSeed: seed,
        });
        expect(sub.correctCount).toBe(cr.questions.length);
        expect(sub.accuracyPct).toBe(100);
      }

      // Audio Sprite MP3 + JSON + cue alignment + Whisper QC passed
      for (const lp of pack.sections.listening) {
        const mp3Path = path.join(PUBLIC_DIR, lp.audioUrl.replace(/^\/+/, ''));
        const jsonPath = path.join(PUBLIC_DIR, lp.spriteJsonUrl.replace(/^\/+/, ''));
        expect(mp3Path.startsWith(AUDIO_V8_DIR)).toBe(true);
        expect(fs.existsSync(mp3Path)).toBe(true);
        expect(fs.statSync(mp3Path).size).toBeGreaterThan(50_000);
        expect(fs.existsSync(jsonPath)).toBe(true);

        const spriteMeta = readJsonFile(jsonPath) as {
          qc?: { passed?: boolean; wer?: number };
          cues: Array<{ cueId: string; startSec: number; endSec: number; text: string }>;
        };
        expect(spriteMeta.qc?.passed).toBe(true);
        const cueMap = new Map(spriteMeta.cues.map((c) => [c.cueId, c]));

        for (const c of lp.cues) {
          const sc = cueMap.get(c.cueId);
          expect(sc).toBeDefined();
          expect(sc!.startSec).toBeGreaterThan(0);
          expect(sc!.endSec).toBeGreaterThan(sc!.startSec);
        }
        for (const q of lp.questions) {
          const evCue = cueMap.get(q.evidenceCueId);
          expect(evCue).toBeDefined();
          expect(evCue!.text).toContain(q.evidenceQuote);
          expect(q.prompt.toLowerCase()).not.toContain(evCue!.text.toLowerCase());
          const mappedAtoms = td.mapErrorToFoundationAtoms(q.errorTag);
          expect(mappedAtoms.length).toBeGreaterThan(0);
          for (const aid of mappedAtoms) {
            expect(registeredAtoms.has(aid)).toBe(true);
          }
        }
      }
    }
  });
});
