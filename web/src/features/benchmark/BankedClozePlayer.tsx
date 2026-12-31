import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Layers,
  Link2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { HydraulicCollapse, OpticalClipTabs } from '../../components/FluidMotion';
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
import { isSafeQuizKeyEvent } from '../../engine/quizKeyboard';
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
      <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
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

  useEffect(() => {
    if (!activePassage || submitted) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isSafeQuizKeyEvent(e)) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveBlank((prev) => (prev <= 1 ? totalBlanks : prev - 1));
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveBlank((prev) => (prev >= totalBlanks ? 1 : prev + 1));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        if (assignments[activeBlank]) {
          e.preventDefault();
          setAssignments((prev) => {
            const copy = { ...prev };
            delete copy[activeBlank];
            return copy;
          });
        }
        return;
      }
      if (/^[a-o]$/i.test(e.key)) {
        const letter = e.key.toUpperCase() as BankedClozeLetter;
        if (wordByLetter.has(letter)) {
          e.preventDefault();
          handleWordBankClick(letter);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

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
      {/* Passage Selector Tabs */}
      {allPassages.length > 1 && (
        <OpticalClipTabs
          variant="elevated-card"
          size="sm"
          ariaLabel="切换 15 选 10 篇目"
          items={allPassages.map((p, idx) => ({
            id: p.passageId,
            label: `篇目 ${idx + 1} · ${p.title}`,
            dataAttrs: { 'data-banked-cloze-passage-btn': p.passageId },
          }))}
          value={activePassage.passageId}
          onChange={(id) => setSelectedPassageId(id)}
        />
      )}

      {/* Quiet Editorial Metadata & Progress Strip */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              15 选 10 选词填空（Banked Cloze）
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {formatUnifiedTopicLabel(activePassage.topicTag)}
            </span>
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              {activePassage.wordCount} 词 · 建议 {activePassage.recommendedMinutes} 分钟
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              data-cloze-progress="true"
              className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums font-medium text-[var(--ink-primary)]"
            >
              进度 {filledCount} / {totalBlanks}
            </span>
            {submitted && (
              <button
                type="button"
                data-banked-cloze-retry="true"
                onClick={handleRetry}
                className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>重刷本篇</span>
              </button>
            )}
          </div>
        </div>

        <div className="h-1 bg-[var(--surface-inset)]">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 7:5 Left-Passage / Right-Questions Split Monograph Desk on lg: >= 1024px */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 lg:items-start">
        {/* Left Pane (7 cols): Cloze Passage with [1]..[10] Slots */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-5">
          <div className="space-y-1.5 pb-4 border-b border-[var(--border-hairline)]">
            <h3 className="font-editorial-serif text-xl sm:text-[22px] font-semibold leading-snug text-[var(--ink-primary)]">
              {activePassage.title}
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">{activePassage.subtitle}</p>
          </div>

          {!submitted && activeBlankSpec && (
            <div className="pb-3.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-medium text-[var(--ink-primary)] flex flex-wrap items-center gap-1.5">
                <span>当前聚焦空格</span>
                <span className="px-2 py-0.5 rounded-md bg-[var(--brand-primary)] text-white font-mono">
                  [{activeBlank}]
                </span>
                <span className="text-[var(--ink-muted)]">
                  点击右侧词库入槽；再次点击已填空格可清空
                </span>
              </div>
              <button
                type="button"
                data-toggle-slot-syntax-hint="true"
                onClick={() => setShowSlotSyntaxHint((v) => !v)}
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
              >
                <HelpCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>{showSlotSyntaxHint ? '收起本空句法提示' : '查看本空句法槽位提示'}</span>
              </button>
            </div>
          )}

          <HydraulicCollapse
            open={Boolean(!submitted && showSlotSyntaxHint && activeBlankSpec)}
            itemKey={`${activePassage.passageId}:slot_${activeBlank}`}
          >
            {activeBlankSpec && (
              <div
                data-active-slot-hint="true"
                className="border-l-2 border-[var(--brand-text)] pl-4 py-1 text-xs text-[var(--ink-secondary)] leading-relaxed"
              >
                <strong className="text-[var(--ink-primary)] font-semibold">
                  空格 [{activeBlank}] 句法预判：
                </strong>
                预期词性{' '}
                <code className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono font-medium text-[var(--ink-primary)]">
                  {activeBlankSpec.expectedPos}
                </code>{' '}
                —— {activeBlankSpec.slotSyntaxHintZh}
              </div>
            )}
          </HydraulicCollapse>

          <div
            data-no-context-ai={!submitted ? 'true' : undefined}
            className="max-w-[68ch] space-y-4 font-editorial-serif text-[17px] leading-[1.75] text-[var(--ink-primary)]"
          >
            {paragraphTokens.map((tokens, pIdx) => (
              <p key={pIdx} className="leading-[2]">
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
                      className={`mx-1 px-2.5 py-0.5 min-h-[34px] rounded-md border font-sans text-sm font-medium inline-flex items-center gap-1.5 align-baseline transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                        submitted
                          ? isCorrect
                            ? 'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.08] text-[var(--status-success)]'
                            : 'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.08] text-[var(--status-danger)]'
                          : isActive
                            ? 'border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/20 bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                            : pickedWord
                              ? 'border-[var(--border-strong)] bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                              : 'border-dashed border-[var(--border-strong)] bg-[var(--surface-inset)]/50 text-[var(--ink-muted)] hover:border-[var(--brand-primary)]'
                      }`}
                    >
                      <span className="font-mono text-xs opacity-80">[{bNum}]</span>
                      <span className="font-editorial-serif text-[16px]">
                        {pickedWord
                          ? `${pickedWord.letter}. ${pickedWord.word}`
                          : '____'}
                      </span>
                      {submitted && !isCorrect && blankSpec && (
                        <span className="font-editorial-serif text-[15px] text-[var(--status-success)] ml-1">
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

        {/* Right Pane (5 cols): 15-Word Bank (A..O) & Anti-Spoiler POS Pre-Judgment Scaffold */}
        <div
          data-banked-cloze-word-bank="true"
          data-no-lookup={!submitted ? 'true' : undefined}
          className="lg:col-span-5 surface-card rounded-2xl p-5 sm:p-6 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
            <div className="text-[15px] font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
              <Layers className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
              <span>15 词备选词库（A–O）</span>
            </div>
            {!submitted && (
              <button
                type="button"
                data-toggle-bank-pos-hints="true"
                aria-expanded={showBankPosHints}
                onClick={() => setShowBankPosHints((v) => !v)}
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition"
              >
                {showBankPosHints ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>收起词性预判支架</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
                  className={`min-h-[46px] px-3 py-2.5 rounded-[10px] border text-left transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] space-y-1.5 ${
                    isSelected && !submitted
                      ? 'opacity-50 bg-[var(--surface-inset)] border-[var(--border-hairline)] text-[var(--ink-muted)]'
                      : 'bg-[var(--surface-card)] border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/50 text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] inline-flex items-center justify-center shrink-0">
                        {w.letter}
                      </span>
                      <span
                        className={`font-editorial-serif text-[16px] font-medium ${
                          isSelected && !submitted ? 'line-through' : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {w.word}
                      </span>
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {(showBankPosHints || submitted) && (
                        <span
                          data-bank-pos={w.letter}
                          className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs font-medium"
                        >
                          {w.pos}
                        </span>
                      )}
                      {isSelected && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[var(--brand-primary)] text-white font-mono text-xs font-medium">
                          #{assignedBlankNum}
                        </span>
                      )}
                    </div>
                  </div>

                  {showBankPosHints && !submitted && (
                    <div
                      data-bank-morph-hint={w.letter}
                      className="text-xs text-[var(--ink-muted)] leading-snug"
                    >
                      {stripDistractorSpoiler(w.morphHintZh)}
                    </div>
                  )}

                  {submitted && (
                    <div className="text-xs text-[var(--ink-muted)] leading-snug">
                      <span className="font-medium text-[var(--ink-secondary)]">{w.zh}</span>
                      {' · '}
                      {w.morphHintZh}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {!submitted && (
            <div className="pt-2">
              <button
                type="button"
                data-banked-cloze-submit="true"
                onClick={() => void handleSubmit()}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm transition active:scale-[0.99]"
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
          className="surface-card rounded-2xl p-6 sm:p-8 space-y-5"
        >
          <div className="pb-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
            <div className="border-l-2 border-[var(--status-success)] pl-4 space-y-0.5">
              <div className="text-base font-semibold text-[var(--status-success)] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>
                  15 选 10 完卷成绩：{correctCount} / {totalBlanks}（正确率 {accuracyPct}%）
                </span>
              </div>
              <div className="text-xs text-[var(--ink-secondary)]">
                错题已自动按词性/词形错因回流至英语基础薄弱点账本，支持一键将错词加入 FSRS 记忆库。
              </div>
            </div>
            {missedWordsForEnrollment.length > 0 && (
              <button
                type="button"
                data-enroll-missed-cloze="true"
                onClick={() => void handleBatchEnrollMissed()}
                className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>一键将 {missedWordsForEnrollment.length} 个错词加入 FSRS</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-[var(--border-hairline)] text-xs">
            {gradedBlanks.map(({ blank, pickedWord, expectedWord, isCorrect, atomIds }) => {
              const isEnrolled = expectedWord ? enrolledWords.has(expectedWord.word) : false;
              return (
                <div
                  key={blank.blankNumber}
                  data-cloze-review-item={blank.blankNumber}
                  className="py-4 first:pt-0 last:pb-0 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 font-medium">
                      {isCorrect ? (
                        <CheckCircle2
                          className="w-4 h-4 stroke-[1.75] text-[var(--status-success)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="w-4 h-4 stroke-[1.75] text-[var(--status-danger)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-mono text-[var(--ink-primary)]">
                        空格 [{blank.blankNumber}]
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs">
                        槽位词性：{blank.expectedPos}
                      </span>
                    </div>

                    {expectedWord && (
                      <button
                        type="button"
                        data-enroll-cloze-word={expectedWord.word}
                        disabled={isEnrolled}
                        onClick={() => void handleEnrollWordClick(expectedWord, blank)}
                        className={`min-h-[36px] px-3 py-1 rounded-[10px] border font-medium inline-flex items-center gap-1.5 transition ${
                          isEnrolled
                            ? 'border-[var(--status-success)]/40 text-[var(--status-success)] opacity-80'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)]'
                        }`}
                      >
                        {isEnrolled ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>已入词库</span>
                          </>
                        ) : (
                          <>
                            <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>加入 FSRS</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-editorial-serif text-[16px] text-[var(--status-success)] font-medium">
                      正解：{blank.answerLetter}. {blank.answerWord}
                      {expectedWord ? ` (${expectedWord.pos} ${expectedWord.zh})` : ''}
                    </span>
                    {!isCorrect && (
                      <span className="font-editorial-serif text-[15px] text-[var(--status-danger)]">
                        你的选择：
                        {pickedWord
                          ? `${pickedWord.letter}. ${pickedWord.word} (${pickedWord.pos})`
                          : '未作答'}
                      </span>
                    )}
                  </div>

                  <div className="border-l-2 border-[var(--brand-text)] pl-4 py-0.5 space-y-1">
                    <div className="text-[var(--ink-secondary)] leading-relaxed">
                      <strong className="font-medium text-[var(--ink-primary)]">句法槽位：</strong>
                      {blank.slotSyntaxHintZh}
                    </div>
                    <div className="text-[var(--ink-secondary)] leading-relaxed">
                      <strong className="font-medium text-[var(--ink-primary)]">错因解析：</strong>
                      {blank.explanationZh}
                    </div>
                  </div>

                  {!isCorrect && atomIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--status-warning)] font-medium">
                        <Link2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>已回流基础补洞：</span>
                      </span>
                      {atomIds.map((aid) =>
                        onOpenClinicAtom ? (
                          <button
                            key={aid}
                            type="button"
                            onClick={() => onOpenClinicAtom(aid)}
                            className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-mono text-xs font-medium inline-flex items-center gap-1 transition"
                          >
                            <span>{aid}</span>
                            <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                          </button>
                        ) : (
                          <span
                            key={aid}
                            className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs"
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

          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleRetry}
              className="btn-editorial-secondary min-h-[42px] px-4 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>重做本篇</span>
            </button>
            {allPassages.length > 1 && (
              <button
                type="button"
                data-banked-cloze-next-passage="true"
                onClick={() => {
                  const curIdx = allPassages.findIndex(
                    (p) => p.passageId === activePassage.passageId
                  );
                  const nextIdx = (Math.max(0, curIdx) + 1) % allPassages.length;
                  setSelectedPassageId(allPassages[nextIdx].passageId);
                }}
                className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <span>继续下一篇</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
