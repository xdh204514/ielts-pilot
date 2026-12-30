import React, { Suspense, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ChevronDown,
  ChevronUp,
  Cloud,
  Copy,
  HelpCircle,
  MessageCircleQuestion,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { db, hydrateProfileV9Defaults } from '../db/db';
import { AiEngineBadge } from './AiEngineBadge';
import { LookupText } from './LookupText';
import { playPronunciation } from '../engine/audioEngine';
import { useAiCapabilityStatus } from '../hooks/useAiCapabilityStatus';
import {
  aiGateway,
  buildTutorClipboardPromptForGateway,
  getAiGatewayVaultStatus,
  syncAiGatewayTransportWithAuth,
  TutorFallbackRequiredError,
  type AiContextualTutorRequest,
} from '../services/aiGateway';
import type { BaseCefrLevel, BenchmarkTrackId } from '../types/pack';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('./QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export type ContextualTutorScene =
  | 'clinic_diagram'
  | 'clinic_wrong'
  | 'sentences_revealed'
  | 'ielts_review'
  | 'guide_card'
  | 'byoc_syntax';

export interface StaticTutorGuide {
  plainAnalogy?: string;
  stepByStep?: string[];
  audioCompare?: {
    labelLeft: string;
    sayLeft: string;
    speedLeft?: number;
    labelRight: string;
    sayRight: string;
    speedRight?: number;
  };
  commonQuestions?: Array<{ q: string; a: string }>;
}

export interface ContextualTutorDrawerProps {
  /** Strictly allowed understanding / post-reveal nodes per V8 ADR-11 */
  scene: ContextualTutorScene;
  /** Unique ID for the active card/question; changing it destroys ephemeral turns & closes drawer */
  contextId: string;
  title: string;
  content: string;
  exampleSentence?: string;
  userAnswer?: string;
  officialExplanation?: string;
  staticGuide?: StaticTutorGuide;
  triggerLabel?: string;
  /** Optional explicit dual-axis overrides (defaults to live hydrated user profile) */
  baseCefr?: BaseCefrLevel;
  trackId?: BenchmarkTrackId;
  /** Bounded follow-up limit (V8 ADR-11: strictly 1~2 turns, ephemeral, zero chat persistence) */
  maxTurns?: number;
  onNotify: (msg: string) => void;
}

interface EphemeralTurn {
  question: string;
  answer: string;
  source: string;
}

type TutorFallbackState =
  | null
  | { kind: 'api_error'; message: string }
  | { kind: 'vault_locked' }
  | { kind: 'unconfigured' };

const SCENE_QUICK_FOLLOWUPS: Record<ContextualTutorScene, readonly string[]> = {
  clinic_diagram: [
    '再换一种更直白的说法给我讲一遍',
    '用简单日常词再举 2 个正反对比小例子',
    '做这类题最容易错在哪一步？',
  ],
  clinic_wrong: [
    '为什么我这个答案不对？帮我点出最关键的错因',
    '再给 1 组同类型正反对比帮我彻底记住',
  ],
  sentences_revealed: [
    '这句话真正的主谓宾骨架是哪几个词？',
    '修饰成分为什么可以放进括号先跳过？',
  ],
  ielts_review: [
    '这道题的同义替换或干扰陷阱具体藏在哪一句？',
    '下次遇到同类题干怎么 3 秒识别避坑？',
  ],
  guide_card: [
    '再换一种更直白的说法给我讲一遍',
    '考场上遇到这个题型怎么第一时间下手？',
  ],
  byoc_syntax: [
    '帮我拆出这句长难句的主干与从句层级',
    '句中哪个核心搭配最值得收录到词卡？',
  ],
};

/**
 * V8.0 Controlled Contextual Micro-Tutor Drawer (ADR-11):
 * - NEVER a persistent global chatbot; mounted ONLY at understanding / post-reveal nodes.
 * - Static common-sticking-point Q&A first -> 1~2 bounded grounded turns (<=180 chars).
 * - Ephemeral in-memory state: resets & destroys completely whenever `contextId` changes.
 * - Zero-billing 3-tier fallback: BYOK -> 0-cost Edge `/api/tutor` -> one-click clipboard copy.
 */
export const ContextualTutorDrawer: React.FC<ContextualTutorDrawerProps> = ({
  scene,
  contextId,
  title,
  content,
  exampleSentence,
  userAnswer,
  officialExplanation,
  staticGuide,
  triggerLabel,
  baseCefr: explicitBaseCefr,
  trackId: explicitTrackId,
  maxTurns = 2,
  onNotify,
}) => {
  const rawProfile = useLiveQuery(() => db.profile.get('singleton'), []);
  const hydratedProfile = hydrateProfileV9Defaults(rawProfile);
  const effectiveBaseCefr: BaseCefrLevel = explicitBaseCefr || hydratedProfile.baseCefr || 'B1';
  const effectiveTrackId: BenchmarkTrackId =
    explicitTrackId || hydratedProfile.activeTrackId || 'ielts';

  const safeMaxTurns = Math.max(1, Math.min(2, maxTurns));
  const [open, setOpen] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [turns, setTurns] = useState<EphemeralTurn[]>([]);
  const [fallbackState, setFallbackState] = useState<TutorFallbackState>(null);
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);

  const aiStatus = useAiCapabilityStatus();

  // Destroy ephemeral conversation & collapse drawer immediately on item/context switch
  useEffect(() => {
    setOpen(false);
    setQuestionInput('');
    setAsking(false);
    setTurns([]);
    setFallbackState(null);
    setQuickAuthOpen(false);
  }, [contextId]);

  const turnsRemaining = Math.max(0, safeMaxTurns - turns.length);
  const quickPresets = SCENE_QUICK_FOLLOWUPS[scene] || SCENE_QUICK_FOLLOWUPS.clinic_diagram;

  const buildGatewayRequest = (question: string): AiContextualTutorRequest => ({
    scene,
    baseCefr: effectiveBaseCefr,
    trackId: effectiveTrackId,
    questionStem: title,
    passageOrTranscript: exampleSentence ? `${content}\n示例原句：${exampleSentence}` : content,
    userWrongAnswer: userAnswer,
    officialExplanation: officialExplanation || content,
    plainAnalogy: staticGuide?.plainAnalogy,
    stepByStep: staticGuide?.stepByStep,
    priorTurn:
      turns.length > 0
        ? { q: turns[turns.length - 1].question, a: turns[turns.length - 1].answer }
        : undefined,
    userFollowupQuestion: question,
  });

  const handleAsk = async (qText: string) => {
    const cleanQ = qText.trim();
    if (!cleanQ || asking || turnsRemaining <= 0) return;
    setQuestionInput(cleanQ);
    setAsking(true);
    setFallbackState(null);
    try {
      const res = await aiGateway.askContextualTutor(buildGatewayRequest(cleanQ));
      setTurns((prev) => [
        ...prev.slice(0, safeMaxTurns - 1),
        { question: cleanQ, answer: res.answer, source: res.sourceLabel },
      ]);
      setQuestionInput('');
    } catch (err) {
      if (err instanceof TutorFallbackRequiredError) {
        if (err.kind === 'api_error') {
          setFallbackState({
            kind: 'api_error',
            message: err.message || '直连模型请求异常，请检查网络或配置后重试',
          });
        } else if (err.kind === 'vault_locked') {
          setFallbackState({ kind: 'vault_locked' });
        } else {
          setFallbackState({ kind: 'unconfigured' });
        }
      } else {
        const errMsg = err instanceof Error ? err.message : String(err);
        const vault = getAiGatewayVaultStatus();
        if (vault.byokConfigured && vault.sessionUnlocked && errMsg !== 'TUTOR_FALLBACK_COPY') {
          setFallbackState({
            kind: 'api_error',
            message: errMsg || '直连模型请求异常，请检查网络或配置后重试',
          });
        } else if (vault.vaultEncrypted && !vault.sessionUnlocked) {
          setFallbackState({ kind: 'vault_locked' });
        } else {
          setFallbackState({ kind: 'unconfigured' });
        }
      }
    } finally {
      setAsking(false);
    }
  };

  const handleCopyForExternalAi = async () => {
    const q = questionInput.trim() || '请结合当前要点与错因按意群分块帮我讲清楚';
    const prompt = buildTutorClipboardPromptForGateway(buildGatewayRequest(q));
    await navigator.clipboard.writeText(prompt);
    onNotify('已复制当前上下文与疑问！可直接粘贴给豆包 / Kimi / DeepSeek / 通义千问获取解答');
  };

  const closedLabel = triggerLabel || (scene === 'clinic_wrong' || scene === 'ielts_review'
    ? '没看懂解析？点开 AI 讲解'
    : '没太看懂？点我看详细讲解');

  return (
    <div className="space-y-2.5" data-contextual-tutor={scene}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition ${
            open
              ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-500/40'
              : 'bg-amber-500/10 hover:bg-amber-500/18 text-amber-800 dark:text-amber-300 border border-amber-500/25'
          }`}
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          <span>{open ? '收起 AI 讲解' : closedLabel}</span>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <span className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500">
          点任意英文单词可即刻查词听发音
        </span>
      </div>

      {open && (
        <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/35 bg-amber-50/45 dark:bg-amber-950/15 space-y-4 text-xs sm:text-sm animate-fade-up">
          {/* 1. Static Common Sticking-Point Breakdown (Zero Latency, Zero Tokens) */}
          {staticGuide && (
            <>
              {staticGuide.plainAnalogy && (
                <div className="space-y-1.5">
                  <div className="font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>说人话打个比方</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    <LookupText text={staticGuide.plainAnalogy} />
                  </p>
                </div>
              )}

              {staticGuide.stepByStep && staticGuide.stepByStep.length > 0 && (
                <div className="space-y-2">
                  <div className="font-extrabold text-slate-800 dark:text-slate-100">
                    分步揉碎了看
                  </div>
                  <div className="space-y-2">
                    {staticGuide.stepByStep.map((st, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-amber-500/20 flex items-start gap-2.5 leading-relaxed"
                      >
                        <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-200 font-mono text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="text-slate-700 dark:text-slate-200">
                          <LookupText text={st} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {staticGuide.audioCompare && (
                <div className="space-y-2">
                  <div className="font-extrabold text-slate-800 dark:text-slate-100">
                    耳朵听一听正反对比（点按钮直接发声）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({
                          text: staticGuide.audioCompare!.sayLeft,
                          rate: staticGuide.audioCompare!.speedLeft ?? 0.8,
                          accent: 'en-GB',
                        })
                      }
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-1 transition group"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 group-hover:text-blue-600">
                        <span>{staticGuide.audioCompare.labelLeft}</span>
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <div className="font-serif font-semibold text-slate-800 dark:text-slate-100">
                        {staticGuide.audioCompare.sayLeft}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({
                          text: staticGuide.audioCompare!.sayRight,
                          rate: staticGuide.audioCompare!.speedRight ?? 1.0,
                          accent: 'en-GB',
                        })
                      }
                      className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-500/8 hover:border-emerald-500 text-left space-y-1 transition group"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <span>{staticGuide.audioCompare.labelRight}</span>
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <div className="font-serif font-semibold text-slate-900 dark:text-white">
                        {staticGuide.audioCompare.sayRight}
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {staticGuide.commonQuestions && staticGuide.commonQuestions.length > 0 && (
                <div className="space-y-2">
                  <div className="font-extrabold text-slate-800 dark:text-slate-100">
                    最常卡壳的追问
                  </div>
                  <div className="space-y-2">
                    {staticGuide.commonQuestions.map((qa, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 space-y-1 leading-relaxed"
                      >
                        <div className="font-bold text-slate-900 dark:text-white">
                          问：{qa.q}
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">
                          答：<LookupText text={qa.a} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 2. Bounded Ephemeral Grounded Follow-up (Max 1~2 turns, destroyed on contextId change) */}
          <div className="pt-3 border-t border-amber-500/20 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                  <MessageCircleQuestion className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    针对当前要点追问助教（剩 {turnsRemaining} / {safeMaxTurns} 轮，切题即销毁）
                  </span>
                </span>
                <AiEngineBadge
                  status={aiStatus}
                  compact
                  onClickUnlock={() => setQuickAuthOpen(true)}
                />
              </div>
              <button
                type="button"
                onClick={() => void handleCopyForExternalAi()}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制上下文去外部 AI 问</span>
              </button>
            </div>

            {turns.length > 0 && (
              <div className="space-y-2">
                {turns.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-500/30 space-y-1.5 leading-relaxed animate-fade-up"
                  >
                    <div className="flex items-center justify-between text-[11px] text-blue-600 dark:text-blue-400 font-bold">
                      <span>第 {idx + 1} 轮追问：{t.question}</span>
                      <span>{t.source}</span>
                    </div>
                    <div className="text-slate-800 dark:text-slate-100 whitespace-pre-line">
                      <LookupText text={t.answer} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {turnsRemaining > 0 ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {quickPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={asking}
                      onClick={() => void handleAsk(preset)}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-medium text-slate-700 dark:text-slate-300 transition"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={questionInput}
                    onChange={(e) => setQuestionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleAsk(questionInput);
                      }
                    }}
                    placeholder="输入你没看懂的词、句子或错因，回车获取 ≤180 字白话直答..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    disabled={asking || !questionInput.trim()}
                    onClick={() => void handleAsk(questionInput)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{asking ? '思考中...' : '提问'}</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="p-3 rounded-xl bg-white/85 dark:bg-slate-900/85 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span>
                  本节点已完成 {safeMaxTurns} 轮有界追问（防依赖 AI 拐杖）。建议回到当前练习巩固，或复制上下文到外部深聊：
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyForExternalAi()}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold shrink-0"
                >
                  一键复制上下文
                </button>
              </div>
            )}

            {fallbackState?.kind === 'api_error' && (
              <div
                role="alert"
                data-tutor-error="api_error"
                className="p-3 rounded-xl bg-rose-50/90 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800/70 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 text-rose-900 dark:text-rose-200">
                  <div className="font-bold">
                    直连个人模型调用失败：{fallbackState.message}
                  </div>
                  <div className="text-rose-700 dark:text-rose-300">
                    可检查「系统设置 → 个人大模型 API 密钥配置」中的密钥额度、模型名或网络连接，或先一键复制上下文去外部 AI 应急解答：
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyForExternalAi()}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold shrink-0"
                >
                  一键复制讲义与问题
                </button>
              </div>
            )}

            {fallbackState?.kind === 'vault_locked' && (
              <div
                data-tutor-error="vault_locked"
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700/70 space-y-2.5 text-xs"
              >
                <p className="text-slate-700 dark:text-slate-200 leading-5">
                  检测到已保存口令加密 API Key，但本次会话尚未解锁（可前往「我的 → 云端与 AI」输入会话口令解锁），也可直接原页登录云账号免 Key 使用官方助教：
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuickAuthOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
                  >
                    <Cloud className="w-3.5 h-3.5 stroke-[1.85]" aria-hidden="true" />
                    <span>10 秒登录云账号 · 免 Key 直享官方助教</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyForExternalAi()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 font-semibold"
                  >
                    <Copy className="w-3.5 h-3.5 stroke-[1.85]" aria-hidden="true" />
                    <span>一键复制讲义与问题去外部 AI</span>
                  </button>
                </div>
              </div>
            )}

            {fallbackState?.kind === 'unconfigured' && (
              <div
                data-tutor-error="unconfigured"
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-500/25 space-y-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-tutor-quick-login-btn="true"
                    onClick={() => setQuickAuthOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors shadow-2xs"
                  >
                    <Cloud className="w-4 h-4 stroke-[1.85] shrink-0" aria-hidden="true" />
                    <span>10 秒登录云账号 · 免 Key 直享官方助教</span>
                  </button>
                  <button
                    type="button"
                    data-tutor-copy-external-btn="true"
                    onClick={() => void handleCopyForExternalAi()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 stroke-[1.85] shrink-0" aria-hidden="true" />
                    <span>一键复制讲义与问题去外部 AI</span>
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-5">
                  当前未登录云端助教且尚未配置个人 API Key（云账号享每日 80 次免费助教解析，也可前往「我的 → 云端与 AI」配置个人密钥）。
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {quickAuthOpen && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={onNotify}
            onAuthenticated={() => {
              syncAiGatewayTransportWithAuth();
              setFallbackState(null);
            }}
            contextHint="登录后留在当前解析处即刻生效（每日享 80 次免费随堂微助教白话精讲）。"
          />
        </Suspense>
      )}
    </div>
  );
};
