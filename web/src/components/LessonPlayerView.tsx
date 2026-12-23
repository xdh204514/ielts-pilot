import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DualModeSentenceBuilder } from './DualModeSentenceBuilder';
import { playPronunciation } from '../engine/audioEngine';
import {
  playErrorThud,
  playKeyClick,
  playMilestoneChord,
  playSuccessDing,
} from '../engine/soundEffects';
import { computePureCharDiff, isAnswerAccepted, type PureSpellDiffResult } from '../engine/spellDiff';
import type {
  InteractiveLesson,
  LessonIndexEntry,
  ScaffoldedDrill,
  SyllableVocabDrill,
} from '../types/curriculum';

interface LessonPlayerViewProps {
  lesson: InteractiveLesson;
  nextLesson?: LessonIndexEntry;
  bookmarkCount: number;
  currentStars: 0 | 1 | 2 | 3;
  onBackToMap: () => void;
  onOpenLessonBookmarks: () => void;
  onCompleteLesson: (
    lesson: InteractiveLesson,
    earnedStars: 1 | 2 | 3
  ) => Promise<{ newlyEnrolledCards: number; stars: 1 | 2 | 3 }>;
  onGoNextLesson: (next: LessonIndexEntry) => void;
  onJumpArenaModule?: (
    arenaModule: NonNullable<InteractiveLesson['arenaJumpModule']>,
    markStar3?: boolean
  ) => void;
  onNotify: (msg: string) => void;
}

const ROLE_CHIP_STYLES: Record<string, string> = {
  subject: 'bg-blue-600/12 text-blue-700 dark:text-blue-300 border-blue-500/35',
  verb: 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  object: 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/35',
  modifier: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/35 border-dashed',
  signal: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/35',
};

const GRAMMAR_INLINE_LABELS: Record<string, string> = {
  subject: '主语',
  verb: '核心动词',
  object: '宾语',
  modifier: '修饰挂件',
  connector: '逻辑路标',
};

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = items.map((item, idx) => ({ item, idx }));
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    h ^= i + 97;
    h = Math.imul(h, 16777619);
    const j = Math.abs(h) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  // Ensure at least one swap if >= 2 syllables and accidentally identical order
  if (arr.length >= 2 && arr.every((x, i) => x.idx === i)) {
    const tmp = arr[0];
    arr[0] = arr[arr.length - 1];
    arr[arr.length - 1] = tmp;
  }
  return arr.map((x) => x.item);
}

