import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Activity, ArrowRight, Clock } from 'lucide-react';
import {
  computeRealtimeAtomWeakWeights,
  db,
  ERROR_TAG_TO_ATOM_IDS,
  loadV8Manifest,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
  setAtomCooldown,
  type AtomWeakSignal,
} from '../../db/db';
import type { ErrorTag, MistakeEventRecord } from '../../types/pack';

export const MODULE_LABELS_ZH: Record<string, string> = {
  fsrs: '词卡复习',
  listening: '听力训练',
  reading: '阅读训练',
  writing: '写作训练',
  speaking: '口语训练',
  cambridge: '套卷错题录入',
  clinic: '基础专项工坊',
  phonetics: '语音与拼写',
};

export const ERROR_TAG_LABELS_ZH: Record<string, string> = {
  plural_omission: '单复数词尾漏写',
  double_consonant: '双写辅音拼写',
  silent_letter: '不发音字母漏写',
  vowel_order: '元音字母顺序混淆',
  slow_reflex: '提取反应偏慢',
  listening_distractor: '听力干扰项误选',
  listening_wordlimit: '字数或数字格式失误',
  tfng_overinference: '判断过度推理',
  absolute_modifier: '绝对化限定词陷阱',
  subject_reversal: '主客体或因果颠倒',
  reading_anchor_miss: '原文定位词漏抓',
  synonym_paraphrase: '同义改写未识别',
  'ielts:tfng_false_contradiction': '正面矛盾极性误判',
  'ielts:writing_cohesion': '写作衔接推进欠佳',
  'ielts:writing_task_response': '写作审题回应偏差',
  'ielts:speaking_fluency': '口语流利度与停顿',
  'cet4:banked_cloze_pos': '选词填空词性误判',
  'cet4:banked_cloze_inflection': '选词填空词尾变形',
  'cet4:paragraph_matching': '段落匹配改写漏认',
  'cet4:listening_news_keyfact': '新闻/对话关键细节漏听',
  'cet4:translation_double_verb': '汉译英双谓语或句干失误',
  'cet6:banked_cloze_pos': '高阶词性与搭配误判',
  'cet6:paragraph_matching': '长篇跨句改写漏认',
  'cet6:academic_reading_logic': '学术长难句逻辑误判',
  'cet6:lecture_listening_signpost': '讲座路标词与转折漏抓',
  'cet6:translation_nonfinite': '段落翻译非谓语/语态',
  'general:listening_connected_speech': '连读弱读或口音漏听',
  'general:listening_minimal_pairs': '易混音或关键术语拼错',
  'general:reading_paraphrase': '商务/外刊词伙生疏',
  'general:reading_long_clause': '长句限定条件拆解失误',
  'general:writing_register_tone': '职场邮件语域表达欠佳',
  'core:valency_collocation': '高频动词搭配卡壳',
  'core:double_verb': '单句双谓语病句',
  'core:double_predicate': '单句双谓语病句',
  'core:articles_uncountable': '冠词与不可数名词误用',
  'core:sv_agreement': '主谓单复数不一致',
  'core:sva_error': '主谓单复数不一致',
  'core:verb_valency': '及物/不及物与动宾搭配',
  'core:tense_boundary': '时态边界与时间状语冲突',
  'core:passive_voice': '被动语态与及物性误用',
  'core:non_finite': '非谓语分词逻辑主语失误',
  'core:comma_splice': '逗号粘连双句缺连词',
  'core:relative_clause': '定语从句关系词误用',
  'core:noun_clause': '名词性从句语序或引导词',
  'core:adverbial_clause': '状语从句逻辑连接误用',
  'core:comparison': '比较结构对象不对等',
  'core:modality_subjunctive': '情态推测与虚拟语气',
  'core:inversion_emphasis': '倒装与强调句结构',
};

function formatErrorTagZh(tag: string, atomTitles: Record<string, string>): string {
  const direct = ERROR_TAG_LABELS_ZH[tag];
  if (direct) return direct;
  const mappedAtomId = ERROR_TAG_TO_ATOM_IDS[tag as ErrorTag]?.[0];
  if (mappedAtomId && atomTitles[mappedAtomId]) {
    return atomTitles[mappedAtomId];
  }
  const grammarMatch = /^core:grammar_g(\d+)$/i.exec(tag);
  if (grammarMatch) return `语法专项 G${grammarMatch[1]}`;
  const phoneticsMatch = /^core:phonetics_p(\d+)$/i.exec(tag);
  if (phoneticsMatch) return `语音专项 P${phoneticsMatch[1]}`;
  const spellingMatch = /^core:spelling_sp(\d+)$/i.exec(tag);
  if (spellingMatch) return `拼写专项 SP${spellingMatch[1]}`;
  return tag.replace(/^(?:core|ielts|cet4|cet6|cet|general):/i, '').replace(/_/g, ' ');
}

