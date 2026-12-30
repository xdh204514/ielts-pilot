import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookPlus,
  Check,
  CheckCircle2,
  HelpCircle,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  addOrGetFsrsCard,
  db,
  enrollClinicRuleCards,
  loadV8RootsDrills,
  recordAtomProgress,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { RootFamilyDrill, V8RootsDrillsPack } from '../../types/v8';

interface RootsWorkshopViewProps {
  initialPack?: V8RootsDrillsPack;
  onNotify: (msg: string) => void;
}

/**
 * V8.0 Lazy Roots Workshop (ADR-06 / §5.1):
 * - Lazily fetches `v8/roots_drills.json` (45 Wiktionary-verified Latin/Greek families).
 * - Anti-spoiler: drill `hint` defaults to hidden and resets on drill switch;
 *   same deterministic `attemptSeed` drives option shuffle & grading; shows `x / y` progress.
 * - Enrolls `root:<rootId>` cards into FSRS cleanly (strictly isolated from homograph `vocab:<word>`).
 */
export const RootsWorkshopView: React.FC<RootsWorkshopViewProps> = ({
  initialPack,
  onNotify,
}) => {
  const [pack, setPack] = useState<V8RootsDrillsPack | null>(() => initialPack ?? null);
  const [loading, setLoading] = useState(!initialPack);
  const [originFilter, setOriginFilter] = useState<'all' | 'Latin' | 'Greek'>('all');
  const [query, setQuery] = useState('');
  const [selectedRootId, setSelectedRootId] = useState<string>(
    initialPack?.families[0]?.rootId || ''
  );

  // Drill state (strictly reset on family/drill change)
  const [drillIdx, setDrillIdx] = useState(0);
  const [attemptSeed] = useState(() => `roots_${Date.now()}`);
  const [retryRound, setRetryRound] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [drillScores, setDrillScores] = useState<Record<string, boolean>>({});
  const [enrolledWords, setEnrolledWords] = useState<Record<string, boolean>>({});

  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const rootCards = useLiveQuery(() => db.fsrsCards.where('cardType').equals('root').toArray(), []) ?? [];

  const atomMap = useMemo(() => new Map(atomRows.map((a) => [a.atomId, a])), [atomRows]);
  const enrolledRootIds = useMemo(
    () => new Set(rootCards.map((c) => c.itemId)),
    [rootCards]
  );

  useEffect(() => {
    if (initialPack) return;
    let alive = true;
    void loadV8RootsDrills()
      .then((loaded) => {
        if (alive && loaded) {
          setPack(loaded);
          setSelectedRootId((prev) => prev || loaded.families[0]?.rootId || '');
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [initialPack]);

  const filteredFamilies = useMemo(() => {
    const list = pack?.families || [];
    const q = query.trim().toLowerCase();
    return list.filter((f) => {
      if (originFilter !== 'all' && f.originLang !== originFilter) return false;
      if (!q) return true;
      return (
        f.root.toLowerCase().includes(q) ||
        f.coreMeaningZh.toLowerCase().includes(q) ||
        f.members.some((m) => m.word.toLowerCase().includes(q))
      );
    });
  }, [originFilter, pack, query]);

  const activeFamily: RootFamilyDrill | null = useMemo(() => {
    if (!pack) return null;
    return (
      filteredFamilies.find((f) => f.rootId === selectedRootId) ||
      filteredFamilies[0] ||
      pack.families[0] ||
      null
    );
  }, [filteredFamilies, pack, selectedRootId]);

  // Reset anti-spoiler states when family or drill changes
  useEffect(() => {
    setDrillIdx(0);
    setShowHint(false);
    setSelectedOpt(null);
    setDrillScores({});
  }, [activeFamily?.rootId]);

  useEffect(() => {
    setShowHint(false);
    setSelectedOpt(null);
  }, [drillIdx]);

  const currentDrill = activeFamily?.drills[drillIdx] ?? null;

  const shuffledDrill = useMemo(() => {
    if (!currentDrill || !activeFamily) return null;
    return shuffleOptions(
      currentDrill.options,
      currentDrill.correctIndex,
      `${attemptSeed}:r${retryRound}:${activeFamily.rootId}:${currentDrill.questionId}`
    );
  }, [activeFamily, attemptSeed, currentDrill, retryRound]);

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
        正在按需加载 45 组高透明拉丁/希腊词根家族...
      </div>
    );
  }
  if (!pack || !activeFamily) {
    return (
      <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
        词根练习包暂未就绪，请稍后重试。
      </div>
    );
  }

  const isRootEnrolled = enrolledRootIds.has(activeFamily.rootId);
  const solvedCount = Object.keys(drillScores).length;
  const correctCount = Object.values(drillScores).filter(Boolean).length;

  const handleSelectOption = async (displayIdx: number) => {
    if (!currentDrill || !shuffledDrill || selectedOpt !== null) return;
    setSelectedOpt(displayIdx);
    const isOk = displayIdx === shuffledDrill.correctIndex;
    if (isOk) {
      playSuccessDing();
    } else {
      playErrorThud();
    }
    const nextScores = { ...drillScores, [currentDrill.questionId]: isOk };
    setDrillScores(nextScores);

    // If all drills in this family answered, record atom progress (100% all-correct mastery gate!)
    if (Object.keys(nextScores).length === activeFamily.drills.length) {
      const okCnt = Object.values(nextScores).filter(Boolean).length;
      const pct = Math.round((okCnt / activeFamily.drills.length) * 100);
      const allCorrect = okCnt === activeFamily.drills.length;
      await recordAtomProgress({
        atomId: activeFamily.atomId,
        domain: 'vocab',
        score: pct,
        markMastered: allCorrect,
      });
      await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
    }
  };

  const handleEnrollRootCard = async () => {
    const added = await enrollClinicRuleCards({
      atomId: activeFamily.atomId,
      badgeTitle: `词根 · ${activeFamily.title}`,
      cardType: 'root',
      rules: [activeFamily.consolidationRule],
    });
    playSuccessDing();
    onNotify(
      added > 0
        ? `已将词根巩固卡「${activeFamily.title}」加入复习本！`
        : `词根卡「${activeFamily.title}」已在你的复习本中。`
    );
  };

  const handleEnrollMemberWord = async (mem: RootFamilyDrill['members'][number]) => {
    const siblings = activeFamily.members
      .map((m) => m.word)
      .filter((w) => w !== mem.word)
      .slice(0, 4);
    const res = await addOrGetFsrsCard({
      itemId: `root_mem:${mem.word.toLowerCase()}`,
      source: `词根记词 · ${activeFamily.root}`,
      cardType: 'vocab',
      snapshot: {
        word: mem.word,
        cardKind: 'reading_synonym',
        prompt: mem.word,
        answers: [mem.zh],
        pos: mem.pos,
        zhHint: mem.zh,
        contextSentence: mem.exampleEn,
        rootFormula: `${activeFamily.root}（${activeFamily.coreMeaningZh}）· ${mem.formula}`,
        rootSiblings: siblings,
      },
      encounter: mem.exampleEn
        ? { sourceLabel: `词根记词 · ${activeFamily.root}`, sentence: mem.exampleEn }
        : undefined,
    });
    setEnrolledWords((prev) => ({ ...prev, [mem.word]: true }));
    playKeyClick();
    onNotify(
      res.created
        ? `已加入「${mem.word}」（含词根公式）到背词队列！`
        : `「${mem.word}」已在复习本中，已自动补充词根例句！`
    );
  };

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl surface-card flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="font-semibold text-base text-[var(--ink-primary)] flex items-center gap-2">
            <Sparkles
              className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
              aria-hidden="true"
            />
            <span>词根记词（{pack.totalFamilies} 个常用词根 · {pack.totalMembers} 个核心派生词）</span>
          </div>
          <div className="text-xs text-[var(--ink-secondary)]">
            源自 Wiktionary 真词源与词缀白名单，杜绝伪词根联想
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜词根或单词..."
              className="min-h-[38px] pl-8 pr-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus:border-[var(--brand-text)] focus:outline-none bg-[var(--surface-card)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] w-44"
            />
          </div>
          {(['all', 'Latin', 'Greek'] as const).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOriginFilter(o)}
              className={`min-h-[36px] px-3 py-1.5 rounded-md font-medium transition ${
                originFilter === o
                  ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {o === 'all' ? '全部' : o === 'Latin' ? '拉丁' : '希腊'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Family Rail */}
        <div className="md:col-span-4 rounded-2xl surface-card max-h-[600px] overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {filteredFamilies.map((f) => {
            const active = f.rootId === activeFamily.rootId;
            const prog = atomMap.get(f.atomId);
            return (
              <button
                key={f.rootId}
                type="button"
                onClick={() => setSelectedRootId(f.rootId)}
                className={`w-full min-h-[48px] text-left px-4 py-2.5 flex items-center justify-between gap-2 transition ${
                  active
                    ? 'bg-[var(--brand-subtle)] border-l-2 border-l-[var(--brand-primary)]'
                    : 'hover:bg-[var(--surface-inset)]/60'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className="font-editorial-serif font-semibold text-base text-[var(--ink-primary)] truncate"
                    title={`${f.root} ${f.coreMeaningZh}`}
                  >
                    {f.root}{' '}
                    <span className="font-sans font-normal text-xs text-[var(--ink-secondary)]">
                      {f.coreMeaningZh}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    {f.originLang} · {f.members.length} 词
                  </div>
                </div>
                {prog?.status === 'mastered' && (
                  <Check
                    className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Detail & Breakdown Drills */}
        <div className="md:col-span-8 space-y-4">
          <div className="p-5 sm:p-6 rounded-2xl surface-card space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] font-editorial-serif text-base font-semibold">
                    {activeFamily.root}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                    {activeFamily.originLang}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[var(--ink-primary)] font-editorial-serif">
                  {activeFamily.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => void handleEnrollRootCard()}
                className={`min-h-[40px] px-3.5 py-2 rounded-[10px] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition ${
                  isRootEnrolled
                    ? 'bg-[var(--status-success)]/10 text-[var(--status-success)]'
                    : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                }`}
              >
                {isRootEnrolled ? (
                  <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
                <span>{isRootEnrolled ? '词根卡已在复习本' : '加入复习本（词根卡）'}</span>
              </button>
            </div>

            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {activeFamily.overviewZh}
            </p>

            {/* Transparent Member Grid (De-Boxed via Hairline Rows) */}
            <div className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
              {activeFamily.members.map((m) => (
                <div
                  key={m.word}
                  className="py-2.5 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <button
                        type="button"
                        onClick={() => playPronunciation({ text: m.word, wordOnly: m.word })}
                        className="font-editorial-serif font-semibold text-[17px] text-[var(--ink-primary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                      >
                        <span>{m.word}</span>
                        <Volume2
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                          aria-hidden="true"
                        />
                      </button>
                      <span className="text-xs font-editorial-serif italic text-[var(--ink-muted)]">
                        {m.formula}
                      </span>
                    </div>
                    <div
                      className="text-xs text-[var(--ink-secondary)] truncate"
                      title={`${m.pos} ${m.zh}`}
                    >
                      {m.pos} {m.zh}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(enrolledWords[m.word])}
                    onClick={() => void handleEnrollMemberWord(m)}
                    className="min-h-[34px] px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] disabled:opacity-50 shrink-0 transition"
                  >
                    {enrolledWords[m.word] ? '已入库' : '+ 词卡'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Root Breakdown Drills (Anti-Spoiler + Shared Seed + x/y Progress) */}
          {currentDrill && shuffledDrill && (
            <div className="p-5 sm:p-6 rounded-2xl surface-card space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
                  <Layers
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    构词拆解小测 · 第 {drillIdx + 1} / {activeFamily.drills.length} 题
                  </span>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums text-[var(--ink-secondary)]">
                  已答 {solvedCount}/{activeFamily.drills.length}（对 {correctCount}）
                </span>
              </div>

              <div className="text-[15.5px] sm:text-[16px] font-medium text-[var(--ink-primary)] leading-[1.65] font-editorial-serif">
                {currentDrill.prompt}
              </div>

              {currentDrill.hint && selectedOpt === null && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{showHint ? '隐藏构词提示' : '需要构词方向提示？点此查看'}</span>
                  </button>
                  {showHint && (
                    <div className="mt-2 border-l-2 border-[var(--border-strong)] pl-3.5 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {currentDrill.hint}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2.5">
                {shuffledDrill.options.map((opt, i) => {
                  const isChosen = selectedOpt === i;
                  const isCorrectOpt = i === shuffledDrill.correctIndex;
                  let rowCls =
                    'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
                  let keycapCls = 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]';
                  if (selectedOpt !== null) {
                    if (isCorrectOpt) {
                      rowCls =
                        'border-[var(--status-success)] bg-[var(--status-success)]/[0.08] text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-success)] text-white';
                    } else if (isChosen) {
                      rowCls =
                        'border-[var(--status-danger)] bg-[var(--status-danger)]/[0.08] text-[var(--ink-primary)]';
                      keycapCls = 'bg-[var(--status-danger)] text-white';
                    } else {
                      rowCls = 'border-[var(--border-hairline)] text-[var(--ink-muted)] opacity-55';
                    }
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => void handleSelectOption(i)}
                      className={`w-full min-h-[46px] text-left px-4 py-3 rounded-[10px] border text-[15px] leading-relaxed font-editorial-serif flex items-center gap-3 active:scale-[0.99] transition ${rowCls}`}
                    >
                      <span
                        className={`relative w-6 h-6 rounded-md font-mono text-xs font-medium inline-flex items-center justify-center shrink-0 ${keycapCls}`}
                      >
                        {String.fromCharCode(65 + i)}
                        <span className="sr-only">. </span>
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2.5 animate-fade-up">
                  <div className="text-sm font-medium text-[var(--ink-primary)] flex items-center gap-1.5">
                    {selectedOpt === shuffledDrill.correctIndex ? (
                      <>
                        <CheckCircle2
                          className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>拆解精准</span>
                      </>
                    ) : (
                      <>
                        <XCircle
                          className="w-4 h-4 stroke-[1.75] text-[var(--status-danger)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>差一点，看拆解逻辑：</span>
                      </>
                    )}
                  </div>
                  <div className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {currentDrill.explanation}
                  </div>
                  {drillIdx + 1 < activeFamily.drills.length ? (
                    <button
                      type="button"
                      onClick={() => setDrillIdx((v) => v + 1)}
                      className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition"
                    >
                      <span>下一题</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                  ) : (
                    correctCount < activeFamily.drills.length && (
                      <button
                        type="button"
                        data-roots-retry-family="true"
                        onClick={() => {
                          setRetryRound((r) => r + 1);
                          setDrillIdx(0);
                          setShowHint(false);
                          setSelectedOpt(null);
                          setDrillScores({});
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-inset)] hover:bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>重新作答本词根小测</span>
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