// ==================== Step 4 Sub-Widget for Individual Scaffolded Drill ====================
const SingleScaffoldedDrillCard: React.FC<{
  drill: ScaffoldedDrill;
  drillIndex: number;
  onSolved: () => void;
}> = ({ drill, drillIndex, onSolved }) => {
  // 1) svo_spotter state
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [svoChecked, setSvoChecked] = useState(false);

  // 2) guided_listening_cloze state
  const [clozeInput, setClozeInput] = useState('');
  const [clozeEval, setClozeEval] = useState<{
    isCorrect: boolean;
    diff: PureSpellDiffResult;
  } | null>(null);

  // 3) tfng_guided state
  const [evidenceRevealed, setEvidenceRevealed] = useState(false);
  const [tfngChoice, setTfngChoice] = useState<'TRUE' | 'FALSE' | 'NOT GIVEN' | null>(null);

  // 4) causal_chain_builder state
  const [filledSlots, setFilledSlots] = useState<Record<number, string>>({});
  const [chainChecked, setChainChecked] = useState(false);

  // 5) speaking_short_shadow state
  const [recording, setRecording] = useState(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [shadowChecked, setShadowChecked] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  // 6) paraphrase_reflex state
  const [selectedParaStem, setSelectedParaStem] = useState<number | null>(null);
  const [matchedParaSet, setMatchedParaSet] = useState<Record<number, boolean>>({});
  const [wrongParaRightIdx, setWrongParaRightIdx] = useState<number | null>(null);

  // 7) sentence_dictation state
  const [dictInputs, setDictInputs] = useState<Record<number, string>>({});
  const [dictChecked, setDictChecked] = useState(false);

  // 8) multi_question_passage state
  const [mqAnswers, setMqAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    return () => {
      if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
    };
  }, [audioBlobUrl]);

  // ==================== V6 NEW DRILL #1: DUAL-MODE SENTENCE BUILDER ====================
  if (drill.kind === 'dual_mode_sentence_builder') {
    return (
      <DualModeSentenceBuilder
        badge={`微练 ${drillIndex + 1} · 汉译英双模连词成句`}
        zhPrompt={drill.zhPrompt}
        grammarHint={drill.grammarHint}
        chunks={drill.chunks}
        distractorChunks={drill.distractorChunks}
        fullSentence={drill.fullSentence}
        onSolved={onSolved}
      />
    );
  }

  // ==================== V6 NEW DRILL #2: 538/179 PARAPHRASE REFLEX ====================
  if (drill.kind === 'paraphrase_reflex') {
    const rightOrder = deterministicShuffle(
      drill.pairs.map((p, origIdx) => ({ p, origIdx })),
      `para_${drillIndex}_${drill.pairs[0]?.stem || ''}`
    );
    const allMatched = drill.pairs.every((_, i) => matchedParaSet[i]);

    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-300 text-xs font-extrabold">
            微练 {drillIndex + 1} · {drill.title || '538/179 英英同义改写快反配对'}
          </span>
          {allMatched && (
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">✓ 全部秒配</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-400">点选题干词 (Stem)</div>
            {drill.pairs.map((p, idx) => {
              const done = matchedParaSet[idx];
              const active = selectedParaStem === idx;
              return (
                <button
                  key={p.stem}
                  type="button"
                  disabled={done}
                  onClick={() => {
                    playKeyClick();
                    setSelectedParaStem(idx);
                    playPronunciation({ text: p.stem, rate: 1.0, accent: 'en-GB' });
                  }}
                  className={`w-full p-3 rounded-xl border text-left font-serif transition ${
                    done
                      ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400 opacity-65'
                      : active
                        ? 'border-2 border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300 font-extrabold'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-blue-500 font-semibold'
                  }`}
                >
                  <div>{p.stem}</div>
                  {done && <div className="text-[10px] font-sans mt-0.5">{p.zh}</div>}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-400">点选原文/音频改写</div>
            {rightOrder.map(({ p, origIdx }) => {
              const done = matchedParaSet[origIdx];
              const wrong = wrongParaRightIdx === origIdx;
              return (
                <button
                  key={p.paraphrase}
                  type="button"
                  disabled={done}
                  onClick={() => {
                    if (selectedParaStem === null || done) return;
                    if (selectedParaStem === origIdx) {
                      playSuccessDing();
                      const next = { ...matchedParaSet, [origIdx]: true };
                      setMatchedParaSet(next);
                      setSelectedParaStem(null);
                      if (drill.pairs.every((_, i) => next[i])) {
                        onSolved();
                      }
                    } else {
                      playErrorThud();
                      setWrongParaRightIdx(origIdx);
                      window.setTimeout(() => setWrongParaRightIdx(null), 320);
                    }
                  }}
                  className={`w-full p-3 rounded-xl border text-left font-serif transition ${
                    done
                      ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400 opacity-65'
                      : wrong
                        ? 'border-rose-500 bg-rose-500/12 animate-shake'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-indigo-500 font-semibold'
                  }`}
                >
                  <div>{p.paraphrase}</div>
                  {done && <div className="text-[10px] font-sans mt-0.5">✓ {p.ruleType}</div>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ==================== V6 NEW DRILL #3: CONNECTED-SPEECH SENTENCE DICTATION ====================
  if (drill.kind === 'sentence_dictation') {
    const chunks = drill.template.split(/(\[\d+\])/g);
    const slotCnt = drill.expectedWords.length;
    const allFilled = Array.from({ length: slotCnt }).every((_, i) => Boolean(dictInputs[i]?.trim()));
    const allOk =
      dictChecked &&
      drill.expectedWords.every((exp, i) => isAnswerAccepted([exp], dictInputs[i] || ''));

    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
            微练 {drillIndex + 1} · 连读语流逐句精听挖空
          </span>
          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => playPronunciation({ text: drill.speakText, rate: 0.85, accent: 'en-GB' })}
              className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold"
            >
              🐢 0.85x 慢放辨音
            </button>
            <button
              type="button"
              onClick={() => playPronunciation({ text: drill.speakText, rate: 1.0, accent: 'en-GB' })}
              className="px-3 py-1 rounded-lg bg-blue-600 text-white font-extrabold"
            >
              🔊 1.0x 原速精听
            </button>
          </div>
        </div>

        {drill.phoneticTip && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200">
            👂 <strong>听辨要点：</strong>
            {drill.phoneticTip}
          </div>
        )}

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-serif leading-[2.3]">
          {chunks.map((c, idx) => {
            const m = c.match(/^\[(\d+)\]$/);
            if (!m) return <span key={idx}>{c}</span>;
            const sIdx = Number(m[1]);
            const val = dictInputs[sIdx] || '';
            const exp = drill.expectedWords[sIdx] || '';
            const slotOk = dictChecked && isAnswerAccepted([exp], val);
            return (
              <input
                key={idx}
                type="text"
                value={val}
                onChange={(e) => {
                  setDictChecked(false);
                  setDictInputs((prev) => ({ ...prev, [sIdx]: e.target.value }));
                }}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder={`第${sIdx + 1}空`}
                className={`mx-1 px-2.5 py-0.5 rounded-lg border-2 font-mono text-sm w-32 focus:outline-none ${
                  !dictChecked
                    ? 'border-blue-500/50 bg-white dark:bg-slate-900'
                    : slotOk
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold'
                      : 'border-rose-500 bg-rose-500/10 text-rose-600'
                }`}
              />
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={!allFilled}
            onClick={() => {
              setDictChecked(true);
              const ok = drill.expectedWords.every((exp, i) =>
                isAnswerAccepted([exp], dictInputs[i] || '')
              );
              if (ok) playSuccessDing();
              else playErrorThud();
              onSolved();
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
          >
            核对精听答案
          </button>
        </div>

        {dictChecked && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-1">
            <div className="font-extrabold">
              {allOk
                ? '✅ 连贯语流精听全对！'
                : `💡 标准填词：${drill.expectedWords.join(' / ')}`}
            </div>
            <div className="font-serif text-slate-600 dark:text-slate-300">原文：{drill.speakText}</div>
          </div>
        )}
      </div>
    );
  }

  // ==================== V6 NEW DRILL #4: PARALLEL READING MULTI-TYPE PASSAGE ====================
  if (drill.kind === 'multi_question_passage') {
    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
            微练 {drillIndex + 1} · 多段混合题型平行阅读（{drill.title}）
          </span>
        </div>

        {/* Multi-Paragraph Passage */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 font-serif text-xs sm:text-sm leading-relaxed">
          {drill.paragraphs.map((para) => (
            <p key={para.label}>
              <strong className="inline-block px-1.5 py-0.2 mr-2 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-sans text-xs">
                [{para.label}]
              </strong>
              {para.text}
            </p>
          ))}
        </div>

        {/* Mixed Question Set */}
        <div className="space-y-3">
          {drill.questions.map((q, qIdx) => {
            const picked = mqAnswers[q.qId];
            return (
              <div
                key={q.qId}
                className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/60 space-y-2.5 text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold text-[11px]">
                    Q{qIdx + 1} · {q.qTypeLabel}
                  </span>
                </div>
                <div className="font-bold text-xs sm:text-sm">{q.prompt}</div>
                <div className="space-y-1.5">
                  {q.options.map((opt, oIdx) => {
                    const isChosen = picked === oIdx;
                    const isRight = q.correctIndex === oIdx;
                    let cls = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';
                    if (picked !== undefined) {
                      if (isRight) {
                        cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
                      } else if (isChosen) {
                        cls = 'border-rose-500 bg-rose-500/12 text-rose-700';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          const next = { ...mqAnswers, [q.qId]: oIdx };
                          setMqAnswers(next);
                          if (isRight) playSuccessDing();
                          else playErrorThud();
                          if (drill.questions.every((item) => next[item.qId] !== undefined)) {
                            onSolved();
                          }
                        }}
                        className={`w-full p-2.5 rounded-lg border text-left transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {picked !== undefined && (
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-slate-700 dark:text-slate-200 leading-relaxed">
                    💡 {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (drill.kind === 'svo_spotter') {
    const targetSet = new Set(drill.targetIndices);
    const isExact =
      pickedIndices.length === drill.targetIndices.length &&
      pickedIndices.every((idx) => targetSet.has(idx));

    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
            微练 {drillIndex + 1} · 句子主干点选
          </span>
          {svoChecked && isExact && (
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">✓ 已过关</span>
          )}
        </div>
        <div className="text-xs sm:text-sm font-bold">{drill.prompt}</div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-2">
          {drill.tokens.map((tok, idx) => {
            const picked = pickedIndices.includes(idx);
            const isTarget = targetSet.has(idx);
            let cls =
              'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100';
            if (svoChecked) {
              if (isTarget) {
                cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-extrabold';
              } else if (picked) {
                cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 line-through';
              }
            } else if (picked) {
              cls = 'border-blue-600 bg-blue-600 text-white font-bold shadow-xs';
            }
            return (
              <button
                key={`${tok}_${idx}`}
                type="button"
                onClick={() => {
                  playKeyClick();
                  setSvoChecked(false);
                  setPickedIndices((prev) =>
                    prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                  );
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-serif transition ${cls}`}
              >
                {tok}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setPickedIndices([]);
              setSvoChecked(false);
            }}
            className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
          >
            清空重选
          </button>
          <button
            type="button"
            disabled={pickedIndices.length === 0}
            onClick={() => {
              setSvoChecked(true);
              if (
                pickedIndices.length === drill.targetIndices.length &&
                pickedIndices.every((idx) => targetSet.has(idx))
              ) {
                playSuccessDing();
                onSolved();
              } else {
                playErrorThud();
                onSolved();
              }
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
          >
            核对主干
          </button>
        </div>

        {svoChecked && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            <strong>{isExact ? '🎯 一眼命中脊椎骨！' : '💡 主干揭晓：'}</strong> {drill.explanation}
          </div>
        )}
      </div>
    );
  }

  if (drill.kind === 'guided_listening_cloze') {
    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 text-xs font-extrabold">
            微练 {drillIndex + 1} · 语法预判 + 语境听写
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => playPronunciation({ text: drill.speakText, rate: 0.88, accent: 'en-GB' })}
              className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
            >
              🐢 0.9x 慢速听
            </button>
            <button
              type="button"
              onClick={() => playPronunciation({ text: drill.speakText, rate: 1.0, accent: 'en-GB' })}
              className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-extrabold"
            >
              🔊 1.0x 原速听
            </button>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200">
          🧭 <strong>考场先审题预判：</strong>
          {drill.grammarTip}
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-serif leading-loose flex flex-wrap items-center gap-2">
          <span>{drill.contextBefore}</span>
          <input
            type="text"
            value={clozeInput}
            onChange={(e) => {
              setClozeInput(e.target.value);
              setClozeEval(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && clozeInput.trim()) {
                const ok = isAnswerAccepted(drill.answers, clozeInput);
                const diff = computePureCharDiff(drill.answers[0], clozeInput);
                setClozeEval({ isCorrect: ok, diff });
                if (ok) playSuccessDing();
                else playErrorThud();
                onSolved();
              }
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="听音填入答案词..."
            className="px-3 py-1 rounded-xl border-2 border-blue-500/50 bg-white dark:bg-slate-900 font-mono text-sm w-44 focus:outline-none focus:border-blue-600"
          />
          <span>{drill.contextAfter}</span>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={!clozeInput.trim()}
            onClick={() => {
              const ok = isAnswerAccepted(drill.answers, clozeInput);
              const diff = computePureCharDiff(drill.answers[0], clozeInput);
              setClozeEval({ isCorrect: ok, diff });
              if (ok) playSuccessDing();
              else playErrorThud();
              onSolved();
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
          >
            核对拼写
          </button>
        </div>

        {clozeEval && (
          <div
            className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
              clozeEval.isCorrect
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
            }`}
          >
            <div className="font-extrabold">
              {clozeEval.isCorrect
                ? `✅ 拼写完全准确！标准答案：${drill.answers[0]}`
                : `❌ 差一点点！标准拼写为：${drill.answers[0]}`}
            </div>
            {!clozeEval.isCorrect && (
              <div className="font-mono text-sm tracking-wide">
                {clozeEval.diff.segments.map((op, i) => (
                  <span
                    key={i}
                    className={
                      op.type === 'eq'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : op.type === 'missing'
                          ? 'px-0.5 underline decoration-2 text-amber-600 dark:text-amber-300 font-extrabold'
                          : 'line-through text-rose-500'
                    }
                  >
                    {op.type === 'missing' ? `[漏:${op.ch}]` : op.ch}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (drill.kind === 'tfng_guided') {
    const parts = drill.evidencePhrase
      ? drill.passageSnippet.split(drill.evidencePhrase)
      : [drill.passageSnippet];

    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 text-xs font-extrabold inline-block">
          微练 {drillIndex + 1} · 两步气泡带教（先锁证据 ➔ 再判真伪未提及）
        </span>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-serif leading-relaxed">
          {evidenceRevealed && parts.length > 1 ? (
            <>
              {parts[0]}
              <mark className="px-1.5 py-0.5 rounded-md bg-amber-300/70 dark:bg-amber-400/30 text-slate-900 dark:text-amber-100 font-bold">
                {drill.evidencePhrase}
              </mark>
              {parts.slice(1).join(drill.evidencePhrase)}
            </>
          ) : (
            drill.passageSnippet
          )}
        </div>

        <div className="p-3.5 rounded-xl border border-blue-500/25 bg-blue-600/5 text-xs sm:text-sm font-bold">
          📝 题干判断：{drill.statement}
        </div>

        {!evidenceRevealed ? (
          <button
            type="button"
            onClick={() => {
              playKeyClick();
              setEvidenceRevealed(true);
            }}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold shadow-xs"
          >
            🔍 第一步：点此高亮锁定原文证据句与审题提示
          </button>
        ) : (
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200">
              💡 <strong>定位审题线索：</strong>
              {drill.step1Hint}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => {
                const chosen = tfngChoice === opt;
                const isAns = drill.answer === opt;
                let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900';
                if (tfngChoice) {
                  if (isAns) cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                  else if (chosen) cls = 'border-rose-500 bg-rose-500/15 text-rose-600';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setTfngChoice(opt);
                      if (opt === drill.answer) playSuccessDing();
                      else playErrorThud();
                      onSolved();
                    }}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tfngChoice && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs leading-relaxed">
            <strong>
              {tfngChoice === drill.answer
                ? `🎯 逻辑零脑补！正确答案：${drill.answer}`
                : `💡 正确答案是 ${drill.answer}：`}
            </strong>{' '}
            {drill.explanation}
          </div>
        )}
      </div>
    );
  }

  if (drill.kind === 'causal_chain_builder') {
    const slotCount = drill.expectedSlots.length;
    const allFilled = Array.from({ length: slotCount }).every((_, i) => Boolean(filledSlots[i]));
    const allRight =
      allFilled && drill.expectedSlots.every((exp, i) => filledSlots[i] === exp);

    // Render template splitting on [0], [1], ...
    const templateChunks = drill.sentenceTemplate.split(/(\[\d+\])/g);

    const handlePickBankWord = (word: string) => {
      playKeyClick();
      setChainChecked(false);
      // Put into first empty slot
      for (let i = 0; i < slotCount; i++) {
        if (!filledSlots[i]) {
          setFilledSlots((prev) => ({ ...prev, [i]: word }));
          return;
        }
      }
      // If all filled, replace last slot
      setFilledSlots((prev) => ({ ...prev, [slotCount - 1]: word }));
    };

    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-purple-600/10 text-purple-700 dark:text-purple-300 text-xs font-extrabold">
            微练 {drillIndex + 1} · 搭梯子因果链造句（{drill.theme}）
          </span>
          <button
            type="button"
            onClick={() => playPronunciation({ text: drill.fullModelSentence, rate: 1.0, accent: 'en-GB' })}
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold"
          >
            🔊 听高分示范句
          </button>
        </div>

        {/* Visual Causal Chain */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {drill.zhChain.map((node, idx) => (
            <React.Fragment key={node}>
              <span className="px-3 py-1.5 rounded-xl bg-blue-600/8 border border-blue-500/20 font-bold text-slate-700 dark:text-slate-200">
                {idx + 1}. {node}
              </span>
              {idx < drill.zhChain.length - 1 && <span className="text-blue-500 font-extrabold">➔</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Sentence Template with Interactive Slots */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-serif leading-loose">
          {templateChunks.map((chunk, i) => {
            const m = chunk.match(/^\[(\d+)\]$/);
            if (!m) return <span key={i}>{chunk}</span>;
            const slotIdx = Number(m[1]);
            const val = filledSlots[slotIdx];
            const isSlotOk = chainChecked && val === drill.expectedSlots[slotIdx];
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setChainChecked(false);
                  setFilledSlots((prev) => {
                    const copy = { ...prev };
                    delete copy[slotIdx];
                    return copy;
                  });
                }}
                className={`mx-1 px-3 py-0.5 rounded-xl border-2 font-mono text-xs sm:text-sm font-bold transition ${
                  !val
                    ? 'border-dashed border-blue-400 text-blue-500 bg-blue-500/5'
                    : chainChecked
                      ? isSlotOk
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-rose-500 bg-rose-500/15 text-rose-600'
                      : 'border-blue-600 bg-blue-600 text-white'
                }`}
              >
                {val || `空位 ${slotIdx + 1}`}
              </button>
            );
          })}
        </div>

        {/* Word Bank */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400">点选词块填入：</span>
          {drill.wordBank.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => handlePickBankWord(w)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-500 text-xs font-mono font-bold"
            >
              {w}
            </button>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            disabled={!allFilled}
            onClick={() => {
              setChainChecked(true);
              if (allRight) playSuccessDing();
              else playErrorThud();
              onSolved();
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
          >
            检验造句逻辑
          </button>
        </div>

        {chainChecked && (
          <div
            className={`p-3.5 rounded-xl border text-xs space-y-1 ${
              allRight
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
            }`}
          >
            <div className="font-extrabold">
              {allRight ? '✅ 7.5 分因果推进句组装完成！' : '💡 标准高分示范句：'}
            </div>
            <div className="font-serif text-sm">{drill.fullModelSentence}</div>
          </div>
        )}
      </div>
    );
  }

  // 5) speaking_short_shadow
  const handleToggleQuickRecord = async () => {
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        if (audioBlobUrl) URL.revokeObjectURL(audioBlobUrl);
        setAudioBlobUrl(URL.createObjectURL(blob));
        setShadowChecked(true);
        playSuccessDing();
        onSolved();
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      // Graceful fallback when mic isn't granted
      setShadowChecked(true);
      onSolved();
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-extrabold inline-block">
        微练 {drillIndex + 1} · 自然口语短句跟读开口（告别背诵腔）
      </span>
      <div className="text-xs sm:text-sm font-bold">{drill.zhIdea}</div>

      <div className="space-y-2">
        {drill.shortSentences.map((s, idx) => (
          <div
            key={s.en}
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <div className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-100">
                {idx + 1}. {s.en}
              </div>
              <div className="text-[11px] text-slate-500">{s.zh}</div>
            </div>
            <button
              type="button"
              onClick={() => playPronunciation({ text: s.en, rate: 0.96, accent: 'en-GB' })}
              className="px-3 py-1.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-bold shrink-0"
            >
              🔊 听示范
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleToggleQuickRecord()}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
              recording
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
            }`}
          >
            {recording ? '⏹ 停止录音并回听' : '🎙️ 脱稿跟读录 15 秒自查'}
          </button>
          {!shadowChecked && (
            <button
              type="button"
              onClick={() => {
                playSuccessDing();
                setShadowChecked(true);
                onSolved();
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              不便开麦 · 已出声跟读3遍 ✓
            </button>
          )}
        </div>

        {audioBlobUrl && (
          <audio controls src={audioBlobUrl} className="h-8 max-w-[230px]" />
        )}
      </div>
    </div>
  );
};

// ==================== Main 4-Step Interactive Lesson Player ====================
export const LessonPlayerView: React.FC<LessonPlayerViewProps> = ({
  lesson,
  nextLesson,
  bookmarkCount,
  currentStars,
  onBackToMap,
  onOpenLessonBookmarks,
  onCompleteLesson,
  onGoNextLesson,
  onJumpArenaModule,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1 state: slides
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideQuizAnswers, setSlideQuizAnswers] = useState<Record<string, number>>({});

  // Step 2 state: syllable block word breaker
  const [vocabIdx, setVocabIdx] = useState(0);
  const [pickedBlockIndices, setPickedBlockIndices] = useState<number[]>([]);
  const [masteredVocabSet, setMasteredVocabSet] = useState<Record<string, boolean>>({});

  // Step 3 state: SVO backbone micro-reading
  const [svoBackboneOn, setSvoBackboneOn] = useState(true);
  const [showZhTranslation, setShowZhTranslation] = useState(false);
  const [activeVocabPopover, setActiveVocabPopover] = useState<SyllableVocabDrill | null>(null);
  const [readingQuizChoice, setReadingQuizChoice] = useState<number | null>(null);

  // Step 4 state: scaffolded drills & 3-star completion
  const [solvedDrills, setSolvedDrills] = useState<Record<number, boolean>>({});
  const [completionInfo, setCompletionInfo] = useState<{
    newlyEnrolledCards: number;
    stars: 1 | 2 | 3;
  } | null>(null);
  const [completing, setCompleting] = useState(false);

  // Reset internal player state whenever switching to another lesson
  useEffect(() => {
    setStep(1);
    setSlideIdx(0);
    setSlideQuizAnswers({});
    setVocabIdx(0);
    setPickedBlockIndices([]);
    setMasteredVocabSet({});
    setSvoBackboneOn(true);
    setShowZhTranslation(false);
    setActiveVocabPopover(null);
    setReadingQuizChoice(null);
    setSolvedDrills({});
    setCompletionInfo(null);
  }, [lesson.lessonId]);

  const currentSlide = lesson.slides[slideIdx] || lesson.slides[0];
  const currentVocab = lesson.vocabDrills[vocabIdx] || lesson.vocabDrills[0];

  const shuffledSyllables = useMemo(() => {
    if (!currentVocab) return [];
    return deterministicShuffle(
      currentVocab.syllables.map((syl, idx) => ({ syl, origIdx: idx })),
      `${lesson.lessonId}_${currentVocab.word}`
    );
  }, [lesson.lessonId, currentVocab]);

  // Auto-play pronunciation gently when entering Step 2 or advancing vocab word
  useEffect(() => {
    if (step === 2 && currentVocab) {
      playPronunciation({ text: currentVocab.word, wordOnly: currentVocab.word, rate: 0.96 });
    }
  }, [step, vocabIdx, currentVocab]);

  const assembledSyllables = pickedBlockIndices.map((bIdx) => shuffledSyllables[bIdx]?.syl || '');
  const isCurrentWordComplete =
    currentVocab &&
    assembledSyllables.length === currentVocab.syllables.length &&
    assembledSyllables.join('').toLowerCase() ===
      currentVocab.word.toLowerCase().replace(/-/g, '').replace(/'/g, '');

  const handleTapSyllableBlock = (shuffledIdx: number) => {
    if (!currentVocab || pickedBlockIndices.includes(shuffledIdx)) return;
    const expectedNextPos = pickedBlockIndices.length;
    const tappedText = shuffledSyllables[shuffledIdx].syl.toLowerCase();
    const expectedText = currentVocab.syllables[expectedNextPos]?.toLowerCase();

    if (tappedText === expectedText) {
      playKeyClick();
      const nextPicked = [...pickedBlockIndices, shuffledIdx];
      setPickedBlockIndices(nextPicked);
      if (nextPicked.length === currentVocab.syllables.length) {
        playSuccessDing();
        playPronunciation({ text: currentVocab.word, wordOnly: currentVocab.word, rate: 1.0 });
        setMasteredVocabSet((prev) => ({ ...prev, [currentVocab.word]: true }));
      }
    } else {
      playErrorThud();
    }
  };

  const handleHintNextSyllable = () => {
    if (!currentVocab) return;
    const nextPos = pickedBlockIndices.length;
    if (nextPos >= currentVocab.syllables.length) return;
    const expected = currentVocab.syllables[nextPos].toLowerCase();
    const foundIdx = shuffledSyllables.findIndex(
      (b, idx) => !pickedBlockIndices.includes(idx) && b.syl.toLowerCase() === expected
    );
    if (foundIdx >= 0) {
      handleTapSyllableBlock(foundIdx);
    }
  };

  const fullPassagePlainText = useMemo(
    () => lesson.microReading.segments.map((s) => s.text).join(' '),
    [lesson.microReading.segments]
  );

  const handleFinishLesson = async (requestedStars?: 1 | 2) => {
    setCompleting(true);
    try {
      const solvedCount = Object.keys(solvedDrills).length;
      const autoStars: 1 | 2 =
        requestedStars ?? (solvedCount >= Math.max(2, lesson.scaffoldedDrills.length - 1) ? 2 : 1);
      const res = await onCompleteLesson(lesson, autoStars);
      playMilestoneChord();
      setCompletionInfo(res);
    } finally {
      setCompleting(false);
    }
  };

  const STEP_TABS: Array<{ id: 1 | 2 | 3 | 4; label: string; icon: string }> = [
    { id: 1, icon: '💡', label: '1. 互动教案' },
    { id: 2, icon: '🧩', label: '2. 音节破词' },
    { id: 3, icon: '🦴', label: '3. 主干微阅读' },
    { id: 4, icon: '🪜', label: '4. 搭梯微练' },
  ];

  return (
    <div className="space-y-4">
      {/* Immersive Lesson Top Header */}
      <div className="p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToMap}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold shrink-0 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              ← 五阶地图
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-mono text-[11px] font-extrabold">
                  {lesson.lessonId}
                </span>
                <h2 className="text-sm sm:text-base font-extrabold truncate">{lesson.title}</h2>
                {currentStars > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0">
                    {'⭐'.repeat(currentStars)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate mt-0.5">{lesson.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenLessonBookmarks}
            className="px-3.5 py-1.5 rounded-xl border border-blue-500/35 bg-blue-600/8 text-blue-700 dark:text-blue-300 text-xs font-extrabold shrink-0 hover:bg-blue-600/15"
          >
            📎 本课辅助资料 ({bookmarkCount})
          </button>
        </div>

        {/* 4-Step Micro-Loop Progress Bar */}
        <div className="grid grid-cols-4 gap-1.5">
          {STEP_TABS.map((t) => {
            const active = step === t.id;
            const passed = step > t.id || Boolean(completionInfo);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStep(t.id)}
                className={`py-2 px-2 rounded-2xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : passed
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span>{t.icon}</span>
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== STEP 1: INTERACTIVE COLOR-CODED LESSON SLIDES ==================== */}
      {step === 1 && currentSlide && (
        <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
              {currentSlide.badge} · 卡片 {slideIdx + 1} / {lesson.slides.length}
            </span>
            <div className="flex items-center gap-1.5">
              {lesson.slides.map((s, idx) => (
                <button
                  key={s.slideId}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === slideIdx ? 'w-7 bg-blue-600' : 'w-2.5 bg-slate-300 dark:bg-slate-700'
                  }`}
                  aria-label={`切换到第 ${idx + 1} 张教案卡`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-base sm:text-xl font-extrabold leading-snug">{currentSlide.headline}</h3>
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed bg-slate-50/80 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800">
              {currentSlide.explanation}
            </div>
          </div>

          {currentSlide.visualExample && (
            <div className="p-4 sm:p-5 rounded-2xl border border-blue-500/25 bg-blue-600/5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-blue-700 dark:text-blue-300">
                  🔬 结构透视例句
                </span>
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: currentSlide.visualExample?.sentence || '',
                      rate: 0.96,
                      accent: 'en-GB',
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                >
                  🔊 听例句朗读
                </button>
              </div>

              <div className="text-sm sm:text-base font-serif font-medium leading-relaxed text-slate-900 dark:text-white">
                {currentSlide.visualExample.sentence}
              </div>

              {currentSlide.visualExample.highlights.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {currentSlide.visualExample.highlights.map((h, i) => (
                    <div
                      key={`${h.text}_${i}`}
                      className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 ${
                        ROLE_CHIP_STYLES[h.role] || ROLE_CHIP_STYLES.subject
                      }`}
                    >
                      <span className="font-extrabold">[{h.label}]</span>
                      <span className="font-serif">{h.text}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-xs text-slate-500 dark:text-slate-400">
                译文：{currentSlide.visualExample.zhTranslation}
              </div>
            </div>
          )}

          {currentSlide.quickCheck && (
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 space-y-3">
              <div className="text-xs sm:text-sm font-extrabold">
                ❓ 10 秒快问快答：{currentSlide.quickCheck.question}
              </div>
              <div className="space-y-2">
                {currentSlide.quickCheck.options.map((opt, oIdx) => {
                  const answered = slideQuizAnswers[currentSlide.slideId];
                  const isChosen = answered === oIdx;
                  const isRight = currentSlide.quickCheck?.correctIndex === oIdx;
                  let cls = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';
                  if (answered !== undefined) {
                    if (isRight) {
                      cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
                    } else if (isChosen) {
                      cls = 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-300';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSlideQuizAnswers((prev) => ({ ...prev, [currentSlide.slideId]: oIdx }));
                        if (isRight) playSuccessDing();
                        else playErrorThud();
                      }}
                      className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {slideQuizAnswers[currentSlide.slideId] !== undefined && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs leading-relaxed">
                  💡 <strong>点拨：</strong>
                  {currentSlide.quickCheck.why}
                </div>
              )}
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={slideIdx === 0}
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold disabled:opacity-35"
            >
              ← 上一张卡片
            </button>
            {slideIdx + 1 < lesson.slides.length ? (
              <button
                type="button"
                onClick={() => {
                  playKeyClick();
                  setSlideIdx((i) => i + 1);
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
              >
                下一张卡片 ({slideIdx + 1}/{lesson.slides.length}) →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSuccessDing();
                  setStep(2);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow-xs"
              >
                学懂了！进入第 2 步：音节积木拆词 →
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================== STEP 2: SYLLABLE BLOCK WORD BREAKER ==================== */}
      {step === 2 && currentVocab && (
        <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                🧩 第 2 步 · 用音节积木把长难词切碎（单词 {vocabIdx + 1} / {lesson.vocabDrills.length}）
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">
                按发音顺序依次点选下方的音节积木拼出单词——告别死记硬背一整串字母！
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {lesson.vocabDrills.map((v, idx) => (
                <button
                  key={v.word}
                  type="button"
                  onClick={() => {
                    setVocabIdx(idx);
                    setPickedBlockIndices([]);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                    idx === vocabIdx
                      ? 'bg-blue-600 text-white'
                      : masteredVocabSet[v.word]
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Word Target Card */}
          <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 text-center space-y-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({ text: currentVocab.word, wordOnly: currentVocab.word, rate: 0.92 })
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
                >
                  🔊 听发音 {currentVocab.phonetic}
                </button>
                <button
                  type="button"
                  onClick={handleHintNextSyllable}
                  disabled={Boolean(isCurrentWordComplete)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold disabled:opacity-35"
                >
                  💡 提示下一块音节
                </button>
              </div>
              <div className="text-base sm:text-lg font-extrabold pt-1">
                <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">{currentVocab.pos}</span>
                {currentVocab.zh}
              </div>
            </div>

            {/* Syllable Assembly Slots */}
            <div className="flex flex-wrap items-center justify-center gap-2 py-2">
              {currentVocab.syllables.map((_targetSyl, sIdx) => {
                const filled = assembledSyllables[sIdx];
                return (
                  <React.Fragment key={`${currentVocab.word}_slot_${sIdx}`}>
                    <div
                      className={`min-w-[64px] px-4 py-2.5 rounded-2xl border-2 font-mono text-base sm:text-lg font-extrabold transition ${
                        filled
                          ? isCurrentWordComplete
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                          : 'border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-300'
                      }`}
                    >
                      {filled || '___'}
                    </div>
                    {sIdx < currentVocab.syllables.length - 1 && (
                      <span className="text-slate-400 font-extrabold">·</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Shuffled Syllable Blocks */}
            {!isCurrentWordComplete ? (
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {shuffledSyllables.map((blk, bIdx) => {
                  const used = pickedBlockIndices.includes(bIdx);
                  return (
                    <button
                      key={`${blk.syl}_${bIdx}`}
                      type="button"
                      disabled={used}
                      onClick={() => handleTapSyllableBlock(bIdx)}
                      className={`px-5 py-2.5 rounded-2xl border-2 font-mono text-base font-extrabold transition ${
                        used
                          ? 'opacity-25 border-slate-200 dark:border-slate-800 scale-95'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-600 hover:-translate-y-0.5 shadow-xs'
                      }`}
                    >
                      {blk.syl}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-xs sm:text-sm space-y-1 max-w-xl mx-auto">
                <div className="font-extrabold text-emerald-700 dark:text-emerald-300">
                  🎉 音节拼装成功：{currentVocab.syllables.join(' · ')} ➔ {currentVocab.word}
                </div>
                {currentVocab.morphemeTip && (
                  <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    🧬 <strong>词根词缀秒记：</strong>
                    {currentVocab.morphemeTip}
                  </div>
                )}
              </div>
            )}

            {!isCurrentWordComplete && currentVocab.morphemeTip && (
              <div className="text-xs text-slate-500 max-w-lg mx-auto">
                🧬 助记线索：{currentVocab.morphemeTip}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                if (vocabIdx > 0) {
                  setVocabIdx((i) => i - 1);
                  setPickedBlockIndices([]);
                } else {
                  setStep(1);
                }
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              ← {vocabIdx > 0 ? '上一个词' : '回看教案卡'}
            </button>

            {vocabIdx + 1 < lesson.vocabDrills.length ? (
              <button
                type="button"
                onClick={() => {
                  playKeyClick();
                  setVocabIdx((i) => i + 1);
                  setPickedBlockIndices([]);
                }}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
              >
                下一个词 ({vocabIdx + 1}/{lesson.vocabDrills.length}) →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSuccessDing();
                  setStep(3);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow-xs"
              >
                刚认熟这 {lesson.vocabDrills.length} 个词！立刻在微阅读里读懂它们 →
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================== STEP 3: TARGET-VOCAB + SVO BACKBONE MICRO-READING ==================== */}
      {step === 3 && (
        <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <div className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                🦴 第 3 步 · 含本课新词的主干拆解微阅读
              </div>
              <h3 className="text-base font-extrabold mt-0.5">{lesson.microReading.title}</h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSvoBackboneOn((v) => !v)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                  svoBackboneOn
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                🦴 一键高亮主谓宾主干：{svoBackboneOn ? '开' : '关'}
              </button>

              <button
                type="button"
                onClick={() => setShowZhTranslation((v) => !v)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                {showZhTranslation ? '隐藏译文' : '对照中文译文'}
              </button>

              <button
                type="button"
                onClick={() =>
                  playPronunciation({ text: fullPassagePlainText, rate: 0.96, accent: 'en-GB' })
                }
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                🔊 朗读全段
              </button>
            </div>
          </div>

          {svoBackboneOn && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] px-3.5 py-2 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800">
              <span className="font-bold text-slate-500">主干透视图例：</span>
              <span className="px-2 py-0.5 rounded-md bg-blue-600/12 text-blue-700 dark:text-blue-300 font-bold">
                [主语] 谁
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 font-bold">
                [核心动词] 做了什么
              </span>
              <span className="px-2 py-0.5 rounded-md bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-bold">
                [宾语] 对象
              </span>
              <span className="px-2 py-0.5 rounded-md border border-dashed border-slate-300 dark:border-slate-700 text-slate-400">
                (半透明括号 = 从句/介词挂件，可先跳过看主干！)
              </span>
              <span className="text-amber-600 dark:text-amber-400 font-bold">
                ✨ 点击带星标新词可回看音节拆解
              </span>
            </div>
          )}

          {/* Annotated Passage Canvas */}
          <div className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 font-serif text-base sm:text-lg leading-[2.15]">
            {lesson.microReading.segments.map((seg, idx) => {
              const role = seg.grammarRole;
              let roleCls = '';
              if (svoBackboneOn) {
                if (role === 'subject') {
                  roleCls =
                    'bg-blue-500/12 text-blue-900 dark:text-blue-200 border-b-2 border-blue-500 px-1 rounded-md';
                } else if (role === 'verb') {
                  roleCls =
                    'bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-b-2 border-emerald-500 px-1 rounded-md font-semibold';
                } else if (role === 'object') {
                  roleCls =
                    'bg-indigo-500/10 text-indigo-900 dark:text-indigo-200 border-b border-indigo-400 px-1 rounded-md';
                } else if (role === 'modifier') {
                  roleCls = 'opacity-55 text-slate-500 dark:text-slate-400 text-[0.93em]';
                } else if (role === 'connector') {
                  roleCls = 'bg-rose-500/12 text-rose-700 dark:text-rose-300 px-1.5 rounded-md font-bold';
                }
              }

              const matchedDrill = seg.isTargetVocab
                ? lesson.vocabDrills.find(
                    (v) =>
                      v.word.toLowerCase() === (seg.vocabWord || '').toLowerCase() ||
                      seg.text.toLowerCase().includes(v.word.toLowerCase().slice(0, 5))
                  )
                : undefined;

              return (
                <span key={idx} className="mr-1.5 inline">
                  {svoBackboneOn && role === 'modifier' && <span className="opacity-45">(</span>}
                  <span
                    onClick={() => {
                      if (matchedDrill) {
                        setActiveVocabPopover(matchedDrill);
                        playPronunciation({ text: matchedDrill.word, wordOnly: matchedDrill.word });
                      }
                    }}
                    className={`${roleCls} ${
                      matchedDrill
                        ? 'cursor-pointer decoration-amber-500 decoration-dotted underline underline-offset-4 hover:bg-amber-400/20'
                        : ''
                    }`}
                  >
                    {seg.text}
                    {matchedDrill && <sup className="text-[11px] ml-0.5 select-none">✨</sup>}
                  </span>
                  {svoBackboneOn && GRAMMAR_INLINE_LABELS[role] && role !== 'modifier' && (
                    <sup className="ml-0.5 px-1 py-0.2 rounded text-[10px] font-sans font-extrabold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 select-none">
                      {GRAMMAR_INLINE_LABELS[role]}
                    </sup>
                  )}
                  {svoBackboneOn && role === 'modifier' && <span className="opacity-45">)</span>}
                </span>
              );
            })}
          </div>

          {/* Inline Popover when clicking any ✨ Target Word */}
          {activeVocabPopover && (
            <div className="p-4 rounded-2xl border border-amber-500/35 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-mono font-extrabold text-slate-900 dark:text-white">
                    {activeVocabPopover.syllables.join(' · ')}
                  </span>
                  <span className="text-slate-500">{activeVocabPopover.phonetic}</span>
                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 font-bold">
                    {activeVocabPopover.pos} {activeVocabPopover.zh}
                  </span>
                </div>
                {activeVocabPopover.morphemeTip && (
                  <div className="text-slate-600 dark:text-slate-300">
                    🧬 {activeVocabPopover.morphemeTip}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: activeVocabPopover.word,
                      wordOnly: activeVocabPopover.word,
                    })
                  }
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold"
                >
                  🔊 重听
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVocabPopover(null)}
                  className="px-2 py-1.5 text-slate-500 font-bold"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {showZhTranslation && (
            <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/60 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong>全文参考译文：</strong>
              {lesson.microReading.fullZhTranslation}
            </div>
          )}

          {/* Reading Comprehension Check */}
          <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
            <div className="text-xs sm:text-sm font-extrabold">
              🎯 读懂验证：{lesson.microReading.comprehensionCheck.question}
            </div>
            <div className="space-y-2">
              {lesson.microReading.comprehensionCheck.options.map((opt, idx) => {
                const isChosen = readingQuizChoice === idx;
                const isRight = lesson.microReading.comprehensionCheck.correctIndex === idx;
                let cls = 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900';
                if (readingQuizChoice !== null) {
                  if (isRight) {
                    cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold';
                  } else if (isChosen) {
                    cls = 'border-rose-500 bg-rose-500/15 text-rose-700';
                  }
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setReadingQuizChoice(idx);
                      if (isRight) playSuccessDing();
                      else playErrorThud();
                    }}
                    className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {readingQuizChoice !== null && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs leading-relaxed">
                💡 {lesson.microReading.comprehensionCheck.explanation}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              ← 回看音节拆词
            </button>
            <button
              type="button"
              onClick={() => {
                playSuccessDing();
                setStep(4);
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow-xs"
            >
              进入最后一步：搭梯子实战微练 →
            </button>
          </div>
        </div>
      )}

      {/* ==================== STEP 4: SCAFFOLDED DRILLS & LESSON COMPLETION ==================== */}
      {step === 4 && (
        <div className="space-y-4">
          {lesson.scaffoldedDrills.map((drill, dIdx) => (
            <SingleScaffoldedDrillCard
              key={`${lesson.lessonId}_drill_${dIdx}`}
              drill={drill}
              drillIndex={dIdx}
              onSolved={() => setSolvedDrills((prev) => ({ ...prev, [dIdx]: true }))}
            />
          ))}

          {/* Optional External Search Keywords Tip (Zero dead hard-coded links!) */}
          {lesson.optionalSearchKeywords.length > 0 && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
                <span>💡 若想在 B站 / 抖音搜更多同主题视频，推荐搜关键词：</span>
                {lesson.optionalSearchKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
                  >
                    {kw}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenLessonBookmarks}
                className="text-blue-600 dark:text-blue-400 font-extrabold"
              >
                + 粘贴好视频存到本课资料夹
              </button>
            </div>
          )}

          {/* Lesson 3-Star Completion & FSRS Enrollment Banner */}
          {!completionInfo ? (
            <div className="p-6 rounded-3xl border-2 border-emerald-500/40 bg-emerald-500/8 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm sm:text-base font-extrabold text-emerald-800 dark:text-emerald-300">
                  🏁 结算本课掌握度 · {lesson.lessonId}《{lesson.title}》
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  已完成随堂实操 <strong>{Object.keys(solvedDrills).length} / {lesson.scaffoldedDrills.length}</strong> 组（完成大部分可点亮{' '}
                  <strong>⭐⭐ 二星熟句型</strong>，学完前三步亦可先拿 <strong>⭐ 一星懂方法</strong> 不锁死后续进度）。
                </p>
              </div>
              <button
                type="button"
                disabled={completing}
                onClick={() => void handleFinishLesson()}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-md"
              >
                🎉 结算星级并排入复习曲线
              </button>
            </div>
          ) : (
            <div className="p-6 rounded-3xl border-2 border-blue-600/45 bg-blue-600/8 space-y-4">
              <div className="space-y-1.5">
                <div className="text-base sm:text-lg font-extrabold text-blue-700 dark:text-blue-300">
                  🎉 已点亮 {'⭐'.repeat(completionInfo.stars)}（{completionInfo.stars} / 3 星）！
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {completionInfo.newlyEnrolledCards > 0
                    ? `已将本课 ${completionInfo.newlyEnrolledCards} 个新核心词汇加入个人记忆复习队列。`
                    : '本课核心词汇已在你的个人记忆复习库中持续跟进。'}
                </p>
                {lesson.star3Homework && (
                  <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900 border border-amber-500/30 text-xs text-slate-700 dark:text-slate-200">
                    ⭐⭐⭐ <strong>三星刻意练习目标（建议约 {lesson.practiceMinutes} 分钟，可穿插在每日课表逐步完成）：</strong>
                    {lesson.star3Homework}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {lesson.arenaJumpModule && onJumpArenaModule && (
                  <button
                    type="button"
                    onClick={() => onJumpArenaModule(lesson.arenaJumpModule!, true)}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-extrabold shadow-xs"
                  >
                    ⭐⭐⭐ 去完成三星刻意练习任务 →
                  </button>
                )}

                {nextLesson && (
                  <button
                    type="button"
                    onClick={() => onGoNextLesson(nextLesson)}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-extrabold shadow-xs"
                  >
                    继续下一课：{nextLesson.lessonId} {nextLesson.title} →
                  </button>
                )}

                <button
                  type="button"
                  onClick={onBackToMap}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                >
                  返回阶段课表
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
