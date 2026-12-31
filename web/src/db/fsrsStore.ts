import { createEmptyCard } from 'ts-fsrs';
import type {
  CardKind,
  CardSnapshot,
  FsrsCardRecord,
  ListeningItem,
  ReadingVocabItem,
  ThemeCollocationItem,
} from '../types/pack';
import type { ClinicConsolidationRule, FsrsCardEncounter, FsrsCardTypeV8 } from '../types/v8';
import {
  buildClozePattern,
  buildListeningContextAndCloze,
  db,
  isListeningLexicalWordItem,
  nextMonotonicTimestamp,
  normalizeFsrsHeadword,
  repairCardSnapshotCloze,
} from './schema';
import { maybeAutoCompleteZeroDueFsrsStep } from './atomStore';

export const FSRS_MASTERED_STABILITY_DAYS = 21;
const MAX_WORD_ENCOUNTERS = 5;

/**
 * ADR-08: Strict FSRS cardType prefix isolation (`vocab:|spell:|colloc:|root:|rule:|sentence:`).
 * Prevents homograph collisions between independent English words (`vocab:port`) and roots (`root:port`).
 */
export function makeFsrsCardId(cardType: FsrsCardTypeV8, rawKey: string): string {
  const prefix = `${cardType}:`;
  const cleanKey = rawKey.trim();
  if (cleanKey.startsWith(prefix)) return cleanKey;
  return `${prefix}${cleanKey}`;
}

export function inferCardTypeFromKind(cardKind: CardKind): FsrsCardTypeV8 {
  switch (cardKind) {
    case 'listening_spell':
      return 'spell';
    case 'writing_collocation':
      return 'colloc';
    case 'sentence_build':
      return 'sentence';
    case 'root':
      return 'root';
    case 'rule':
    case 'concept':
      return 'rule';
    case 'reading_synonym':
    default:
      return 'vocab';
  }
}

export function serializeEmptyFsrsCard(params: {
  cardId?: string;
  itemId: string;
  source: string;
  cardType?: FsrsCardTypeV8;
  snapshot: CardSnapshot;
  dueOffsetMs?: number;
  now?: Date;
}): FsrsCardRecord {
  const cardType: FsrsCardTypeV8 =
    params.cardType || inferCardTypeFromKind(params.snapshot.cardKind);
  const cardId = params.cardId
    ? makeFsrsCardId(cardType, params.cardId)
    : makeFsrsCardId(cardType, params.itemId);
  const createdMs = params.now ? params.now.getTime() : Date.now();
  const empty = createEmptyCard(
    params.now ?? new Date(createdMs + (params.dueOffsetMs || 0))
  );
  const { snapshot: cleanSnapshot } = repairCardSnapshotCloze(params.snapshot);

  return {
    cardId,
    itemId: params.itemId,
    headword: normalizeFsrsHeadword(cleanSnapshot.word, cleanSnapshot.answers?.[0]),
    source: params.source,
    cardType,
    snapshot: cleanSnapshot,
    due: empty.due.getTime(),
    stability: empty.stability,
    difficulty: empty.difficulty,
    elapsed_days: 0,
    scheduled_days: empty.scheduled_days,
    learning_steps: empty.learning_steps,
    reps: empty.reps,
    lapses: empty.lapses,
    state: empty.state,
    updatedAt: createdMs,
  };
}

export async function findVocabCardByHeadword(word: string): Promise<FsrsCardRecord | undefined> {
  const norm = normalizeFsrsHeadword(word);
  if (!norm) return undefined;
  const byIndex = await db.fsrsCards
    .where('[cardType+headword]')
    .equals(['vocab', norm])
    .first();
  if (byIndex) return byIndex;
  const vocabCards = await db.fsrsCards.where('cardType').equals('vocab').toArray();
  return vocabCards.find(
    (c) =>
      normalizeFsrsHeadword(c.snapshot.word, c.snapshot.answers?.[0]) === norm ||
      (c.snapshot.answers[0] || '').trim().toLowerCase() === norm
  );
}

/**
 * Finds an existing FSRS vocab/spell card matching `word` and appends a real-world
 * context encounter to its Word Passport (deduplicated, capped at 5).
 */
