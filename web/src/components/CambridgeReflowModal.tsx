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
  { value: 'plural_omission', label: '听力：答案词听出但漏写复数 (-s/-ies)', isSpellingCard: true },
  { value: 'double_consonant', label: '听力：双写辅音或字母拼写失误', isSpellingCard: true },
  { value: 'listening_wordlimit', label: '听力：未审清 ONE WORD 字数上限多写了冠词', isSpellingCard: true },
  { value: 'listening_distractor', label: '听力：Part 2/3 掉进转折自我修正干扰项', isSpellingCard: true },
  { value: 'tfng_overinference', label: '阅读：把 NOT GIVEN 比较/未提及过度脑补成 FALSE', isSpellingCard: false },
  { value: 'reading_anchor_miss', label: '阅读：长难句同义替换词伙未认出', isSpellingCard: false },
];

export const CambridgeReflowModal: React.FC<CambridgeReflowModalProps> = ({ open, onClose, onSuccess }) => {
  const [sourceBook, setSourceBook] = useState('剑桥雅思 19 · Test 2');
  const [reasonIdx, setReasonIdx] = useState(0);
  const [wordOrPhrase, setWordOrPhrase] = useState('');
  const [zhMeaning, setZhMeaning] = useState('');
  const [contextNote, setContextNote] = useState('');

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWord = wordOrPhrase.trim();
    const cleanZh = zhMeaning.trim();
    if (!cleanWord || !cleanZh) return;

    const selected = REASON_OPTIONS[reasonIdx];
    const wordTokenCount = cleanWord.replace(/^\([^)]+\)\s*/, '').split(/\s+/).length;
    const useSpellInput = selected.isSpellingCard && wordTokenCount <= 2;
    const itemId = `cambridge:${Date.now()}`;

    await addOrGetFsrsCard({
      itemId,
      source: `📓 ${sourceBook} 真题错题回流`,
      snapshot: {
        word: cleanWord.replace(/^\([^)]+\)\s*/, ''),
        cardKind: useSpellInput ? 'listening_spell' : 'reading_synonym',
        prompt: cleanZh,
        answers: [cleanWord],
        zhHint: contextNote.trim() || `来自 ${sourceBook}`,
        clozePattern: useSpellInput ? undefined : buildClozePattern(cleanWord),
        contextSentence: contextNote.trim() || undefined,
        detail: `${sourceBook} · ${selected.label}${contextNote ? ` · ${contextNote}` : ''}`,
      },
    });

    await recordMistakeEvent({
      module: 'cambridge',
      itemId,
      target: cleanWord,
      userInput: '(剑桥模考错题回流)',
      errorTags: [selected.value],
      deviceType: 'desktop-kb',
    });

    await buildOrUpdateDailyPlan();
    setWordOrPhrase('');
    setZhMeaning('');
    setContextNote('');
    onClose();
    onSuccess(`📓 已将「${cleanWord}」生成自包含记忆卡并同步更新今日靶向课表！`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs p-4 flex items-center justify-center">
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl text-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <div className="text-base font-bold">📓 《剑桥雅思 15–19》套题错题 30 秒回流</div>
            <div className="text-slate-500 dark:text-slate-400">
              生成自包含快照卡（防多端未导题包孤儿卡崩溃），并立刻记入错因账本驱动排课
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700"
          >
            关闭 ✕
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">真题来源</label>
            <select
              value={sourceBook}
              onChange={(e) => setSourceBook(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              {[19, 18, 17, 16, 15].flatMap((book) =>
                [1, 2, 3, 4].map((test) => (
                  <option key={`${book}-${test}`} value={`剑桥雅思 ${book} · Test ${test}`}>
                    剑桥雅思 {book} · Test {test}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-1">考场真实死因分类</label>
            <select
              value={reasonIdx}
              onChange={(e) => setReasonIdx(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              {REASON_OPTIONS.map((opt, idx) => (
                <option key={opt.value} value={idx}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block font-semibold mb-1">核心错词或同义替换短语 *</label>
            <input
              type="text"
              required
              value={wordOrPhrase}
              onChange={(e) => setWordOrPhrase(e.target.value)}
              placeholder="如 questionnaire 或 (a) youth hostel"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">词性与中文释义 *</label>
            <input
              type="text"
              required
              value={zhMeaning}
              onChange={(e) => setZhMeaning(e.target.value)}
              placeholder="如 n. 调查问卷"
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-1">微语境线索 / 陷阱备注（选填，将显示在闪卡提示区）</label>
          <input
            type="text"
            value={contextNote}
            onChange={(e) => setContextNote(e.target.value)}
            placeholder="例如：fill in a ________ (空前有冠词 a 填单数，注意双写 nn)"
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
        >
          ➕ 一键转入 FSRS 记忆库并更新靶向课表
        </button>
      </form>
    </div>
  );
};
