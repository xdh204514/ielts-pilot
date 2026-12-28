import Dexie, { type Table } from 'dexie';
import {
  CorpusPackSchema,
  ReadingVocabPackSchema,
  type ChapterMeta,
  type CorpusPack,
  type DailyActivityRecord,
  type FsrsCardRecord,
  type ItemProgressRecord,
  type ListeningItem,
  type MistakeEventRecord,
  type ReadingItem,
  type ReadingVocabItem,
  type ReviewLogRecord,
  type SpeakingItem,
  type SpeakingSessionRecord,
  type SpeakingTakeRecord,
  type StudyPlanRecord,
  type ThemeCollocationItem,
  type UserProfileRecord,
  type WritingDraftRecord,
  type WritingItem,
} from '../types/pack';
import type { ExternalResourceBookmark } from '../types/curriculum';
import {
  V8AcademicListeningPackSchema,
  V8CatPlacementPackSchema,
  V8ClinicOutputCardsPackSchema,
  V8ClinicPhoneticsPackSchema,
  V8ClinicSpellingPackSchema,
  V8FoundationSpinePackSchema,
  V8GeneralChunksPackSchema,
  V8GradedReadingPackSchema,
  V8IeltsDrillsPackSchema,
  V8IeltsGuidesPackSchema,
  V8ImmersionLibraryPackSchema,
  V8ManifestSchema,
  V8ParaphraseBankSchema,
  V8RootsDrillsPackSchema,
  V8SentenceBuilderPackSchema,
  V8Sentences100PackSchema,
  type AtomProgressRecord,
  type TimeMachineSnapshotRecord,
  type V8AcademicListeningPack,
  type V8CatPlacementPack,
  type V8ClinicOutputCardsPack,
  type V8ClinicPhoneticsPack,
  type V8ClinicSpellingPack,
  type V8FoundationSpinePack,
  type V8GeneralChunksPack,
  type V8GradedReadingPack,
  type V8IeltsDrillsPack,
  type V8IeltsGuidesPack,
  type V8ImmersionLibraryPack,
  type V8Manifest,
  type V8ParaphraseBank,
  type V8RootsDrillsPack,
  type V8SentenceBuilderPack,
  type V8Sentences100Pack,
  type VocabScreeningRecord,
} from '../types/v8';
import { getStudyDayKey } from '../engine/streak';
import { extractAndRepairJson } from '../engine/parseDirtyAiJson';

export { getStudyDayKey };

export function getRecentDayKeys(daysCount = 28): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 3600 * 1000);
    out.push(getStudyDayKey(d));
  }
  return out;
}