export async function recordWordEncounterByWord(
  word: string,
  encounter: Omit<FsrsCardEncounter, 'addedAt'>
): Promise<{ card: FsrsCardRecord | null; appended: boolean }> {
  const cleanSent = encounter.sentence.trim();
  const norm = normalizeFsrsHeadword(word);
  if (!norm || !cleanSent) return { card: null, appended: false };

  let target = await findVocabCardByHeadword(norm);
  if (!target) {
    target = await db.fsrsCards
      .where('[cardType+headword]')
      .equals(['spell', norm])
      .first();
    if (!target) {
      const spellCards = await db.fsrsCards.where('cardType').equals('spell').toArray();
      target = spellCards.find(
        (c) =>
          normalizeFsrsHeadword(c.snapshot.word, c.snapshot.answers?.[0]) === norm ||
          (c.snapshot.answers[0] || '').trim().toLowerCase() === norm
      );
    }
  }
  if (!target) return { card: null, appended: false };
  const prevLen = (target.snapshot.encounters || []).length;
  const alreadyHas = (target.snapshot.encounters || []).some(
    (e) => e.sentence.trim().toLowerCase() === cleanSent.toLowerCase()
  );
  const updated = await appendWordEncounter(target.cardId, encounter);
  if (!updated) return { card: null, appended: false };
  const appended = !alreadyHas && ((updated.snapshot.encounters || []).length > prevLen || prevLen >= MAX_WORD_ENCOUNTERS);
  return { card: updated, appended };
}

export async function addOrGetFsrsCard(params: {
  cardId?: string;
  itemId: string;
  source: string;
  cardType?: FsrsCardTypeV8;
  snapshot: CardSnapshot;
  dueOffsetMs?: number;
  encounter?: Omit<FsrsCardEncounter, 'addedAt'>;
  matchByWord?: boolean;
}): Promise<{ card: FsrsCardRecord; created: boolean }> {
  const cardType: FsrsCardTypeV8 =
    params.cardType || inferCardTypeFromKind(params.snapshot.cardKind);
  const cardId = params.cardId
    ? makeFsrsCardId(cardType, params.cardId)
    : makeFsrsCardId(cardType, params.itemId);

  const byPk = await db.fsrsCards.get(cardId);
  let existing =
    byPk ||
    (await db.fsrsCards
      .where('[cardType+itemId]')
      .equals([cardType, params.itemId])
      .first());

  // Cross-module Word Passport unification: single-word `vocab` cards match by headword
  // (strictly scoped to `cardType === 'vocab'` so `root:port` / `spell:port` stay isolated per ADR-08)
  const rawWord = (params.snapshot.word || '').trim();
  if (!existing && cardType === 'vocab' && params.matchByWord !== false && rawWord && !/\s/.test(rawWord)) {
    existing = await findVocabCardByHeadword(rawWord);
  }

  const { snapshot: cleanInputSnap } = repairCardSnapshotCloze(params.snapshot);

  const resolvedEncounter: Omit<FsrsCardEncounter, 'addedAt'> | undefined =
    params.encounter ||
    (cleanInputSnap.contextSentence && !/_{3,}/.test(cleanInputSnap.contextSentence)
      ? { sourceLabel: params.source, sentence: cleanInputSnap.contextSentence }
      : undefined);

  if (existing) {
    if (!existing.headword || existing.updatedAt === undefined) {
      existing = {
        ...existing,
        headword:
          existing.headword ||
          normalizeFsrsHeadword(existing.snapshot.word, existing.snapshot.answers?.[0]),
        updatedAt: existing.updatedAt ?? existing.last_review ?? Date.now(),
      };
      await db.fsrsCards.put(existing);
    }
    if (resolvedEncounter) {
      const updated = await appendWordEncounter(existing.cardId, resolvedEncounter);
      if (updated) return { card: updated, created: false };
    }
    return { card: existing, created: false };
  }

  const initialEncounters = resolvedEncounter
    ? [{ ...resolvedEncounter, addedAt: Date.now() }]
    : cleanInputSnap.encounters;

  const fresh = serializeEmptyFsrsCard({
    ...params,
    cardId,
    cardType,
    snapshot: {
      ...cleanInputSnap,
      ...(initialEncounters ? { encounters: initialEncounters.slice(-MAX_WORD_ENCOUNTERS) } : {}),
    },
  });
  await db.fsrsCards.put(fresh);
  if (cardType === 'vocab' || cardType === 'spell' || cardType === 'colloc') {
    try {
      await maybeAutoCompleteZeroDueFsrsStep();
    } catch {
      // Non-blocking daily checkoff
    }
  }
  return { card: fresh, created: true };
}

