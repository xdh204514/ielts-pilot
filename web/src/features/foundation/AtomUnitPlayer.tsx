import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
  Sparkles,
  Stethoscope,
  Volume2,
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
import { isListeningZhSpoilerItem } from '../../db/schema';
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
 *   - Step 1: 1-Screen Wrong ❌ vs Right ✅ Diagram + Controlled Tutor Node ① (`scene="clinic_diagram"`)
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
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-500">
        正在加载专项练习...
      </div>
    );
  }

  if (!loaded || !activeDiagram) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-center">
        <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
          未找到对应的专项练习（{atomId}）
        </div>
        <button
          type="button"
          onClick={onExit}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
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
            contextSentence:
              it.contextBefore || it.contextAfter
                ? `${it.contextBefore || ''} ${it.word} ${it.contextAfter || ''}`.trim()
                : undefined,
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold inline-flex items-center gap-1.5 hover:border-blue-500"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回列表</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs">
          {([1, 2, 3] as const).map((s) => (
            <span
              key={s}
              className={`px-2.5 py-1 rounded-full font-bold ${
                step === s
                  ? 'bg-blue-600 text-white'
                  : step > s
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}
            >
              {s === 1 ? '1. 要点速览' : s === 2 ? '2. 专项练习' : '3. 总结与保存'}
            </span>
          ))}
        </div>
      </div>

      {/* Header Banner */}
      <div className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold inline-flex items-center gap-1">
            <Stethoscope className="w-3.5 h-3.5" />
            <span>{loaded.kind === 'output' ? '常见中式表达纠错' : '听力拼写易错点练习'}</span>
          </span>
          {existingAtomProgress?.status === 'exempt_by_cat' && (
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
              测试已达标 · 自由复习模式（不预设答案）
            </span>
          )}
          {existingAtomProgress?.status === 'mastered' && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
              已掌握 · 独立重刷模式
            </span>
          )}
        </div>
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
          {activeTitle}
        </h2>
        {activeSubtitle && <p className="text-xs text-slate-500">{activeSubtitle}</p>}
      </div>

      {/* STEP 1: 1-Screen Wrong ❌ vs Right ✅ Diagram + Controlled Tutor Node ① */}
      {step === 1 && (
        <div className="space-y-4 animate-fade-up">
          <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/30 border border-blue-500/20 rounded-xl px-3 py-2">
              第 1 步（约 30 秒）：先扫一眼常见错法与正确写法，本页无需答题；看懂后点右下角蓝按钮开始 {totalStep2Items} 题实战练习。
            </div>
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              {activeDiagram.headline}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-4 rounded-2xl bg-rose-500/8 border border-rose-500/30 space-y-1.5">
                <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
                  ❌ 常见错误写法
                </div>
                <div className="font-serif text-slate-800 dark:text-slate-100 leading-relaxed">
                  {activeDiagram.wrongExample}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/8 border border-emerald-500/30 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    ✅ 地道精准修正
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
                      className="text-xs font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>朗读英文</span>
                    </button>
                  )}
                </div>
                <div className="font-serif text-slate-900 dark:text-white leading-relaxed font-medium">
                  {activeDiagram.rightExample}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              💡 <strong>一眼看透：</strong>
              {activeDiagram.explanation}
            </div>

            {/* Card 1 Exclusive: 50 High-Frequency Irregular Verbs Static Reference Drawer */}
            {loaded.kind === 'output' &&
              loaded.card.irregularVerbTable &&
              loaded.card.irregularVerbTable.length > 0 && (
                <div className="rounded-2xl border border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/20 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowVerbTable((v) => !v)}
                    className="w-full px-4 py-3 flex items-center justify-between text-xs font-extrabold text-indigo-800 dark:text-indigo-200"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4" />
                      <span>
                        内嵌速查：50 个高频不规则动词表（原形 / 过去式 / 过去分词）
                      </span>
                    </span>
                    {showVerbTable ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                  {showVerbTable && (
                    <div
                      data-irregular-verb-table="true"
                      className="px-4 pb-4 space-y-2.5 border-t border-indigo-500/20 pt-3"
                    >
                      <div className="relative max-w-xs">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={verbQuery}
                          onChange={(e) => setVerbQuery(e.target.value)}
                          placeholder="快速检索动词（如 rise / spend）..."
                          className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />
                      </div>
                      <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
                            <tr>
                              <th className="px-3 py-2 font-bold">原形</th>
                              <th className="px-3 py-2 font-bold">过去式</th>
                              <th className="px-3 py-2 font-bold">过去分词</th>
                              <th className="px-3 py-2 font-bold">高频义</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                            {filteredVerbs.map((v) => (
                              <tr key={v.base}>
                                <td className="px-3 py-1.5 font-bold">{v.base}</td>
                                <td className="px-3 py-1.5 text-blue-700 dark:text-blue-300">{v.past}</td>
                                <td className="px-3 py-1.5 text-emerald-700 dark:text-emerald-300">{v.pp}</td>
                                <td className="px-3 py-1.5 font-sans text-slate-600 dark:text-slate-300">{v.zh}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

            {/* Controlled Tutor Node ① (ADR-11): Clinic Step 1 Diagram — collapsed by default, static Q&A first */}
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
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold transition"
              >
                看懂了，开始 {totalStep2Items} 题练习 →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: 6~8 Targeted Drills (Strict Anti-Spoiler + ZERO Tutor while solving!) */}
      {step === 2 && (
        <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 animate-fade-up">
          {/* Live x / y Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
                第 {itemIdx + 1} / {totalStep2Items} 题
              </span>
              <span>已答对 {results.filter((r) => r.ok).length} 题</span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{
                  width: `${totalStep2Items > 0 ? Math.round(((itemIdx + 1) / totalStep2Items) * 100) : 0}%`,
                }}
              />
            </div>
          </div>

          {/* Output Clinic MCQ */}
          {loaded.kind === 'output' && currentOutputQ && shuffledOutputQ && (
            <div className="space-y-4">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {currentOutputQ.prompt}
              </div>

              {currentOutputQ.sentence && (
                <div
                  data-no-lookup={selectedOpt === null ? 'true' : undefined}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-base leading-relaxed"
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
                    className="text-xs font-bold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 hover:underline"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showHint ? '隐藏排查提示' : '需要排查线索？点此查看'}</span>
                  </button>
                  {showHint && (
                    <div
                      data-clinic-hint="true"
                      className="mt-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200"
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
                    'border-slate-200 dark:border-slate-700 hover:border-blue-500 bg-slate-50/70 dark:bg-slate-950';
                  if (selectedOpt !== null) {
                    if (isRight) {
                      cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 font-bold';
                    } else if (isChosen) {
                      cls = 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-300';
                    } else {
                      cls = 'border-slate-200 dark:border-slate-800 opacity-50';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => void handleSelectOutputOption(idx)}
                      className={`w-full text-left px-4 py-3 rounded-2xl border text-sm transition ${cls}`}
                    >
                      <span className="font-mono font-bold mr-2">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="space-y-3 animate-fade-up">
                  <div
                    className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-1 ${
                      isOutputWrongRevealed
                        ? 'bg-rose-500/8 border-rose-500/30'
                        : 'bg-emerald-500/8 border-emerald-500/30'
                    }`}
                  >
                    <div className="font-extrabold">
                      {isOutputWrongRevealed ? '❌ 这题做错了，看看解析：' : '✅ 答对了！'}
                    </div>
                    <div className="text-slate-700 dark:text-slate-200">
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
                <div className="text-sm font-extrabold">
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
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600/12 text-blue-700 dark:text-blue-300 text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>播放朗读</span>
                </button>
              </div>

              <div
                data-no-lookup={submittedSpell === null ? 'true' : undefined}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="font-serif text-base">
                  {currentSpellItem.contextBefore}{' '}
                  <span className="px-2 py-0.5 rounded bg-blue-600/12 font-mono font-bold text-blue-700 dark:text-blue-300">
                    ________
                  </span>{' '}
                  {currentSpellItem.contextAfter}
                </div>
                {submittedSpell !== null ? (
                  <div className="text-xs text-slate-500">
                    {currentSpellItem.pos} {currentSpellItem.zh}
                  </div>
                ) : isListeningZhSpoilerItem(currentSpellItem) ? (
                  <div data-spell-zh-hidden="true" className="text-[11px] text-slate-400">
                    纯听音作答（数字 / 金额 / 日期 / 星期类不展示中文提示，防止剧透答案）
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 space-y-1">
                    {showSpellZhHint ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>
                          {currentSpellItem.pos} {currentSpellItem.zh}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowSpellZhHint(false)}
                          className="text-[11px] text-slate-400 hover:underline"
                        >
                          隐藏中文
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSpellZhHint(true)}
                        className="text-[11px] font-semibold text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 underline"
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
                    className="text-xs font-bold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 hover:underline"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showHint ? '隐藏字母骨架' : '需要首字母与长度提示？点此查看'}</span>
                  </button>
                  {showHint && (
                    <div
                      data-clinic-hint="true"
                      className="mt-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 font-mono text-sm tracking-widest text-amber-900 dark:text-amber-200"
                    >
                      {formatMaskedWordHint(currentSpellItem.word)}
                    </div>
                  )}
                </div>
              )}

              {submittedSpell === null ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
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
                      className="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-base"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSubmitSpelling()}
                      className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold"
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
                <div className="space-y-3 animate-fade-up">
                  <div
                    className={`p-4 rounded-2xl border text-xs space-y-1 ${
                      submittedSpell.ok
                        ? 'bg-emerald-500/8 border-emerald-500/30'
                        : 'bg-rose-500/8 border-rose-500/30'
                    }`}
                  >
                    <div className="font-extrabold">
                      {submittedSpell.ok ? '✅ 拼写完全正确！' : '❌ 拼写有误，已记入错词待沉淀：'}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
                      <span>
                        标准拼写：<strong>{currentSpellItem.word}</strong>
                      </span>
                      {currentSpellItem.phonetic && (
                        <span className="text-slate-500">{currentSpellItem.phonetic}</span>
                      )}
                      {revealedSpellSyllables && (
                        <span
                          data-clinic-spell-syllables="true"
                          className="text-xs px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/25 text-violet-700 dark:text-violet-300 font-bold"
                        >
                          ✂️ {revealedSpellSyllables}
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
                className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold"
              >
                {itemIdx + 1 < totalStep2Items ? '下一题 →' : '完成练习并保存要点卡 →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: Settlement + Mandatory `rule:` FSRS Enrollment */}
      {step === 3 && settledInfo && (
        <div
          data-clinic-settlement="true"
          className="p-6 sm:p-8 rounded-3xl border border-emerald-500/35 bg-white dark:bg-slate-900 text-center space-y-5 animate-fade-up"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-xl font-extrabold">本节练习完成！</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              本轮正确率 <strong className="font-mono text-emerald-600">{settledInfo.accuracy}%</strong> ·
              状态已更新，7 天内不再重复推送同类提醒。
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 text-xs">
            {onOpenDeck ? (
              <button
                type="button"
                data-settlement-open-rules="true"
                onClick={() => onOpenDeck({ mode: 'deck_list', cardType: 'rule' })}
                className="px-3.5 py-2 rounded-xl bg-indigo-600/12 hover:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>
                  ✓ 已保存 {settledInfo.enrolledRules > 0 ? `${settledInfo.enrolledRules} 张新` : ''}要点巩固卡到复习本 · 去查看
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-xl bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-bold">
                ✓ 已保存 {settledInfo.enrolledRules > 0 ? `${settledInfo.enrolledRules} 张新` : ''}要点巩固卡到复习本
              </span>
            )}
            {settledInfo.enrolledMissedWords > 0 &&
              (onOpenDeck ? (
                <button
                  type="button"
                  data-settlement-open-missed="true"
                  onClick={() => onOpenDeck({ mode: 'deck_list', cardType: 'spell' })}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <span>✓ 已将 {settledInfo.enrolledMissedWords} 个错词加入听写拼写复习 · 去查看</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="px-3 py-1.5 rounded-xl bg-amber-500/12 text-amber-800 dark:text-amber-300 font-bold">
                  ✓ 已将 {settledInfo.enrolledMissedWords} 个错词加入听写拼写复习
                </span>
              ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                setStep(2);
                setItemIdx(0);
                setResults([]);
                setSettledInfo(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              再刷一轮巩固
            </button>
            <button
              type="button"
              onClick={onExit}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>返回列表</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
