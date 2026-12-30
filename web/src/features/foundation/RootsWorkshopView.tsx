import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookPlus, Check, HelpCircle, Search, Sparkles, Volume2 } from 'lucide-react';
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
      <div className="p-8 text-center text-xs text-slate-500">
        正在按需加载 45 组高透明拉丁/希腊词根家族...
      </div>
    );
  }
  if (!pack || !activeFamily) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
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
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <div className="font-extrabold text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>词根记词（{pack.totalFamilies} 个常用词根 · {pack.totalMembers} 个核心派生词）</span>
          </div>
          <div className="text-slate-500">
            100% 源自 Wiktionary（CC BY-SA 4.0）真词源与词缀白名单，杜绝伪词根联想。
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜词根或单词..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs w-44"
            />
          </div>
          {(['all', 'Latin', 'Greek'] as const).map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => setOriginFilter(o)}
              className={`px-2.5 py-1.5 rounded-xl font-bold transition ${
                originFilter === o
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {o === 'all' ? '全部' : o === 'Latin' ? '拉丁' : '希腊'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Family Rail */}
        <div className="md:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 max-h-[580px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filteredFamilies.map((f) => {
            const active = f.rootId === activeFamily.rootId;
            const prog = atomMap.get(f.atomId);
            return (
              <button
                key={f.rootId}
                type="button"
                onClick={() => setSelectedRootId(f.rootId)}
                className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 transition ${
                  active
                    ? 'bg-indigo-600/10 border-l-4 border-l-indigo-600'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className="font-mono font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate"
                    title={`${f.root} ${f.coreMeaningZh}`}
                  >
                    {f.root}{' '}
                    <span className="font-sans font-semibold text-slate-500">
                      {f.coreMeaningZh}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {f.originLang} · {f.members.length} 词
                  </div>
                </div>
                {prog?.status === 'mastered' && (
                  <span className="text-emerald-600 text-xs font-extrabold shrink-0">✓</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Detail & Breakdown Drills */}
        <div className="md:col-span-8 space-y-4">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white font-mono text-xs font-extrabold">
                    {activeFamily.root}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {activeFamily.originLang}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold">{activeFamily.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => void handleEnrollRootCard()}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition ${
                  isRootEnrolled
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {isRootEnrolled ? <Check className="w-3.5 h-3.5" /> : <BookPlus className="w-3.5 h-3.5" />}
                <span>{isRootEnrolled ? '词根卡已在复习本' : '加入复习本（词根卡）'}</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeFamily.overviewZh}
            </p>

            {/* Transparent Member Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeFamily.members.map((m) => (
                <div
                  key={m.word}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => playPronunciation({ text: m.word, wordOnly: m.word })}
                        className="font-mono font-extrabold text-slate-900 dark:text-white hover:text-blue-600 inline-flex items-center gap-1"
                      >
                        <span>{m.word}</span>
                        <Volume2 className="w-3 h-3 text-slate-400" />
                      </button>
                      <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                        {m.formula}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate" title={`${m.pos} ${m.zh}`}>
                      {m.pos} {m.zh}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(enrolledWords[m.word])}
                    onClick={() => void handleEnrollMemberWord(m)}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold hover:border-blue-500 disabled:opacity-50 shrink-0"
                  >
                    {enrolledWords[m.word] ? '已入库' : '+ 词卡'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Root Breakdown Drills (Anti-Spoiler + Shared Seed + x/y Progress) */}
          {currentDrill && shuffledDrill && (
            <div className="p-5 rounded-2xl border border-indigo-500/30 bg-white dark:bg-slate-900 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-indigo-700 dark:text-indigo-300">
                  🧩 构词拆解小测 · 第 {drillIdx + 1} / {activeFamily.drills.length} 题
                </span>
                <span className="font-mono text-slate-500">
                  已答 {solvedCount}/{activeFamily.drills.length}（对 {correctCount}）
                </span>
              </div>

              <div className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentDrill.prompt}
              </div>

              {currentDrill.hint && selectedOpt === null && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="text-xs font-bold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 hover:underline"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showHint ? '隐藏构词提示' : '需要构词方向提示？点此查看'}</span>
                  </button>
                  {showHint && (
                    <div className="mt-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200">
                      {currentDrill.hint}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                {shuffledDrill.options.map((opt, i) => {
                  const isChosen = selectedOpt === i;
                  const isCorrectOpt = i === shuffledDrill.correctIndex;
                  let cls =
                    'border-slate-200 dark:border-slate-700 hover:border-indigo-500 bg-slate-50/70 dark:bg-slate-950';
                  if (selectedOpt !== null) {
                    if (isCorrectOpt) {
                      cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 font-bold';
                    } else if (isChosen) {
                      cls = 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-300';
                    } else {
                      cls = 'border-slate-200 dark:border-slate-800 opacity-50';
                    }
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => void handleSelectOption(i)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs sm:text-sm transition ${cls}`}
                    >
                      <span className="font-mono font-bold mr-2">{String.fromCharCode(65 + i)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-2 animate-fade-up">
                  <div className="font-bold">
                    {selectedOpt === shuffledDrill.correctIndex ? '✅ 拆解精准！' : '❌ 差一点，看拆解逻辑：'}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">{currentDrill.explanation}</div>
                  {drillIdx + 1 < activeFamily.drills.length ? (
                    <button
                      type="button"
                      onClick={() => setDrillIdx((v) => v + 1)}
                      className="px-4 py-1.5 rounded-xl bg-indigo-600 text-white font-extrabold"
                    >
                      下一题 →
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
                        className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold"
                      >
                        🔄 重新作答本词根小测（全部答对达标）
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
