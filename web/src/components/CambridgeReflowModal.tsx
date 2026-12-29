import React, { useState } from 'react';
import { addOrGetFsrsCard, buildClozePattern, recordMistakeEvent } from '../db/db';
import { buildOrUpdateDailyPlan } from '../engine/localPlannerL0';
import type { ErrorTag } from '../types/pack';

interface CambridgeReflowModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

const REASON_OPTIONS: Array<{ value: ErrorTag; label: string; isSpellingCard: boolean }> = [
  { value: 'plural_omission', label: '听力：听出答案但漏写复数词尾', isSpellingCard: true },
  { value: 'double_consonant', label: '听力：双写字母或拼写细节失误', isSpellingCard: true },
  { value: 'listening_wordlimit', label: '听力：未留意字数上限多写了冠词', isSpellingCard: true },
  { value: 'listening_distractor', label: '听力：掉进转折或自我修正陷阱', isSpellingCard: true },
  { value: 'tfng_overinference', label: '阅读：把“未提及”过度脑补判成“错误”', isSpellingCard: false },
  { value: 'synonym_paraphrase', label: '阅读：同义替换词组没认出来', isSpellingCard: false },
];

export const CambridgeReflowModal: React.FC<CambridgeReflowModalProps> = ({ open, onClose, onSuccess }) => {
  const [sourceBook, setSourceBook] = useState('全真模考套卷 A');
  const [sourceTest, setSourceTest] = useState('Test 1');
  const [reasonIdx, setReasonIdx] = useState(0);
  const [wordOrPhrase, setWordOrPhrase] = useState('');
  const [zhMeaning, setZhMeaning] = useState('');
  const [contextNote, setContextNote] = useState('');

  if (!open) return null;

  const fullSource = `${sourceBook} · ${sourceTest}`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWord = wordOrPhrase.trim();
    const cleanZh = zhMeaning.trim();
    if (!cleanWord || !cleanZh) return;

    const selected = REASON_OPTIONS[reasonIdx];
    const cleanHeadword = cleanWord.replace(/^\([^)]+\)\s*/, '').trim();
    const wordTokenCount = cleanHeadword.split(/\s+/).filter(Boolean).length;
    const useSpellInput = selected.isSpellingCard && wordTokenCount <= 2;
    const isCollocPhrase = !useSpellInput && wordTokenCount > 1;
    const cleanNote = contextNote.trim();
    const itemId = `cambridge:${Date.now()}`;

    await addOrGetFsrsCard({
      itemId,
      source: `真题错题 · ${fullSource}`,
      cardType: useSpellInput ? 'spell' : isCollocPhrase ? 'colloc' : 'vocab',
      matchByWord: false,
      snapshot: {
        word: cleanHeadword,
        cardKind: useSpellInput
          ? 'listening_spell'
          : isCollocPhrase
            ? 'writing_collocation'
            : 'reading_synonym',
        prompt: cleanZh,
        answers: [cleanWord],
        clozePattern: useSpellInput ? undefined : buildClozePattern(cleanWord),
        detail: `${fullSource} · ${selected.label}${cleanNote ? ` · 备注：${cleanNote}` : ''}`,
      },
    });

    await recordMistakeEvent({
      module: 'cambridge',
      itemId,
      target: cleanWord,
      userInput: '(模考错题录入)',
      errorTags: [selected.value],
      deviceType: 'desktop-kb',
    });

    await buildOrUpdateDailyPlan();
    setWordOrPhrase('');
    setZhMeaning('');
    setContextNote('');
    onClose();
    onSuccess(`已将「${cleanWord}」收录至复习队列，并已同步调整你的专项练习重点！`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs p-4 flex items-center justify-center animate-fade-up">
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3.5">
          <div>
            <div className="text-base font-bold">📓 录入全真限时模考错题</div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">
              线下做完套题后花 30 秒记下失分点，系统将按遗忘曲线自动安排复习
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold"
          >
            ✕
          </button>
        </div>

        {/* Pill Book & Test Picker (Zero ugly <select>!) */}
        <div className="space-y-2">
          <div className="font-semibold text-slate-700 dark:text-slate-300">选择模考套卷与场次</div>
          <div className="flex flex-wrap gap-1.5">
            {['全真模考套卷 A', '全真模考套卷 B', '全真模考套卷 C', '线下自备套题'].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSourceBook(b)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition ${
                  sourceBook === b
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {b}
              </button>
            ))}
            <span className="mx-1 self-center text-slate-300">|</span>
            {['Test 1', 'Test 2', 'Test 3', 'Test 4'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSourceTest(t)}
                className={`px-2.5 py-1.5 rounded-xl font-semibold transition ${
                  sourceTest === t
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Mistake Reason Cards */}
        <div className="space-y-2">
          <div className="font-semibold text-slate-700 dark:text-slate-300">失分原因归类</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {REASON_OPTIONS.map((opt, idx) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setReasonIdx(idx)}
                className={`p-2.5 rounded-xl border text-left font-medium transition ${
                  reasonIdx === idx
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">错词或同义替换词组 *</label>
            <input
              type="text"
              required
              value={wordOrPhrase}
              onChange={(e) => setWordOrPhrase(e.target.value)}
              placeholder="如 questionnaire 或 deteriorate"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">中文词义 *</label>
            <input
              type="text"
              required
              value={zhMeaning}
              onChange={(e) => setZhMeaning(e.target.value)}
              placeholder="如 n. 调查问卷"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">原文语境或防错提醒（选填）</label>
          <input
            type="text"
            value={contextNote}
            onChange={(e) => setContextNote(e.target.value)}
            placeholder="例如：fill in a ________ (注意空前有冠词 a 用单数，双写 nn)"
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition"
        >
          收入错题记忆库
        </button>
      </form>
    </div>
  );
};