/**
 * Multi-context "Word Passport": appends up to the 5 most recent real encounters
 * (NGSL / Reading / FAUSA / BYOC), deduplicated by sentence.
 */
export async function appendWordEncounter(
  cardId: string,
  encounter: Omit<FsrsCardEncounter, 'addedAt'>
): Promise<FsrsCardRecord | null> {
  const card = await db.fsrsCards.get(cardId);
  if (!card) return null;
  const cleanSent = encounter.sentence.trim();
  if (!cleanSent) return card;

  const prev = card.snapshot.encounters || [];
  if (prev.some((e) => e.sentence.trim().toLowerCase() === cleanSent.toLowerCase())) {
    return card;
  }
  const nextEncounters: FsrsCardEncounter[] = [
    ...prev,
    { sourceLabel: encounter.sourceLabel, sentence: cleanSent, addedAt: Date.now() },
  ].slice(-MAX_WORD_ENCOUNTERS);

  const updated: FsrsCardRecord = {
    ...card,
    headword: card.headword || normalizeFsrsHeadword(card.snapshot.word, card.snapshot.answers?.[0]),
    updatedAt: nextMonotonicTimestamp(card.updatedAt),
    snapshot: {
      ...card.snapshot,
      encounters: nextEncounters,
    },
  };
  await db.fsrsCards.put(updated);
  return updated;
}

export async function updateCardMySentence(
  cardId: string,
  mySentence: string
): Promise<FsrsCardRecord | null> {
  const card = await db.fsrsCards.get(cardId);
  if (!card) return null;
  const updated: FsrsCardRecord = {
    ...card,
    headword: card.headword || normalizeFsrsHeadword(card.snapshot.word, card.snapshot.answers?.[0]),
    updatedAt: nextMonotonicTimestamp(card.updatedAt),
    snapshot: {
      ...card.snapshot,
      mySentence: mySentence.trim() || undefined,
    },
  };
  await db.fsrsCards.put(updated);
  return updated;
}

export async function enrollUnitToFsrs(
  tier: 'reading_vocab' | 'listening_spell' | 'collocation',
  chapterId: string,
  limit = 25
): Promise<number> {
  let added = 0;

  if (tier === 'reading_vocab') {
    const rows: ReadingVocabItem[] = await db.readingVocabItems
      .where('chapterId')
      .equals(chapterId)
      .toArray();
    for (const row of rows) {
      if (added >= limit) break;
      const res = await addOrGetFsrsCard({
        itemId: row.itemId,
        source: row.chapterTitle || '词汇阶梯',
        cardType: 'vocab',
        snapshot: {
          word: row.word,
          cardKind: 'reading_synonym',
          prompt: row.word,
          answers: [row.zh],
          phonetic: row.phonetic,
          pos: row.pos,
          zhHint: row.zh,
          contextSentence: row.exampleEn || undefined,
          detail: row.exampleZh || `${row.cefr || ''} 核心词`.trim(),
        },
        encounter: row.exampleEn
          ? { sourceLabel: row.chapterTitle || '词汇阶梯', sentence: row.exampleEn }
          : undefined,
      });
      if (res.created) added++;
    }
  } else if (tier === 'listening_spell') {
    const rows: ListeningItem[] = (
      await db.listeningItems.where('chapterId').equals(chapterId).toArray()
    ).filter(isListeningLexicalWordItem);
    const existingIds = new Set(
      (await db.fsrsCards.where('cardType').equals('spell').toArray()).map((c) => c.itemId)
    );
    const toAdd: FsrsCardRecord[] = [];
    for (const row of rows) {
      if (existingIds.has(row.itemId)) continue;
      const { contextSentence, frontClozeSentence } = buildListeningContextAndCloze(row);
      toAdd.push(
        serializeEmptyFsrsCard({
          itemId: row.itemId,
          source: row.chapterTitle || '听力拼写场景',
          cardType: 'spell',
          snapshot: {
            word: row.word,
            cardKind: 'listening_spell',
            prompt: row.zh,
            answers: row.answers,
            phonetic: row.phonetic,
            pos: row.pos,
            topicTag: row.topicTag,
            contextSentence,
            frontClozeSentence,
            detail: row.chapterTitle,
          },
        })
      );
      if (toAdd.length >= limit) break;
    }
    if (toAdd.length > 0) await db.fsrsCards.bulkPut(toAdd);
    added = toAdd.length;
  } else if (tier === 'collocation') {
    const rows: ThemeCollocationItem[] = await db.collocationItems
      .where('chapterId')
      .equals(chapterId)
      .toArray();
    const existingIds = new Set(
      (await db.fsrsCards.where('cardType').equals('colloc').toArray()).map((c) => c.itemId)
    );
    const toAdd: FsrsCardRecord[] = [];
    for (const row of rows) {
      if (existingIds.has(row.itemId)) continue;
      toAdd.push(
        serializeEmptyFsrsCard({
          itemId: row.itemId,
          source: row.chapterTitle || '高频词伙',
          cardType: 'colloc',
          snapshot: {
            word: row.phrase,
            cardKind: 'writing_collocation',
            prompt: row.zh,
            answers: [row.phrase],
            clozePattern: buildClozePattern(row.phrase),
            topicTag: row.topicTag,
            contextSentence: row.exampleEn || undefined,
            frontClozeSentence: row.clozeSentence || undefined,
            detail: row.exampleZh
              ? `${row.chapterTitle || '高频词伙'}｜${row.exampleZh}`
              : row.chapterTitle,
          },
        })
      );
      if (toAdd.length >= limit) break;
    }
    if (toAdd.length > 0) await db.fsrsCards.bulkPut(toAdd);
    added = toAdd.length;
  }

  if (added > 0) {
    try {
      await maybeAutoCompleteZeroDueFsrsStep();
    } catch {
      // Non-blocking daily checkoff
    }
  }

  return added;
}

