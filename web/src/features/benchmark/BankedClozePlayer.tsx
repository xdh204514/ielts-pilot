import React, { useEffect, useMemo, useState } from 'react';
import {
  BookPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import {
  addOrGetFsrsCard,
  buildFlowStepId,
  db,
  generateUuidV7,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { getTrackDescriptor } from '../../tracks/registry';
import type {
  BankedClozeLetter,
  NonIeltsTrackId,
  TrackBankedClozeBlank,
  TrackBankedClozePassage,
  TrackBankedClozeWord,
} from '../../types/v8';

export interface BankedClozePlayerProps {
  trackId: NonIeltsTrackId;
  passages?: readonly TrackBankedClozePassage[];
  passage?: TrackBankedClozePassage;
  initialPassageId?: string;
  useSoftKeyboard?: boolean;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}

interface PassageToken {
  kind: 'text' | 'blank';
  text?: string;
  blankNumber?: number;
}

function tokenizeBankedClozeText(passageText: string): PassageToken[] {
  const tokens: PassageToken[] = [];
  const regex = /\[(\d{1,2})\]/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null = regex.exec(passageText);
  while (match !== null) {
    if (match.index > lastIdx) {
      tokens.push({ kind: 'text', text: passageText.slice(lastIdx, match.index) });
    }
    tokens.push({ kind: 'blank', blankNumber: Number.parseInt(match[1], 10) });
    lastIdx = match.index + match[0].length;
    match = regex.exec(passageText);
  }
  if (lastIdx < passageText.length) {
    tokens.push({ kind: 'text', text: passageText.slice(lastIdx) });
  }
  return tokens;
}

function stripDistractorSpoiler(morphHintZh: string): string {
  return morphHintZh.replace(/[（(]\s*干扰项\s*[)）]/g, '').trim();
}

/**
 * V9 PR-3.2 CET-4 / CET-6 15-Choose-10 Banked Cloze Interactive Workbench:
 * - Strict anti-spoiler (Guardrails §1.1): 15-word POS/morphology scaffold and slot syntax hints
 *   both default to collapsed (`false`) and reset to `false` on passage switch or retry.
 * - Click-to-fill slot interaction with greyed-out assigned bank words & `x / 10` progress.
 * - Post-submit POS & syntactic slot post-mortem, cross-track `mistakeLedger` atom reflow,
 *   and 1-click FSRS vocabulary enrollment for missed words.
 */
export const BankedClozePlayer: React.FC<BankedClozePlayerProps> = ({
  trackId,
  passages,
  passage,
  initialPassageId,
  useSoftKeyboard = false,
  onOpenClinicAtom,
  onNotify,
}) => {
  const allPassages = useMemo<readonly TrackBankedClozePassage[]>(() => {
    if (passages && passages.length > 0) return passages;
    if (passage) return [passage];
    return [];
  }, [passages, passage]);

  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    () => initialPassageId || allPassages[0]?.passageId || ''
  );

  useEffect(() => {
    if (initialPassageId && allPassages.some((p) => p.passageId === initialPassageId)) {
      setSelectedPassageId(initialPassageId);
    }
  }, [allPassages, initialPassageId]);

  const activePassage = useMemo(
    () =>
      allPassages.find((p) => p.passageId === selectedPassageId) || allPassages[0] || null,
    [allPassages, selectedPassageId]
  );

  // Anti-spoiler states: strictly default to `false` and reset on passage change / retry!
  const [showBankPosHints, setShowBankPosHints] = useState(false);
  const [showSlotSyntaxHint, setShowSlotSyntaxHint] = useState(false);
  const [activeBlank, setActiveBlank] = useState<number>(1);
  const [assignments, setAssignments] = useState<Partial<Record<number, BankedClozeLetter>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [enrolledWords, setEnrolledWords] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setShowBankPosHints(false);
    setShowSlotSyntaxHint(false);
    setActiveBlank(1);
    setAssignments({});
    setSubmitted(false);
    setEnrolledWords(new Set());
  }, [activePassage?.passageId]);

  useEffect(() => {
    setShowSlotSyntaxHint(false);
  }, [activeBlank]);

  const wordByLetter = useMemo(() => {
    const map = new Map<BankedClozeLetter, TrackBankedClozeWord>();
    if (!activePassage) return map;
    for (const w of activePassage.wordBank) {
      map.set(w.letter, w);
    }
    return map;
  }, [activePassage]);

  const blankByNumber = useMemo(() => {
    const map = new Map<number, TrackBankedClozeBlank>();
    if (!activePassage) return map;
    for (const b of activePassage.blanks) {
      map.set(b.blankNumber, b);
    }
    return map;
  }, [activePassage]);

  const assignedBlankByLetter = useMemo(() => {
    const map = new Map<BankedClozeLetter, number>();
    for (const [bStr, letter] of Object.entries(assignments)) {
      if (letter) {
        map.set(letter, Number(bStr));
      }
    }
    return map;
  }, [assignments]);

  const paragraphTokens = useMemo(() => {
    if (!activePassage) return [];
    return activePassage.passageText
      .split(/\n{2,}/)
      .map((para) => tokenizeBankedClozeText(para.trim()))
      .filter((t) => t.length > 0);
  }, [activePassage]);

  if (!activePassage) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500">
        当前标尺暂无 15 选 10 选词填空题包。
      </div>
    );
  }

  const totalBlanks = activePassage.blanks.length;
  const filledCount = Object.values(assignments).filter(Boolean).length;
  const progressPct = Math.round((filledCount / Math.max(1, totalBlanks)) * 100);
  const activeBlankSpec = blankByNumber.get(activeBlank) || activePassage.blanks[0];
  const track = getTrackDescriptor(trackId);

  const findNextOpenBlank = (
    nextAssignments: Partial<Record<number, BankedClozeLetter>>,
    fromBlank: number
  ): number => {
    for (let offset = 1; offset <= totalBlanks; offset++) {
      const candidate = ((fromBlank - 1 + offset) % totalBlanks) + 1;
      if (!nextAssignments[candidate]) return candidate;
    }
    return Math.min(totalBlanks, fromBlank);
  };

  const handleBlankClick = (blankNumber: number) => {
    if (submitted) return;
    if (activeBlank === blankNumber && assignments[blankNumber]) {
      setAssignments((prev) => {
        const copy = { ...prev };
        delete copy[blankNumber];
        return copy;
      });
      return;
    }
    setActiveBlank(blankNumber);
  };

  const handleWordBankClick = (letter: BankedClozeLetter) => {
    if (submitted) return;
    const prevAssignedBlank = assignedBlankByLetter.get(letter);
    if (prevAssignedBlank === activeBlank) {
      setAssignments((prev) => {
        const copy = { ...prev };
        delete copy[activeBlank];
        return copy;
      });
      return;
    }

    const nextAssignments: Partial<Record<number, BankedClozeLetter>> = { ...assignments };
    if (prevAssignedBlank !== undefined) {
      delete nextAssignments[prevAssignedBlank];
    }
    const targetBlank =
      activeBlank >= 1 && activeBlank <= totalBlanks
        ? activeBlank
        : findNextOpenBlank(nextAssignments, 0);
    nextAssignments[targetBlank] = letter;
    setAssignments(nextAssignments);
    setActiveBlank(findNextOpenBlank(nextAssignments, targetBlank));
  };

  const gradedBlanks = activePassage.blanks.map((b) => {
    const pickedLetter = assignments[b.blankNumber];
    const pickedWord = pickedLetter ? wordByLetter.get(pickedLetter) : undefined;
    const expectedWord = wordByLetter.get(b.answerLetter);
    const isCorrect = pickedLetter === b.answerLetter;
    const atomIds = track.mapErrorToFoundationAtoms(b.errorTag);
    return {
      blank: b,
      pickedLetter,
      pickedWord,
      expectedWord,
      isCorrect,
      atomIds,
    };
  });

  const correctCount = gradedBlanks.filter((g) => g.isCorrect).length;
  const accuracyPct = Math.round((correctCount / Math.max(1, totalBlanks)) * 100);
  const missedWordsForEnrollment = gradedBlanks
    .filter((g) => !g.isCorrect && g.expectedWord)
    .map((g) => ({ wordSpec: g.expectedWord!, blank: g.blank }));

  const handleSubmit = async () => {
    if (submitted) return;
    setSubmitted(true);

    if (correctCount >= 7) playMilestoneChord();
    else if (correctCount > 0) playSuccessDing();
    else playErrorThud();

    try {
      const now = Date.now();
      await db.examAttempts.put({
        attemptId: `attempt_${generateUuidV7(now)}`,
        trackId,
        skill: 'reading',
        itemId: activePassage.passageId,
        score: correctCount,
        maxScore: totalBlanks,
        answersJson: JSON.stringify(assignments),
        createdAt: now,
        updatedAt: now,
      });
      await recordItemOutcome({
        itemId: activePassage.passageId,
        module: 'reading',
        chapterId: `${trackId}_banked_cloze`,
        isCorrect: correctCount >= 7,
      });
      await recordPracticeActivity({
        field: 'readingCount',
        delta: 1,
        completedStepId: buildFlowStepId('reading'),
      });

      for (const item of gradedBlanks) {
        if (!item.isCorrect) {
          await recordMistakeEvent({
            trackId,
            module: 'reading',
            itemId: `${activePassage.passageId}:b${item.blank.blankNumber}`,
            target: `${item.blank.answerLetter}. ${item.blank.answerWord} (${item.blank.expectedPos})`,
            userInput: item.pickedWord
              ? `${item.pickedWord.letter}. ${item.pickedWord.word} (${item.pickedWord.pos})`
              : '(未选词)',
            errorTags: [item.blank.errorTag],
            atomIds: item.atomIds,
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
      }
    } catch {
      // Non-blocking side effects (Guardrails §2.4)
    }

    onNotify(
      `15 选 10 交卷完成：答对 ${correctCount} / ${totalBlanks}（${accuracyPct}%），词性错因已自动同步至错题本！`
    );
  };

  const handleRetry = () => {
    setShowBankPosHints(false);
    setShowSlotSyntaxHint(false);
    setActiveBlank(1);
    setAssignments({});
    setSubmitted(false);
  };

  const enrollSingleWord = async (wordSpec: TrackBankedClozeWord, blank: TrackBankedClozeBlank) => {
    await addOrGetFsrsCard({
      itemId: `${trackId}_bc:${activePassage.passageId}:${wordSpec.word}`,
      source: `${track.navLabelZh} · 15选10`,
      cardType: 'vocab',
      snapshot: {
        word: wordSpec.word,
        cardKind: 'reading_synonym',
        pos: wordSpec.pos,
        prompt: `${wordSpec.pos} ${wordSpec.zh}`,
        answers: [wordSpec.word],
        zhHint: wordSpec.zh,
        topicTag: activePassage.topicTag,
        detail: `${activePassage.title} [#${blank.blankNumber}] · ${wordSpec.morphHintZh} · ${blank.explanationZh}`,
      },
    });
    setEnrolledWords((prev) => new Set(prev).add(wordSpec.word));
  };

  const handleEnrollWordClick = async (
    wordSpec: TrackBankedClozeWord,
    blank: TrackBankedClozeBlank
  ) => {
    await enrollSingleWord(wordSpec, blank);
    playSuccessDing();
    onNotify(`已将「${wordSpec.word}」加入 FSRS 词汇复习本！`);
  };

  const handleBatchEnrollMissed = async () => {
    if (missedWordsForEnrollment.length === 0) return;
    for (const item of missedWordsForEnrollment) {
      await enrollSingleWord(item.wordSpec, item.blank);
    }
    playSuccessDing();
    onNotify(`已一键将本题 ${missedWordsForEnrollment.length} 个错漏核心词加入 FSRS 复习本！`);
  };

  return (
    <div
      data-banked-cloze-player={trackId}
      data-passage-id={activePassage.passageId}
      data-submitted={submitted ? 'true' : 'false'}
      className="space-y-4 text-xs sm:text-sm"
    >
      {/* Passage Selector Pills */}
      {allPassages.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {allPassages.map((p, idx) => {
            const active = p.passageId === activePassage.passageId;
            return (
              <button
                key={p.passageId}
                type="button"
                data-banked-cloze-passage-btn={p.passageId}
                onClick={() => setSelectedPassageId(p.passageId)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                }`}
              >
                篇目 {idx + 1} · {p.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Exam Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        {/* Top Toolbar */}
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-bold">
              15 选 10 选词填空（Banked Cloze）
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold">
              {formatUnifiedTopicLabel(activePassage.topicTag)}
            </span>
            <span className="font-mono text-slate-500">
              {activePassage.wordCount} 词 · 建议 {activePassage.recommendedMinutes} 分钟
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-cloze-progress="true"
              className="font-mono font-extrabold text-slate-700 dark:text-slate-200"
            >
              进度 {filledCount} / {totalBlanks}
            </span>
            {submitted && (
              <button
                type="button"
                data-banked-cloze-retry="true"
                onClick={handleRetry}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重刷本篇</span>
              </button>
            )}
          </div>
        </div>

        <div className="h-1.5 bg-slate-100 dark:bg-slate-800">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* Left Column: Cloze Passage with [1]..[10] Slots */}
          <div className="lg:col-span-7 p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold font-academic-serif text-slate-900 dark:text-white">
                {activePassage.title}
              </h3>
              <p className="text-xs text-slate-500">{activePassage.subtitle}</p>
            </div>

            {!submitted && activeBlankSpec && (
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-bold text-slate-700 dark:text-slate-200">
                  当前聚焦空格：
                  <span className="ml-1 px-2 py-0.5 rounded bg-blue-600 text-white font-mono">
                    [{activeBlank}]
                  </span>
                  <span className="ml-2 font-normal text-slate-500">
                    （点击右侧词库入槽；再次点击已填空格可清空）
                  </span>
                </div>
                <button
                  type="button"
                  data-toggle-slot-syntax-hint="true"
                  onClick={() => setShowSlotSyntaxHint((v) => !v)}
                  className="px-2.5 py-1 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-bold inline-flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showSlotSyntaxHint ? '收起本空句法提示' : '查看本空句法槽位提示'}</span>
                </button>
              </div>
            )}

            {!submitted && showSlotSyntaxHint && activeBlankSpec && (
              <div
                data-active-slot-hint="true"
                className="p-3 rounded-xl border border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/25 text-xs text-amber-900 dark:text-amber-200"
              >
                <strong>空格 [{activeBlank}] 句法预判：</strong>
                预期词性 <code className="font-mono font-bold">{activeBlankSpec.expectedPos}</code> ——{' '}
                {activeBlankSpec.slotSyntaxHintZh}
              </div>
            )}

            <div className="space-y-4 font-academic-serif text-[15px] leading-8 text-slate-800 dark:text-slate-200">
              {paragraphTokens.map((tokens, pIdx) => (
                <p key={pIdx} className="leading-8">
                  {tokens.map((tok, tIdx) => {
                    if (tok.kind === 'text') {
                      return <LookupText key={tIdx} text={tok.text || ''} />;
                    }
                    const bNum = tok.blankNumber || 1;
                    const pickedLetter = assignments[bNum];
                    const pickedWord = pickedLetter ? wordByLetter.get(pickedLetter) : undefined;
                    const blankSpec = blankByNumber.get(bNum);
                    const isActive = !submitted && activeBlank === bNum;
                    const isCorrect = submitted && blankSpec && pickedLetter === blankSpec.answerLetter;

                    return (
                      <button
                        key={tIdx}
                        type="button"
                        data-cloze-blank={bNum}
                        data-filled-letter={pickedLetter || ''}
                        disabled={submitted}
                        onClick={() => handleBlankClick(bNum)}
                        className={`mx-1 px-2.5 py-0.5 rounded-lg border font-sans text-xs sm:text-sm font-bold inline-flex items-center gap-1 align-baseline transition ${
                          submitted
                            ? isCorrect
                              ? 'border-emerald-600 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                              : 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-300'
                            : isActive
                              ? 'border-blue-600 ring-2 ring-blue-500/30 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                              : pickedWord
                                ? 'border-indigo-500/50 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-800 dark:text-indigo-200'
                                : 'border-dashed border-slate-400 dark:border-slate-600 bg-slate-50 dark:bg-slate-950 text-slate-500 hover:border-blue-500'
                        }`}
                      >
                        <span className="font-mono text-[11px] opacity-75">[{bNum}]</span>
                        <span>
                          {pickedWord
                            ? `${pickedWord.letter}. ${pickedWord.word}`
                            : '____'}
                        </span>
                        {submitted && !isCorrect && blankSpec && (
                          <span className="font-mono text-emerald-700 dark:text-emerald-300 ml-1">
                            → {blankSpec.answerLetter}. {blankSpec.answerWord}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>
          </div>

          {/* Right Column: 15-Word Bank (A..O) & Anti-Spoiler POS Pre-Judgment Scaffold */}
          <div
            data-banked-cloze-word-bank="true"
            data-no-lookup={!submitted ? 'true' : undefined}
            className="lg:col-span-5 p-5 sm:p-6 space-y-4 bg-slate-50/40 dark:bg-slate-950/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-extrabold text-slate-900 dark:text-white">
                🗂️ 15 词备选词库（A–O）
              </div>
              {!submitted && (
                <button
                  type="button"
                  data-toggle-bank-pos-hints="true"
                  aria-expanded={showBankPosHints}
                  onClick={() => setShowBankPosHints((v) => !v)}
                  className="px-3 py-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold inline-flex items-center gap-1"
                >
                  {showBankPosHints ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>收起词性预判支架</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>展开 15 词词性预判支架</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activePassage.wordBank.map((w) => {
                const assignedBlankNum = assignedBlankByLetter.get(w.letter);
                const isSelected = assignedBlankNum !== undefined;
                return (
                  <button
                    key={w.letter}
                    type="button"
                    data-bank-word={w.letter}
                    data-bank-selected={isSelected ? 'true' : 'false'}
                    data-assigned-blank={isSelected ? String(assignedBlankNum) : undefined}
                    disabled={submitted}
                    onClick={() => handleWordBankClick(w.letter)}
                    className={`p-2.5 rounded-xl border text-left transition space-y-1 ${
                      isSelected && !submitted
                        ? 'opacity-50 bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className={`font-mono font-bold ${isSelected && !submitted ? 'line-through' : 'text-slate-900 dark:text-white'}`}>
                        <span className="text-blue-600 dark:text-blue-400 mr-1">{w.letter}.</span>
                        {w.word}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {(showBankPosHints || submitted) && (
                          <span
                            data-bank-pos={w.letter}
                            className="px-1.5 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-mono text-[10px] font-bold"
                          >
                            {w.pos}
                          </span>
                        )}
                        {isSelected && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-900 dark:bg-slate-200 text-white dark:text-slate-900 font-mono text-[10px] font-extrabold">
                            #{assignedBlankNum}
                          </span>
                        )}
                      </div>
                    </div>

                    {showBankPosHints && !submitted && (
                      <div
                        data-bank-morph-hint={w.letter}
                        className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug"
                      >
                        {stripDistractorSpoiler(w.morphHintZh)}
                      </div>
                    )}

                    {submitted && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{w.zh}</span>
                        {' · '}
                        {w.morphHintZh}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {!submitted && (
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  data-banked-cloze-submit="true"
                  onClick={() => void handleSubmit()}
                  className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-xs transition"
                >
                  交卷批改并生成词性槽位复盘（已填 {filledCount}/{totalBlanks}）
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Post-Submission POS & Syntactic Slot Post-Mortem Review */}
        {submitted && (
          <div
            data-cloze-postmortem="true"
            className="p-5 sm:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-4"
          >
            <div className="p-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-base font-extrabold text-emerald-800 dark:text-emerald-200">
                  📊 15 选 10 完卷成绩：{correctCount} / {totalBlanks}（正确率 {accuracyPct}%）
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  错题已自动按词性/词形错因回流至英语基础薄弱点账本，支持一键将错词加入 FSRS 记忆库。
                </div>
              </div>
              {missedWordsForEnrollment.length > 0 && (
                <button
                  type="button"
                  data-enroll-missed-cloze="true"
                  onClick={() => void handleBatchEnrollMissed()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>一键将 {missedWordsForEnrollment.length} 个错词加入 FSRS</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {gradedBlanks.map(({ blank, pickedWord, expectedWord, isCorrect, atomIds }) => {
                const isEnrolled = expectedWord ? enrolledWords.has(expectedWord.word) : false;
                return (
                  <div
                    key={blank.blankNumber}
                    data-cloze-review-item={blank.blankNumber}
                    className={`p-4 rounded-2xl border space-y-2 ${
                      isCorrect
                        ? 'border-emerald-500/35 bg-white dark:bg-slate-900'
                        : 'border-rose-500/40 bg-rose-50/30 dark:bg-rose-950/15'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-bold">
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600" />
                        )}
                        <span className="font-mono">空格 [{blank.blankNumber}]</span>
                        <span className="px-2 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-mono text-[10px]">
                          槽位词性：{blank.expectedPos}
                        </span>
                      </div>

                      {expectedWord && (
                        <button
                          type="button"
                          data-enroll-cloze-word={expectedWord.word}
                          disabled={isEnrolled}
                          onClick={() => void handleEnrollWordClick(expectedWord, blank)}
                          className={`px-2.5 py-1 rounded-lg border font-bold inline-flex items-center gap-1 ${
                            isEnrolled
                              ? 'border-emerald-500/30 text-emerald-700 dark:text-emerald-300 opacity-70'
                              : 'border-slate-300 dark:border-slate-700 hover:border-blue-500'
                          }`}
                        >
                          {isEnrolled ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>已入词库</span>
                            </>
                          ) : (
                            <>
                              <BookPlus className="w-3 h-3" />
                              <span>加入 FSRS</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-mono">
                      <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                        正解：{blank.answerLetter}. {blank.answerWord}
                        {expectedWord ? ` (${expectedWord.pos} ${expectedWord.zh})` : ''}
                      </span>
                      {!isCorrect && (
                        <span className="text-rose-600 dark:text-rose-400">
                          你的选择：
                          {pickedWord
                            ? `${pickedWord.letter}. ${pickedWord.word} (${pickedWord.pos})`
                            : '未作答'}
                        </span>
                      )}
                    </div>

                    <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>句法槽位：</strong>
                      {blank.slotSyntaxHintZh}
                    </div>
                    <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      <strong>错因解析：</strong>
                      {blank.explanationZh}
                    </div>

                    {!isCorrect && atomIds.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] text-amber-700 dark:text-amber-300 font-bold">
                          🔗 已回流基础补洞：
                        </span>
                        {atomIds.map((aid) =>
                          onOpenClinicAtom ? (
                            <button
                              key={aid}
                              type="button"
                              onClick={() => onOpenClinicAtom(aid)}
                              className="px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-200 font-mono text-[10px] font-bold"
                            >
                              {aid} →
                            </button>
                          ) : (
                            <span
                              key={aid}
                              className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-200 font-mono text-[10px]"
                            >
                              {aid}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