export function generateUuidV7(nowMs: number = Date.now()): string {
  const hexTs = nowMs.toString(16).padStart(12, '0');
  const rand = new Uint8Array(10);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(rand);
  } else {
    for (let i = 0; i < 10; i++) rand[i] = Math.floor(Math.random() * 256);
  }
  const rHex = Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hexTs.slice(0, 8)}-${hexTs.slice(8, 12)}-7${rHex.slice(0, 3)}-${((parseInt(rHex.slice(3, 5), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0')}${rHex.slice(5, 7)}-${rHex.slice(7, 19)}`;
}

const CLOZE_PLACEHOLDER_RE = /^(?:\.{2,}|…+|(?:sb|sth|oneself)\.?|sb\/sth)$/i;

export function buildClozePattern(phrase: string): string {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  const nonPlaceholderIndices = words
    .map((w, idx) => (CLOZE_PLACEHOLDER_RE.test(w) ? -1 : idx))
    .filter((idx) => idx >= 0);
  const firstContentIdx = nonPlaceholderIndices[0] ?? 0;
  const lastContentIdx = nonPlaceholderIndices[nonPlaceholderIndices.length - 1] ?? words.length - 1;

  return words
    .map((w, idx) => {
      if (CLOZE_PLACEHOLDER_RE.test(w) || w.length <= 2) return w;
      if (idx === firstContentIdx || idx === lastContentIdx || w.length >= 7) {
        return w[0] + '_'.repeat(Math.min(8, w.length - 1));
      }
      return w;
    })
    .join(' ');
}

export function isListeningLexicalWordItem(item: Pick<ListeningItem, 'word' | 'tags'>): boolean {
  const w = item.word.trim();
  if (!/^[A-Za-z][A-Za-z'-]*$/.test(w)) return false;
  const tags = item.tags || [];
  if (tags.includes('letter_spelling') && !tags.includes('days_months')) {
    return false;
  }
  return true;
}

const SPOILER_ZH_LISTENING_TAGS = new Set([
  'numbers',
  'dates',
  'currency_time',
  'letter_spelling',
  'days_months',
]);

/**
 * Returns true when a listening dictation item's Chinese `zh` directly reveals the answer
 * (e.g. `400` -> `四百微克叶酸含量`, `£145` -> `每周一百四十五英镑`, `Wednesday` -> `星期三`).
 * Such items must NEVER render `zh` before submission so the learner truly relies on audio.
 */
export function isListeningZhSpoilerItem(
  item: Pick<ListeningItem, 'word' | 'pos' | 'tags'>
): boolean {
  if (item.pos === 'num.') return true;
  if (/\d/.test(item.word || '')) return true;
  return (item.tags || []).some((t) => SPOILER_ZH_LISTENING_TAGS.has(t));
}

/**
 * V8 Clean Break IndexedDB (`IeltsPilotDB_V8`, schemaVersion: 8):
 * - Zero legacy `lessonProgress` / `lessonAttempts` tables (ADR-01).
 * - Strict FSRS `[cardType+itemId]` compound index & prefix isolation (ADR-08).
 * - `atomProgress` (without redundant `diagnosticWeakWeight`) + `mistakeLedger(*atomIds)` (ADR-07).
 * - `vocabScreening` for 30s Known/Forgot adult rehab screener (ADR-05).
 */
export class IeltsPilotDatabaseV8 extends Dexie {
  profile!: Table<UserProfileRecord, string>;
  chapterMeta!: Table<ChapterMeta, string>;
  listeningItems!: Table<ListeningItem, string>;
  readingVocabItems!: Table<ReadingVocabItem, string>;
  collocationItems!: Table<ThemeCollocationItem, string>;
  readingItems!: Table<ReadingItem, string>;
  writingItems!: Table<WritingItem, string>;
  speakingItems!: Table<SpeakingItem, string>;
  fsrsCards!: Table<FsrsCardRecord, string>;
  reviewLogs!: Table<ReviewLogRecord, string>;
  itemProgress!: Table<ItemProgressRecord, string>;
  dailyActivity!: Table<DailyActivityRecord, string>;
  mistakeLedger!: Table<MistakeEventRecord, string>;
  atomProgress!: Table<AtomProgressRecord, string>;
  vocabScreening!: Table<VocabScreeningRecord, string>;
  writingDrafts!: Table<WritingDraftRecord, string>;
  speakingSessions!: Table<SpeakingSessionRecord, string>;
  speakingTakes!: Table<SpeakingTakeRecord, string>;
  studyPlans!: Table<StudyPlanRecord, string>;
  resourceBookmarks!: Table<ExternalResourceBookmark, string>;
  timeMachineSnapshots!: Table<TimeMachineSnapshotRecord, string>;

  constructor() {
    super('IeltsPilotDB_V8');
    this.version(1).stores({
      profile: 'id',
      chapterMeta: 'chapterId, tier',
      listeningItems: 'itemId, chapterId, *tags',
      readingVocabItems: 'itemId, chapterId, word',
      collocationItems: 'itemId, chapterId',
      readingItems: 'itemId, answer, trapType, *tags',
      writingItems: 'itemId, taskType, topicTag, *tags',
      speakingItems: 'itemId, *tags',
      fsrsCards: 'cardId, [cardType+itemId], cardType, due, state, source',
      reviewLogs: 'eventId, cardId, clientTs, synced',
      itemProgress: 'itemId, module, chapterId, status, updatedAt',
      dailyActivity: 'dayKey',
      mistakeLedger: 'eventId, dayKey, ts, module, itemId, *errorTags, *atomIds, synced',
      atomProgress: 'atomId, domain, status, lastPracticedAt',
      vocabScreening: 'itemId, tier, decision, updatedAt',
      writingDrafts: 'draftId, taskType, updatedAt',
      speakingSessions: 'sessionId, updatedAt',
      speakingTakes: 'takeId, topicId, slotKey, recordedAt',
      studyPlans: 'dayKey, source',
      resourceBookmarks: 'bookmarkId, skillTag, consumed, cleanUrl',
    });
    // V8.1 lossless additive schema upgrade: adds English Time Machine snapshots table
    this.version(2).stores({
      timeMachineSnapshots: 'snapshotId, mode, promptId, createdAt',
    });
  }
}

export const db = new IeltsPilotDatabaseV8();

const V8_CLEAN_BOOT_FLAG = 'ielts_v8_clean_boot_done';
const LEGACY_LOCAL_STORAGE_KEYS = [
  'ielts_ai_coach_cfg_v3',
  'ielts_sw_healed_v53',
  'ielts_sw_healed_v60',
  'ielts_sw_healed_v61',
  'ielts_v7_clean_boot_done',
];

export async function cleanupLegacyV7StorageOnce(): Promise<void> {
  try {
    if (typeof localStorage !== 'undefined') {
      if (localStorage.getItem(V8_CLEAN_BOOT_FLAG) === '1') return;
      for (const k of LEGACY_LOCAL_STORAGE_KEYS) {
        localStorage.removeItem(k);
      }
      localStorage.setItem(V8_CLEAN_BOOT_FLAG, '1');
    }
    await Promise.allSettled([
      Dexie.delete('IeltsPilotDB_V7'),
      Dexie.delete('IeltsPilotDB_V32'),
    ]);
  } catch {
    // Ignore restricted storage contexts
  }
}

export async function requestStoragePersistence(): Promise<boolean> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore
  }
  return false;
}

// ==================== Static Pack Loaders (v8/*.json) ====================
function resolvePackUrl(relPath: string): string {
  const baseUrl =
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const appVer =
    typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__ ? __APP_VERSION__ : '';
  const cacheBust = appVer ? `?v=${encodeURIComponent(appVer)}` : '';
  return `${cleanBase}packs/${relPath.replace(/^\/+/, '')}${cacheBust}`;
}

let cachedManifestV8: V8Manifest | null = null;
let cachedCatV8: V8CatPlacementPack | null = null;
let cachedGuidesV8: V8IeltsGuidesPack | null = null;
let cachedFoundationSpineV8: V8FoundationSpinePack | null = null;
let cachedDrillsV8: V8IeltsDrillsPack | null = null;
let cachedParaphraseV8: V8ParaphraseBank | null = null;
let cachedSentencesV8: V8Sentences100Pack | null = null;
let cachedSpellingClinicV8: V8ClinicSpellingPack | null = null;
let cachedOutputCardsV8: V8ClinicOutputCardsPack | null = null;
let cachedPhoneticsClinicV8: V8ClinicPhoneticsPack | null = null;
let cachedRootsDrillsV8: V8RootsDrillsPack | null = null;
let cachedGradedReadingV8: V8GradedReadingPack | null = null;
let cachedAcademicListeningV8: V8AcademicListeningPack | null = null;
let cachedSentenceBuilderV8: V8SentenceBuilderPack | null = null;
let cachedImmersionLibraryV8: V8ImmersionLibraryPack | null = null;
let cachedGeneralChunksV8: V8GeneralChunksPack | null = null;

export function clearV8MemoryCaches(): void {
  cachedManifestV8 = null;
  cachedCatV8 = null;
  cachedGuidesV8 = null;
  cachedFoundationSpineV8 = null;
  cachedDrillsV8 = null;
  cachedParaphraseV8 = null;
  cachedSentencesV8 = null;
  cachedSpellingClinicV8 = null;
  cachedOutputCardsV8 = null;
  cachedPhoneticsClinicV8 = null;
  cachedRootsDrillsV8 = null;
  cachedGradedReadingV8 = null;
  cachedAcademicListeningV8 = null;
  cachedSentenceBuilderV8 = null;
  cachedImmersionLibraryV8 = null;
  cachedGeneralChunksV8 = null;
}

async function fetchJsonPack(relPath: string): Promise<unknown> {
  const resp = await fetch(resolvePackUrl(relPath));
  if (!resp.ok) {
    throw new Error(`无法加载数据包 ${relPath} (${resp.status})`);
  }
  return await resp.json();
}

export async function loadV8Manifest(forceReload = false): Promise<V8Manifest> {
  if (cachedManifestV8 && !forceReload) return cachedManifestV8;
  const raw = await fetchJsonPack('v8/manifest.json');
  cachedManifestV8 = V8ManifestSchema.parse(raw);
  return cachedManifestV8;
}

export async function loadV8CatPlacement(): Promise<V8CatPlacementPack> {
  if (cachedCatV8) return cachedCatV8;
  const raw = await fetchJsonPack('v8/cat_placement.json');
  cachedCatV8 = V8CatPlacementPackSchema.parse(raw);
  return cachedCatV8;
}

export async function loadV8IeltsGuides(): Promise<V8IeltsGuidesPack> {
  if (cachedGuidesV8) return cachedGuidesV8;
  const raw = await fetchJsonPack('v8/ielts_guides.json');
  cachedGuidesV8 = V8IeltsGuidesPackSchema.parse(raw);
  return cachedGuidesV8;
}

export async function loadV8FoundationSpine(): Promise<V8FoundationSpinePack> {
  if (cachedFoundationSpineV8) return cachedFoundationSpineV8;
  const raw = await fetchJsonPack('v8/foundation_spine.json');
  cachedFoundationSpineV8 = V8FoundationSpinePackSchema.parse(raw);
  return cachedFoundationSpineV8;
}

export async function loadV8IeltsDrills(): Promise<V8IeltsDrillsPack> {
  if (cachedDrillsV8) return cachedDrillsV8;
  const raw = await fetchJsonPack('v8/ielts_drills.json');
  cachedDrillsV8 = V8IeltsDrillsPackSchema.parse(raw);
  return cachedDrillsV8;
}

export async function loadV8ParaphraseBank(): Promise<V8ParaphraseBank> {
  if (cachedParaphraseV8) return cachedParaphraseV8;
  const raw = await fetchJsonPack('v8/paraphrase_bank.json');
  cachedParaphraseV8 = V8ParaphraseBankSchema.parse(raw);
  return cachedParaphraseV8;
}

export async function loadV8Sentences100(): Promise<V8Sentences100Pack> {
  if (cachedSentencesV8) return cachedSentencesV8;
  const raw = await fetchJsonPack('v8/sentences_100.json');
  cachedSentencesV8 = V8Sentences100PackSchema.parse(raw);
  return cachedSentencesV8;
}

export async function loadV8ClinicSpellingUnits(): Promise<V8ClinicSpellingPack> {
  if (cachedSpellingClinicV8) return cachedSpellingClinicV8;
  const raw = await fetchJsonPack('v8/clinic_spelling_units.json');
  cachedSpellingClinicV8 = V8ClinicSpellingPackSchema.parse(raw);
  return cachedSpellingClinicV8;
}

export async function loadV8ClinicOutputCards(): Promise<V8ClinicOutputCardsPack | null> {
  if (cachedOutputCardsV8) return cachedOutputCardsV8;
  try {
    const raw = await fetchJsonPack('v8/clinic_output_cards.json');
    cachedOutputCardsV8 = V8ClinicOutputCardsPackSchema.parse(raw);
    return cachedOutputCardsV8;
  } catch {
    return null;
  }
}

export async function loadV8RootsDrills(): Promise<V8RootsDrillsPack | null> {
  if (cachedRootsDrillsV8) return cachedRootsDrillsV8;
  try {
    const raw = await fetchJsonPack('v8/roots_drills.json');
    cachedRootsDrillsV8 = V8RootsDrillsPackSchema.parse(raw);
    return cachedRootsDrillsV8;
  } catch {
    return null;
  }
}

export async function loadV8GradedReading(): Promise<V8GradedReadingPack | null> {
  if (cachedGradedReadingV8) return cachedGradedReadingV8;
  try {
    const raw = await fetchJsonPack('v8/graded_reading.json');
    cachedGradedReadingV8 = V8GradedReadingPackSchema.parse(raw);
    return cachedGradedReadingV8;
  } catch {
    return null;
  }
}

export async function loadV8ClinicPhonetics(): Promise<V8ClinicPhoneticsPack | null> {
  if (cachedPhoneticsClinicV8) return cachedPhoneticsClinicV8;
  try {
    const raw = await fetchJsonPack('v8/clinic_phonetics.json');
    cachedPhoneticsClinicV8 = V8ClinicPhoneticsPackSchema.parse(raw);
    return cachedPhoneticsClinicV8;
  } catch {
    return null;
  }
}

export async function loadV8AcademicListening(): Promise<V8AcademicListeningPack | null> {
  if (cachedAcademicListeningV8) return cachedAcademicListeningV8;
  try {
    const raw = await fetchJsonPack('v8/academic_listening.json');
    cachedAcademicListeningV8 = V8AcademicListeningPackSchema.parse(raw);
    return cachedAcademicListeningV8;
  } catch {
    return null;
  }
}

export async function loadV8SentenceBuilder(): Promise<V8SentenceBuilderPack | null> {
  if (cachedSentenceBuilderV8) return cachedSentenceBuilderV8;
  try {
    const raw = await fetchJsonPack('v8/sentence_builder.json');
    cachedSentenceBuilderV8 = V8SentenceBuilderPackSchema.parse(raw);
    return cachedSentenceBuilderV8;
  } catch {
    return null;
  }
}

export async function loadV8ImmersionLibrary(): Promise<V8ImmersionLibraryPack | null> {
  if (cachedImmersionLibraryV8) return cachedImmersionLibraryV8;
  try {
    const raw = await fetchJsonPack('v8/immersion_library.json');
    cachedImmersionLibraryV8 = V8ImmersionLibraryPackSchema.parse(raw);
    return cachedImmersionLibraryV8;
  } catch {
    return null;
  }
}

export async function loadV8GeneralChunks(): Promise<V8GeneralChunksPack | null> {
  if (cachedGeneralChunksV8) return cachedGeneralChunksV8;
  try {
    const raw = await fetchJsonPack('v8/general_chunks.json');
    cachedGeneralChunksV8 = V8GeneralChunksPackSchema.parse(raw);
    return cachedGeneralChunksV8;
  } catch {
    return null;
  }
}

// ==================== Corpus & Reading Vocab Pack Bootstrap ====================
export async function upsertCorpusPack(pack: CorpusPack): Promise<{
  totalItems: number;
  errataUpdatedCards: number;
}> {
  const parsed = CorpusPackSchema.parse(pack);
  let errataUpdatedCards = 0;

  await db.transaction(
    'rw',
    [
      db.chapterMeta,
      db.listeningItems,
      db.collocationItems,
      db.readingItems,
      db.writingItems,
      db.speakingItems,
      db.fsrsCards,
      db.profile,
    ],
    async () => {
      if (parsed.chapters) {
        const metas = [
          ...parsed.chapters.listening,
          ...parsed.chapters.readingVocab,
          ...parsed.chapters.collocations,
        ];
        if (metas.length > 0) await db.chapterMeta.bulkPut(metas);
      }

      const incomingListeningMap = new Map(parsed.listening.map((i) => [i.itemId, i]));
      const incomingCollocMap = new Map(parsed.collocations.map((i) => [i.itemId, i]));
      if (parsed.listening.length > 0) await db.listeningItems.bulkPut(parsed.listening);
      if (parsed.collocations.length > 0) await db.collocationItems.bulkPut(parsed.collocations);
      if (parsed.reading.length > 0) await db.readingItems.bulkPut(parsed.reading);
      if (parsed.writing.length > 0) await db.writingItems.bulkPut(parsed.writing);
      if (parsed.speaking.length > 0) await db.speakingItems.bulkPut(parsed.speaking);

      // Sync errata into enrolled spelling/collocation FSRS cards without losing review memory
      const existingCards = await db.fsrsCards.toArray();
      const updatedCards: FsrsCardRecord[] = [];
      for (const card of existingCards) {
        const freshListen = incomingListeningMap.get(card.itemId);
        if (freshListen) {
          const nextAnswers = freshListen.answers;
          const nextZh = freshListen.zh;
          const changed =
            JSON.stringify(card.snapshot.answers) !== JSON.stringify(nextAnswers) ||
            card.snapshot.zhHint !== nextZh ||
            card.snapshot.prompt !== nextZh;
          if (changed) {
            errataUpdatedCards++;
            updatedCards.push({
              ...card,
              errataUpdated: true,
              snapshot: {
                ...card.snapshot,
                word: freshListen.word,
                prompt: nextZh,
                zhHint: nextZh,
                answers: nextAnswers,
                phonetic: freshListen.phonetic || card.snapshot.phonetic,
                pos: freshListen.pos || card.snapshot.pos,
                topicTag: freshListen.topicTag || card.snapshot.topicTag,
              },
            });
          }
          continue;
        }
        const freshColloc = incomingCollocMap.get(card.itemId);
        if (freshColloc) {
          const changed =
            card.snapshot.prompt !== freshColloc.zh ||
            card.snapshot.word !== freshColloc.phrase;
          if (changed) {
            errataUpdatedCards++;
            updatedCards.push({
              ...card,
              errataUpdated: true,
              snapshot: {
                ...card.snapshot,
                word: freshColloc.phrase,
                prompt: freshColloc.zh,
                answers: [freshColloc.phrase],
                topicTag: freshColloc.topicTag || card.snapshot.topicTag,
              },
            });
          }
        }
      }
      if (updatedCards.length > 0) await db.fsrsCards.bulkPut(updatedCards);

      const profile = await db.profile.get('singleton');
      if (profile) {
        const filtered = profile.importedPacks.filter((p) => p.packId !== parsed.packId);
        filtered.push({
          packId: parsed.packId,
          packName: parsed.packName,
          version: parsed.version,
          importedAt: Date.now(),
        });
        await db.profile.update('singleton', { importedPacks: filtered });
      }
    }
  );

  const totalItems =
    parsed.listening.length +
    parsed.collocations.length +
    parsed.reading.length +
    parsed.writing.length +
    parsed.speaking.length;
  return { totalItems, errataUpdatedCards };
}

export async function importCorpusPackFromRawText(rawText: string) {
  const parsedJson = extractAndRepairJson(rawText);
  const validated = CorpusPackSchema.parse(parsedJson);
  return await upsertCorpusPack(validated);
}

export async function upsertReadingVocabPack(
  rawPack: unknown
): Promise<{ imported: number; errataUpdatedCards: number }> {
  const parsed = ReadingVocabPackSchema.parse(rawPack);
  let errataUpdatedCards = 0;

  await db.transaction('rw', [db.chapterMeta, db.readingVocabItems, db.fsrsCards, db.profile], async () => {
    if (parsed.units.length > 0) {
      await db.chapterMeta.bulkPut(parsed.units);
    }
    if (parsed.items.length > 0) {
      await db.readingVocabItems.clear();
      const batchSize = 500;
      for (let i = 0; i < parsed.items.length; i += batchSize) {
        await db.readingVocabItems.bulkPut(parsed.items.slice(i, i + batchSize));
      }
    }

    const byId = new Map(parsed.items.map((x) => [x.itemId, x]));
    const cards = await db.fsrsCards.where('cardType').equals('vocab').toArray();
    const toUpdate: FsrsCardRecord[] = [];
    for (const c of cards) {
      const fresh = byId.get(c.itemId);
      if (!fresh) continue;
      const isEnToZh =
        c.snapshot.prompt.trim().toLowerCase() === fresh.word.trim().toLowerCase();
      const nextPrompt = isEnToZh ? fresh.word : fresh.zh;
      const nextAnswers = isEnToZh ? [fresh.zh] : [fresh.word];
      if (
        c.snapshot.prompt !== nextPrompt ||
        JSON.stringify(c.snapshot.answers) !== JSON.stringify(nextAnswers)
      ) {
        errataUpdatedCards++;
        toUpdate.push({
          ...c,
          errataUpdated: true,
          snapshot: {
            ...c.snapshot,
            prompt: nextPrompt,
            answers: nextAnswers,
            zhHint: fresh.zh,
            phonetic: fresh.phonetic || c.snapshot.phonetic,
            pos: fresh.pos || c.snapshot.pos,
          },
        });
      }
    }
    if (toUpdate.length > 0) await db.fsrsCards.bulkPut(toUpdate);

    const prof = await db.profile.get('singleton');
    if (prof) {
      const filtered = prof.importedPacks.filter(
        (p) => p.packId !== 'reading_vocab_core' && p.packId !== parsed.packId
      );
      filtered.push({
        packId: 'reading_vocab_core',
        packName: '核心词汇阶梯 (NGSL → NAWL)',
        version: parsed.version,
        importedAt: Date.now(),
      });
      await db.profile.update('singleton', { importedPacks: filtered });
    }
  });

  return { imported: parsed.items.length, errataUpdatedCards };
}

export async function streamReadingVocabIfNeeded(
  expectedVersion?: string
): Promise<{ imported: number; errataUpdatedCards: number }> {
  const [existingCount, prof] = await Promise.all([
    db.readingVocabItems.count(),
    db.profile.get('singleton'),
  ]);
  const stored = prof?.importedPacks.find(
    (p) => p.packId === 'reading_vocab_core' || p.packId === 'reading_vocab_core_v4_0'
  );
  if (
    existingCount > 0 &&
    Boolean(stored) &&
    (!expectedVersion || stored?.version === expectedVersion)
  ) {
    return { imported: 0, errataUpdatedCards: 0 };
  }
  const raw = await fetchJsonPack('reading_vocab_core.json');
  return await upsertReadingVocabPack(raw);
}

export async function ensureDefaultProfileV8(): Promise<UserProfileRecord> {
  const existing = await db.profile.get('singleton');
  if (existing) return existing;
  const fresh: UserProfileRecord = {
    id: 'singleton',
    targetLevel: 'ielts_65_70',
    pureEnglishMode: false,
    dailyMinutes: 30,
    defaultSpeed: 1.2,
    accent: 'en-GB',
    soundEnabled: true,
    importedPacks: [],
    streakDays: 0,
    lastActiveDayKey: getStudyDayKey(),
    onboardingDone: false,
    onboardingStage: 'welcome',
    reminderTime: '20:00',
    postOnboardingOpens: 0,
  };
  await db.profile.put(fresh);
  return fresh;
}

export async function bootstrapStarterPackIfNeeded(
  manifest?: V8Manifest | null
): Promise<{ importedStarter: boolean; errataUpdatedCards: number }> {
  await cleanupLegacyV7StorageOnce();
  await ensureDefaultProfileV8();

  const expectedStarterVer = manifest?.contentVersions?.starter_public;
  const expectedReadingVer = manifest?.contentVersions?.reading_vocab_core;

  const [listeningCount, prof] = await Promise.all([
    db.listeningItems.count(),
    db.profile.get('singleton'),
  ]);
  const storedStarter = prof?.importedPacks.find(
    (p) => p.packId === 'starter_public_v4_0' || p.packId === 'starter_public'
  );

  let importedStarter = false;
  let errataUpdatedCards = 0;

  if (
    listeningCount < 600 ||
    !storedStarter ||
    (expectedStarterVer && storedStarter.version !== expectedStarterVer)
  ) {
    const rawStarter = await fetchJsonPack('starter_public.json');
    const res = await upsertCorpusPack(rawStarter as CorpusPack);
    importedStarter = true;
    errataUpdatedCards += res.errataUpdatedCards;
  }

  const rvRes = await streamReadingVocabIfNeeded(expectedReadingVer);
  errataUpdatedCards += rvRes.errataUpdatedCards;

  return { importedStarter, errataUpdatedCards };
}