/**
 * AtomUnitPlayer Step 3 mandatory consolidation:
 * Enrolls 1~2 explicit rule/root concept cards into FSRS (`rule:<atomId>:<ruleIdx>` or `root:<rootId>`)
 * so they reuse `ConceptCardReviewStage` directly (ADR-08).
 */
export async function enrollClinicRuleCards(params: {
  atomId: string;
  badgeTitle: string;
  cardType?: 'rule' | 'root';
  rules: readonly ClinicConsolidationRule[];
}): Promise<number> {
  const type: 'rule' | 'root' = params.cardType || 'rule';
  let createdCount = 0;

  for (const [idx, r] of params.rules.slice(0, 2).entries()) {
    const rootBase = params.atomId.replace(/^atom:root:/, '');
    const key =
      type === 'root'
        ? idx > 0
          ? `${rootBase}:${r.ruleIdx}`
          : rootBase
        : `${params.atomId}:${r.ruleIdx}`;
    const res = await addOrGetFsrsCard({
      cardId: makeFsrsCardId(type, key),
      itemId: key,
      source: params.badgeTitle,
      cardType: type,
      snapshot: {
        word: r.headline,
        cardKind: type,
        prompt: r.question,
        answers: [r.options[r.correctIndex] || r.options[0]],
        atomId: params.atomId,
        conceptBadge: params.badgeTitle,
        headline: r.headline,
        question: r.question,
        options: r.options,
        correctIndex: r.correctIndex,
        why: r.why,
      },
    });
    if (res.created) createdCount++;
  }
  return createdCount;
}

/**
 * V10 Stage 4 Rule/Root Variant Consolidation (`P0-05`):
 * Enrolls multi-variant rule/root cards into FSRS and hot-upgrades existing same-`cardId`
 * cards in place without overwriting `due / stability / reps / lapses / consecutiveWrongCount`.
 */
export interface MasteryRuleDepositInput {
  cardId: string;
  cardType?: 'rule' | 'root';
  ruleTitleZh: string;
  coreFormula: string;
  pitfallSummaryZh: string;
  variants: NonNullable<CardSnapshot['conceptVariants']>;
  remediationRoute: NonNullable<CardSnapshot['remediationRoute']>;
}

