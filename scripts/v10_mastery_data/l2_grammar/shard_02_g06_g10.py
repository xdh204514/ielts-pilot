# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II L2 Grammar Shard 02 (`shard_02_g06_g10.py`)
========================================================================

Covers 5 L2 Grammar Mastery Units in strict prerequisite order (`P1-01`):
  - G06: 主动与客观被动语态选型及禁被动红线 (no G10 noun clauses / It is...that!)
  - G07: 非谓语浓缩器全景（to do / doing / done 判别三步法） (from G01 Single-Predicate Law; no G09 relative-clause omission!)
  - G08: 句子边界、并列连词（FANBOYS）vs 逻辑副词
  - G09: 定语从句拆解与关系词精准选型
  - G10: 名词性从句、同位语从句与形式主语 It is...that
"""

from __future__ import annotations

from typing import Any, Dict, List, Sequence, Tuple, Union

try:
    from v10_mastery_data._shard_helpers import (
        default_v10_source,
        interleave_stage3_drills,
        make_mcq_question,
        make_quick_check,
        make_spot_and_fix_choice,
        make_variant,
    )
except ImportError:
    from scripts.v10_mastery_data._shard_helpers import (
        default_v10_source,
        interleave_stage3_drills,
        make_mcq_question,
        make_quick_check,
        make_spot_and_fix_choice,
        make_variant,
    )

SHARD_ID = "shard_02_g06_g10"
TARGET_PACK_KEY = "l2_grammar_course"

_SOURCE = default_v10_source("English Pilot V10 Original Curriculum — L2 Grammar G06-G10")


def _pair(
    wrong_sentence: str,
    wrong_note_zh: str,
    right_sentence: str,
    right_note_zh: str,
    highlights: Sequence[Tuple[str, str, str]],
    *,
    speak_right: bool = False,
) -> Dict[str, Any]:
    hl_list: List[Dict[str, str]] = []
    for span, role, label in highlights:
        if span not in right_sentence:
            raise ValueError(f"Highlight span {span!r} not found in rightSentence {right_sentence!r}")
        hl_list.append({"text": span, "role": role, "label": label})
    out: Dict[str, Any] = {
        "wrongSentence": wrong_sentence,
        "wrongNoteZh": wrong_note_zh,
        "rightSentence": right_sentence,
        "rightNoteZh": right_note_zh,
        "highlights": hl_list,
    }
    if speak_right:
        out["speakRightText"] = right_sentence
    return out


def _spotter(
    prompt: str,
    sentence: str,
    targets: Sequence[Union[str, Tuple[str, int]]],
    explanation: str,
) -> Dict[str, Any]:
    tokens = sentence.strip().split(" ")
    indices: List[int] = []
    for item in targets:
        if isinstance(item, tuple):
            tok_target, occ = item
        else:
            tok_target, occ = item, 1
        matches = [i for i, t in enumerate(tokens) if t == tok_target]
        if len(matches) < occ or occ < 1:
            raise ValueError(
                f"_spotter: token {tok_target!r} (occ={occ}) not matched in tokens={tokens!r}"
            )
        indices.append(matches[occ - 1])
    return {
        "kind": "svo_spotter",
        "prompt": prompt,
        "tokens": tokens,
        "targetIndices": indices,
        "explanation": explanation,
    }


def _spot_fix_input(
    title: str,
    zh_intent: str,
    segments: Sequence[str],
    flawed_idx: int,
    accepted_fixes: Sequence[str],
    grammar_hint: str,
    explanation_zh: str,
    error_tag: str,
) -> Dict[str, Any]:
    segs = [s.strip() for s in segments]
    fixes = [f.strip() for f in accepted_fixes if f.strip()]
    if not (4 <= len(segs) <= 8) or not fixes:
        raise ValueError(f"{title}: invalid segments or accepted_fixes")
    rebuilt = list(segs)
    rebuilt[flawed_idx] = fixes[0]
    corrected = " ".join(rebuilt)
    return {
        "kind": "spot_and_fix",
        "title": title,
        "zhIntent": zh_intent,
        "segments": segs,
        "flawedSegmentIndex": flawed_idx,
        "grammarHint": grammar_hint,
        "fixMode": "input",
        "acceptedFixes": fixes,
        "correctedFullSentence": corrected,
        "explanationZh": explanation_zh,
        "errorTag": error_tag,
    }


def _compose(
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
        "kind": "micro_sentence_compose",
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
    }


# =============================================================================
# G06: 主动与客观被动语态选型及禁被动红线
# Prerequisite P1-01 Redline: NO G10 Noun Clauses (`It is said/argued that...`),
# NO G09 Relative Clauses!
# =============================================================================
UNIT_G06: Dict[str, Any] = {
    "unitId": "G06",
    "atomId": "atom:clinic:grammar_g06",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 6,
    "code": "G06",
    "titleZh": "主动与客观被动语态选型及禁被动红线",
    "subtitleZh": "掌握承受者主语 be + done 跨时态矩阵、学术客观被动选型与不及物动词禁被动铁律",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L2.5", "atom:clinic:spine_l2_5"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么“停电事故发生在昨晚”写成 A power outage was occurred last night 会直接击穿语法底线？",
        "scenarioContextZh": "学术英语常借被动语态凸显客观流程，但学习者极易走向两个极端：给 occur / collapse 等不及物动词强套假被动，或在真正承受动作的主语后漏掉助动词 be。",
        "contrastivePair": _pair(
            "A sudden power outage was occurred across the harbour district last night.",
            "occur 是纯不及物动词，根本没有动作承受者，强加 was occurred 属于考场高频假被动错误。",
            "A sudden power outage occurred across the harbour district, and backup generators were activated immediately.",
            "前半句突发事件用不及物主动 occurred；后半句承受者 generators 被启动，配齐 were activated。",
            [
                ("A sudden power outage", "subject", "事件主语 S1"),
                ("occurred", "verb", "不及物主动 V1"),
                ("backup generators", "subject", "承受者主语 S2"),
                ("were activated", "verb", "客观被动 V2"),
            ],
            speak_right=True,
        ),
        "cognitiveInsightZh": "动笔写被动前先过两道安检：① 这个动词及物吗？（不及物与所属组成词一律禁被动）；② 主语是承受者吗？（承受者作主语必须锁死 be + 过去分词，缺一不可）。",
        "entryQuickCheck": make_quick_check(
            "g06_qc1",
            "下列哪一句在主被动选型与时态形态上完全准确、无假被动或漏 be 病灶？",
            "Three regional sorting centres have been upgraded since last autumn.",
            [
                (
                    "Household glass containers recycled at regional sorting centres every week.",
                    "承受者主语 containers 后直接写 recycled 会被误读为主动过去式，漏掉了被动助动词 are。",
                    "core:passive_voice",
                ),
                (
                    "An unexpected rockfall was happened along the northern coastal highway yesterday.",
                    "happen 为典型不及物事件动词，严禁与助动词 was 拼成假被动 was happened。",
                    "core:passive_voice",
                ),
                (
                    "This historic marine observatory is belonged to the national science council.",
                    "belong to 表示所属关系时永远使用主动语态 belongs to，不可写成被动 is belonged to。",
                    "core:passive_voice",
                ),
            ],
            "承受者 sorting centres 作主语，配合时间标志 since last autumn 使用现在完成时被动 have been upgraded，形态严谨。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g06_sl1_tense_matrix",
                "branchTag": "passive_tense_matrix",
                "badge": "机制切片 1",
                "headlineZh": "承受者作主语：be + done 跨时态变形矩阵（绝不漏 be，绝不漏 -ed）",
                "explanationZh": "被动语态的时态变化全部由助动词 be 承担（is/was, has been, is being, must be），实义动词永远固定为过去分词 done。",
                "formulaText": "is/was done | has/had been done | is/was being done | Modal + be done",
                "contrastivePair": _pair(
                    "Air quality around the industrial harbour is monitoring every fifteen minutes.",
                    "主语 air quality 是“被监测”的承受者，写成 is monitoring 变成了空气自己主动监测别人。",
                    "Air quality around the industrial harbour is being monitored every fifteen minutes.",
                    "现在进行时被动锁死 is being + monitored，准确传达“当前正在被持续监测”的客观状态。",
                    [
                        ("Air quality", "subject", "承受者主语 S"),
                        ("is being monitored", "verb", "进行时被动谓语 V"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g06_qc2",
                    "根据时间状语 Over the past decade，哪一项能准确构成现在完成时被动语态？",
                    "Over the past decade, the urban drainage network has been modernised steadily.",
                    [
                        (
                            "Over the past decade, the urban drainage network has modernised steadily by engineers.",
                            "排水管网是承受改造的对象而非发出者，has modernised 漏掉了核心被动标记 been。",
                            "core:passive_voice",
                        ),
                        (
                            "Over the past decade, the urban drainage network was being modernise steadily.",
                            "助动词 being 后误用动词原形 modernise，且过去进行时与 Over the past decade 冲突。",
                            "core:passive_voice",
                        ),
                        (
                            "Over the past decade, the urban drainage network been modernised steadily across town.",
                            "分词 been 不能独立充当限定谓语，前面漏掉了完成时助动词 has。",
                            "core:passive_voice",
                        ),
                    ],
                    "单数主语 drainage network 搭配时间段 Over the past decade，需用 has been modernised 构成现在完成时被动。",
                ),
            },
            {
                "sliceId": "g06_sl2_objective_choice",
                "branchTag": "objective_passive_choice",
                "badge": "机制切片 2",
                "headlineZh": "学术客观被动选型：施事者泛指未知或维持受事话题连贯时果断用被动",
                "explanationZh": "在实验流程、公共政策与工业工序描写中，若动作执行者泛指工作人员或无需点名，用受事主语 + be done 可避免稚嫩的 People / Someone 起句与冗余的 by people。",
                "formulaText": "泛指/未知施事者 -> 受事主语 + be + done（省去冗余 by people / by someone）",
                "contrastivePair": _pair(
                    "Someone collects river water samples at dawn, and people test them in a sterile lab.",
                    "连续用空洞代词 Someone 与 people 作主语既冲淡核心研究对象，又显得口语化且松散。",
                    "River water samples are collected at dawn and tested in a sterile laboratory.",
                    "以核心受事对象 River water samples 统领全句并共享助动词 are，呈现地道学术客观语体。",
                    [
                        ("River water samples", "subject", "受事话题主语 S"),
                        ("are collected", "verb", "客观被动 V1"),
                        ("tested", "verb", "并列过去分词 V2"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g06_qc3",
                    "描写再生纸工序“废纸在高温水箱中制浆并去除油墨”，哪一句最符合学术客观被动规范？",
                    "Waste paper is pulped in heated tanks, and printing ink is removed through filtration.",
                    [
                        (
                            "People pulp waste paper in heated tanks, and someone removes printing ink with fine filters.",
                            "在客观工业流程描写中反复用空泛主语 People 与 someone，语体过于口语且焦点分散。",
                            "core:passive_voice",
                        ),
                        (
                            "Waste paper is pulped by people in heated tanks, and ink is removed by workers.",
                            "工序执行者泛指常规工厂人员，句尾叠床架屋连挂两个 by people / by workers 极度累赘。",
                            "core:passive_voice",
                        ),
                        (
                            "Waste paper pulped in heated tanks, and printing ink removed through filtration.",
                            "两套被动分句均漏写了助动词 is，导致过去分词裸奔，句子丧失合法时态谓语。",
                            "core:passive_voice",
                        ),
                    ],
                    "以工序承受物 Waste paper 与 printing ink 作主语配一般现在时客观被动 is pulped / is removed，省去泛指施事者，清晰专业。",
                ),
            },
            {
                "sliceId": "g06_sl3_no_passive",
                "branchTag": "no_passive_redline",
                "badge": "机制切片 3",
                "headlineZh": "禁被动红线清单：不及物事件词、作格变化词与所属组成词一律主动",
                "explanationZh": "发生出现（happen / occur / take place / appear / disappear）、自然坍塌（collapse）、所属组成与状态保持（belong to / consist of / remain）均无被动语态。",
                "formulaText": "禁被动九大高频词：happen / occur / take place / appear / disappear / collapse / belong to / consist of / remain",
                "contrastivePair": _pair(
                    "The timber warehouse roof was collapsed during the blizzard, and two boats were disappeared.",
                    "collapse 表建筑自然坍塌、disappear 表消失时均为不及物用法，套用 was/were + -ed 属于典型中式假被动。",
                    "The timber warehouse roof collapsed during the blizzard, and two boats disappeared.",
                    "直接采用一般过去时主动形式 collapsed 与 disappeared，精准表达客观发生的自然变故。",
                    [
                        ("The timber warehouse roof", "subject", "主语 S1"),
                        ("collapsed", "verb", "不及物主动 V1"),
                        ("two boats", "subject", "主语 S2"),
                        ("disappeared", "verb", "不及物主动 V2"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g06_qc4",
                    "表达“该评审小组由六名独立建筑师组成”，下列哪一句彻底避开了禁被动红线？",
                    "The review panel consists of six independent architects from three cities.",
                    [
                        (
                            "The review panel is consisted of six independent architects from three cities.",
                            "短语动词 consist of 本身即表示“由……组成”，严禁画蛇添足写成被动 is consisted of。",
                            "core:passive_voice",
                        ),
                        (
                            "The review panel has been consisted of six independent architects since May.",
                            "consist of 无论在一般时还是完成时中都禁止使用被动形态 has been consisted of。",
                            "core:passive_voice",
                        ),
                        (
                            "The review panel is belonged to six independent architects in the municipality.",
                            "belong to 属于状态所属不及物短语，既无被动语态 is belonged to，也偏离了“由……组成”原意。",
                            "core:passive_voice",
                        ),
                    ],
                    "consist of 永远以主动形态表达“由……组成”（若用被动须改换及物短语 is composed of），单数主语 panel 配 consists of。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g06_s3_d1",
                "tierLabel": "locate",
                "branchTag": "passive_tense_matrix",
                "errorTags": ["core:passive_voice"],
                "drill": _spotter(
                    "请按顺序完整点选出句中由三个词构成的【现在完成时被动谓语动词短语】：",
                    "Since 2019, the municipal water filtration plant has been modernised twice.",
                    ["has", "been", "modernised"],
                    "单数受事主语 filtration plant 搭配 Since 2019，由 has + been + modernised 共同构成现在完成时被动谓语。",
                ),
            },
            {
                "drillId": "g06_s3_d2",
                "tierLabel": "locate",
                "branchTag": "objective_passive_choice",
                "errorTags": ["core:passive_voice"],
                "drill": _spotter(
                    "请点选出客观流程句中的【受事主语中心词】与两个词构成的【被动谓语】：",
                    "After harvesting, ripe cocoa beans are fermented under banana leaves.",
                    ["beans", "are", "fermented"],
                    "beans 为承受发酵工序的受事主语中心词，are fermented 为一般现在时客观被动谓语。",
                ),
            },
            {
                "drillId": "g06_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "no_passive_redline",
                "errorTags": ["core:passive_voice"],
                "drill": make_spot_and_fix_choice(
                    "G06 句法诊室 1",
                    "年度海洋可再生能源峰会于去年十月在爱丁堡举行。",
                    [
                        "The annual",
                        "marine renewable energy summit",
                        "was taken place",
                        "in Edinburgh",
                        "last October.",
                    ],
                    2,
                    "took place",
                    [
                        (
                            "has been taken place",
                            "短语 take place 属于不及物事件表达，任何时态下都不能写成被动 taken place。",
                            "core:passive_voice",
                        ),
                        (
                            "was occurred",
                            "occur 同样是不及物动词，写成 was occurred 只是换了一个词继续犯假被动错误。",
                            "core:passive_voice",
                        ),
                        (
                            "taking place",
                            "分词 taking place 不能独立充当句子谓语，修改后全句将缺失带时态的限定动词。",
                            "core:non_finite",
                        ),
                    ],
                    "The annual marine renewable energy summit took place in Edinburgh last October.",
                    "take place（举行/发生）为不及物短语，配合明确过去时间 last October 直接用一般过去时主动 took place。",
                    grammar_hint="检查谓语短语是否属于“发生/举行”类禁被动表达。",
                    error_tag="core:passive_voice",
                ),
            },
            {
                "drillId": "g06_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "passive_tense_matrix",
                "errorTags": ["core:passive_voice"],
                "drill": make_spot_and_fix_choice(
                    "G06 句法诊室 2",
                    "目前，旧货运码头正在被改造成一处滨海公共公园。",
                    [
                        "At the moment,",
                        "the old freight dock",
                        "is converting",
                        "into a public waterfront park",
                        "for local residents.",
                    ],
                    2,
                    "is being converted",
                    [
                        (
                            "is converted being",
                            "现在进行时被动的固定语序必须是 is being + 过去分词，助动词与分词位置颠倒。",
                            "core:passive_voice",
                        ),
                        (
                            "has converting",
                            "助动词 has 后不能接现在分词 converting，且仍然缺失被动受事标记 been converted。",
                            "core:passive_voice",
                        ),
                        (
                            "was being convert",
                            "being 之后漏掉了过去分词词尾 -ed，且过去时 was 与句首 At the moment 时态矛盾。",
                            "core:passive_voice",
                        ),
                    ],
                    "At the moment, the old freight dock is being converted into a public waterfront park for local residents.",
                    "货运码头是“正在被改造”的承受者，搭配 At the moment 必须用现在进行时被动 is being converted。",
                    grammar_hint="主语 freight dock 是改造动作的承受者，结合 At the moment 检查进行时被动结构。",
                    error_tag="core:passive_voice",
                ),
            },
            {
                "drillId": "g06_s3_d5",
                "tierLabel": "transform",
                "branchTag": "no_passive_redline",
                "errorTags": ["core:passive_voice"],
                "drill": _spot_fix_input(
                    "G06 句法诊室 3",
                    "整套应急供电系统由四组太阳能电池阵列组成。",
                    [
                        "The entire",
                        "emergency power system",
                        "is consisted of",
                        "four solar battery arrays.",
                    ],
                    2,
                    ["consists of", "is composed of"],
                    "consist of 严禁使用被动语态；请改为主动形式或替换为合法的及物被动同义短语。",
                    "consist of 无被动语态，单数主语 system 后应直接写主动 consists of（或改用 is composed of）。",
                    "core:passive_voice",
                ),
            },
            {
                "drillId": "g06_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "passive_tense_matrix",
                "errorTags": ["core:passive_voice"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "情态动词与完成时被动形态辨析",
                    "questions": [
                        make_mcq_question(
                            "g06_mcq1",
                            "请选择情态动词被动语态结构完全准确的一项：",
                            "Fragile archival photographs must be stored inside acid-free boxes at all times.",
                            [
                                (
                                    "Fragile archival photographs must stored inside acid-free boxes at all times.",
                                    "情态动词 must 后不能直接跟过去分词 stored，中间漏掉了被动助动词原形 be。",
                                    "core:passive_voice",
                                ),
                                (
                                    "Fragile archival photographs must be store inside acid-free boxes at all times.",
                                    "must be 之后误用了动词原形 store，被动语态必须使用过去分词 stored。",
                                    "core:passive_voice",
                                ),
                                (
                                    "Fragile archival photographs are must be stored inside acid-free boxes always.",
                                    "系动词 are 与情态动词 must 严禁叠用在同一谓语槽位中。",
                                    "core:double_verb",
                                ),
                            ],
                            "情态动词被动公式为 Modal + be + done，因此 must be stored 准确表达“必须被存放”。",
                        )
                    ],
                },
            },
            {
                "drillId": "g06_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "objective_passive_choice",
                "errorTags": ["core:passive_voice"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "学术客观语体主被动选型",
                    "questions": [
                        make_mcq_question(
                            "g06_mcq2",
                            "在学术报告中描述“所有调查问卷在统计分析前均已做匿名化处理”，哪一句最地道？",
                            "All questionnaires were anonymised prior to statistical analysis.",
                            [
                                (
                                    "Somebody anonymised all questionnaires before people did statistical analysis.",
                                    "学术方法学段落连用空泛代词 Somebody 与 people did，语体松散且缺乏客观严谨感。",
                                    "core:passive_voice",
                                ),
                                (
                                    "All questionnaires were anonymised by someone prior to statistical analysis.",
                                    "未知或常规执行者无需写出，保留 by someone 违背了客观被动“去冗余施事者”原则。",
                                    "core:passive_voice",
                                ),
                                (
                                    "All questionnaires anonymised prior to statistical analysis in the study.",
                                    "承受者 questionnaires 无法自己执行匿名化，漏写助动词 were 导致主被动逻辑颠倒。",
                                    "core:passive_voice",
                                ),
                            ],
                            "以核心研究材料 All questionnaires 作主语，配客观被动 were anonymised 并省去无关施事者，简洁规范。",
                        )
                    ],
                },
            },
            {
                "drillId": "g06_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "no_passive_redline",
                "errorTags": ["core:passive_voice"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "禁被动动词高频排雷",
                    "questions": [
                        make_mcq_question(
                            "g06_mcq3",
                            "下列四句均包含变化或出现类动词，哪一句完全符合主被动语法规范？",
                            "Dense fog appeared along the estuary at dawn, and ferry services were suspended.",
                            [
                                (
                                    "Dense fog was appeared along the estuary at dawn, and ferries were suspended.",
                                    "appear（出现）是不及物动词，没有被动语态，写成 was appeared 属于假被动错误。",
                                    "core:passive_voice",
                                ),
                                (
                                    "An old brick chimney was collapsed in the gale, and nearby roads were closed.",
                                    "collapse 表示建筑物自行倒塌时为不及物用法，不可套用 was collapsed。",
                                    "core:passive_voice",
                                ),
                                (
                                    "Serious coastal flooding was occurred in March, and seawalls were reinforced.",
                                    "occur（发生）为纯不及物动词，写成 was occurred 直接触碰禁被动红线。",
                                    "core:passive_voice",
                                ),
                            ],
                            "前半句自然现象“大雾出现”用不及物主动 appeared；后半句渡轮“被暂停运营”用及物被动 were suspended，对比清晰。",
                        )
                    ],
                },
            },
            {
                "drillId": "g06_s3_d9",
                "tierLabel": "transform",
                "branchTag": "objective_passive_choice",
                "errorTags": ["core:passive_voice"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "客观工序情态被动补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "template": "Before laboratory testing, every soil specimen must [0] in an airtight glass jar.",
                    "answers": [["be sealed", "be stored", "be kept"]],
                    "explanation": "情态动词 must 后接客观被动原形助动词 be + 过去分词 sealed / stored / kept。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g06_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "passive_tense_matrix",
                "errorTags": ["core:passive_voice"],
                "drill": _spotter(
                    "在长学术句中，请按顺序点选出由三个词构成的【进行时被动谓语】：",
                    "Throughout the northern industrial corridor, stricter emission standards are being enforced by regional inspectors.",
                    ["are", "being", "enforced"],
                    "受事主语中心词为 standards（复数），当前正在被严格执行，故谓语为 are being enforced。",
                ),
            },
            {
                "drillId": "g06_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "no_passive_redline",
                "errorTags": ["core:passive_voice"],
                "drill": _spotter(
                    "剥离句首时间与原因介词短语后，请点选出句中的【主语中心词】与【不及物主动谓语】：",
                    "After decades of relentless wave erosion, two uninhabited limestone cliffs collapsed into the sea.",
                    ["cliffs", "collapsed"],
                    "cliffs 为主语中心词，自然坍塌必须采用不及物主动过去式 collapsed，绝不加 were。",
                ),
            },
            {
                "drillId": "g06_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "passive_tense_matrix",
                "errorTags": ["core:passive_voice"],
                "drill": _compose(
                    "过去五年里，市中心有三条地铁线路完成了升级改造。（请用现在完成时被动 have been upgraded）",
                    "城市基础设施",
                    "Over the past five years, three metro lines ... + have been upgraded.",
                    ["metro lines", "have been upgraded", "city centre"],
                    ["have been upgraded"],
                    [
                        "Over the past five years, three metro lines in the city centre have been upgraded.",
                        "Three metro lines in the city centre have been upgraded over the past five years.",
                    ],
                    "Over the past five years, three metro lines in the city centre have been upgraded.",
                    "Over the past five years, three metropolitan underground lines have been upgraded.",
                    "主语 three metro lines 是复数承受者，搭配过去五年时间段须写齐 have been upgraded，切勿漏掉 been。",
                    "core:passive_voice",
                ),
            },
            {
                "drillId": "g06_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "objective_passive_choice",
                "errorTags": ["core:passive_voice"],
                "drill": _compose(
                    "回收的塑料瓶会在本地工厂进行清洗和压碎。（请用一般现在时客观被动，省去冗余的 by people）",
                    "环境与资源循环",
                    "Recycled plastic bottles + are washed and crushed + in local plants.",
                    ["plastic bottles", "are washed", "crushed", "local plants"],
                    ["bottles", "are"],
                    [
                        "Recycled plastic bottles are washed and crushed in local plants.",
                        "Recycled plastic bottles are washed and crushed at local factories.",
                    ],
                    "Recycled plastic bottles are washed and crushed in local plants.",
                    "Recovered plastic containers are washed and crushed at regional processing facilities.",
                    "客观工序以受事者 bottles 作主语配 are washed and crushed，切勿画蛇添足在句尾加 by people。",
                    "core:passive_voice",
                ),
            },
            {
                "drillId": "g06_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "no_passive_redline",
                "errorTags": ["core:passive_voice"],
                "drill": _compose(
                    "该咨询小组由八名资深海洋生物学家组成。（请使用 consist of 并严守禁被动红线）",
                    "科研与公共治理",
                    "The advisory panel + consists of + eight senior marine biologists.",
                    ["advisory panel", "consists of", "marine biologists"],
                    ["consists of"],
                    [
                        "The advisory panel consists of eight senior marine biologists.",
                        "This advisory panel consists of eight senior marine biologists.",
                    ],
                    "The advisory panel consists of eight senior marine biologists.",
                    "The advisory committee consists of eight senior marine biologists.",
                    "consist of 永远用主动语态表达“由……组成”，单数主语 panel 后直接写 consists of，严禁写 is consisted of。",
                    "core:passive_voice",
                ),
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g06_1",
                "cardType": "rule",
                "ruleTitleZh": "受事主语 be + done 跨时态铁律与学术客观被动",
                "coreFormula": "承受者主语 + is/was/has been/is being/must be + done（泛指施事者省去 by people）",
                "pitfallSummaryZh": "严禁漏写助动词 be 让过去分词裸充谓语，也严禁在进行时被动中漏掉 being。",
                "remediationRoute": {
                    "unitId": "G06",
                    "atomId": "atom:clinic:grammar_g06",
                    "stageIndex": 2,
                    "sliceId": "g06_sl1_tense_matrix",
                    "targetHash": "#/foundation/grammar?unit=G06&stage=2",
                    "labelZh": "回看 G06 被动时态矩阵与客观选型切片",
                },
                "variants": [
                    make_variant(
                        "g06_d1_v1",
                        "下列哪一句准确使用了现在完成时被动语态描述城市绿道建设？",
                        "Forty kilometres of riverside cycle paths have been constructed since 2020.",
                        [
                            (
                                "Forty kilometres of riverside cycle paths have constructed by the city since 2020.",
                                "绿道是承受修建的对象，have constructed 漏掉了被动助动词 been，误成主动语态。",
                                "core:passive_voice",
                            ),
                            (
                                "Forty kilometres of riverside cycle paths been constructed across the city since 2020.",
                                "分词 been 不能独立作限定谓语，前面漏掉了复数完成时助动词 have。",
                                "core:passive_voice",
                            ),
                            (
                                "Forty kilometres of riverside cycle paths have been construct along the river since 2020.",
                                "have been 之后误用了动词原形 construct，未变为过去分词 constructed。",
                                "core:passive_voice",
                            ),
                        ],
                        "复数承受者主语 cycle paths 搭配 since 2020，须用 have been constructed 完整闭合现在完成时被动。",
                        example_sentence="Forty kilometres of riverside cycle paths have been constructed since 2020.",
                        example_zh="自 2020 年以来已修建了四十公里的滨河自行车道。",
                    ),
                    make_variant(
                        "g06_d1_v2",
                        "表达“目前有两座跨海大桥正在接受安全检修”，哪一句谓语形态完全正确？",
                        "Two coastal suspension bridges are currently being inspected for structural safety.",
                        [
                            (
                                "Two coastal suspension bridges are currently inspecting for structural safety today.",
                                "大桥不能自己主动做检修，are inspecting 漏掉了进行时被动核心标记 being + -ed。",
                                "core:passive_voice",
                            ),
                            (
                                "Two coastal suspension bridges currently being inspected for structural safety now.",
                                "句中只有分词短语 being inspected，漏掉了限定助动词 are，无法构成合法句子。",
                                "core:passive_voice",
                            ),
                            (
                                "Two coastal suspension bridges are currently being inspect for structural safety.",
                                "助动词 being 后误跟动词原形 inspect 而非过去分词 inspected。",
                                "core:passive_voice",
                            ),
                        ],
                        "复数受事主语 bridges 当前正在被检修，使用 are being inspected 精准对应现在进行时被动。",
                        example_sentence="Two coastal suspension bridges are currently being inspected for structural safety.",
                        example_zh="目前有两座沿海悬索桥正在接受结构安全检修。",
                    ),
                    make_variant(
                        "g06_d1_v3",
                        "在学术流程写作中，哪一句对客观被动的运用最自然简洁？",
                        "Harvested tea leaves are withered on bamboo trays before rolling.",
                        [
                            (
                                "People wither harvested tea leaves on bamboo trays, and someone rolls them later.",
                                "工序描述中连续使用空洞的 People 与 someone 作主语，缺乏学术语体的客观凝练感。",
                                "core:passive_voice",
                            ),
                            (
                                "Harvested tea leaves are withered by people on bamboo trays before rolling.",
                                "制茶工人属于不言自明的常规施事者，附带 by people 显得多余且拖沓。",
                                "core:passive_voice",
                            ),
                            (
                                "Harvested tea leaves withered on bamboo trays every morning before rolling.",
                                "一般现在时常规工序漏掉了助动词 are，导致过去式/分词形态产生歧义。",
                                "core:passive_voice",
                            ),
                        ],
                        "以受事对象 Harvested tea leaves 作主语配一般现在时被动 are withered 并省略泛指施事者，客观地道。",
                        example_sentence="Harvested tea leaves are withered on bamboo trays before rolling.",
                        example_zh="采摘后的茶叶在揉捻前会被摊放在竹匾上萎凋。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g06_2",
                "cardType": "rule",
                "ruleTitleZh": "不及物与所属组成动词禁被动红线",
                "coreFormula": "happen / occur / take place / appear / disappear / collapse / belong to / consist of / remain 永远主动",
                "pitfallSummaryZh": "切勿受中文“被/由/发生”影响写出 *was happened、*was collapsed、*is belonged to 或 *is consisted of。",
                "remediationRoute": {
                    "unitId": "G06",
                    "atomId": "atom:clinic:grammar_g06",
                    "stageIndex": 2,
                    "sliceId": "g06_sl3_no_passive",
                    "targetHash": "#/foundation/grammar?unit=G06&stage=2",
                    "labelZh": "回看 G06 九大禁被动动词红线切片",
                },
                "variants": [
                    make_variant(
                        "g06_d2_v1",
                        "下列哪一句彻底避开了“事件发生类”动词的假被动陷阱？",
                        "A major shift in commuter behaviour occurred after the metro extension opened.",
                        [
                            (
                                "A major shift in commuter behaviour was occurred after the metro extension opened.",
                                "occur 是纯不及物动词，根本不能带承受者主语构成 was occurred 被动结构。",
                                "core:passive_voice",
                            ),
                            (
                                "A major shift in commuter behaviour has been happened since the metro opened.",
                                "happen 同样是不及物动词，写成完成时被动 has been happened 属于严重语法硬伤。",
                                "core:passive_voice",
                            ),
                            (
                                "A major shift in commuter behaviour was taken place after the metro opened.",
                                "短语动词 take place 永远以主动形式表“发生”，不可拆成被动 was taken place。",
                                "core:passive_voice",
                            ),
                        ],
                        "occurred 与 opened 均为不及物主动过去式，准确呈现客观发生的社会出行变化。",
                        example_sentence="A major shift in commuter behaviour occurred after the metro extension opened.",
                        example_zh="地铁延长线开通后，通勤者的出行习惯发生了重大转变。",
                    ),
                    make_variant(
                        "g06_d2_v2",
                        "表达“这批珍贵手稿属于市立档案馆”，哪一句完全正确？",
                        "These rare maritime manuscripts belong to the municipal archive.",
                        [
                            (
                                "These rare maritime manuscripts are belonged to the municipal archive.",
                                "belong to 表达归属状态时无被动语态，写成 are belonged to 触犯禁被动红线。",
                                "core:passive_voice",
                            ),
                            (
                                "These rare maritime manuscripts have been belonged to the municipal archive.",
                                "即便换成现在完成时，belong to 依然严禁加入被动助动词 been。",
                                "core:passive_voice",
                            ),
                            (
                                "These rare maritime manuscripts are belonging to the municipal archive today.",
                                "静态所属动词 belong to 既无被动语态，通常也不用进行时态 are belonging to。",
                                "core:verb_valency",
                            ),
                        ],
                        "复数主语 manuscripts 直接搭配一般现在时主动谓语 belong to，清晰表达静态归属关系。",
                        example_sentence="These rare maritime manuscripts belong to the municipal archive.",
                        example_zh="这批珍贵的航海手稿属于市立档案馆。",
                    ),
                    make_variant(
                        "g06_d2_v3",
                        "下列哪一句正确运用了 consist of 或 collapse 的主动铁律？",
                        "The coastal watchtower collapsed in the storm; its base consisted of soft sandstone.",
                        [
                            (
                                "The coastal watchtower was collapsed in the storm, and its base consisted of stone.",
                                "watchtower 在暴风雨中自行倒塌时 collapse 为不及物用法，不可写 was collapsed。",
                                "core:passive_voice",
                            ),
                            (
                                "The coastal watchtower collapsed in the storm; its base was consisted of sandstone.",
                                "后半句 consist of 严禁使用被动形式 was consisted of，必须直接写 consisted of。",
                                "core:passive_voice",
                            ),
                            (
                                "The coastal watchtower was disappeared in the storm; its base was consisted of sand.",
                                "disappear 与 consist of 双双触犯禁被动红线，两处谓语均属典型假被动错误。",
                                "core:passive_voice",
                            ),
                        ],
                        "前半句坍塌用主动 collapsed，后半句“由软砂岩组成”用主动 consisted of，两处禁被动词均准确无误。",
                        example_sentence="The coastal watchtower collapsed in the storm; its base consisted of soft sandstone.",
                        example_zh="那座海防瞭望塔在暴风雨中倒塌了；它的基座由软砂岩组成。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊实战主被动造句",
            "descriptionZh": "在场景翻译训练中强化客观被动选型与九大禁被动动词肌肉记忆。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# G07: 非谓语浓缩器全景（to do / doing / done 判别三步法）
# Prerequisite P1-01 Redline: G09 Relative Clauses NOT taught yet — NEVER explain
# post-modifiers as "定语从句省略 (omitted which is)"! Derive strictly from G01
# Single-Predicate Law -> downgrading secondary verbs into non-finite modifiers!
# =============================================================================
UNIT_G07: Dict[str, Any] = {
    "unitId": "G07",
    "atomId": "atom:clinic:grammar_g07",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 7,
    "code": "G07",
    "titleZh": "非谓语浓缩器全景（to do / doing / done 判别三步法）",
    "subtitleZh": "从 G01 单句单谓语铁律出发，按找逻辑主语、判主被动、卡时间目的三步精准降级次要动词",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L2.4", "atom:clinic:spine_l2_4", "G10", "atom:clinic:spine_g10"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "当一句话里同时出现“发布报告”和“分析通勤数据”两个动作时，怎么装进同一单句而不犯 G01 双谓语错误？",
        "scenarioContextZh": "根据 G01 单句单谓语铁律，一个简单句只能保留唯一一颗带时态的谓语心脏；其余提供修饰、背景或目的的次要动词，必须降级为非谓语浓缩器（to do / doing / done）。",
        "contrastivePair": _pair(
            "The transport bureau published a report analysed commuter habits across six suburbs.",
            "published 已占唯一谓语位；后接 analysed 既像第二个过去式谓语冲撞骨架，又把报告主动“涵盖分析”写反成了被动。",
            "The transport bureau published a report analysing commuter habits across six suburbs.",
            "保留 published 作全句唯一谓语；次要动作“分析”与前接名词 report 构成主动关系，降级为现在分词 analysing 作后置修饰。",
            [
                ("The transport bureau", "subject", "主句主语 S"),
                ("published", "verb", "唯一谓语 V"),
                ("a report", "object", "宾语 / 逻辑主语"),
                ("analysing commuter habits", "modifier", "doing 后置浓缩修饰"),
            ],
            speak_right=True,
        ),
        "cognitiveInsightZh": "非谓语选型只需严格执行“降级三步法”：① 抓准逻辑主语（后置修饰看紧邻名词，句首状语看主句主语，严防悬垂分词）；② 判主动（doing）还是被动（done）；③ 卡将来目的（to do）还是同步/既成状态。",
        "entryQuickCheck": make_quick_check(
            "g07_qc1",
            "下列哪一句严格遵守“单谓语保留 + 次要动词精准降级三步法”，且无悬垂分词？",
            "To curb plastic pollution, coastal supermarkets introduced reusable crates made from bamboo.",
            [
                (
                    "Walking through the botanical garden, rare orchids attracted dozens of photographers.",
                    "句首 Walking 的逻辑主语误落到主句主语 orchids 上，变成“兰花自己散步”，构成典型悬垂分词。",
                    "core:non_finite",
                ),
                (
                    "Coastal supermarkets introduced reusable crates making from natural bamboo fibres.",
                    "逻辑主语 crates（周转箱）是“被制造”而非主动制造，误用现在分词 making 颠倒了主被动。",
                    "core:non_finite",
                ),
                (
                    "For curb plastic pollution, coastal supermarkets introduced reusable bamboo crates.",
                    "介词 For 后面不能接动词原形 curb；表达主句行动的目标目的应使用不定式 To curb。",
                    "core:non_finite",
                ),
            ],
            "全句仅保留唯一谓语 introduced；句首 To curb 表将来目的（逻辑主语为 supermarkets），句尾 made from bamboo 表被动修饰 crates。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g07_sl1_logical_subject",
                "branchTag": "step1_logical_subject",
                "badge": "机制切片 1",
                "headlineZh": "第一步：锁定逻辑主语——后置修饰认准前接名词，句首状语必须对齐主句主语",
                "explanationZh": "次要动词降级后虽然没了时态，但仍有动作关系上的“逻辑主语”：跟在名词后作修饰时，逻辑主语就是前面那个名词；放在句首作状语时，逻辑主语必须等于逗号后的主句主语，否则就会酿成荒谬的悬垂分词。",
                "formulaText": "N + 非谓语（逻辑主语 = N） | 非谓语..., S + V（逻辑主语必须 = 主句主语 S）",
                "contrastivePair": _pair(
                    "Walking along the harbour wall, the historic lighthouse caught every tourist's eye.",
                    "句首分词 Walking 默认以逗号后的主句主语 lighthouse 为执行者，闹出“灯塔沿着海堤走路”的悬垂笑话。",
                    "Walking along the harbour wall, tourists admired the historic lighthouse.",
                    "将主句主语校准为真正行走的人 tourists，使句首分词状语与主句主语逻辑完全对齐。",
                    [
                        ("Walking along the harbour wall", "modifier", "句首非谓语状语"),
                        ("tourists", "subject", "主句主语 = 逻辑主语"),
                        ("admired", "verb", "唯一限定谓语 V"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g07_qc2",
                    "句首已写 'Reviewing the annual safety records, ____.'，横线处哪一主句能彻底杜绝悬垂分词？",
                    "the chief inspector spotted three recurring maintenance delays",
                    [
                        (
                            "three recurring maintenance delays became obvious across the depot",
                            "主句主语成了 delays（延误），导致句首变成“延误自己在审阅安全记录”，触发悬垂分词错误。",
                            "core:non_finite",
                        ),
                        (
                            "several urgent equipment upgrades were immediately scheduled at noon",
                            "主句主语 upgrades（设备升级）无法执行“审阅安全记录”的动作，逻辑主语严重错位。",
                            "core:non_finite",
                        ),
                        (
                            "a noticeable drop in minor workshop accidents appeared on the chart",
                            "抽象名词短语 a noticeable drop 不能审阅档案，与句首现在分词 Reviewing 逻辑主语不匹配。",
                            "core:non_finite",
                        ),
                    ],
                    "审阅记录的施事者必须是人（the chief inspector），将其置于主句主语位即可让 Reviewing 获得合法逻辑主语。",
                ),
            },
            {
                "sliceId": "g07_sl2_active_passive",
                "branchTag": "step2_active_vs_passive",
                "badge": "机制切片 2",
                "headlineZh": "第二步：判别主被动——逻辑主语主动发出用 doing，被动承受用 done（禁被动词除外）",
                "explanationZh": "抓准逻辑主语后，直接检验它与降级动词的施受方向：主动发出（或属于 consist of / belong to 等 G06 禁被动不及物词）一律用 doing；被动承受动作一律用 done。",
                "formulaText": "逻辑主语主动发出 / 不及物禁被动词 -> doing  |  逻辑主语被动承受 -> done",
                "contrastivePair": _pair(
                    "Marine biologists analysed sediment cores collecting from the deep ocean floor.",
                    "逻辑主语 sediment cores（沉积岩芯）是“被采集”的样本，误用 collecting 把受事者写成了施事者。",
                    "Marine biologists analysed sediment cores collected from the deep ocean floor.",
                    "保留 analysed 作唯一谓语；岩芯承受采集动作，降级为过去分词 collected 紧贴名词后作修饰。",
                    [
                        ("Marine biologists", "subject", "主句主语 S"),
                        ("analysed", "verb", "唯一谓语 V"),
                        ("sediment cores", "object", "宾语 / 逻辑主语"),
                        ("collected from the deep ocean floor", "modifier", "done 被动后置修饰"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g07_qc3",
                    "表达“一支由八名外科医生组成的医疗队救治了风暴中受伤的村民”，哪一句非谓语形态完全正确？",
                    "A medical team consisting of eight surgeons treated villagers injured in the storm.",
                    [
                        (
                            "A medical team consisted of eight surgeons treated villagers injured in the storm.",
                            "consist of 属禁被动不及物短语，降级作后置修饰时必须用主动分词 consisting of 而非 consisted of。",
                            "core:non_finite",
                        ),
                        (
                            "A medical team consisting of eight surgeons treated villagers injuring in the storm.",
                            "villagers 在风暴中是“承受受伤”状态而非主动伤害他人，应使用过去分词 injured。",
                            "core:non_finite",
                        ),
                        (
                            "A medical team consists of eight surgeons treated villagers injured in the storm.",
                            "consists of 与 treated 两个带时态限定动词硬挤在同一单句内，违反 G01 单句单谓语铁律。",
                            "core:double_verb",
                        ),
                    ],
                    "treated 为全句唯一谓语；consist of 无被动故降级为 consisting of 修饰 team，injured 表被动状态修饰 villagers。",
                ),
            },
            {
                "sliceId": "g07_sl3_timeline_purpose",
                "branchTag": "step3_timeline_purpose",
                "badge": "机制切片 3",
                "headlineZh": "第三步：卡准时间轴与目的——指向将来目标用 to do，伴随持续用 doing，既成被动用 done",
                "explanationZh": "当动作尚未发生、旨在说明“为了达成什么目标”或修饰 plan / measure / effort 等未来方案名词时，选用不定式 to do；伴随发生或常态特征用 doing；已完成被动状态用 done。",
                "formulaText": "to do（将来目标 / 目的状语） vs doing（同步持续 / 主动特征） vs done（既成被动状态）",
                "contrastivePair": _pair(
                    "For reducing peak-hour road congestion, the municipal council expanded express bus lanes.",
                    "句首表达行动的主观目标目的时，中式 For reducing 不符合学术规范，应使用不定式 To reduce。",
                    "To reduce peak-hour road congestion, the municipal council expanded express bus lanes.",
                    "句首不定式 To reduce... 标示清晰的未来目的，主句主语 council 对齐为怀有该目的的行动主体。",
                    [
                        ("To reduce peak-hour road congestion", "modifier", "to do 目的状语"),
                        ("the municipal council", "subject", "主句主语 S"),
                        ("expanded", "verb", "唯一谓语 V"),
                        ("express bus lanes", "object", "主句宾语 O"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g07_qc4",
                    "表达“市政府启动了一项为偏远诊所培训全科医生的资助计划”，哪一句非谓语选型最精准？",
                    "The municipality launched a fellowship programme to train general practitioners for rural clinics.",
                    [
                        (
                            "The municipality launched a fellowship programme trained general practitioners for rural clinics.",
                            "计划启动时培训尚未完成且 programme 并非“被培训者”，误用过去分词 trained 造成主被动与时间轴双错。",
                            "core:non_finite",
                        ),
                        (
                            "The municipality launched a fellowship programme train general practitioners for rural clinics.",
                            "动词原形 train 未经降级直接跟在名词 programme 后，与唯一谓语 launched 形成双动词冲突。",
                            "core:double_verb",
                        ),
                        (
                            "The municipality launched a fellowship programme for train general practitioners in clinics.",
                            "介词 for 后面绝不能直接接动词原形 train，表方案的未来宗旨应使用不定式 to train。",
                            "core:non_finite",
                        ),
                    ],
                    "launched 为唯一谓语；方案旨在达成的未来目标用不定式短语 to train... 后置修饰 programme，凝练地道。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g07_s3_d1",
                "tierLabel": "locate",
                "branchTag": "step2_active_vs_passive",
                "errorTags": ["core:non_finite"],
                "drill": _spotter(
                    "在包含两处非谓语浓缩修饰的句子中，请精准点选出全句唯一的【带时态谓语动词】：",
                    "Researchers working at polar stations analysed ice samples drilled from ancient glaciers.",
                    ["analysed"],
                    "working（主动修饰 Researchers）与 drilled（被动修饰 samples）均已降级为非谓语分词，全句唯一带时态谓语是 analysed。",
                ),
            },
            {
                "drillId": "g07_s3_d2",
                "tierLabel": "locate",
                "branchTag": "step1_logical_subject",
                "errorTags": ["core:non_finite"],
                "drill": _spotter(
                    "句首过去分词短语 Faced with rising fuel costs 的逻辑主语是谁？请同时点选该【主语中心词】与【主句谓语】：",
                    "Faced with rising fuel costs, regional ferry operators adopted hybrid engines.",
                    ["operators", "adopted"],
                    "句首状语 Faced with... 的逻辑主语对齐为主句主语中心词 operators，全句唯一限定谓语为 adopted。",
                ),
            },
            {
                "drillId": "g07_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "step1_logical_subject",
                "errorTags": ["core:non_finite"],
                "drill": make_spot_and_fix_choice(
                    "G07 句法诊室 1",
                    "在对比了三年的临床数据后，研究团队发现了清晰的康复规律。",
                    [
                        "Comparing three years of clinical data,",
                        "a clear recovery pattern emerged",
                        "among elderly patients",
                        "in rural hospitals.",
                    ],
                    1,
                    "the research team identified a clear recovery pattern",
                    [
                        (
                            "a clear recovery pattern was quickly observed",
                            "即便改成被动，主句主语依然是 pattern（规律），仍无法充当句首 Comparing 的施事逻辑主语。",
                            "core:non_finite",
                        ),
                        (
                            "remarkable clinical improvements soon appeared",
                            "主语 improvements（改善）同样不能执行“对比临床数据”的动作，悬垂分词病灶未除。",
                            "core:non_finite",
                        ),
                        (
                            "the research team identifying a clear recovery pattern",
                            "把谓语改成非谓语 identifying 后，整句话失去了唯一的限定谓语动词，沦为残缺破句。",
                            "core:non_finite",
                        ),
                    ],
                    "Comparing three years of clinical data, the research team identified a clear recovery pattern among elderly patients in rural hospitals.",
                    "句首现在分词 Comparing 要求逗号后的主句主语必须是执行对比动作的人（the research team），配唯一谓语 identified。",
                    grammar_hint="检查逗号后的主句主语能否亲自发出句首 Comparing 的动作。",
                    error_tag="core:non_finite",
                ),
            },
            {
                "drillId": "g07_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "step2_active_vs_passive",
                "errorTags": ["core:non_finite"],
                "drill": make_spot_and_fix_choice(
                    "G07 句法诊室 2",
                    "一个由六名水利工程师组成的代表团考察了沿海海水淡化厂。",
                    [
                        "A delegation",
                        "consisted of",
                        "six hydraulic engineers",
                        "inspected",
                        "the coastal desalination plant.",
                    ],
                    1,
                    "consisting of",
                    [
                        (
                            "was consisted of",
                            "consist of 严禁被动，且加入 was 会与后方主句谓语 inspected 产生双谓语正面冲突。",
                            "core:double_verb",
                        ),
                        (
                            "consists of",
                            "consists of 是带时态的限定谓语形态，不能直接塞进主语与谓语 inspected 之间。",
                            "core:double_verb",
                        ),
                        (
                            "being consisted of",
                            "consist of 为禁被动不及物短语，任何被动分词形态 being consisted of 均不成立。",
                            "core:passive_voice",
                        ),
                    ],
                    "A delegation consisting of six hydraulic engineers inspected the coastal desalination plant.",
                    "inspected 为全句唯一谓语；consist of 无被动语态，降级作后置修饰时必须用现在分词 consisting of。",
                    grammar_hint="全句已有谓语 inspected，且 consist of 属于禁被动短语，检查其非谓语降级形态。",
                    error_tag="core:non_finite",
                ),
            },
            {
                "drillId": "g07_s3_d5",
                "tierLabel": "transform",
                "branchTag": "step3_timeline_purpose",
                "errorTags": ["core:non_finite"],
                "drill": _spot_fix_input(
                    "G07 句法诊室 3",
                    "为了减少家庭食物浪费，多家连锁超市在生鲜包装上印制了储存指南。",
                    [
                        "Reduce household food waste,",
                        "several supermarket chains",
                        "printed clearer storage guides",
                        "on fresh food packaging.",
                    ],
                    0,
                    ["To reduce household food waste,", "In order to reduce household food waste,"],
                    "句首用动词原形直接起句会误成祈使句；请用正确的非谓语形式表达目的状语。",
                    "主句已有唯一谓语 printed，句首表主句主语行动目的须降级为不定式 To reduce household food waste,。",
                    "core:non_finite",
                ),
            },
            {
                "drillId": "g07_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "step1_logical_subject",
                "errorTags": ["core:non_finite"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "过去分词句首状语与主句主语对齐",
                    "questions": [
                        make_mcq_question(
                            "g07_mcq1",
                            "句首已给出 'Constructed from local granite in 1890, ____.'，哪一主句能使逻辑主语严丝合缝？",
                            "the harbour viaduct still carries heavy commuter trains today",
                            [
                                (
                                    "local railway engineers praised the durability of the harbour viaduct",
                                    "主句主语 engineers（工程师）变成了“在 1890 年由花岗岩建成”的对象，触发悬垂分词错误。",
                                    "core:non_finite",
                                ),
                                (
                                    "thousands of commuters cross the harbour viaduct every weekday morning",
                                    "主句主语 commuters（通勤者）无法承受 Constructed from granite 这一建造动作。",
                                    "core:non_finite",
                                ),
                                (
                                    "regular structural inspections keep the harbour viaduct completely safe",
                                    "主句主语 inspections（检修工作）并非花岗岩建成的实体建筑，逻辑主语错位。",
                                    "core:non_finite",
                                ),
                            ],
                            "过去分词 Constructed... 表“由当地花岗岩建成”，逗号后的主句主语必须是该建筑物本身 the harbour viaduct。",
                        )
                    ],
                },
            },
            {
                "drillId": "g07_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "step2_active_vs_passive",
                "errorTags": ["core:non_finite"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "后置分词 doing vs done 精准辨析",
                    "questions": [
                        make_mcq_question(
                            "g07_mcq2",
                            "请选择两处后置非谓语主被动形态均完全准确的一项：",
                            "Craftspeople working in rural studios sell ceramics glazed with natural minerals.",
                            [
                                (
                                    "Craftspeople worked in rural studios sell ceramics glazed with natural minerals.",
                                    "work 为不及物动词无被动，写成 worked 会与主句谓语 sell 构成双限定动词冲突。",
                                    "core:double_verb",
                                ),
                                (
                                    "Craftspeople working in rural studios sell ceramics glazing with natural minerals.",
                                    "ceramics（陶器）是“被施釉”的承受物，后置修饰应使用过去分词 glazed 而非 glazing。",
                                    "core:non_finite",
                                ),
                                (
                                    "Craftspeople working in rural studios selling ceramics glazed with natural minerals.",
                                    "把主句核心谓语 sell 也误降级成了 selling，导致整句话没有任何带时态的限定谓语。",
                                    "core:non_finite",
                                ),
                            ],
                            "sell 为全句唯一谓语；手艺人主动在工坊工作用 working 修饰 Craftspeople，陶器被动施釉用 glazed 修饰 ceramics。",
                        )
                    ],
                },
            },
            {
                "drillId": "g07_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "step3_timeline_purpose",
                "errorTags": ["core:non_finite"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "不定式目的浓缩与分词状态对比",
                    "questions": [
                        make_mcq_question(
                            "g07_mcq3",
                            "下列哪一句准确区分了“未来目的 to do”与“既成被动状态 done”？",
                            "Libraries digitised fragile manuscripts stored in vaults to widen public access.",
                            [
                                (
                                    "Libraries digitised fragile manuscripts storing in vaults to widen public access.",
                                    "手稿 manuscripts 是“被存放”于库房中，不能用表主动的现在分词 storing 作后置修饰。",
                                    "core:non_finite",
                                ),
                                (
                                    "Libraries digitised fragile manuscripts stored in vaults widened public access.",
                                    "句尾 widened 为过去式形态，与主句谓语 digitised 无连词硬撞，表目的应改为 to widen。",
                                    "core:double_verb",
                                ),
                                (
                                    "Libraries digitised fragile manuscripts stored in vaults for widen public access.",
                                    "介词 for 后接动词原形 widen 属于语法硬伤，表达目的应直接使用不定式 to widen。",
                                    "core:non_finite",
                                ),
                            ],
                            "digitised 为唯一谓语；stored in vaults 表既成被动位置修饰 manuscripts，to widen... 表数字化行动的未来目的。",
                        )
                    ],
                },
            },
            {
                "drillId": "g07_s3_d9",
                "tierLabel": "transform",
                "branchTag": "step2_active_vs_passive",
                "errorTags": ["core:non_finite"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "名词后置被动分词浓缩填空",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Clean electricity ____ by offshore wind turbines now supplies over half the island.",
                    "answers": [["generated", "produced"]],
                    "explanation": "supplies 已充当全句唯一谓语；electricity 是“被发电”的承受者，故填过去分词 generated 或 produced 作后置修饰。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g07_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "step1_logical_subject",
                "errorTags": ["core:non_finite"],
                "drill": _spotter(
                    "剥离句首不定式目的状语与句尾过去分词修饰语后，请点选出全句唯一的【主语中心词】与【限定谓语】：",
                    "To protect migrating seabirds, coastal authorities restricted artificial lighting installed along cliff paths.",
                    ["authorities", "restricted"],
                    "To protect... 为目的状语，installed along... 为被动后置修饰 lighting；核心主谓骨架仅为 authorities + restricted。",
                ),
            },
            {
                "drillId": "g07_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "step2_active_vs_passive",
                "errorTags": ["core:non_finite"],
                "drill": _spotter(
                    "在包含句首分词状语与名词后置分词的学术长句中，请精准点选出唯一的【带时态谓语动词】：",
                    "Encouraged by initial trial results, agricultural scientists expanded drought-resistant crops suited to arid valleys.",
                    ["expanded"],
                    "句首 Encouraged... 与句尾 suited to... 均为过去分词修饰成分，全句唯一带时态的谓语心脏是 expanded。",
                ),
            },
            {
                "drillId": "g07_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "step3_timeline_purpose",
                "errorTags": ["core:non_finite"],
                "drill": _compose(
                    "为了缓解早高峰拥堵，市政议会扩建了三条快速公交专用道。（句首用 To... 目的状语，注意主句主语对齐）",
                    "城市交通治理",
                    "To ease morning peak-hour congestion, + the municipal council + expanded...",
                    ["To ease", "congestion", "municipal council", "expanded", "bus lanes"],
                    ["To ", "expanded"],
                    [
                        "To ease morning peak-hour congestion, the municipal council expanded three express bus lanes.",
                        "To relieve morning rush-hour congestion, the city council expanded three express bus lanes.",
                    ],
                    "To ease morning peak-hour congestion, the municipal council expanded three express bus lanes.",
                    "To alleviate peak-hour traffic congestion, the municipal council expanded three dedicated bus corridors.",
                    "句首表目的直接用不定式 To ease/relieve...，逗号后主语必须是实施扩建的 council，切勿写 For easing...。",
                    "core:non_finite",
                ),
            },
            {
                "drillId": "g07_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "step2_active_vs_passive",
                "errorTags": ["core:non_finite"],
                "drill": _compose(
                    "来自沿海监测站采集的数据揭示了海平面上升的趋势。（用过去分词 collected 作后置浓缩修饰，全句保持唯一谓语）",
                    "气候与海洋科研",
                    "Data + collected from coastal monitoring stations + revealed...",
                    ["Data", "collected from", "coastal", "revealed", "sea-level rise"],
                    ["collected", "revealed"],
                    [
                        "Data collected from coastal monitoring stations revealed a trend of sea-level rise.",
                        "Data collected from coastal stations revealed the trend of rising sea levels.",
                    ],
                    "Data collected from coastal monitoring stations revealed a trend of sea-level rise.",
                    "Data collected from coastal observation stations revealed an upward trend in sea levels.",
                    "全句唯一谓语是 revealed；“被采集”降级为过去分词短语 collected from... 紧跟在 Data 后，切勿多加 were 变成双谓语。",
                    "core:non_finite",
                ),
            },
            {
                "drillId": "g07_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "step1_logical_subject",
                "errorTags": ["core:non_finite"],
                "drill": _compose(
                    "面对不断上涨的租金，许多独立书店搬到了郊区街区。（句首用 Facing rising rents, 并确保主句主语对齐）",
                    "商业与城市变迁",
                    "Facing rising rents, + many independent bookshops + moved to...",
                    ["Facing rising rents", "independent bookshops", "moved to", "suburban"],
                    ["Facing", "bookshops"],
                    [
                        "Facing rising rents, many independent bookshops moved to suburban neighbourhoods.",
                        "Facing rising rents, many independent bookshops relocated to suburban districts.",
                    ],
                    "Facing rising rents, many independent bookshops moved to suburban neighbourhoods.",
                    "Confronting escalating commercial rents, numerous independent bookshops relocated to suburban districts.",
                    "句首用现在分词 Facing rising rents, 时，主句主语必须是面临租金压力的 bookshops，确保逻辑主语一致。",
                    "core:non_finite",
                ),
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g07_1",
                "cardType": "rule",
                "ruleTitleZh": "非谓语逻辑主语对齐与悬垂分词排雷铁律",
                "coreFormula": "非谓语置于句首作状语（Doing / Done / To do..., S + V）时，逻辑主语必须严格等于主句主语 S",
                "pitfallSummaryZh": "若句首分词动作不能由逗号后的主句主语亲自发出或承受，即构成悬垂分词硬伤。",
                "remediationRoute": {
                    "unitId": "G07",
                    "atomId": "atom:clinic:grammar_g07",
                    "stageIndex": 2,
                    "sliceId": "g07_sl1_logical_subject",
                    "targetHash": "#/foundation/grammar?unit=G07&stage=2",
                    "labelZh": "回看 G07 第一步锁定逻辑主语与防悬垂切片",
                },
                "variants": [
                    make_variant(
                        "g07_d1_v1",
                        "下列哪一句成功避免了句首分词的“悬垂主语”陷阱？",
                        "Examining the X-ray plates carefully, the radiologist detected a hairline fracture.",
                        [
                            (
                                "Examining the X-ray plates carefully, a hairline fracture was detected on the screen.",
                                "主句主语成了 fracture（骨裂），导致句首变成“骨裂自己在仔细查看 X 光片”，逻辑荒谬。",
                                "core:non_finite",
                            ),
                            (
                                "Examining the X-ray plates carefully, clear signs of recovery appeared within days.",
                                "抽象主语 signs of recovery 无法执行查看 X 光片的动作，构成典型悬垂分词。",
                                "core:non_finite",
                            ),
                            (
                                "Examined the X-ray plates carefully, the radiologist detected a hairline fracture.",
                                "放射科医生是主动查看光片而非“被查看”，误用过去分词 Examined 颠倒了主被动关系。",
                                "core:non_finite",
                            ),
                        ],
                        "查看光片的主动施事者正是逗号后的主句主语 the radiologist，句首现在分词 Examining 逻辑主语严丝合缝。",
                        example_sentence="Examining the X-ray plates carefully, the radiologist detected a hairline fracture.",
                        example_zh="仔细查看 X 光片后，放射科医生发现了一处细微骨裂。",
                    ),
                    make_variant(
                        "g07_d1_v2",
                        "句首为 'Designed for low-income commuters, ____.'，哪一主句衔接最合乎语法逻辑？",
                        "the monthly travel pass lowers household transport expenses markedly",
                        [
                            (
                                "city officials introduced the monthly travel pass across all metro zones",
                                "主句主语 officials 导致句首变成“官员是为低收入通勤者被设计出来的”，逻辑主语错位。",
                                "core:non_finite",
                            ),
                            (
                                "daily metro journeys became noticeably cheaper for suburban shift workers",
                                "是“月票”而非“日常行程”被专门设计出来，journeys 与 Designed 的施受搭配不够精准。",
                                "core:non_finite",
                            ),
                            (
                                "low-income households welcomed the affordable monthly travel pass warmly",
                                "主句主语 households（家庭）并非“被设计”的产品本身，触发悬垂过去分词错误。",
                                "core:non_finite",
                            ),
                        ],
                        "“被专门设计给通勤者”的对象是月票，主句直接以 the monthly travel pass 作主语即可精准闭合逻辑。",
                        example_sentence="Designed for low-income commuters, the monthly travel pass lowers household transport expenses markedly.",
                        example_zh="这款专为低收入通勤者设计的月票显著降低了家庭交通开支。",
                    ),
                    make_variant(
                        "g07_d1_v3",
                        "表达“为了保护湿地生态，环保部门限制了游船数量”，哪一句完全正确？",
                        "To conserve wetland wildlife, the environment agency limited tourist boat numbers.",
                        [
                            (
                                "To conserve wetland wildlife, tourist boat numbers were strictly limited last May.",
                                "句首目的不定式 To conserve 的意图持有者应为治理机构，主语换成 boat numbers 造成逻辑脱节。",
                                "core:non_finite",
                            ),
                            (
                                "Conserved wetland wildlife, the environment agency limited tourist boat numbers.",
                                "环保部门是主动保护而非“被保护”，且句首表尚未达成的目标应使用不定式 To conserve。",
                                "core:non_finite",
                            ),
                            (
                                "For conserve wetland wildlife, the environment agency limited tourist boat numbers.",
                                "介词 For 后接动词原形 conserve 违反英语基本词法，表目的须用不定式 To conserve。",
                                "core:non_finite",
                            ),
                        ],
                        "句首不定式 To conserve... 表目的，主句主语 the environment agency 正是怀有保护目的并执行限流的主体。",
                        example_sentence="To conserve wetland wildlife, the environment agency limited tourist boat numbers.",
                        example_zh="为了保护湿地野生生物，环保部门限制了游船数量。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g07_2",
                "cardType": "rule",
                "ruleTitleZh": "名词后置浓缩器 to do / doing / done 主被动与时间三步判别",
                "coreFormula": "紧贴名词后：主动持续/禁被动词 -> doing | 被动承受 -> done | 未来宗旨/待办目标 -> to do",
                "pitfallSummaryZh": "切勿把次要动词写成第二个限定谓语，也切勿将 consist of / belong to 误写成过去分词后置。",
                "remediationRoute": {
                    "unitId": "G07",
                    "atomId": "atom:clinic:grammar_g07",
                    "stageIndex": 2,
                    "sliceId": "g07_sl2_active_passive",
                    "targetHash": "#/foundation/grammar?unit=G07&stage=2",
                    "labelZh": "回看 G07 主被动与时间目的判别切片",
                },
                "variants": [
                    make_variant(
                        "g07_d2_v1",
                        "下列哪一句准确运用了非谓语后置修饰且严格遵守单句单谓语铁律？",
                        "Vegetables grown in rooftop greenhouses supply three neighbourhood canteens.",
                        [
                            (
                                "Vegetables growing by urban farmers supply three neighbourhood canteens daily.",
                                "带有施事短语 by urban farmers 说明蔬菜承受人工种植，误用现在分词 growing 主被动矛盾。",
                                "core:non_finite",
                            ),
                            (
                                "Vegetables are grown in rooftop greenhouses supply three neighbourhood canteens.",
                                "are grown 与 supply 两套限定谓语无连词并存，直接触犯 G01 单句单谓语红线。",
                                "core:double_verb",
                            ),
                            (
                                "Vegetables grown in rooftop greenhouses supplying three neighbourhood canteens.",
                                "两个动词全部被降级为分词 grown 与 supplying，导致整句话彻底失去限定谓语心脏。",
                                "core:non_finite",
                            ),
                        ],
                        "supply 为全句唯一谓语；蔬菜是“被种植”的承受物，降级为过去分词短语 grown in... 作后置修饰。",
                        example_sentence="Vegetables grown in rooftop greenhouses supply three neighbourhood canteens.",
                        example_zh="屋顶温室里种植的蔬菜供应着三家社区食堂。",
                    ),
                    make_variant(
                        "g07_d2_v2",
                        "在句子 'A research consortium ____ twelve coastal universities launched the survey.' 中，横线处应填？",
                        "consisting of",
                        [
                            (
                                "consisted of",
                                "consist of 属于无被动语态的不及物短语，降级作后置修饰时严禁使用过去分词 consisted of。",
                                "core:non_finite",
                            ),
                            (
                                "consists of",
                                "全句已有过去式谓语 launched，再填限定动词 consists of 会造成双谓语碰撞。",
                                "core:double_verb",
                            ),
                            (
                                "was consisted of",
                                "既触犯了 consist of 的禁被动红线，又多出一套限定助动词 was 冲击主句谓语 launched。",
                                "core:double_verb",
                            ),
                        ],
                        "主句谓语已是 launched；consist of 表“由……组成”永远主动，故降级为现在分词 consisting of 修饰 consortium。",
                        example_sentence="A research consortium consisting of twelve coastal universities launched the survey.",
                        example_zh="一个由十二所沿海大学组成的研究联盟启动了这项调查。",
                    ),
                    make_variant(
                        "g07_d2_v3",
                        "表达“议会批准了一项旨在翻新老旧社区诊所的预算方案”，哪一句最为地道？",
                        "The council approved a budget proposal to refurbish ageing community clinics.",
                        [
                            (
                                "The council approved a budget proposal refurbished ageing community clinics.",
                                "预算方案不是“被翻新”的对象，且 refurbished 易与主句谓语 approved 构成双过去式粘连。",
                                "core:non_finite",
                            ),
                            (
                                "The council approved a budget proposal refurbish ageing community clinics.",
                                "原形动词 refurbish 未加 to 降级，直接与主句谓语 approved 发生双动词语法冲突。",
                                "core:double_verb",
                            ),
                            (
                                "The council approved a budget proposal for refurbish ageing community clinics.",
                                "介词 for 后不能直接跟动词原形 refurbish；proposal 后表未来目标应接不定式 to refurbish。",
                                "core:non_finite",
                            ),
                        ],
                        "approved 为全句唯一谓语；抽象方案名词 proposal 后接不定式 to refurbish... 精准标示尚未实施的未来目标。",
                        example_sentence="The council approved a budget proposal to refurbish ageing community clinics.",
                        example_zh="议会批准了一项旨在翻新老旧社区诊所的预算方案。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊演练非谓语浓缩造句",
            "descriptionZh": "把臃肿的双谓语病句打磨成紧凑凝练的学术单句，固化三步判别法。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# G08: 句子边界、并列连词（FANBOYS）vs 逻辑副词
# Prerequisite P1-01 Redline: NO G09 Relative Clauses, NO G10 Noun Clauses!
# =============================================================================
UNIT_G08: Dict[str, Any] = {
    "unitId": "G08",
    "atomId": "atom:clinic:grammar_g08",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 8,
    "code": "G08",
    "titleZh": "句子边界、并列连词（FANBOYS）vs 逻辑副词",
    "subtitleZh": "根治中式一逗到底（Comma Splice）与逻辑副词（however / therefore）假冒连词两大标点句法硬伤",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["atom:clinic:out_punctuation_splice", "atom:clinic:out_discourse_logic"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 The rent rose sharply, however, many shops survived 看着逻辑通顺，却是考官必扣分的破句？",
        "scenarioContextZh": "中文习惯靠语义“一逗到底”，但英文标点是受严格句法管辖的结构铆钉：一枚裸逗号粘不住两套独立主谓，而 however / therefore / moreover 的词性只是副词而非连词，零语法粘合力！",
        "contrastivePair": _pair(
            "Commercial rents rose sharply, many independent bookshops closed within a year.",
            "前后各有完整主谓（rents rose 与 bookshops closed），仅靠一枚裸逗号硬拼，构成典型 Comma Splice（逗号粘连）。",
            "Commercial rents rose sharply, so many independent bookshops closed within a year.",
            "在逗号后补入真正的并列连词 so（或改写为 `; therefore,`），两套独立分句立即获得合法的语法边界。",
            [
                ("Commercial rents rose sharply", "subject", "独立分句 1"),
                (", so", "modifier", "逗号 + FANBOYS 并列连词"),
                ("many independent bookshops", "subject", "独立分句 2 主语"),
                ("closed", "verb", "独立分句 2 谓语"),
            ],
            speak_right=True,
        ),
        "cognitiveInsightZh": "打下每一个逗号前先扫一眼右边：如果右边又是一套完整独立主谓，裸逗号必错！合法出路只有三条：① 换句号或分号；② 逗号后加真并列连词 FANBOYS；③ 若用 however / therefore 等逻辑副词，前面必须升级为句号或分号。",
        "entryQuickCheck": make_quick_check(
            "g08_qc1",
            "下列哪一句在连接两个独立分句时完全遵守英文句子边界与连词词性铁律？",
            "Public funding for the museum declined; however, annual visitor numbers still grew.",
            [
                (
                    "Public funding for the museum declined, however, annual visitor numbers still grew.",
                    "however 是逻辑副词而非并列连词，前面仅用逗号无法粘合左右两套独立主谓分句。",
                    "core:comma_splice",
                ),
                (
                    "Public funding for the museum declined, annual visitor numbers still grew steadily.",
                    "两套完整主谓分句之间只放了一枚裸逗号，没有任何连词或分号，属于典型逗号粘连。",
                    "core:comma_splice",
                ),
                (
                    "Although public funding for the museum declined, but annual visitor numbers grew.",
                    "从属连词 Although 与并列连词 but 在同一边界叠用，违反英文“一处边界只配一枚连词”铁律。",
                    "core:conjunctive_adverb",
                ),
            ],
            "分号 `;` 先合法切分左右两个独立分句，后接逻辑副词 `however,` 标示语义转折，标点与词性严丝合缝。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g08_sl1_comma_splice",
                "branchTag": "comma_splice_boundary",
                "badge": "机制切片 1",
                "headlineZh": "逗号零粘合力铁律：两套独立主谓绝不能用裸逗号（或副词 then）硬拼",
                "explanationZh": "只要左右两边都具备独立主语 + 限定谓语，中间只放逗号就是 Comma Splice（连写句错误）；注意 then / also 也是副词而非连词，同样不能单靠逗号连接两句。",
                "formulaText": "禁 S1 + V1, S2 + V2  ->  S1 + V1. S2 + V2 | S1 + V1; S2 + V2 | G07 非谓语降级其中一句",
                "contrastivePair": _pair(
                    "Community libraries offer quiet study desks, they also host free coding workshops.",
                    "offer 与 host 两套独立分句仅靠逗号加副词 also 拼接，语法骨架断裂。",
                    "Community libraries offer quiet study desks; they also host free coding workshops.",
                    "将裸逗号升级为分号 `;`，无需额外连词即可合法并置两个语义紧密关联的独立分句。",
                    [
                        ("Community libraries offer quiet study desks", "subject", "独立分句 1"),
                        (";", "modifier", "分号合法断句"),
                        ("they also host free coding workshops", "object", "独立分句 2"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g08_qc2",
                    "下列哪一句彻底消除了中式“一逗到底”与副词 then 粘连病灶？",
                    "Technicians calibrated the pressure valves, and then they restarted the turbine.",
                    [
                        (
                            "Technicians calibrated the pressure valves, then they restarted the turbine.",
                            "then 是时间副词而非并列连词，单靠 `, then` 无法合法连接前后两套完整主谓结构。",
                            "core:comma_splice",
                        ),
                        (
                            "Technicians calibrated the pressure valves, they restarted the turbine at noon.",
                            "前后两句各有独立主谓，中间只隔一枚裸逗号，构成教科书级 Comma Splice 错误。",
                            "core:comma_splice",
                        ),
                        (
                            "Technicians calibrated the pressure valves, also they restarted the turbine soon.",
                            "also 同样属于副词而非连词，不能像 and 那样跟在逗号后连接两个独立分句。",
                            "core:comma_splice",
                        ),
                    ],
                    "在逗号后补入真正的并列连词 and，副词 then 仅作时间修饰（`, and then`），句子边界完全合法。",
                ),
            },
            {
                "sliceId": "g08_sl2_fanboys",
                "branchTag": "fanboys_coordinators",
                "badge": "机制切片 2",
                "headlineZh": "真并列连词只有七个（FANBOYS），且严禁与从属连词叠床架屋",
                "explanationZh": "英文仅有 for, and, nor, but, or, yet, so 七个并列连词（首字母缩写 FANBOYS）能跟在逗号后连接两个独立分句；一旦用了 Although / Because，绝不能再叠写 but / so。",
                "formulaText": "S1 + V1, + for/and/nor/but/or/yet/so + S2 + V2（严禁 Although...but / Because...so）",
                "contrastivePair": _pair(
                    "Although electric buses eliminate tailpipe fumes, but battery replacement remains expensive.",
                    "受中文“虽然……但是……”影响同时写出 Although 与 but，导致两个分句皆被连词捆绑而失去主句地位。",
                    "Electric buses eliminate tailpipe fumes, yet battery replacement remains expensive.",
                    "删去句首 Although，仅用逗号配 FANBOYS 并列连词 yet（或保留 Although 删去 yet/but），干净凝练。",
                    [
                        ("Electric buses eliminate tailpipe fumes", "subject", "独立分句 1"),
                        (", yet", "modifier", "逗号 + 并列连词 yet"),
                        ("battery replacement remains expensive", "object", "独立分句 2"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g08_qc3",
                    "表达“因为冬季降雨充沛，所以水库蓄水量恢复到了正常水平”，哪一句连词用法完全正确？",
                    "Winter rainfall was plentiful, so reservoir storage returned to normal levels.",
                    [
                        (
                            "Because winter rainfall was plentiful, so reservoir storage returned to normal levels.",
                            "从属连词 Because 与并列连词 so 重复叠用，中式“因为……所以……”双连词在英文中严令禁止。",
                            "core:conjunctive_adverb",
                        ),
                        (
                            "Winter rainfall was plentiful, therefore reservoir storage returned to normal levels.",
                            "therefore 是逻辑副词，不属于 FANBOYS 七大并列连词，不能跟在逗号后直接连接两句。",
                            "core:comma_splice",
                        ),
                        (
                            "As winter rainfall was plentiful, yet reservoir storage returned to normal levels.",
                            "从属连词 As 与并列连词 yet 语法冲突，且“因果”与“转折”语义自相矛盾。",
                            "core:conjunctive_adverb",
                        ),
                    ],
                    "so 属于 FANBOYS 真并列连词，可直接置于逗号后连接原因分句与结果分句，无需再加 Because。",
                ),
            },
            {
                "sliceId": "g08_sl3_conjunctive_adverbs",
                "branchTag": "conjunctive_adverbs",
                "badge": "机制切片 3",
                "headlineZh": "逻辑副词不是连词：however / therefore / moreover 前面必须是句号或分号",
                "explanationZh": "however, therefore, moreover, nevertheless, consequently, furthermore 统称“连接性状语副词”：它们只负责语义过渡，不具备连接分句的语法资格，跨句连接时前面必须用 `.` 或 `;`，后面常打 `,`。",
                "formulaText": "S1 + V1. However, S2 + V2  |  S1 + V1; therefore, S2 + V2（严禁 `, however,` 连接两分句）",
                "contrastivePair": _pair(
                    "Rooftop solar panel prices dropped markedly, therefore, rural households adopted them rapidly.",
                    "把逻辑副词 therefore 当成并列连词 so 使用，前面仅打逗号，构成学术写作最高频标点失分点。",
                    "Rooftop solar panel prices dropped markedly; therefore, rural households adopted them rapidly.",
                    "将 therefore 前面的逗号升级为分号 `;`（或句号 `. Therefore,`），既保留学术正式度又严守句子边界。",
                    [
                        ("Rooftop solar panel prices dropped markedly", "subject", "独立分句 1"),
                        ("; therefore,", "modifier", "分号 + 逻辑副词 + 逗号"),
                        ("rural households adopted them rapidly", "object", "独立分句 2"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g08_qc4",
                    "要在两套完整主谓句之间加入学术递进词 moreover，下列哪一种标点配置完全合规？",
                    "Urban wetlands absorb storm runoff; moreover, they provide vital habitats for wading birds.",
                    [
                        (
                            "Urban wetlands absorb storm runoff, moreover, they provide vital habitats for wading birds.",
                            "moreover 是副词而非 FANBOYS 并列连词，前面仅用逗号无法阻断 Comma Splice 错误。",
                            "core:comma_splice",
                        ),
                        (
                            "Urban wetlands absorb storm runoff moreover they provide vital habitats for wading birds.",
                            "两套独立主谓之间连基本断句标点都全部省去，与副词混排成典型的融合破句（Run-on）。",
                            "core:comma_splice",
                        ),
                        (
                            "Urban wetlands absorb storm runoff; and moreover, they provide habitats for wading birds.",
                            "分号已经完成了两句切割，后面再堆砌并列连词 and 与副词 moreover 显得杂乱冗余。",
                            "core:conjunctive_adverb",
                        ),
                    ],
                    "moreover 为递进逻辑副词，置于两套独立分句之间时必须采用 `; moreover,` 或 `. Moreover,` 标准格式。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g08_s3_d1",
                "tierLabel": "locate",
                "branchTag": "comma_splice_boundary",
                "errorTags": ["core:comma_splice"],
                "drill": _spotter(
                    "分号两侧各有一套完整独立主谓，请点选出左右两句各自的【限定谓语动词】：",
                    "The city expanded its cycle network; commuter car journeys fell noticeably.",
                    ["expanded", "fell"],
                    "分号左侧主谓为 city + expanded，右侧主谓为 journeys + fell；因有两颗独立谓语心脏，绝不能把分号降级为裸逗号。",
                ),
            },
            {
                "drillId": "g08_s3_d2",
                "tierLabel": "locate",
                "branchTag": "fanboys_coordinators",
                "errorTags": ["core:conjunctive_adverb"],
                "drill": _spotter(
                    "请点选出逗号后合法粘合两个独立分句的唯一【FANBOYS 并列连词】：",
                    "Spring rainfall dropped sharply in April, yet reservoir water levels remained stable.",
                    ["yet"],
                    "yet 属于 FANBOYS 七大真并列连词之一，跟在逗号后可合法连接 dropped 与 remained 两套独立分句。",
                ),
            },
            {
                "drillId": "g08_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "conjunctive_adverbs",
                "errorTags": ["core:comma_splice"],
                "drill": make_spot_and_fix_choice(
                    "G08 句法诊室 1",
                    "市立博物馆的拨款有所缩减；然而，今年春季的参观人数仍创下新高。",
                    [
                        "Municipal funding for local museums",
                        "fell, however,",
                        "spring visitor numbers",
                        "reached a record high",
                        "this April.",
                    ],
                    1,
                    "fell; however,",
                    [
                        (
                            "fell, nevertheless,",
                            "nevertheless 与 however 同属逻辑副词，前面保留逗号依然是 Comma Splice 错误。",
                            "core:comma_splice",
                        ),
                        (
                            "fell, furthermore,",
                            "furthermore 既是副词无法用逗号粘连分句，又把“转折”语义误改成了“递进”。",
                            "core:comma_splice",
                        ),
                        (
                            "fell however",
                            "删去全部标点后两套独立分句直接裸撞，从逗号粘连恶化为无标点融合病句。",
                            "core:comma_splice",
                        ),
                    ],
                    "Municipal funding for local museums fell; however, spring visitor numbers reached a record high this April.",
                    "however 是逻辑副词而非连词，连接前后两套完整主谓时，左侧逗号必须升级为分号 `;`（或句号）。",
                    grammar_hint="检查连接副词左侧的标点能否合法切分两套独立主谓结构。",
                    error_tag="core:comma_splice",
                ),
            },
            {
                "drillId": "g08_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "fanboys_coordinators",
                "errorTags": ["core:conjunctive_adverb"],
                "drill": make_spot_and_fix_choice(
                    "G08 句法诊室 2",
                    "虽然渡轮每二十分钟发船一班，但恶劣天气偶尔会延误晚间航班。",
                    [
                        "Although the harbour ferry",
                        "departs every twenty minutes,",
                        "but severe weather",
                        "occasionally delays",
                        "evening sailings.",
                    ],
                    2,
                    "severe weather",
                    [
                        (
                            "so severe weather",
                            "句首已有让步从属连词 Although，主句开头若再加因果并列连词 so 既造成双连词冲突又扭曲转折逻辑。",
                            "core:conjunctive_adverb",
                        ),
                        (
                            "however, severe weather",
                            "Although 引导的是从句而非独立主句，主句开头若再夹入转折词同样造成语义与结构冗余。",
                            "core:conjunctive_adverb",
                        ),
                        (
                            "and severe weather",
                            "从属连词 Although 后面的主句绝不能以并列连词 and 开头，否则整句将失去合法主句。",
                            "core:conjunctive_adverb",
                        ),
                    ],
                    "Although the harbour ferry departs every twenty minutes, severe weather occasionally delays evening sailings.",
                    "句首已有从属连词 Although，逗号后必须直接进入主句主语 severe weather，严禁在主句前叠写并列连词 but。",
                    grammar_hint="检查句首从属连词 Although 与主句开头的连词是否发生了中式双连词冲突。",
                    error_tag="core:conjunctive_adverb",
                ),
            },
            {
                "drillId": "g08_s3_d5",
                "tierLabel": "transform",
                "branchTag": "comma_splice_boundary",
                "errorTags": ["core:comma_splice"],
                "drill": _spot_fix_input(
                    "G08 句法诊室 3",
                    "乡村宽带网速大幅提升，因此许多软件设计师搬到了沿海小镇。",
                    [
                        "Rural broadband speeds",
                        "improved dramatically,",
                        "many software designers",
                        "relocated to coastal towns.",
                    ],
                    1,
                    ["improved dramatically, so", "improved dramatically;", "improved dramatically; therefore,"],
                    "左右两边各有完整主谓，单靠一枚逗号无法连接；请补入合适的并列连词或升级为分号结构。",
                    "两套独立因果分句之间可在逗号后补 FANBOYS 并列连词 so，或将逗号升级为分号 `;` / `; therefore,`。",
                    "core:comma_splice",
                ),
            },
            {
                "drillId": "g08_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "comma_splice_boundary",
                "errorTags": ["core:comma_splice"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "句子边界与非谓语降级排雷",
                    "questions": [
                        make_mcq_question(
                            "g08_mcq1",
                            "下列四句均尝试组合“海风增强”与“港口起重机停止作业”两层意思，哪一句边界完全合法？",
                            "Coastal winds intensified rapidly, so harbour cranes halted container loading.",
                            [
                                (
                                    "Coastal winds intensified rapidly, harbour cranes halted all container loading.",
                                    "两套独立主谓 intensified 与 halted 之间仅有一枚裸逗号，触发 Comma Splice 红线。",
                                    "core:comma_splice",
                                ),
                                (
                                    "Coastal winds intensified rapidly, consequently, harbour cranes halted work.",
                                    "consequently 是逻辑副词而非并列连词，左侧必须使用分号或句号，不能只打逗号。",
                                    "core:comma_splice",
                                ),
                                (
                                    "Coastal winds intensified rapidly, then harbour cranes halted container work.",
                                    "副词 then 不属于 FANBOYS 并列连词，不能单靠逗号粘合前后两个独立分句。",
                                    "core:comma_splice",
                                ),
                            ],
                            "逗号配合真并列连词 `, so` 合法连接原因分句与结果分句，彻底消除逗号粘连。",
                        )
                    ],
                },
            },
            {
                "drillId": "g08_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "fanboys_coordinators",
                "errorTags": ["core:conjunctive_adverb"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "FANBOYS 并列连词精准选型",
                    "questions": [
                        make_mcq_question(
                            "g08_mcq2",
                            "请选择连词与标点搭配完全地道、无双连词或词性误用的一项：",
                            "The new vaccine requires cold storage, for high temperatures weaken its potency.",
                            [
                                (
                                    "Because high temperatures weaken its potency, so the vaccine needs cold storage.",
                                    "从属连词 Because 与并列连词 so 重复出现在同一主从句内，构成中式双连词病句。",
                                    "core:conjunctive_adverb",
                                ),
                                (
                                    "The new vaccine requires cold storage, hence high temperatures weaken potency.",
                                    "hence 属于逻辑副词而非并列连词，跟在裸逗号后连接完整分句属于标点硬伤且因果颠倒。",
                                    "core:comma_splice",
                                ),
                                (
                                    "Although the new vaccine is effective, but it still requires strict cold storage.",
                                    "让步从属连词 Although 与并列转折连词 but 同句叠用冲突，同一分句边界只能保留其一。",
                                    "core:conjunctive_adverb",
                                ),
                            ],
                            "for 作并列连词（FANBOYS 首字母 F）跟在逗号后补充说明原因理由，句法与语义均严谨地道。",
                        )
                    ],
                },
            },
            {
                "drillId": "g08_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "conjunctive_adverbs",
                "errorTags": ["core:conjunctive_adverb"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "逻辑副词学术标点规范辨析",
                    "questions": [
                        make_mcq_question(
                            "g08_mcq3",
                            "下列哪一句对逻辑副词 nevertheless 或 furthermore 的标点使用完全符合学术写作规范？",
                            "Initial prototypes failed twice. Nevertheless, the engineering team refined the design.",
                            [
                                (
                                    "Initial prototypes failed twice, nevertheless, the engineering team refined the whole design.",
                                    "nevertheless 为转折副词，左侧仅用逗号无法切分 failed 与 refined 两套独立主谓。",
                                    "core:comma_splice",
                                ),
                                (
                                    "Initial prototypes failed twice, furthermore, the engineering team gave up.",
                                    "furthermore 为递进副词，左侧用逗号既触犯 Comma Splice，又与失败放弃的逻辑不合。",
                                    "core:comma_splice",
                                ),
                                (
                                    "Initial prototypes failed twice; but nevertheless, the team refined the design.",
                                    "分号后同时堆叠并列连词 but 与转折副词 nevertheless，造成语篇衔接词重复冗余。",
                                    "core:conjunctive_adverb",
                                ),
                            ],
                            "用句号 `.` 彻底结束第一句，新句首大写逻辑副词 `Nevertheless,` 引出转折独立句，清爽严谨。",
                        )
                    ],
                },
            },
            {
                "drillId": "g08_s3_d9",
                "tierLabel": "transform",
                "branchTag": "fanboys_coordinators",
                "errorTags": ["core:comma_splice"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "逗号边界因果并列连词精准补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Freshwater reserves were critically low, ____ local orchards switched to drip irrigation.",
                    "answers": [["so"]],
                    "explanation": "横线前仅有裸逗号且两侧均为完整主谓句，表“因此”只能填 FANBOYS 真并列连词 so（绝不可填副词 therefore）。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g08_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "conjunctive_adverbs",
                "errorTags": ["core:conjunctive_adverb"],
                "drill": _spotter(
                    "在由分号与逻辑副词连接的复合学术句中，请点选出左右两分句各自的【限定谓语动词】：",
                    "Automated sorting machines accelerate parcel delivery; moreover, they reduce workplace back injuries.",
                    ["accelerate", "reduce"],
                    "左侧谓语 accelerate 与右侧谓语 reduce 由分号 `;` 合法切分，副词 moreover 仅提供递进语义过渡。",
                ),
            },
            {
                "drillId": "g08_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "fanboys_coordinators",
                "errorTags": ["core:comma_splice"],
                "drill": _spotter(
                    "请同时点选出连接两套独立分句的【并列连词】以及第二分句的【主语中心词】：",
                    "Battery storage costs have fallen steadily, so remote island communities rely less on diesel.",
                    ["so", "communities"],
                    "逗号后由并列连词 so 合法引入第二套独立分句，其主语中心词为 communities，谓语为 rely。",
                ),
            },
            {
                "drillId": "g08_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "conjunctive_adverbs",
                "errorTags": ["core:comma_splice"],
                "drill": _compose(
                    "公共交通票价保持低廉；然而，许多郊区居民仍然偏爱私家车。（请使用 `; however,` 连接两句）",
                    "城市出行政策",
                    "Public transport fares remain low; however, + many suburban residents still prefer...",
                    ["Public transport fares", "remain low", "; however,", "suburban residents", "private cars"],
                    ["; however,", "prefer"],
                    [
                        "Public transport fares remain low; however, many suburban residents still prefer private cars.",
                        "Public transit fares remain low; however, many suburban residents still prefer private cars.",
                    ],
                    "Public transport fares remain low; however, many suburban residents still prefer private cars.",
                    "Public transit fares remain affordable; however, numerous suburban commuters still favour private vehicles.",
                    "however 是副词而非连词，两套完整主谓之间必须写分号 `; however,`，绝不能写成 `, however,`！",
                    "core:comma_splice",
                ),
            },
            {
                "drillId": "g08_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "fanboys_coordinators",
                "errorTags": ["core:conjunctive_adverb"],
                "drill": _compose(
                    "住房租金大幅上涨，因此许多年轻毕业生选择合租公寓。（请用逗号 + 并列连词 `, so`，严禁同时写 Because）",
                    "青年就业与居住",
                    "Housing rents rose sharply, so + many young graduates chose shared flats.",
                    ["Housing rents", "rose sharply", ", so", "young graduates", "shared flats"],
                    [", so ", "graduates"],
                    [
                        "Housing rents rose sharply, so many young graduates chose shared flats.",
                        "Housing rents rose sharply, so many young graduates choose shared flats.",
                    ],
                    "Housing rents rose sharply, so many young graduates chose shared flats.",
                    "Residential rents escalated sharply, so many recent graduates opted for shared flats.",
                    "用了 `, so` 连接结果分句后，句首绝不能再写 Because，牢记一处边界只配一枚连词。",
                    "core:conjunctive_adverb",
                ),
            },
            {
                "drillId": "g08_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "conjunctive_adverbs",
                "errorTags": ["core:comma_splice"],
                "drill": _compose(
                    "城市绿树能够降低街道温度；此外，它们还能吸收空气污染物。（请使用 `; moreover,` 连接两套独立分句）",
                    "城市生态规划",
                    "Urban trees lower street temperatures; moreover, + they absorb air pollutants.",
                    ["Urban trees", "lower", "street temperatures", "; moreover,", "air pollutants"],
                    ["; moreover,"],
                    [
                        "Urban trees lower street temperatures; moreover, they absorb air pollutants.",
                        "City trees reduce street temperatures; moreover, they absorb air pollutants.",
                    ],
                    "Urban trees lower street temperatures; moreover, they absorb air pollutants.",
                    "Urban street trees moderate surface temperatures; moreover, they absorb airborne pollutants.",
                    "moreover 为逻辑副词，前面必须用分号 `; moreover,`（或句号 `. Moreover,`），严禁写 `, moreover,`。",
                    "core:comma_splice",
                ),
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g08_1",
                "cardType": "rule",
                "ruleTitleZh": "逗号零粘合力与 FANBOYS 七大真并列连词铁律",
                "coreFormula": "两套独立主谓连接：S1 + V1, + for/and/nor/but/or/yet/so + S2 + V2（严禁裸逗号或 Although...but）",
                "pitfallSummaryZh": "裸逗号（含 `, then` / `, also`）绝不能连接两个独立分句；从属连词与并列连词严禁同句叠用。",
                "remediationRoute": {
                    "unitId": "G08",
                    "atomId": "atom:clinic:grammar_g08",
                    "stageIndex": 2,
                    "sliceId": "g08_sl2_fanboys",
                    "targetHash": "#/foundation/grammar?unit=G08&stage=2",
                    "labelZh": "回看 G08 逗号粘连排雷与 FANBOYS 切片",
                },
                "variants": [
                    make_variant(
                        "g08_d1_v1",
                        "下列哪一句成功避免了 Comma Splice（逗号粘连）错误？",
                        "Sea ice melted earlier than usual, so polar bears spent longer ashore.",
                        [
                            (
                                "Sea ice melted earlier than usual, polar bears spent longer ashore this year.",
                                "melted 与 spent 两套完整主谓之间仅有一枚裸逗号，缺乏连词或分号支撑。",
                                "core:comma_splice",
                            ),
                            (
                                "Sea ice melted earlier than usual, then polar bears spent longer ashore.",
                                "then 是副词而非并列连词，单靠 `, then` 依然无法合法粘合左右两个独立分句。",
                                "core:comma_splice",
                            ),
                            (
                                "Because sea ice melted earlier than usual, so polar bears spent longer ashore.",
                                "从属连词 Because 与并列连词 so 同句重复，触犯中式双连词语法红线。",
                                "core:conjunctive_adverb",
                            ),
                        ],
                        "逗号后紧跟 FANBOYS 并列连词 so，合法连接前后两套独立主谓，因果逻辑一目了然。",
                        example_sentence="Sea ice melted earlier than usual, so polar bears spent longer ashore.",
                        example_zh="海冰融化得比往常更早，因此北极熊在岸上停留的时间更长了。",
                    ),
                    make_variant(
                        "g08_d1_v2",
                        "表达“尽管夜间气温骤降，但温室内的幼苗依然完好无损”，哪一句完全正确？",
                        "Night temperatures plunged sharply, yet the seedlings inside the greenhouse survived intact.",
                        [
                            (
                                "Night temperatures plunged sharply, however, the seedlings inside the greenhouse survived intact.",
                                "however 是转折逻辑副词而非 FANBOYS 并列连词，左侧仅用逗号无法合法切分 plunged 与 survived 两套独立主谓。",
                                "core:comma_splice",
                            ),
                            (
                                "Though night temperatures plunged sharply, but the seedlings survived intact.",
                                "Though 与 but 构成典型中式“虽然……但是……”双连词冗余错误。",
                                "core:conjunctive_adverb",
                            ),
                            (
                                "Night temperatures plunged sharply, the seedlings inside the greenhouse survived.",
                                "两套独立分句之间只打了裸逗号，既无连词也无分号，构成逗号粘连病句。",
                                "core:comma_splice",
                            ),
                        ],
                        "不用句首 Although，直接在逗号后使用 FANBOYS 并列连词 yet 引出转折主句，简练地道。",
                        example_sentence="Night temperatures plunged sharply, yet the seedlings inside the greenhouse survived intact.",
                        example_zh="夜间气温骤降，但温室内的幼苗依然完好无损。",
                    ),
                    make_variant(
                        "g08_d1_v3",
                        "若不使用任何连词，下列哪一句在标点上合法并置了两个独立分句？",
                        "Printed newspapers face declining sales; digital subscriptions continue to expand.",
                        [
                            (
                                "Printed newspapers face declining sales, digital subscriptions continue to expand.",
                                "不用连词时裸逗号无权切割两套独立主谓，必须将逗号升级为分号或句号。",
                                "core:comma_splice",
                            ),
                            (
                                "Printed newspapers face declining sales, also digital subscriptions keep growing.",
                                "also 属于副词而非并列连词，放在逗号后无法解除 Comma Splice 错误。",
                                "core:comma_splice",
                            ),
                            (
                                "Printed newspapers face declining sales digital subscriptions continue to expand.",
                                "两套完整句子之间完全没有任何标点与连词，属于严重的无标点融合句（Run-on）。",
                                "core:comma_splice",
                            ),
                        ],
                        "分号 `;` 自身具备相当于句号的分句切割力，可合法并置存在鲜明对比的两个独立分句。",
                        example_sentence="Printed newspapers face declining sales; digital subscriptions continue to expand.",
                        example_zh="纸质报纸面临销量下滑；数字订阅量则持续增长。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g08_2",
                "cardType": "rule",
                "ruleTitleZh": "逻辑副词（however / therefore / moreover）跨句标点铁律",
                "coreFormula": "S1 + V1. However, S2 + V2  |  S1 + V1; therefore / moreover / consequently, S2 + V2",
                "pitfallSummaryZh": "逻辑副词词性是副词而非连词，严禁写成 `S1 + V1, however, S2 + V2` 或 `S1 + V1, therefore, S2 + V2`。",
                "remediationRoute": {
                    "unitId": "G08",
                    "atomId": "atom:clinic:grammar_g08",
                    "stageIndex": 2,
                    "sliceId": "g08_sl3_conjunctive_adverbs",
                    "targetHash": "#/foundation/grammar?unit=G08&stage=2",
                    "labelZh": "回看 G08 逻辑副词词性与分号句号铁律切片",
                },
                "variants": [
                    make_variant(
                        "g08_d2_v1",
                        "下列哪一句对转折副词 however 的标点配置完全符合学术英语标准？",
                        "Rail freight is slower than air cargo; however, it generates far lower carbon emissions.",
                        [
                            (
                                "Rail freight is slower than air cargo, however, it generates much lower carbon emissions.",
                                "however 是副词而非连词，用逗号夹在两套完整主谓中间属于最高频 Comma Splice 硬伤。",
                                "core:comma_splice",
                            ),
                            (
                                "Rail freight is slower than air cargo, however it generates lower carbon emissions.",
                                "即便删去 however 右侧的逗号，左侧的裸逗号依然无法合法切割前后两个独立分句。",
                                "core:comma_splice",
                            ),
                            (
                                "Rail freight is slower than air cargo; but however, it generates lower emissions.",
                                "分号后同时叠写并列连词 but 与转折副词 however，属于语篇标记重复冗余。",
                                "core:conjunctive_adverb",
                            ),
                        ],
                        "左侧用分号 `;` 切开独立分句，右侧跟 `however,` 引出对比分句（注意句首大写 Rail），标点严谨。",
                        example_sentence="Rail freight is slower than air cargo; however, it generates far lower carbon emissions.",
                        example_zh="铁路货运比航空货运慢；然而，它产生的碳排放要低得多。",
                    ),
                    make_variant(
                        "g08_d2_v2",
                        "要在两套因果主谓句之间使用 therefore，哪一项完全正确？",
                        "Antibiotic misuse accelerates bacterial resistance. Therefore, prescriptions require strict oversight.",
                        [
                            (
                                "Antibiotic misuse accelerates bacterial resistance, therefore, all prescriptions require strict oversight.",
                                "therefore 是逻辑副词，不能像并列连词 so 那样仅靠逗号连接两个独立分句。",
                                "core:comma_splice",
                            ),
                            (
                                "Because antibiotic misuse accelerates resistance; therefore, prescriptions need oversight.",
                                "前半句加了 Because 后降级为从属分句而非独立完整句，不能用分号直接截断。",
                                "core:conjunctive_adverb",
                            ),
                            (
                                "Antibiotic misuse accelerates resistance, therefore prescriptions require strict oversight.",
                                "therefore 前面仍是裸逗号，无法承担两套独立谓语分句之间的句法断句职责。",
                                "core:comma_splice",
                            ),
                        ],
                        "用句号 `.` 结束原因独立句，新句首大写 `Therefore,` 引出结果独立句，是学术写作最稳健的因果句式。",
                        example_sentence="Antibiotic misuse accelerates bacterial resistance. Therefore, prescriptions require strict oversight.",
                        example_zh="抗生素滥用会加速细菌耐药性。因此，处方开具需要严格监管。",
                    ),
                    make_variant(
                        "g08_d2_v3",
                        "在句式 'Timber frames store carbon ____ they shorten on-site construction time.' 中，横线处哪项标点与词性完全匹配？",
                        "; furthermore,",
                        [
                            (
                                ", furthermore,",
                                "furthermore 为递进逻辑副词，左侧仅放逗号会导致前后两套主谓发生逗号粘连。",
                                "core:comma_splice",
                            ),
                            (
                                ", consequently,",
                                "consequently 同样是逻辑副词，左侧用裸逗号违规，且把“并列递进”误写成了“因果”。",
                                "core:comma_splice",
                            ),
                            (
                                "; and furthermore",
                                "分号本身已切分两句，再并排塞入连词 and 与副词 furthermore 显得累赘且漏了副词后逗号。",
                                "core:conjunctive_adverb",
                            ),
                        ],
                        "两侧均为完整独立分句且呈递进关系，使用 `; furthermore,` 既合法断句又体现地道学术衔接。",
                        example_sentence="Timber frames store carbon; furthermore, they shorten on-site construction time.",
                        example_zh="木结构框架能够固碳；此外，它们还能缩短现场施工周期。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊打磨复合句边界标点",
            "descriptionZh": "在主动汉译英中彻底戒除一逗到底，熟练切换 `, so / , yet` 与 `; however, / . Therefore,`。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# G09: 定语从句拆解与关系词精准选型
# Prerequisite P1-01 Redline: NO G10 Noun Clauses (`It is...that`, `whether`,
# `what` noun clauses, or appositive `the fact that...`)!
# =============================================================================
UNIT_G09: Dict[str, Any] = {
    "unitId": "G09",
    "atomId": "atom:clinic:grammar_g09",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 9,
    "code": "G09",
    "titleZh": "定语从句拆解与关系词精准选型",
    "subtitleZh": "用“从句缺口诊断法”秒分关系代词与关系副词，破除见地点就填 where 惯性并掌握非限制性 , which",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L2.1", "atom:clinic:spine_l2_1"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么看到先行词是地点名词 factory，随手填出 a factory where produces solar panels 却百分之百是错句？",
        "scenarioContextZh": "很多学习者选关系词只看先行词“是不是地点、是不是时间”，一见 factory / city / year 就条件反射填 where / when。殊不知关系词的词性完全取决于定语从句内部缺不缺主语或宾语！",
        "contrastivePair": _pair(
            "Engineers visited a coastal factory where produces recyclable wind turbine blades.",
            "从句谓语 produces 前面缺少主语；关系副词 where 只能作地点状语（= in which），无权充当主语。",
            "Engineers visited a coastal factory which produces recyclable wind turbine blades.",
            "从句内部缺主语，必须派关系代词 which（或 that）顶替先行词 factory 作 produces 的主语。",
            [
                ("a coastal factory", "object", "先行词"),
                ("which", "subject", "关系代词补从句主语"),
                ("produces", "verb", "从句谓语 V"),
                ("recyclable wind turbine blades", "object", "从句宾语 O"),
            ],
            speak_right=True,
        ),
        "cognitiveInsightZh": "定语从句选词先捂住先行词，只查从句内部骨架：① 缺主语/宾语/所属定语 -> 派关系代词（that/which/who/whom/whose）；② 主谓宾核心齐全只缺状语 -> 才派关系副词（where/when/why = 介词 + which）；③ 逗号后指代前文整件事只用 `, which`，严禁写 `, that`。",
        "entryQuickCheck": make_quick_check(
            "g09_qc1",
            "下列哪一句在定语从句关系词选型与标点边界上完全准确？",
            "The council renovated an old tram depot which now houses twenty craft studios.",
            [
                (
                    "The council renovated an old tram depot where now houses twenty craft studios.",
                    "从句谓语 houses 前面缺少主语，不能因先行词 depot 是地点就误填关系副词 where。",
                    "core:relative_clause",
                ),
                (
                    "The council renovated an old tram depot which local artists admire it greatly.",
                    "关系代词 which 已经充当了 admire 的宾语，从句末尾保留代词 it 造成宾语重复冗余。",
                    "core:relative_clause",
                ),
                (
                    "The council renovated an old tram depot, that revitalised the whole district.",
                    "非限制性定语从句在逗号之后严禁使用关系代词 that，指代前文整件事必须改用 which。",
                    "core:relative_clause",
                ),
            ],
            "从句内部缺少谓语 houses 的主语，尽管先行词 depot 表示场所，仍须选用关系代词 which（或 that）填补主语缺口。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g09_sl1_gap_pronouns",
                "branchTag": "gap_pronoun_selection",
                "badge": "机制切片 1",
                "headlineZh": "缺主、缺宾、缺所属：派关系代词填空，且严禁在从句里重复代词",
                "explanationZh": "当定语从句缺少主语或宾语时，指人用 who/whom/that，指物用 which/that；当先行词与后紧跟的名词构成“……的”所属关系时，无论指人还是指物一律用 whose + 名词；关系代词已顶替该成分，从句内绝不可再留 it / them。",
                "formulaText": "缺主/宾 -> who/whom/which/that（禁留冗余 it/them） | 缺所属定语 -> whose + N（人/物通用）",
                "contrastivePair": _pair(
                    "The air quality survey which researchers conducted it last winter covered ten ports.",
                    "关系代词 which 已充当 conducted 的前置宾语，再写 it 导致同一动词带了两个重复宾语。",
                    "The air quality survey which researchers conducted last winter covered ten ports.",
                    "删去冗余代词 it；主句骨架为 survey covered ten ports，定语从句紧贴主语后修饰限定。",
                    [
                        ("The air quality survey", "subject", "主句主语 / 先行词"),
                        ("which researchers conducted last winter", "modifier", "定语从句（which 作宾语）"),
                        ("covered", "verb", "主句谓语 V"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g09_qc2",
                    "表达“屋顶铺设了植被的商业建筑在夏季消耗更少电力”，哪一句关系词使用完全正确？",
                    "Commercial buildings whose roofs carry dense vegetation consume less electricity in summer.",
                    [
                        (
                            "Commercial buildings which roofs carry dense vegetation consume less electricity in summer.",
                            "which 不能直接作定语修饰无冠词名词 roofs；表“建筑物的屋顶”所属关系须用 whose roofs。",
                            "core:relative_clause",
                        ),
                        (
                            "Commercial buildings who roofs carry dense vegetation consume less electricity in summer.",
                            "who 既不能指代无生命名词 buildings，也不能充当所有格定语修饰 roofs。",
                            "core:relative_clause",
                        ),
                        (
                            "Commercial buildings whose their roofs carry vegetation consume less electricity in summer.",
                            "关系代词 whose 本身已包含所有格含义，后面再叠写形容词性物主代词 their 属于词法重复。",
                            "core:relative_clause",
                        ),
                    ],
                    "whose 既可指人也可指物，whose roofs 精准替代 buildings' roofs 在从句中作主语。",
                ),
            },
            {
                "sliceId": "g09_sl2_pronoun_vs_adverb",
                "branchTag": "pronoun_vs_adverb",
                "badge": "机制切片 2",
                "headlineZh": "破除地点/时间条件反射：从句主干完整无缺口才用 where / when / why（= 介词 + which）",
                "explanationZh": "面对 factory / museum / decade / reason 等先行词，唯一的判决标准是拆查从句核心：若从句缺主语或及物动词缺宾语，仍用 which/that；只有当从句自身 S+V(+O) 已完整闭合时，才用 where (=in/at which)、when (=in/on which) 或 why (=for which)。",
                "formulaText": "从句缺 S/O -> which/that  vs  从句 S+V(+O) 完整 -> where / when / why（等价于 介词 + which）",
                "contrastivePair": _pair(
                    "Graduates gravitate towards coastal cities which clean technology firms cluster.",
                    "cluster 为不及物动词，从句 clean technology firms cluster 主谓完整；裸用关系代词 which 在从句中无处安放。",
                    "Graduates gravitate towards coastal cities where clean technology firms cluster.",
                    "从句主谓完整，需补地点状语“在这些城市里聚集”（= in which），故选用关系副词 where。",
                    [
                        ("coastal cities", "object", "地点先行词"),
                        ("where", "modifier", "关系副词作地点状语"),
                        ("clean technology firms", "subject", "从句完整主语 S"),
                        ("cluster", "verb", "从句完整不及物谓语 V"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g09_qc3",
                    "对比同一先行词 museum 在不同从句骨架下的选词，下列哪一组完全准确？",
                    "We visited a maritime museum where shipbuilders demonstrate traditional rope knots.",
                    [
                        (
                            "We visited a maritime museum where preserves three centuries of naval charts.",
                            "从句及物谓语 preserves 前面缺失主语，此处必须填关系代词 which/that 而非副词 where。",
                            "core:relative_clause",
                        ),
                        (
                            "We visited a maritime museum which shipbuilders demonstrate traditional rope knots.",
                            "从句 shipbuilders demonstrate...knots 主谓宾已完全饱和，裸填代词 which 缺少介词 in。",
                            "core:relative_clause",
                        ),
                        (
                            "We visited a maritime museum in where shipbuilders demonstrate traditional rope knots.",
                            "where 本身已等价于介词短语 in which，前面严禁再重复叠加介词写成 in where。",
                            "core:relative_clause",
                        ),
                    ],
                    "从句 shipbuilders demonstrate traditional rope knots 主谓宾齐全，在博物馆内演示需地点状语 where（= in which）。",
                ),
            },
            {
                "sliceId": "g09_sl3_non_restrictive",
                "branchTag": "non_restrictive_which",
                "badge": "机制切片 3",
                "headlineZh": "非限制性定语从句：逗号后用 `, which` 补充评价前文整件事，严禁 `, that` 与 `, it`",
                "explanationZh": "在学术写作中，`, which + 单数谓语` 是衔接结果与评价的黄金句式，可指代前面整个主句所述事实；牢记两条高压线：逗号后绝对禁用 `, that`，且在无连词时写成 `, it` 会直接退化为 G08 逗号粘连错误。",
                "formulaText": "完整主句, which + 单数谓语 V...（指代前句整件事） | 严禁 `, that` 与 `, it`",
                "contrastivePair": _pair(
                    "Suburban bus routes now run twenty-four hours a day, that eases night-shift travel.",
                    "逗号引导的非限制性定语从句中严禁使用 that；若换成 it 又会触发 G08 逗号粘连硬伤。",
                    "Suburban bus routes now run twenty-four hours a day, which eases night-shift travel.",
                    "用 `, which` 指代前文“公交全天运营”整件事，并搭配第三人称单数谓语 eases 自然引出积极影响。",
                    [
                        ("Suburban bus routes now run twenty-four hours a day", "subject", "前句完整事实"),
                        (", which", "modifier", "非限制性关系代词指代整句"),
                        ("eases", "verb", "单数从句谓语 V"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g09_qc4",
                    "要用非限制性定语从句评价“多家医院共享数字化病历”这一整体举措，哪一句完全规范？",
                    "Regional hospitals now share digital records, which shortens emergency diagnosis times.",
                    [
                        (
                            "Regional hospitals now share digital records, that shortens emergency diagnosis times daily.",
                            "逗号后的非限制性定语从句严禁使用关系代词 that，必须改为 which。",
                            "core:relative_clause",
                        ),
                        (
                            "Regional hospitals now share digital records, it shortens emergency diagnosis times.",
                            "人称代词 it 不具备连词功能，跟在裸逗号后连接另一套主谓属于 G08 Comma Splice 错误。",
                            "core:comma_splice",
                        ),
                        (
                            "Regional hospitals now share digital records, which shorten emergency diagnosis times.",
                            "此处 which 指代“医院共享数字化病历”这一整件事而非复数名词 records，从句谓语须用单数 shortens。",
                            "core:sv_agreement",
                        ),
                    ],
                    "`, which` 指代前面整个主句事实，语法上视为单数概念，故从句谓语精准匹配第三人称单数 shortens。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g09_s3_d1",
                "tierLabel": "locate",
                "branchTag": "gap_pronoun_selection",
                "errorTags": ["core:relative_clause"],
                "drill": _spotter(
                    "剥离嵌入主语后的定语从句 which historians uncovered in Cairo，请点选出【主句主语中心词】与【主句谓语】：",
                    "The shipping ledgers which historians uncovered in Cairo documented medieval spice prices.",
                    ["ledgers", "documented"],
                    "which historians uncovered in Cairo 是修饰 ledgers 的定语从句（uncovered 为从句谓语），主句核心骨架为 ledgers + documented。",
                ),
            },
            {
                "drillId": "g09_s3_d2",
                "tierLabel": "locate",
                "branchTag": "non_restrictive_which",
                "errorTags": ["core:relative_clause"],
                "drill": _spotter(
                    "请点选出指代前文整件事的【非限制性关系代词】及其对应的【单数谓语动词】：",
                    "Heavy goods trains now travel overnight, which relieves daytime congestion on commuter tracks.",
                    ["which", "relieves"],
                    "逗号后的 which 指代前句“货运列车夜间运行”整件事，因此其从句谓语采用单数形态 relieves。",
                ),
            },
            {
                "drillId": "g09_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "pronoun_vs_adverb",
                "errorTags": ["core:relative_clause"],
                "drill": make_spot_and_fix_choice(
                    "G09 句法诊室 1",
                    "学者们参观了那座收藏有三千卷中世纪手稿的古老图书馆。",
                    [
                        "Visiting scholars admired",
                        "the ancient library",
                        "where",
                        "holds three thousand",
                        "medieval manuscripts.",
                    ],
                    2,
                    "which",
                    [
                        (
                            "in which",
                            "in which 等价于副词 where，依然只能作状语，无法充当从句及物谓语 holds 的主语。",
                            "core:relative_clause",
                        ),
                        (
                            "whose",
                            "whose 后面必须紧跟一个被修饰的名词，不能直接接第三人称单数动词 holds。",
                            "core:relative_clause",
                        ),
                        (
                            "when",
                            "when 为时间关系副词，既与地点先行词 library 不符，也无法填补从句主语缺口。",
                            "core:relative_clause",
                        ),
                    ],
                    "Visiting scholars admired the ancient library which holds three thousand medieval manuscripts.",
                    "从句谓语 holds 前面缺少主语，不能被地点名词 library 迷惑填 where，必须改用关系代词 which（或 that）。",
                    grammar_hint="捂住先行词 library，检查从句谓语 holds 前面缺不缺主语。",
                    error_tag="core:relative_clause",
                ),
            },
            {
                "drillId": "g09_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "non_restrictive_which",
                "errorTags": ["core:relative_clause"],
                "drill": make_spot_and_fix_choice(
                    "G09 句法诊室 2",
                    "冬季平均气温上升了两度，这威胁到了该地区的众多高山滑雪场。",
                    [
                        "Average winter temperatures",
                        "rose by two degrees,",
                        "that threatened",
                        "alpine ski resorts",
                        "across the valley.",
                    ],
                    2,
                    "which threatened",
                    [
                        (
                            "it threatened",
                            "代词 it 没有连接从句的功能，跟在逗号后会把句子变成非法的 Comma Splice 粘连句。",
                            "core:comma_splice",
                        ),
                        (
                            "where threatened",
                            "关系副词 where 不能充当谓语 threatened 的主语，也无法指代前文整个升温事件。",
                            "core:relative_clause",
                        ),
                        (
                            "whom threatened",
                            "whom 仅用于指代人且在从句中作宾语，此处既非指人又需充当从句主语。",
                            "core:relative_clause",
                        ),
                    ],
                    "Average winter temperatures rose by two degrees, which threatened alpine ski resorts across the valley.",
                    "逗号后引导非限制性定语从句指代前文整件事时，严禁使用 that，必须改为 which threatened。",
                    grammar_hint="检查逗号后面的非限制性定语从句是否误用了禁用词 that。",
                    error_tag="core:relative_clause",
                ),
            },
            {
                "drillId": "g09_s3_d5",
                "tierLabel": "transform",
                "branchTag": "gap_pronoun_selection",
                "errorTags": ["core:relative_clause"],
                "drill": _spot_fix_input(
                    "G09 句法诊室 3",
                    "屋顶装有太阳能板的社区诊所每年都能节省可观的电费。",
                    [
                        "Community health clinics",
                        "which roofs",
                        "carry solar panels",
                        "save substantial electricity expenses.",
                    ],
                    1,
                    ["whose roofs"],
                    "前后两个名词之间构成“诊所的屋顶”所属定语关系，请将错误引导词替换为正确的所有格形式。",
                    "表示无生命名词 clinics 的所属部位时同样使用所有格关系代词 whose，故改为 whose roofs。",
                    "core:relative_clause",
                ),
            },
            {
                "drillId": "g09_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "gap_pronoun_selection",
                "errorTags": ["core:relative_clause"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "定语从句成分缺口与代词去重辨析",
                    "questions": [
                        make_mcq_question(
                            "g09_mcq1",
                            "请选择定语从句内部无冗余代词且关系词格位完全正确的一项：",
                            "The drainage blueprint that municipal engineers revised last month reduced street flooding.",
                            [
                                (
                                    "The drainage blueprint that municipal engineers revised it last month reduced street flooding.",
                                    "关系代词 that 已充当 revised 的宾语，从句内多写的代词 it 造成宾语重复病句。",
                                    "core:relative_clause",
                                ),
                                (
                                    "The drainage blueprint whom municipal engineers revised last month reduced flooding.",
                                    "whom 只能指代人，先行词 blueprint 为无生命事物，应选用 that 或 which。",
                                    "core:relative_clause",
                                ),
                                (
                                    "The drainage blueprint where municipal engineers revised last month reduced flooding.",
                                    "及物动词 revised 缺少宾语，关系副词 where 不能充当宾语，必须用关系代词。",
                                    "core:relative_clause",
                                ),
                            ],
                            "从句及物动词 revised 缺宾语，关系代词 that 指代 blueprint 填入该缺口且不留冗余 it，结构严密。",
                        )
                    ],
                },
            },
            {
                "drillId": "g09_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "pronoun_vs_adverb",
                "errorTags": ["core:relative_clause"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "时间/原因先行词后的关系代词 vs 关系副词",
                    "questions": [
                        make_mcq_question(
                            "g09_mcq2",
                            "下列四句均以时间或原因名词作先行词，哪一句关系词选型完全精准？",
                            "Historians studied the decade when steam railways transformed inland trade.",
                            [
                                (
                                    "Historians studied the decade when reshaped inland agricultural trade across Britain.",
                                    "从句谓语 reshaped 前面缺主语，不能因先行词 decade 表时间就误用副词 when（应为 which/that）。",
                                    "core:relative_clause",
                                ),
                                (
                                    "Historians studied the decade which steam railways transformed inland trade.",
                                    "从句 steam railways transformed inland trade 主谓宾完整闭合，裸用代词 which 缺少介词 in。",
                                    "core:relative_clause",
                                ),
                                (
                                    "Commuters questioned the reason why the ferry company gave for higher ticket fares.",
                                    "从句及物动词 gave 缺少直接宾语（gave the reason），此处应填关系代词 that/which 而非 why。",
                                    "core:relative_clause",
                                ),
                            ],
                            "从句 steam railways transformed inland trade 主谓宾齐全，不缺名词主干，故用关系副词 when（= in which）作时间状语。",
                        )
                    ],
                },
            },
            {
                "drillId": "g09_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "non_restrictive_which",
                "errorTags": ["core:relative_clause"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "介词 + 关系代词与非限制性从句进阶",
                    "questions": [
                        make_mcq_question(
                            "g09_mcq3",
                            "请选择“介词 + 关系代词”或非限制性定语从句完全合乎学术语法规范的一项：",
                            "The pilot scheme covered six rural schools, two of which lacked science laboratories.",
                            [
                                (
                                    "The pilot scheme covered six rural schools, two of them lacked modern science laboratories.",
                                    "逗号后写 two of them lacked... 没有任何从句关系词或连词，直接触犯 G08 逗号粘连红线。",
                                    "core:comma_splice",
                                ),
                                (
                                    "The pilot scheme covered six rural schools, two of that lacked science laboratories.",
                                    "关系代词 that 既不能用于逗号后的非限制性定语从句，也不能直接跟在介词 of 之后。",
                                    "core:relative_clause",
                                ),
                                (
                                    "The pilot scheme covered six rural schools, two of whom lacked science laboratories.",
                                    "先行词 schools 指机构场所而非人，介词 of 后应搭配 which 而非指人的 whom。",
                                    "core:relative_clause",
                                ),
                            ],
                            "在非限制性定语从句中，指代前文复数事物 schools 的部分数量使用 `, two of which + V`，既免除逗号粘连又严密地道。",
                        )
                    ],
                },
            },
            {
                "drillId": "g09_s3_d9",
                "tierLabel": "transform",
                "branchTag": "pronoun_vs_adverb",
                "errorTags": ["core:relative_clause"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "完整主干定语从句关系副词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "This sheltered lagoon is a protected reserve ____ endangered sea turtles nest every summer.",
                    "answers": [["where"]],
                    "explanation": "nest 为不及物动词，从句 endangered sea turtles nest 主谓完整，修饰地点 reserve 作状语须填关系副词 where。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g09_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "gap_pronoun_selection",
                "errorTags": ["core:relative_clause"],
                "drill": _spotter(
                    "剥离主语后长达七个词的 whose 定语从句，请精准点选出【主句主语中心词】与【主句限定谓语】：",
                    "Coastal households whose roofs were reinforced before the typhoon suffered minimal structural damage.",
                    ["households", "suffered"],
                    "whose roofs were reinforced before the typhoon 整块是修饰 households 的定语从句，主句核心骨架为 households + suffered。",
                ),
            },
            {
                "drillId": "g09_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "pronoun_vs_adverb",
                "errorTags": ["core:relative_clause"],
                "drill": _spotter(
                    "请点选出引导完整主谓宾定语从句的【关系副词】以及【主句唯一谓语动词】：",
                    "Modern co-working hubs create flexible environments where freelance designers exchange creative ideas.",
                    ["create", "where"],
                    "主句骨架为 hubs + create + environments；从句 freelance designers exchange creative ideas 主谓宾齐全，故由关系副词 where 引导。",
                ),
            },
            {
                "drillId": "g09_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "gap_pronoun_selection",
                "errorTags": ["core:relative_clause"],
                "drill": _compose(
                    "母语濒临消失的社区往往会失去珍贵的口述历史。（请用 whose 引导定语从句修饰 communities）",
                    "文化与语言保护",
                    "Communities + whose native languages are endangered + often lose...",
                    ["Communities", "whose native languages", "endangered", "oral history"],
                    ["whose"],
                    [
                        "Communities whose native languages are endangered often lose valuable oral history.",
                        "Communities whose native languages face extinction often lose precious oral history.",
                    ],
                    "Communities whose native languages are endangered often lose valuable oral history.",
                    "Communities whose indigenous languages face extinction frequently lose irreplaceable oral traditions.",
                    "“社区的母语”属于名词所属关系，直接用 whose native languages 衔接，切勿写成 which native languages。",
                    "core:relative_clause",
                ),
            },
            {
                "drillId": "g09_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "pronoun_vs_adverb",
                "errorTags": ["core:relative_clause"],
                "drill": _compose(
                    "市政府资助了一家生产低成本净水器的本地企业。（注意从句缺主语，严禁因“企业”像地点而误用 where！）",
                    "科技与公共卫生",
                    "The city council funded a local firm + which/that produces + low-cost water filters.",
                    ["funded", "local firm", "which produces", "low-cost water filters"],
                    ["produces", "filters"],
                    [
                        "The city council funded a local firm which produces low-cost water filters.",
                        "The city council funded a local firm that produces low-cost water filters.",
                    ],
                    "The city council funded a local firm which produces low-cost water filters.",
                    "The municipal council subsidised a local enterprise that manufactures affordable water purifiers.",
                    "从句谓语 produces 前面缺主语，必须用关系代词 which 或 that，绝不能填 where！",
                    "core:relative_clause",
                ),
            },
            {
                "drillId": "g09_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "non_restrictive_which",
                "errorTags": ["core:relative_clause"],
                "drill": _compose(
                    "许多超市取消了免费塑料袋，这大幅减少了海岸垃圾。（请用 `, which` 指代前文整件事）",
                    "环保政策评价",
                    "Many supermarkets removed free plastic bags, + which greatly reduced + coastal litter.",
                    ["supermarkets", "plastic bags", ", which", "coastal litter"],
                    [", which "],
                    [
                        "Many supermarkets removed free plastic bags, which greatly reduced coastal litter.",
                        "Many supermarkets phased out free plastic bags, which significantly reduced coastal litter.",
                    ],
                    "Many supermarkets removed free plastic bags, which greatly reduced coastal litter.",
                    "Numerous supermarkets eliminated complimentary plastic bags, which substantially curbed coastal litter.",
                    "指代前文整件事必须在逗号后写 `, which`，严禁写成 `, that` 或无连词的 `, it`。",
                    "core:relative_clause",
                ),
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g09_1",
                "cardType": "rule",
                "ruleTitleZh": "定语从句缺口诊断法：关系代词 vs 关系副词",
                "coreFormula": "从句缺 S/O -> that/which/who/whom | 缺所属 -> whose + N | 从句 S+V(+O) 完整 -> where/when/why",
                "pitfallSummaryZh": "绝不凭先行词是地点或时间盲填 where/when；关系代词已充当宾语时严禁在从句尾保留冗余 it/them。",
                "remediationRoute": {
                    "unitId": "G09",
                    "atomId": "atom:clinic:grammar_g09",
                    "stageIndex": 2,
                    "sliceId": "g09_sl2_pronoun_vs_adverb",
                    "targetHash": "#/foundation/grammar?unit=G09&stage=2",
                    "labelZh": "回看 G09 从句缺口诊断法与地点陷阱切片",
                },
                "variants": [
                    make_variant(
                        "g09_d1_v1",
                        "先行词同样是 treatment plant（水处理厂），下列哪一句关系词使用完全正确？",
                        "Officials toured a treatment plant which recycles ninety thousand litres of wastewater daily.",
                        [
                            (
                                "Officials toured a treatment plant where recycles ninety thousand litres of wastewater daily.",
                                "从句谓语 recycles 前缺少主语，关系副词 where 只能作状语，不能填补主语缺口。",
                                "core:relative_clause",
                            ),
                            (
                                "Officials toured a treatment plant which engineers monitor water purity round the clock.",
                                "从句 engineers monitor water purity 主谓宾已完整，此处作地点状语应改用 where 或 in which。",
                                "core:relative_clause",
                            ),
                            (
                                "Officials toured a treatment plant which the city council built it three years ago.",
                                "which 已充当 built 的宾语，句尾残留的代词 it 构成重复宾语病句。",
                                "core:relative_clause",
                            ),
                        ],
                        "从句 recycles... 缺少动作发出者主语，故即使先行词 plant 是场所，也必须选关系代词 which。",
                        example_sentence="Officials toured a treatment plant which recycles ninety thousand litres of wastewater daily.",
                        example_zh="官员们参观了一座每天回收九万升废水的水处理厂。",
                    ),
                    make_variant(
                        "g09_d1_v2",
                        "在句子 'Rural clinics ____ doctors have reliable broadband can consult city specialists.' 中，哪项能准确填入？",
                        "where",
                        [
                            (
                                "which",
                                "从句 doctors have reliable broadband 主谓宾完整闭合，裸用关系代词 which 在从句中无成分可当。",
                                "core:relative_clause",
                            ),
                            (
                                "whose",
                                "doctors 前无所属限定关系（诊所拥有宽带的是在那工作的医生，从句主谓宾完整，需地点状语“在诊所里”）。",
                                "core:relative_clause",
                            ),
                            (
                                "in where",
                                "关系副词 where 已包含介词含义（= in which），前面加 in 属于介词重复叠用错误。",
                                "core:relative_clause",
                            ),
                        ],
                        "从句 doctors have reliable broadband 主谓宾齐全，需地点状语“在这些乡村诊所里”（= in which），故填 where。",
                        example_sentence="Rural clinics where doctors have reliable broadband can consult city specialists.",
                        example_zh="医生拥有可靠宽带网络的乡村诊所可以远程会诊城市专家。",
                    ),
                    make_variant(
                        "g09_d1_v3",
                        "表达“电池寿命超过十年的电动渡轮降低了运营成本”，哪一句完全正确？",
                        "Electric ferries whose battery lifespan exceeds ten years lower operating expenses.",
                        [
                            (
                                "Electric ferries which battery lifespan exceeds ten years lower operating expenses.",
                                "which 不能直接修饰名词短语 battery lifespan 表所属关系，必须改用所有格 whose。",
                                "core:relative_clause",
                            ),
                            (
                                "Electric ferries of which battery lifespan exceeds ten years lower operating costs.",
                                "若用 of which 表无生命所属，名词前必须加定冠词（the battery lifespan of which），裸接无冠词名词不合语法。",
                                "core:relative_clause",
                            ),
                            (
                                "Electric ferries whose their battery lifespan exceeds ten years lower operating costs.",
                                "whose 与物主代词 their 功能完全重合，严禁并排叠写。",
                                "core:relative_clause",
                            ),
                        ],
                        "whose battery lifespan 简洁地道地表达“电动渡轮的电池寿命”，指物指人同样适用。",
                        example_sentence="Electric ferries whose battery lifespan exceeds ten years lower operating expenses.",
                        example_zh="电池寿命超过十年的电动渡轮降低了运营开支。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g09_2",
                "cardType": "rule",
                "ruleTitleZh": "非限制性定语从句 `, which` 整句指代与 `, that` 禁令",
                "coreFormula": "主句事实, which + 单数谓语...  |  数量词 + of which（物）/ of whom（人） | 逗号后严禁 that / it",
                "pitfallSummaryZh": "切勿在逗号后写 `, that` 引导定语从句；切勿写无连词 `, it`（逗号粘连）；指代整件事时从句谓语用单数。",
                "remediationRoute": {
                    "unitId": "G09",
                    "atomId": "atom:clinic:grammar_g09",
                    "stageIndex": 2,
                    "sliceId": "g09_sl3_non_restrictive",
                    "targetHash": "#/foundation/grammar?unit=G09&stage=2",
                    "labelZh": "回看 G09 非限制性 , which 与标点禁区切片",
                },
                "variants": [
                    make_variant(
                        "g09_d2_v1",
                        "下列哪一句正确运用了非限制性定语从句评价“远程办公普及”的影响？",
                        "Flexible remote work has expanded rapidly, which reduces peak-hour rail crowding.",
                        [
                            (
                                "Flexible remote work has expanded rapidly, that reduces peak-hour rail crowding today.",
                                "逗号后的非限制性定语从句严禁使用关系代词 that，必须换用 which。",
                                "core:relative_clause",
                            ),
                            (
                                "Flexible remote work has expanded rapidly, it reduces peak-hour rail crowding.",
                                "代词 it 不能连接两个独立分句，单靠逗号拼接构成 G08 Comma Splice 错误。",
                                "core:comma_splice",
                            ),
                            (
                                "Flexible remote work has expanded rapidly, which reduce peak-hour rail crowding.",
                                "which 指代前句整个事件概念，从句谓语动词必须采用第三人称单数 reduces 而非原形 reduce。",
                                "core:sv_agreement",
                            ),
                        ],
                        "`, which` 指代前文整个远程办公扩展趋势，配单数谓语 reduces，衔接流畅且学术感强。",
                        example_sentence="Flexible remote work has expanded rapidly, which reduces peak-hour rail crowding.",
                        example_zh="灵活远程办公迅速普及，这减轻了高峰时段的轨道交通拥挤。",
                    ),
                    make_variant(
                        "g09_d2_v2",
                        "在句式 'The archive acquired eighty letters, most of ____ were written by nineteenth-century botanists.' 中应填？",
                        "which",
                        [
                            (
                                "them",
                                "逗号后若填 most of them were...，全句便出现两套无连词连接的主谓，沦为逗号粘连病句。",
                                "core:comma_splice",
                            ),
                            (
                                "of that",
                                "关系代词 that 不能跟在介词后，且重复写 of 会与前文 most of 构成介词叠用。",
                                "core:relative_clause",
                            ),
                            (
                                "whom",
                                "先行词是无生命的信件 eighty letters 而非植物学家，介词 of 后必须用指物的 which。",
                                "core:relative_clause",
                            ),
                        ],
                        "逗号后无并列连词 and，需用介词 + 关系代词 `most of which` 指代前文 eighty letters 并引导非限制性从句。",
                        example_sentence="The archive acquired eighty letters, most of which were written by nineteenth-century botanists.",
                        example_zh="档案馆购入了八十封信件，其中大部分由十九世纪植物学家撰写。",
                    ),
                    make_variant(
                        "g09_d2_v3",
                        "下列哪一句在人物先行词的非限制性定语从句上完全合规？",
                        "Dr Lin, who led the glacier expedition for six years, published the raw climate dataset.",
                        [
                            (
                                "Dr Lin, that led the glacier expedition for six years, published the climate dataset.",
                                "两侧带逗号的非限制性定语从句无论指人还是指物，一律禁用关系代词 that。",
                                "core:relative_clause",
                            ),
                            (
                                "Dr Lin, which led the glacier expedition for six years, published the climate dataset.",
                                "先行词 Dr Lin 为具体人物，关系代词应使用指人的 who 而非指物的 which。",
                                "core:relative_clause",
                            ),
                            (
                                "Dr Lin, whom led the glacier expedition for six years, published the climate dataset.",
                                "关系词在从句中充当谓语 led 的主语而非宾语，应使用主格 who 而非宾格 whom。",
                                "core:relative_clause",
                            ),
                        ],
                        "专有名词 Dr Lin 后用双逗号插入非限制性定语从句，从句缺主语指人故用主格 who。",
                        example_sentence="Dr Lin, who led the glacier expedition for six years, published the raw climate dataset.",
                        example_zh="主持冰川科考长达六年的林博士公开了原始气候数据集。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊实战定语从句精密组装",
            "descriptionZh": "在长难句翻译中强化从句缺口诊断与 `, which` 整句评价句式。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# G10: 名词性从句、同位语从句与形式主语 It is...that
# All G01-G09 prerequisites unlocked -> Appositive vs G09 Relative Clause contrast!
# =============================================================================
UNIT_G10: Dict[str, Any] = {
    "unitId": "G10",
    "atomId": "atom:clinic:grammar_g10",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 10,
    "code": "G10",
    "titleZh": "名词性从句、同位语从句与形式主语 It is...that",
    "subtitleZh": "锁死陈述语序铁律，精准区分 that / whether / what，打通形式主语与同位语 vs 定语从句极小对比",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L2.2", "atom:clinic:spine_l2_2"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 Urban planners debated how could the city cut traffic noise 一出口就暴露疑问倒装硬伤？",
        "scenarioContextZh": "名词性从句就是把一整句话打包塞进主语、宾语、表语或同位语的“大号名词槽位”。一旦成了从句，它就不再是直接发问的疑问句，必须锁死陈述语序，并按“缺不缺成分、确不确定”精准匹配 that / whether / what。",
        "contrastivePair": _pair(
            "Urban planners debated how could the city reduce late-night traffic noise.",
            "宾语从句内部保留了直接问句的助动词倒装 could the city，违反名词性从句陈述语序铁律。",
            "Urban planners debated how the city could reduce late-night traffic noise.",
            "连接词 how 后恢复“主语 the city + 谓语 could reduce”标准陈述语序，整块合法充当 debated 的宾语。",
            [
                ("Urban planners", "subject", "主句主语 S"),
                ("debated", "verb", "主句谓语 V"),
                ("how the city could reduce late-night traffic noise", "object", "陈述语序宾语从句 O"),
            ],
            speak_right=True,
        ),
        "cognitiveInsightZh": "攻克一切名词性从句只需三把钥匙：① 语序铁律——连接词后永远是 S + V 陈述语序；② 三剑客分工——完整确定用 that、完整存疑用 whether、缺主宾表指物用 what；③ 抽象名词后揭示“具体内容且不缺成分”是同位语从句（锁死 that），修饰限定且“缺主宾”才是 G09 定语从句（that/which）。",
        "entryQuickCheck": make_quick_check(
            "g10_qc1",
            "下列哪一句在名词性从句语序、连接词与形式主语结构上完全正确？",
            "It is widely argued that early childhood reading shapes lifelong learning habits.",
            [
                (
                    "Educators investigated what did the municipal council propose for rural nurseries.",
                    "宾语从句误用了疑问助动词倒装 did the municipal council propose，必须改为陈述语序。",
                    "core:word_order",
                ),
                (
                    "That local nurseries need most today is qualified bilingual teaching staff.",
                    "主语从句中及物动词 need 缺少直接宾语（最需要“什么”），连接词 that 不充当成分，必须改为 What。",
                    "core:noun_clause",
                ),
                (
                    "Many education experts are widely argued that early reading shapes lifelong habits.",
                    "受中文“许多专家认为”干扰把形式主语被动句套到人身上，专家不能“被认为某事”，应写 It is widely argued that...。",
                    "core:noun_clause",
                ),
            ],
            "形式主语 It 置于句首搭配客观被动 is widely argued，真正主语由 that 引导完整陈述句，地道稳健。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g10_sl1_word_order_connectors",
                "branchTag": "connector_and_word_order",
                "badge": "机制切片 1",
                "headlineZh": "陈述语序铁律与连接词三剑客：that（完整确定）vs whether（完整存疑）vs what（填补缺口）",
                "explanationZh": "名词性从句内部一律采用“连接词 + 主语 + 谓语”陈述语序（严禁 did/does/is/can 提前倒装）。选词先看从句缺不缺主宾表：缺指物名词成分必选 what（= the thing that）；不缺成分再看语义——确定陈述事实选 that（句首主语从句不可省 that），存在“是否”悬念选 whether（主语、表语、介词后一律优先用 whether 而不用 if）。",
                "formulaText": "连接词 + S + V（禁倒装） | 缺 S/O/P -> what  |  完整确定 -> that  |  完整存疑（是否）-> whether",
                "contrastivePair": _pair(
                    "Economists examined whether did carbon pricing encourage cleaner factory equipment.",
                    "whether 引导的宾语从句误加了疑问助动词 did 倒装，破坏了从句陈述语序。",
                    "Economists examined whether carbon pricing encouraged cleaner factory equipment.",
                    "删去助动词 did 并让谓语恢复过去式陈述语序 encouraged，whether 精准表达“是否”调研悬念。",
                    [
                        ("Economists", "subject", "主句主语 S"),
                        ("examined", "verb", "主句谓语 V"),
                        ("whether", "modifier", "存疑连接词"),
                        ("carbon pricing encouraged cleaner factory equipment", "object", "陈述语序从句核心"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g10_qc2",
                    "对比 what、that 与 whether 在句首主语从句中的分工，哪一句完全准确？",
                    "What distinguishes mature academic writing is clear logical progression between paragraphs.",
                    [
                        (
                            "That distinguishes mature academic writing is clear logical progression between paragraphs.",
                            "主语从句谓语 distinguishes 前面缺少主语，纯连词 That 不充当任何句子成分，必须改用 What。",
                            "core:noun_clause",
                        ),
                        (
                            "If the ferry terminal will expand next year depends on parliamentary budget approval.",
                            "置于句首充当主语从句表达“是否”时，严禁使用 If 起句，必须改用学术规范连接词 Whether。",
                            "core:noun_clause",
                        ),
                        (
                            "Why did commuter rail punctuality decline last winter remains under investigation.",
                            "句首主语从句内部误用了疑问倒装 did...decline，必须恢复为 Why commuter rail punctuality declined。",
                            "core:word_order",
                        ),
                    ],
                    "从句谓语 distinguishes 缺少主语（“使成熟学术写作与众不同的事物”），What 既引导主语从句又充当从句主语，主句系动词配单数 is。",
                ),
            },
            {
                "sliceId": "g10_sl2_formal_subject",
                "branchTag": "formal_subject_it",
                "badge": "机制切片 2",
                "headlineZh": "形式主语 It is...that / whether：化解头重脚轻，严防漏 that 或写出假被动人称主语",
                "explanationZh": "当主语从句较长时，学术英语常用形式主语 It 先占住句首主语位，把真正的主语从句后置：`It is + adj. / 过去分词 + that / whether...`（如 It is widely argued that... / It is vital that... / It remains uncertain whether...）。注意 It is 后被动分词绝不可漏 -ed，真正从句前也绝不能把 that 漏写成裸逗号。",
                "formulaText": "It is + widely argued/believed/vital/evident + that + 完整句 | It remains unclear + whether + 完整句",
                "contrastivePair": _pair(
                    "It is widely argue, public investment in rail networks boosts regional productivity.",
                    "同时犯下两处高频硬伤：助动词 is 后漏了过去分词词尾写成 argue，且用裸逗号取代了引导词 that。",
                    "It is widely argued that public investment in rail networks boosts regional productivity.",
                    "形式主语 It 配完整被动谓语 is widely argued，后由 that 严密引出真正主语从句，句式平衡大气。",
                    [
                        ("It", "subject", "形式主语"),
                        ("is widely argued", "verb", "客观被动谓语"),
                        ("that public investment in rail networks boosts regional productivity", "subject", "真正主语从句"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g10_qc3",
                    "要在学术议论文中表达“至关重要的是，沿海城市必须提前加固防波堤”，哪一句最规范？",
                    "It is vital that coastal cities reinforce harbour seawalls ahead of severe storms.",
                    [
                        (
                            "It is vital, coastal cities must reinforce harbour seawalls ahead of severe storms.",
                            "形式主语结构 It is vital 与真正主语从句之间漏掉了连接词 that，变成非法逗号粘连。",
                            "core:comma_splice",
                        ),
                        (
                            "Coastal cities are widely argued that harbour seawalls need urgent reinforcement.",
                            "不能把 Coastal cities 塞进 are argued that 的主语位，应使用形式主语 It is widely argued that...。",
                            "core:noun_clause",
                        ),
                        (
                            "That is vital that coastal cities reinforce harbour seawalls ahead of severe storms.",
                            "英语形式主语永远只能由代词 It 充当，严禁用指示代词 That 顶替形式主语槽位。",
                            "core:noun_clause",
                        ),
                    ],
                    "It 作形式主语，is vital 作主句系表，that 引导完整主语从句置于句后，结构工整有力。",
                ),
            },
            {
                "sliceId": "g10_sl3_appositive_contrast",
                "branchTag": "appositive_vs_relative",
                "badge": "机制切片 3",
                "headlineZh": "同位语从句 vs G09 定语从句极小对比：揭示抽象名词内容锁死 that，缺成分修饰才用 that/which",
                "explanationZh": "紧跟在 evidence / fact / view / claim / belief / possibility 等抽象外壳名词后的从句分两类：① 若从句自身主谓宾完整、直接等于该名词的“具体内容”，即为同位语从句，连接词 that 不作成分且严禁换成 which；② 若从句内部缺主语或宾语、仅对该名词做外部限定（如“科学家收集的证据”），则是 G09 定语从句，可用 that 或 which。",
                "formulaText": "同位语：抽象名词 + that + 完整句（揭示内容，禁换 which） vs 定语：名词 + that/which + 缺 S/O 句",
                "contrastivePair": _pair(
                    "Ice cores support the evidence which atmospheric carbon levels rose rapidly.",
                    "从句 atmospheric carbon levels rose rapidly 主谓完整，说明 evidence 的具体内容，属于同位语从句，误用了 which。",
                    "Ice cores support the evidence that atmospheric carbon levels rose rapidly.",
                    "同位语从句主干完整，必须用纯连词 that 揭示 evidence 的具体内容（对比定语从句：the evidence which researchers collected，collected 缺宾语才可用 which）。",
                    [
                        ("the evidence", "object", "抽象外壳名词"),
                        ("that", "modifier", "同位语连词（不作成分）"),
                        ("atmospheric carbon levels rose rapidly", "object", "完整内容从句"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "g10_qc4",
                    "对比 `the evidence` 后的同位语从句与定语从句，下列哪一句连接词完全正确？",
                    "Data confirmed the evidence that coral bleaching rose, matching evidence which divers collected.",
                    [
                        (
                            "Marine data confirmed the evidence which coral bleaching had accelerated rapidly across tropical reefs.",
                            "从句 coral bleaching had accelerated 主谓完整，揭示 evidence 内容属同位语从句，严禁用 which 替代 that。",
                            "core:appositive_clause",
                        ),
                        (
                            "Marine data confirmed the evidence what coral bleaching had accelerated across tropical reefs.",
                            "what 既不能引导定语从句也不能引导同位语从句，且后方从句主谓完整并无名词缺口。",
                            "core:appositive_clause",
                        ),
                        (
                            "Marine data confirmed the evidence, coral bleaching had accelerated across tropical reefs.",
                            "抽象名词 the evidence 与完整内容句之间漏写了同位语连词 that，退化为逗号粘连病句。",
                            "core:comma_splice",
                        ),
                    ],
                    "第一处从句主干完整解释证据内容，用同位语连词 that；第二处 divers collected 缺宾语，用关系代词 which 引导定语从句，极小对比清晰分明。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g10_s3_d1",
                "tierLabel": "locate",
                "branchTag": "connector_and_word_order",
                "errorTags": ["core:noun_clause"],
                "drill": _spotter(
                    "句首包含一个由 What 引导的主语从句，请精准点选出【主句唯一的系动词谓语】：",
                    "What local commuters value most is punctual evening bus service.",
                    ["is"],
                    "What local commuters value most 整块充当主语从句（value 为从句谓语），全句主干的唯一系动词谓语是单数 is。",
                ),
            },
            {
                "drillId": "g10_s3_d2",
                "tierLabel": "locate",
                "branchTag": "formal_subject_it",
                "errorTags": ["core:noun_clause"],
                "drill": _spotter(
                    "在形式主语句式中，请依次点选出句首【形式主语】以及引出真正主语从句的【连接词】：",
                    "It is widely accepted that community libraries strengthen neighbourhood cohesion.",
                    ["It", "that"],
                    "句首 It 为形式主语，is widely accepted 为客观被动谓语，that 引出后置的真正主语从句。",
                ),
            },
            {
                "drillId": "g10_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "connector_and_word_order",
                "errorTags": ["core:word_order"],
                "drill": make_spot_and_fix_choice(
                    "G10 句法诊室 1",
                    "审计委员会询问了项目主管为何施工成本超出了原定预算。",
                    [
                        "The audit committee",
                        "asked the project director",
                        "why had construction costs",
                        "exceeded the original budget",
                        "this quarter.",
                    ],
                    2,
                    "why construction costs had",
                    [
                        (
                            "why did construction costs",
                            "换成助动词 did 依然是疑问倒装语序，且与后方过去分词 exceeded 助动词错配。",
                            "core:word_order",
                        ),
                        (
                            "that construction costs had",
                            "动词 asked（询问）带有明确疑问信息缺口，换成陈述连词 that 会丢失“为什么”的核心语义。",
                            "core:noun_clause",
                        ),
                        (
                            "what construction costs had",
                            "后方 exceeded the original budget 主宾完整，不缺名词成分，不能误用代词 what 替代原因副词 why。",
                            "core:noun_clause",
                        ),
                    ],
                    "The audit committee asked the project director why construction costs had exceeded the original budget this quarter.",
                    "宾语从句必须恢复陈述语序，将助动词 had 移回主语 construction costs 之后，构成 why construction costs had exceeded...。",
                    grammar_hint="检查连接词 why 后面的主语和助动词 had 是否犯了疑问倒装错误。",
                    error_tag="core:word_order",
                ),
            },
            {
                "drillId": "g10_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "formal_subject_it",
                "errorTags": ["core:noun_clause"],
                "drill": make_spot_and_fix_choice(
                    "G10 句法诊室 2",
                    "人们普遍认为，免费开放博物馆能鼓励年轻家庭更广泛地参与文化活动。",
                    [
                        "It is widely argue",
                        "that free museum admission",
                        "encourages broader cultural participation",
                        "among young families.",
                    ],
                    0,
                    "It is widely argued",
                    [
                        (
                            "Many critics are argued",
                            "人不能作 are argued that 的主语（会变成“评论家被争论某事”），客观转述须保留形式主语 It。",
                            "core:passive_voice",
                        ),
                        (
                            "That is widely argued",
                            "先行占位的形式主语只能用人称代词 It，不能用指示代词 That。",
                            "core:noun_clause",
                        ),
                        (
                            "It widely argues",
                            "无生命形式主语 It 不能自己主动发出 argues（认为/主张）动作，必须用被动语态 is widely argued。",
                            "core:passive_voice",
                        ),
                    ],
                    "It is widely argued that free museum admission encourages broader cultural participation among young families.",
                    "形式主语客观被动结构固定为 It is + 过去分词 + that...，因此须补全过去分词词尾写成 It is widely argued。",
                    grammar_hint="检查句首形式主语客观被动结构的过去分词词尾是否完整。",
                    error_tag="core:noun_clause",
                ),
            },
            {
                "drillId": "g10_s3_d5",
                "tierLabel": "transform",
                "branchTag": "appositive_vs_relative",
                "errorTags": ["core:appositive_clause"],
                "drill": _spot_fix_input(
                    "G10 句法诊室 3",
                    "这份公共卫生报告质疑了“瓶装水总是比自来水更安全”这一流行看法。",
                    [
                        "The public health report",
                        "challenged the popular belief",
                        "which bottled water",
                        "is always safer than tap water.",
                    ],
                    2,
                    ["that bottled water"],
                    "后方从句主系表完整无缺口，旨在揭示抽象名词 belief 的具体内容，请换用正确的同位语从句连词。",
                    "bottled water is always safer... 结构完整，解释 belief 的具体内容属同位语从句，必须把 which 改为 that。",
                    "core:appositive_clause",
                ),
            },
            {
                "drillId": "g10_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "connector_and_word_order",
                "errorTags": ["core:noun_clause"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "介词后名词性从句与 whether / if / what 辨析",
                    "questions": [
                        make_mcq_question(
                            "g10_mcq1",
                            "请选择介词 on 之后的宾语从句连接词与语序均完全准确的一项：",
                            "Long-term crop yields depend on whether soil moisture can be conserved during droughts.",
                            [
                                (
                                    "Long-term crop yields depend on if soil moisture can be conserved during long summer droughts.",
                                    "介词（如 on / about）后面的宾语从句表“是否”时，严禁使用 if，只能选用 whether。",
                                    "core:noun_clause",
                                ),
                                (
                                    "Long-term crop yields depend on whether can soil moisture be conserved in droughts.",
                                    "whether 后误把情态动词 can 提前到主语 soil moisture 之前，违反名词性从句陈述语序铁律。",
                                    "core:word_order",
                                ),
                                (
                                    "Long-term crop yields depend on what soil moisture can be conserved during droughts.",
                                    "被动从句 soil moisture can be conserved 主干已完整，不缺名词宾语，无需误用代词 what。",
                                    "core:noun_clause",
                                ),
                            ],
                            "介词 on 后表不确定性“是否”只能用 whether，且从句内部保持 soil moisture can be conserved 陈述语序。",
                        )
                    ],
                },
            },
            {
                "drillId": "g10_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "formal_subject_it",
                "errorTags": ["core:noun_clause"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "存疑类形式主语 It remains uncertain whether... 选型",
                    "questions": [
                        make_mcq_question(
                            "g10_mcq2",
                            "当主句谓语表“尚不确定（remains uncertain）”时，哪一句形式主语从句连接最严谨？",
                            "It remains uncertain whether small regional airports can sustain electric passenger flights.",
                            [
                                (
                                    "It remains uncertain that small regional airports can sustain commercial electric passenger flights.",
                                    "形容词 uncertain 本身含有明确疑问与悬念，真正主语从句不能用表确定事实的 that，须改用 whether。",
                                    "core:noun_clause",
                                ),
                                (
                                    "It remains uncertain whether can small regional airports sustain electric flights.",
                                    "从句内部把情态动词 can 倒装到了主语 airports 之前，触犯陈述语序红线。",
                                    "core:word_order",
                                ),
                                (
                                    "What remains uncertain whether small regional airports can sustain electric flights.",
                                    "句首误把形式主语 It 写成了关系词 What，导致主句失去了表语从句系动词，全句结构坍塌。",
                                    "core:noun_clause",
                                ),
                            ],
                            "形式主语 It 搭配存疑系表 remains uncertain，后接 whether + 陈述语序从句精准表达“是否可行尚不确定”。",
                        )
                    ],
                },
            },
            {
                "drillId": "g10_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "appositive_vs_relative",
                "errorTags": ["core:appositive_clause"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "同位语从句 vs 定语从句双空极小对比",
                    "questions": [
                        make_mcq_question(
                            "g10_mcq3",
                            "比较：① 'Auditors rejected the claim ____ battery buses cost more to maintain.' 与 ② 'Auditors rejected the claim ____ the bus operator filed yesterday.' 两处连接词判断正确的是？",
                            "① 为同位语从句只能填 that；② 为定语从句且 filed 缺宾语，可填 which 或 that",
                            [
                                (
                                    "① 与 ② 均为定语从句修饰抽象名词 claim，因此两处都可以自由互换填写 which 或 that",
                                    "① 后方 battery buses cost more... 主谓完整，直接揭示 claim 的内容，属同位语从句，绝不可填 which。",
                                    "core:appositive_clause",
                                ),
                                (
                                    "① 为同位语从句可填 which；② 为宾语从句缺少直接宾语因此必须填写连接代词 what",
                                    "同位语从句禁用 which，且 ② 前有明确先行词 the claim，属于定语从句而非 what 宾语从句。",
                                    "core:appositive_clause",
                                ),
                                (
                                    "① 缺少句子成分应填连接代词 what；② 主干完整无缺口属于同位语从句只能填连词 that",
                                    "判断完全颠倒：① 主干完整不缺成分用 that；② 中及物动词 filed 缺少宾语才属于定语从句。",
                                    "core:appositive_clause",
                                ),
                            ],
                            "① 句从句完整陈述主张内容，为同位语从句锁死 that；② 句 filed 缺宾语，为修饰 claim 的 G09 定语从句，可用 which 或 that。",
                        )
                    ],
                },
            },
            {
                "drillId": "g10_s3_d9",
                "tierLabel": "transform",
                "branchTag": "connector_and_word_order",
                "errorTags": ["core:noun_clause"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "缺宾语型句首主语从句连接词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "____ the archaeological team uncovered beneath the stone courtyard astonished museum curators.",
                    "answers": [["What"]],
                    "explanation": "主句谓语是 astonished；句首主语从句中及物动词 uncovered 缺少宾语（发掘出的东西），故填句首大写的 What。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g10_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "appositive_vs_relative",
                "errorTags": ["core:appositive_clause"],
                "drill": _spotter(
                    "剥离主语 view 后面由 that 引导的整块同位语从句，请精准点选出【主句主语中心词】与【主句谓语】：",
                    "The view that urban green spaces improve mental health gained strong empirical support.",
                    ["view", "gained"],
                    "that urban green spaces improve mental health 是解释 view 内容的同位语从句，主句核心骨架为 view + gained。",
                ),
            },
            {
                "drillId": "g10_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "connector_and_word_order",
                "errorTags": ["core:word_order"],
                "drill": _spotter(
                    "在包含宾语从句的长句中，请依次点选出【宾语从句连接词】与【从句内部的主语中心词】：",
                    "Transport researchers analysed how congestion charges influenced weekday commuter routines.",
                    ["how", "charges"],
                    "analysed 后为宾语从句，连接词 how 后紧接从句主语中心词 charges 与从句谓语 influenced，严格遵守陈述语序。",
                ),
            },
            {
                "drillId": "g10_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "formal_subject_it",
                "errorTags": ["core:noun_clause"],
                "drill": _compose(
                    "人们普遍认为，充足的城市绿地能够改善居民的心理健康。（请使用 It is widely believed/argued that... 形式主语句式）",
                    "城市规划与健康",
                    "It is widely believed that + adequate urban green spaces + improve...",
                    ["It is widely", "that", "urban green spaces", "mental health"],
                    ["It is ", "that "],
                    [
                        "It is widely believed that adequate urban green spaces improve residents' mental health.",
                        "It is widely argued that sufficient urban green space improves residents' mental health.",
                    ],
                    "It is widely believed that adequate urban green spaces improve residents' mental health.",
                    "It is widely argued that ample urban green spaces enhance residents' psychological health.",
                    "务必以形式主语 It is widely believed/argued that 起句，切勿写成 Many people are believed that...。",
                    "core:noun_clause",
                ),
            },
            {
                "drillId": "g10_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "connector_and_word_order",
                "errorTags": ["core:word_order"],
                "drill": _compose(
                    "农业经济学家正在评估这项新补贴是否能帮助小型家庭农场。（请用 whether 引导宾语从句并保持陈述语序）",
                    "农业与公共补贴",
                    "Agricultural economists are evaluating + whether this new subsidy can help + small family farms.",
                    ["economists", "evaluating", "whether", "subsidy", "family farms"],
                    ["whether "],
                    [
                        "Agricultural economists are evaluating whether this new subsidy can help small family farms.",
                        "Agricultural economists are assessing whether the new subsidy can support small family farms.",
                    ],
                    "Agricultural economists are evaluating whether this new subsidy can help small family farms.",
                    "Agricultural economists are assessing whether the new subsidy can sustain small family farms.",
                    "whether 后面必须紧跟陈述语序 this new subsidy can help，绝不能倒装成 whether can this new subsidy help。",
                    "core:word_order",
                ),
            },
            {
                "drillId": "g10_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "appositive_vs_relative",
                "errorTags": ["core:appositive_clause"],
                "drill": _compose(
                    "最新卫星数据支持了“沿海冰川正在加速消退”这一证据。（请用 the evidence that... 同位语从句）",
                    "气候变化证据",
                    "Recent satellite data supports + the evidence that + coastal glaciers are retreating faster.",
                    ["satellite data", "the evidence that", "coastal glaciers", "retreating"],
                    ["evidence that "],
                    [
                        "Recent satellite data supports the evidence that coastal glaciers are retreating rapidly.",
                        "Latest satellite data supports the evidence that coastal glaciers are retreating faster.",
                    ],
                    "Recent satellite data supports the evidence that coastal glaciers are retreating rapidly.",
                    "Recent satellite observations corroborate the evidence that coastal glaciers are retreating at an accelerating pace.",
                    "揭示 evidence 具体内容的同位语从句必须锁死连词 that，严禁换成 which！",
                    "core:appositive_clause",
                ),
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g10_1",
                "cardType": "rule",
                "ruleTitleZh": "名词性从句陈述语序铁律与 that / whether / what 三分法",
                "coreFormula": "连接词 + S + V（禁倒装） | 缺 S/O/P 指物 -> what | 完整确定 -> that | 完整存疑 -> whether",
                "pitfallSummaryZh": "严禁在宾语或主语从句中保留疑问倒装；句首主语从句与介词宾语从句表“是否”一律用 whether 禁 if。",
                "remediationRoute": {
                    "unitId": "G10",
                    "atomId": "atom:clinic:grammar_g10",
                    "stageIndex": 2,
                    "sliceId": "g10_sl1_word_order_connectors",
                    "targetHash": "#/foundation/grammar?unit=G10&stage=2",
                    "labelZh": "回看 G10 陈述语序与三大连接词分工切片",
                },
                "variants": [
                    make_variant(
                        "g10_d1_v1",
                        "下列哪一句严格遵守了名词性从句内部的“陈述语序铁律”？",
                        "The survey examined how night shifts affected the sleep quality of hospital nurses.",
                        [
                            (
                                "The survey examined how did night shifts affect the sleep quality of hospital nurses.",
                                "宾语从句误用了直接疑问句的助动词 did 倒装，必须恢复为陈述语序 night shifts affected。",
                                "core:word_order",
                            ),
                            (
                                "The survey examined what did night shifts affect in the daily routine of nurses.",
                                "连接代词 what 后同样严禁使用助动词 did 疑问倒装。",
                                "core:word_order",
                            ),
                            (
                                "How did night shifts affect nurses' sleep quality was the focus of the hospital survey.",
                                "置于句首的主语从句内部依然必须采用陈述语序 How night shifts affected...，不可保留 did 倒装。",
                                "core:word_order",
                            ),
                        ],
                        "连接副词 how 之后紧跟从句主语 night shifts 与过去式谓语 affected，陈述语序严整地道。",
                        example_sentence="The survey examined how night shifts affected the sleep quality of hospital nurses.",
                        example_zh="该调查研究了夜班制度如何影响医院护士的睡眠质量。",
                    ),
                    make_variant(
                        "g10_d1_v2",
                        "在句首主语从句 '____ the coastal town lacks most is affordable winter ferry transport.' 中应填？",
                        "What",
                        [
                            (
                                "That",
                                "从句及物动词 lacks 缺少直接宾语（最缺乏“什么”），纯连词 That 不充当成分，无法填补缺口。",
                                "core:noun_clause",
                            ),
                            (
                                "Whether",
                                "whether 只能引导主干完整的存疑句表“是否”，不能充当及物动词 lacks 的宾语。",
                                "core:noun_clause",
                            ),
                            (
                                "Which",
                                "此处无预先给定的有限选择范围（如 which of the three plans），泛指“所缺乏的事物”须用 What。",
                                "core:noun_clause",
                            ),
                        ],
                        "从句谓语 lacks 缺宾语，What（= the thing that）既引导主语从句又在从句内充当宾语。",
                        example_sentence="What the coastal town lacks most is affordable winter ferry transport.",
                        example_zh="这座海滨小镇最缺乏的是负担得起的冬季渡轮交通。",
                    ),
                    make_variant(
                        "g10_d1_v3",
                        "表达“该试点项目能否推广取决于地方财政是否充足”，哪一句完全正确？",
                        "Whether the pilot scheme can expand depends on whether local funding remains adequate.",
                        [
                            (
                                "If the pilot scheme can expand nationwide depends on if local funding remains adequate.",
                                "句首主语从句与介词 on 之后的宾语从句均属于 if 的语法禁区，两处都必须用 whether。",
                                "core:noun_clause",
                            ),
                            (
                                "Whether can the pilot scheme expand depends on whether local funding is adequate.",
                                "句首主语从句误把情态动词 can 倒装到了主语 the pilot scheme 之前。",
                                "core:word_order",
                            ),
                            (
                                "That the pilot scheme can expand or not depends on local municipal funding.",
                                "从句含有明确不确定标志 or not，确定性连词 That 与存疑语义矛盾，必须换用 Whether。",
                                "core:noun_clause",
                            ),
                        ],
                        "句首主语从句与介词 on 后宾语从句双双采用 whether + 陈述语序，精准展示学术从句规范。",
                        example_sentence="Whether the pilot scheme can expand depends on whether local funding remains adequate.",
                        example_zh="该试点方案能否推广，取决于地方资金是否依然充足。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g10_2",
                "cardType": "rule",
                "ruleTitleZh": "形式主语 It is...that 与同位语从句内容连词铁律",
                "coreFormula": "It is + adj./done + that + 完整句 | 抽象外壳名词（evidence/fact/view/claim）+ that + 完整内容句（禁 which）",
                "pitfallSummaryZh": "严禁写 *Experts are argued that... 或漏掉 that；抽象名词后若从句主干完整属同位语从句，绝不可误换 which。",
                "remediationRoute": {
                    "unitId": "G10",
                    "atomId": "atom:clinic:grammar_g10",
                    "stageIndex": 2,
                    "sliceId": "g10_sl3_appositive_contrast",
                    "targetHash": "#/foundation/grammar?unit=G10&stage=2",
                    "labelZh": "回看 G10 形式主语与同位语 vs 定语极小对比切片",
                },
                "variants": [
                    make_variant(
                        "g10_d2_v1",
                        "下列哪一句准确运用了学术形式主语客观句式？",
                        "It is widely recognised that bilingual immersion strengthens cognitive flexibility.",
                        [
                            (
                                "Linguists are widely recognised that bilingual immersion strengthens flexibility.",
                                "不能把人称主语 Linguists 直接套进 are recognised that 结构，客观公认句须以形式主语 It 起句。",
                                "core:noun_clause",
                            ),
                            (
                                "It is widely recognise that early bilingual immersion strengthens cognitive flexibility.",
                                "助动词 is 后面漏写了过去分词词尾 -d，被动语态形态不完整。",
                                "core:passive_voice",
                            ),
                            (
                                "It is widely recognised, bilingual immersion strengthens cognitive flexibility.",
                                "主句与后置真正主语从句之间漏掉了核心连接词 that，变成非法逗号粘连。",
                                "core:comma_splice",
                            ),
                        ],
                        "形式主语 It 搭配完整被动谓语 is widely recognised，后由 that 引出真正主语从句，客观地道。",
                        example_sentence="It is widely recognised that bilingual immersion strengthens cognitive flexibility.",
                        example_zh="人们普遍认识到，双语沉浸式环境能够增强认知灵活性。",
                    ),
                    make_variant(
                        "g10_d2_v2",
                        "在句子 'Field trials contradicted the assumption ____ organic farming always produces lower yields.' 中应填？",
                        "that",
                        [
                            (
                                "which",
                                "后方从句 organic farming always produces lower yields 主谓宾完整，揭示 assumption 的内容属同位语从句，禁用 which。",
                                "core:appositive_clause",
                            ),
                            (
                                "what",
                                "what 不能引导同位语从句，且后方从句并不缺少主语或宾语成分。",
                                "core:appositive_clause",
                            ),
                            (
                                "where",
                                "assumption 是抽象观点名词而非空间地点，揭示其命题内容必须用纯连词 that。",
                                "core:appositive_clause",
                            ),
                        ],
                        "从句主谓宾完整无缺口，直接等同于抽象名词 assumption 的具体内容，属于标准同位语从句，锁死填 that。",
                        example_sentence="Field trials contradicted the assumption that organic farming always produces lower yields.",
                        example_zh="田间试验反驳了“有机农业产量总是更低”这一假设。",
                    ),
                    make_variant(
                        "g10_d2_v3",
                        "下列哪一句精准区分了抽象名词 proposal 后的同位语从句与定语从句？",
                        "Councillors backed the proposal that lorries avoid schools, citing a proposal which engineers wrote.",
                        [
                            (
                                "Councillors backed the proposal which heavy lorries avoid school zones during morning rush hours daily.",
                                "从句 heavy lorries avoid school zones 主谓宾完整，说明提案具体内容属同位语从句，误用了 which。",
                                "core:appositive_clause",
                            ),
                            (
                                "Councillors backed the proposal what heavy lorries avoid school zones during morning rush hours.",
                                "连接代词 what 不能紧跟在名词 proposal 后引导同位语或定语从句。",
                                "core:appositive_clause",
                            ),
                            (
                                "Councillors backed the proposal, heavy lorries avoid school zones during morning rush hours.",
                                "名词 proposal 与完整内容句之间漏掉了同位语连词 that，构成逗号粘连病句。",
                                "core:comma_splice",
                            ),
                        ],
                        "第一处完整陈述提案内容，用同位语连词 that；第二处 wrote 缺宾语，用关系代词 which 引导定语从句，对比鲜明。",
                        example_sentence="Councillors backed the proposal that lorries avoid schools, citing a proposal which engineers wrote.",
                        example_zh="议员们支持了卡车避开学校的提案，并援引了一份由工程师撰写的方案。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊实战名词性从句与形式主语",
            "descriptionZh": "在学术议论文场景造句中固化陈述语序、`It is widely argued that...` 与同位语从句。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": dict(_SOURCE),
}

UNITS: List[Dict[str, Any]] = [
    UNIT_G06,
    UNIT_G07,
    UNIT_G08,
    UNIT_G09,
    UNIT_G10,
]
