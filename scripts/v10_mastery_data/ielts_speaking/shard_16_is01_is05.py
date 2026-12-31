# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II IELTS Speaking Mastery Shard (`shard_16_is01_is05.py`)
===================================================================================

Target Pack: `ielts_speaking_course`
Units Covered (5):
  - IS01 (`L6.1`): 口语四维评分破误区与 Pronunciation 25% 语调重音核（告别背书腔与过去时漏变）
  - IS02 (`L6.2`): Part 1 日常快答黄金三句式（直答态度 → 具象细节画面 → 今昔/场景微对比收束）
  - IS03 (`L6.3`): Part 2 四大母题深拆（一）：人物类（Person — 结识契机 → 一幕具象往事 → 对我的改变与跨题迁移）
  - IS04: Part 2 四大母题深拆（二）：地点与建筑空间类（Place — 五感空间白描 → 亲身活动叙事 → 心境解压落差）
  - IS05: Part 2 四大母题深拆（三）：物品、作品与实用技能类（Object & Skill — 入手痛点 → 真实使用场景 → 长期价值串题）
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

SHARD_DIR = Path(__file__).resolve().parent
MASTERY_ROOT = SHARD_DIR.parent
if str(MASTERY_ROOT) not in sys.path:
    sys.path.insert(0, str(MASTERY_ROOT))

from _shard_helpers import (  # noqa: E402
    DistractorInput,
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_spot_and_fix_choice,
    make_surgery_point,
    make_variant,
)

SHARD_ID: str = "shard_16_is01_is05"
TARGET_PACK_KEY: str = "ielts_speaking_course"

SRC: Dict[str, str] = default_v10_source(
    "English Pilot V10 IELTS Speaking Mastery Curriculum (IS01-IS05)"
)

DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "进入雅思口语模考串题靶场实战开口",
    "descriptionZh": "衔接 Part 1–3 真题级题卡录音自测与在线四维口语评分反馈。",
    "targetHash": "#/benchmark/ielts/speaking",
    "estimatedMinutes": 15,
}


# =============================================================================
# Local Deterministic Speaking Shard Builders
# =============================================================================


def _pair(
    wrong_sentence: str,
    wrong_note_zh: str,
    right_sentence: str,
    right_note_zh: str,
    *,
    speak_right_text: Optional[str] = None,
) -> Dict[str, Any]:
    right_clean = str(right_sentence).strip()
    speak_clean = str(speak_right_text or right_clean).strip()
    return {
        "wrongSentence": str(wrong_sentence).strip(),
        "wrongNoteZh": str(wrong_note_zh).strip(),
        "rightSentence": right_clean,
        "rightNoteZh": str(right_note_zh).strip(),
        "speakRightText": speak_clean,
    }


def _chunk(
    phrase: str,
    zh: str,
    example_en: str,
    example_zh: str,
) -> Dict[str, str]:
    ex_clean = str(example_en).strip()
    word_cnt = len(ex_clean.split())
    if word_cnt < 10:
        raise ValueError(
            f"reusableChunk {phrase!r} exampleEn must have >= 10 words, got {word_cnt}: {ex_clean!r}"
        )
    return {
        "phrase": str(phrase).strip(),
        "zh": str(zh).strip(),
        "exampleEn": ex_clean,
        "exampleZh": str(example_zh).strip(),
    }


def _spot_drill(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    title: str,
    zh_intent: str,
    segments: Sequence[str],
    flawed_idx: int,
    correct_fix: str,
    distractors: Sequence[DistractorInput],
    explanation_zh: str,
    *,
    grammar_hint: str,
    error_tag: str,
) -> Dict[str, Any]:
    rebuilt_segs = list(segments)
    rebuilt_segs[flawed_idx] = correct_fix
    corrected_full = " ".join(s.strip() for s in rebuilt_segs)
    drill = make_spot_and_fix_choice(
        title,
        zh_intent,
        segments,
        flawed_idx,
        correct_fix,
        distractors,
        corrected_full,
        explanation_zh,
        grammar_hint=grammar_hint,
        error_tag=error_tag,
    )
    drill["speakText"] = corrected_full
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": drill,
    }


def _chain_drill(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    theme: str,
    zh_chain: Sequence[str],
    sentence_template: str,
    expected_slots: Sequence[str],
    extra_distractors: Sequence[str],
) -> Dict[str, Any]:
    reconstructed = sentence_template
    for slot in expected_slots:
        if "____" not in reconstructed:
            raise ValueError(f"{drill_id}: fewer blanks than expected_slots")
        reconstructed = reconstructed.replace("____", slot, 1)
    if "____" in reconstructed:
        raise ValueError(f"{drill_id}: leftover blank in sentence_template")
    word_bank = [*expected_slots, *extra_distractors]
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "causal_chain_builder",
            "skillLabel": "口语展开逻辑链",
            "theme": theme,
            "zhChain": list(zh_chain),
            "sentenceTemplate": sentence_template,
            "wordBank": word_bank,
            "expectedSlots": list(expected_slots),
            "fullModelSentence": reconstructed,
            "speakText": reconstructed,
        },
    }


def _mcq_drill(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    title: str,
    speaker: str,
    gender: str,
    script_text: str,
    question_id: str,
    prompt_zh: str,
    correct_option: str,
    distractors: Sequence[DistractorInput],
    explanation_zh: str,
) -> Dict[str, Any]:
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "mcq_single",
            "title": title,
            "speakText": script_text,
            "audioScript": [
                {
                    "speaker": speaker,
                    "text": script_text,
                    "accent": "en-GB",
                    "gender": gender,
                }
            ],
            "questions": [
                make_mcq_question(
                    question_id,
                    prompt_zh,
                    correct_option,
                    distractors,
                    explanation_zh,
                )
            ],
        },
    }


def _shadow_drill(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    zh_idea: str,
    sentences: Sequence[Tuple[str, str]],
) -> Dict[str, Any]:
    if not sentences:
        raise ValueError(f"{drill_id}: sentences must be non-empty")
    joined_speak = " ".join(en.strip() for en, _ in sentences)
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "speaking_short_shadow",
            "zhIdea": zh_idea,
            "targetSentence": sentences[0][0].strip(),
            "speakText": joined_speak,
            "shortSentences": [
                {"en": en.strip(), "zh": zh.strip()} for en, zh in sentences
            ],
        },
    }


def _compose_drill(
    drill_id: str,
    branch_tag: str,
    error_tags: Sequence[str],
    title: str,
    zh_prompt: str,
    scene: str,
    key_skeleton: str,
    hint_keywords: Sequence[str],
    required_patterns: Sequence[str],
    acceptable_answers: Sequence[str],
    natural_ref: str,
    formal_ref: str,
    pitfall_tip: str,
    error_tag: str,
) -> Dict[str, Any]:
    return {
        "drillId": drill_id,
        "tierLabel": "transfer",
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "micro_sentence_compose",
            "title": title,
            "zhPrompt": zh_prompt,
            "scene": scene,
            "keySkeleton": key_skeleton,
            "hintKeywords": list(hint_keywords),
            "requiredPatterns": list(required_patterns),
            "acceptableAnswers": list(acceptable_answers),
            "naturalRef": natural_ref,
            "formalRef": formal_ref,
            "pitfallTip": pitfall_tip,
            "errorTag": error_tag,
            "speakText": natural_ref,
        },
    }


def _cue_drill(
    drill_id: str,
    branch_tag: str,
    error_tags: Sequence[str],
    title: str,
    part_label: str,
    prompt_en: str,
    prompt_zh: str,
    cue_keywords: Sequence[str],
    target_seconds: int,
    model_response_en: str,
    model_response_zh: str,
    upgraded_chunks: Sequence[Tuple[str, str]],
) -> Dict[str, Any]:
    return {
        "drillId": drill_id,
        "tierLabel": "transfer",
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "speaking_cue_response",
            "title": title,
            "partLabel": part_label,
            "promptEn": prompt_en,
            "promptZh": prompt_zh,
            "cueKeywords": list(cue_keywords),
            "targetSeconds": target_seconds,
            "minVoicedRatio": 0.35,
            "modelResponseEn": model_response_en,
            "modelResponseZh": model_response_zh,
            "upgradedChunks": [
                {"phrase": p, "zh": z} for p, z in upgraded_chunks
            ],
        },
    }


# =============================================================================
# 1. IS01 — Four Criteria Demystified, 25% Pronunciation Prosody & Live Tense Monitor
# =============================================================================
_IS01_BEFORE = (
    "Last Sunday I go to the botanical garden with my close friend. Furthermore, she really like "
    "taking photos of rare plants there. The quiet glasshouse was very nice, and walking outside "
    "also help us relax after a busy week."
)
_IS01_AFTER = (
    "Well, to be honest, last Sunday I went to the botanical garden with a close friend, and she "
    "really loves photographing rare plants there. What stood out most was the quiet glasshouse; "
    "having said that, strolling outside also helped us shake off a busy week of stress."
)