export async function enrollMasteryRuleVariants(params: {
  atomId: string;
  badgeTitle: string;
  deposits: readonly MasteryRuleDepositInput[];
}): Promise<{ createdCount: number; upgradedCount: number }> {
  let createdCount = 0;
  let upgradedCount = 0;

  for (const dep of params.deposits) {
    const type: 'rule' | 'root' =
      dep.cardType || (dep.cardId.startsWith('root:') ? 'root' : 'rule');
    const cardId = makeFsrsCardId(type, dep.cardId);
    const itemId = cardId.slice(type.length + 1);
    const v0 = dep.variants[0];
    const clonedVariants = dep.variants.map((v) => ({
      ...v,
      options: [...v.options],
      ...(v.distractorDiagnoses
        ? { distractorDiagnoses: v.distractorDiagnoses.map((d) => ({ ...d })) }
        : {}),
    }));
    const clonedRoute = { ...dep.remediationRoute };
    const detailText = `${dep.coreFormula}｜避坑：${dep.pitfallSummaryZh}`;

    const existing =
      (await db.fsrsCards.get(cardId)) ||
      (await db.fsrsCards
        .where('[cardType+itemId]')
        .equals([type, itemId])
        .first());

    if (existing) {
      const upgraded: FsrsCardRecord = {
        ...existing,
        headword:
          existing.headword ||
          normalizeFsrsHeadword(dep.ruleTitleZh, v0?.options?.[v0.correctIndex]),
        updatedAt: nextMonotonicTimestamp(existing.updatedAt),
        snapshot: {
          ...existing.snapshot,
          word: dep.ruleTitleZh || existing.snapshot.word,
          atomId: params.atomId,
          conceptBadge: params.badgeTitle || existing.snapshot.conceptBadge,
          headline: dep.ruleTitleZh || existing.snapshot.headline,
          detail: detailText,
          ...(v0
            ? {
                prompt: v0.question,
                answers: [v0.options[v0.correctIndex] || v0.options[0] || dep.coreFormula],
                question: v0.question,
                options: [...v0.options],
                correctIndex: v0.correctIndex,
                why: v0.whyCorrectZh,
                exampleSentence: v0.exampleSentence ?? existing.snapshot.exampleSentence,
                exampleZh: v0.exampleZh ?? existing.snapshot.exampleZh,
              }
            : {}),
          conceptVariants: clonedVariants,
          remediationRoute: clonedRoute,
        },
      };
      await db.fsrsCards.put(upgraded);
      upgradedCount++;
      continue;
    }

    const fresh = serializeEmptyFsrsCard({
      cardId,
      itemId,
      source: params.badgeTitle,
      cardType: type,
      snapshot: {
        word: dep.ruleTitleZh,
        cardKind: type,
        prompt: v0?.question || dep.ruleTitleZh,
        answers: [v0?.options?.[v0.correctIndex] || v0?.options?.[0] || dep.coreFormula],
        atomId: params.atomId,
        conceptBadge: params.badgeTitle,
        headline: dep.ruleTitleZh,
        detail: detailText,
        question: v0?.question,
        options: v0 ? [...v0.options] : undefined,
        correctIndex: v0?.correctIndex,
        why: v0?.whyCorrectZh,
        exampleSentence: v0?.exampleSentence,
        exampleZh: v0?.exampleZh,
        conceptVariants: clonedVariants,
        remediationRoute: clonedRoute,
      },
    });
    await db.fsrsCards.put(fresh);
    createdCount++;
  }

  return { createdCount, upgradedCount };
}

/** Indexed due query (strictly avoids full-table scan per Guardrails §2.3) */
export async function getDueFsrsStats(nowMs: number = Date.now()): Promise<{
  total: number;
  concept: number;
  byType: Record<FsrsCardTypeV8, number>;
}> {
  const list = await db.fsrsCards.where('due').belowOrEqual(nowMs).toArray();
  const byType: Record<FsrsCardTypeV8, number> = {
    vocab: 0,
    spell: 0,
    colloc: 0,
    root: 0,
    rule: 0,
    sentence: 0,
  };
  let concept = 0;
  for (const c of list) {
    const t = c.cardType || inferCardTypeFromKind(c.snapshot.cardKind);
    byType[t] = (byType[t] || 0) + 1;
    if (t === 'root' || t === 'rule' || c.snapshot.cardKind === 'concept') {
      concept++;
    }
  }
  return { total: list.length, concept, byType };
}
