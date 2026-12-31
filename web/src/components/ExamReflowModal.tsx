import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookMarked, Sparkles, X } from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { AiEngineBadge } from './AiEngineBadge';
import { FluidModalShell, useLazyModalMount } from './FluidMotion';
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
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);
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
    <FluidModalShell
      open={open}
      onClose={onClose}
      ariaLabel="真题与实战错题跨标尺回流录入"
      backdropClassName="bg-zinc-950/60 backdrop-blur-xs"
      panelClassName="bg-[var(--surface-popover)] border border-[var(--border-strong)] rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-[var(--shadow-popover)] text-xs sm:text-sm text-[var(--ink-primary)] my-auto max-h-[92dvh] overflow-y-auto overscroll-contain"
      dataAttrs={{ 'data-exam-reflow-modal': selectedTrackId }}
    >
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <div>
            <div className="text-base sm:text-lg font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
              <BookMarked
                className="w-4 h-4 stroke-[1.75] shrink-0 text-[var(--brand-text)]"
                aria-hidden="true"
              />
              <span>真题与实战错题跨标尺回流录入</span>
            </div>
            <div className="text-xs text-[var(--ink-secondary)] mt-1">
              {activeTrackMeta.subtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭错题录入弹窗"
            title="关闭错题录入弹窗"
            className="w-9 h-9 rounded-[10px] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] flex items-center justify-center shrink-0 transition"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>

        {/* 4-Track Switcher + Single / Paste-Split Mode Toggle */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-[10px] bg-[var(--surface-inset)] p-1 gap-1 text-xs">
              {TRACK_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  data-reflow-track-btn={t.id}
                  onClick={() => handleSwitchTrack(t.id)}
                  className={`px-3 py-1.5 rounded-md font-medium transition ${
                    selectedTrackId === t.id
                      ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 gap-1 text-xs">
              <button
                type="button"
                data-reflow-mode-tab="single"
                onClick={() => setEntryMode('single')}
                className={`px-3 py-1.5 rounded-md font-medium transition ${
                  entryMode === 'single'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                单条快速录入
              </button>
              <button
                type="button"
                data-reflow-mode-tab="paste_split"
                onClick={() => setEntryMode('paste_split')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition ${
                  entryMode === 'paste_split'
                    ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>粘贴笔记自动拆卡</span>
              </button>
            </div>
          </div>

          {entryMode === 'single' && (
            <div className="border-l-2 border-[var(--ai-accent)] pl-3.5 py-1 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
                <Sparkles
                  className="w-3.5 h-3.5 stroke-[1.75] shrink-0 text-[var(--ai-accent)]"
                  aria-hidden="true"
                />
                <span>粘贴整段错题笔记自动拆卡（官方 AI / 离线秒拆双引擎）</span>
              </span>
              <button
                type="button"
                onClick={() => setEntryMode('paste_split')}
                className="font-medium text-[var(--brand-text)] hover:underline shrink-0"
              >
                切换至批量拆卡 →
              </button>
            </div>
          )}
        </div>

        {/* Source Book & Session Picker */}
        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2 text-xs">
          <div className="font-semibold text-[var(--ink-secondary)]">选择来源套卷与场次</div>
          <div className="flex flex-wrap gap-1.5">
            {books.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSourceBook(b)}
                className={`px-2.5 py-1.5 rounded-md font-medium transition ${
                  sourceBook === b
                    ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)] ring-1 ring-inset ring-[var(--brand-primary)]/30'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {b}
              </button>
            ))}
            <span className="mx-1 self-center text-[var(--border-strong)]">|</span>
            {tests.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSourceTest(t)}
                className={`px-2.5 py-1.5 rounded-md font-medium transition ${
                  sourceTest === t
                    ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)] ring-1 ring-inset ring-[var(--brand-primary)]/30'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {entryMode === 'single' ? (
          <form
            onSubmit={handleSaveSingle}
            className="pt-4 border-t border-[var(--border-hairline)] space-y-4"
          >
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--ink-secondary)]">失分原因归类</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {reasonOptions.map((opt, idx) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setReasonIdx(idx)}
                    className={`min-h-[44px] px-3 py-2.5 rounded-[10px] border text-left text-xs sm:text-[13px] font-medium transition flex items-center ${
                      safeReasonIdx === idx
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-secondary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  错词或同义替换词组 *
                </label>
                <input
                  type="text"
                  required
                  value={wordOrPhrase}
                  onChange={(e) => setWordOrPhrase(e.target.value)}
                  placeholder="如 questionnaire 或 take into account"
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                  中文词义 *
                </label>
                <input
                  type="text"
                  required
                  value={zhMeaning}
                  onChange={(e) => setZhMeaning(e.target.value)}
                  placeholder="如 n. 调查问卷"
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1.5">
                背面防错提醒（选填 · 仅翻面后可见，防正面透题）
              </label>
              <input
                type="text"
                value={contextNote}
                onChange={(e) => setContextNote(e.target.value)}
                placeholder="例如：注意双写 nn / 原文与 consider 同义替换"
                className="w-full min-h-[44px] px-3 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] py-3 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
            >
              收入错题记忆库
            </button>
          </form>
        ) : (
          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[var(--ink-secondary)]">
                  粘贴整段错题笔记自动拆卡（官方 AI / 离线秒拆双引擎）
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <AiEngineBadge
                    status={aiStatus}
                    onClickUnlock={() => setQuickAuthOpen(true)}
                  />
                  {splitSourceLabel && (
                    <span
                      data-reflow-split-source="true"
                      className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs font-medium"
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
                className="w-full p-3.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  data-reflow-parse-btn="true"
                  disabled={parsingPaste || !rawPasteText.trim()}
                  onClick={() => void handleParsePastedNotes()}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-50 transition"
                >
                  <Sparkles className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                  <span>{parsingPaste ? '正在拆解错题卡片...' : '智能拆解预览卡片'}</span>
                </button>
              </div>
            </div>

            {splitCards.length > 0 && (
              <div
                data-reflow-split-preview="true"
                className="space-y-3 border-t border-[var(--border-hairline)] pt-4"
              >
                <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)] font-semibold">
                  <span>
                    已提取 {splitCards.length} 条卡片（已勾选{' '}
                    {splitCards.filter((c) => c.checked).length} 条 · 备注仅写入卡片背面防透题）
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] max-h-72 overflow-y-auto pr-1">
                  {splitCards.map((card, idx) => {
                    const hasTagInTrack = reasonOptions.some((r) => r.value === card.errorTag);
                    return (
                      <div
                        key={card.id}
                        data-split-card-row={idx}
                        className="py-3 space-y-2"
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
                            className="w-4 h-4 accent-[#1E3A5F]"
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
                            className="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus:border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-sm font-medium text-[var(--ink-primary)]"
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
                            className="flex-1 min-w-[120px] px-2.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus:border-[var(--border-strong)] bg-[var(--surface-card)] text-sm text-[var(--ink-primary)]"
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
                            className="px-2.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus:border-[var(--border-strong)] bg-[var(--surface-card)] text-xs text-[var(--ink-primary)]"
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
                            className="px-2.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus:border-[var(--border-strong)] bg-[var(--surface-card)] text-xs text-[var(--ink-primary)]"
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
                  className="w-full min-h-[44px] py-3 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium disabled:opacity-50 transition"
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

      {quickAuthMounted && (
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
    </FluidModalShell>
  );
};
