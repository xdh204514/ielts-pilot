import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Sparkles } from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { AiEngineBadge } from './AiEngineBadge';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  db,
  hydrateProfileV9Defaults,
  recordMistakeEvent,
} from '../db/db';
import { buildOrUpdateDailyPlan } from '../engine/localPlannerL0';
import { useAiCapabilityStatus } from '../hooks/useAiCapabilityStatus';
import { aiGateway, syncAiGatewayTransportWithAuth } from '../services/aiGateway';
import { getTrackDescriptor } from '../tracks/registry';
import type { BenchmarkTrackId, ErrorTag } from '../types/pack';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('./QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export interface ExamReflowModalProps {
  open: boolean;
  activeTrackId?: BenchmarkTrackId;
  initialMode?: 'single' | 'paste_split';
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

interface ReasonOptionSpec {
  value: ErrorTag;
  label: string;
  isSpellingCard: boolean;
}

interface EditableSplitCard {
  id: string;
  checked: boolean;
  word: string;
  zh: string;
  note: string;
  errorTag: ErrorTag;
  isSpelling: boolean;
}

const TRACK_TABS: ReadonlyArray<{ id: BenchmarkTrackId; label: string; subtitle: string }> = [
  { id: 'ielts', label: '剑桥雅思', subtitle: '剑雅套卷与全真模考错题回流' },
  { id: 'cet4', label: '四级真题', subtitle: 'CET-4 听读选词匹配与段落翻译错题' },
  { id: 'cet6', label: '六级真题', subtitle: 'CET-6 讲座深度阅读与高阶翻译错题' },
  { id: 'general', label: '日常实战', subtitle: '英文会议、职场邮件与外刊阅读积累' },
];

const TRACK_SOURCE_BOOKS: Record<BenchmarkTrackId, readonly string[]> = {
  ielts: ['全真模考套卷 A', '全真模考套卷 B', '全真模考套卷 C', '线下自备套题'],
  cet4: ['四级真题套卷 1', '四级真题套卷 2', '四级冲刺模考', '自备四级笔记'],
  cet6: ['六级真题套卷 1', '六级真题套卷 2', '六级冲刺模考', '自备六级笔记'],
  general: ['英文工作会议', '跨部门邮件/文档', '外刊技术商业长文', '日常沟通实战'],
};

const TRACK_SOURCE_TESTS: Record<BenchmarkTrackId, readonly string[]> = {
  ielts: ['Test 1', 'Test 2', 'Test 3', 'Test 4'],
  cet4: ['第 1 套', '第 2 套', '第 3 套'],
  cet6: ['第 1 套', '第 2 套', '第 3 套'],
  general: ['本周记录', '项目复盘', '高频表达'],
};

const TRACK_REASON_OPTIONS: Record<BenchmarkTrackId, readonly ReasonOptionSpec[]> = {
  ielts: [
    { value: 'plural_omission', label: '听力：听出答案但漏写复数词尾', isSpellingCard: true },
    { value: 'double_consonant', label: '听力：双写字母或拼写细节失误', isSpellingCard: true },
    { value: 'listening_wordlimit', label: '听力：未留意字数上限多写了冠词', isSpellingCard: true },
    { value: 'listening_distractor', label: '听力：掉进转折或自我修正陷阱', isSpellingCard: true },
    { value: 'tfng_overinference', label: '阅读：把“未提及”过度脑补判成“错误”', isSpellingCard: false },
    { value: 'synonym_paraphrase', label: '阅读：同义替换词组没认出来', isSpellingCard: false },
  ],
  cet4: [
    { value: 'cet4:banked_cloze_pos', label: '15选10：词性槽位判断失误', isSpellingCard: false },
    { value: 'cet4:banked_cloze_inflection', label: '15选10：时态分词或词尾变形失误', isSpellingCard: true },
    { value: 'cet4:paragraph_matching', label: '段落匹配：同义改写未定位出', isSpellingCard: false },
    { value: 'cet4:listening_news_keyfact', label: '新闻/对话听力：导语关键细节漏听', isSpellingCard: true },
    { value: 'cet4:translation_double_verb', label: '段落翻译：双谓语或核心句干失误', isSpellingCard: false },
    { value: 'synonym_paraphrase', label: '仔细阅读：核心词伙/同义替换生疏', isSpellingCard: false },
  ],
  cet6: [
    { value: 'cet6:banked_cloze_pos', label: '15选10：高阶词性与搭配槽位误判', isSpellingCard: false },
    { value: 'cet6:paragraph_matching', label: '长篇匹配：跨句高密度改写漏认', isSpellingCard: false },
    { value: 'cet6:academic_reading_logic', label: '深度阅读：学术长难句逻辑误判', isSpellingCard: false },
    { value: 'cet6:lecture_listening_signpost', label: '讲座听力：路标词与转折重点漏捕捉', isSpellingCard: true },
    { value: 'cet6:translation_nonfinite', label: '段落翻译：非谓语或正式语态失误', isSpellingCard: false },
    { value: 'synonym_paraphrase', label: '阅读/写作：高阶学术同义词组生疏', isSpellingCard: false },
  ],
  general: [
    { value: 'general:listening_connected_speech', label: '会议精听：连读弱读或口音漏听', isSpellingCard: true },
    { value: 'general:listening_minimal_pairs', label: '听辨拼写：易混词或关键术语拼错', isSpellingCard: true },
    { value: 'general:reading_paraphrase', label: '外刊阅读：地道商业/技术词伙生疏', isSpellingCard: false },
    { value: 'general:reading_long_clause', label: '文档阅读：长句限定条件拆解失误', isSpellingCard: false },
    { value: 'general:writing_register_tone', label: '职场写作：邮件语域或专业表达欠佳', isSpellingCard: false },
    { value: 'core:valency_collocation', label: '口语汇报：高频动词搭配卡壳', isSpellingCard: false },
  ],
};

function isSpellingErrorTag(tag: ErrorTag, explicitFlag?: boolean): boolean {
  if (explicitFlag) return true;
  return (
    tag === 'plural_omission' ||
    tag === 'double_consonant' ||
    tag === 'silent_letter' ||
    tag === 'vowel_order' ||
    tag === 'listening_wordlimit' ||
    tag === 'listening_distractor' ||
    tag === 'cet4:banked_cloze_inflection' ||
    tag === 'cet4:listening_news_keyfact' ||
    tag === 'cet6:lecture_listening_signpost' ||
    tag === 'general:listening_connected_speech' ||
    tag === 'general:listening_minimal_pairs'
  );
}

async function persistReflowEntry(params: {
  trackId: BenchmarkTrackId;
  fullSource: string;
  rawWord: string;
  rawZh: string;
  rawNote: string;
  errorTag: ErrorTag;
  reasonLabel: string;
  isSpellingCard: boolean;
  seqOffset?: number;
}): Promise<void> {
  const cleanWord = params.rawWord.trim();
  const cleanZh = params.rawZh.trim();
  if (!cleanWord || !cleanZh) return;

  const cleanHeadword = cleanWord.replace(/^\([^)]+\)\s*/, '').trim();
  const wordTokenCount = cleanHeadword.split(/\s+/).filter(Boolean).length;
  const useSpellInput = params.isSpellingCard && wordTokenCount <= 2;
  const isCollocPhrase = !useSpellInput && wordTokenCount > 1;
  const cleanNote = params.rawNote.trim();
  const ts = Date.now() + (params.seqOffset || 0);
  const itemId =
    params.trackId === 'ielts'
      ? `cambridge:${ts}`
      : `cambridge:${params.trackId}:${ts}`;

  // Anti-spoiler invariant (Guardrails §1.1 & §1.3):
  // Personal contextNote is stored strictly on the card BACK (`detail`) and NEVER in `contextSentence` or `frontClozeSentence`!
  await addOrGetFsrsCard({
    itemId,
    source: `真题错题 · ${params.fullSource}`,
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
      detail: `${params.fullSource} · ${params.reasonLabel}${cleanNote ? ` · 备注：${cleanNote}` : ''}`,
    },
  });

  const atomIds = getTrackDescriptor(params.trackId).mapErrorToFoundationAtoms(params.errorTag);
  await recordMistakeEvent({
    trackId: params.trackId,
    module: 'cambridge',
    itemId,
    target: cleanWord,
    userInput: '(模考错题录入)',
    errorTags: [params.errorTag],
    atomIds,
    deviceType: 'desktop-kb',
  });
}

