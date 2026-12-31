import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  Scissors,
  Search,
  Stethoscope,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AntiCheatKeyboard } from '../../components/AntiCheatKeyboard';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import {
  addOrGetFsrsCard,
  buildFlowStepId,
  db,
  enrollClinicRuleCards,
  getStudyDayKey,
  loadV8ClinicOutputCards,
  loadV8ClinicSpellingUnits,
  markFlowStepDone,
  recordAtomProgress,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { buildListeningContextAndCloze, isListeningZhSpoilerItem } from '../../db/schema';
import { playPronunciation } from '../../engine/audioEngine';
import { pickItems } from '../../engine/itemPicker';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { computePureCharDiff, isAnswerAccepted } from '../../engine/spellDiff';
import { formatMaskedWordHint } from '../../engine/spellingRamp';
import { lookupWordSyllables } from '../../engine/wordLookup';
import type { ListeningItem } from '../../types/pack';
import type { ClinicOutputCard, ClinicSpellingUnit } from '../../types/v8';

export interface AtomUnitPlayerProps {
  atomId: string;
  useSoftKeyboard?: boolean;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  initialSpellingUnit?: ClinicSpellingUnit;
  initialOutputCard?: ClinicOutputCard;
  onOpenDeck?: (params: { mode: 'deck_list'; cardType: 'rule' | 'spell' }) => void;
  onExit: () => void;
  onNotify: (msg: string) => void;
}

/**
 * Strips Chinese notes, IPA slashes, and syllable-break dots/hyphens so mixed-language
 * clinic tips (`thirTEEN（尾重读+长 /iː/）vs THIRty...`) read cleanly as natural English.
 */
export function extractSpeakableEnglishFromDiagram(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (!/[\u4e00-\u9fff·→⇒①-⑩/]/.test(trimmed) && !/\([^)]*\+[^)]*\)/.test(trimmed)) {
    return trimmed;
  }

  const cleaned = trimmed
    // Remove full-width/half-width parenthetical explanations containing Chinese or math notes
    .replace(/（[^）]*）/g, ' ')
    .replace(/\([^)]*[\u4e00-\u9fff+][^)]*\)/g, ' ')
    // Remove IPA transcriptions like /iː/ or /i/
    .replace(/\/[^/\s]+\//g, ' ')
    // Join syllable markers inside words (en·vi·ron·ment -> environment, ac-com-modation -> accommodation)
    .replace(/([A-Za-z])·([A-Za-z])/g, '$1$2')
    .replace(/([A-Za-z]{2,})-([A-Za-z]{2,})/g, '$1$2')
    .replace(/([A-Za-z]{2,})-([A-Za-z]{2,})/g, '$1$2')
    // Spell out single-letter hyphen sequences (S-U-T-T-O-N -> S U T T O N)
    .replace(/\b([A-Z])(?:-([A-Z]))+\b/g, (m) => m.replace(/-/g, ' '))
    // Normalize connectors/arrows/slashes/Chinese punctuation into clean pauses
    .replace(/[①②③④⑤⑥⑦⑧⑨⑩]/g, ' ')
    .replace(/[\u4e00-\u9fff]+/g, ', ')
    .replace(/\bvs\.?\b/gi, ', ')
    .replace(/[→⇒；;、/|+]+/g, ', ')
    .replace(/(\d)\.(\d{2}\s*[ap]\.?m\.?)/gi, '$1:$2')
    .replace(/\s*,\s*(?:,\s*)*/g, ', ')
    .replace(/^[\s,.:;]+|[\s,.:;]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned;
}

type LoadedClinicAtom =
  | { kind: 'spelling'; unit: ClinicSpellingUnit; items: ListeningItem[] }
  | { kind: 'output'; card: ClinicOutputCard };

/**
 * V8.0 3-Step Atomic Clinic Micro-Unit Player (`#/clinic/:atomId`, 5~10 min closed loop):
 *   - Step 1: 1-Screen Wrong vs Right Diagram + Controlled Tutor Node 1 (`scene="clinic_diagram"`)
 *             + Card 1 static 50-row irregular verb reference drawer.
 *   - Step 2: 6~8 targeted drills:
 *             * ALL hints/scaffolds strictly hidden by default and reset on item change (Guardrails §1.1);
 *             * Same `attemptSeed` drives shuffle & grading (Guardrails §1.4);
 *             * Live `x / y` progress bar;
 *             * ZERO tutor button while answering; Controlled Tutor Node (`scene="clinic_wrong"`) mounts ONLY after wrong reveal!
 *             * NEVER pre-solves on CAT-exempt (`exempt_by_cat`) or mastered revisit!
 *   - Step 3: Settlement writing `atomProgress` (+ 7-day cooldown), enrolling missed words,
 *             and mandatorily enrolling 1~2 `rule:` FSRS consolidation cards via `enrollClinicRuleCards()`.
 */
export const AtomUnitPlayer: React.FC<AtomUnitPlayerProps> = ({
  atomId,
  useSoftKeyboard = false,
  accent = 'en-GB',
  initialSpellingUnit,
  initialOutputCard,
  onOpenDeck,
  onExit,
  onNotify,
}) => {
  const [loaded, setLoaded] = useState<LoadedClinicAtom | null>(() => {
    if (initialOutputCard) return { kind: 'output', card: initialOutputCard };
    if (initialSpellingUnit) return { kind: 'spelling', unit: initialSpellingUnit, items: [] };
    return null;
  });
  const [loading, setLoading] = useState(!initialOutputCard && !initialSpellingUnit);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Card 1 irregular verb static reference drawer state
  const [showVerbTable, setShowVerbTable] = useState(false);
  const [verbQuery, setVerbQuery] = useState('');

  // Step 2 drill session state (NEVER pre-solved!)
  const [attemptSeed] = useState(() => `clinic:${atomId}:${Date.now()}`);
  const [itemIdx, setItemIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showSpellZhHint, setShowSpellZhHint] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [typedSpell, setTypedSpell] = useState('');
  const [submittedSpell, setSubmittedSpell] = useState<{ ok: boolean; userVal: string } | null>(null);
  const [revealedSpellSyllables, setRevealedSpellSyllables] = useState<string | null>(null);
  const [results, setResults] = useState<Array<{ id: string; ok: boolean; missedItem?: ListeningItem }>>([]);

  // Step 3 settlement summary
  const [settledInfo, setSettledInfo] = useState<{
    accuracy: number;
    enrolledRules: number;
    enrolledMissedWords: number;
  } | null>(null);

  const existingAtomProgress = useLiveQuery(() => db.atomProgress.get(atomId), [atomId]);

  useEffect(() => {
    let alive = true;
    const loadAtom = async () => {
      if (initialOutputCard) {
        if (alive) {
          setLoaded({ kind: 'output', card: initialOutputCard });
          setLoading(false);
        }
        return;
      }

      try {
        const [spellPack, outputPack] = await Promise.all([
          initialSpellingUnit
            ? Promise.resolve({ units: [initialSpellingUnit] })
            : loadV8ClinicSpellingUnits().catch(() => null),
          loadV8ClinicOutputCards().catch(() => null),
        ]);

        const outHit = outputPack?.cards.find((c) => c.atomId === atomId);
        if (outHit) {
          if (alive) setLoaded({ kind: 'output', card: outHit });
          return;
        }

        const spHit = spellPack?.units.find((u) => u.atomId === atomId);
        if (spHit) {
          const allListen = await db.listeningItems.where('itemId').anyOf(spHit.itemIds).toArray();
          const progRows = await db.itemProgress.where('module').equals('listening').toArray();
          const progMap = new Map(progRows.map((p) => [p.itemId, p]));
          const picked = pickItems(allListen, progMap, Math.min(8, allListen.length), Date.now(), attemptSeed);
          if (alive) setLoaded({ kind: 'spelling', unit: spHit, items: picked });
          return;
        }

        if (alive) setLoaded(null);
      } finally {
        if (alive) setLoading(false);
      }
    };
    void loadAtom();
    return () => {
      alive = false;
    };
  }, [atomId, attemptSeed, initialOutputCard, initialSpellingUnit]);

  // Reset full unit progress when atomId changes, and reset per-item anti-spoiler states whenever itemIdx or step changes!
  useEffect(() => {
    setStep(1);
    setItemIdx(0);
    setResults([]);
    setSettledInfo(null);
  }, [atomId]);

  useEffect(() => {
    setShowHint(false);
    setShowSpellZhHint(false);
    setSelectedOpt(null);
    setTypedSpell('');
    setSubmittedSpell(null);
    setRevealedSpellSyllables(null);
  }, [itemIdx, step, atomId]);

  const activeDiagram = loaded
    ? loaded.kind === 'output'
      ? loaded.card.diagram
      : loaded.unit.diagram
    : null;
  const activeTitle = loaded
    ? loaded.kind === 'output'
      ? loaded.card.title
      : loaded.unit.title
    : atomId;
  const activeSubtitle = loaded
    ? loaded.kind === 'output'
      ? loaded.card.subtitle
      : loaded.unit.subtitle
    : '';

  const totalStep2Items = loaded
    ? loaded.kind === 'output'
      ? loaded.card.questions.length
      : loaded.items.length
    : 0;

  const currentOutputQ =
    loaded && loaded.kind === 'output' ? loaded.card.questions[itemIdx] ?? null : null;
  const currentSpellItem =
    loaded && loaded.kind === 'spelling' ? loaded.items[itemIdx] ?? null : null;

  // Deterministic option shuffle with shared attemptSeed (Guardrails §1.4)
  const shuffledOutputQ = useMemo(() => {
    if (!currentOutputQ) return null;
    return shuffleOptions(
      currentOutputQ.options,
      currentOutputQ.correctIndex,
      `${attemptSeed}:${currentOutputQ.questionId}`
    );
  }, [attemptSeed, currentOutputQ]);

  const filteredVerbs = useMemo(() => {
    if (!loaded || loaded.kind !== 'output' || !loaded.card.irregularVerbTable) return [];
    const q = verbQuery.trim().toLowerCase();
    if (!q) return loaded.card.irregularVerbTable;
    return loaded.card.irregularVerbTable.filter(
      (v) =>
        v.base.toLowerCase().includes(q) ||
        v.past.toLowerCase().includes(q) ||
        v.pp.toLowerCase().includes(q) ||
        v.zh.includes(q)
    );
  }, [loaded, verbQuery]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
        正在加载专项练习...
      </div>
    );
  }

  if (!loaded || !activeDiagram) {
    return (
      <div className="max-w-3xl mx-auto surface-card rounded-2xl p-6 space-y-3 text-center">
        <div className="text-sm font-semibold text-[var(--ink-primary)]">
          未找到对应的专项练习（{atomId}）
        </div>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
        >
          返回列表
        </button>
      </div>
    );
  }

  const settleUnit = async (finalResults: typeof results) => {
    const okCount = finalResults.filter((r) => r.ok).length;
    const accuracy = finalResults.length > 0 ? Math.round((okCount / finalResults.length) * 100) : 100;

    // 1. Write atomProgress + 7-day cooldown (clearing active weak-reflow trigger)
    await recordAtomProgress({
      atomId,
      domain: 'clinic',
      score: accuracy,
      markMastered: accuracy >= 75,
      applyCooldownDays: 7,
    });

    // 2. Enroll missed spelling words into `spell:` FSRS queue
    let enrolledMissedWords = 0;
    for (const r of finalResults) {
      if (!r.ok && r.missedItem) {
        const it = r.missedItem;
        const { contextSentence, frontClozeSentence } = buildListeningContextAndCloze(it);
        const added = await addOrGetFsrsCard({
          itemId: it.itemId,
          source: `拼写错词 · ${activeTitle}`,
          cardType: 'spell',
          snapshot: {
            word: it.word,
            cardKind: 'listening_spell',
            prompt: `${it.pos || ''} ${it.zh}`.trim(),
            answers: it.answers,
            phonetic: it.phonetic,
            pos: it.pos,
            zhHint: it.zh,
            contextSentence,
            frontClozeSentence,
            topicTag: it.topicTag,
          },
        });
        if (added.created) enrolledMissedWords++;
      }
    }

    // 3. Mandatorily enroll 1~2 `rule:` FSRS consolidation cards (ADR-08)
    const rules =
      loaded.kind === 'output' ? loaded.card.consolidationRules : loaded.unit.consolidationRules;
    const enrolledRules = await enrollClinicRuleCards({
      atomId,
      badgeTitle: activeTitle,
      cardType: 'rule',
      rules,
    });

    await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
    await markFlowStepDone(buildFlowStepId('clinic', getStudyDayKey(), atomId));
    playMilestoneChord();
    setSettledInfo({ accuracy, enrolledRules, enrolledMissedWords });
    setStep(3);
  };

  const handleSelectOutputOption = async (displayIdx: number) => {
    if (!currentOutputQ || !shuffledOutputQ || selectedOpt !== null) return;
    setSelectedOpt(displayIdx);
    const ok = displayIdx === shuffledOutputQ.correctIndex;
    if (ok) {
      playSuccessDing();
    } else {
      playErrorThud();
      await recordMistakeEvent({
        module: 'clinic',
        itemId: currentOutputQ.questionId,
        target: shuffledOutputQ.options[shuffledOutputQ.correctIndex],
        userInput: shuffledOutputQ.options[displayIdx],
        errorTags: [],
        atomIds: [atomId],
        deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
      });
    }
    setResults((prev) => [...prev, { id: currentOutputQ.questionId, ok }]);
  };

  const handleSubmitSpelling = async () => {
    if (!currentSpellItem || submittedSpell !== null) return;
    const ok = isAnswerAccepted(currentSpellItem.answers, typedSpell);
    void lookupWordSyllables(currentSpellItem.word).then((syl) => {
      setRevealedSpellSyllables(syl);
    });
    setSubmittedSpell({ ok, userVal: typedSpell });
    await recordItemOutcome({
      itemId: currentSpellItem.itemId,
      module: 'listening',
      chapterId: currentSpellItem.chapterId,
      isCorrect: ok,
    });
    if (ok) {
      playSuccessDing();
    } else {
      playErrorThud();
      const diff = computePureCharDiff(
        currentSpellItem.answers[0] || currentSpellItem.word,
        typedSpell
      );
      await recordMistakeEvent({
        module: 'clinic',
        itemId: currentSpellItem.itemId,
        target: currentSpellItem.word,
        userInput: typedSpell,
        errorTags: diff.errorTags,
        atomIds: [atomId],
        deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
      });
    }
    setResults((prev) => [
      ...prev,
      { id: currentSpellItem.itemId, ok, missedItem: ok ? undefined : currentSpellItem },
    ]);
  };

  const handleAdvanceStep2 = async () => {
    if (itemIdx + 1 < totalStep2Items) {
      setItemIdx((v) => v + 1);
    } else {
      await settleUnit(results);
    }
  };

  const isOutputWrongRevealed =
    loaded.kind === 'output' &&
    selectedOpt !== null &&
    shuffledOutputQ !== null &&
    selectedOpt !== shuffledOutputQ.correctIndex;

  const isSpellingWrongRevealed =
    loaded.kind === 'spelling' && submittedSpell !== null && !submittedSpell.ok;

  const isItemSubmitted =
    loaded.kind === 'output' ? selectedOpt !== null : submittedSpell !== null;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onExit}
          className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>返回列表</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs">
          {([1, 2, 3] as const).map((s) => (
            <span
              key={s}
              className={`px-2.5 py-1 rounded-md font-medium ${
                step === s
                  ? 'bg-[var(--brand-primary)] text-white'
                  : step > s
                    ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-muted)]'
              }`}
            >
              {s === 1 ? '1. 要点速览' : s === 2 ? '2. 专项练习' : '3. 总结与保存'}
            </span>
          ))}
        </div>
      </div>

      {/* Header Card */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium inline-flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>{loaded.kind === 'output' ? '常见中式表达纠错' : '听力拼写易错点练习'}</span>
          </span>
          {existingAtomProgress?.status === 'exempt_by_cat' && (
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
              测试已达标 · 自由复习模式（不预设答案）
            </span>
          )}
          {existingAtomProgress?.status === 'mastered' && (
            <span className="px-2.5 py-1 rounded-md bg-[var(--status-success)]/12 text-[var(--status-success)] text-xs font-medium">
              已掌握 · 独立重刷模式
            </span>
          )}
        </div>
        <h2 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)]">
          {activeTitle}
        </h2>
        {activeSubtitle && <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">{activeSubtitle}</p>}
      </div>

      {/* STEP 1: 1-Screen Wrong vs Right Diagram + Controlled Tutor Node 1 */}
      {step === 1 && (
        <div className="space-y-4 animate-fade-up">
          <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="border-l-2 border-[var(--brand-text)] pl-3.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
              第 1 步（约 30 秒）：先扫一眼常见错法与正确写法，本页无需答题；看懂后点击下方主按钮开始 {totalStep2Items} 题实战练习。
            </div>
            <div className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
              {activeDiagram.headline}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-[var(--border-hairline)]">
              <div className="border-l-2 border-[var(--status-danger)]/60 pl-3.5 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-danger)]">
                  <XCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>常见错误写法</span>
                </div>
                <div className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.7]">
                  {activeDiagram.wrongExample}
                </div>
              </div>

              <div className="border-l-2 border-[var(--status-success)]/60 pl-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>地道精准修正</span>
                  </span>
                  {extractSpeakableEnglishFromDiagram(activeDiagram.rightExample) && (
                    <button
                      type="button"
                      data-clinic-diagram-speak="true"
                      onClick={() =>
                        playPronunciation({
                          text: extractSpeakableEnglishFromDiagram(activeDiagram.rightExample),
                          rate: 0.96,
                          accent,
                        })
                      }
                      className="text-xs font-medium text-[var(--brand-text)] inline-flex items-center gap-1 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>朗读英文</span>
                    </button>
                  )}
                </div>
                <div className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.7] font-medium">
                  {activeDiagram.rightExample}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-hairline)]">
              <div className="border-l-2 border-[var(--brand-text)] pl-4 flex items-start gap-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                <Lightbulb
                  className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <strong className="font-semibold text-[var(--ink-primary)]">一眼看透：</strong>
                  {activeDiagram.explanation}
                </div>
              </div>
            </div>

            {/* Card 1 Exclusive: 50 High-Frequency Irregular Verbs Static Reference Drawer */}
            {loaded.kind === 'output' &&
              loaded.card.irregularVerbTable &&
              loaded.card.irregularVerbTable.length > 0 && (
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowVerbTable((v) => !v)}
                    className="w-full min-h-[42px] px-4 py-2.5 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--surface-inset)]/80 flex items-center justify-between text-xs font-medium text-[var(--ink-primary)] transition"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                      <span>
                        内嵌速查：50 个高频不规则动词表（原形 / 过去式 / 过去分词）
                      </span>
                    </span>
                    {showVerbTable ? (
                      <ChevronUp className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    )}
                  </button>
                  {showVerbTable && (
                    <div
                      data-irregular-verb-table="true"
                      className="space-y-3 pt-1"
                    >
                      <div className="relative max-w-xs">
                        <Search
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={verbQuery}
                          onChange={(e) => setVerbQuery(e.target.value)}
                          placeholder="快速检索动词（如 rise / spend）..."
                          className="w-full pl-8 pr-3 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] text-xs text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                        />
                      </div>
                      <div className="max-h-64 overflow-y-auto rounded-[10px] border border-[var(--border-hairline)]">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="sticky top-0 bg-[var(--surface-inset)] text-[var(--ink-secondary)]">
                            <tr>
                              <th className="px-3 py-2 font-medium">原形</th>
                              <th className="px-3 py-2 font-medium">过去式</th>
                              <th className="px-3 py-2 font-medium">过去分词</th>
                              <th className="px-3 py-2 font-medium">高频义</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-hairline)] font-mono text-[var(--ink-primary)]">
                            {filteredVerbs.map((v) => (
                              <tr key={v.base}>
                                <td className="px-3 py-2 font-semibold">{v.base}</td>
                                <td className="px-3 py-2 text-[var(--brand-text)]">{v.past}</td>
                                <td className="px-3 py-2 text-[var(--status-success)]">{v.pp}</td>
                                <td className="px-3 py-2 font-sans text-[var(--ink-secondary)]">{v.zh}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

            {/* Controlled Tutor Node 1 (ADR-11): Clinic Step 1 Diagram — collapsed by default, static Q&A first */}
            <ContextualTutorDrawer
              scene="clinic_diagram"
              contextId={`clinic_diagram:${atomId}`}
              title={`${activeTitle} · ${activeDiagram.headline}`}
              content={activeDiagram.explanation}
              exampleSentence={activeDiagram.rightExample}
              staticGuide={activeDiagram.staticGuide}
              onNotify={onNotify}
            />

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setResults([]);
                  setItemIdx(0);
                  setStep(2);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <span>看懂了，开始 {totalStep2Items} 题练习</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: 6~8 Targeted Drills (Strict Anti-Spoiler + ZERO Tutor while solving!) */}
      {step === 2 && (
        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 animate-fade-up">
          {/* Live x / y Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="font-mono font-medium text-[var(--brand-text)]">
                第 {itemIdx + 1} / {totalStep2Items} 题
              </span>
              <span className="tabular-nums">已答对 {results.filter((r) => r.ok).length} 题</span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
              <div
                className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: `${totalStep2Items > 0 ? Math.round(((itemIdx + 1) / totalStep2Items) * 100) : 0}%`,
                }}
              />
            </div>
          </div>

          {/* Output Clinic MCQ */}
          {loaded.kind === 'output' && currentOutputQ && shuffledOutputQ && (
            <div className="space-y-4">
              <div className="text-[15px] sm:text-base font-medium text-[var(--ink-primary)] leading-relaxed">
                {currentOutputQ.prompt}
              </div>

              {currentOutputQ.sentence && (
                <div
                  data-no-lookup={selectedOpt === null ? 'true' : undefined}
                  className="border-l-2 border-[var(--brand-text)] pl-4 font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]"
                >
                  {currentOutputQ.sentence}
                </div>
              )}

              {/* Opt-in Hint (strictly hidden by default & reset per item!) */}
              {currentOutputQ.hint && selectedOpt === null && (
                <div data-no-lookup="true">
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{showHint ? '隐藏排查提示' : '需要排查线索？点此查看'}</span>
                  </button>
                  {showHint && (
                    <div
                      data-clinic-hint="true"
                      className="mt-2 border-l-2 border-[var(--status-warning)]/60 pl-3.5 py-1 text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed"
                    >
                      {currentOutputQ.hint}
                    </div>
                  )}
                </div>
              )}

              <div
                data-no-lookup={selectedOpt === null ? 'true' : undefined}
                className="space-y-2.5"
              >
                {shuffledOutputQ.options.map((opt, idx) => {
                  const isChosen = selectedOpt === idx;
                  const isRight = idx === shuffledOutputQ.correctIndex;
                  let cls =
                    'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/40 text-[var(--ink-primary)]';
                  let keycapCls = 'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
                  if (selectedOpt !== null) {
                    if (isRight) {
                      cls =
                        'border-[var(--status-success)] bg-[var(--status-success)]/8 text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-success)]/15 text-[var(--status-success)]';
                    } else if (isChosen) {
                      cls =
                        'border-[var(--status-danger)] bg-[var(--status-danger)]/8 text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-danger)]/15 text-[var(--status-danger)]';
                    } else {
                      cls = 'border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-55';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => void handleSelectOutputOption(idx)}
                      className={`min-h-[46px] w-full text-left px-4 py-3 rounded-[10px] border text-[15px] leading-[1.6] flex items-center gap-3 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${cls}`}
                    >
                      <span
                        className={`w-6 h-6 inline-flex items-center justify-center rounded-md font-mono text-xs font-medium shrink-0 ${keycapCls}`}
                      >
                        {String.fromCharCode(65 + idx)}
                        <span className="sr-only">. </span>
                      </span>
                      <span className="font-editorial-serif text-[16px] leading-[1.6] min-w-0 flex-1">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="space-y-3 animate-fade-up pt-2 border-t border-[var(--border-hairline)]">
                  <div
                    className={`border-l-2 pl-4 py-1 text-sm leading-relaxed space-y-1.5 ${
                      isOutputWrongRevealed
                        ? 'border-[var(--status-danger)]/60'
                        : 'border-[var(--status-success)]/60'
                    }`}
                  >
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                      {isOutputWrongRevealed ? (
                        <>
                          <XCircle
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-danger)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-danger)]">这题做错了，看看解析：</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-success)]">答对了！</span>
                        </>
                      )}
                    </div>
                    <div className="text-[var(--ink-secondary)]">
                      {currentOutputQ.explanation}
                    </div>
                  </div>

                  {/* Controlled Tutor Node (ADR-11): Mounts STRICTLY ONLY AFTER wrong reveal! */}
                  {isOutputWrongRevealed && (
                    <div data-clinic-wrong-tutor="true">
                      <ContextualTutorDrawer
                        scene="clinic_wrong"
                        contextId={`clinic_wrong:${atomId}:${currentOutputQ.questionId}`}
                        title={`${activeTitle} · 错题追问`}
                        content={currentOutputQ.prompt}
                        exampleSentence={currentOutputQ.sentence}
                        userAnswer={shuffledOutputQ.options[selectedOpt]}
                        officialExplanation={currentOutputQ.explanation}
                        onNotify={onNotify}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Spelling Redline Dictation Item */}
          {loaded.kind === 'spelling' && currentSpellItem && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-[15px] font-medium text-[var(--ink-primary)]">
                  听音并在微语境中拼出目标词（{currentSpellItem.wordLimit || 'ONE WORD ONLY'}）
                </div>
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: currentSpellItem.speakText || currentSpellItem.word,
                      wordOnly: currentSpellItem.word,
                      rate: 1.0,
                      accent,
                    })
                  }
                  className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>播放朗读</span>
                </button>
              </div>

              <div
                data-no-lookup={submittedSpell === null ? 'true' : undefined}
                className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2"
              >
                <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
                  {currentSpellItem.contextBefore}{' '}
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-sm font-medium text-[var(--brand-text)]">
                    ________
                  </span>{' '}
                  {currentSpellItem.contextAfter}
                </div>
                {submittedSpell !== null ? (
                  <div className="text-xs text-[var(--ink-secondary)]">
                    {currentSpellItem.pos} {currentSpellItem.zh}
                  </div>
                ) : isListeningZhSpoilerItem(currentSpellItem) ? (
                  <div data-spell-zh-hidden="true" className="text-xs text-[var(--ink-muted)]">
                    纯听音作答（数字 / 金额 / 日期 / 星期类不展示中文提示，防止剧透答案）
                  </div>
                ) : (
                  <div className="text-xs text-[var(--ink-secondary)] space-y-1">
                    {showSpellZhHint ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>
                          {currentSpellItem.pos} {currentSpellItem.zh}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowSpellZhHint(false)}
                          className="text-xs text-[var(--ink-muted)] hover:underline"
                        >
                          隐藏中文
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSpellZhHint(true)}
                        className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--brand-text)] underline"
                      >
                        词性 {currentSpellItem.pos} · 需要中文词义提示？点此查看
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Opt-in spelling skeleton hint (strictly hidden by default & reset per item!) */}
              {submittedSpell === null && (
                <div data-no-lookup="true">
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{showHint ? '隐藏字母骨架' : '需要首字母与长度提示？点此查看'}</span>
                  </button>
                  {showHint && (
                    <div
                      data-clinic-hint="true"
                      className="mt-2 border-l-2 border-[var(--status-warning)]/60 pl-3.5 py-1 font-mono text-sm tracking-widest text-[var(--ink-primary)]"
                    >
                      {formatMaskedWordHint(currentSpellItem.word)}
                    </div>
                  )}
                </div>
              )}

              {submittedSpell === null ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={typedSpell}
                      readOnly={useSoftKeyboard}
                      onChange={(e) => setTypedSpell(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleSubmitSpelling();
                        }
                      }}
                      placeholder="输入完整英文拼写（回车核对）..."
                      className="flex-1 min-h-[44px] px-4 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-base text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSubmitSpelling()}
                      className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
                    >
                      核对
                    </button>
                  </div>
                  {useSoftKeyboard && (
                    <AntiCheatKeyboard
                      onChar={(ch) => setTypedSpell((prev) => prev + ch)}
                      onBackspace={() => setTypedSpell((prev) => prev.slice(0, -1))}
                      onSubmit={() => void handleSubmitSpelling()}
                      onReplayAudio={() =>
                        playPronunciation({
                          text: currentSpellItem.speakText || currentSpellItem.word,
                          wordOnly: currentSpellItem.word,
                          rate: 1.0,
                          accent,
                        })
                      }
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-3 animate-fade-up pt-2 border-t border-[var(--border-hairline)]">
                  <div
                    className={`border-l-2 pl-4 py-1 text-xs space-y-1.5 ${
                      submittedSpell.ok
                        ? 'border-[var(--status-success)]/60'
                        : 'border-[var(--status-danger)]/60'
                    }`}
                  >
                    <div className="inline-flex items-center gap-1.5 font-medium">
                      {submittedSpell.ok ? (
                        <>
                          <CheckCircle2
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-success)]">拼写完全正确！</span>
                        </>
                      ) : (
                        <>
                          <XCircle
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-danger)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-danger)]">拼写有误，已记入错词待沉淀：</span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-sm text-[var(--ink-primary)]">
                      <span>
                        标准拼写：<strong className="font-semibold">{currentSpellItem.word}</strong>
                      </span>
                      {currentSpellItem.phonetic && (
                        <span className="text-[var(--ink-muted)]">{currentSpellItem.phonetic}</span>
                      )}
                      {revealedSpellSyllables && (
                        <span
                          data-clinic-spell-syllables="true"
                          className="text-xs px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1"
                        >
                          <Scissors className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                          <span>{revealedSpellSyllables}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Controlled Tutor Node: Mounts STRICTLY ONLY AFTER wrong reveal! */}
                  {isSpellingWrongRevealed && (
                    <div data-clinic-wrong-tutor="true">
                      <ContextualTutorDrawer
                        scene="clinic_wrong"
                        contextId={`clinic_wrong:${atomId}:${currentSpellItem.itemId}`}
                        title={`${activeTitle} · ${currentSpellItem.word}`}
                        content={`${currentSpellItem.word}（${currentSpellItem.zh}）`}
                        exampleSentence={currentSpellItem.speakText}
                        userAnswer={submittedSpell.userVal || '(空)'}
                        officialExplanation={activeDiagram.explanation}
                        onNotify={onNotify}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {isItemSubmitted && (
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => void handleAdvanceStep2()}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition"
              >
                <span>{itemIdx + 1 < totalStep2Items ? '下一题' : '完成练习并保存要点卡'}</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: Settlement + Mandatory `rule:` FSRS Enrollment */}
      {step === 3 && settledInfo && (
        <div
          data-clinic-settlement="true"
          className="surface-card rounded-2xl p-6 sm:p-8 text-center space-y-5 animate-fade-up"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[var(--status-success)]/12 text-[var(--status-success)] mx-auto">
            <CheckCircle2 className="w-6 h-6 stroke-[1.75]" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-semibold text-[var(--ink-primary)]">本节练习完成！</h3>
            <p className="text-sm text-[var(--ink-secondary)]">
              本轮正确率 <strong className="font-mono font-semibold text-[var(--status-success)]">{settledInfo.accuracy}%</strong> ·
              状态已更新，7 天内不再重复推送同类提醒。
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 text-xs">
            {onOpenDeck ? (
              <button
                type="button"
                data-settlement-open-rules="true"
                onClick={() => onOpenDeck({ mode: 'deck_list', cardType: 'rule' })}
                className="btn-editorial-secondary min-h-[38px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
                <span>
                  已保存 {settledInfo.enrolledRules > 0 ? `${settledInfo.enrolledRules} 张新` : ''}要点巩固卡到复习本 · 去查看
                </span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
                <span>
                  已保存 {settledInfo.enrolledRules > 0 ? `${settledInfo.enrolledRules} 张新` : ''}要点巩固卡到复习本
                </span>
              </span>
            )}
            {settledInfo.enrolledMissedWords > 0 &&
              (onOpenDeck ? (
                <button
                  type="button"
                  data-settlement-open-missed="true"
                  onClick={() => onOpenDeck({ mode: 'deck_list', cardType: 'spell' })}
                  className="btn-editorial-secondary min-h-[38px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-warning)]" aria-hidden="true" />
                  <span>已将 {settledInfo.enrolledMissedWords} 个错词加入听写拼写复习 · 去查看</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              ) : (
                <span className="px-3 py-1.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-warning)]" aria-hidden="true" />
                  <span>已将 {settledInfo.enrolledMissedWords} 个错词加入听写拼写复习</span>
                </span>
              ))}
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setStep(2);
                setItemIdx(0);
                setResults([]);
                setSettledInfo(null);
              }}
              className="btn-editorial-secondary min-h-[44px] px-4 py-2.5 rounded-[10px] text-xs font-medium"
            >
              再刷一轮巩固
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition"
            >
              <Check className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>返回列表</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