function resolveMistakeRemediationTarget(
  m: Pick<MistakeEventRecord, 'atomIds' | 'errorTags'>
): { kind: 'paraphrase' } | { kind: 'clinic'; atomId: string } | null {
  const candidateAtomIds: string[] = [...(m.atomIds || [])];
  for (const tag of m.errorTags || []) {
    const mapped = ERROR_TAG_TO_ATOM_IDS[tag];
    if (mapped) {
      candidateAtomIds.push(...mapped);
    }
  }
  if (
    candidateAtomIds.includes(PARAPHRASE_BANK_REFLOW_ATOM_ID) ||
    (m.errorTags || []).includes('synonym_paraphrase')
  ) {
    return { kind: 'paraphrase' };
  }
  const firstClinicAtom = candidateAtomIds.find(Boolean);
  if (firstClinicAtom) {
    return { kind: 'clinic', atomId: firstClinicAtom };
  }
  return null;
}

export interface MistakeReflowPanelProps {
  onNotify: (msg: string) => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onOpenParaphraseBank?: () => void;
  onPlanUpdated?: () => void;
}

export const MistakeReflowPanel: React.FC<MistakeReflowPanelProps> = ({
  onNotify,
  onOpenClinicAtom,
  onOpenParaphraseBank,
  onPlanUpdated,
}) => {
  const [atomTitles, setAtomTitles] = useState<Record<string, string>>({});
  const [reflowRefreshTick, setReflowRefreshTick] = useState(0);

  const mistakes = useLiveQuery(
    () =>
      db.mistakeLedger
        .orderBy('ts')
        .reverse()
        .filter((m) => !m.revokedAt)
        .limit(100)
        .toArray(),
    []
  );
  const weakSignals = useLiveQuery<AtomWeakSignal[]>(
    () => computeRealtimeAtomWeakWeights(),
    [mistakes?.length, reflowRefreshTick]
  );

  useEffect(() => {
    let alive = true;
    void loadV8Manifest()
      .then((m) => {
        if (!alive) return;
        const map: Record<string, string> = {};
        for (const entry of m.clinicAtomRegistry || []) {
          map[entry.atomId] = entry.title;
        }
        map[PARAPHRASE_BANK_REFLOW_ATOM_ID] = '336 组英英同义替换网（阅读/听力改写）';
        setAtomTitles(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const activeSignals = weakSignals || [];

  const handleMuteSignal = async (sig: AtomWeakSignal) => {
    await setAtomCooldown(sig.atomId, sig.targetRoute === 'paraphrase' ? 'vocab' : 'clinic', 7);
    setReflowRefreshTick((t) => t + 1);
    onPlanUpdated?.();
    onNotify('已暂停该项错题提醒 7 天');
  };

  const handleJumpSignal = (sig: AtomWeakSignal) => {
    if (sig.targetRoute === 'paraphrase') {
      onOpenParaphraseBank?.();
    } else {
      onOpenClinicAtom?.(sig.atomId);
    }
  };

  return (
    <div className="space-y-6">
      <section
        data-reflow-diagnostics="true"
        className="surface-card rounded-2xl overflow-hidden text-xs"
      >
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
              <Activity
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span>近期常错重点推荐</span>
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              仅当同一薄弱点在多天或多道题中反复出错时才会浮出，每天最多提示 1 项（练完或暂缓后 7 天内不再打扰；{' '}
              <strong className="font-medium text-[var(--ink-primary)]">
                Harper 写作语法提示绝不自动插队
              </strong>
              ）。
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-secondary)] tabular-nums shrink-0">
            待补漏 {activeSignals.filter((s) => s.eligibleForReflow).length} 项
          </span>
        </div>

        {activeSignals.length === 0 ? (
          <div className="px-5 py-6 text-sm text-[var(--ink-muted)]">
            近 14 天暂无高频重复出错项（偶尔错一次不会打扰你）。
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
            {activeSignals.map((sig) => {
              const remainDays =
                sig.inCooldown && sig.cooldownUntil
                  ? Math.max(1, Math.ceil((sig.cooldownUntil - Date.now()) / (24 * 3600 * 1000)))
                  : 0;
              const title =
                atomTitles[sig.atomId] ||
                (sig.targetRoute === 'paraphrase'
                  ? '336 组英英同义替换网（专攻阅读/听力同义改写）'
                  : sig.atomId);
              return (
                <div
                  key={sig.atomId}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {title}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] shrink-0">
                        {sig.eligibleForReflow ? (
                          <>
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="text-[var(--ink-primary)]">建议重点复习</span>
                          </>
                        ) : sig.inCooldown ? (
                          <>
                            <Clock
                              className="w-3 h-3 stroke-[1.75] text-[var(--ink-muted)]"
                              aria-hidden="true"
                            />
                            <span className="text-[var(--ink-muted)]">冷却中 · 剩 {remainDays} 天</span>
                          </>
                        ) : (
                          <span>观察中（偶发失误，暂不打扰）</span>
                        )}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] tabular-nums">
                      近期在 {sig.distinctDays} 天练习中累计涉及 {sig.distinctItems} 道题 ·{' '}
                      {sig.targetRoute === 'paraphrase'
                        ? '推荐补强：同义替换库'
                        : '推荐补强：对应基础专项'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleJumpSignal(sig)}
                      className="min-h-[40px] px-3.5 py-1.5 text-xs btn-editorial-primary inline-flex items-center gap-1.5"
                    >
                      <span>
                        {sig.targetRoute === 'paraphrase' ? '前往同义替换库' : '打开对应专项练习'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                    {!sig.inCooldown && (
                      <button
                        type="button"
                        onClick={() => void handleMuteSignal(sig)}
                        className="min-h-[40px] px-3 py-1.5 text-xs btn-editorial-secondary text-[var(--ink-secondary)]"
                      >
                        暂不需要（7天冷却）
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
              错题记录
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              系统会自动归纳近期反复出错的类型，帮你直达对应的专项练习或同义替换库。
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            近 100 条 · 共 {(mistakes || []).length} 条
          </span>
        </div>

        {(mistakes || []).length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
            目前暂无错题记录。做完听力听写、阅读练习或拼写专项后，错题会自动记到这里。
          </div>
        ) : (
          <div className="surface-card rounded-2xl divide-y divide-[var(--border-hairline)] overflow-hidden">
            {(mistakes || []).map((m) => {
              const hasCjkTarget = /[\u4e00-\u9fff]/.test(m.target);
              const moduleLabel = MODULE_LABELS_ZH[m.module] || m.module;
              const remediationTarget = resolveMistakeRemediationTarget(m);
              const canJumpRemediation =
                (remediationTarget?.kind === 'paraphrase' && Boolean(onOpenParaphraseBank)) ||
                (remediationTarget?.kind === 'clinic' && Boolean(onOpenClinicAtom));
              return (
                <div
                  key={m.eventId}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div
                      className={`${
                        hasCjkTarget
                          ? 'text-sm sm:text-base font-semibold'
                          : 'font-editorial-serif text-lg font-semibold'
                      } text-[var(--ink-primary)] truncate`}
                      title={m.target}
                    >
                      {m.target}
                    </div>
                    <div className="text-xs text-[var(--status-danger)]">
                      作答：<span className="font-mono">{m.userInput || '(留空)'}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end shrink-0">
                    {m.errorTags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs"
                      >
                        {formatErrorTagZh(t, atomTitles)}
                      </span>
                    ))}
                    <span className="text-xs tabular-nums text-[var(--ink-muted)]">
                      <span className="font-mono">{m.dayKey}</span> · {moduleLabel}
                    </span>
                    {canJumpRemediation && remediationTarget && (
                      <button
                        type="button"
                        onClick={() => {
                          if (remediationTarget.kind === 'paraphrase') {
                            onOpenParaphraseBank?.();
                          } else {
                            onOpenClinicAtom?.(remediationTarget.atomId);
                          }
                        }}
                        className="min-h-[40px] px-3 py-1.5 text-xs btn-editorial-secondary inline-flex items-center gap-1"
                      >
                        <span>去专项补练</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