export const ExamReflowModal: React.FC<ExamReflowModalProps> = ({
  open,
  activeTrackId,
  initialMode,
  onClose,
  onSuccess,
}) => {
  const liveProfile = useLiveQuery(() => db.profile.get('singleton'), []);
  const resolvedDefaultTrack: BenchmarkTrackId = useMemo(() => {
    if (activeTrackId) return activeTrackId;
    if (liveProfile) {
      return hydrateProfileV9Defaults(liveProfile).activeTrackId || 'ielts';
    }
    return 'ielts';
  }, [activeTrackId, liveProfile]);

  const [selectedTrackId, setSelectedTrackId] = useState<BenchmarkTrackId>(resolvedDefaultTrack);
  const [entryMode, setEntryMode] = useState<'single' | 'paste_split'>(initialMode ?? 'single');
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const [sourceBook, setSourceBook] = useState<string>(TRACK_SOURCE_BOOKS[resolvedDefaultTrack][0]);
  const [sourceTest, setSourceTest] = useState<string>(TRACK_SOURCE_TESTS[resolvedDefaultTrack][0]);
  const [reasonIdx, setReasonIdx] = useState(0);

  const aiStatus = useAiCapabilityStatus();

  // Single-entry state
  const [wordOrPhrase, setWordOrPhrase] = useState('');
  const [zhMeaning, setZhMeaning] = useState('');
  const [contextNote, setContextNote] = useState('');

  // Paste-split batch state
  const [rawPasteText, setRawPasteText] = useState('');
  const [parsingPaste, setParsingPaste] = useState(false);
  const [splitSourceLabel, setSplitSourceLabel] = useState<string>('');
  const [splitCards, setSplitCards] = useState<EditableSplitCard[]>([]);
  const [savingBatch, setSavingBatch] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSelectedTrackId(resolvedDefaultTrack);
    setEntryMode(initialMode ?? 'single');
    setQuickAuthOpen(false);
    setSourceBook(TRACK_SOURCE_BOOKS[resolvedDefaultTrack][0]);
    setSourceTest(TRACK_SOURCE_TESTS[resolvedDefaultTrack][0]);
    setReasonIdx(0);
  }, [open, resolvedDefaultTrack, initialMode]);

  if (!open) return null;

  const reasonOptions = TRACK_REASON_OPTIONS[selectedTrackId];
  const books = TRACK_SOURCE_BOOKS[selectedTrackId];
  const tests = TRACK_SOURCE_TESTS[selectedTrackId];
  const safeReasonIdx = reasonIdx < reasonOptions.length ? reasonIdx : 0;
  const fullSource = `${sourceBook} · ${sourceTest}`;
  const activeTrackMeta =
    TRACK_TABS.find((t) => t.id === selectedTrackId) || TRACK_TABS[0];

  const handleSwitchTrack = (nextTrack: BenchmarkTrackId) => {
    setSelectedTrackId(nextTrack);
    setSourceBook(TRACK_SOURCE_BOOKS[nextTrack][0]);
    setSourceTest(TRACK_SOURCE_TESTS[nextTrack][0]);
    setReasonIdx(0);
    setSplitCards([]);
    setSplitSourceLabel('');
  };

  const handleSaveSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWord = wordOrPhrase.trim();
    const cleanZh = zhMeaning.trim();
    if (!cleanWord || !cleanZh) return;

    const selected = reasonOptions[safeReasonIdx];
    await persistReflowEntry({
      trackId: selectedTrackId,
      fullSource,
      rawWord: cleanWord,
      rawZh: cleanZh,
      rawNote: contextNote,
      errorTag: selected.value,
      reasonLabel: selected.label,
      isSpellingCard: selected.isSpellingCard,
    });

    await buildOrUpdateDailyPlan();
    setWordOrPhrase('');
    setZhMeaning('');
    setContextNote('');
    onClose();
    onSuccess(`已将「${cleanWord}」收录至复习队列，并已同步回流对应的英语基础薄弱点！`);
  };

  const handleParsePastedNotes = async () => {
    const cleanRaw = rawPasteText.trim();
    if (!cleanRaw) return;
    setParsingPaste(true);
    try {
      const res = await aiGateway.splitExamMistakeNotes({
        trackId: selectedTrackId,
        rawText: cleanRaw,
      });
      setSplitSourceLabel(res.sourceLabel);
      setSplitCards(
        res.cards.map((c, idx) => ({
          id: `split_${Date.now()}_${idx}`,
          checked: true,
          word: c.word,
          zh: c.zh,
          note: c.note,
          errorTag: c.errorTag,
          isSpelling: isSpellingErrorTag(c.errorTag, c.isSpelling),
        }))
      );
    } finally {
      setParsingPaste(false);
    }
  };

  const handleBatchEnroll = async () => {
    const validChecked = splitCards.filter(
      (c) => c.checked && c.word.trim().length > 0 && c.zh.trim().length > 0
    );
    if (validChecked.length === 0) return;

    setSavingBatch(true);
    try {
      for (let i = 0; i < validChecked.length; i++) {
        const card = validChecked[i];
        const matchedOpt = reasonOptions.find((r) => r.value === card.errorTag);
        await persistReflowEntry({
          trackId: selectedTrackId,
          fullSource,
          rawWord: card.word,
          rawZh: card.zh,
          rawNote: card.note,
          errorTag: card.errorTag,
          reasonLabel: matchedOpt ? matchedOpt.label : card.errorTag,
          isSpellingCard: isSpellingErrorTag(card.errorTag, card.isSpelling),
          seqOffset: i,
        });
      }
      await buildOrUpdateDailyPlan();
      setRawPasteText('');
      setSplitCards([]);
      setSplitSourceLabel('');
      onClose();
      onSuccess(
        `已批量拆解并收录 ${validChecked.length} 张错题卡片至 FSRS 复习队列，错因已自动回流基础工坊！`
      );
    } finally {
      setSavingBatch(false);
    }
  };

  return (
    <div
      data-exam-reflow-modal={selectedTrackId}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs p-4 flex items-center justify-center overflow-y-auto animate-fade-up"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl text-xs my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3.5">
          <div>
            <div className="text-base font-bold">📓 真题与实战错题跨标尺回流录入</div>
            <div className="text-slate-500 dark:text-slate-400 mt-0.5">
              {activeTrackMeta.subtitle} · 自动建立 FSRS 卡片并联动英语基础补洞
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭错题录入弹窗"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold"
          >
            ✕
          </button>
        </div>

        {/* 4-Track Switcher + Single / Paste-Split Mode Toggle */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
              {TRACK_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-reflow-track-btn={t.id}
                  onClick={() => handleSwitchTrack(t.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition ${
                    selectedTrackId === t.id
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
              <button
                type="button"
                data-reflow-mode-tab="single"
                onClick={() => setEntryMode('single')}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  entryMode === 'single'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                单条快速录入
              </button>
              <button
                type="button"
                data-reflow-mode-tab="paste_split"
                onClick={() => setEntryMode('paste_split')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                  entryMode === 'paste_split'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 stroke-[1.85] shrink-0" aria-hidden="true" />
                <span>粘贴笔记自动拆卡</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                    entryMode === 'paste_split'
                      ? 'bg-white/20 text-white'
                      : 'bg-indigo-600 text-white'
                  }`}
                >
                  推荐
                </span>
              </button>
            </div>
          </div>

          {entryMode === 'single' && (
            <div className="px-3 py-2 rounded-xl bg-indigo-500/8 dark:bg-indigo-950/30 border border-indigo-500/25 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-800 dark:text-indigo-200">
                <Sparkles className="w-3.5 h-3.5 stroke-[1.85] shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>粘贴整段错题笔记自动拆卡 · 推荐（官方 AI / 离线秒拆双引擎）</span>
              </span>
              <button
                type="button"
                onClick={() => setEntryMode('paste_split')}
                className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
              >
                切换至批量拆卡 →
              </button>
            </div>
          )}
        </div>

        {/* Source Book & Session Picker */}
        <div className="space-y-2">
          <div className="font-semibold text-slate-700 dark:text-slate-300">选择来源套卷与场次</div>
          <div className="flex flex-wrap gap-1.5">
            {books.map((b) => (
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
            {tests.map((t) => (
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

        {entryMode === 'single' ? (
          <form onSubmit={handleSaveSingle} className="space-y-4">
            <div className="space-y-2">
              <div className="font-semibold text-slate-700 dark:text-slate-300">失分原因归类</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {reasonOptions.map((opt, idx) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setReasonIdx(idx)}
                    className={`p-2.5 rounded-xl border text-left font-medium transition ${
                      safeReasonIdx === idx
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
                  placeholder="如 questionnaire 或 take into account"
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
              <label className="block font-semibold mb-1">背面防错提醒（选填 · 仅翻面后可见，防正面透题）</label>
              <input
                type="text"
                value={contextNote}
                onChange={(e) => setContextNote(e.target.value)}
                placeholder="例如：注意双写 nn / 原文与 consider 同义替换"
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
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  粘贴整段错题笔记自动拆卡 · 推荐（官方 AI / 离线秒拆双引擎）
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <AiEngineBadge
                    status={aiStatus}
                    onClickUnlock={() => setQuickAuthOpen(true)}
                  />
                  {splitSourceLabel && (
                    <span
                      data-reflow-split-source="true"
                      className="px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-mono text-[11px] font-bold"
                    >
                      解析源：{splitSourceLabel}
                    </span>
                  )}
                </div>
              </div>
              <textarea
                rows={5}
                data-reflow-paste-input="true"
                value={rawPasteText}
                onChange={(e) => setRawPasteText(e.target.value)}
                placeholder={
                  '每行一条，支持常见笔记格式，例如：\n1. deteriorate - v. 恶化；变坏 (阅读同义替换)\n2. take into account | 考虑到；顾及 | 与 consider 改写\n3. questionnaire: n. 调查问卷 [拼写双写nn]'
                }
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs leading-relaxed"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  data-reflow-parse-btn="true"
                  disabled={parsingPaste || !rawPasteText.trim()}
                  onClick={() => void handleParsePastedNotes()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50 transition"
                >
                  {parsingPaste ? '正在拆解错题卡片...' : '✨ 智能拆解预览卡片'}
                </button>
              </div>
            </div>

            {splitCards.length > 0 && (
              <div
                data-reflow-split-preview="true"
                className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-3"
              >
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 font-bold">
                  <span>
                    已提取 {splitCards.length} 条卡片（已勾选{' '}
                    {splitCards.filter((c) => c.checked).length} 条 · 备注仅写入卡片背面防透题）
                  </span>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {splitCards.map((card, idx) => {
                    const hasTagInTrack = reasonOptions.some((r) => r.value === card.errorTag);
                    return (
                      <div
                        key={card.id}
                        data-split-card-row={idx}
                        className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 space-y-2"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="checkbox"
                            data-split-card-check={idx}
                            checked={card.checked}
                            onChange={(e) =>
                              setSplitCards((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, checked: e.target.checked } : it
                                )
                              )
                            }
                            className="w-4 h-4 accent-blue-600"
                          />
                          <input
                            type="text"
                            data-split-card-word={idx}
                            value={card.word}
                            onChange={(e) =>
                              setSplitCards((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, word: e.target.value } : it
                                )
                              )
                            }
                            placeholder="英文词或词组"
                            className="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold"
                          />
                          <input
                            type="text"
                            data-split-card-zh={idx}
                            value={card.zh}
                            onChange={(e) =>
                              setSplitCards((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, zh: e.target.value } : it
                                )
                              )
                            }
                            placeholder="中文释义"
                            className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6">
                          <select
                            data-split-card-tag={idx}
                            value={card.errorTag}
                            onChange={(e) => {
                              const nextTag = e.target.value as ErrorTag;
                              const matched = reasonOptions.find((r) => r.value === nextTag);
                              setSplitCards((prev) =>
                                prev.map((it, i) =>
                                  i === idx
                                    ? {
                                        ...it,
                                        errorTag: nextTag,
                                        isSpelling: matched
                                          ? matched.isSpellingCard
                                          : isSpellingErrorTag(nextTag),
                                      }
                                    : it
                                )
                              );
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                          >
                            {reasonOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label} ({opt.value})
                              </option>
                            ))}
                            {!hasTagInTrack && (
                              <option value={card.errorTag}>自动识别 ({card.errorTag})</option>
                            )}
                          </select>

                          <input
                            type="text"
                            data-split-card-note={idx}
                            value={card.note}
                            onChange={(e) =>
                              setSplitCards((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, note: e.target.value } : it
                                )
                              )
                            }
                            placeholder="背面防错备注（选填）"
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-batch-enroll-reflow="true"
                  disabled={
                    savingBatch ||
                    !splitCards.some(
                      (c) => c.checked && c.word.trim().length > 0 && c.zh.trim().length > 0
                    )
                  }
                  onClick={() => void handleBatchEnroll()}
                  className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm disabled:opacity-50 transition"
                >
                  {savingBatch
                    ? '正在批量入库并回流错因...'
                    : `一键收录已勾选的 ${
                        splitCards.filter((c) => c.checked && c.word.trim() && c.zh.trim()).length
                      } 张卡片并联动补洞`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {quickAuthOpen && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onAuthenticated={() => {
              syncAiGatewayTransportWithAuth();
            }}
            contextHint="登录后粘贴任意非格式化的真题总结或错题段落，即可调用官方 gemini-3-flash 自动识别错因并批量拆卡。"
          />
        </Suspense>
      )}
    </div>
  );
};
