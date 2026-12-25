import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../../components/LookupText';
import { playPronunciation } from '../../../engine/audioEngine';
import { shuffleOptions } from '../../../engine/shuffle';
import { playErrorThud, playSuccessDing } from '../../../engine/soundEffects';
import type { InteractiveLesson, SyllableVocabDrill } from '../../../types/curriculum';

const GRAMMAR_INLINE_LABELS: Record<string, string> = {
  subject: '主语',
  verb: '核心动词',
  object: '宾语',
  modifier: '修饰挂件',
  connector: '逻辑路标',
};

interface Step3MicroReadingProps {
  lesson: InteractiveLesson;
  attemptSeed: string;
  isStepAlreadyDone: boolean;
  onBackStep2: () => void;
  onStepComplete: () => void;
  onNotify: (msg: string) => void;
}

export const Step3MicroReading: React.FC<Step3MicroReadingProps> = ({
  lesson,
  attemptSeed,
  isStepAlreadyDone,
  onBackStep2,
  onStepComplete,
  onNotify,
}) => {
  const [svoBackboneOn, setSvoBackboneOn] = useState(true);
  const [showZhTranslation, setShowZhTranslation] = useState(false);
  const [activeVocabPopover, setActiveVocabPopover] = useState<SyllableVocabDrill | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'idle' | 'retry' | 'done'>(
    isStepAlreadyDone ? 'done' : 'idle'
  );

  useEffect(() => {
    setSvoBackboneOn(true);
    setShowZhTranslation(false);
    setActiveVocabPopover(null);
    setChoice(null);
    setAttempts(0);
    setStatus(isStepAlreadyDone ? 'done' : 'idle');
  }, [lesson.lessonId, isStepAlreadyDone]);

  const fullPassagePlainText = useMemo(
    () => lesson.microReading.segments.map((s) => s.text).join(' '),
    [lesson.microReading.segments]
  );

  const shuffledComp = useMemo(
    () =>
      shuffleOptions(
        lesson.microReading.comprehensionCheck.options,
        lesson.microReading.comprehensionCheck.correctIndex,
        `${lesson.lessonId}:comp:${attemptSeed}`
      ),
    [lesson.lessonId, lesson.microReading.comprehensionCheck, attemptSeed]
  );

  const handlePickOption = (idx: number) => {
    if (status === 'done') return;
    setChoice(idx);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (idx === shuffledComp.correctIndex) {
      playSuccessDing();
      setStatus('done');
    } else {
      playErrorThud();
      if (nextAttempts >= 2) {
        setStatus('done');
      } else {
        setStatus('retry');
      }
    }
  };

  return (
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
            🦴 主谓宾主干透视：{svoBackboneOn ? '开' : '关'}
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
            (半透明括号 = 从句/介词挂件，可先跳过看主干)
          </span>
          <span className="text-amber-600 dark:text-amber-400 font-bold">
            ✨ 点击任意英文单词查词，星标词可回看音节拆解
          </span>
        </div>
      )}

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
              roleCls =
                'bg-rose-500/12 text-rose-700 dark:text-rose-300 px-1.5 rounded-md font-bold';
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
                {matchedDrill ? seg.text : <LookupText text={seg.text} />}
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

      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
        <div className="text-xs sm:text-sm font-extrabold">
          🎯 读懂验证：{lesson.microReading.comprehensionCheck.question}
        </div>
        <div className="space-y-2">
          {shuffledComp.options.map((opt, idx) => {
            const isChosen = choice === idx;
            const isRight = shuffledComp.correctIndex === idx;
            let cls = 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900';
            if (status === 'done') {
              if (isRight) {
                cls =
                  'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold';
              } else if (isChosen) {
                cls = 'border-rose-500 bg-rose-500/15 text-rose-700';
              }
            } else if (status === 'retry' && isChosen) {
              cls = 'border-rose-500 bg-rose-500/15 text-rose-700';
            }

            return (
              <button
                key={`${lesson.lessonId}_comp_${idx}`}
                type="button"
                disabled={status === 'done' || (status === 'retry' && isChosen)}
                onClick={() => handlePickOption(idx)}
                className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {status === 'retry' && (
          <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 font-semibold">
            ⚠️ 再抓住上方高亮的主谓宾核心意思重选一次（暂不揭晓答案）
          </div>
        )}

        {status === 'done' && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs leading-relaxed">
            💡 {lesson.microReading.comprehensionCheck.explanation}
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackStep2}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
        >
          ← 回看音节拆词
        </button>
        <button
          type="button"
          onClick={() => {
            if (status !== 'done') {
              playErrorThud();
              onNotify('请先完成上方的「读懂验证」选择题，再进入第 4 步实战微练');
              return;
            }
            playSuccessDing();
            onStepComplete();
          }}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow-xs"
        >
          进入最后一步：搭梯子实战微练 →
        </button>
      </div>
    </div>
  );
};
