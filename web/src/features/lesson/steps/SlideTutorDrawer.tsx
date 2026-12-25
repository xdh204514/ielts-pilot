import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  MessageCircleQuestion,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { LookupText } from '../../../components/LookupText';
import { playPronunciation } from '../../../engine/audioEngine';
import {
  askSlideTutor,
  buildSlideTutorClipboardPrompt,
} from '../../../providers/aiCoach';
import type { LessonSlide } from '../../../types/curriculum';

interface SlideTutorDrawerProps {
  lessonTitle: string;
  slide: LessonSlide;
  onNotify: (msg: string) => void;
}

const QUICK_FOLLOWUPS = [
  '再用更通俗的大白话给我讲一遍',
  '用初一简单单词再举 2 个小例子',
  '考场上遇到这个知识点怎么拿分？',
];

export const SlideTutorDrawer: React.FC<SlideTutorDrawerProps> = ({
  lessonTitle,
  slide,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [questionInput, setQuestionInput] = useState('');
  const [asking, setAsking] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<{ text: string; source: string } | null>(null);
  const [showCopyHint, setShowCopyHint] = useState(false);

  useEffect(() => {
    setOpen(false);
    setQuestionInput('');
    setAiAnswer(null);
    setShowCopyHint(false);
  }, [slide.slideId]);

  const guide = slide.tutorGuide;

  const handleAsk = async (qText: string) => {
    const cleanQ = qText.trim();
    if (!cleanQ || asking) return;
    setQuestionInput(cleanQ);
    setAsking(true);
    setShowCopyHint(false);
    try {
      const res = await askSlideTutor({
        lessonTitle,
        headline: slide.headline,
        explanation: slide.explanation,
        exampleSentence: slide.visualExample?.sentence,
        plainAnalogy: guide?.plainAnalogy,
        stepByStep: guide?.stepByStep,
        question: cleanQ,
      });
      setAiAnswer({ text: res.answer, source: res.sourceLabel });
    } catch {
      setShowCopyHint(true);
    } finally {
      setAsking(false);
    }
  };

  const handleCopyForExternalAi = async () => {
    const q = questionInput.trim() || '请用零基础能懂的大白话和简单例子帮我讲透这张卡片';
    const prompt = buildSlideTutorClipboardPrompt({
      lessonTitle,
      headline: slide.headline,
      explanation: slide.explanation,
      exampleSentence: slide.visualExample?.sentence,
      plainAnalogy: guide?.plainAnalogy,
      stepByStep: guide?.stepByStep,
      question: q,
    });
    await navigator.clipboard.writeText(prompt);
    onNotify('已复制本卡完整讲义与你的疑问！可直接粘贴给豆包 / Kimi / DeepSeek 获取一对一解答');
  };

  return (
    <div className="space-y-2.5">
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
          <span>{open ? '收起老师大白话细讲' : '没太看懂？点我看老师大白话细讲'}</span>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <span className="text-[11px] sm:text-xs text-slate-400 dark:text-slate-500">
          点任意英文单词可即刻查词听发音
        </span>
      </div>

      {open && (
        <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/35 bg-amber-50/45 dark:bg-amber-950/15 space-y-4 text-xs sm:text-sm animate-fade-up">
          {guide ? (
            <>
              {/* 1. Zero-Jargon Everyday Analogy */}
              <div className="space-y-1.5">
                <div className="font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>说人话打个比方</span>
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  <LookupText text={guide.plainAnalogy} />
                </p>
              </div>

              {/* 2. Step-by-Step Bite-Sized Breakdown */}
              <div className="space-y-2">
                <div className="font-extrabold text-slate-800 dark:text-slate-100">
                  三步揉碎了看
                </div>
                <div className="space-y-2">
                  {guide.stepByStep.map((st, idx) => (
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

              {/* 3. Interactive Audio Contrast (Hear the difference in 3 seconds!) */}
              {guide.audioCompare && (
                <div className="space-y-2">
                  <div className="font-extrabold text-slate-800 dark:text-slate-100">
                    耳朵听一听正反对比（点按钮直接发声）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({
                          text: guide.audioCompare!.sayLeft,
                          rate: guide.audioCompare!.speedLeft ?? 0.8,
                          accent: 'en-GB',
                        })
                      }
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-1 transition group"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 group-hover:text-blue-600">
                        <span>{guide.audioCompare.labelLeft}</span>
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <div className="font-serif font-semibold text-slate-800 dark:text-slate-100">
                        {guide.audioCompare.sayLeft}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({
                          text: guide.audioCompare!.sayRight,
                          rate: guide.audioCompare!.speedRight ?? 1.0,
                          accent: 'en-GB',
                        })
                      }
                      className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-500/8 hover:border-emerald-500 text-left space-y-1 transition group"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <span>{guide.audioCompare.labelRight}</span>
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      </div>
                      <div className="font-serif font-semibold text-slate-900 dark:text-white">
                        {guide.audioCompare.sayRight}
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* 4. Zero-Base Most Common Sticking-Point Q&A */}
              {guide.commonQuestions.length > 0 && (
                <div className="space-y-2">
                  <div className="font-extrabold text-slate-800 dark:text-slate-100">
                    零基础最常卡壳的追问
                  </div>
                  <div className="space-y-2">
                    {guide.commonQuestions.map((qa, idx) => (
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
          ) : null}

          {/* 5. Optional Personalized Grounded Follow-up Box */}
          <div className="pt-3 border-t border-amber-500/20 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                <MessageCircleQuestion className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>还有小疑问？针对这张卡继续追问助教</span>
              </span>
              <button
                type="button"
                onClick={() => void handleCopyForExternalAi()}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制本卡讲义去豆包/Kimi问</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_FOLLOWUPS.map((preset) => (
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
                placeholder="输入你没看懂的词或句子，回车让助教用大白话讲..."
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

            {aiAnswer && (
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-blue-500/30 space-y-1.5 leading-relaxed animate-fade-up">
                <div className="flex items-center justify-between text-[11px] text-blue-600 dark:text-blue-400 font-bold">
                  <span>助教白话解答（基于本卡标准讲义）</span>
                  <span>{aiAnswer.source}</span>
                </div>
                <div className="text-slate-800 dark:text-slate-100 whitespace-pre-line">
                  <LookupText text={aiAnswer.text} />
                </div>
              </div>
            )}

            {showCopyHint && (
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  当前未配置在线免费助教密钥（可在「我的 → AI 复盘与备份」填入免费硅基流动 Key 解锁页内直答），或一键复制完整上下文去豆包/Kimi秒答：
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyForExternalAi()}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold shrink-0"
                >
                  一键复制讲义与问题
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