IS01: Dict[str, Any] = {
    "unitId": "IS01",
    "atomId": "atom:ielts:speaking_is01",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 1,
    "code": "IS01",
    "titleZh": "口语四维评分破误区与 Pronunciation 25% 语调重音核（告别背书腔与过去时漏变）",
    "subtitleZh": "换掉书面公文连接词，练就占分 25% 的意群停顿、对比重音核与语调起伏，激活过去时与单三实时监听自纠",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.1"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么单词零错音、塞满高难书面大词，口语总分却依然死卡在 5.5 且被考官判定为背书？",
        "scenarioContextZh": "三大隐形失分源：① 把大作文里的 Furthermore / In conclusion 搬进日常聊天，语域严重错位；② Pronunciation 占总分整整 25%，平调无停顿的机器人背诵就算单音全对也会封顶 5.0–5.5；③ 叙述往事或他人习惯时频发过去时与第三人称单数漏变。",
        "contrastivePair": _pair(
            "Furthermore, reading printed books is exceedingly advantageous for citizens' cognitive capacity.",
            "在日常对话堆砌 Furthermore / exceedingly / citizens 等僵硬书面词，且机器平调毫无重音起伏。",
            "Well, to be honest, I still prefer paper books, mainly because turning real pages helps me switch off from screens.",
            "用自然口语起手词 Well, to be honest 切入，意群微停清晰，对比重音精准落在 paper 与 switch off 上。",
        ),
        "cognitiveInsightZh": "口语 Band 7+ 听感三支柱：① 话语标记口语化（Well, to be honest / What stands out most is / Having said that）；② 韵律重音立体化（每 4–7 词按意群换气 + 对比核拉高音调 + 列举微升句尾降调）；③ 动词形态实时自检（听见过去时间或单数第三人称即刻变位，嘴瓢半秒顺势自纠）。",
        "entryQuickCheck": make_quick_check(
            "is01_s1_qc",
            "考官在 Part 1 微笑提问 'What do you usually do to unwind after a busy weekday?'，哪句回答最符合 Band 7+ 自然口语语域？",
            "Well, most evenings I go for a brisk walk by the canal to clear my head.",
            [
                (
                    "With regard to relaxation, numerous urban citizens engage in physical recreation after work.",
                    "套用大作文公文腔 With regard to 与泛指 citizens，答非所问不谈个人真实生活。",
                    "ielts:speaking_register",
                ),
                (
                    "In conclusion, leisure activities play an indispensable role in alleviating modern societal pressure.",
                    "开口第一句就背诵议论文结尾套话 In conclusion 与 indispensable role，背诵痕迹刺耳。",
                    "ielts:speaking_register",
                ),
                (
                    "Firstly, watching television at home; secondly, listening music; thirdly, sleeping on my bed.",
                    "机械报序号如电报碎词缺乏完整主谓句，且 listening 后漏掉必带介词 to。",
                    "core:verb_valency",
                ),
            ],
            "用自然缓冲词 Well 承接，第一人称具象画面 brisk walk by the canal 搭配地道短语 clear my head，松弛且有节奏。",
            speak_text="Well, most evenings I go for a brisk walk by the canal to clear my head.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is01_sl1_spoken_markers",
                "branchTag": "spoken_register",
                "badge": "口语机制 1 · 自然话语标记",
                "headlineZh": "扔掉僵硬书面连接词：用 Spoken Discourse Markers 撑起地道对话感",
                "explanationZh": "面对面聊天时满嘴 Moreover / Furthermore / In conclusion，就像穿着晚礼服去菜市场买菜一样违和。母语者靠三类轻量口语路标组织语流：开场缓冲用 'Well, to be honest,'，点亮核心看点用 'What stands out most is...'，温和转折用 'Having said that,' 替代生硬的 Nevertheless。",
                "formulaText": "开场 Well, to be honest, -> 聚焦 What stands out most is... -> 转折 Having said that, (严禁 Moreover / In conclusion)",
                "contrastivePair": _pair(
                    "Moreover, public libraries possess abundant academic publications. In conclusion, I visit them.",
                    "在口语里硬塞 Moreover / possess / In conclusion，像在宣读年度行政工作总结。",
                    "What stands out most is the sunlit reading terrace; having said that, finding a seat on Saturdays can be tricky.",
                    "用 What stands out most is 聚焦画面，再用 having said that 自然补上周末人多的真实转折。",
                ),
                "microCheck": make_quick_check(
                    "is01_s2_qc1",
                    "先夸完老城区咖啡馆氛围很棒，紧接着想自然转折说“话虽如此，它家工作日关门有点早”，最地道的口语衔接是？",
                    "Having said that, it closes a bit too early on weekdays.",
                    [
                        (
                            "Notwithstanding the aforementioned merit, the establishment ceases operation early.",
                            "法律合同公文腔 Notwithstanding the aforementioned 与 ceases operation 在口语中极度荒诞。",
                            "ielts:speaking_register",
                        ),
                        (
                            "In conclusion, citizens must recognise that its weekday closing schedule is premature.",
                            "In conclusion 是文章终结词而非转折词，且泛指 citizens 彻底脱离了个人聊天语境。",
                            "ielts:speaking_register",
                        ),
                        (
                            "Furthermore and moreover, it closes rather early on weekdays, which is an advantage.",
                            "同义书面递进词叠床架屋，且好坏转折处误用顺承递进连词造成前后逻辑自相矛盾。",
                            "ielts:speaking_coherence",
                        ),
                    ],
                    "Having said that（话虽如此）是英语口语缓和绝对语气、引出另一面真实体验的黄金高分标记。",
                    speak_text="Having said that, it closes a bit too early on weekdays.",
                ),
            },
            {
                "sliceId": "is01_sl2_prosody_nucleus",
                "branchTag": "prosody_nucleus",
                "badge": "发音机制 2 · 25% 韵律重音核",
                "headlineZh": "Pronunciation 25% 真相：意群停顿、对比重音核与语调起伏决定 5.5 还是 7.0",
                "explanationZh": "很多考生每个单词元音辅音都没读错，Pronunciation 却只有 5.0–5.5，根源在于“字字等重、一口气平调背到底”。Band 7+ 发音靠三大韵律特征：① 意群切分（每 4–7 词在从句连词或介词短语边界微换气）；② 对比重音核（把最高音高与时长落在对比焦点词如 paper vs screens 上）；③ 语调走向（并列未完微升调，确定陈述句尾自然降调）。",
                "formulaText": "意群边界微停 (/) + 对比焦点词拉高重音核 (NUCLEUS) + 列举微升 (↗) / 陈述收尾降调 (↘)",
                "contrastivePair": _pair(
                    "I used to drive to work every day whereas now I take the underground train instead.",
                    "十七个词零停顿、零重音峰值、句尾平飘，考官听觉极度吃力，P 项直接封顶 5.0–5.5。",
                    "I used to drive to work, whereas now I take the underground, mainly because parking costs a fortune.",
                    "在连词前清晰切分三个意群，对比重音核点亮 drive / now / underground / fortune，陈述句尾稳稳降调。",
                ),
                "microCheck": make_quick_check(
                    "is01_s2_qc2",
                    "为什么一名考生整场考试几乎没有读错任何单个单词音标，Pronunciation 单项却依然只拿到 5.5 分？",
                    "全程如节拍器般字字等重平调背诵，缺乏意群换气停顿、对比重音核与表意语调起伏",
                    [
                        (
                            "因为他没有模仿出纯正伦敦播音员口音，只要残留一丝母语口音就绝对无法突破五分半",
                            "官方评分标准明确指出 Band 7–8 允许保留不影响理解的母语口音，绝非唯口音论。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "因为他在口语回答里使用的全部是双音节常见词，没有塞满四音节以上的生僻学术大词",
                            "词汇难度归 Lexical Resource 考查，用词朴素但意群重音与语调地道照样能拿发音高分。",
                            "ielts:speaking_register",
                        ),
                        (
                            "因为他在陈述确定个人事实时句尾用了自然降调，而没有把每一句话末尾都挑成高升调",
                            "确定事实陈述理应用降调收束，句句末尾乱挑高升调反而会让陈述听起来像犹豫反问。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "官方 Pronunciation 评分表将 chunking（意群切分）、nuclear stress（重音核）与 intonation（语调表意）列为 6→7 分的核心分水岭。",
                    speak_text="I used to drive to work, whereas now I take the underground, mainly because parking costs a fortune.",
                ),
            },
            {
                "sliceId": "is01_sl3_live_tense_monitor",
                "branchTag": "live_tense_monitor",
                "badge": "语法机制 3 · 过去时与单三自检",
                "headlineZh": "叙述经历与人物习惯双监听：听过去锚点锁过去式、谈单数他人锁 -s 与半秒无痕自纠",
                "explanationZh": "汉语动词没有词尾屈折，导致中国考生开口讲故事时极易把过去经历全说成现在原形（last year I go），谈朋友或长辈日常习惯时漏掉单三词尾（my sister work）。破局秘诀：听到 Did you / back then 先在脑中点亮过去式动词；万一嘴瓢脱口说出原形，微停半秒顺势说 '— sorry, I meant went —' 自然修正，这正是 GRA 7 分实时语法监控的加分标志！",
                "formulaText": "过去锚点 (last month / back then) -> V-ed | 单数他人习惯 (she / my tutor) -> V-s | 嘴瓢顺修 sorry, I meant...",
                "contrastivePair": _pair(
                    "My elder brother work in Bristol, and last month he invite me to visit his studio.",
                    "单数主语漏掉单三 works，紧接着过去时间 last month 又漏变过去式 invited，双双触发基础语法扣分。",
                    "My elder brother works in Bristol, and last month he invited me over to see his studio.",
                    "现阶段职业稳挂单三 works，上月具体邀约精准切入过去式 invited，时态与主谓一致滴水不漏。",
                ),
                "microCheck": make_quick_check(
                    "is01_s2_qc3",
                    "考场上叙述好友习惯与往事时不小心脱口说出 'My flatmate usually cook... and yesterday he buy...'，最佳补救动作是？",
                    "察觉口误时微停半秒，顺势口头订正过去式或单三词尾并流畅继续往下讲",
                    [
                        (
                            "装作完全没发生过时态与单三失误，接下来整段故事继续全部使用动词原形硬着头皮讲完",
                            "全程持续漏变过去式与单三会被考官定性为系统性基础语法缺陷，直接把语法项压在五分。",
                            "core:tense_boundary",
                        ),
                        (
                            "立刻停下惊慌向考官连声道歉五秒钟，并恳求考官允许自己从第一句话重新背诵整道题目",
                            "长时间中断话轮道歉并推倒重背会严重破坏流利度连贯性，还会暴露提前背稿的嫌疑。",
                            "ielts:speaking_coherence",
                        ),
                        (
                            "突然闭嘴陷入十秒以上的尴尬沉默，在脑海里把整段中文逐字翻译检查完之后再重新开口",
                            "超过两三秒的死寂长停顿属于典型语言组织停摆，会同时拉低流利度与考场沟通自然度。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "母语者聊天也会口误，敏捷不卡壳的实时自纠（effortless self-correction）恰恰证明了强大的语法在线监控力。",
                    speak_text="My elder brother works in Bristol, and last month he invited me over to see his studio.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is01_bac_weekend",
            "title": "Part 1 周末出游追问：从 5.5 平淡漏变短句到 7.5 鲜活口语升格",
            "promptContextZh": "考官提问：What did you do last weekend, and did anything stand out?（同步检验口语标记词、过去时、单三与地道短语！）",
            "beforeLabel": "Band 5.5 平淡漏变口语原答",
            "draftBefore": _IS01_BEFORE,
            "afterLabel": "Band 7.0+ 自然地道口语答法",
            "draftAfter": _IS01_AFTER,
            "speakTextAfter": _IS01_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "is01_sp1",
                    _IS01_BEFORE,
                    _IS01_AFTER,
                    "Last Sunday I go to the botanical garden",
                    "Well, to be honest, last Sunday I went to the botanical garden",
                    "GRA 过去时脱节",
                    "句首已有明确过去时间 Last Sunday 且缺少口语缓冲，谓语却裸用原形 go，属考场高频失分点。",
                    "补上自然开场缓冲词 Well, to be honest，并将动词精准切入过去式 went。",
                ),
                make_surgery_point(
                    "is01_sp2",
                    _IS01_BEFORE,
                    _IS01_AFTER,
                    "Furthermore, she really like taking photos of rare plants there.",
                    "and she really loves photographing rare plants there.",
                    "GRA 单三 + LR 语域",
                    "闲聊朋友日常爱好却硬塞书面连接词 Furthermore，且第三人称单数 she 后漏了动词词尾 -s。",
                    "改用顺畅并列连词 and，补齐单三词尾 loves 并换用更紧凑的动名词 photographing。",
                ),
                make_surgery_point(
                    "is01_sp3",
                    _IS01_BEFORE,
                    _IS01_AFTER,
                    "The quiet glasshouse was very nice, and walking outside",
                    "What stood out most was the quiet glasshouse; having said that, strolling outside",
                    "FC 焦点与口语转折",
                    "平铺直叙套用空泛形容词 very nice，既没突出题干追问的 stand out 焦点，也缺乏口语转折层次。",
                    "用口语焦点句式 What stood out most was 回应题干追问，再以 having said that 衔接户外漫步体验。",
                ),
                make_surgery_point(
                    "is01_sp4",
                    _IS01_BEFORE,
                    _IS01_AFTER,
                    "also help us relax after a busy week.",
                    "also helped us shake off a busy week of stress.",
                    "GRA 时态 + LR 词块",
                    "回忆上周日经历却再次滑回动词原形 help，且 relax 表达平淡，缺少鲜活口语质感。",
                    "锁定过去式 helped 并替换为母语者高频口语短语动词 shake off（甩掉）一整周忙碌压力。",
                ),
            ],
            "reusableChunks": [
                _chunk(
                    "What stands out most is",
                    "最亮眼/最让我印象深刻的是（地道口语聚焦句首）",
                    "What stands out most is how peaceful the courtyard feels right after morning rain.",
                    "最让我印象深刻的是清晨雨后这座庭院格外静谧的氛围。",
                ),
                _chunk(
                    "Having said that",
                    "话虽如此；不过话说回来（自然口语温和转折）",
                    "I love cooking fresh meals from scratch; having said that, weeknights often get too hectic.",
                    "我很喜欢从头做新鲜饭菜；话虽如此，工作日晚间常常忙得不可开交。",
                ),
                _chunk(
                    "shake off a busy week of stress",
                    "甩掉忙碌一周的紧绷压力",
                    "An hour of riverside cycling helps me shake off a busy week of stress effortlessly.",
                    "在河畔骑行一小时能帮我轻松甩掉忙碌一周的紧绷压力。",
                ),
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _spot_drill(
                "is01_s3_d1",
                "discriminate",
                "spoken_register",
                ["ielts:speaking_register"],
                "口语语域排雷 #1：剔除大作文公文转折词",
                "老实说我挺喜欢居家办公的；话虽如此，一整天见不到同事偶尔也会觉得有点孤单。",
                [
                    "Well, to be honest,",
                    "I really enjoy working from home;",
                    "notwithstanding the aforementioned point,",
                    "staying indoors all day",
                    "can feel a bit lonely.",
                ],
                2,
                "having said that,",
                [
                    (
                        "in conclusion to this,",
                        "In conclusion 用于全篇收尾总结而非语义转折，且口语里带 to this 语法生硬不通。",
                        "ielts:speaking_register",
                    ),
                    (
                        "pursuant to clause two,",
                        "pursuant to 属于商业合同与法律条文专属套话，放进日常聊天极度滑稽违和。",
                        "ielts:speaking_register",
                    ),
                    (
                        "furthermore and moreover,",
                        "前后分句是“喜欢居家”与“略感孤单”的转折对比，误用双书面递进词逻辑完全拧巴。",
                        "ielts:speaking_coherence",
                    ),
                ],
                "口语由褒转贬做温和补充时，用 having said that, 替代公文古词 notwithstanding 最松弛自然。",
                grammar_hint="观察前后分句从享受居家转向略感孤单的温和转折，换掉法律公文腔连接短语。",
                error_tag="ielts:speaking_register",
            ),
            _mcq_drill(
                "is01_s3_d2",
                "discriminate",
                "prosody_nucleus",
                ["ielts:speaking_intonation"],
                "意群停顿边界判别：拒绝劈碎语法短语",
                "A",
                "female",
                "Well, to be honest, I prefer studying in small cafés, mainly because gentle background chatter keeps me awake.",
                "is01_s3_d2_q1",
                "朗读上述口语例句时，哪一种意群微停顿（/）切分最符合母语者呼吸节拍且不割裂语法结构？",
                "Well, to be honest, / I prefer studying in small cafés, / mainly because / gentle background chatter keeps me awake.",
                [
                    (
                        "Well to be / honest I prefer / studying in / small / cafés mainly / because gentle chatter keeps me awake.",
                        "把固定标记词 to be honest 与介词短语 in small cafés 硬劈成碎片，听感严重卡顿。",
                        "ielts:speaking_intonation",
                    ),
                    (
                        "Well, to be honest, I prefer studying / in / small cafés, mainly / because gentle background / chatter keeps / me awake.",
                        "把介词 in、名词 chatter 与谓语 keeps 孤立切断，彻底破坏了动宾与主谓意群完整性。",
                        "ielts:speaking_intonation",
                    ),
                    (
                        "Well, to be honest, I prefer studying in small / cafés, mainly because gentle / background chatter keeps me / awake.",
                        "在形容词 small 与名词 cafés、修饰语 gentle 与名词短语之间非法断句，违背英语韵律边界。",
                        "ielts:speaking_intonation",
                    ),
                ],
                "自然意群停顿永远落在话语标记词后、分句逗号处及从句连词前后，严禁从形容词和中心名词中间劈开。",
            ),
            _spot_drill(
                "is01_s3_d3",
                "discriminate",
                "live_tense_monitor",
                ["core:subject_verb_agreement"],
                "实时语法监控 #2：单数第三人称习惯描述补漏",
                "我室友平时工作日做晚饭，而我一般负责饭后洗碗收拾厨房。",
                [
                    "Actually,",
                    "my flatmate usually cook dinner",
                    "on busy weeknights,",
                    "while I happily handle",
                    "the washing-up afterwards.",
                ],
                1,
                "my flatmate usually cooks dinner",
                [
                    (
                        "my flatmate usually cooking dinner",
                        "单独用现在分词 cooking 缺少助动词 be，且 usually 常态习惯不该用进行时。",
                        "core:non_finite",
                    ),
                    (
                        "my flatmate is usually cook dinner",
                        "系动词 is 后面直接撞上动词原形 cook 构成典型双谓语语法事故。",
                        "core:double_verb",
                    ),
                    (
                        "my flatmate usually cooked dinners",
                        "句中 usually 与后半句现在时 handle 表明是当前日常分工，切过去式导致前后时态撕裂。",
                        "core:tense_boundary",
                    ),
                ],
                "描述单数第三人称（my flatmate）现阶段的常态习惯，一般现在时谓语必须稳稳挂上 -s（cooks）。",
                grammar_hint="主语是单数室友且后半句谓语为一般现在时，检查前半句谓语动词的词尾形态。",
                error_tag="core:subject_verb_agreement",
            ),
            _chain_drill(
                "is01_s3_d4",
                "transform",
                "spoken_register",
                ["ielts:speaking_register"],
                "口语三大自然话语标记串联（缓冲开场 → 焦点点亮 → 温和转折）",
                [
                    "坦诚缓冲开场：老实说，我经常去市中心那家老书店",
                    "点亮核心亮点：它最吸引人的是顶楼安静的木质阅读廊",
                    "温和转折收束：话虽如此，周末下午想找空位还是挺难的",
                ],
                "____, I drop by that old bookshop quite often. ____ is its quiet timber gallery upstairs; ____, grabbing a spare seat on Sunday afternoons takes a bit of luck.",
                [
                    "Well, to be honest",
                    "What stands out most",
                    "having said that",
                ],
                [
                    "In conclusion",
                    "Furthermore",
                ],
            ),
            _mcq_drill(
                "is01_s3_d5",
                "discriminate",
                "prosody_nucleus",
                ["ielts:speaking_intonation"],
                "并列列举升降语调与陈述收束曲线判别",
                "B",
                "male",
                "On free Saturdays I usually visit street markets, try out new pasta recipes, or cycle along the river.",
                "is01_s3_d5_q1",
                "在口语并列说完三项周末活动 'visit street markets (1), try out new pasta recipes (2), or cycle along the river (3).' 时，最地道的英式语调曲线是？",
                "前两项尾音微升示意话轮尚未结束，第三项清晰落降调利落收尾",
                [
                    (
                        "三项末尾全部挑成急促高升调，让考官觉得你连自己周六做过什么都在反问求证",
                        "陈述句末项滥用高升调（uptalk）会削弱确定感，听起来像在向考官发问而非自述。",
                        "ielts:speaking_intonation",
                    ),
                    (
                        "第一项末尾直接大幅降调并停顿四秒钟，后两项压低成几乎听不清的气声耳语",
                        "首项重降停死加后段失声会让考官误判话轮中断，同时触发流利度与清晰度双重扣分。",
                        "ielts:speaking_intonation",
                    ),
                    (
                        "把整句话十几个单词全部锁死在同一音高水平线上匀速平读，不做任何音高变化",
                        "零音高起伏的水平机械腔正是把 Pronunciation 死死钉在五分段的头号元凶。",
                        "ielts:speaking_intonation",
                    ),
                ],
                "英语并列列举遵循“未完微升保话轮（non-final rise）、末项稳降告结束（final fall）”的自然韵律法则。",
            ),
            _chain_drill(
                "is01_s3_d6",
                "transform",
                "live_tense_monitor",
                ["core:tense_boundary", "core:subject_verb_agreement"],
                "往事过去时 + 考场无痕自纠 + 现今单三对比链",
                [
                    "过去时间锚定：大一刚入学那会儿我特别害怕公开演讲",
                    "模拟口误顺修：上个月我参加——不好意思，是主持了一场系里的研讨会",
                    "现今单三呼应：现在导师还经常夸我控场比以前从容多了",
                ],
                "Back in my first year at university, I ____ terribly nervous about public speaking. Last month I host, ____, I hosted a department seminar, and nowadays my tutor often ____ I sound far calmer.",
                [
                    "felt",
                    "sorry, I meant",
                    "says",
                ],
                [
                    "feel",
                    "say",
                ],
            ),
            _shadow_drill(
                "is01_s3_d7",
                "transform",
                "prosody_nucleus",
                ["ielts:speaking_intonation"],
                "跟读意群微停顿、对比重音核与 Having said that 自然转折降调（无麦环境可豁免计分）",
                [
                    (
                        "Well, to be honest, I still prefer paper books, mainly because turning real pages helps me unwind.",
                        "坦白说，我还是更偏爱纸质书，主要是因为翻动真实书页能帮我放松下来。",
                    ),
                    (
                        "What stands out most is the quiet courtyard; having said that, weekday mornings are the best time to visit.",
                        "最亮眼的是那座安静的庭院；话虽如此，工作日早晨才是去那儿的最佳时段。",
                    ),
                ],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _spot_drill(
                "is01_s4_d1",
                "transfer",
                "live_tense_monitor",
                ["core:tense_boundary", "ielts:speaking_register"],
                "Stage 4 脱稿前重构：过去时漏变与公文连词一刀双修",
                "老实说，上个月我尝试了一家陶艺工坊，而且亲手拉坯真帮我忘掉了期末压力。",
                [
                    "Well, to be honest,",
                    "last month I try out a local pottery studio;",
                    "on top of that,",
                    "shaping clay by hand really helped me",
                    "forget all about my exam deadlines.",
                ],
                1,
                "last month I tried out a local pottery studio;",
                [
                    (
                        "last month I am trying out a local pottery studio;",
                        "明确过去时间状语 last month 严禁搭配现在进行时 am trying，时态边界严重冲突。",
                        "core:tense_boundary",
                    ),
                    (
                        "furthermore last month I tries out a pottery studio;",
                        "混入书面词 furthermore，且第一人称 I 误挂单三词尾 tries 又漏掉过去时。",
                        "core:subject_verb_agreement",
                    ),
                    (
                        "last month I was tried out a local pottery studio;",
                        "我是主动体验陶艺而非“被尝试”，滥加助动词 was 造成错误被动语态。",
                        "core:passive_voice",
                    ),
                ],
                "句首锚定 last month 且后文用了过去式 helped，前半句谓语须同步锁定一般过去时 tried out。",
                grammar_hint="紧盯时间状语“上个月”与后半句过去式谓语，修正前半句原形动词。",
                error_tag="core:tense_boundary",
            ),
            _shadow_drill(
                "is01_s4_d2",
                "transfer",
                "prosody_nucleus",
                ["ielts:speaking_intonation"],
                "模仿三段意群节奏、过去式连读与句末自然降调跟读",
                [
                    (
                        "Last Saturday I cycled along the canal path, and the cool breeze really cleared my head.",
                        "上周六我沿着运河步道骑了车，凉爽的微风真让我头脑清爽了不少。",
                    ),
                    (
                        "My sister loves early morning swims; having said that, I'd much rather jog at dusk.",
                        "我姐姐喜欢大清早去游泳；话虽如此，我宁愿在傍晚时分慢跑。",
                    ),
                ],
            ),
            _cue_drill(
                "is01_s4_d3",
                "spoken_register",
                ["ielts:speaking_register", "ielts:speaking_intonation", "core:tense_boundary"],
                "Part 1 脱稿开口自述：上一次户外解压经历（自然标记词 + 过去时 + 重音起伏）",
                "Part 1",
                "When was the last time you spent a few hours outdoors to relax, and what stood out about it?",
                "你上一次在户外待上几个小时放松身心是什么时候？当时有什么让你印象深刻的地方？",
                [
                    "Well, to be honest",
                    "last Saturday (past tense)",
                    "What stood out most",
                    "having said that",
                ],
                25,
                (
                    "Well, to be honest, just last Saturday I walked along the riverside trail near my flat with a friend. "
                    "What stood out most was the golden sunset reflecting right across the calm water. "
                    "Having said that, it turned quite chilly after six, so we ducked into a cosy corner café for hot chocolate."
                ),
                "坦白说，就在上周六我和朋友沿着公寓附近的河畔步道散了步。最让我印象深刻的是金色夕阳映在平静水面上的画面。话虽如此，六点以后天变得挺凉的，我们就钻进街角一家温馨的咖啡馆喝了热巧。",
                [
                    ("What stood out most was", "最让我印象深刻的是"),
                    ("Having said that", "话虽如此（自然口语转折）"),
                    ("ducked into a cosy corner café", "钻进街角一家温馨咖啡馆"),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is01_1",
                "cardType": "rule",
                "ruleTitleZh": "口语语域脱书卷气 & Pronunciation 25% 意群重音核铁律",
                "coreFormula": "Well, to be honest / What stands out most is / Having said that | 4–7 词意群微停 + 对比词重音核 + 陈述降调",
                "pitfallSummaryZh": "严禁在日常口语搬用 Moreover / Furthermore / In conclusion；哪怕单音全对，零停顿平调背诵也会让 Pronunciation 卡在 5.0–5.5。",
                "remediationRoute": {
                    "unitId": "IS01",
                    "atomId": "atom:ielts:speaking_is01",
                    "stageIndex": 2,
                    "sliceId": "is01_sl2_prosody_nucleus",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS01&stage=2",
                    "labelZh": "回看 IS01 口语自然标记与 25% 韵律重音核切片",
                },
                "variants": [
                    make_variant(
                        "is01_c1_v1",
                        "在 Part 1 聊完喜欢骑车通勤的省钱优点后，想自然补一句“不过遇上大雨天还是挺狼狈的”，最地道的口语衔接是？",
                        "Having said that, cycling in heavy rain can get pretty messy.",
                        [
                            (
                                "Notwithstanding the aforementioned fiscal merit, precipitation hinders cycling.",
                                "法律与气象公文大词堆砌，在面对面日常闲聊中背诵违和感爆表。",
                                "ielts:speaking_register",
                            ),
                            (
                                "In conclusion, all commuters ought to recognise the peril of rainy weather.",
                                "误用议论文总结套话加泛指说教，完全偏离了个人通勤体验分享。",
                                "ielts:speaking_register",
                            ),
                            (
                                "Furthermore and moreover, heavy rain makes cycling extremely delightful.",
                                "连词叠床架屋且把狼狈痛点说成极度愉快，转折语义彻底反转出错。",
                                "ielts:speaking_coherence",
                            ),
                        ],
                        "Having said that 是口语里由优点自然过渡到小槽点的最高频地道标记。",
                        speak_text="Having said that, cycling in heavy rain can get pretty messy.",
                        example_sentence="I enjoy living near the station; having said that, late-night trains can be noisy.",
                        example_zh="我喜欢住在车站附近；话虽如此，深夜列车有时会有点吵。",
                    ),
                    make_variant(
                        "is01_c1_v2",
                        "关于占雅思口语总分 25% 的 Pronunciation 评分维度，下列哪项备考策略真正踩在 7 分得分点上？",
                        "按语法意群每四到七词微停换气，把重音落在对比新信息词并保持升降调",
                        [
                            (
                                "把语速提快到每分钟两百二十词以上全程不换气，用机关枪语速掩盖发音细节",
                                "不换气高速平读会抹杀意群边界与重音核，立刻被考官识破为机械背稿而压分。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "强行模仿夸张的戏剧腔伦敦贵族口音，只要有一个词带本国口音就彻底放弃流利度",
                                "官方评分标准高度包容可清晰听懂的口音，刻意拿腔拿调反而破坏自然沟通节奏。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "把每个陈述句的句末单词全部向上挑成高升调，让整场回答听起来充满疑问悬念",
                                "陈述确定观点时句尾滥用高升调会传达不确定与犹豫感，违背英语语调表意功能。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "意群切分（chunking）、句子重音核（nuclear stress）与自然语调起伏才是 Pronunciation 冲 7 的真核心。",
                        speak_text="What stands out most is the rooftop garden, mainly because the view at dusk is stunning.",
                    ),
                    make_variant(
                        "is01_c1_v3",
                        "口语里想突出某个地方或经历“最亮眼、最让人印象深刻的一点”，哪组开场最地道鲜活？",
                        "What stands out most is the warm lighting around the wooden bookshelves.",
                        [
                            (
                                "Pursuant to my primary observation, the illumination parameter is optimal.",
                                "实验报告与合同公文词混搭，完全不像真人在聊一家喜欢的书店。",
                                "ielts:speaking_register",
                            ),
                            (
                                "To sum up the aforementioned chart data, the lighting ranks number one.",
                                "误把写作图表总结模板套进现场口语，连不存在的 chart data 都背了出来。",
                                "ielts:speaking_register",
                            ),
                            (
                                "Firstly is warm light, secondly is wooden shelf, thirdly is very quiet.",
                                "Firstly/secondly 副词直接充当主语接系动词 is，属于严重中式语法残缺。",
                                "core:clause_boundary",
                            ),
                        ],
                        "What stands out most is... 既能自然前置焦点，又能引导出具体生动的画面细节。",
                        speak_text="What stands out most is the warm lighting around the wooden bookshelves.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is01_2",
                "cardType": "rule",
                "ruleTitleZh": "口语过去时 & 单三实时监听回路与半秒无痕自纠法",
                "coreFormula": "听 Did / last... 秒切 V-ed | 谈 she / he / my friend 常态必挂 -s | 嘴瓢顺修 — sorry, I meant [V-ed/V-s] —",
                "pitfallSummaryZh": "切勿听到过去问句仍全程裸奔动词原形；一旦脱口说漏时态或单三，不要惊慌停摆或装作没事，半秒顺势自纠反而加分。",
                "remediationRoute": {
                    "unitId": "IS01",
                    "atomId": "atom:ielts:speaking_is01",
                    "stageIndex": 2,
                    "sliceId": "is01_sl3_live_tense_monitor",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS01&stage=2",
                    "labelZh": "回看 IS01 过去时与单三实时自检机制切片",
                },
                "variants": [
                    make_variant(
                        "is01_c2_v1",
                        "考官提问 'Did you learn how to swim when you were in primary school?'，哪句回答在时态与口语度上最精准？",
                        "Actually, my dad taught me basic breaststroke back when I was eight.",
                        [
                            (
                                "Yes, my dad teach me swimming when I am eight years old in summer.",
                                "明确童年往事却把谓语 teach 与系动词 am 全说成一般现在时，典型过去时漏变。",
                                "core:tense_boundary",
                            ),
                            (
                                "With reference to aquatic education, youngsters ought to acquire swimming skills.",
                                "用书面公文套话空谈青少年应该学游泳，完全回避了“你小时候学没学”的提问。",
                                "ielts:speaking_register",
                            ),
                            (
                                "No, I was never learn how to swim during my primary school years.",
                                "was never learn 把系动词与动词原形硬拼在一起，过去未学过应说 never learnt。",
                                "core:double_verb",
                            ),
                        ],
                        "听见 Did you... when you were... 毫秒级镜像锁定过去式 taught 与 was，语域亲切自然。",
                        speak_text="Actually, my dad taught me basic breaststroke back when I was eight.",
                    ),
                    make_variant(
                        "is01_c2_v2",
                        "在口语中介绍好友的日常作息，哪一句彻底避开了单三漏变与双谓语陷阱？",
                        "My close friend works night shifts at a clinic, so she usually sleeps until noon.",
                        [
                            (
                                "My closest friend work night shifts at a hospital, so she usually sleep until noon.",
                                "两个单数第三人称分句连续漏掉动词词尾 -s（work / sleep），触发基础语法扣分。",
                                "core:subject_verb_agreement",
                            ),
                            (
                                "My closest friend is work night shifts, furthermore she is sleep until midday.",
                                "两处连续出现 is + 动词原形的双谓语硬伤，且混入生硬书面词 furthermore。",
                                "core:double_verb",
                            ),
                            (
                                "My closest friend worked night shifts every day now, so she slept every morning.",
                                "句中有明确现今习惯词 now，却胡乱套用过去式 worked 与 slept 导致时间错乱。",
                                "core:tense_boundary",
                            ),
                        ],
                        "描述单数第三人称当前的规律作息，主从并列分句谓语 works 与 sleeps 均须准确挂上 -s。",
                        speak_text="My close friend works night shifts at a clinic, so she usually sleeps until noon.",
                    ),
                    make_variant(
                        "is01_c2_v3",
                        "正在流利讲述去年旅行经历时嘴瓢说出 'Last autumn we take a sleeper train...'，最符合 Band 7+ 标准的临场反应是？",
                        "微停半拍自然补一句 sorry, we took a sleeper train 并顺畅继续往下讲",
                        [
                            (
                                "干脆将错就错，把后续沿途看到的风景与住过的旅馆全部统一降级成一般现在时原形动词硬撑到底",
                                "为掩饰一处口误而故意让全段时态崩盘，会被判为缺乏基本过去时掌控能力。",
                                "core:tense_boundary",
                            ),
                            (
                                "当场捂脸停顿六秒钟小声嘟囔中文抱怨说错了，消极等待考官点头鼓励之后才敢重新开口继续",
                                "夹杂母语懊恼加长停顿会直接击穿流利度评分防线，令考场沟通陷入尴尬。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "立刻生硬背诵一句 'In conclusion, railway transportation is beneficial' 强行结束回答",
                                "靠驴唇不对马嘴的大作文套话仓皇逃跑，不仅救不回语法还会叠加背诵扣分。",
                                "ielts:speaking_register",
                            ),
                        ],
                        "自然轻巧的自我修正（sorry, we took...）完全符合真人口语特征，既保住 GRA 又不伤流利度。",
                        speak_text="Last autumn we take, sorry, we took a sleeper train up to Edinburgh.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 2. IS02 — Part 1 Golden 3-Sentence Fast Reply (20-25s Rhythm Across 4 Core Topics)
# =============================================================================
_IS02_BEFORE = (
    "Yes, I like my neighbourhood because it has many trees and is very convenient for walking. "
    "Near my flat, there is a small bakery, and there is a canal path where I run after class. "
    "Before, the main road was very noisy, and now the side streets are quiet."
)
_IS02_AFTER = (
    "What I love most is how leafy and walkable my neighbourhood feels. Just five minutes from my "
    "flat, there's a family-run bakery and a shaded canal path where I jog after classes. It used "
    "to feel a bit noisy near the main road, whereas nowadays the side streets stay wonderfully calm."
)

IS02: Dict[str, Any] = {
    "unitId": "IS02",
    "atomId": "atom:ielts:speaking_is02",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 2,
    "code": "IS02",
    "titleZh": "Part 1 日常快答黄金三句式（直答态度 → 具象细节画面 → 今昔/场景微对比收束）",
    "subtitleZh": "终结两词冷场短答与九十秒超时背稿：横跨工作学习、居住街区、日常习惯与休闲话题稳控 20–25 秒松弛对话",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.2"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 Part 1 回答太短像审讯冷场，拼命背满九十秒长篇大论却反而被考官抬手打断压分？",
        "scenarioContextZh": "Part 1 是 4–5 分钟的快节奏破冰问答（约 10–12 道小题）！只蹦两个词（'Yes, sometimes.'）逼得考官连追三句 Why，直接暴露无力扩展（FC 封顶 5 分）；反之把一道小题背成 90 秒微型演讲，既透出浓烈背稿味又侵占后续题量。黄金甜区正是 20–25 秒、3 句层次分明的自然个人快答！",
        "contrastivePair": _pair(
            "Yes, sometimes. I like parks because parks are good for my physical health.",
            "前句两词干瘪冷场，后句重复题干名词加泛泛空话 good for my health，毫无个人生活画面。",
            "I'm actually quite fond of local parks. Most Sunday mornings I grab a flat white and read on a bench by the pond. Having said that, I tend to stay indoors whenever it's pouring with rain.",
            "第 1 句程度词直答态度 + 第 2 句周日买咖啡湖边看书具象微画面 + 第 3 句晴雨场景微对比收尾，恰好 22 秒地道闭环！",
        ),
        "cognitiveInsightZh": "Part 1 黄金 20–25 秒三句公式：① 直答态度 + 频率/程度微修饰（绝不机械复读题干原句）；② 锚定一幕个人具象细节（具体时间 + 具体角落 + 具体小动作，拒绝空喊 convenient / healthy）；③ 用今昔对比（used to vs nowadays）或情境微对比（weekdays vs weekends）轻巧收官，把话轮优雅交还考官。",
        "entryQuickCheck": make_quick_check(
            "is02_s1_qc",
            "考官在 Part 1 问 'Do you often cook meals at home?'，哪一种回答最精准踩中 20–25 秒黄金三句式节拍？",
            "Fairly often, actually. Weeknights I whip up quick pasta, whereas weekends I try street food with friends.",
            [
                (
                    "Yes, sometimes. Because cooking meals in my kitchen after class is delicious and healthy.",
                    "无主句的 because 残缺从句配泛泛空话 delicious and healthy，缺乏任何个人具体做菜细节。",
                    "ielts:speaking_underdeveloped",
                ),
                (
                    "From historical, nutritional, economic and environmental perspectives, domestic culinary behaviour comprises four major pillars.",
                    "把日常做饭闲聊背成九十秒学术百科全书导论，考官五秒内就会抬手打断并标记背诵嫌疑。",
                    "ielts:speaking_register",
                ),
                (
                    "Yes, I often cook meals at home because cooking meals at home is something I often do on weekdays.",
                    "原封不动机械复读考官题干词汇绕圈车轱辘话，零同义换词与零新信息推进。",
                    "ielts:speaking_cliche",
                ),
            ],
            "第 1 句 Fairly often, actually 直答频率 → 第 2 句工作日快手做意面具象画面 → 第 3 句周末与朋友尝街头小吃微对比收束，节奏松弛自然。",
            speak_text="Fairly often, actually. Weeknights I whip up quick pasta, whereas weekends I try street food with friends.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is02_sl1_hedged_opener",
                "branchTag": "direct_hedged_opener",
                "badge": "快答第 1 句 · 态度直答与同义换壳",
                "headlineZh": "第一句（5 秒）：用程度/频率修饰直答真实态度，严禁机械复读题干原词",
                "explanationZh": "考官问 'Do you like rainy days?'，千万别机器人式复读 'Yes, I like rainy days.'！高分选手第一句用程度或情境词换壳直答：喜欢就说 'I'm actually quite keen on light drizzle,'，一般般或没空就坦诚说 'Not as much as I'd like, to be honest,' 或 'It really depends on whether I'm stuck commuting.' 诚实比硬编伟大爱好自然十倍！",
                "formulaText": "喜欢: I'm quite keen on / really into... | 较少/看情况: Not as often as I'd like, / It depends on...",
                "contrastivePair": _pair(
                    "Q: Do you enjoy mornings? -> A: Yes, I enjoy mornings very much.",
                    "100% 照抄题干动词 enjoy 与名词 mornings，词汇改写得分为零且语气呆板。",
                    "I'm definitely more of an early bird, especially when the flat is still completely quiet.",
                    "用地道习语 early bird 同义替换喜欢早起，顺带勾出清晨家里安静的微语境。",
                ),
                "microCheck": make_quick_check(
                    "is02_s2_qc1",
                    "考官问 'Do you often visit art galleries?'，如果你平时其实很少去，哪句第一句开场既诚实又最显 Band 7+ 口语功底？",
                    "Not as often as I'd like, to be honest, mainly because coursework keeps my weekends pretty full.",
                    [
                        (
                            "No, never. Art galleries are boring.",
                            "四个词生硬封死话题且语气唐突，逼得考官不得不追问为什么，瞬间暴露扩展乏力。",
                            "ielts:speaking_underdeveloped",
                        ),
                        (
                            "Yes, I visit art galleries every day because art galleries cultivate citizens' aesthetic literacy.",
                            "明明不常去却硬编天天去，后面立刻圆不下去只能靠背诵空洞口号硬撑。",
                            "ielts:speaking_cliche",
                        ),
                        (
                            "No, I do not often visit art galleries because I do not often visit art galleries.",
                            "原样照搬题干词组反复兜圈，既无词汇改写也无真实原因展开。",
                            "ielts:speaking_underdeveloped",
                        ),
                    ],
                    "Not as often as I'd like, to be honest 是应对冷门或低频话题的高频诚实起手式，顺势引出学业忙碌的真实原因。",
                    speak_text="Not as often as I'd like, to be honest, mainly because coursework keeps my weekends pretty full.",
                ),
            },
            {
                "sliceId": "is02_sl2_micro_scene",
                "branchTag": "sensory_detail_anchor",
                "badge": "快答第 2 句 · 具象微画面锚定",
                "headlineZh": "第二句（10 秒）：用“时段 + 具体角落 + 微动作”替换空洞套话 convenient / healthy",
                "explanationZh": "凡是想脱口说 'because it is good for my health / very convenient' 的瞬间立刻刹住！考官一天听五十遍这种笼统空话。把抽象形容词翻译成一帧看得见的日常小镜头：不说学习忙，说 'spend weekday mornings sorting lab data in a quiet library booth'；不说交通方便，说 'hop on line two right outside my gate and reach campus in fifteen minutes'。",
                "formulaText": "[具体时段 Most weekday mornings] + [具体微场景 in a corner booth / on the metro] + [具象动作]",
                "contrastivePair": _pair(
                    "I like drinking coffee every morning because it is very convenient and beneficial for my study.",
                    "convenient 与 beneficial 空洞乏味，放进任何话题都能套，毫无画面辨识度。",
                    "Brewing a mug of pour-over coffee at seven helps me wake up before tackling morning seminars.",
                    "七点手冲一杯咖啡、赶在早间研讨课前醒神，真实工作学习气息扑面而来。",
                ),
                "microCheck": make_quick_check(
                    "is02_s2_qc2",
                    "回答 Part 1 工作/学习话题 'What does a typical study or work morning look like for you?' 时，哪句第二句最具象鲜活？",
                    "Most weekdays I grab a window desk in the science library at half eight to clear my reading list.",
                    [
                        (
                            "My morning study is always exceedingly significant, beneficial, meaningful and important for my future.",
                            "连续堆砌四个同义抽象大词却没写出半个真实动作，听完依然不知道你早上在干什么。",
                            "ielts:speaking_cliche",
                        ),
                        (
                            "Students across the whole nation ought to study diligently every morning for societal prosperity.",
                            "再次滑向大作文宏大叙事口号，把个人作息问答答成了青年倡议书。",
                            "ielts:speaking_register",
                        ),
                        (
                            "Morning is good. Library is big. Books are many.",
                            "三句幼儿电报式主系表短句，既无词汇搭配也无连贯从句衔接。",
                            "ielts:speaking_underdeveloped",
                        ),
                    ],
                    "锁定时间（half eight）、空间（window desk in the science library）与动作（clear my reading list），十秒立住高分画面。",
                    speak_text="Most weekdays I grab a window desk in the science library at half eight to clear my reading list.",
                ),
            },
            {
                "sliceId": "is02_sl3_contrast_close",
                "branchTag": "micro_contrast_close",
                "badge": "快答第 3 句 · 今昔/场景微对比收束",
                "headlineZh": "第三句（7–10 秒）：用“过去 vs 现在”或“工作日 vs 周末”微对比优雅踩刹车",
                "explanationZh": "很多考生讲完第二句不知道怎么收尾，结果要么戛然而止，要么越扯越远讲满一分半钟被考官打断。最漂亮的第 3 句刹车片是“五秒微对比”：① 今昔对比（'I used to..., whereas nowadays I...'，顺带秀出双时态切换拿 GRA 高分！）；② 场景对比（'On weekdays I..., whereas at weekends I...' 或 'unless I'm swamped with deadlines'），稳稳停在 20–25 秒！",
                "formulaText": "今昔收尾: I used to [V], whereas nowadays I [V]... | 情境收尾: At weekends, though, I tend to... / unless...",
                "contrastivePair": _pair(
                    "So I like cycling, and cycling has five advantages: first..., second..., third..., fourth..., fifth...",
                    "在 Part 1 罗列五点好处拖成 90 秒小型演讲，考官被迫抬手打断，节奏感全毁。",
                    "I used to take crowded buses, whereas nowadays cycling along the river wakes me up far better.",
                    "用 used to 与 whereas nowadays 自然带出过去挤公交与如今沿河骑行的对比，22 秒干净收官。",
                ),
                "microCheck": make_quick_check(
                    "is02_s2_qc3",
                    "关于 Part 1 单道小题的时长把控与收尾方式，下列哪项最符合考场实战高分节奏？",
                    "控制在 20–25 秒三句话左右，第三句可用今昔或平日周末微对比自然落降调收束",
                    [
                        (
                            "每道 Part 1 小题都必须强行讲满九十秒直到考官开口打断，否则考官会认为你词汇量匮乏",
                            "Part 1 题量大节奏快，频繁超时迫使考官打断会暴露背稿或缺乏交际分寸感。",
                            "ielts:speaking_underdeveloped",
                        ),
                        (
                            "每道题只回答不超过四个单词，把所有精力留到五分钟之后的 Part 2 独白再开口",
                            "考官从坐下第一分钟就开始累计四维印象分，Part 1 全程蹦单词会直接锁定低分起评线。",
                            "ielts:speaking_underdeveloped",
                        ),
                        (
                            "每一道小题收尾都必须加上一句 'That is the end of my speech, thank you examiner'",
                            "口语考试是自然面对面交谈而非舞台演讲比赛，加演讲谢幕词极其僵硬做作。",
                            "ielts:speaking_register",
                        ),
                    ],
                    "20–25 秒三句流既有充实画面与双时态对比，又能保持双向对话的轻快呼吸感。",
                    speak_text="I used to take crowded buses, whereas nowadays cycling along the river wakes me up far better.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is02_bac_neighbourhood",
            "title": "Part 1 居住街区快答：从 5.5 平淡罗列短句到 7.5 黄金三句流",
            "promptContextZh": "考官提问：What do you like most about the neighbourhood where you live?（演练 20–25 秒直答态度 → 五分钟街角微画面 → 今昔微对比收尾！）",
            "beforeLabel": "Band 5.5 平淡罗列口语原答",
            "draftBefore": _IS02_BEFORE,
            "afterLabel": "Band 7.0+ 自然地道口语答法",
            "draftAfter": _IS02_AFTER,
            "speakTextAfter": _IS02_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "is02_sp1",
                    _IS02_BEFORE,
                    _IS02_AFTER,
                    "Yes, I like my neighbourhood because it has many trees and is very convenient for walking.",
                    "What I love most is how leafy and walkable my neighbourhood feels.",
                    "LR 破除复读与平白话",
                    "机械照抄题干 like my neighbourhood 并堆叠 many trees / very convenient 等大白话，缺乏鲜明街区气质。",
                    "用 What I love most is 直击题眼，把“树多好走路”凝练为绿树成荫且适合步行的地道词组（leafy and walkable）。",
                ),
                make_surgery_point(
                    "is02_sp2",
                    _IS02_BEFORE,
                    _IS02_AFTER,
                    "Near my flat, there is a small bakery, and there is a canal path where I run after class.",
                    "Just five minutes from my flat, there's a family-run bakery and a shaded canal path where I jog after classes.",
                    "FC 具象微画面升级",
                    "连排两个单调的 there is 短句平铺罗列面包店与河道，缺少具体步行距离与质感修饰。",
                    "缩焦到公寓步行五分钟距离，用口语缩略 there's 串联家庭烘焙店与树荫运河慢跑道，一句话立住生活烟火气。",
                ),
                make_surgery_point(
                    "is02_sp3",
                    _IS02_BEFORE,
                    _IS02_AFTER,
                    "Before, the main road was very noisy, and now the side streets are quiet.",
                    "It used to feel a bit noisy near the main road, whereas nowadays the side streets stay wonderfully calm.",
                    "GRA 今昔微对比收束",
                    "用生硬的 Before..., and now... 平接两句主系表，既缺少对比连词，也未能展示过去习惯结构。",
                    "升级为 used to ... whereas nowadays ... 今昔微对比，展示过去与现在双时态自如切换，23 秒优雅收官。",
                ),
            ],
            "reusableChunks": [
                _chunk(
                    "how leafy and walkable my neighbourhood feels",
                    "我住的街区绿树成荫、特别适合步行的感觉",
                    "What I appreciate most is how leafy and walkable my neighbourhood feels in early autumn.",
                    "我最欣赏的是初秋时节我住的街区那种绿树成荫、格外适合步行的感觉。",
                ),
                _chunk(
                    "a family-run bakery just five minutes from my flat",
                    "离我公寓仅五分钟路程的一家家庭经营烘焙店",
                    "There is a family-run bakery just five minutes from my flat that bakes fresh sourdough.",
                    "离我公寓仅五分钟路程有一家每日现烤酸面包的家庭烘焙店。",
                ),
                _chunk(
                    "used to feel a bit noisy, whereas nowadays",
                    "以前觉得有点吵，而如今……（高分今昔微对比收束）",
                    "Our street used to feel a bit noisy, whereas nowadays traffic calming keeps evenings quiet.",
                    "我们这条街以前觉得有点吵，而如今限速降噪措施让夜晚保持得很安静。",
                ),
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _spot_drill(
                "is02_s3_d1",
                "discriminate",
                "direct_hedged_opener",
                ["ielts:speaking_register", "ielts:speaking_cliche"],
                "Part 1 第 1 句换壳：戒掉机械复读与公文套话",
                "我其实挺迷自己在家做饭的，尤其是周末晚上有空琢磨新菜谱的时候。",
                [
                    "Yes, I enjoy cooking meals at home according to three formal aspects,",
                    "especially on Sunday evenings",
                    "when I finally have spare time",
                    "to experiment with new stir-fry recipes.",
                ],
                0,
                "I'm actually quite keen on home cooking,",
                [
                    (
                        "With reference to domestic gastronomy, citizens approve of cooking,",
                        "公文套话加泛指 citizens 严重脱离个人口语语境，且与后半句第一人称 I 脱节。",
                        "ielts:speaking_register",
                    ),
                    (
                        "Yes, I enjoy cooking meals at home,",
                        "原封不动机械照抄题干动词与名词短语，零同义换壳改写，开场语气平淡呆板。",
                        "ielts:speaking_cliche",
                    ),
                    (
                        "In conclusion, home cooking is exceedingly advantageous,",
                        "开口第一句就用结尾总结词 In conclusion 加书面大词 exceedingly，语域荒谬。",
                        "ielts:speaking_register",
                    ),
                ],
                "用 I'm actually quite keen on home cooking 同义替换题干 enjoy cooking meals at home，地道且顺畅接住后文状语。",
                grammar_hint="观察后半句第一人称周末试新菜谱的轻松语境，把句首复读公文腔换成自然态度开场。",
                error_tag="ielts:speaking_register",
            ),
            _chain_drill(
                "is02_s3_d2",
                "transform",
                "sensory_detail_anchor",
                ["ielts:speaking_underdeveloped"],
                "工作与学习话题（Work/Study）22 秒黄金三句组装",
                [
                    "第 1 句直答状态：老实说，这学期我的专业课表排得相当满",
                    "第 2 句具象画面：大多数工作日上午我都会扎在实验室整理测试数据",
                    "第 3 句微对比收束：不过到了周五下午，节奏就会轻松不少，能去球场打会儿球",
                ],
                "____, my timetable this semester is fairly packed. ____, I spend three hours sorting test data in our campus lab. ____, Friday afternoons feel much lighter, so I usually play badminton with classmates.",
                [
                    "To be honest",
                    "Most weekday mornings",
                    "By contrast",
                ],
                [
                    "In conclusion",
                    "Pursuant to schedule",
                ],
            ),
            _mcq_drill(
                "is02_s3_d3",
                "discriminate",
                "micro_contrast_close",
                ["ielts:speaking_underdeveloped"],
                "家乡与居住地话题（Hometown）分寸把控：拒绝 90 秒百科背稿",
                "B",
                "male",
                "My hometown is a medium-sized coastal city. Growing up, the harbour area was mostly old warehouses, whereas nowadays it has been turned into a lively boardwalk for evening walks.",
                "is02_s3_d3_q1",
                "当考官在 Part 1 问 'Has your hometown changed much in recent years?' 时，为什么上述 22 秒回答比背诵 90 秒城市 GDP 与历史沿革得分更高？",
                "紧扣个人成长视角，用昔日老仓库与如今海滨步道一幕今昔微对比展现真实观察与双时态功底",
                [
                    (
                        "因为考官严格禁止考生在口语考试中提及任何与经济、建筑或城市历史相关的英语名词",
                        "雅思并无此类词汇禁令，扣分根源在于背诵与自己生活无关的政府工作报告式套话。",
                        "ielts:speaking_cliche",
                    ),
                    (
                        "因为 Part 1 规定每道题最多只能说两句话，一旦说出第三句话系统就会自动扣除流利度分数",
                        "官方从未硬限句子数量，三句左右（20–25 秒）是兼顾充分展开与对话交互的自然区间。",
                        "ielts:speaking_underdeveloped",
                    ),
                    (
                        "因为只要在句子中间塞进一个连词 whereas，就算前后逻辑完全不通也能直接保送口语八分",
                        "连词必须承载真实语义对比，生搬硬套连词而内容空洞同样会在连贯性上失分。",
                        "ielts:speaking_coherence",
                    ),
                ],
                "Part 1 考的是 personal everyday conversation：一处亲眼见证的海港今昔变化，远胜九十秒空洞的旅游宣传册背诵。",
            ),
            _spot_drill(
                "is02_s3_d4",
                "discriminate",
                "sensory_detail_anchor",
                ["ielts:speaking_cliche"],
                "Part 1 第 2 句去空话：把“对大脑好”升级为通勤微场景",
                "我每天通勤路上都爱听历史播客，主要是因为二十分钟一集的故事能让早高峰地铁过得飞快。",
                [
                    "I listen to history podcasts",
                    "almost every morning,",
                    "because audio media is exceedingly good for my brain,",
                    "especially when line two gets crowded.",
                ],
                2,
                "mainly because short episodes make my metro ride fly by,",
                [
                    (
                        "for the reason that podcasts cultivate citizens' intellect,",
                        "for the reason that 啰嗦生硬，且泛指 citizens 与后文自己挤地铁二号线毫无衔接。",
                        "ielts:speaking_register",
                    ),
                    (
                        "because listening podcasts is convenient and beneficial,",
                        "listening 后漏介词 to，且再次跌回 convenient and beneficial 空洞套话泥潭。",
                        "core:verb_valency",
                    ),
                    (
                        "so in conclusion it improves my brainpower a lot,",
                        "句中尚未结束就乱塞 in conclusion，且仍停留在抽象空洞的口号层面。",
                        "ielts:speaking_register",
                    ),
                ],
                "用 twenty-minute episodes make my metro ride fly by 具象描绘早高峰地铁解闷体验，瞬间告别空洞套话。",
                grammar_hint="后半句提到了拥挤的地铁二号线，把中间空洞的“对大脑好”换成贴合通勤体验的具体表达。",
                error_tag="ielts:speaking_cliche",
            ),
            _chain_drill(
                "is02_s3_d5",
                "transform",
                "micro_contrast_close",
                ["core:tense_boundary"],
                "日常作息习惯（Daily Habits）三句式：早起偏好 + 晨间动作 + 例外收束",
                [
                    "第 1 句直答偏好：我绝对更偏向早起型作息",
                    "第 2 句晨间细节：我通常七点半泡杯热红茶，趁安静梳理当天待办清单",
                    "第 3 句例外收尾：除非赶上期末截止周不得不熬夜改稿",
                ],
                "____, especially during term time. I usually brew a mug of black tea around half seven and map out my daily tasks, ____ a major project deadline ____ me up past midnight.",
                [
                    "I'm definitely more of an early bird",
                    "unless",
                    "keeps",
                ],
                [
                    "Furthermore citizens wake early",
                    "kept",
                ],
            ),
            _mcq_drill(
                "is02_s3_d6",
                "discriminate",
                "direct_hedged_opener",
                ["ielts:speaking_underdeveloped"],
                "低频冷门话题（如戴手表/看星星）的诚实三句救场法",
                "A",
                "female",
                "Hardly ever these days, to be honest. Since I always have my phone in my pocket, checking the time on a wristwatch feels a bit redundant, though I still wear an old leather one for formal interviews.",
                "is02_s3_d6_q1",
                "考官问到冷门日常题 'Do you wear a watch every day?'，如果你其实根本不戴，上述示范如何用三句稳拿 Band 7+？",
                "坦诚用频率短语直答几乎不戴，给出手机看时间更顺手的真实原因，再补上正式面试才戴皮表的小例外",
                [
                    (
                        "强行编造自己收藏了二十块瑞士古董机械表，结果说到第二句想不出机芯英文词当场卡壳十秒",
                        "虚构不熟悉的专业领域极易因词汇断档而严重卡顿，在考场上得不偿失。",
                        "ielts:speaking_coherence",
                    ),
                    (
                        "直接冷冷回答一句 'No, I hate watches, next question please' 命令考官立刻换下一道题",
                        "拒绝展开话题并指挥考官跳题违反基本交际礼仪，流利度与语域双双大跌。",
                        "ielts:speaking_underdeveloped",
                    ),
                    (
                        "背诵一段“时间就是生命，当代青年应当珍惜每一秒钟光阴”的励志名言来凑够三十秒时长",
                        "用无关励志鸡汤偷换“戴不戴手表”的具体生活提问，属于典型跑题背模板。",
                        "ielts:speaking_cliche",
                    ),
                ],
                "遇到“否定/不常做”的 Part 1 小题，套用“坦诚低频（Hardly ever）→ 现实替代原因 → 特殊场合微例外”照样轻松撑起 22 秒高质量回答！",
            ),
            _shadow_drill(
                "is02_s3_d7",
                "transform",
                "micro_contrast_close",
                ["ielts:speaking_intonation"],
                "跟读 Part 1 休闲与习惯话题“具象画面 + 今昔微对比”20 秒丝滑语流",
                [
                    (
                        "I'm really into weekend hiking, mainly because mountain trails get me away from laptop screens.",
                        "我特别喜欢周末徒步，主要是因为山间步道能让我远离电脑屏幕。",
                    ),
                    (
                        "I used to stay up late scrolling on my phone, whereas nowadays I read fiction before eleven.",
                        "我以前常熬夜刷手机，而如今我会在十一点前看会儿小说。",
                    ),
                ],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _compose_drill(
                "is02_s4_d1",
                "micro_contrast_close",
                ["core:tense_boundary", "ielts:speaking_underdeveloped"],
                "Part 1 第 3 句主动微造句：今昔休闲习惯微对比收尾",
                "我以前周末常去拥挤的商场闲逛，而如今我更喜欢在安静的河畔公园骑车。（请使用 used to 与 whereas nowadays 完成口语今昔对比句）",
                "Part 1 日常休闲与周末习惯",
                "I used to ... at weekends, whereas nowadays I prefer ...",
                ["used to", "crowded malls", "whereas nowadays", "riverside park"],
                ["used to", "whereas"],
                [
                    "I used to hang out in crowded shopping malls at weekends, whereas nowadays I prefer cycling in a quiet riverside park.",
                    "I used to wander around crowded malls at weekends, whereas nowadays I much prefer cycling through a quiet riverside park.",
                ],
                "I used to hang out in crowded shopping malls at weekends, whereas nowadays I prefer cycling in a quiet riverside park.",
                "Previously I frequented busy commercial centres on Saturdays, whereas nowadays I favour cycling along peaceful riverside trails.",
                "注意 used to 后面接动词原形（hang out / wander），whereas nowadays 后半句切回一般现在时（prefer）。",
                "core:tense_boundary",
            ),
            _shadow_drill(
                "is02_s4_d2",
                "transfer",
                "sensory_detail_anchor",
                ["ielts:speaking_intonation"],
                "完整跟读一段 22 秒 Part 1 黄金三句式满分示范（注意三句间的换气与对比重音）",
                [
                    (
                        "I'm quite fond of quiet weekday mornings. Grabbing a fresh pastry and planning my schedule at eight sets a calm tone for the day.",
                        "我很喜欢安静的工作日早晨。八点钟买块新鲜点心、梳理当天日程能为一整天定下从容基调。",
                    ),
                    (
                        "At weekends, though, I happily sleep in until nine and cook brunch with my flatmates.",
                        "不过到了周末，我会开心地睡到九点，再和室友一起做早午餐。",
                    ),
                ],
            ),
            _cue_drill(
                "is02_s4_d3",
                "direct_hedged_opener",
                ["ielts:speaking_underdeveloped", "ielts:speaking_intonation"],
                "Part 1 限时 25 秒脱稿快答：日常高效学习/工作时段偏好",
                "Part 1",
                "What time of day do you feel most focused for studying or working, and why?",
                "一天当中哪个时段你觉得学习或工作最能集中注意力？为什么？",
                [
                    "definitely a morning person",
                    "specific desk / coffee scene",
                    "whereas late at night",
                    "20–25s crisp stop",
                ],
                25,
                (
                    "I'm definitely sharpest between eight and eleven in the morning. "
                    "Sitting at a sunny corner desk with a mug of black coffee helps me power through tough reading tasks without checking my phone. "
                    "By contrast, my focus drops off after nine at night, so I save evenings for light revision or music."
                ),
                "我早上八点到十一点之间头脑绝对最清醒。端杯黑咖啡坐在洒满阳光的角落书桌前，能帮我不看手机一口气啃下硬核阅读任务。相比之下，晚上九点以后我的注意力就会下滑，所以我把晚间留给轻松复习或听音乐。",
                [
                    ("definitely sharpest between eight and eleven", "早上八到十一点头脑最清醒"),
                    ("power through tough reading tasks", "一口气高效攻克硬核阅读任务"),
                    ("my focus drops off after nine", "九点以后我的注意力开始下滑"),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is02_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 1 黄金 20–25 秒三句流：破除两词冷场与九十秒超时背稿",
                "coreFormula": "第 1 句程度/频率换壳直答 (5s) -> 第 2 句时段+角落+微动作画面 (10s) -> 第 3 句今昔/场景微对比刹车 (7s)",
                "pitfallSummaryZh": "既不可只答 Yes, sometimes 逼考官挤牙膏，也不可把日常小题背成 90 秒学术演讲；遇低频话题用 Not as often as I'd like 诚实展开。",
                "remediationRoute": {
                    "unitId": "IS02",
                    "atomId": "atom:ielts:speaking_is02",
                    "stageIndex": 2,
                    "sliceId": "is02_sl1_hedged_opener",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS02&stage=2",
                    "labelZh": "回看 IS02 Part 1 黄金三句快答公式切片",
                },
                "variants": [
                    make_variant(
                        "is02_c1_v1",
                        "考官在 Part 1 问 'Do you often take public transport?'，下列哪句第一句开场既自然避开了原词照抄，又最利于接出第二句细节？",
                        "Pretty much every weekday, actually, since the underground stops right outside my building.",
                        [
                            (
                                "Yes, I often take public transport because public transport is very public.",
                                "100% 复读题干词组且同义反复毫无信息增量，词汇与流利度印象分直接垫底。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "From an urban infrastructure governance perspective, mass transit mitigates carbon emissions.",
                                "把个人出行习惯小题答成城市交通政策论文，语域严重跑偏。",
                                "ielts:speaking_register",
                            ),
                            (
                                "Yes, bus and train every day, public transport very fast and cheap.",
                                "无谓语中式电报碎词拼接，完全不具备英语完整主谓句结构。",
                                "ielts:speaking_underdeveloped",
                            ),
                        ],
                        "用 Pretty much every weekday, actually 直答频率，并顺手把 public transport 具象化为楼下的 underground。",
                        speak_text="Pretty much every weekday, actually, since the underground stops right outside my building.",
                    ),
                    make_variant(
                        "is02_c1_v2",
                        "被问到自己平时几乎不做的活动（例如 'Do you often go camping?'）时，最稳妥自然的 Part 1 三句式策略是？",
                        "坦诚回答平时很少去，解释课业忙碌的真实原因，再补一句秋天想试试短途露营",
                        [
                            (
                                "硬着头皮谎称自己每周都去雪山野营，结果讲到搭帐篷装备时卡在半空憋不出英文词",
                                "考场临时编造陌生经历极易导致词汇断链与长停顿，真实简单的话题反而最好发挥。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "只吐出一个冷冰冰的否定单词然后一言不发盯着考官沉默等待下一道问题",
                                "单字拒答会让考官无法采集到任何词汇语法样本，只能按最低档给分。",
                                "ielts:speaking_underdeveloped",
                            ),
                            (
                                "背诵一段九十秒的野外生存十大安全守则科普百科条文来强行填满答题时间",
                                "背诵客观科普条文与“你常不常去露营”的个人体验提问毫不相干。",
                                "ielts:speaking_register",
                            ),
                        ],
                        "“诚实低频 + 真实生活阻碍 + 轻量愿望/例外收尾”能让任何冷门题都在 20 秒内答得真诚又饱满。",
                        speak_text="Hardly ever, to be honest, mainly because packing gear takes ages, though I'd love to try autumn glamping.",
                    ),
                    make_variant(
                        "is02_c1_v3",
                        "在 Part 1 考试中，如果你发现自己已经连续说了快四十秒还在罗列第四条理由，最聪明的临场收束动作是？",
                        "用一句简短的个人日常感受降调利落收尾，把话轮自然交回考官推进下一题",
                        [
                            (
                                "继续加速背完剩下的第五条和第六条模板理由，哪怕考官已经抬手示意下一题也绝不停嘴",
                                "无视考官话轮切换信号强行抢话背稿，会坐实机械背诵痕迹并破坏交际互动。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "在句尾高声宣布 'In conclusion, my speech has demonstrated four major arguments'",
                                "把日常聊天当成辩论赛结辩陈词，语域极度生硬违和。",
                                "ielts:speaking_register",
                            ),
                            (
                                "突然停在半截不说完谓语动词，直接低头沉默假装信号中断",
                                "半句悬空断尾会造成语法结构残缺与流利度扣分。",
                                "core:clause_boundary",
                            ),
                        ],
                        "Part 1 重在轻快自然的回合制交谈，三句左右见好就收、稳落降调才是高分节奏。",
                        speak_text="So overall, twenty minutes of brisk walking keeps my afternoons far more productive.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is02_2",
                "cardType": "rule",
                "ruleTitleZh": "Part 1 戒空话锚画面 & 今昔微对比秀双时态公式",
                "coreFormula": "删 convenient / good for health -> 换 [时段 + 具体角落 + 微动作] | 第 3 句 I used to [V], whereas nowadays I [V]...",
                "pitfallSummaryZh": "严禁连用三个抽象形容词凑字数；用今昔微对比收尾时切记 used to 后接动词原形，nowadays 分句切回一般现在时。",
                "remediationRoute": {
                    "unitId": "IS02",
                    "atomId": "atom:ielts:speaking_is02",
                    "stageIndex": 2,
                    "sliceId": "is02_sl3_contrast_close",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS02&stage=2",
                    "labelZh": "回看 IS02 具象微画面与今昔对比收尾切片",
                },
                "variants": [
                    make_variant(
                        "is02_c2_v1",
                        "想在 Part 1 表达“坐地铁上班很方便”，哪句改写最成功地把抽象空话 convenient 转化成了 Band 7+ 具象画面？",
                        "Line four stops right outside my flat, so I read on the train and reach work in twenty minutes.",
                        [
                            (
                                "Taking the underground is exceedingly convenient, advantageous, beneficial and optimal for commuting.",
                                "一连堆砌四个同义抽象大词原地踏步，听完依然没有任何真实生活细节。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "Because convenient transportation is the foundation of national economic modernisation.",
                                "句子既缺主句成了 because 残缺从句，又跑题滑向国家现代化宏大口号。",
                                "core:clause_boundary",
                            ),
                            (
                                "Underground very fast, ticket price very cheap, people inside carriage very many every morning.",
                                "三组中式无动词零冠词碎短语，完全不具备英语完整句法骨架。",
                                "core:clause_boundary",
                            ),
                        ],
                        "下楼即四号线站点、车上读书、二十分钟到岗——三个真实微细节瞬间让“方便”看得见摸得着。",
                        speak_text="Line four stops right outside my flat, so I read on the train and reach work in twenty minutes.",
                    ),
                    make_variant(
                        "is02_c2_v2",
                        "用今昔微对比给 Part 1 阅读习惯题做第 3 句收尾时，哪一句的时态搭配与连接词完全正确？",
                        "I used to buy paper magazines, whereas nowadays I read long articles on a tablet.",
                        [
                            (
                                "I used to bought stacks of paper magazines, whereas nowadays I reading articles on a tablet.",
                                "used to 后误接过去式 bought，且后半句 I reading 漏掉谓语定式，两处语法连环出错。",
                                "core:non_finite",
                            ),
                            (
                                "I am used to buy paper magazines five years ago, furthermore now I read on a tablet.",
                                "be used to doing 表习惯于（现时状态），与 five years ago 过去经历及原形 buy 全部冲突。",
                                "core:tense_boundary",
                            ),
                            (
                                "Previously I buy paper magazines, whereas nowadays I bought digital articles every morning.",
                                "过去时间用现在时 buy，如今每天习惯却用过去式 bought，前后时态完全颠倒。",
                                "core:tense_boundary",
                            ),
                        ],
                        "used to + 动词原形（buy）精准表达过去常态，whereas nowadays + 一般现在时（read）锁定当下习惯。",
                        speak_text="I used to buy paper magazines, whereas nowadays I read long articles on a tablet.",
                    ),
                    make_variant(
                        "is02_c2_v3",
                        "聊日常运动休闲习惯时，想用“平日 vs 周末”做第 3 句场景微对比收束，哪句最地道自然？",
                        "On weekdays I stretch for ten minutes at home, whereas Saturdays are for long swims.",
                        [
                            (
                                "Notwithstanding weekday busyness, Saturday aquatic exercise is implemented by citizens.",
                                "生硬被动语态加公文大词 implemented by citizens，彻底丧失口语亲切感。",
                                "ielts:speaking_register",
                            ),
                            (
                                "Weekdays stretch ten minutes, weekends swimming pool two hours, in conclusion healthy.",
                                "无主语无谓语电报碎词拼接，末尾硬贴 in conclusion 语法支离破碎。",
                                "core:clause_boundary",
                            ),
                            (
                                "On busy weekdays I stretched ten minutes next week, whereas Saturdays I will swam.",
                                "常态作息胡乱混入过去式与 next week，且助动词 will 后误接过去式 swam。",
                                "core:tense_boundary",
                            ),
                        ],
                        "On weekdays I stretch... whereas Saturdays are for... 简练轻巧，对比重音鲜明。",
                        speak_text="On weekdays I stretch for ten minutes at home, whereas Saturdays are for long swims.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 3. IS03 — Part 2 Archetype I: Person (Hook -> 60s Past Episode -> Takeaway & 4-Prompt Pivot)
# =============================================================================
_IS03_BEFORE = (
    "I want to describe my neighbour Mr Chen, and he is a retired plant teacher living opposite "
    "my door. He is very kind and patient, and he always listens quietly when young people feel "
    "stressed. Last winter my research proposal failed and I felt very worried, so he made ginger "
    "tea for me and helped me list three simple questions. Because of his patience, I changed how "
    "I face setbacks now."
)
_IS03_AFTER = (
    "I'd love to talk about Mr Chen, a retired botanist who lives right across the landing from me. "
    "What stands out is how calmly he listens whenever young people feel overwhelmed. Last winter, "
    "while I was panicking over a failed research proposal, he invited me in for ginger tea and broke "
    "my messy draft into three clear questions. Looking back, his calm patience really changed "
    "how I handle setbacks."
)

IS03: Dict[str, Any] = {
    "unitId": "IS03",
    "atomId": "atom:ielts:speaking_is03",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 3,
    "code": "IS03",
    "titleZh": "Part 2 四大母题深拆（一）：人物类（Person — 结识契机 → 一幕具象往事 → 对我的改变与跨题迁移）",
    "subtitleZh": "打破 kind / smart / hardworking 干瘪形容词堆砌：用 60 秒过去时微故事立住血肉人物，一核四迁通吃导师、长辈、健谈者与热心邻居题",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.3"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么描述人物时连夸了六个好词（kind, smart, patient...），讲到第 35 秒就词穷卡死在考场？",
        "scenarioContextZh": "Part 2 要求独白 90–120 秒！很多考生按题卡前两问报户口（姓名、年龄、高矮胖瘦、五个性格形容词），半分钟就耗尽弹药，剩下整整一分钟只能车轱辘重复 'He helps me a lot'。破局铁律是 Show, Don't Tell——少贴静态形容词标签，用 60 秒讲透“一幕亲历的过去时小故事”，人物品格自然立现，时长轻松饱满！",
        "contrastivePair": _pair(
            "My tutor is forty years old, tall and thin. She is kind, patient, smart, friendly and hardworking.",
            "户口本式外貌罗列加五个空泛基础形容词排比，30 秒说完大脑一片空白，毫无画面记忆点。",
            "What struck me first about Dr Patel was her calm voice. When my lab experiment collapsed two days before submission, she stayed behind until seven and walked me through the raw data line by line.",
            "抓一个标志性声音细节，紧接一幕“实验崩盘她留到七点逐行帮我查数据”的过去时微故事，不用喊一句 kind 却处处见仁心！",
        ),
        "cognitiveInsightZh": "Part 2 人物母题三幕剧（20s + 60s + 30s）：① 结识契机与第一印象钩子（How our paths crossed + 1 个鲜明特质）；② 一幕具象过去时微往事（过去进行时铺困境背景 was struggling with... + 一般过去时推关键行动 stepped in / broke down...）；③ 真实情感余韵与“同一核心人物按题眼换聚光灯”跨题迁移（导师 / 敬佩长辈 / 善沟通者 / 热心邻居一核四通）。",
        "entryQuickCheck": make_quick_check(
            "is03_s1_qc",
            "在 Part 2 人物题 2 分钟独白中，最能稳稳撑起中间 60 秒黄金时长且同时拉高词汇与语法分数的核心模块是？",
            "讲述一幕你与他亲历的过去时微往事，用过去进行时铺困境、一般过去时写言行细节",
            [
                (
                    "依次背诵二十个褒义性格形容词（kind, generous, diligent, optimistic...）把题卡前两行填满",
                    "无故事支撑的形容词清单像背词典，不到四十秒就会陷入无话可说的尴尬死寂。",
                    "ielts:speaking_cliche",
                ),
                (
                    "花整整一分钟详细汇报他的身高体重、鞋码血型、身份证籍贯以及每天三餐吃什么主食",
                    "琐碎无意义的户口流水账与题卡“为什么敬佩/喜欢与他交谈”的核心追问严重脱节。",
                    "ielts:speaking_coherence",
                ),
                (
                    "全程使用一般现在时背诵一段“人类社会为什么需要优秀榜样”的大作文议论段落",
                    "Part 2 考个人叙事而非抽象社论，逃避个人经历空谈大道理会被判偏离题卡要求。",
                    "ielts:speaking_register",
                ),
            ],
            "一幕有困境背景（was panicking）、有具体动作与间接引语的过去时微往事，既自然输出复合时态，又让人物鲜活可信。",
            speak_text="When my lab experiment collapsed two days before submission, she stayed behind until seven and walked me through the raw data line by line.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is03_sl1_hook_context",
                "branchTag": "person_hook_context",
                "badge": "人物第 1 幕 · 结识契机钩子 (20s)",
                "headlineZh": "开场 20 秒：用“身份关系 + 结识契机 + 一个标志性特质”取代身高年龄报户口",
                "explanationZh": "拿到人物题卡别用 'Today I will describe a person, his name is...' 慢吞吞绕弯！直接用关系定语从句亮人（'I'd love to talk about Mr Chen, a retired botanist who lives across the landing from me'），紧接一句结识契机（'Our paths first crossed two years ago when...'）加一个有辨识度的习惯特质（'What strikes everyone straight away is his knack for putting nervous people at ease'）。",
                "formulaText": "I'd love to talk about [Name], a [role] who... -> Our paths first crossed when... -> What stands out is his/her knack for...",
                "contrastivePair": _pair(
                    "His name is David. He is thirty-five years old. He is medium height and wears black glasses.",
                    "连续三句简单主系表报外貌户口，句法单一在 GRA 上拿不到复合句分数。",
                    "I'd like to talk about David, a senior acoustic engineer whom I met during a summer internship two years ago.",
                    "一句同位语加定语从句精准交代姓名、职业与两年前暑期实习结识契机，紧凑高级。",
                ),
                "microCheck": make_quick_check(
                    "is03_s2_qc1",
                    "下列哪句 Part 2 人物题开场白最自然紧凑，能在 15 秒内同时立住人物身份、结识场景与标志性气质？",
                    "I'd love to talk about Mrs Green, our retired neighbour who welcomed me last autumn.",
                    [
                        (
                            "Mrs Green is sixty-two years old. Her height is one hundred and sixty centimetres. Her hair is white.",
                            "连续三句枯燥体检表式短句，毫无叙事钩子与复合句语法含金量。",
                            "ielts:speaking_cliche",
                        ),
                        (
                            "Pursuant to the cue card instructions, the designated individual selected for description is Mrs Green.",
                            "把口语开场说成法庭宣读指定标的物，背诵套话感极度刺耳。",
                            "ielts:speaking_register",
                        ),
                        (
                            "She is kind, nice, good, friendly, warm-hearted, polite and very excellent person.",
                            "七个近义空泛形容词无脑堆叠，且末尾单数可数名词 person 前漏掉不定冠词 a。",
                            "ielts:speaking_cliche",
                        ),
                    ],
                    "同位语（our retired neighbour）+ 定语从句（who welcomed me last autumn）一句话自然铺开故事舞台。",
                    speak_text="I'd love to talk about Mrs Green, our retired neighbour who welcomed me last autumn.",
                ),
            },
            {
                "sliceId": "is03_sl2_past_episode",
                "branchTag": "person_past_episode",
                "badge": "人物第 2 幕 · 60 秒过去时微往事",
                "headlineZh": "中段 60 秒 Show, Don't Tell：用“过去进行时铺困境 + 一般过去时推转折细节”立住人物",
                "explanationZh": "怎样证明一个人耐心、善沟通或热心助人？讲一件具体发生过的事！黄金时态组合是：先用过去进行时铺垫你当时的狼狈处境（'Last winter, while I was panicking over a failed proposal / struggling to assemble a bookshelf...'），再用一串精准的一般过去时动作写他如何出手解围（'he invited me in, brewed ginger tea, and broke my messy draft into three clear questions'）。双过去时交织直接把 GRA 推上 7.0+！",
                "formulaText": "困境背景 While I was [V-ing]... -> 关键出手 he/she [V-ed] and [V-ed]... -> 点睛细节/间接引语 reminding me that...",
                "contrastivePair": _pair(
                    "He is very helpful because every time I have trouble he always help me solve all problems quickly.",
                    "用一般现在时泛泛而谈“每次都帮我解决所有问题”，空洞无物且漏了单三 helps。",
                    "One rainy evening while I was struggling outside with a flat bicycle tyre, he came out with a torch and patched the inner tube in ten minutes.",
                    "雨夜爆胎无助（was struggling）对撞拿手电筒出来十分钟补好内胎（came out / patched），热心形象跃然眼前！",
                ),
                "microCheck": make_quick_check(
                    "is03_s2_qc2",
                    "在人物题第 2 幕讲述一桩去年冬天发生的往事时，哪组时态搭配最能展现 Band 7+ 叙事层次感？",
                    "用过去进行时渲染当时所处困境背景，再用一般过去时连贯推进他出手解围的关键动作",
                    [
                        (
                            "整段回忆从头到尾一律使用一般现在时原形动词，像播报日常时刻表一样复述去年那天的事",
                            "特定过去事件的叙事全程滞留现在时属于严重时态错位，会大幅拉低语法准确度得分。",
                            "core:tense_boundary",
                        ),
                        (
                            "每一句话都机械套用将来完成进行时，把去年已经发生完的旧事全部说成尚未发生的推测",
                            "时态必须服务于真实时间轴，在过去回忆里乱塞将来完成进行时会导致语义彻底荒谬。",
                            "core:tense_boundary",
                        ),
                        (
                            "完全不讲任何具体发生过的事件，继续用一般现在时背诵十条抽象道德品质格言凑满一分钟",
                            "脱离具体叙事事件的抽象品德说教既枯燥空洞，又错失了展示过去复合时态的最佳窗口。",
                            "ielts:speaking_cliche",
                        ),
                    ],
                    "过去进行时（背景长镜头）+ 一般过去时（主线动作特写）是英语母语者讲故事最地道、最出彩的黄金双时态骨架。",
                    speak_text="One rainy evening while I was struggling outside with a flat bicycle tyre, he came out with a torch and patched the inner tube in ten minutes.",
                ),
            },
            {
                "sliceId": "is03_sl3_impact_pivot",
                "branchTag": "person_impact_pivot",
                "badge": "人物第 3 幕 · 真实改变与一核四迁",
                "headlineZh": "收尾 30 秒与跨题迁移：一个真实核心人物如何诚实适配 4 类高频人物题卡？",
                "explanationZh": "串题绝不是“不管考官问什么都硬背同一篇稿子”——生搬硬套会被判跑题！高分串题是“保留同一位熟悉的真实人物底片（例如住对门的退休建筑系讲师陈先生），根据新题卡的题眼切换第 2 幕微故事的聚光灯与第 3 幕感悟”：① 考『敬佩的长辈』聚焦他退休后仍每天手绘植物图谱的自律；② 考『善沟通/让人如沐春风的人』聚焦他耐心倾听不打断、用三问帮我理清思路的对话艺术；③ 考『热心邻居』聚焦雨夜帮修爆胎或代收急件的邻里温情；④ 考『教你实用方法的人』聚焦他教我拆解复杂课题的思维框架！",
                "formulaText": "收尾余韵 Looking back, his/her... changed how I... | 跨题铁律：人物底片不变，第 2 幕特写与第 3 幕落点紧扣新题眼！",
                "contrastivePair": _pair(
                    "Cue: A good communicator -> A: My neighbour repaired my bicycle silently without saying a single word.",
                    "题卡明明考“善于沟通的人”，却照搬“一句话不说默默修自行车”的旧稿，当场暴露机械套题跑题！",
                    "What makes him such a brilliant communicator is that he never lectures you; instead, he asks gentle questions until you spot the answer yourself.",
                    "同样讲这位邻居长辈，把聚光灯精准切到“从不说教、靠温和提问引导你自己想通”的沟通特质，严丝合缝扣住题眼！",
                ),
                "microCheck": make_quick_check(
                    "is03_s2_qc3",
                    "你准备了“住对门的退休讲师陈先生”作为核心人物素材；当考场抽到 'Describe a person who is good at making others feel welcome' 时，最自然的迁移做法是？",
                    "保留陈先生人物背景，把故事聚焦在我刚搬来时他泡姜茶、带我认识邻居的待客细节",
                    [
                        (
                            "一字不改背诵他独自在书房默默钻研微积分三天不跟任何人说话的旧稿，只在最后硬加一句 welcome",
                            "主体故事全是闭门独处零社交，仅在句尾硬贴题干词属于典型的背稿硬套跑题。",
                            "ielts:speaking_coherence",
                        ),
                        (
                            "彻底抛弃熟悉素材，临场凭空编造一位从未见过的外国外交官并试图现场现凑两分钟生僻词汇",
                            "放弃真实熟悉的人物底片临场瞎编陌生身份，极易在三十秒后因细节断档而严重卡顿。",
                            "ielts:speaking_underdeveloped",
                        ),
                        (
                            "花前九十秒背诵词典里 welcome 这个单词的词源演变历史，最后十秒才提到陈先生的名字",
                            "大段词源背诵完全偏离了 Describe a person 的人物叙事核心要求。",
                            "ielts:speaking_register",
                        ),
                    ],
                    "真正的高分串题是“熟人真事，换角打光”——紧扣 feel welcome 展开搬家破冰与泡茶待客的一幕，真实感满分。",
                    speak_text="What makes him such a brilliant communicator is that he never lectures you; instead, he asks gentle questions until you spot the answer yourself.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is03_bac_person",
            "title": "Part 2 敬佩长辈/善沟通人物独白：从 5.5 平铺流水账到 7.5 过去时微故事升格",
            "promptContextZh": "题卡：Describe an older person you admire and enjoy talking to. You should say: who this person is, how you know them, what you talk about, and explain why you admire them.",
            "beforeLabel": "Band 5.5 平铺流水账口语原答",
            "draftBefore": _IS03_BEFORE,
            "afterLabel": "Band 7.0+ 自然地道口语答法",
            "draftAfter": _IS03_AFTER,
            "speakTextAfter": _IS03_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "is03_sp1",
                    _IS03_BEFORE,
                    _IS03_AFTER,
                    "I want to describe my neighbour Mr Chen, and he is a retired plant teacher living opposite my door.",
                    "I'd love to talk about Mr Chen, a retired botanist who lives right across the landing from me.",
                    "GRA 复合开场替换平接句",
                    "用 I want to describe..., and he is... 平铺拼接两个简单分句，句式松散且空间表达 opposite my door 偏直译。",
                    "用同位语 a retired botanist 加定语从句 who lives right across the landing 一句话紧凑立住身份与邻里距离。",
                ),
                make_surgery_point(
                    "is03_sp2",
                    _IS03_BEFORE,
                    _IS03_AFTER,
                    "He is very kind and patient, and he always listens quietly when young people feel stressed.",
                    "What stands out is how calmly he listens whenever young people feel overwhelmed.",
                    "LR 焦点结构提纯特质",
                    "先贴 very kind and patient 静态标签再用 and 平接，缺少聚焦句式来点亮“善于倾听”的核心特质。",
                    "砍掉空泛形容词标签，用 What stands out is how calmly he listens 聚焦他倾听焦虑年轻人时的沉稳姿态。",
                ),
                make_surgery_point(
                    "is03_sp3",
                    _IS03_BEFORE,
                    _IS03_AFTER,
                    "Last winter my research proposal failed and I felt very worried, so he made ginger tea for me and helped me list three simple questions.",
                    "Last winter, while I was panicking over a failed research proposal, he invited me in for ginger tea and broke my messy draft into three clear questions.",
                    "GRA 双过去时叙事纵深",
                    "全程只靠一般过去时加 and / so 记流水账，缺乏“正陷入慌乱时他出手相助”的动态背景纵深。",
                    "用过去进行时 while I was panicking over 铺困境背景，一般过去时 invited / broke 写泡姜茶拆解初稿的鲜活细节。",
                ),
                make_surgery_point(
                    "is03_sp4",
                    _IS03_BEFORE,
                    _IS03_AFTER,
                    "Because of his patience, I changed how I face setbacks now.",
                    "Looking back, his calm patience really changed how I handle setbacks.",
                    "FC 自然回望情感收束",
                    "句尾带 now 却混用过去式 changed，且主语用 I changed 略显生硬，缺少回望往事的情感余韵。",
                    "改用叙事回望词 Looking back，落脚在他沉稳耐心如何重塑了我应对挫折的方式。",
                ),
            ],
            "reusableChunks": [
                _chunk(
                    "lives right across the landing from me",
                    "就住在我同一层楼对门（地道英式邻里空间表达）",
                    "Mrs Davies is a retired violinist who lives right across the landing from me.",
                    "戴维斯太太是一位就住在我同一层楼对门的退休小提琴手。",
                ),
                _chunk(
                    "while I was panicking over",
                    "正当我为……慌作一团的时候（过去进行时故事困境背景）",
                    "Last autumn, while I was panicking over a coding bug, my mentor talked me through it.",
                    "去年秋天，正当我为一个代码漏洞慌作一团时，导师一步步带我理清了头绪。",
                ),
                _chunk(
                    "changed how I handle setbacks",
                    "彻底改变了我应对挫折的方式（人物影响高分收束）",
                    "Looking back, her calm encouragement genuinely changed how I handle setbacks at university.",
                    "回想起来，她沉稳的鼓励真正改变了我上了大学后应对挫折的方式。",
                ),
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _spot_drill(
                "is03_s3_d1",
                "discriminate",
                "person_past_episode",
                ["core:tense_boundary"],
                "人物微往事时态监控：修复过去回忆里的现在时滑坡",
                "去年十月正当我为实习面试焦虑失眠时，学姐坐下来陪我模拟了整整两轮追问。",
                [
                    "Last October,",
                    "while I was stressing over my first internship interview,",
                    "my senior classmate sits down beside me",
                    "and ran through two full mock rounds",
                    "until midnight.",
                ],
                2,
                "my senior classmate sat down beside me",
                [
                    (
                        "my senior classmate sitting down beside me",
                        "单独现在分词 sitting 无法充当主句限定谓语，也会破坏与后文 ran 的并列谓语结构。",
                        "core:non_finite",
                    ),
                    (
                        "my senior classmate sit down beside me",
                        "sit 是一般现在时原形，既漏了过去式 sat 又与单数主语不一致。",
                        "core:tense_boundary",
                    ),
                    (
                        "my senior classmate is sitting down beside me",
                        "事件锚定在去年十月且并列谓语为过去式 ran，切入现在进行时造成时间线断裂。",
                        "core:tense_boundary",
                    ),
                ],
                "去年十月的具体回忆中，与过去进行时背景 was stressing 及后文 ran 并列的主句动作必须用一般过去时 sat down。",
                grammar_hint="前后都有去年十月的时间背景与过去式并列动作，修正中间滑回现在时的谓语动词。",
                error_tag="core:tense_boundary",
            ),
            _mcq_drill(
                "is03_s3_d2",
                "discriminate",
                "person_impact_pivot",
                ["ielts:speaking_coherence"],
                "一核四迁实战：把“退休导师型邻居”自然迁移到“热心助人者”题卡",
                "B",
                "male",
                "When a power cut hit our block during a winter storm, Mr Chen knocked on my door with spare candles and a flask of hot soup, checking that everyone on our floor was warm and safe.",
                "is03_s3_d2_q1",
                "当题卡变成 'Describe a person who enjoys helping people in their spare time' 时，上述片段为何能实现零背诵痕迹的满分迁移？",
                "沿用陈先生人物底片，但将故事切换为暴雪停电夜送蜡烛热汤、确认邻里安全的助人特写",
                [
                    (
                        "把原本讲植物学学术论文排版的旧故事一字不改背完，只在结尾生硬喊三遍 helping people",
                        "故事主体与社区日常助人毫无关联，仅靠句尾喊题干关键词会被考官一眼识破生搬套题。",
                        "ielts:speaking_coherence",
                    ),
                    (
                        "在独白里直接跟考官坦白说“这道题我没背过，所以我还是给你背昨天准备的名人传记吧”",
                        "自行篡改考试题目放弃作答指定题卡，会直接导致流利连贯与话题词汇双双大失分。",
                        "ielts:speaking_coherence",
                    ),
                    (
                        "不讲任何具体个人或事件，花两分钟背诵志愿者精神对构建和谐社会的三大宏观意义",
                        "用大作文抽象议论取代具体人物故事，彻底违背了 Part 2 个人经验叙事的考查初衷。",
                        "ielts:speaking_register",
                    ),
                ],
                "同一位真实人物本就有多面性：考沟通就讲倾听拆解，考助人就讲停电送热汤，既省备考精力又百分百切题！",
            ),
            _chain_drill(
                "is03_s3_d3",
                "transform",
                "person_hook_context",
                ["ielts:speaking_cliche"],
                "人物题前 20 秒高分亮人开场链（身份同位语 → 结识契机 → 第一印象特质）",
                [
                    "点名与身份：我想聊聊林老师，她是我们学院负责实验课的一位资深导师",
                    "结识契机：我们第一次打交道是在两年前的新生开放日上",
                    "鲜明特质：她第一时间打动人的是总能把枯燥公式讲成生动的侦探故事",
                ],
                "____ Dr Lin, a senior lab supervisor in our faculty. ____ two years ago at a noisy campus welcome fair, and ____ was her gift for turning dry equations into vivid detective stories.",
                [
                    "I'd love to talk about",
                    "Our paths first crossed",
                    "what struck me straight away",
                ],
                [
                    "In conclusion she is",
                    "Pursuant to her age",
                ],
            ),
            _spot_drill(
                "is03_s3_d4",
                "discriminate",
                "person_hook_context",
                ["ielts:speaking_cliche"],
                "人物特质去干瘪化：把四个小学形容词升级为具象本领词块",
                "她最难得的一点是，天生有股让紧张拘谨的新人瞬间放松下来的亲和本事。",
                [
                    "Whenever new interns join our team,",
                    "she is very kind, nice, good and friendly,",
                    "so nobody feels awkward",
                    "during their first Monday meeting.",
                ],
                1,
                "she has a rare knack for putting nervous newcomers at ease,",
                [
                    (
                        "she possesses superior benevolence and interpersonal optimization,",
                        "堆砌商务公文假大空生僻词，听起来像机器翻译的人力资源评估表。",
                        "ielts:speaking_register",
                    ),
                    (
                        "she very kind and always smile to everybody,",
                        "前半漏系动词 is，后半漏单三词尾 smiles 且习惯搭配应为 smile at。",
                        "core:subject_verb_agreement",
                    ),
                    (
                        "firstly kind, secondly smart, thirdly tall, fourthly polite,",
                        "无主谓结构的序号形容词报菜名，既不成句也无法解释为何新人不尴尬。",
                        "core:clause_boundary",
                    ),
                ],
                "have a rare knack for putting nervous newcomers at ease（天生有让紧张新人放松下来的本事）地道传神，一语顶十个 nice！",
                grammar_hint="观察后文“新人在第一次晨会上不再局促尴尬”的结果，把中间四个空泛小学形容词换成具象能力短语。",
                error_tag="ielts:speaking_cliche",
            ),
            _chain_drill(
                "is03_s3_d5",
                "transform",
                "person_past_episode",
                ["core:tense_boundary"],
                "60 秒微故事双过去时骨架（过去进行时铺困境 → 一般过去时出手 → 间接引语点睛）",
                [
                    "困境长镜头：去年夏天正当我对着坏掉的旧打印机手足无措时",
                    "出手特写：隔壁工位的老工程师主动走过来，三两下拆开卡纸滚轴",
                    "话语余温：还笑着宽慰我说每个新人第一周都会跟这台机器交手一回",
                ],
                "Last summer, ____ with a jammed office printer right before a meeting, the senior engineer next to me ____ and cleared the roller. He smiled, ____ that every newcomer fought it in week one.",
                [
                    "while I was struggling",
                    "stepped right over",
                    "joking warmly",
                ],
                [
                    "while I am struggle",
                    "steps right over",
                ],
            ),
            _mcq_drill(
                "is03_s3_d6",
                "discriminate",
                "person_past_episode",
                ["ielts:speaking_cliche"],
                "Show, Don't Tell 叙事法则：为什么具体微动作远胜抽象表扬？",
                "A",
                "female",
                "Instead of scolding me for mixing up the survey spreadsheets, she pulled up a chair, drew a simple two-column checklist on a sticky note, and said we could fix it together before five.",
                "is03_s3_d6_q1",
                "对比直白地说一句“我的主管很有耐心”，上述口语叙事片段是如何靠画面动作同时撬动词汇与语法高分的？",
                "靠拉椅子、在便签画双栏核对表及温和话语三个连贯过去时动作把耐心演活",
                [
                    (
                        "因为这段话里故意藏了五个考官听不懂的古英语生僻字来震慑考官给出词汇高分",
                        "全句用词皆为地道鲜活的日常短语（pulled up a chair / sticky note），高分靠精准搭配而非冷僻怪词。",
                        "ielts:speaking_register",
                    ),
                    (
                        "因为只要把句子拉长到六十个词以上不换气，无论语法对错都能自动获得流利度满分",
                        "盲目拉长不换气只会造成句法缠绕与发音失分，该句胜在三个并列过去式意群清晰利落。",
                        "ielts:speaking_intonation",
                    ),
                    (
                        "因为考官评分时按提及办公文具的数量计分，每多提一件文具就能额外加零点五分",
                        "评分标准从不按物品计数，便签纸的作用是承载具象动作画面、替代空洞形容词。",
                        "ielts:speaking_cliche",
                    ),
                ],
                "pulled up a chair + drew a checklist on a sticky note + said we could fix it together —— 具体动作链就是口语叙事的最强燃料！",
            ),
            _shadow_drill(
                "is03_s3_d7",
                "transform",
                "person_impact_pivot",
                ["ielts:speaking_intonation"],
                "跟读人物题第 3 幕真诚情感感悟与重音节奏（注意 Looking back 后的微停顿）",
                [
                    (
                        "Looking back, what really stuck with me wasn't just his technical skill, but his calm generosity.",
                        "回想起来，真正留在心底的不只是他的专业技术，更是他那份从容的慷慨善意。",
                    ),
                    (
                        "Even now, whenever a group project hits a wall, I try to pass on that same steady patience.",
                        "哪怕到现在，每当小组项目碰壁卡壳时，我都会努力把同样沉稳的耐心传递给身边人。",
                    ),
                ],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _spot_drill(
                "is03_s4_d1",
                "transfer",
                "person_impact_pivot",
                ["ielts:speaking_register"],
                "人物独白收尾升格：剔除假大空公文赞歌",
                "回想起来，她当年那番平和的建议至今仍深深影响着我拆解棘手课题的方式。",
                [
                    "We still grab coffee once a month;",
                    "in conclusion, she is an exceedingly beneficial citizen to my existence",
                    "and continues to shape",
                    "how I tackle tough projects today.",
                ],
                1,
                "looking back, her calm advice made a lasting impression on me",
                [
                    (
                        "therefore, her human resource value optimizes my career trajectory",
                        "冰冷的企业绩效公文套话，用来形容敬爱的师友显得荒唐生硬。",
                        "ielts:speaking_register",
                    ),
                    (
                        "to sum up the chart, she was very good person for me",
                        "误串写作图表套话 to sum up the chart，且单数可数名词 person 前漏冠词 a。",
                        "ielts:speaking_register",
                    ),
                    (
                        "looking back, her calm advice make a lasting impression yesterday",
                        "不可数名词 advice 后误用原形 make，且 lasting impression 与孤立时间词 yesterday 冲突。",
                        "core:subject_verb_agreement",
                    ),
                ],
                "用 looking back, her calm advice back then made a lasting impression on me 自然回望往事并顺接如今的深远影响。",
                grammar_hint="前半句刚聊完每月还约咖啡的亲切近况，把中间僵硬的公文口号换成真诚回望感悟。",
                error_tag="ielts:speaking_register",
            ),
            _shadow_drill(
                "is03_s4_d2",
                "transfer",
                "person_past_episode",
                ["ielts:speaking_intonation"],
                "跟读人物题第 2 幕“过去进行时困境 + 一般过去时解围”叙事黄金句组",
                [
                    (
                        "Last winter, while I was panicking over a failed draft, he invited me in for hot ginger tea.",
                        "去年冬天，正当我为一份受挫初稿慌乱不已时，他邀我进屋喝了杯热姜茶。",
                    ),
                    (
                        "Without rushing me at all, he broke the messy problem down into three clear, manageable steps.",
                        "他一点儿也没催我，而是把一团乱麻的问题拆解成了三个清晰可控的步骤。",
                    ),
                ],
            ),
            _cue_drill(
                "is03_s4_d3",
                "person_past_episode",
                ["core:tense_boundary", "ielts:speaking_cliche", "ielts:speaking_intonation"],
                "Part 2 核心段 60 秒脱稿自述：一位善于倾听并帮过你的师友或长辈",
                "Part 2",
                "Describe a person you know who is a great listener or gave you helpful advice when you needed it. Say how you met them, what happened on one specific occasion, and how they influenced you.",
                "描述一位你认识的善于倾听或在关键时刻给过你中肯建议的人：交代结识经过、具体发生过的一件事，以及他/她对你的影响。",
                [
                    "paths first crossed (role + hook)",
                    "while I was struggling with...",
                    "specific past actions (sat down / broke down)",
                    "Looking back, changed how I...",
                ],
                60,
                (
                    "I'd love to talk about Mr Chen, a retired architecture lecturer who lives right across the landing from me. "
                    "Our paths first crossed two autumns ago when he helped me carry a heavy desk upstairs, and what stood out straight away was his gentle, unhurried manner. "
                    "Last December, while I was panicking over a rejected thesis outline, I bumped into him on the stairs feeling worn out. "
                    "He invited me in for warm tea, listened without interrupting once, and sketched three simple questions on a notepad to help me narrow my topic. "
                    "Looking back, that quiet forty-minute chat didn't just rescue my paper; it genuinely changed how I handle academic setbacks."
                ),
                "我想聊聊陈先生，一位就住在我同层对门的退休建筑系讲师。两年前秋天我搬重书桌上楼时他搭了把手，我们就此结识；他第一时间打动我的是那种温和从容的气质。去年十二月，正当我为被退回的毕业论文提纲慌作一团、满脸疲惫地在走廊撞见他时，他邀我进屋喝热茶，全程没打断我一句，随后在便签本上画了三个简单问题帮我收窄选题。回想起来，那场安静的四十分钟交谈不仅救了我的论文，更彻底改变了我面对学业挫折的心态。",
                [
                    ("Our paths first crossed two autumns ago", "两年前秋天我们初次打交道结识"),
                    ("listened without interrupting once", "全程耐心倾听，一次也没打断"),
                    ("changed how I handle academic setbacks", "改变了我应对学业挫折的方式"),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is03_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 2 人物题三幕剧骨架：Show, Don't Tell 60 秒双过去时微故事",
                "coreFormula": "第 1 幕身份+结识契机 (20s) -> 第 2 幕 While I was [V-ing] 困境 + He/She [V-ed] 行动链 (60s) -> 第 3 幕 Looking back 改变 (30s)",
                "pitfallSummaryZh": "严禁堆砌 kind / smart / friendly 等静态形容词报户口；回忆特定往事时全程锁定过去进行时与一般过去时，切勿滑回现在原形。",
                "remediationRoute": {
                    "unitId": "IS03",
                    "atomId": "atom:ielts:speaking_is03",
                    "stageIndex": 2,
                    "sliceId": "is03_sl2_past_episode",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS03&stage=2",
                    "labelZh": "回看 IS03 人物题 60 秒双过去时微往事切片",
                },
                "variants": [
                    make_variant(
                        "is03_c1_v1",
                        "想在 Part 2 人物题里表现一位学姐“特别靠谱且乐于助人”，哪句符合 Show, Don't Tell 高分叙事准则？",
                        "While I was stuck on broken code before demo day, she called me for two hours to debug it.",
                        [
                            (
                                "She is kind, helpful, nice, reliable, smart, friendly and an exceedingly good student.",
                                "七个空泛好词平铺直叙毫无画面支撑，说完十秒钟就再也挤不出具体内容。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "She is twenty-two years old, one hundred and sixty-five centimetres tall, and wears white trainers.",
                                "流水账式外貌身高播报与她是否靠谱助人毫无逻辑关联。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "Last winter when my project code broke down, she stays late with me and fix the errors.",
                                "回忆去年冬天的特定往事却在主句滑回现在单三与原形（stays / fix），过去叙事时态失控。",
                                "core:tense_boundary",
                            ),
                        ],
                        "演示前夜代码卡死（was stuck on）+ 连线陪调两小时（called / debug），一幕真事胜过十个 helpful！",
                        speak_text="While I was stuck on broken code before demo day, she called me for two hours to debug it.",
                    ),
                    make_variant(
                        "is03_c1_v2",
                        "在人物题前 15 秒交代“我是怎么认识这位朋友/前辈的”，哪句开场最紧凑地道？",
                        "Our paths first crossed three years ago when we volunteered at a local book fair.",
                        [
                            (
                                "Firstly his name is Tom. Secondly his age is twenty-five. Thirdly his job is teacher.",
                                "机械报序号加无冠词中式短句（job is teacher），生硬呆板如填表。",
                                "core:clause_boundary",
                            ),
                            (
                                "In accordance with interpersonal fate, our acquaintance commenced in twenty twenty-three.",
                                "生搬法律商业大词 acquaintance commenced，毫无真人口语自然感。",
                                "ielts:speaking_register",
                            ),
                            (
                                "We first meet three summers ago when we are volunteering at a book fair together.",
                                "明确过去时间 three summers ago 却误用一般现在时 meet 与现在进行时 are volunteering。",
                                "core:tense_boundary",
                            ),
                        ],
                        "Our paths first crossed ... when we volunteered ... 是地道母语口语讲述初识契机的黄金句式。",
                        speak_text="Our paths first crossed three years ago when we volunteered at a local book fair.",
                    ),
                    make_variant(
                        "is03_c1_v3",
                        "人物独白最后 25 秒升华“他对我产生的影响”时，哪句收尾最真诚自然、零模板腔？",
                        "Looking back, his calm poise under pressure reshaped how I tackle tough deadlines.",
                        [
                            (
                                "In conclusion, all citizens should learn from his glorious spirit to build a better world.",
                                "突然拔高成大作文号召口号加 in conclusion，彻底破坏了个人叙事的真挚感。",
                                "ielts:speaking_register",
                            ),
                            (
                                "That is all my memorised answer about this person, thank you very much for grading.",
                                "不仅画蛇添足加演讲谢幕套话，还把 memorised answer 直接说漏了嘴。",
                                "ielts:speaking_register",
                            ),
                            (
                                "So he influences me very much because he influenced me a lot in my whole life.",
                                "同义词原地打转且现在时过去时混杂，没说出究竟改变了自己的哪一种行为或心态。",
                                "ielts:speaking_cliche",
                            ),
                        ],
                        "Looking back + 具体改变的行为习惯（reshaped how I tackle tough deadlines），余味深长且切题。",
                        speak_text="Looking back, his calm poise under pressure reshaped how I tackle tough deadlines.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is03_2",
                "cardType": "rule",
                "ruleTitleZh": "人物母题“一核四迁”诚实串题法：底片复用、聚光灯随题眼切换",
                "coreFormula": "固定 1 位立体熟人底片 -> 按新题眼重选第 2 幕微往事切面（敬佩长辈=自律手艺 / 善沟通=倾听提问 / 热心邻居=应急解围 / 良师=拆解方法）",
                "pitfallSummaryZh": "串题严禁“一份死稿背到底只在结尾硬贴新题干词”；第 2 幕的动作细节必须直接印证当场题卡的核心限定词！",
                "remediationRoute": {
                    "unitId": "IS03",
                    "atomId": "atom:ielts:speaking_is03",
                    "stageIndex": 2,
                    "sliceId": "is03_sl3_impact_pivot",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS03&stage=2",
                    "labelZh": "回看 IS03 人物一核四迁跨题适配切片",
                },
                "variants": [
                    make_variant(
                        "is03_c2_v1",
                        "用同一位“擅长做木工且爱聊天的退休邻居爷爷”串题，当抽到 'Describe a person who is skilled at making things by hand' 时，第 2 幕最该聚焦哪一幕？",
                        "他如何在阳台小工坊里不用一根铁钉，靠榫卯手工帮我修好一把摇晃的旧橡木书桌椅",
                        [
                            (
                                "照搬他教你练习英语口语发音而全程没碰过任何工具材料的旧故事，末尾硬说他也擅长手工",
                                "核心故事完全没有手工制作画面，末尾贴标签无法挽救主体偏题失分。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "花一分半钟背诵中国现代家具制造业出口额高速增长的宏观产业统计报告",
                                "把人物手工技能题答成制造业经济报告，完全偏离了个人叙事轨道。",
                                "ielts:speaking_register",
                            ),
                            (
                                "只不断重复十遍 'He makes many good things by hand because his hands are very clever'",
                                "原地车轱辘复读题干词组毫无细节推进，流利度与词汇双双卡死低分。",
                                "ielts:speaking_underdeveloped",
                            ),
                        ],
                        "保留熟悉的人物身份，把镜头对准刨木头、修旧橡木椅的手工过程，100% 正中 making things by hand 靶心。",
                        speak_text="Last spring he repaired my wobbly oak chair in his balcony workshop without using a single metal nail.",
                    ),
                    make_variant(
                        "is03_c2_v2",
                        "同样用这位邻居爷爷，如果考场抽到的是 'Describe someone you enjoy having interesting conversations with'，聚光灯应该怎么切？",
                        "聚焦周末院里喝茶时，他用幽默老城掌故和巧妙反问把话题聊得妙趣横生",
                        [
                            (
                                "大讲特讲他性格极其沉默寡言、一年到头从不开口跟邻居说半句话的孤僻习惯",
                                "把人物塑造成从不开口说话的性格，与 enjoy having conversations 题眼正面相撞自相矛盾。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "逐条背诵市面上沟通心理学教材里的“有效人际倾听七大学术原则”",
                                "背诵教科书理论替代人物真实聊天故事，一眼就会被考官判定为模板套话。",
                                "ielts:speaking_register",
                            ),
                            (
                                "只罗列他的外貌穿着与每日买菜路线，全程不提你们平时聊什么话题或为什么爱跟他聊",
                                "漏掉了题卡最核心的 what you talk about 与 why you enjoy talking，属于任务覆盖不全。",
                                "ielts:speaking_underdeveloped",
                            ),
                        ],
                        "紧扣 interesting conversations，写出聊天场景、所聊老城掌故与他独特的提问幽默感，严丝合缝。",
                        speak_text="Whenever we share tea in the courtyard, his witty stories about the old harbour make an hour fly by.",
                    ),
                    make_variant(
                        "is03_c2_v3",
                        "为什么考官一听某些考生的 Part 2 就能立刻在心里判定“这人在生搬硬套无关背诵稿”？",
                        "前九十秒故事细节与当场题卡限定词毫无关系，只在第一句和最后一句生硬镶嵌题干原词",
                        [
                            (
                                "因为考生在开始讲之前充分利用了一分钟准备时间在草稿纸上写下了五个英文关键词",
                                "利用一分钟在纸上速记关键词并在独白时扫视提示词是官方明确鼓励的标准做法。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "因为考生在讲述过去经历时自然使用了 Well / Looking back / Having said that 等口语过渡词",
                                "地道口语话语标记恰恰是真实即兴表达的加分标志，绝非机械背稿。",
                                "ielts:speaking_register",
                            ),
                            (
                                "因为考生在讲述中不小心口误了一个过去式动词，并当场花了半秒钟顺势自我纠正了过来",
                                "真实的半秒口误顺修恰恰证明考生是在现场实时组织语言而非背诵死稿。",
                                "core:tense_boundary",
                            ),
                        ],
                        "“两头贴标签、中间背死稿”是考场套题大忌；把第 2 幕的具体动作直接扣在题眼上才能做到天衣无缝。",
                        speak_text="Looking back, that one conversation taught me to listen first before jumping to conclusions.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 4. IS04 — Part 2 Archetype II: Place & Space (Multi-Sensory Sketch -> Routine -> Mood Contrast)
# =============================================================================
_IS04_BEFORE = (
    "I want to talk about an old brick reading room near the canal in my city, and it is very "
    "quiet and nice. Inside the room, there are big windows, long wooden desks and many people "
    "reading books quietly. When I have too much homework, I sit near the window upstairs for "
    "three hours because the road outside is very noisy, so sitting inside makes me feel calm and "
    "focus better."
)
_IS04_AFTER = (
    "A spot I always return to is a converted brick reading room tucked beside the old canal. "
    "Tall arched windows let soft afternoon light spill across the long oak desks, and all you hear "
    "is pages turning quietly. Whenever coursework piles up, I grab a window seat upstairs and work "
    "there for three solid hours. Stepping in from the noisy ring road instantly slows my breathing "
    "and helps me regain my focus."
)

IS04: Dict[str, Any] = {
    "unitId": "IS04",
    "atomId": "atom:ielts:speaking_is04",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 4,
    "code": "IS04",
    "titleZh": "Part 2 四大母题深拆（二）：地点与建筑空间类（Place — 五感空间白描 → 亲身活动叙事 → 心境解压落差）",
    "subtitleZh": "告别 beautiful and famous 导游宣传册套话：用自然光线、环境微声与个人动线画活空间，一处运河老砖馆串通安静角落、咖啡馆、历史建筑与滨水公园题",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么一抽到地点建筑题，说完“它在市中心、很漂亮很出名”之后立刻只剩大眼瞪小眼？",
        "scenarioContextZh": "把地点题当成百度百科导游词来背（始建于某年、占地几千平方米、风景优美举世闻名），不仅二十五秒就彻底枯竭，而且全是冷冰冰的外部数据，毫无“你与这片空间的连接”。高分地点独白的秘诀是把它拍成一部主观镜头短片：五感白描空间肌理 → 你在里面的亲身日常动线或偶遇往事 → 门外喧嚣与门内宁静的心境解压落差！",
        "contrastivePair": _pair(
            "This café is in the city centre. It is very big, famous, beautiful and has many tables and chairs.",
            "小学生看图写话式的 big / famous / many tables，任何一家店都能套，考官脑中完全成不了像。",
            "Tucked along a peaceful cobbled lane, the café has skylight panels flooding timber tables with warm daylight and the faint aroma of roasted hazelnuts.",
            "藏在安静石板巷（空间方位）+ 天窗暖光倾泻木桌（视觉光线）+ 淡淡烤榛子香（嗅觉），一句话把考官直接带进现场！",
        ),
        "cognitiveInsightZh": "Part 2 地点空间三镜头法：① 五感空间白描（方位 tucked away... + 自然光影 sunlight spilling across... + 环境微声/气味 faint hum / aroma）；② 亲身栖居叙事（我每次去抢哪个角落座位、点什么、做过哪件难忘的事，让空间“有人住”）；③ 内外心境落差与四题迁移（门外车水马龙 vs 门内专注回血；同一座“运河畔红砖改造阅读咖啡馆/庭院”按镜头远近通吃安静地、书店咖啡馆、历史老建筑与滨水绿地四类题卡）。",
        "entryQuickCheck": make_quick_check(
            "is04_s1_qc",
            "描述一处你常去放松或专注的空间时，哪句最符合 Band 7.5“五感空间白描”的高分质感？",
            "Arched windows flood oak desks with daylight, while rowboats glide quietly along the canal.",
            [
                (
                    "This building is exceedingly famous, beautiful, splendid, magnificent and well-known to all citizens.",
                    "连堆五个空洞赞美大词却零视觉听觉细节，像劣质旅游广告口号。",
                    "ielts:speaking_cliche",
                ),
                (
                    "According to municipal urban planning statistics, its floor area equals three thousand two hundred square metres.",
                    "生硬背诵市政规划面积参数，毫无个人感官体验与口语温度。",
                    "ielts:speaking_register",
                ),
                (
                    "There have many desks, many chairs, many lamps and many books inside this big room.",
                    "中式英语经典错句 There have（应为 There are）加枯燥家具点名清点。",
                    "core:there_be",
                ),
            ],
            "高拱窗天光洒满橡木桌（视觉）+ 划艇静静掠过运河（听觉动感），双感官交织瞬间把空间写活。",
            speak_text="Arched windows flood oak desks with daylight, while rowboats glide quietly along the canal.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is04_sl1_sensory_sketch",
                "branchTag": "place_sensory_sketch",
                "badge": "空间第 1 镜 · 五感白描定场 (25s)",
                "headlineZh": "扔掉 famous and beautiful：用“藏身方位 + 自然光影 + 环境微声/气味”三笔成画",
                "explanationZh": "高分地点开场从不干巴巴说 'It is located in...'。试试地道英式方位分词短语：'tucked away beside the old canal'（藏在古运河畔）或 'just a ten-minute stroll from my campus'。紧接着调动两到三种感官：① 视觉材质与光线（exposed red-brick walls / sunlight filtering through plane trees）；② 听觉与嗅觉底色（the gentle clink of ceramic cups / crisp smell of damp grass / faint espresso aroma），词汇分（LR）当场拉满！",
                "formulaText": "方位 tucked away beside / down... -> 视觉光线 natural light spilling across [材质] -> 听/嗅觉微声 all you hear/smell is...",
                "contrastivePair": _pair(
                    "The riverside park is near my home. The trees are green and the river water is very nice.",
                    "green trees / nice water 属于零难度基础词，无法体现 Band 7 话题精准搭配能力。",
                    "Just ten minutes' walk from my flat lies a narrow riverside path shaded by old willow trees, where morning mist hangs low over the water.",
                    "步行十分钟即达 + 老柳树掩映的狭长滨水步道 + 晨雾低垂水面，画面层次与空间方位一气呵成。",
                ),
                "microCheck": make_quick_check(
                    "is04_s2_qc1",
                    "想在口语里地道表达“一家藏在热闹主街背后安静小巷里的小店/小馆”，哪个方位词块最鲜活地道？",
                    "tucked away down a quiet side lane just off the main high street",
                    [
                        (
                            "geographically situated at thirty-one degrees north latitude in the commercial zone",
                            "背诵地理经纬度坐标与行政区划公文词，在口语空间描写中荒诞不经。",
                            "ielts:speaking_register",
                        ),
                        (
                            "very near street back side and have quiet road around there",
                            "中式逐字硬译语序混乱，且无主语混用动词原形 have。",
                            "core:clause_boundary",
                        ),
                        (
                            "exceedingly famous and universally renowned across the whole global planet",
                            "既未回答具体空间方位，又用夸张失真的套话语义重复（global planet）。",
                            "ielts:speaking_cliche",
                        ),
                    ],
                    "tucked away down a quiet side lane just off... 是母语者描述“闹中取静宝藏角落”的王牌空间词块。",
                    speak_text="It's a tiny independent bookshop tucked away down a quiet side lane just off the main high street.",
                ),
            },
            {
                "sliceId": "is04_sl2_personal_routine",
                "branchTag": "place_personal_routine",
                "badge": "空间第 2 镜 · 亲身动线与偶遇记忆 (45s)",
                "headlineZh": "让空间“有人住”：用初次偶遇往事 + 每次必做的专属三步微习惯填满中段",
                "explanationZh": "光描景不写人，说到 40 秒还是会空。紧接着把“你自己”放进画面里：先用两句过去时讲第一次怎么无意间撞见它的（'I first stumbled across this spot last autumn while taking a shortcut home in the rain'），再写你如今去那儿的一套专属仪式感动作（'Whenever deadlines pile up, I claim the corner seat upstairs, order an oat latte, and switch my phone to flight mode for three solid hours'）。",
                "formulaText": "初遇往事 I first stumbled across it when... (过去时) -> 专属动线 Whenever..., I claim [座位], [动作 2], and [动作 3] (现在时)",
                "contrastivePair": _pair(
                    "Many people go to this library to study books and use computers every day.",
                    "主语泛指 many people，像旁观者写场馆使用说明，考官听不到半点你自己的独特体验。",
                    "I first stumbled across it during my first week on campus, and nowadays I always grab the corner booth upstairs to draft essays.",
                    "前半句过去时讲入学首周偶遇（stumbled across），后半句切现在时讲如今常抢二楼角落卡座写论文，动静结合！",
                ),
                "microCheck": make_quick_check(
                    "is04_s2_qc2",
                    "为什么在地点题中段加入“第一次偶遇它的过去时小插曲 + 如今每次去的专属座位动线”能大幅提升分数？",
                    "既让空间描写充满真实的个人生活温度，又自然展现了过去时叙事与现在常态时态的自如切换",
                    [
                        (
                            "因为雅思口语规定地点题不允许描写建筑外观，一旦提及窗户或墙壁就会被按跑题扣分",
                            "题卡明确欢迎空间外观与环境细节，扣分点从来不是写景，而是只背空洞导游词不写个人连接。",
                            "ielts:speaking_coherence",
                        ),
                        (
                            "因为考官需要核实该地点的真实营业时间与门票价格，不报出准确票价就无法通过真实性审查",
                            "考官只评估语言表达质量与沟通自然度，从不查验门票价格或营业执照。",
                            "ielts:speaking_cliche",
                        ),
                        (
                            "因为这样可以把人物题背诵稿里身高体重的句子原封不动抄进地点题里凑够字数",
                            "身高体重与建筑空间风马牛不相及，强塞无关人物外貌会造成严重逻辑断裂。",
                            "ielts:speaking_coherence",
                        ),
                    ],
                    "“初遇往事（stumbled across）+ 专属习惯动线（claim a window seat）”既填满 45 秒黄金中段，又秀出精准双时态！",
                    speak_text="I first stumbled across it during my first week on campus, and nowadays I always grab the corner booth upstairs to draft essays.",
                ),
            },
            {
                "sliceId": "is04_sl3_mood_pivot",
                "branchTag": "place_mood_pivot",
                "badge": "空间第 3 镜 · 心境解压落差与四题迁移",
                "headlineZh": "收尾心境对比（门外车流 vs 门内沉静）& 一处复合空间推拉镜头适配四类地点题",
                "explanationZh": "地点题最后“Explain why you like going there”千万别只说 'because I feel happy'！用“内外反差法”做高级收束：门外是呼啸的环路车流与手机消息轰炸（honking rush-hour traffic），推开厚木门的一刻呼吸瞬间慢下来、杂念归零（instantly slows my breathing and restores deep focus）。更妙的是，选一处『古运河畔由老红砖仓库改造的静谧阅读咖啡馆（外带临水小露台）』做母本空间：① 考『安静专注之地』拍二楼静音长桌；② 考『常去的咖啡馆/图书馆』拍手冲咖啡香与靠窗阅读位；③ 考『有趣的老建筑/历史改造空间』拍保留百年的红砖拱窗与钢梁新用；④ 考『水边/户外放松去处』把镜头推到门外垂柳掩映的运河木栈道！",
                "formulaText": "内外落差 Stepping in from [门外喧嚣] instantly slows my breathing and restores my focus | 跨题铁律：同一复合空间推拉镜头焦距！",
                "contrastivePair": _pair(
                    "I like this place very much because when I sit there I am very happy and not tired.",
                    "happy and not tired 词汇停留在初级阶段，没讲出空间如何作用于心理状态。",
                    "Stepping inside from the hectic high street feels like hitting a pause button; within minutes, my scattered thoughts settle.",
                    "把跨进门比作按下暂停键（hitting a pause button），纷乱思绪随之沉淀（scattered thoughts settle），意境与地道度兼备！",
                ),
                "microCheck": make_quick_check(
                    "is04_s2_qc3",
                    "以“古运河畔由百年红砖粮仓改造的阅读咖啡馆及临水露台”为核心地点底片，当抽到 'Describe an interesting old building in your city' 时，镜头该如何调焦？",
                    "重点白描斑驳红砖外墙、挑高木梁与拱窗，以及老粮仓改造成阅读空间的新生",
                    [
                        (
                            "全程只讲它家的拿铁奶泡拉花有多甜、无线网速有多快，绝口不提任何老建筑结构与历史改造痕迹",
                            "完全漏掉 old building 建筑本体特征与年代感，会被考官判定偏离题卡核心限定。",
                            "ielts:speaking_coherence",
                        ),
                        (
                            "当场瞎编这座红砖房是三千年前古罗马皇帝亲手用玻璃幕墙建造的摩天大楼",
                            "常识破绽百出不仅容易自己笑场卡顿，还会因编造陌生建筑术语而频频词穷。",
                            "ielts:speaking_coherence",
                        ),
                        (
                            "背诵一段关于房地产税率调控与住宅商品房按揭贷款利率走势的财经新闻稿",
                            "财经房产新闻与描述一座有趣老建筑的个人观感毫无关联。",
                            "ielts:speaking_register",
                        ),
                    ],
                    "复合空间（老红砖壳 + 阅读咖啡内里 + 运河露台外景）只需调整镜头特写焦点，就能自然诚实地覆盖四大高频地点题！",
                    speak_text="Stepping inside from the hectic high street feels like hitting a pause button; within minutes, my scattered thoughts settle.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is04_bac_place",
            "title": "Part 2 静谧专注空间独白：从 5.5 平白清点短句到 7.5 五感空间与解压落差升格",
            "promptContextZh": "题卡：Describe a quiet place in your city where you like to spend time and concentrate. You should say: where it is, how you found it, what it looks and sounds like, and explain why it helps you focus.",
            "beforeLabel": "Band 5.5 平白清点口语原答",
            "draftBefore": _IS04_BEFORE,
            "afterLabel": "Band 7.0+ 自然地道口语答法",
            "draftAfter": _IS04_AFTER,
            "speakTextAfter": _IS04_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "is04_sp1",
                    _IS04_BEFORE,
                    _IS04_AFTER,
                    "I want to talk about an old brick reading room near the canal in my city, and it is very quiet and nice.",
                    "A spot I always return to is a converted brick reading room tucked beside the old canal.",
                    "LR 材质与藏身方位白描",
                    "套用 I want to talk about 平铺开场，并用 and it is very quiet and nice 泛泛收尾，没讲出老砖房的改造质感与幽静方位。",
                    "用 A spot I always return to 自然切入，点出“古运河畔由老红砖房改造的阅览室（converted brick reading room tucked beside the old canal）”，建筑肌理立现。",
                ),
                make_surgery_point(
                    "is04_sp2",
                    _IS04_BEFORE,
                    _IS04_AFTER,
                    "Inside the room, there are big windows, long wooden desks and many people reading books quietly.",
                    "Tall arched windows let soft afternoon light spill across the long oak desks, and all you hear is pages turning quietly.",
                    "LR 视听双感官立体成像",
                    "用 there are 平铺清点大窗户、长木桌与看书人群，缺少光线流动与环境微声的感官联动。",
                    "注入高拱窗午后柔光洒过橡木长桌（视觉）与唯闻静谧翻书声（听觉），立体烘托出题干要求的 quiet 氛围。",
                ),
                make_surgery_point(
                    "is04_sp3",
                    _IS04_BEFORE,
                    _IS04_AFTER,
                    "When I have too much homework, I sit near the window upstairs for three hours",
                    "Whenever coursework piles up, I grab a window seat upstairs and work there for three solid hours.",
                    "FC 鲜活栖居动线升级",
                    "too much homework 与 sit near the window 用词偏基础平淡，缺少母语者描述沉浸式自习的地道动词搭配。",
                    "将课业繁重升级为 coursework piles up，搭配 grab a window seat upstairs 与 three solid hours，动作紧凑鲜活。",
                ),
                make_surgery_point(
                    "is04_sp4",
                    _IS04_BEFORE,
                    _IS04_AFTER,
                    "because the road outside is very noisy, so sitting inside makes me feel calm and focus better.",
                    "Stepping in from the noisy ring road instantly slows my breathing and helps me regain my focus.",
                    "GRA 去冗余 + 心境落差",
                    "because ... so ... 在同一英文句中连用构成中式连接词冗余，且 makes me feel calm 表意较为笼统。",
                    "删去冗余连词，以动名词 Stepping in from the noisy ring road 对撞门内放缓呼吸、重拾专注（regain my focus）的身心落差。",
                ),
            ],
            "reusableChunks": [
                _chunk(
                    "tucked beside the old canal",
                    "静静藏在古运河畔（地道空间方位修饰）",
                    "There is a converted brick reading room tucked beside the old canal near campus.",
                    "校区附近有一间静静藏在古运河畔、由老红砖房改造成的阅览室。",
                ),
                _chunk(
                    "let soft afternoon light spill across",
                    "让柔和的午后光线洒在……之上（高分视觉光影词块）",
                    "Tall arched windows let soft afternoon light spill across the long oak desks.",
                    "高挑的拱形窗户让柔和的午后光线洒在长长的橡木桌上。",
                ),
                _chunk(
                    "slows my breathing and helps me regain my focus",
                    "让呼吸慢下来并帮我重新找回专注力（心境解压收束）",
                    "Stepping away from traffic noise quickly slows my breathing and helps me regain my focus.",
                    "远离车流喧嚣静坐片刻，很快就能让我呼吸放缓并重新找回专注力。",
                ),
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _spot_drill(
                "is04_s3_d1",
                "discriminate",
                "place_sensory_sketch",
                ["ielts:speaking_cliche", "ielts:speaking_register"],
                "空间白描去导游腔：把空洞赞美词换成自然光影画面",
                "这座老庭院最迷人的是，玻璃天窗让柔和的晨光洒满长木桌，四周静得只听见风吹树叶声。",
                [
                    "What makes this courtyard special is that",
                    "it is very famous and its scenery is exceedingly superior,",
                    "while outside you only hear",
                    "breeze rustling through old plane trees.",
                ],
                1,
                "skylights flood the timber tables with soft morning light,",
                [
                    (
                        "municipal authorities rate its architectural grade as level one,",
                        "市政评级公文腔与后半句微风拂过法国梧桐叶的感官描写格格不入。",
                        "ielts:speaking_register",
                    ),
                    (
                        "there have many pretty tables and very good light inside,",
                        "There have 属典型中式存现句语法错误，且 pretty / very good 用词过于贫乏。",
                        "core:there_be",
                    ),
                    (
                        "in conclusion everybody likes looking at the famous desks,",
                        "句中乱插结尾词 in conclusion，且 famous desks 搭配滑稽失真。",
                        "ielts:speaking_register",
                    ),
                ],
                "glass skylights flood the long timber tables with soft morning light 与后半句听觉风声交相呼应，视听双绝。",
                grammar_hint="后半句在描写微风拂过老梧桐的听觉细节，把前半句空洞的“著名且景色优越”换成具体的视觉天窗光线。",
                error_tag="ielts:speaking_cliche",
            ),
            _chain_drill(
                "is04_s3_d2",
                "transform",
                "place_sensory_sketch",
                ["ielts:speaking_cliche"],
                "地点题开场 25 秒三感官定场链（藏身方位 → 视觉材质光线 → 嗅觉听觉底色）",
                [
                    "藏身方位：它就静静藏在老城鹅卵石小巷深处",
                    "视觉光影：阳光透过攀满常春藤的窗格洒在旧砖墙上",
                    "嗅听底色：空气里总是飘着淡淡的现磨咖啡豆香气与轻柔爵士乐",
                ],
                "The café lies ____ a peaceful cobbled lane. Warm daylight ____ onto exposed brick walls, while ____ freshly ground coffee beans and soft jazz fills the air.",
                [
                    "tucked away along",
                    "filters through ivy-covered panes",
                    "the faint aroma of",
                ],
                [
                    "pursuant to latitude",
                    "in conclusion smells",
                ],
            ),
            _mcq_drill(
                "is04_s3_d3",
                "discriminate",
                "place_mood_pivot",
                ["ielts:speaking_coherence"],
                "复合空间推拉镜头法：把“运河红砖馆外露台”迁移至“滨水户外放松地”题卡",
                "A",
                "female",
                "Right outside the reading room runs a wooden boardwalk along the canal, shaded by weeping willows. Whenever my eyes ache from laptop screens, I take my tea outside to watch canal boats glide past.",
                "is04_s3_d3_q1",
                "当考场抽到 'Describe an outdoor place near water where you enjoy relaxing' 时，上述表达是如何依托同一处核心地点实现自然串题的？",
                "把镜头推向紧邻运河的垂柳木栈道，聚焦用眼疲劳后端茶看小船驶过的临水放松体验",
                [
                    (
                        "关起门来只讲室内地下室书架没有窗户、常年拉紧窗帘不见天日的封闭环境",
                        "全讲无窗封闭室内环境直接违背了题卡 outdoor place near water 的双重硬性约束。",
                        "ielts:speaking_coherence",
                    ),
                    (
                        "背诵一段全球海洋塑料污染治理与淡水资源保护公约的大作文环保倡议段",
                        "环保议论文模板与个人常去的水边放松地点独白严重跑题。",
                        "ielts:speaking_register",
                    ),
                    (
                        "只干巴巴重复五遍 'There is water, I like water, looking at water makes me happy'",
                        "词汇贫乏且原地打转，完全没有构建出具体的滨水空间场景与个人活动。",
                        "ielts:speaking_underdeveloped",
                    ),
                ],
                "室内看书 + 室外临水垂柳木栈道看船，一处真实复合地点在室内外推拉镜头之间即可诚实切换四类地点题！",
            ),
            _spot_drill(
                "is04_s3_d4",
                "discriminate",
                "place_personal_routine",
                ["core:tense_boundary"],
                "初遇空间往事时态校准：过去偶遇必须锁死过去式",
                "两年前一个下大雨的傍晚，我抄近路回家时无意间撞见了这间暖黄灯光的小书屋，当场就喜欢上了它。",
                [
                    "Two autumns ago,",
                    "while I was taking a rainy shortcut home,",
                    "I stumbled across this warm-lit bookshop",
                    "and immediately fall in love with",
                    "its peaceful upstairs gallery.",
                ],
                3,
                "and immediately fell in love with",
                [
                    (
                        "and immediately falling in love with",
                        "and 并列连接的主句谓语不能裸用非谓语分词 falling，否则后半句失去限定动词。",
                        "core:non_finite",
                    ),
                    (
                        "and immediately falls in love with",
                        "第一人称 I 既不能加单三 -s，也不能在两年前的特定偶遇回忆里切回一般现在时。",
                        "core:subject_verb_agreement",
                    ),
                    (
                        "and was immediately fallen in love with",
                        "fall in love with 是主动不及物短语，不存在 was fallen 的被动语态用法。",
                        "core:passive_voice",
                    ),
                ],
                "初遇故事锚定在 Two autumns ago 且前半并列谓语为过去式 stumbled across，后半谓语须同步用过去式 fell。",
                grammar_hint="句首明确是两年前秋天那次雨夜偶遇，检查 and 后面并列谓语的时态形态。",
                error_tag="core:tense_boundary",
            ),
            _chain_drill(
                "is04_s3_d5",
                "transform",
                "place_mood_pivot",
                ["ielts:speaking_cliche"],
                "地点题高分收尾：门外车马喧嚣 vs 门内静心回血落差链",
                [
                    "门外喧嚣背景：仅仅一墙之隔的主干道上，晚高峰车流喇叭声此起彼伏",
                    "跨门瞬间转折：可一旦身后那扇厚重的木门轻轻合上",
                    "心境沉淀收束：纷乱的思绪就像按下了静音键，很快重新进入深度专注",
                ],
                "Just beyond the courtyard wall, rush-hour traffic blares nonstop; ____ the heavy timber door swings shut behind me, ____ hitting a mute button, and ____ settle back into deep focus.",
                [
                    "yet the moment",
                    "it feels like",
                    "my scattered thoughts",
                ],
                [
                    "furthermore in conclusion",
                    "citizens ought to",
                ],
            ),
            _mcq_drill(
                "is04_s3_d6",
                "discriminate",
                "place_personal_routine",
                ["ielts:speaking_cliche"],
                "个人栖居细节 vs 百科建筑参数：如何填满地点题中间 45 秒？",
                "B",
                "male",
                "Whenever group assignments get chaotic, I head straight for the mezzanine corner desk, plug in my laptop, and spend two uninterrupted hours mapping out slides while sipping hot Earl Grey.",
                "is04_s3_d6_q1",
                "在地点题第 2 幕描述 'what you usually do there' 时，上述示范为什么比背诵场馆占地面积与藏书册数更能打动考官？",
                "靠直奔夹层角落、插电脑、边喝红茶边做两小时幻灯片的动作链展现真实使用痕迹",
                [
                    (
                        "因为口语评分规定凡是出现阿拉伯数字或计量单位的句子一律按零分计算词汇得分",
                        "合理使用时间数字（two uninterrupted hours）完全正常，真正低分的是背诵与己无关的官方百科统计数字。",
                        "ielts:speaking_cliche",
                    ),
                    (
                        "因为只要提到英国红茶的名字就能取悦考官，哪怕整段语法支离破碎也能额外加一分",
                        "考官严格按四维语言标准客观判分，饮品名称只是服务于生活化具象细节的普通名词。",
                        "ielts:speaking_cliche",
                    ),
                    (
                        "因为这段话把所有句子都缩成了三个词以内的极简短句，彻底规避了从句语法风险",
                        "示范句恰恰熟练运用了 Whenever 时间状语从句、三个并列谓语动词与 while 分词伴随结构。",
                        "core:clause_boundary",
                    ),
                ],
                "“触发时机（Whenever...）+ 固定角落（mezzanine corner desk）+ 连贯三动作 + 伴随饮品微细节”让整个空间瞬间有了生活呼吸感！",
            ),
            _shadow_drill(
                "is04_s3_d7",
                "transform",
                "place_sensory_sketch",
                ["ielts:speaking_intonation"],
                "跟读地点空间五感白描与内外心境落差句组（体会慢速舒缓的意群节奏）",
                [
                    (
                        "Tall arched windows let soft afternoon sunlight spill across long oak desks.",
                        "高挑的拱形窗户让柔和的午后阳光倾泻在长长的橡木书桌上。",
                    ),
                    (
                        "Stepping inside from the noisy ring road instantly slows my breathing and clears my head.",
                        "从嘈杂的环路踏进门内，瞬间就能让我的呼吸慢下来、头脑恢复清爽。",
                    ),
                ],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _compose_drill(
                "is04_s4_d1",
                "place_mood_pivot",
                ["ielts:speaking_cliche"],
                "地点题第 3 镜主动微造句：藏身静谧空间与找回专注力",
                "这间藏在运河畔的老砖阅览室总能帮我隔绝城市噪音、重新找回专注力。（请使用 tucked 与 restore / restores 完成地道空间心境句）",
                "Part 2 地点空间与心境解压",
                "This brick reading room tucked ... helps me ... and restore my focus.",
                ["tucked", "canal", "city noise", "restore my focus"],
                ["tucked", "restore"],
                [
                    "This old brick reading room tucked beside the canal always helps me shut out city noise and restore my focus.",
                    "The brick reading room tucked along the canal always helps me block out city noise and restore my focus.",
                ],
                "This old brick reading room tucked beside the canal always helps me shut out city noise and restore my focus.",
                "Situated quietly alongside the historic canal, this converted brick reading room enables me to escape urban noise and restore deep concentration.",
                "注意过去分词短语 tucked beside the canal 直接后置修饰名词短语 reading room，切勿多加 is 造成双谓语！",
                "core:double_verb",
            ),
            _shadow_drill(
                "is04_s4_d2",
                "transfer",
                "place_personal_routine",
                ["ielts:speaking_intonation"],
                "跟读地点题“雨夜初遇 + 二楼靠窗专属日常”双时态切换语流",
                [
                    (
                        "I first stumbled across this quiet courtyard two autumns ago while sheltering from sudden rain.",
                        "两年前秋天躲一场突如其来的阵雨时，我第一次无意间撞见了这座安静的庭院。",
                    ),
                    (
                        "Nowadays, whenever essays pile up, I claim a sunny corner seat upstairs for three solid hours.",
                        "如今每逢论文堆积，我都会上二楼占一个洒满阳光的角落座位扎实待上三个小时。",
                    ),
                ],
            ),
            _cue_drill(
                "is04_s4_d3",
                "place_sensory_sketch",
                ["ielts:speaking_cliche", "ielts:speaking_intonation", "core:tense_boundary"],
                "Part 2 核心段 60 秒脱稿自述：一处让你静心回血的建筑、咖啡馆或滨水角落",
                "Part 2",
                "Describe a quiet building, café, or waterside spot in your city where you go to relax or concentrate. Say where it is, what it feels like inside or around it, what you do there, and why it means a lot to you.",
                "描述你所在城市一处你常去放松或专注的安静建筑、咖啡馆或水边角落：交代位置、五感环境氛围、你在那儿常做的事，以及它为何对你很重要。",
                [
                    "tucked beside / converted brick",
                    "light + quiet ambient sound",
                    "first stumbled across + window seat routine",
                    "stepping in slows breathing & restores focus",
                ],
                60,
                (
                    "One place I constantly return to is a converted red-brick warehouse library tucked beside the old canal, about fifteen minutes' cycle from my flat. "
                    "I first stumbled across it two autumns ago while sheltering from a downpour, and its warm interior won me over straight away. "
                    "Inside, tall arched windows let soft daylight spill across long timber desks, while the only sounds are pages turning and wooden boats gliding past on the water outside. "
                    "Whenever exam revision gets overwhelming, I grab a corner seat on the upper gallery, switch off notifications, and map out my notes for a whole afternoon. "
                    "Stepping in from the hectic ring road feels like hitting a pause button; it slows my breathing and restores my focus each time I visit."
                ),
                "有一处我总爱反复去的地方，是骑车离我公寓约十五分钟、静静藏在古运河畔的一座老红砖仓库改造图书馆。两年前秋天我躲一场暴雨时无意间撞见了它，温暖的室内氛围一下子就俘获了我。走进屋里，高挑的拱窗让柔和天光洒满长木桌，耳边只有轻轻的翻书声和窗外窄船滑过水面的微响。每逢备考压力山大，我就会上二楼回廊占个角落座位，关掉手机通知扎实梳理一下午笔记。从喧嚣环路踏进门内就像按下了暂停键，每次都能让我呼吸放缓、重新找回专注。",
                [
                    ("tucked beside the old canal", "静静藏在古运河畔"),
                    ("stumbled across it while sheltering from a downpour", "躲暴雨时无意间偶遇它"),
                    ("feels like hitting a pause button", "感觉就像按下了生活暂停键"),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is04_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 2 地点空间五感白描公式：方位 + 光影材质 + 微声气味替代导游套话",
                "coreFormula": "tucked away beside/down... (方位) + natural light spilling across [材质] (视觉) + faint hum/aroma of... (听/嗅觉)",
                "pitfallSummaryZh": "严禁连堆 famous / beautiful / superior 及 there have 中式病句；用后置分词 tucked away 时注意全句单一限定谓语。",
                "remediationRoute": {
                    "unitId": "IS04",
                    "atomId": "atom:ielts:speaking_is04",
                    "stageIndex": 2,
                    "sliceId": "is04_sl1_sensory_sketch",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS04&stage=2",
                    "labelZh": "回看 IS04 五感空间白描机制切片",
                },
                "variants": [
                    make_variant(
                        "is04_c1_v1",
                        "想把干瘪的 'There is a small café near the park and it looks nice' 升格为 Band 7.5 空间定场句，最佳改写是？",
                        "Tucked behind the park lies a cosy brick café where morning light warms oak tables.",
                        [
                            (
                                "There have a exceedingly famous café in park side and its decoration parameter is optimal.",
                                "There have 与 a exceedingly 连犯两处基础语法错误，且 decoration parameter 属僵硬中式公文词。",
                                "core:there_be",
                            ),
                            (
                                "This café is big, famous, nice, pretty, beautiful and has forty-two plastic chairs.",
                                "五个低幼近义形容词堆砌加无意义椅子计数，毫无空间氛围美感。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "The café tucked behind the park flooding morning light across timber tables every day.",
                                "tucked 与 flooding 全是非谓语分词，整句话丢失了核心限定谓语动词。",
                                "core:non_finite",
                            ),
                        ],
                        "方位倒装 Tucked behind... lies a cosy brick café + 定语从句晨光温暖橡木桌，句法严密且画面感极强。",
                        speak_text="Tucked behind the park lies a cosy brick café where morning light warms oak tables.",
                    ),
                    make_variant(
                        "is04_c1_v2",
                        "描写一处历史建筑或改造老空间时，哪组感官词块最能点亮“岁月质感与安静氛围”？",
                        "exposed red-brick walls, high timber beams, and plane trees rustling outside",
                        [
                            (
                                "very old wall, very high roof, and zero decibel acoustic pollution index",
                                "前半用词过于苍白，后半突然跳出环境工程监测报告术语，语域撕裂。",
                                "ielts:speaking_register",
                            ),
                            (
                                "famous history, splendid glory, magnificent reputation, and beneficial education",
                                "全是空泛抽象口号名词，闭上眼睛完全看不出这座建筑长什么样。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "many bricks, many woods, many windows, and quietness very much",
                                "木材泛指不可数不加 s，且 quietness very much 语法词性搭配完全错误。",
                                "core:noun_countability",
                            ),
                        ],
                        "裸露红砖墙 + 挑高木横梁（视觉肌理）+ 窗外梧桐叶沙沙微响（听觉衬托安静），精准地道。",
                        speak_text="Inside, you notice exposed red-brick walls, high timber beams, and plane trees rustling outside.",
                    ),
                    make_variant(
                        "is04_c1_v3",
                        "讲述“我是如何发现这处宝藏角落的”时，哪句过去时叙事最地道自然？",
                        "I first stumbled across this courtyard last spring while taking a shortcut home.",
                        [
                            (
                                "I first stumble across this courtyard last spring when I am walk back to campus.",
                                "明确过去时间 last spring 却漏变过去式 stumble，且 am walk 构成双谓语错误。",
                                "core:double_verb",
                            ),
                            (
                                "Pursuant to navigational exploration, this venue was detected by me in last spring.",
                                "机械被动语态加侦测公文词 detected，且 last spring 前多加了介词 in。",
                                "ielts:speaking_register",
                            ),
                            (
                                "I found it because my eyes saw this building on the street one day.",
                                "my eyes saw 同义冗余且毫无偶遇情境细节，表达过于稚嫩。",
                                "ielts:speaking_cliche",
                            ),
                        ],
                        "stumbled across（无意间偶遇）+ while taking a shortcut home，一句话带出寻幽探秘的鲜活故事感。",
                        speak_text="I first stumbled across this courtyard last spring while taking a shortcut home.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is04_2",
                "cardType": "rule",
                "ruleTitleZh": "地点题“内外心境解压落差”收尾 & 复合空间四题推拉镜头迁移法",
                "coreFormula": "门外 rush-hour noise vs 门内 hitting a pause button / restores focus | 老砖壳+阅读咖啡内景+临水栈道外景=推拉镜头切四题",
                "pitfallSummaryZh": "回答 why you like it 忌只说 feel happy and relaxed；跨题迁移时必须把视觉听觉镜头真正对准新题卡要求的建筑/安静/水边特征。",
                "remediationRoute": {
                    "unitId": "IS04",
                    "atomId": "atom:ielts:speaking_is04",
                    "stageIndex": 2,
                    "sliceId": "is04_sl3_mood_pivot",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS04&stage=2",
                    "labelZh": "回看 IS04 心境解压落差与四题镜头迁移切片",
                },
                "variants": [
                    make_variant(
                        "is04_c2_v1",
                        "在地点独白最后解释 'why this place helps you unwind or concentrate' 时，哪句最能拿满词汇与连贯高分？",
                        "Stepping inside feels like hitting a pause button; my scattered thoughts soon settle.",
                        [
                            (
                                "Because sitting there makes me happy, joyful, glad, pleased, relaxed and never sad at all.",
                                "六个同义初级开心词原地堆砌，既缺主句又没写出空间如何平复焦虑思绪。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "In conclusion, quiet infrastructure maximizes citizens' psychological productivity.",
                                "再次滑回大作文社论腔与 in conclusion，丢失了个人真切心理感受。",
                                "ielts:speaking_register",
                            ),
                            (
                                "When I went there tomorrow, my brain is stop thinking noisy things in my school.",
                                "时间词 tomorrow 与过去式 went 冲突，且 is stop 双谓语语法严重出错。",
                                "core:double_verb",
                            ),
                        ],
                        "踏入门内如按下暂停键（hitting a pause button）、杂念迅速沉淀（scattered thoughts soon settle），画面与心境自然契合。",
                        speak_text="Stepping inside feels like hitting a pause button; my scattered thoughts soon settle.",
                    ),
                    make_variant(
                        "is04_c2_v2",
                        "用“运河畔老红砖改造书吧咖啡馆”串题，若考场抽到 'Describe a café or restaurant you enjoy visiting'，最该补充哪组核心细节？",
                        "现磨坚果浓缩咖啡香气、宽松木桌间距，以及周末与好友靠窗喝热饮闲聊的时光",
                        [
                            (
                                "硬说这家店严禁任何饮食饮水、连一杯白开水都不卖，所有人只能在里面默默抄写字典",
                                "既然题卡考 café or restaurant，硬编禁水禁食自相矛盾，完全偏离餐饮社交场所属性。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "只背诵咖啡树在热带高原生长所需的年均降雨量与土壤酸碱度农业地理知识",
                                "农业科普百科与个人喜爱的咖啡馆体验题毫无关系。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "全程只报每杯饮品的精确价格小数点，不提任何环境氛围或你去那儿做什么",
                                "干瘪价目表播报漏掉了题卡环境描写与个人喜爱原因两大核心得分块。",
                                "ielts:speaking_underdeveloped",
                            ),
                        ],
                        "把感官镜头拉近到咖啡香气、点单招牌饮品与靠窗小聚时光，自然贴合 café 题卡的全部要求。",
                        speak_text="Their freshly brewed hazelnut latte and wide timber tables make it my favourite spot to catch up with friends.",
                    ),
                    make_variant(
                        "is04_c2_v3",
                        "若抽到 'Describe a crowded place you went to' 与你准备的“安静老砖书吧”极性完全相反时，最清醒的考场决策是？",
                        "果断换用熟悉的露天夜市或跨年车站，照样套用五感白描与心境落差三镜头框架",
                        [
                            (
                                "不顾题卡限定硬背“四周静得只听见翻书声”的安静书吧旧稿，只在结尾生硬补一句其实它非常拥挤",
                                "前面刚说完鸦雀无声后面又喊极度拥挤，前后逻辑当场穿帮崩盘。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "当场拒绝回答考官提问，并要求考官重新抽取一张关于安静图书馆的题卡",
                                "Part 2 题卡一经发放严禁更换，拒答会直接导致该部分无有效语料评分。",
                                "ielts:speaking_underdeveloped",
                            ),
                            (
                                "花两分钟背诵全球人口爆炸与大都市交通拥堵治理政策的议论文标准模板",
                                "用抽象人口政策议论替代“你去过的某处拥挤地点”叙事，属于严重偏题。",
                                "ielts:speaking_register",
                            ),
                        ],
                        "迁移的是“空间三镜头方法论”而非违背常识死背同一地点！换个热闹夜市套用五感（霓虹灯+铁板滋滋声+香料味）同样秒出高分！",
                        speak_text="Even though the street market was packed shoulder to shoulder, the sizzling food stalls gave it an infectious energy.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 5. IS05 — Part 2 Archetype III: Object, Work & Skill (Pain Point -> Usage Scene -> Value Pivot)
# =============================================================================
_IS05_BEFORE = (
    "I want to talk about a reading tablet, and my sister gave it to me before my final thesis. "
    "Before I got this tablet, my desk had too many printed papers and I often lost them. Now I "
    "use its pen to mark articles on the metro and save useful quotes in one notebook. It really "
    "reduces my paper mess and protects my eyes from bright screens at night."
)
_IS05_AFTER = (
    "I'd like to talk about an e-ink reading tablet my sister gave me before my final-year "
    "dissertation. Before getting it, my desk was buried under dozens of printed papers that I "
    "kept misplacing. Now I highlight articles with a stylus on the metro and tag key quotes into "
    "one searchable notebook. Honestly, it's cut my reading clutter in half while saving my eyes "
    "from late-night screen glare."
)

IS05: Dict[str, Any] = {
    "unitId": "IS05",
    "atomId": "atom:ielts:speaking_is05",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 5,
    "code": "IS05",
    "titleZh": "Part 2 四大母题深拆（三）：物品、作品与实用技能类（Object & Skill — 入手痛点 → 真实使用场景 → 长期价值串题）",
    "subtitleZh": "戒掉 256GB 黑色屏幕说明书报参数与冗长剧透：用“昔日狼狈痛点 → 实战解围一幕 → 前后效率蜕变”串通数码工具、走心礼物、难忘书籍与实用技能题",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么描述电子产品报完“256G 内存、黑色外壳”，描述一本书背完剧情梗概，考官却眉头紧锁只给 5.5？",
        "scenarioContextZh": "物品、作品与技能题最怕滑进“商品说明书”或“百度剧情简介”！报完长宽高颜色内存只需二十秒，既冰冷枯燥又展现不出复杂句法。记住：物品和技能本身没有戏，**它帮你解决掉的那个狼狈生活痛点（Problem → Action → Before/After Transformation）**才是撑满两分钟高分故事的灵魂！",
        "contrastivePair": _pair(
            "My tablet has 256GB storage, a ten-inch black screen, metal shell and battery for ten hours.",
            "像京东商品参数表一样罗列冰冷硬件规格，毫无个人故事温度，30 秒后彻底无话可说。",
            "Before getting this e-ink tablet, my desk was buried under loose printouts that I constantly misplaced right before seminars.",
            "不报半个硬件参数，一上来直击“以前满桌散乱打印稿、课前总找不到”的真实痛点，故事张力瞬间拉满！",
        ),
        "cognitiveInsightZh": "物品·作品·技能母题“痛点蜕变三步法”：① 入手契机与昔日痛点（Prior to having / learning it, I was constantly struggling with...，过去时铺痛点）；② 实战使用/破局一幕（具体在通勤地铁、期末周或出租屋厨房里怎么用它救急解围）；③ 前后效率/心态蜕变与四题串通（cut my clutter in half / streamlined my routine；一套“时间分块/双链笔记法及其载体”可自然连通实用数码工具、走心礼物、改变习惯的非虚构好书与受用终身的实用技能四类题卡！）。",
        "entryQuickCheck": make_quick_check(
            "is05_s1_qc",
            "抽到 Part 2 物品/工具题 'Describe a piece of technology (not a phone) that you find useful' 时，哪种展开路线最能稳拿 Band 7.5？",
            "先讲入手前打印稿堆满桌总丢页的痛点，再描绘地铁手写批注归档的工作流与护眼蜕变",
            [
                (
                    "花整整九十秒逐项背诵处理器芯片纳米制程、屏幕像素分辨率、机身毫米厚度与充电器瓦数规格",
                    "干瘪硬件说明书参数毫无个人叙事色彩，且极易因专业术语卡壳破坏流利度。",
                    "ielts:speaking_cliche",
                ),
                (
                    "花两分钟空谈人工智能与半导体工业对人类二十一世纪科技文明进程的宏大历史推动作用",
                    "把具体个人随身实用工具题背成大作文科技社论，严重偏离题卡个人体验要求。",
                    "ielts:speaking_register",
                ),
                (
                    "无视题卡括号里明确的 not a phone 限制，硬背早已准备好的智能手机拍照与聊天软件模板",
                    "直接违背题卡显式排除条件（not a phone）属于硬伤级跑题，会被考官严厉扣减连贯切题分。",
                    "ielts:speaking_coherence",
                ),
            ],
            "用“昔日痛点（buried under printouts）→ 实战高频场景（highlight on the metro）→ 前后效率蜕变（cut clutter in half）”讲活工具的人本价值！",
            speak_text="Prior to having it, my desk was buried under dozens of printed journal papers that I kept misplacing.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is05_sl1_pain_point",
                "branchTag": "object_pain_point",
                "badge": "器物第 1 步 · 入手痛点破题 (25s)",
                "headlineZh": "扔掉硬件参数表：用“没它之前我有多狼狈（Prior to having / learning it...）”开场",
                "explanationZh": "无论讲电纸书、降噪耳机、朋友送的保温焖烧杯，还是学会的快手做饭/时间管理技能，开场一笔带过物品来源后，立刻切入过去时痛点反衬：没降噪耳机前，宿舍走廊吵得根本读不进书；没学三道快手家常菜前，每晚吃油腻外卖既费钱又没精神；没读那本精力管理小书前，每天瞎忙到半夜却效率极低。痛点越具体，后面物品/技能的登场就越像救星！",
                "formulaText": "来源契机 [Someone] gave it to me / I picked it up before... -> 昔日痛点 Prior to having/learning it, I kept [V-ing]...",
                "contrastivePair": _pair(
                    "My noise-cancelling headphones are silver colour, weigh two hundred grams and have Bluetooth five.",
                    "颜色、克重、蓝牙版本号对日常对话毫无意义，听感枯燥如读包装盒。",
                    "Before buying these noise-cancelling headphones last term, I couldn't focus in my noisy dorm whenever flatmates played games.",
                    "室友打游戏宿舍吵得没法专心——一句接地气的过去痛点立刻交代了“为什么非买不可”！",
                ),
                "microCheck": make_quick_check(
                    "is05_s2_qc1",
                    "当抽到 'Describe a practical skill you learnt outside school classes'（如做家常菜或整理笔记）时，哪句第 1 步开场最抓考官耳朵？",
                    "Before learning three simple stir-fries last year, I wasted half my budget on greasy takeaways.",
                    [
                        (
                            "Cooking skill comprises thermal conduction, sodium chloride dosage and protein denaturation.",
                            "把家常做饭技能背成食品化学实验定义，生硬滑稽且零个人经历。",
                            "ielts:speaking_register",
                        ),
                        (
                            "This cooking skill is very good, very useful, very practical and very important for all human beings.",
                            "四个 very 加空泛形容词原地踏步，没说出半点学这项技能前的个人痛点。",
                            "ielts:speaking_cliche",
                        ),
                        (
                            "Before I learn cooking last year, I spend too much money on takeaway every night.",
                            "句中有明确过去时间 last year，主从句谓语 learn 与 spend 却双双漏变过去式。",
                            "core:tense_boundary",
                        ),
                    ],
                    "去年学会快手小炒前生活费一半花在油腻外卖上——痛点鲜活真实，过去时 wasted 干脆利落！",
                    speak_text="Before learning three simple stir-fries last year, I wasted half my budget on greasy takeaways.",
                ),
            },
            {
                "sliceId": "is05_sl2_usage_scene",
                "branchTag": "object_usage_scene",
                "badge": "器物第 2 步 · 实战使用/破局一幕 (50s)",
                "headlineZh": "中段 50 秒：描绘真实高频工作流（物品/技能怎么用）或核心启发实验（书/作品怎么落地）",
                "explanationZh": "如果是工具或技能，用三步连贯动作画出你日常怎么用它解围（'highlight PDFs with a stylus on the metro -> tag key quotes -> pull everything up in seconds during seminars'）；如果是书籍或影视作品（Book / Film），**千万别花 90 秒剧透男主角遇到了谁**！只用两句话概括它的核心点子，然后重点讲“我读完后怎么把书里的一个方法搬进自己期末复习里试了一把，结果大见奇效”！",
                "formulaText": "工具/技能流: Now I [动作 1], [动作 2], and [动作 3] | 书籍/作品铁律: 1 句核心启发 + 40s 我在生活中亲测落地的故事！",
                "contrastivePair": _pair(
                    "Chapter one talks about habits, chapter two talks about mornings, chapter three talks about goals, chapter four...",
                    "按章节目录报流水账或冗长剧透情节，毫无个人思考与生活投射，考官听得昏昏欲睡。",
                    "One idea in the book really clicked with me: blocking ninety-minute phone-free sprints. I tested it during finals week and finished my draft two days early.",
                    "只抓书里“90 分钟断网专注冲刺”一个核心点子，紧接期末周亲测提前两天交稿的真事，高级又有说服力！",
                ),
                "microCheck": make_quick_check(
                    "is05_s2_qc2",
                    "抽到 'Describe a book you read that you found useful or memorable' 时，怎样分配中间 50 秒才不会掉进“干瘪背目录/流水账剧透”的坑？",
                    "用一两句话点出书中最触动你的一个核心方法或观点，再用四十秒讲述你如何把它应用到某次真实学业或生活困境中",
                    [
                        (
                            "从第一章到第十二章逐章背诵目录标题以及出版社名称、印刷版次与国际标准书号",
                            "背诵出版参数与章节目录完全没有展现理解深度与个人口语叙事能力。",
                            "ielts:speaking_cliche",
                        ),
                        (
                            "用九十秒详细复述小说里八个配角的复杂亲属关系，讲到时间耗尽还没来得及说自己为什么喜欢它",
                            "冗长剧透挤占了题卡最关键的 explain why you found it useful/memorable 个人评价部分。",
                            "ielts:speaking_coherence",
                        ),
                        (
                            "只反复说 'This book contains abundant knowledge and elevates my spiritual civilization'",
                            "典型中式假大空套话，空洞抽象且毫无真实阅读体验。",
                            "ielts:speaking_register",
                        ),
                    ],
                    "“一点核心洞察（clicked with me）+ 一次亲身落地实测（tested it during finals week）”是书籍作品题稳拿 7.5 的降维打法！",
                    speak_text="One idea in the book really clicked with me: blocking ninety-minute phone-free sprints. I tested it during finals week and finished my draft two days early.",
                ),
            },
            {
                "sliceId": "is05_sl3_value_pivot",
                "branchTag": "object_value_pivot",
                "badge": "器物第 3 步 · 长期蜕变与四题串通",
                "headlineZh": "收尾 Before-vs-After 效率蜕变（现在完成时立功！）& 一套核心效率故事串通四大器物技能题",
                "explanationZh": "收尾回答“它为什么对你有价值”时，现在完成时（has cut... / has transformed... / has saved...）是语法冲 7.5 的王炸利器——因为它天生连接“过去入手那一刻”与“持续至今的长期改变”！而且围绕同一套真实个人经历（如『告别散乱低效、建立清爽的数字阅读与时间分块工作流』），只需切换载体主角即可诚实串通四类高频题卡：① 考『实用电子设备（非手机）』主角是护眼墨水屏阅读器；② 考『走心有意义的礼物』主角是姐姐在毕业论文季前送我的这份救急礼物及她的寄语；③ 考『有用的非虚构好书』主角是教会我 90 分钟深度工作分块法的那本小书；④ 考『受用的实用技能』主角是学会双链标签文献归档技能（或出租屋快手健康备餐技能）！",
                "formulaText": "完成时蜕变收束: Honestly, it has cut my [痛点] in half / has streamlined my daily routine beyond recognition.",
                "contrastivePair": _pair(
                    "In conclusion, this gift is expensive and its functional parameters optimize my life.",
                    "谈亲友礼物却只盯着昂贵价格与冷冰冰的 functional parameters，既俗套又满嘴公文腔。",
                    "More than just saving my eyes from late-night glare, it reminds me of my sister's thoughtful support each day.",
                    "既点出护眼实用价值，又落脚在每天看到它都想起姐姐贴心鼓励的情感联结，精准契合“走心礼物”题眼！",
                ),
                "microCheck": make_quick_check(
                    "is05_s2_qc3",
                    "为什么在物品与技能题收尾段使用现在完成时（如 'Honestly, it has cut my prep time in half and kept my desk clutter-free'）格外受考官青睐？",
                    "现在完成时精准打通了过去入手时刻与延续至今的效率改变，时态表意自然贴切",
                    [
                        (
                            "因为雅思口语硬性规定只要全篇不出现现在完成时，语法单项最高就只能给到四分",
                            "官方评分表并无单一时态一票否决制，高分源于在恰当语境自然运用贴合语义的复合时态。",
                            "core:tense_boundary",
                        ),
                        (
                            "因为现在完成时可以代替一切过去时间状语，能够合法写出 'It has helped me yesterday' 这样的句子",
                            "现在完成时严禁与具体过去时间点（yesterday / two years ago）直接连用，否则构成语法硬伤。",
                            "core:tense_boundary",
                        ),
                        (
                            "因为这样就能把说明书上的电池毫安数和机身重量再重新背诵一遍凑够两分钟时长",
                            "收尾段应升华长期使用价值或情感意义，回头重背硬件参数只会暴露内容匮乏。",
                            "ielts:speaking_cliche",
                        ),
                    ],
                    "从过去入手（gave / picked up）到当下日常使用（highlight / use）再到持续至今的累积改变（has cut / has saved），三段时态弧线堪称教科书级 GRA 7.5！",
                    speak_text="More than just saving my eyes from late-night glare, it reminds me of my sister's thoughtful support each day.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is05_bac_object",
            "title": "Part 2 实用科技物品独白：从 5.5 平白陈述短句到 7.5 痛点蜕变故事升格",
            "promptContextZh": "题卡：Describe a piece of technology or useful object (not a phone) that makes your study or work easier. You should say: what it is, how you got it, how you use it, and explain how it helps you.",
            "beforeLabel": "Band 5.5 平白陈述口语原答",
            "draftBefore": _IS05_BEFORE,
            "afterLabel": "Band 7.0+ 自然地道口语答法",
            "draftAfter": _IS05_AFTER,
            "speakTextAfter": _IS05_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "is05_sp1",
                    _IS05_BEFORE,
                    _IS05_AFTER,
                    "I want to talk about a reading tablet, and my sister gave it to me before my final thesis.",
                    "I'd like to talk about an e-ink reading tablet my sister gave me before my final-year dissertation.",
                    "GRA 紧凑定语从句开场",
                    "用 and 平接两个简单短句交代物品和来源，句式松散，且 reading tablet 未点出护眼墨水屏特征。",
                    "换用自然缩略开场 I'd like to talk about，以省略关系词的定语从句 my sister gave me 一句话串起物品、来源与毕业论文节点。",
                ),
                make_surgery_point(
                    "is05_sp2",
                    _IS05_BEFORE,
                    _IS05_AFTER,
                    "Before I got this tablet, my desk had too many printed papers and I often lost them.",
                    "Before getting it, my desk was buried under dozens of printed papers that I kept misplacing.",
                    "LR 具象痛点画面升级",
                    "had too many ... and I often lost them 词汇平淡直白，痛点画面冲击力较弱。",
                    "升级为地道痛点画面 was buried under dozens of printed papers，并用 kept misplacing 传神刻画总找不着页码的狼狈。",
                ),
                make_surgery_point(
                    "is05_sp3",
                    _IS05_BEFORE,
                    _IS05_AFTER,
                    "Now I use its pen to mark articles on the metro and save useful quotes in one notebook.",
                    "Now I highlight articles with a stylus on the metro and tag key quotes into one searchable notebook.",
                    "LR 精准数字工作流词块",
                    "use its pen to mark 与 save useful quotes 用词笼统，未能体现数字阅读工作流的检索优势。",
                    "精准替换为 highlight articles with a stylus（手写笔划重点）与 tag key quotes into one searchable notebook（打标签归入可检索笔记本）。",
                ),
                make_surgery_point(
                    "is05_sp4",
                    _IS05_BEFORE,
                    _IS05_AFTER,
                    "It really reduces my paper mess and protects my eyes from bright screens at night.",
                    "Honestly, it's cut my reading clutter in half while saving my eyes from late-night screen glare.",
                    "GRA 现在完成时长期蜕变",
                    "句尾滞留在一般现在时 reduces / protects，未能打通“过去入手至今的累积改变”，且 paper mess 表达较初级。",
                    "用口语副词 Honestly 引出现在完成时缩略式 it's cut my reading clutter in half，并配 late-night screen glare 收束护眼价值。",
                ),
            ],
            "reusableChunks": [
                _chunk(
                    "buried under dozens of printed papers",
                    "被几十份打印资料淹没（入手前混乱痛点画面）",
                    "Before switching to digital folders, my desk was buried under dozens of printed papers.",
                    "在改用电子文件夹之前，我的书桌常年被几十份打印资料淹没。",
                ),
                _chunk(
                    "tag key quotes into one searchable notebook",
                    "把核心引文打上标签归入同一个可检索笔记本",
                    "During lectures I tag key quotes into one searchable notebook so revision takes half the time.",
                    "上课时我把核心引文打标签归入同一个可检索笔记本，复习时间直接减半。",
                ),
                _chunk(
                    "saving my eyes from late-night glare",
                    "保护眼睛免受深夜屏幕刺眼强光的伤害",
                    "Reading on a matte paper-like display really helps by saving my eyes from late-night glare.",
                    "在雾面类纸屏上阅读真的很有帮助，能让眼睛免受深夜刺眼蓝光之苦。",
                ),
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _spot_drill(
                "is05_s3_d1",
                "discriminate",
                "object_pain_point",
                ["ielts:speaking_cliche", "ielts:speaking_register"],
                "器物开场去说明书腔：用昔日效率痛点替换塑料按键参数",
                "在还没掌握这套键盘快捷键工作流之前，我每周都要花好几个小时笨手笨脚地手动调表格格式。",
                [
                    "Honestly,",
                    "the keyboard possesses grey plastic material and eighty-seven mechanical switches,",
                    "so formatting weekly lab tables",
                    "used to eat up my entire Sunday evening.",
                ],
                1,
                "before learning these keyboard shortcuts, I formatted every table by hand,",
                [
                    (
                        "pursuant to hardware specifications, its plastic mass equals six hundred grams,",
                        "硬件克重公文词与后半句“调实验表格耗掉整个周日晚”的因果关系完全脱节。",
                        "ielts:speaking_register",
                    ),
                    (
                        "before I pick up this shortcut workflow last year, I format every cell,",
                        "回忆过去未学会前的痛点（used to eat up），主从句却全漏变过去式与动名词。",
                        "core:tense_boundary",
                    ),
                    (
                        "in conclusion keyboards are exceedingly beneficial for modern office citizens,",
                        "句中乱塞结尾词 in conclusion 加空泛说教，完全连不上后半句的个人痛点结果。",
                        "ielts:speaking_register",
                    ),
                ],
                "before picking up this keyboard shortcut workflow, I formatted every cell by hand 直接对齐后半句耗掉整个周日晚的痛点！",
                grammar_hint="后半句在诉苦以前调实验表格耗掉整个周日晚，把前半句无关的塑料按键参数换成没学会快捷键前的笨办法。",
                error_tag="ielts:speaking_cliche",
            ),
            _chain_drill(
                "is05_s3_d2",
                "transform",
                "object_pain_point",
                ["ielts:speaking_cliche"],
                "物品/方法入手三连跳（昔日混乱痛点 → 契机获得 → 立竿见影解困）",
                [
                    "昔日痛点：大二那会儿我的读书笔记总是东一张西一张散落在各个本子上",
                    "入手契机：直到一位学长向我推荐了一款极简双链标签笔记工具",
                    "即时解困：它一下子把杂乱无章的摘抄变成了随时能秒搜出来的知识库",
                ],
                "Back in my second year, ____ across five different notebooks. Then a senior classmate ____ a lightweight tagging app, ____ chaotic scraps into a clean, searchable archive.",
                [
                    "my lecture notes were scattered",
                    "put me onto",
                    "which quickly turned",
                ],
                [
                    "furthermore it possesses memory",
                    "in conclusion optimizes",
                ],
            ),
            _mcq_drill(
                "is05_s3_d3",
                "discriminate",
                "object_value_pivot",
                ["ielts:speaking_coherence"],
                "器物·礼物·书籍·技能四题同源迁移法：找准每张题卡的主角锚点",
                "B",
                "male",
                "When my sister gave me that lightweight e-ink reader before my dissertation term, she wrote a short note on the box telling me not to burn out. Every time I carry it on the train, I think of her encouragement.",
                "is05_s3_d3_q1",
                "同样围绕“墨水屏阅读器帮我清爽读文献”的真实素材，当考场题卡变成 'Describe a meaningful gift someone gave you' 时，上述片段做对了哪一步关键调整？",
                "保留便携护眼体验的同时，补上姐姐送礼节点、盒上暖心寄语与睹物思人的情感羁绊",
                [
                    (
                        "只字不提是谁送的以及任何送礼经过，全程花两分钟朗读网购平台满减优惠券凑单攻略",
                        "既然考 gift（别人送你的礼物），自己网购凑单既违背礼物定义又毫无走心意义。",
                        "ielts:speaking_coherence",
                    ),
                    (
                        "把整段回答全部改成背诵电子墨水微胶囊电泳显示技术的物理光学专利原理",
                        "背诵晦涩物理显示原理会让口语变成科普朗读，且彻底丢失 meaningful gift 的情感内核。",
                        "ielts:speaking_register",
                    ),
                    (
                        "只不断重复十遍 'It is a very expensive gift, the price is high, so it is meaningful'",
                        "把意义等同于标价高低且车轱辘重复简单词，内容干瘪乏味难以突破五分半。",
                        "ielts:speaking_cliche",
                    ),
                ],
                "考工具重“工作流效率”，考礼物重“送礼契机 + 实用解困 + 情感联结”——同一件真实器物换个叙事重心就能无缝切题！",
            ),
            _spot_drill(
                "is05_s3_d4",
                "discriminate",
                "object_usage_scene",
                ["core:tense_boundary"],
                "获赠/入手起源时态排雷：过去节点严禁用一般现在时",
                "两年前的暑假，姐姐送了我这只超轻便露营炉头，从那以后每次秋游煮热咖啡全靠它。",
                [
                    "Two summers ago,",
                    "my elder sister gives me this lightweight camping stove",
                    "right before our trip to Wales,",
                    "and we have brewed fresh coffee on it",
                    "during every autumn hike since.",
                ],
                1,
                "my elder sister gave me this lightweight camping stove",
                [
                    (
                        "my elder sister has given me this lightweight camping stove",
                        "句首带有明确过去时间点 Two summers ago，英语语法严禁与现在完成时 has given 连用。",
                        "core:tense_boundary",
                    ),
                    (
                        "my elder sister giving me this lightweight camping stove",
                        "非谓语现在分词 giving 无法单独充当前半并列分句的限定谓语动词。",
                        "core:non_finite",
                    ),
                    (
                        "my elder sister was given me this lightweight camping stove",
                        "姐姐是主动送我礼物而非“被送”，滥用被动助动词 was given 颠倒了施受关系。",
                        "core:passive_voice",
                    ),
                ],
                "前半句由明确过去时间 Two summers ago 统领，用一般过去时 gave；后半句由 since 统领，用现在完成时 have brewed，双时态对比堪称典范！",
                grammar_hint="前半句开头有明确的两年前过去时间状语，修正谓语动词时态并注意与后半句 since 完成时的分工。",
                error_tag="core:tense_boundary",
            ),
            _chain_drill(
                "is05_s3_d5",
                "transform",
                "object_value_pivot",
                ["ielts:speaking_cliche"],
                "实用技能题（Practical Skill）前后蜕变链：昔日痛点 → 掌握技能 → 长期受益",
                [
                    "昔日烦恼：以前晚课结束后我最怵做饭，只能天天点高油盐外卖",
                    "技能破局：自从跟妈妈学会三道十五分钟搞定的快手家常小炒",
                    "持续受益：不仅每月省下一大笔伙食费，连肠胃和精力都清爽多了",
                ],
                "____ cooking from scratch after tiring evening lectures, ____ three fifteen-minute stir-fry techniques from my mum ____ a small fortune and kept my weekday diet far healthier.",
                [
                    "Previously I dreaded",
                    "whereas picking up",
                    "has saved me",
                ],
                [
                    "In conclusion culinary parameters",
                    "saving me yesterday",
                ],
            ),
            _mcq_drill(
                "is05_s3_d6",
                "discriminate",
                "object_usage_scene",
                ["ielts:speaking_coherence"],
                "难忘书籍/作品题避坑：拒绝 90 秒干瘪剧透，突出“生活落地实验”",
                "A",
                "female",
                "Rather than summarizing every chapter, what stayed with me was the author's two-minute rule: if a small task takes under two minutes, do it straight away. Trying that on my messy email inbox cleared weeks of backlog.",
                "is05_s3_d6_q1",
                "为什么上述关于一本时间管理小书的口语示范，比从头到尾背诵全书故事情节梗概更容易拿到 Band 7.5？",
                "跳出流水账章节梗概，提炼两分钟法则核心观点并接上清理积压邮件的实战成效",
                [
                    (
                        "因为雅思口语禁止考生谈论小说或虚构文学，只要选故事书就一定会被判离题扣分",
                        "小说与非虚构书籍均可自由选择，小说题同样应聚焦最触动自己的一幕人物抉择与个人共鸣而非干背全书流水账。",
                        "ielts:speaking_coherence",
                    ),
                    (
                        "因为这段话全程没有使用任何从句或非谓语结构，靠纯三词简单句降低了考官听力负担",
                        "示范句自然融合了 Rather than 分词结构、what 主语从句、if 条件句与动名词主语 Trying that...，句法丰富地道。",
                        "core:clause_boundary",
                    ),
                    (
                        "因为只要在口语里说出数字 two minutes 就能激活隐藏计时加分项",
                        "评分系统根本不存在所谓数字隐藏加分，高分来自观点提炼与个人生活实测的紧密咬合。",
                        "ielts:speaking_cliche",
                    ),
                ],
                "“提炼 1 个核心启发（what stayed with me）+ 1 次亲身实测（Trying that on my messy inbox）”让书本真正长在了你的生活经验上！",
            ),
            _shadow_drill(
                "is05_s3_d7",
                "transform",
                "object_value_pivot",
                ["ielts:speaking_intonation"],
                "跟读物品与技能题收尾段“现在完成时 Before-vs-After 效率蜕变”高分句组",
                [
                    (
                        "Honestly, this lightweight tablet has cut my literature-review clutter in half.",
                        "老实说，这台轻便的阅读平板让我的文献整理杂乱度直接减半了。",
                    ),
                    (
                        "Learning how to batch-cook healthy meals has saved me money and boosted my weekday energy.",
                        "学会集中备菜做健康简餐，既帮我省下了钱，又让工作日的精力充沛了不少。",
                    ),
                ],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _spot_drill(
                "is05_s4_d1",
                "transfer",
                "object_value_pivot",
                ["ielts:speaking_register"],
                "器物技能收尾去公文腔：把冷冰冰的“功能参数优化效率”改成鲜活完成时蜕变",
                "总的来说，这项双链笔记习惯把我的日常复习流程梳理得井井有条，跟以前判若两人。",
                [
                    "I still use this template almost every morning;",
                    "in conclusion, its functional parameters optimize my operational efficiency",
                    "and leave me far calmer",
                    "whenever exam season rolls around.",
                ],
                1,
                "all in all, it has streamlined my revision routine beyond recognition",
                [
                    (
                        "pursuant to summary, its technical specification maximizes my grade output",
                        "合同公文套词加冷冰冰的工程术语，在个人学习经验独白里极其刺耳。",
                        "ielts:speaking_register",
                    ),
                    (
                        "all in all, it has streamlined my daily revision routine two years ago",
                        "现在完成时 has streamlined 严禁与具体过去时间点 two years ago 同句连用。",
                        "core:tense_boundary",
                    ),
                    (
                        "furthermore, it is streamline my daily revision routine very much",
                        "系动词 is 后直接接动词原形 streamline 造成双谓语硬伤，且递进词不合总结语境。",
                        "core:double_verb",
                    ),
                ],
                "口语总结用 all in all 替代 in conclusion，配现在完成时 has streamlined ... beyond recognition（梳理得焕然一新）地道有力！",
                grammar_hint="前半句说至今每天早上还在用，把中间僵硬的企业说明书口号换成自然的口语总结与现在完成时改变。",
                error_tag="ielts:speaking_register",
            ),
            _shadow_drill(
                "is05_s4_d2",
                "transfer",
                "object_usage_scene",
                ["ielts:speaking_intonation"],
                "跟读“昔日痛点 → 地铁手写归档工作流”对比重音与流畅节奏",
                [
                    (
                        "Prior to having this e-ink reader, my desk was buried under loose printed papers.",
                        "在拥有这台墨水屏阅读器之前，我的书桌常被散乱的打印资料淹没。",
                    ),
                    (
                        "Now I annotate articles on the metro and pull up tagged quotes in seconds during seminars.",
                        "现在我在地铁上就能批注文章，上研讨课时几秒钟就能调出打好标签的引文。",
                    ),
                ],
            ),
            _cue_drill(
                "is05_s4_d3",
                "object_value_pivot",
                ["ielts:speaking_cliche", "core:tense_boundary", "ielts:speaking_intonation"],
                "Part 2 核心段 60 秒脱稿自述：一件真正解决你日常痛点的实用工具、礼物或技能",
                "Part 2",
                "Describe a practical skill, useful digital tool (not a phone), or meaningful gift that solved a real problem in your study or daily life. Say how you got or learnt it, what problem you had before, how you use it now, and why you value it.",
                "描述一项真正解决了你学习或日常痛点的实用技能、数码工具（非手机）或走心礼物：交代入手或学习契机、此前的狼狈痛点、如今的具体使用场景，以及你珍视它的原因。",
                [
                    "Prior to having/learning it (pain point)",
                    "how I got / picked it up (past tense)",
                    "real workflow scene (metro / kitchen / desk)",
                    "has cut / streamlined (present perfect impact)",
                ],
                60,
                (
                    "I'd love to talk about a lightweight e-ink reading tablet that my elder sister gave me as a gift right before my final-year dissertation. "
                    "Prior to having it, my desk was constantly buried under dozens of printed journal articles, and I kept losing the exact page I needed ten minutes before seminars. "
                    "Now I load all my PDFs onto the tablet, jot margin notes with a stylus during my morning metro commute, and tag key quotes into one searchable folder. "
                    "All in all, it has cut my revision clutter in half while saving my eyes from late-night laptop glare, and carrying it always reminds me of my sister's thoughtful support."
                ),
                "我想聊聊毕业论文季前姐姐送给我的一台轻便墨水屏阅读平板。在拥有它之前，我的书桌常年被几十份打印期刊论文淹没，每次研讨课前十分钟总找不到急需的那一页。现在我把所有文献装进平板，早高峰坐地铁时用手写笔写旁注，再把核心引文打上标签归入同一个可检索文件夹。总的来说，它不仅让我的复习杂乱度直接减半、保护眼睛免受深夜电脑强光刺激，每次带着它出门也总让我想起姐姐贴心的支持。",
                [
                    ("Prior to having it, my desk was buried under", "在拥有它之前，我的书桌常被……淹没"),
                    ("jot margin notes with a stylus", "用手写笔随手写下页边批注"),
                    ("has cut my revision clutter in half", "让我的复习资料杂乱度直接减半"),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is05_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 2 器物与技能“痛点蜕变三步法”：戒掉 256GB 说明书硬件报账",
                "coreFormula": "第 1 步 Prior to having/learning it 狼狈痛点 (过去时) -> 第 2 步高频实战动作链 (现在时) -> 第 3 步 has cut/streamlined 长期蜕变 (现在完成时)",
                "pitfallSummaryZh": "严禁罗列内存容量、屏幕尺寸、外壳材质等无戏说明书参数；用现在完成时收尾时切勿连用 two years ago 等具体过去时间点。",
                "remediationRoute": {
                    "unitId": "IS05",
                    "atomId": "atom:ielts:speaking_is05",
                    "stageIndex": 2,
                    "sliceId": "is05_sl1_pain_point",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS05&stage=2",
                    "labelZh": "回看 IS05 痛点破题与前后效率蜕变切片",
                },
                "variants": [
                    make_variant(
                        "is05_c1_v1",
                        "描述“一副降噪耳机”时，哪句最成功地跳出了硬件参数说明书陷阱，用“昔日痛点”抓住了考官注意力？",
                        "Before buying these headphones last winter, I could barely read whenever flatmates chatted nearby.",
                        [
                            (
                                "This headphone model weighs two hundred and fifty grams, has black plastic earcups and costs two thousand yuan.",
                                "连报克重、塑料材质与售价，像网店客服念商品详情页，毫无个人生活故事。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "Pursuant to acoustic engineering metrics, active phase cancellation eliminates ambient decibels.",
                                "生搬硬套声学物理工程术语，严重偏离日常个人口语叙事语域。",
                                "ielts:speaking_register",
                            ),
                            (
                                "Before I get these headphones last winter, I can barely read when flatmates chat.",
                                "锚定去年冬天的过去痛点却全程漏变过去式（get / can / chat），基础时态失控。",
                                "core:tense_boundary",
                            ),
                        ],
                        "去年冬天入手前室友一聊天就看不进书——真实痛点瞬间赋予耳机“救星”角色！",
                        speak_text="Before buying these headphones last winter, I could barely read whenever flatmates chatted nearby.",
                    ),
                    make_variant(
                        "is05_c1_v2",
                        "在物品或实用技能独白收尾段总结它持续至今的价值时，哪一句的时态与口语语域最精准地道？",
                        "All in all, this note-tagging habit has saved me hours of frantic searching before exams.",
                        [
                            (
                                "All in all, mastering this note-tagging habit has saved me hours of searching last semester.",
                                "现在完成时 has saved 与具体过去时间状语 last semester 直接冲突，属经典时态硬伤。",
                                "core:tense_boundary",
                            ),
                            (
                                "In conclusion, this methodological parameter optimizes citizens' examination output.",
                                "公文套词 in conclusion 加生硬拼凑词 methodological parameter，毫无真人口语感。",
                                "ielts:speaking_register",
                            ),
                            (
                                "So this habit is save me many hours every time I am prepare exams.",
                                "连续出现两处 is/am + 动词原形（is save / am prepare）的双谓语严重语法错误。",
                                "core:double_verb",
                            ),
                        ],
                        "口语总结词 All in all 搭配现在完成时 has saved me hours of frantic searching，地道呈现从过去延续至今的累积收益。",
                        speak_text="All in all, this note-tagging habit has saved me hours of frantic searching before exams.",
                    ),
                    make_variant(
                        "is05_c1_v3",
                        "如果题卡明确写着 'Describe an electronic device you use often (not a smartphone)'，下列哪种选材最安全且最好展开痛点故事？",
                        "选墨水屏阅读器或降噪耳机，围绕它解决的纸质资料杂乱与宿舍嘈杂痛点展开",
                        [
                            (
                                "假装没看见括号里的限制，照背自己准备得最熟的苹果智能手机微信聊天与移动支付稿子",
                                "正面违反题卡括号排除条件（not a smartphone）属于致命审题失误，会被直接按离题重扣。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "选核电站大型粒子加速器作为日常设备，结果说了两句专业名词就彻底卡死编不下去",
                                "选择完全脱离个人日常生活的极端陌生设备，极易导致细节失真与严重停顿。",
                                "ielts:speaking_underdeveloped",
                            ),
                            (
                                "选一把纯木头做的普通菜板，硬说它是一件高科技电子数码设备",
                                "普通木菜板根本不属于 electronic device，概念归类错误同样导致偏题。",
                                "ielts:speaking_coherence",
                            ),
                        ],
                        "紧盯题卡括号排除项（not a smartphone / not a computer），用墨水屏或降噪耳机切入个人痛点既稳妥又好讲！",
                        speak_text="My e-ink reader keeps hundreds of papers in my bag without weighing my shoulder down.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is05_2",
                "cardType": "rule",
                "ruleTitleZh": "书籍作品“1 点核心启发 + 40s 亲测落地”法则 & 器物礼物技能四题同源迁移",
                "coreFormula": "书籍作品忌背目录剧透 -> 1 句 clicked with me 核心法则 + 40s 亲测救急真事 | 同一效率蜕变故事换载体通吃工具/礼物/好书/技能",
                "pitfallSummaryZh": "书籍影视题花 90 秒复述人物关系剧透会挤死个人感悟时间；跨题串礼物题时必须补齐“谁在什么契机送的 + 情感联结”。",
                "remediationRoute": {
                    "unitId": "IS05",
                    "atomId": "atom:ielts:speaking_is05",
                    "stageIndex": 2,
                    "sliceId": "is05_sl2_usage_scene",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS05&stage=2",
                    "labelZh": "回看 IS05 书籍落地实测与四题串通切片",
                },
                "variants": [
                    make_variant(
                        "is05_c2_v1",
                        "抽到 'Describe an interesting book you have read' 时，哪句最符合“少剧透、重个人生活实测共鸣”的 7.5 分路线？",
                        "What clicked with me was its focus-block method; testing it last term helped me finish my draft early.",
                        [
                            (
                                "This book has three hundred and twenty-eight pages, white paper cover, black ink font and twelve chapters.",
                                "像图书管理员盘点库存一样报页数封面油墨颜色，毫无阅读内容与思考价值。",
                                "ielts:speaking_cliche",
                            ),
                            (
                                "First Tom met Lucy, then Lucy met Jack, then Jack moved to Paris, then Tom bought a dog, then...",
                                "流水账式人物关系剧透拖沓冗长，句法永远停留在简单主谓宾，缺乏个人深度评价。",
                                "ielts:speaking_underdeveloped",
                            ),
                            (
                                "Reading books is the ladder of human progress and every citizen must read books daily.",
                                "背诵空洞格言口号替代具体某一本书的阅读体验，属于典型答非所问。",
                                "ielts:speaking_register",
                            ),
                        ],
                        "What clicked with me was...（最点醒我的一招是……）接上学期亲测提前写完论文初稿的真事，既有思想又有故事！",
                        speak_text="What clicked with me was its focus-block method; testing it last term helped me finish my draft early.",
                    ),
                    make_variant(
                        "is05_c2_v2",
                        "把“学会三道十五分钟快手家常小炒”的核心故事迁移到 'Describe a useful skill you learnt from a family member' 时，最该点亮哪处细节？",
                        "暑假厨房里妈妈手把手教听油温控火候，以及回校后独立做出番茄滑蛋的成就感",
                        [
                            (
                                "声称这项技能是自己看匿名网页弹窗广告一秒钟顿悟的，全程只字不提任何家庭成员",
                                "漏掉题卡核心限定词 learnt from a family member，直接造成人物来源脱靶。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "花两分钟背诵餐饮外卖平台骑手派单算法的计算机数据结构原理",
                                "平台算法原理与向家人学一项实用技能的个人故事完全风马牛不相及。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "只说 'My mother taught me skill, it is good skill, I like this skill very much'",
                                "连最基本的具体是什么技能都没交代清楚，词汇极度贫乏干瘪。",
                                "ielts:speaking_underdeveloped",
                            ),
                        ],
                        "补上“妈妈手把手教听油温控火候”的亲情传授一幕，稳稳扣住 learnt from a family member 与 practical skill 双题眼！",
                        speak_text="My mum showed me how to judge pan heat by listening for a gentle sizzle before tossing the garlic in.",
                    ),
                    make_variant(
                        "is05_c2_v3",
                        "口语里想地道表达“是某位学长/朋友最早向我推荐并带我用上这款宝藏工具的”，哪个短语最鲜活自然？",
                        "My senior flatmate first put me onto this note-taking app last autumn.",
                        [
                            (
                                "My senior flatmate implemented technological procurement instructions upon me.",
                                "生造僵硬商业采购公文句，母语者日常聊天绝不会这样说话。",
                                "ielts:speaking_register",
                            ),
                            (
                                "My senior flatmate is recommend me to used this software last autumn.",
                                "is recommend 双谓语加 to used 不定式接过去式，一句话连犯两处基础语法硬伤。",
                                "core:double_verb",
                            ),
                            (
                                "This software was recommended from my flatmate mouth in last year.",
                                "介词搭配错乱（from ... mouth / in last year），属于典型中式逐字直译。",
                                "core:preposition_collocation",
                            ),
                        ],
                        "put somebody onto something（向某人推荐好用的东西/门路）是极地道的英式日常口语高分短语动词！",
                        speak_text="My senior flatmate first put me onto this note-taking app last autumn.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


UNITS: List[Dict[str, Any]] = [
    IS01,
    IS02,
    IS03,
    IS04,
    IS05,
]
