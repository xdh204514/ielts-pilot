# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II · WP-3C L2 Grammar Shard (`shard_03_g11_g14.py`)
=============================================================================

Covers Units `G11`..`G14` of `l2_grammar_course` plus the deterministic 80-item
`SENTENCE_BUILDER_GRAMMAR_ANCHORS` mapping (`itemId -> "G01".."G14"`):
  - `G11`: 状语从句逻辑骨架 (`atom:clinic:grammar_g11`)
  - `G12`: 比较结构、倍数差距与程度修饰 (`atom:clinic:grammar_g12`)
  - `G13`: 学术情态推测梯度与虚拟假设语气 (`atom:clinic:grammar_g13`, high-level required)
  - `G14`: 强调句、否定半倒装与 25～35 词多重嵌套长难句总通关 (`atom:clinic:grammar_g14`, capstone required)
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple, Union

_SCRIPTS_DIR = Path(__file__).resolve().parent.parent.parent
if str(_SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(_SCRIPTS_DIR))

from v10_mastery_data._shard_helpers import (  # noqa: E402
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_spot_and_fix_choice,
    make_variant,
)

SHARD_ID = "shard_03_g11_g14"
TARGET_PACK_KEY = "l2_grammar_course"
UnionTarget = Union[str, Tuple[str, int]]


def _spotter(
    prompt: str,
    sentence: str,
    targets: Sequence[UnionTarget],
    explanation: str,
    *,
    min_words: int = 0,
    max_words: int = 999,
) -> Dict[str, Any]:
    """
    Deterministic `svo_spotter` builder that splits `sentence` on whitespace and
    resolves exact 0-based `targetIndices` without manual index-drift risk.
    Each target is either `token_str` (unique match) or `(token_str, 1_based_occ)`.
    """
    tokens = sentence.strip().split()
    if not (min_words <= len(tokens) <= max_words):
        raise ValueError(
            f"svo_spotter word count {len(tokens)} out of [{min_words}, {max_words}]: {sentence!r}"
        )
    indices: List[int] = []
    for spec in targets:
        if isinstance(spec, tuple):
            tok_want, occ = spec
        else:
            tok_want, occ = spec, 1
        matches = [i for i, tok in enumerate(tokens) if tok == tok_want]
        if not matches:
            raise ValueError(f"svo_spotter target {tok_want!r} not found in {tokens!r}")
        if len(matches) > 1 and not isinstance(spec, tuple):
            raise ValueError(
                f"svo_spotter ambiguous target {tok_want!r} at {matches}; pass (tok, occ)"
            )
        if not (1 <= occ <= len(matches)):
            raise ValueError(
                f"svo_spotter target {tok_want!r} occurrence {occ} invalid for {matches}"
            )
        indices.append(matches[occ - 1])
    return {
        "kind": "svo_spotter",
        "prompt": prompt,
        "tokens": tokens,
        "targetIndices": indices,
        "explanation": explanation,
    }


# =============================================================================
# Unit G11 — 状语从句逻辑骨架
# =============================================================================

UNIT_G11: Dict[str, Any] = {
    "unitId": "G11",
    "atomId": "atom:clinic:grammar_g11",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 11,
    "code": "G11",
    "titleZh": "状语从句逻辑骨架",
    "subtitleZh": "根治 Although...but 双连词冲突，锁定让步主句语义重心、条件句主将从现与原因/目的/结果边界",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L2.3", "atom:clinic:spine_l2_3"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么中文习惯说“虽然……但是……”，搬进英文写成 Although..., but... 既丢语法分又会在阅读题抓错作者立场？",
        "scenarioContextZh": "中文用成对关联词铺排转折，但英文实行严格的“主从等级制”：一颗从属连词只负责把半句话降级为背景，另一半主句必须独立挑大梁。",
        "contrastivePair": {
            "wrongSentence": "Although electric buses cost more upfront, but municipal authorities still expand clean fleets.",
            "wrongNoteZh": "从属连词 Although 与并列连词 but 抢夺同一句间连接权，导致全句失去合法的独立主句。",
            "rightSentence": "Although electric buses cost more upfront, municipal authorities still expand clean fleets.",
            "rightNoteZh": "删去冗余的 but：Although 从句退作背景铺垫，作者真正的论证重心稳稳落在主句 expand clean fleets 上。",
            "highlights": [
                {"text": "Although", "role": "signal", "label": "让步降级词"},
                {"text": "municipal authorities", "role": "subject", "label": "主句主语 S"},
                {"text": "expand", "role": "verb", "label": "重心谓语 V"},
                {"text": "clean fleets", "role": "object", "label": "主句宾语 O"},
            ],
            "speakRightText": "Although electric buses cost more upfront, municipal authorities still expand clean fleets.",
        },
        "cognitiveInsightZh": "凡是挂上 Although / While / If / Because 的分句一律降为“背景配角”；不仅严禁在主句前画蛇添足补 but / so，做阅读判断题与主旨单选时也必须紧盯不带连词的主句。",
        "entryQuickCheck": make_quick_check(
            "g11_s1_qc",
            "下列哪一句在让步逻辑与连词使用上完全地道，且清晰突出了“沿海社区已建成防洪堤”这一主句重心？",
            "Even though construction budgets remained tight, coastal boroughs completed the flood barriers.",
            [
                (
                    "Even though construction budgets remained tight, but coastal boroughs completed the flood barriers.",
                    "Even though 已引导让步从句，逗号后误加并列连词 but 造成双连词句法冲突。",
                    "core:conjunction_double",
                ),
                (
                    "Despite construction budgets remained tight, coastal boroughs still completed the flood barriers on schedule.",
                    "Despite 是介词而非从属连词，后面只能接名词短语，不能直接引导带谓语 remained 的完整句子。",
                    "core:prep_vs_conj",
                ),
                (
                    "Although construction budgets remaining tight, coastal boroughs completed the new flood barriers last autumn.",
                    "从属连词 Although 后必须接具备限定谓语的完整从句，不能只放分词结构 remaining tight。",
                    "core:grammar_g11",
                ),
            ],
            "Even though 引导完整让步从句作背景，主句 coastal boroughs completed... 无冗余 but，主从层次分明且重心清晰。",
            speak_text="Even though construction budgets remained tight, coastal boroughs completed the flood barriers.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g11_sl1_concession",
                "branchTag": "concession_focus",
                "badge": "机制切片 1",
                "headlineZh": "让步与对比双铁律：严禁配 but，语义重心永远锚定主句",
                "explanationZh": "Although / Though / Even though / While（句首表“尽管”）专职先退让一步承认次要事实，再把全部火力集中到主句；Whereas 与句中 while 则用于对称对比两类主体的反差。雅思阅读 TFNG 与选择题常把干扰项设在让步从句，正确答案永远对齐主句谓语。",
                "formulaText": "Although / While + 让步背景从句, 主句 S + V (核心重心，严禁加 but!)  |  主句 A, whereas + 对称反差从句 B",
                "contrastivePair": {
                    "wrongSentence": "While early solar panels generated modest power, however modern modules achieve remarkable efficiency.",
                    "wrongNoteZh": "句首 While 已建立让步主从架构，主句开头塞入无标点隔断的副词或转折词破坏主句独立性。",
                    "rightSentence": "While early solar panels generated modest power, modern modules achieve remarkable efficiency.",
                    "rightNoteZh": "While 从句退让交代早期局限，主句 modern modules achieve... 直接亮出核心进步结论。",
                    "highlights": [
                        {"text": "While", "role": "signal", "label": "让步信号"},
                        {"text": "modern modules", "role": "subject", "label": "主句主语 S"},
                        {"text": "achieve", "role": "verb", "label": "重心谓语 V"},
                        {"text": "remarkable efficiency", "role": "object", "label": "核心结论 O"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g11_s2_qc1",
                    "阅读原句：'While automated warehouses reduce manual sorting costs, smaller retailers still rely on regional logistics staff.' 作者核心强调的事实是？",
                    "中小型零售商目前依然依赖区域物流人工团队维持运转",
                    [
                        (
                            "自动化仓储已经彻底取代了中小型零售商的区域物流人工岗位",
                            "把 While 让步从句的背景局部放大，且直接违背主句 still rely on... 的核心陈述。",
                            "core:concession_weight",
                        ),
                        (
                            "自动化仓储在削减分拣成本的同时未能带来任何实际运营效率提升",
                            "从句已明确承认 reduce manual sorting costs，该项无中生有否定让步事实。",
                            "core:concession_weight",
                        ),
                        (
                            "区域物流员工的薪资支出已经远远超过自动化仓储设备的采购预算",
                            "原句仅通过 While 对比大仓降本与小商铺用工现状，并未比较两项开支的具体金额高低。",
                            "core:grammar_g11",
                        ),
                    ],
                    "句首 While 引导的是退让背景，作者真正落脚的信息重心位于逗号后的主句 smaller retailers still rely on...。",
                ),
            },
            {
                "sliceId": "g11_sl2_conditional",
                "branchTag": "real_conditional",
                "badge": "机制切片 2",
                "headlineZh": "真实条件从句“主将从现”：把前提锁在现在时，把推演留给主句情态词",
                "explanationZh": "在 If / Unless（除非 = if...not）/ Provided that / As long as 引导的真实条件句中，条件从句用一般现在时（或现在完成时）把假设前提“视作既定基线”，主句再用 will / can / may 表达未来推演结果；切勿在条件从句里重复堆叠 will。",
                "formulaText": "If / Unless / Provided that / As long as + S + 一般现在时, 主句 S + will / can / may + V原形",
                "contrastivePair": {
                    "wrongSentence": "Unless municipal grids will upgrade storage capacity, peak summer blackouts will recur.",
                    "wrongNoteZh": "条件从句 Unless 内误塞将来助动词 will，违反英文条件状从“主将从现”的时态分工。",
                    "rightSentence": "Unless municipal grids upgrade storage capacity, peak summer blackouts will recur.",
                    "rightNoteZh": "Unless 从句用一般现在时 upgrade 锁定前提，主句用 will recur 呈现未来后果。",
                    "highlights": [
                        {"text": "Unless", "role": "signal", "label": "否定条件词"},
                        {"text": "upgrade", "role": "verb", "label": "从句一般现在时"},
                        {"text": "peak summer blackouts", "role": "subject", "label": "主句主语 S"},
                        {"text": "will recur", "role": "verb", "label": "主句将来结果 V"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g11_s2_qc2",
                    "下列哪一句准确运用了 Provided that 与“主将从现”规则表达“只要土壤湿度保持稳定，幼苗就能在旱季存活”？",
                    "Provided that soil moisture remains stable, young seedlings can survive the dry season.",
                    [
                        (
                            "Provided that soil moisture will remain stable, young seedlings can survive the dry season.",
                            "Provided that 条件从句中误用将来时 will remain，违背真实条件句“从句用现在时”的铁律。",
                            "core:clause_tense",
                        ),
                        (
                            "Unless soil moisture remains stable, young seedlings can easily survive the severe dry season.",
                            "Unless 等价于 if...not（除非湿度稳定），配肯定主句 can survive 导致“不稳定反而能活”的逻辑倒挂。",
                            "core:conditional_logic",
                        ),
                        (
                            "As long as soil moisture remaining stable, young seedlings will survive the prolonged dry season.",
                            "从属连词 As long as 后缺少带时态的限定谓语动词，分词 remaining 不能独立撑起条件从句。",
                            "core:grammar_g11",
                        ),
                    ],
                    "Provided that 意为“只要/倘若”，从句主语 soil moisture 为不可数单数配一般现在时 remains，主句配 can survive。",
                ),
            },
            {
                "sliceId": "g11_sl3_causal_purpose",
                "branchTag": "cause_purpose_result",
                "badge": "机制切片 3",
                "headlineZh": "原因、目的与结果边界：连词接整句 vs 复合介词接名词，so that 区分 so...that",
                "explanationZh": "连词 because / since / as 后必须接“主谓齐全的从句”，而复合介词 because of / due to / owing to 后只能接名词或动名词短语。连在一起的 so that + can/could/may/might 引导“目的（以便）”——主句为过去时，正式学术语体首选过去情态动词 could / would / might 保持时态呼应（若该目的或结果在当下依然持续有效，现代英语中也可见 can，但考试写作首选 could 时态呼应，并非机械铁律）；拆开的 so + adj./adv. + that（或 such + NP + that）则引导“程度结果（如此……以至于）”。",
                "formulaText": "because + S + V  vs  because of / due to + NP  |  so that + S + can/could + V (目的：过去主句首选 could)  vs  so + adj./adv. + that (结果)",
                "contrastivePair": {
                    "wrongSentence": "Regional clinics extended evening hours because of many commuters work late shifts.",
                    "wrongNoteZh": "many commuters work late shifts 是带谓语 work 的完整句子，前面误用复合介词 because of 造成词性越界。",
                    "rightSentence": "Regional clinics extended evening hours so that commuters working late shifts could attend appointments.",
                    "rightNoteZh": "用分词 working 压缩修饰 commuters，主句过去时 extended 搭配 so that + could attend 保持严谨学术时态呼应。",
                    "highlights": [
                        {"text": "Regional clinics", "role": "subject", "label": "主句主语 S"},
                        {"text": "extended", "role": "verb", "label": "主句谓语 V"},
                        {"text": "so that", "role": "signal", "label": "目的连词"},
                        {"text": "could attend", "role": "verb", "label": "目的从句情态谓语"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g11_s2_qc3",
                    "请选择原因与结果状语从句词性边界完全合规的一项：",
                    "The harbour suspended ferry services due to dense coastal fog, which reduced visibility.",
                    [
                        (
                            "The harbour suspended ferry services because dense coastal fog across the narrow channel.",
                            "dense coastal fog... 只是名词短语没有谓语动词，不能直接跟在从属连词 because 之后。",
                            "core:prep_vs_conj",
                        ),
                        (
                            "The coastal fog was such dense that the harbour authority suspended all morning ferry services.",
                            "dense 是纯形容词且后面没有核心名词，修饰纯形容词表达“如此……以至于”须用 so dense that 而非 such。",
                            "core:result_clause",
                        ),
                        (
                            "Because of the coastal fog thickened rapidly, the harbour authority suspended all morning ferries.",
                            "the coastal fog thickened rapidly 含有过去式谓语 thickened，完整从句前应把 Because of 改为 Because。",
                            "core:prep_vs_conj",
                        ),
                    ],
                    "due to 为复合介词，精准统领名词短语 dense coastal fog，后接非限制性定从补充说明能见度下降，层次严密。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g11_s3_d1",
                "tierLabel": "locate",
                "branchTag": "concession_focus",
                "errorTags": ["core:concession_weight"],
                "drill": _spotter(
                    "剥离句首 While 让步背景从句后，请点选出承载核心立场的【主句主语中心词】与【主句谓语动词】：",
                    "While offshore wind farms demand heavy initial investment, coastal grids gain reliable clean electricity.",
                    ["grids", "gain"],
                    "While 引导的前半句只是退让背景；逗号后主句主语中心词为 grids，核心谓语动词为 gain。",
                ),
            },
            {
                "drillId": "g11_s3_d2",
                "tierLabel": "locate",
                "branchTag": "real_conditional",
                "errorTags": ["core:clause_tense"],
                "drill": _spotter(
                    "在真实条件复句中，请同时点选出条件从句里遵守“主将从现”的【一般现在时谓语】与主句的【情态助动词】：",
                    "As long as urban commuters shift towards rail transit, metropolitan centres will cut peak congestion.",
                    ["shift", "will"],
                    "As long as 条件从句用一般现在时谓语 shift 锁定前提，主句用将来助动词 will + cut 呈现预期结果。",
                ),
            },
            {
                "drillId": "g11_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "concession_focus",
                "errorTags": ["core:conjunction_double"],
                "drill": make_spot_and_fix_choice(
                    "g11_s3_d3_spot",
                    "尽管再生纸包装的质感略显粗糙，但许多环保消费者依然优先选购它。",
                    [
                        "Although recycled packaging",
                        "feels slightly rougher,",
                        "but environmentally conscious shoppers",
                        "still prioritise it",
                        "in supermarkets.",
                    ],
                    2,
                    "environmentally conscious shoppers",
                    [
                        (
                            "however environmentally conscious shoppers",
                            "副词 however 不能在仅靠单个逗号连接的情况下强插于让步从句与主句之间。",
                            "core:comma_splice",
                        ),
                        (
                            "and environmentally conscious shoppers",
                            "从属连词 Although 已经负责连接主从句，再补并列连词 and 依然造成双连词架构坍塌。",
                            "core:conjunction_double",
                        ),
                        (
                            "yet but environmentally conscious shoppers",
                            "同时堆叠 yet 与 but 属于多重并列连词冗余，彻底破坏主句独立主谓边界。",
                            "core:conjunction_double",
                        ),
                    ],
                    "Although recycled packaging feels slightly rougher, environmentally conscious shoppers still prioritise it in supermarkets.",
                    "句首已有从属连词 Although，主句开头必须直接亮出主语 environmentally conscious shoppers，严禁叠用 but。",
                    grammar_hint="检查句首从属连词与逗号后主句开头的连接词是否发生了双连词碰撞。",
                    error_tag="core:conjunction_double",
                ),
            },
            {
                "drillId": "g11_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "real_conditional",
                "errorTags": ["core:clause_tense"],
                "drill": make_spot_and_fix_choice(
                    "g11_s3_d4_spot",
                    "如果地方图书馆延长周末开放时间，更多在职成人将会参加晚间阅读讲座。",
                    [
                        "If district libraries",
                        "will extend",
                        "weekend opening hours,",
                        "more working adults",
                        "will attend evening seminars.",
                    ],
                    1,
                    "extend",
                    [
                        (
                            "would extended",
                            "情态助动词 would 后绝不能接过去分词 extended，且此处为真实条件推演而非虚拟语气。",
                            "core:clause_tense",
                        ),
                        (
                            "extending",
                            "现在分词 extending 没有时态，无法在从属连词 If 引导的条件从句中充当限定谓语。",
                            "core:non_finite",
                        ),
                        (
                            "extends",
                            "从句主语 district libraries 为复数名词，一般现在时谓语不能加第三人称单数词尾 -s。",
                            "core:sv_agreement",
                        ),
                    ],
                    "If district libraries extend weekend opening hours, more working adults will attend evening seminars.",
                    "真实条件句遵循“主将从现”：复数主语 district libraries 在 If 从句中直接配一般现在时原形 extend。",
                    grammar_hint="主句已经用将来时表达预期结果，检查条件从句的谓语时态是否违背了主将从现原则。",
                    error_tag="core:clause_tense",
                ),
            },
            {
                "drillId": "g11_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "cause_purpose_result",
                "errorTags": ["core:prep_vs_conj"],
                "drill": {
                    "kind": "spot_and_fix",
                    "zhIntent": "由于罕见的春季霜冻，山谷果园今年的苹果产量大幅下滑。",
                    "segments": [
                        "Apple yields across valley orchards",
                        "dropped sharply this season",
                        "because",
                        "an unseasonable spring frost.",
                    ],
                    "flawedSegmentIndex": 2,
                    "grammarHint": "观察第四段只是一个没有谓语动词的名词短语，思考此处该用从属连词还是表原因的复合介词。",
                    "fixMode": "input",
                    "acceptedFixes": ["because of", "due to", "owing to"],
                    "correctedFullSentence": "Apple yields across valley orchards dropped sharply this season because of an unseasonable spring frost.",
                    "explanationZh": "an unseasonable spring frost 是纯名词短语而非完整主谓句，前面必须用复合介词 because of / due to / owing to。",
                    "errorTag": "core:prep_vs_conj",
                },
            },
            {
                "drillId": "g11_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "concession_focus",
                "errorTags": ["core:grammar_g11"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "对称反差连词与让步介词辨析",
                    "questions": [
                        make_mcq_question(
                            "g11_s3_d6_q1",
                            "Northern municipalities invested heavily in district heating networks, ____ southern cities prioritised solar cooling subsidies.",
                            "whereas",
                            [
                                (
                                    "despite",
                                    "despite 是介词，后面只能接名词或动名词短语，不能引导带过去式谓语 prioritised 的完整分句。",
                                    "core:prep_vs_conj",
                                ),
                                (
                                    "unless",
                                    "unless 表示“除非”的否定条件关系，代入后破坏北方供暖与南方制冷之间的平行对称对比逻辑。",
                                    "core:conditional_logic",
                                ),
                                (
                                    "because of",
                                    "because of 既表因果又属于复合介词，在语法词性与对比语义两个维度上均无法连接后方完整分句。",
                                    "core:prep_vs_conj",
                                ),
                            ],
                            "逗号后 southern cities prioritised... 为完整分句，与前半句构成南北政策对称反差，用 whereas 最地道精准。",
                        )
                    ],
                },
            },
            {
                "drillId": "g11_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "real_conditional",
                "errorTags": ["core:conditional_logic"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "否定条件句与肯定条件句精确选型",
                    "questions": [
                        make_mcq_question(
                            "g11_s3_d7_q1",
                            "表达“除非实验室提前校准传感器，否则田间监测数据会出现系统性偏差”，哪一句逻辑与时态均完全准确？",
                            "Unless technicians calibrate the sensors beforehand, field measurements will show systematic drift.",
                            [
                                (
                                    "Unless technicians do not calibrate the sensors beforehand, field measurements will show systematic drift.",
                                    "Unless 本身已内含 if...not 否定语义，再叠用 do not 变成“除非不校准，否则有偏差”，逻辑彻底反转。",
                                    "core:conditional_logic",
                                ),
                                (
                                    "Provided that technicians calibrate the sensors beforehand, field measurements will show systematic drift.",
                                    "Provided that 意为“只要校准”，后面却接负面结果“出现偏差”，条件与结果因果方向自相矛盾。",
                                    "core:conditional_logic",
                                ),
                                (
                                    "Unless technicians will calibrate the sensors beforehand, field measurements show systematic drift tomorrow.",
                                    "在条件从句中误塞 will 而在主句漏掉将来情态词，把“主将从现”写成了反向的“从将主现”。",
                                    "core:clause_tense",
                                ),
                            ],
                            "Unless 精准对应“如果不……”，从句配一般现在时 calibrate，主句配将来时 will show，条件方向与时态严丝合缝。",
                        )
                    ],
                },
            },
            {
                "drillId": "g11_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "cause_purpose_result",
                "errorTags": ["core:result_clause"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "目的状从与结果状从结构辨析",
                    "questions": [
                        make_mcq_question(
                            "g11_s3_d8_q1",
                            "Municipal planners redesigned station signage ____ elderly passengers with impaired vision could navigate platforms safely.",
                            "so that",
                            [
                                (
                                    "so rapid that",
                                    "redesigned 后已紧跟名词宾语 station signage，此处并非修饰形容词或副词的程度结果句。",
                                    "core:result_clause",
                                ),
                                (
                                    "owing to",
                                    "owing to 是表原因的复合介词，后面不能接带情态谓语 could navigate 的完整主谓分句。",
                                    "core:prep_vs_conj",
                                ),
                                (
                                    "such that",
                                    "such that 侧重引出某种安排所产生的客观程度或方式结果；表达重新设计标识的主观目的，正式学术语体首选 so that + could 保持过去时态呼应。",
                                    "core:grammar_g11",
                                ),
                            ],
                            "重新设计车站标识是为了让视力受限的长者安全通行，主句过去时 redesigned 搭配 so that + could navigate 构成时态呼应严谨的目的状语从句。",
                        )
                    ],
                },
            },
            {
                "drillId": "g11_s3_d9",
                "tierLabel": "transform",
                "branchTag": "concession_focus",
                "errorTags": ["core:grammar_g11"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "让步状语从句引导词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "____ rural clinics often lack specialist surgeons, regional telemedicine networks now bridge critical diagnostic gaps.",
                    "answers": [["Although", "Though", "While"]],
                    "explanation": "前半句承认“乡村诊所缺少专科外科医生”，后半句无 but 转入主句核心突破“远程医疗弥补诊断缺口”，句首应填让步从属连词 Although / Though / While。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g11_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "concession_focus",
                "errorTags": ["core:concession_weight"],
                "drill": _spotter(
                    "在这句 22 词学术让步复句中，请穿透句首让步从句与后置介词短语，精准点选出【主句主语中心词】与【主句唯一谓语】：",
                    "Although desalination plants along arid coastlines consume substantial electricity, modern membrane filters substantially lower municipal freshwater shortages.",
                    ["filters", "lower"],
                    "Although...electricity 整段均为让步背景从句；主句核心主语中心词是 filters，唯一限定谓语是动词 lower（注意此处 lower 为及物动词“缓解/降低”）。",
                ),
            },
            {
                "drillId": "g11_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "cause_purpose_result",
                "errorTags": ["core:grammar_g11"],
                "drill": _spotter(
                    "在同时包含复合介词原因短语与目的状语从句的 23 词长句中，请点选出【主句主语中心词】与【主句谓语动词】：",
                    "Due to frequent autumn typhoons, coastal farmers reinforce greenhouse frames early so that fragile vegetable crops can withstand fierce gusts.",
                    ["farmers", "reinforce"],
                    "句首 Due to...typhoons 为介词原因状语，句尾 so that...gusts 为目的状语从句；独立主句核心骨架为 farmers + reinforce + frames。",
                ),
            },
            {
                "drillId": "g11_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "concession_focus",
                "errorTags": ["core:conjunction_double"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "尽管远程办公减少了日常通勤时间，但许多新员工仍然看重面对面的团队指导。（请用 Although 或 While 引导让步从句，严禁在主句前加 but）",
                    "scene": "职场与组织管理",
                    "keySkeleton": "Although / While remote work cuts daily commuting time, many new employees still value...",
                    "hintKeywords": ["Although", "remote work", "commuting", "employees", "value"],
                    "requiredPatterns": ["employees"],
                    "acceptableAnswers": [
                        "Although remote work reduces daily commuting time, many new employees still value face-to-face team mentoring.",
                        "While remote work cuts daily commuting time, many new employees still value in-person team guidance.",
                    ],
                    "naturalRef": "Although remote work reduces daily commuting time, many new employees still value face-to-face team mentoring.",
                    "formalRef": "While telecommuting curtails daily transit durations, numerous junior staff members continue to value in-person mentorship.",
                    "pitfallTip": "用了句首的 Although 或 While 后，逗号后面直接写主语 many new employees，绝对不能顺手加 but。",
                    "errorTag": "core:conjunction_double",
                },
            },
            {
                "drillId": "g11_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "real_conditional",
                "errorTags": ["core:clause_tense"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "只要城市持续扩建安全的自行车专用道，更多通勤者就会放弃短途私家车出行。（请用 As long as 引导条件从句并严格执行“主将从现”）",
                    "scene": "城市可持续交通",
                    "keySkeleton": "As long as cities keep expanding safe cycle lanes, more commuters will...",
                    "hintKeywords": ["As long as", "cycle lanes", "commuters", "will"],
                    "requiredPatterns": ["as long as", "will"],
                    "acceptableAnswers": [
                        "As long as cities continue to expand safe cycle lanes, more commuters will give up short car trips.",
                        "As long as cities keep expanding safe cycle lanes, more commuters will abandon short private car journeys.",
                    ],
                    "naturalRef": "As long as cities continue to expand safe cycle lanes, more commuters will give up short car trips.",
                    "formalRef": "As long as municipalities consistently expand protected cycling corridors, a growing share of commuters will forgo short-distance private vehicle journeys.",
                    "pitfallTip": "As long as 从句内必须用一般现在时（continue / keep / expand），把将来助动词 will 留给主句。",
                    "errorTag": "core:clause_tense",
                },
            },
            {
                "drillId": "g11_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "cause_purpose_result",
                "errorTags": ["core:grammar_g11"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "校方重新调整了校车路线，以便住得较远的学生能够准时安全到校。（请用 so that + could/can 引导目的状语从句，主句过去时考试写作首选 could）",
                    "scene": "校园公共服务",
                    "keySkeleton": "The school adjusted the bus routes so that students living farther away could...",
                    "hintKeywords": ["adjusted", "bus routes", "so that", "could", "on time"],
                    "requiredPatterns": ["so that"],
                    "acceptableAnswers": [
                        "The school adjusted the bus routes so that students living farther away could arrive safely and on time.",
                        "The school adjusted the bus routes so that distant students could arrive at school safely on time.",
                        "The school adjusted the bus routes so that students living farther away can arrive safely and on time.",
                    ],
                    "naturalRef": "The school adjusted the bus routes so that students living farther away could arrive safely and on time.",
                    "formalRef": "School authorities reconfigured shuttle routes so that pupils residing in outer districts could reach campus punctually and safely.",
                    "pitfallTip": "so that 表目的时连写不拆开；主句为过去时（adjusted），正式学术语体首选过去情态动词 could 保持时态呼应（若该目的或结果在当下依然持续有效，现代英语中也可见 can，但考试写作首选 could）。",
                    "errorTag": "core:grammar_g11",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g11_1",
                "cardType": "rule",
                "ruleTitleZh": "让步状从禁配 but 铁律与主句语义重心定位",
                "coreFormula": "Although / Though / Even though / While + 让步背景, 主句 S + V (严禁加 but；阅读立场恒在主句)",
                "pitfallSummaryZh": "切勿受中文“虽然……但是……”干扰在英文同一句内并排写 Although 与 but；做阅读理解时勿把让步从句误判为主旨。",
                "remediationRoute": {
                    "unitId": "G11",
                    "atomId": "atom:clinic:grammar_g11",
                    "stageIndex": 2,
                    "sliceId": "g11_sl1_concession",
                    "targetHash": "#/foundation/grammar?unit=G11&stage=2",
                    "labelZh": "回看 G11 让步禁 but 与主句语义重心切片",
                },
                "variants": [
                    make_variant(
                        "g11_dep1_v1",
                        "下列哪一句彻底避开了中式“虽然……但是”双连词病灶？",
                        "Though timber bridges look traditional, engineered laminated beams support heavy freight trucks.",
                        [
                            (
                                "Though timber bridges look traditional, but engineered laminated beams support heavy freight trucks.",
                                "句首从属连词 Though 与逗号后的并列连词 but 正面相撞，导致全句缺少合法独立主句。",
                                "core:conjunction_double",
                            ),
                            (
                                "Despite timber bridges look traditional, engineered laminated beams easily support heavy freight trucks.",
                                "介词 Despite 后误接带限定谓语 look 的完整句子，应换为从属连词 Though 或改为名词短语。",
                                "core:prep_vs_conj",
                            ),
                            (
                                "Although timber bridges looking traditional, engineered laminated beams support heavy freight trucks safely.",
                                "Although 从句内部只有现在分词 looking 而无时态谓语动词，从句语法骨架残缺。",
                                "core:non_finite",
                            ),
                        ],
                        "Though 引导完整让步从句，逗号后直接由主语 engineered laminated beams 接唯一主句谓语 support，规范严整。",
                        example_sentence="Though timber bridges look traditional, engineered laminated beams support heavy freight trucks.",
                        example_zh="尽管木桥外观传统，工程胶合木梁仍能承载重型货运卡车。",
                    ),
                    make_variant(
                        "g11_dep1_v2",
                        "阅读句：'Even though early electric ferries had limited battery range, harbour operators rapidly adopted zero-emission vessels.' 该句的核心主张是？",
                        "港口运营方依然迅速普及并采用了零排放电动渡轮",
                        [
                            (
                                "电池续航过短导致港口运营方最终放弃了零排放电动渡轮计划",
                                "将 Even though 让步从句的早期局限反向夸大，直接推翻了主句 rapidly adopted 的明确事实。",
                                "core:concession_weight",
                            ),
                            (
                                "早期电动渡轮的电池续航能力已经全面超越传统柴油货运渡轮",
                                "与让步从句 had limited battery range 的字面陈述截然相反，属于典型反向篡改。",
                                "core:concession_weight",
                            ),
                            (
                                "港口运营方只有在政府全额补贴电池更换费用后才愿采购新渡轮",
                                "原句未提及政府电池补贴这一条件前提，属于典型的无中生有过度推断。",
                                "core:grammar_g11",
                            ),
                        ],
                        "Even though 从句只是先退一步交代历史短板，作者真正陈述的核心结果在主句 harbour operators rapidly adopted...。",
                        example_sentence="Even though early electric ferries had limited battery range, harbour operators rapidly adopted zero-emission vessels.",
                        example_zh="尽管早期电动渡轮电池续航有限，港口运营方仍迅速采用了零排放船只。",
                    ),
                    make_variant(
                        "g11_dep1_v3",
                        "要将两类群体的对称反差合为一句：“年轻读者偏爱电子书，而年长群体仍钟情纸质书”，下列哪项连接最地道？",
                        "Younger readers prefer electronic editions, whereas older residents still favour printed books.",
                        [
                            (
                                "Whereas younger readers prefer electronic editions, but older residents still favour printed books.",
                                "句首已用从属对比连词 Whereas，逗号后又叠用并列连词 but，构成冗余双连词语法错误。",
                                "core:conjunction_double",
                            ),
                            (
                                "Younger readers prefer electronic editions, despite older residents still favour printed books today.",
                                "介词 despite 后不能直接引导带谓语动词 favour 的完整句子，词性边界错误。",
                                "core:prep_vs_conj",
                            ),
                            (
                                "Younger readers prefer electronic editions, unless older residents still favour printed books at home.",
                                "unless 表“除非”的条件假设关系，误置入平行群体偏好对比中造成语义荒谬。",
                                "core:conditional_logic",
                            ),
                        ],
                        "whereas 专用于对称揭示两个平行主体之间的鲜明反差，逗号连接前后两个完整主谓分句紧凑优雅。",
                        example_sentence="Younger readers prefer electronic editions, whereas older residents still favour printed books.",
                        example_zh="年轻读者偏爱电子版本，而年长居民仍然青睐纸质书籍。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g11_2",
                "cardType": "rule",
                "ruleTitleZh": "条件句“主将从现”与原因/目的/结果边界",
                "coreFormula": "If/Unless/As long as + 一般现在时, 主句 will/can + V  |  because + 句子 vs due to/because of + NP",
                "pitfallSummaryZh": "严禁在真实条件从句中写 will，严禁在复合介词 because of / due to 后接完整主谓句。",
                "remediationRoute": {
                    "unitId": "G11",
                    "atomId": "atom:clinic:grammar_g11",
                    "stageIndex": 2,
                    "sliceId": "g11_sl2_conditional",
                    "targetHash": "#/foundation/grammar?unit=G11&stage=2",
                    "labelZh": "回看 G11 条件句主将从现与原因目的边界切片",
                },
                "variants": [
                    make_variant(
                        "g11_dep2_v1",
                        "下列哪一句严格遵守了真实条件句“主将从现”的时态铁律？",
                        "As long as public museums keep admission free, low-income families will visit exhibitions regularly.",
                        [
                            (
                                "As long as public museums will keep admission free, low-income families will visit exhibitions regularly.",
                                "条件从句 As long as 内误加将来助动词 will，违反从句用一般现在时表前提的规则。",
                                "core:clause_tense",
                            ),
                            (
                                "Unless public museums keep admission free, low-income families will visit exhibitions far more frequently.",
                                "Unless 表“除非免费否则……”，后接肯定结果“更频繁参观”造成免费与参观率逻辑反转。",
                                "core:conditional_logic",
                            ),
                            (
                                "Provided that public museums keeping admission free, low-income families will visit exhibitions regularly.",
                                "Provided that 从句缺少带时态的限定谓语，单靠分词 keeping 无法闭合从句语法结构。",
                                "core:non_finite",
                            ),
                        ],
                        "As long as 条件从句用一般现在时 keep 标定前提，主句用 will visit 推演未来积极效应，时态与逻辑完全契合。",
                        example_sentence="As long as public museums keep admission free, low-income families will visit exhibitions regularly.",
                        example_zh="只要公共博物馆保持免费开放，低收入家庭就会定期参观展览。",
                    ),
                    make_variant(
                        "g11_dep2_v2",
                        "选择原因表达词性边界完全正确的一项：",
                        "Several regional flights were diverted owing to severe crosswinds near the coastal runway.",
                        [
                            (
                                "Several regional flights were diverted because severe crosswinds near the coastal runway.",
                                "severe crosswinds... 只是无谓语的名词短语，不能直接置于从属连词 because 之后。",
                                "core:prep_vs_conj",
                            ),
                            (
                                "Several regional flights were diverted due to crosswinds intensified near the coastal runway.",
                                "crosswinds intensified... 含有过去式谓语动词 intensified，完整分句前不可用复合介词 due to。",
                                "core:prep_vs_conj",
                            ),
                            (
                                "Because of crosswinds intensified abruptly, several regional flights were diverted to inland airports.",
                                "复合介词 Because of 后接了带谓语 intensified 的完整句子，应删去 of 还原为连词 Because。",
                                "core:prep_vs_conj",
                            ),
                        ],
                        "复合介词 owing to 后精准搭配纯名词短语 severe crosswinds near the coastal runway，词性边界零越位。",
                        example_sentence="Several regional flights were diverted owing to severe crosswinds near the coastal runway.",
                        example_zh="由于沿海跑道附近的强烈侧风，数趟支线航班被迫备降他处。",
                    ),
                    make_variant(
                        "g11_dep2_v3",
                        "区分目的与结果：哪一句正确使用了 so...that 或 so that？",
                        "The archive digitised fragile manuscripts so that overseas historians could consult them online.",
                        [
                            (
                                "The manuscripts were such fragile that curators banned flash photography in the reading room.",
                                "fragile 是单独形容词且后面无名词中心词，表达“如此脆弱以至于”须用 so fragile that 而非 such。",
                                "core:result_clause",
                            ),
                            (
                                "The archive digitised fragile manuscripts so as overseas historians could consult them online.",
                                "so as to 后面只能接动词不定式原形，接完整主谓从句 overseas historians could... 必须用 so that。",
                                "core:grammar_g11",
                            ),
                            (
                                "It was so rare manuscript collection that curators locked the vault under constant humidity control.",
                                "可数单数名词短语 a rare manuscript collection 前应搭配 such a...that，或写成 so rare a collection that。",
                                "core:result_clause",
                            ),
                        ],
                        "数字化手稿的主观目的是让海外学者能在线查阅，so that 接情态动词 could consult 准确闭合目的状语从句。",
                        example_sentence="The archive digitised fragile manuscripts so that overseas historians could consult them online.",
                        example_zh="档案馆将脆弱手稿数字化，以便海外历史学者能够在线查阅。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊强化让步与条件造句",
            "descriptionZh": "在真实生活与学术场景汉译英中巩固让步禁 but、主将从现与目的状从肌肉记忆。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Course — G11"),
}


# =============================================================================
# Unit G12 — 比较结构、倍数差距与程度修饰
# =============================================================================

UNIT_G12: Dict[str, Any] = {
    "unitId": "G12",
    "atomId": "atom:clinic:grammar_g12",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 12,
    "code": "G12",
    "titleZh": "比较结构、倍数差距与程度修饰",
    "subtitleZh": "打通阅读比较陷阱与图表写作：程度副词修饰比较级、倍数差额公式与 that/those of 比较对象严格对等",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么“伦敦的学费比曼彻斯特高得多”写成 The tuition fee in London is very higher than Manchester 会连踩两处语法红线？",
        "scenarioContextZh": "中文日常口语习惯省略后半边的“的学费”，还爱用“很/非常”直接配“更高”；但在英文学术与图表写作里，程度词选错和比较对象错位是阅卷官一眼秒抓的硬伤。",
        "contrastivePair": {
            "wrongSentence": "The annual tuition fee in London is very higher than Manchester.",
            "wrongNoteZh": "同时犯下两大硬伤：原级副词 very 不能修饰比较级 higher；单数“学费 fee”更不能直接与一座“城市 Manchester”画比较号。",
            "rightSentence": "The annual tuition fee in London is considerably higher than that in Manchester.",
            "rightNoteZh": "用差级程度副词 considerably 修饰 higher，并用单数代词 that 精准指代 the annual tuition fee，天平两端严格对等。",
            "highlights": [
                {"text": "The annual tuition fee", "role": "subject", "label": "比较本体 S"},
                {"text": "is", "role": "verb", "label": "系动词 V"},
                {"text": "considerably higher", "role": "modifier", "label": "程度+比较级"},
                {"text": "that", "role": "object", "label": "单数对等代词"},
            ],
            "speakRightText": "The annual tuition fee in London is considerably higher than that in Manchester.",
        },
        "cognitiveInsightZh": "写任何比较句前先过两道安检：第一，修饰“更……”只能派 far / much / considerably / slightly（绝不用 very 或 more 叠双比较级）；第二，than 后面的靶标必须和主语中心词同属一类事物，单数/不可数用 that，复数用 those。",
        "entryQuickCheck": make_quick_check(
            "g12_s1_qc",
            "下列哪一句在“比较级程度修饰”与“比较对象对等”两个维度上都做到了无懈可击？",
            "Winter heating costs in northern cities are substantially higher than those in coastal towns.",
            [
                (
                    "Winter heating costs in northern cities are very higher than coastal towns during January.",
                    "连犯两错：原级副词 very 不可修饰比较级 higher，且复数费用 costs 不能直接与城镇 towns 错位比较。",
                    "core:comparative_degree",
                ),
                (
                    "Winter heating costs in northern cities are substantially higher than that in coastal towns.",
                    "比较本体 heating costs 为复数名词，后方替代词误用单数 that，违反代词单复数一致铁律。",
                    "core:comparative_target",
                ),
                (
                    "Winter heating costs in northern cities are more higher than those in southern coastal towns.",
                    "higher 本身已是规则比较级形态，前面再加 more 构成典型双重比较级语法病灶。",
                    "core:comparative_degree",
                ),
            ],
            "substantially 合法量化比较级幅度，复数代词 those 精准替代复数名词 costs，比较维度与单复数完全对等。",
            speak_text="Winter heating costs in northern cities are substantially higher than those in coastal towns.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g12_sl1_degree_comp",
                "branchTag": "equative_comparative",
                "badge": "机制切片 1",
                "headlineZh": "同级与差级修饰铁律：as + 原级 + as，差级严禁 very 与双重比较",
                "explanationZh": "同级比较 as...as / not so(as)...as 中间只能放形容词或副词“原级”；差级比较级前表幅度大用 far / much / considerably / significantly，表幅度小用 slightly / marginally；双比较递进句式“越……越……”固定为 The + 比较级 + S + V, the + 比较级 + S + V。",
                "formulaText": "as + 原级 + as  |  far / considerably / slightly + 比较级 + than  |  The + 比较级..., the + 比较级...",
                "contrastivePair": {
                    "wrongSentence": "High-speed rail journeys are very more punctual than short-haul domestic flights.",
                    "wrongNoteZh": "very 只能修饰原级形容词，直接顶在多音节比较级 more punctual 前面属于高频中式搭配错误。",
                    "rightSentence": "High-speed rail journeys are far more punctual than short-haul domestic flights.",
                    "rightNoteZh": "用差级程度词 far（或 considerably）修饰比较级 more punctual，语感地道且学术分寸精准。",
                    "highlights": [
                        {"text": "High-speed rail journeys", "role": "subject", "label": "比较主体 A"},
                        {"text": "are", "role": "verb", "label": "系动词 V"},
                        {"text": "far more punctual", "role": "modifier", "label": "差级程度+比较级"},
                        {"text": "short-haul domestic flights", "role": "object", "label": "对等主体 B"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g12_s2_qc1",
                    "哪一句正确使用了“越……越……”递进比较或差级修饰结构？",
                    "The earlier municipalities modernise water pipes, the lower their annual leakage rates become.",
                    [
                        (
                            "More early municipalities modernise water pipes, more low their annual leakage rates become.",
                            "漏掉双比较句式强制要求的定冠词 The，且 early 与 low 的比较级形态错写成了 more early / more low。",
                            "core:comparative_degree",
                        ),
                        (
                            "Modernised water pipes remain as fewer prone to winter bursts as newly cast steel conduits.",
                            "as...as 同级比较框架内部只能填入形容词原级，误塞比较级 fewer 造成结构冲突。",
                            "core:comparative_degree",
                        ),
                        (
                            "Upgraded composite pipes are quite more durable than ageing cast-iron water mains underground.",
                            "quite 除固定搭配 quite better 罕用外一般不修饰比较级，学术写作表显著差距应换用 considerably 或 far。",
                            "core:comparative_degree",
                        ),
                    ],
                    "The earlier..., the lower... 严格遵循『The + 比较级 + 主谓, the + 比较级 + 主谓』递进公式，紧凑有力。",
                ),
            },
            {
                "sliceId": "g12_sl2_multipliers",
                "branchTag": "multipliers_margins",
                "badge": "机制切片 2",
                "headlineZh": "倍数与差额量化公式：倍数词永远站最前，精准衔接阅读陷阱与图表写作",
                "explanationZh": "英文表达倍数差距时，倍数词（twice / three times / fourfold）必须放在整个 as...as 或比较级短语的“最前端”（绝不能写 *as twice much as）；表达具体百分点或数额领先差距时，用 higher/greater than... by a margin of + 数值，或在阅读中警惕“相差 20%”与“是其三倍”的偷换陷阱。",
                "formulaText": "倍数词 (twice / three times) + as + 原级 (+ N) + as  |  three times + 比较级 + than  |  exceed B by a margin of X",
                "contrastivePair": {
                    "wrongSentence": "Industrial desalination consumes as nearly three times much electricity as river filtration.",
                    "wrongNoteZh": "把倍数词 three times 塞进了第一个 as 之后，造成中式语序错乱。",
                    "rightSentence": "Industrial desalination consumes nearly three times as much electricity as river filtration.",
                    "rightNoteZh": "修饰语加倍数词 nearly three times 整体前置，紧接不可数同级框 as much electricity as，语序无可挑剔。",
                    "highlights": [
                        {"text": "Industrial desalination", "role": "subject", "label": "主语 S"},
                        {"text": "consumes", "role": "verb", "label": "谓语 V"},
                        {"text": "nearly three times", "role": "signal", "label": "前置倍数词"},
                        {"text": "as much electricity as", "role": "modifier", "label": "同级量化框"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g12_s2_qc2",
                    "Task 1 图表显示：2024 年货运铁路运量（600 万吨）是内河驳船运量（300 万吨）的整整两倍。哪句描述完全准确？",
                    "Rail freight volume was twice as high as river barge tonnage in 2024.",
                    [
                        (
                            "Rail freight volume was as twice high as river barge tonnage across the region in 2024.",
                            "倍数词 twice 必须位于第一个 as 之前，写成 as twice high as 属于典型语序颠倒错误。",
                            "core:multiplier_order",
                        ),
                        (
                            "Rail freight volume was twice as many as river barge tonnage across the region in 2024.",
                            "volume（运量）为不可数抽象概念，形容高低大小应配 as high/large/much as，不能配修饰可数复数的 many。",
                            "core:comparative_degree",
                        ),
                        (
                            "Rail freight volume exceeded river barge tonnage by a margin of twice times during 2024.",
                            "英文没有 twice times 这种重叠词，且 by a margin of 后应接具体差额（如 three million tonnes）而非倍数。",
                            "core:multiplier_order",
                        ),
                    ],
                    "倍数词 twice 置于 as high as 最前端，且 rail freight volume 与 river barge tonnage 同为运量指标，对等严密。",
                ),
            },
            {
                "sliceId": "g12_sl3_parallel_target",
                "branchTag": "parallel_targets",
                "badge": "机制切片 3",
                "headlineZh": "比较对象对等天平：that of 顶替单数/不可数属性，those of 顶替复数属性",
                "explanationZh": "当主语是“A 地的人口 / 排放量 / 失业率”（单数或不可数名词）时，than 后面必须写 that of B（或 that in B）；当主语是“A 校的录取标准 / 实验室的样本”（复数名词）时，than 后面必须写 those of B（或 those in B），绝不能直接把属性与地点/机构硬比。",
                "formulaText": "The + 单数/不可数 N + of A + V + 比较级 + than + that of B  |  复数 Ns + of A ... than + those of B",
                "contrastivePair": {
                    "wrongSentence": "Safety standards in commercial aviation are far stricter than regional ferry lines.",
                    "wrongNoteZh": "把“安全标准 standards”直接和“轮渡公司 ferry lines”作比较，范畴错位。",
                    "rightSentence": "Safety standards in commercial aviation are far stricter than those in regional ferry lines.",
                    "rightNoteZh": "复数代词 those 精准复指复数主语中心词 safety standards，使航空业与轮渡业的标准站在同一天平上。",
                    "highlights": [
                        {"text": "Safety standards", "role": "subject", "label": "复数比较本体"},
                        {"text": "are", "role": "verb", "label": "系动词 V"},
                        {"text": "far stricter", "role": "modifier", "label": "程度+比较级"},
                        {"text": "those", "role": "object", "label": "复数对等代词"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g12_s2_qc3",
                    "请选择比较对象完全对等、代词单复数零差错的一项：",
                    "Per capita water consumption in arid provinces is markedly lower than that in humid river basins.",
                    [
                        (
                            "Per capita water consumption in arid provinces is markedly lower than humid river basins.",
                            "漏掉替代词 that in，变成拿“人均耗水量”直接与“湿润流域”做跨维度错位比较。",
                            "core:comparative_target",
                        ),
                        (
                            "Per capita water consumption in arid provinces is markedly lower than those in humid river basins.",
                            "主语中心词 water consumption 为不可数名词，替代词必须用单数 that 而不能用复数 those。",
                            "core:comparative_target",
                        ),
                        (
                            "Per capita water consumption in arid provinces is markedly lower than it in humid river basins.",
                            "人称代词 it 指代“同一个具体个体”，而在比较句中指代“同类但属另一地区的耗水量”必须用指示代词 that。",
                            "core:comparative_target",
                        ),
                    ],
                    "不可数中心词 water consumption 在 than 后由单数指示代词 that 接力指代，既避免名词重复又保持比较维度严整。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g12_s3_d1",
                "tierLabel": "locate",
                "branchTag": "parallel_targets",
                "errorTags": ["core:comparative_target"],
                "drill": _spotter(
                    "请同时点选出该比较句中的【比较本体主语中心词】与在 than 后承接同类属性的【对等指示代词】：",
                    "Household recycling participation in Nordic capitals remains considerably higher than that in sprawling suburban counties.",
                    ["participation", "that"],
                    "不可数主语中心词 participation 由 than 后的单数指示代词 that 精准承接，构成两地参与率的对等比较。",
                ),
            },
            {
                "drillId": "g12_s3_d2",
                "tierLabel": "locate",
                "branchTag": "multipliers_margins",
                "errorTags": ["core:multiplier_order"],
                "drill": _spotter(
                    "在倍数比较学术句中，请点选出全句的【主语中心词】与【唯一限定谓语动词】：",
                    "Modern offshore wind turbines generate nearly four times as much electricity as early onshore prototypes.",
                    ["turbines", "generate"],
                    "主语中心词为 turbines，唯一谓语动词为 generate；nearly four times 整体置于 as much electricity as 之前。",
                ),
            },
            {
                "drillId": "g12_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "equative_comparative",
                "errorTags": ["core:comparative_degree"],
                "drill": make_spot_and_fix_choice(
                    "g12_s3_d3_spot",
                    "与传统燃油公交相比，新一代轻轨列车的运行噪音要低得多。",
                    [
                        "Compared with diesel buses,",
                        "modern light-rail trams",
                        "operate at",
                        "very lower noise levels",
                        "along residential avenues.",
                    ],
                    3,
                    "much lower noise levels",
                    [
                        (
                            "more lower noise levels",
                            "lower 本身已是比较级，再叠用 more 属于典型的双重比较级语法错误。",
                            "core:comparative_degree",
                        ),
                        (
                            "so lower noise levels",
                            "不带 that 结果从句时，副词 so 不能用来修饰比较级 lower 表幅度。",
                            "core:comparative_degree",
                        ),
                        (
                            "too lower noise levels",
                            "副词 too 只能修饰形容词或副词原级（too low），不能直接修饰比较级 lower。",
                            "core:comparative_degree",
                        ),
                    ],
                    "Compared with diesel buses, modern light-rail trams operate at much lower noise levels along residential avenues.",
                    "修饰比较级 lower 表示“低得多”，须用 much / far / considerably 等差级程度副词，严禁用原级副词 very。",
                    grammar_hint="检查修饰比较级形容词的程度副词是否误用了只能修饰原级的词。",
                    error_tag="core:comparative_degree",
                ),
            },
            {
                "drillId": "g12_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "multipliers_margins",
                "errorTags": ["core:multiplier_order"],
                "drill": make_spot_and_fix_choice(
                    "g12_s3_d4_spot",
                    "2023 年该港口集装箱吞吐量几乎是十年前的三倍。",
                    [
                        "Container throughput at the port",
                        "in 2023 was",
                        "as almost three times high as",
                        "the figure recorded",
                        "a decade earlier.",
                    ],
                    2,
                    "almost three times as high as",
                    [
                        (
                            "almost three times higher as",
                            "用了比较级 higher 后，后半段比较连词必须配 than 而不能混搭同级比较的 as。",
                            "core:comparative_degree",
                        ),
                        (
                            "as high almost three times as",
                            "把倍数短语夹在形容词原级与第二个 as 之间，严重违背英文倍数前置语序规则。",
                            "core:multiplier_order",
                        ),
                        (
                            "three times as higher as",
                            "as...as 同级框架中间必须放形容词原级 high，塞入比较级 higher 造成结构冲突。",
                            "core:comparative_degree",
                        ),
                    ],
                    "Container throughput at the port in 2023 was almost three times as high as the figure recorded a decade earlier.",
                    "近似副词 + 倍数词（almost three times）必须整体排在第一个 as 之前，后接『as + 原级 high + as』。",
                    grammar_hint="回忆倍数词在同级比较框架中的固定站位：它应该站在第一个比较引导词前面还是后面？",
                    error_tag="core:multiplier_order",
                ),
            },
            {
                "drillId": "g12_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "parallel_targets",
                "errorTags": ["core:comparative_target"],
                "drill": {
                    "kind": "spot_and_fix",
                    "zhIntent": "一线大都市的托育费用明显高于中小城市。",
                    "segments": [
                        "Childcare expenses",
                        "in major metropolises",
                        "are noticeably steeper",
                        "than provincial towns.",
                    ],
                    "flawedSegmentIndex": 3,
                    "grammarHint": "主语中心词是复数名词“托育费用”，检查比较连词后面是否漏掉了复数对等指代词与地点介词。",
                    "fixMode": "input",
                    "acceptedFixes": ["than those in provincial towns.", "than those of provincial towns."],
                    "correctedFullSentence": "Childcare expenses in major metropolises are noticeably steeper than those in provincial towns.",
                    "explanationZh": "复数主语 Childcare expenses 不能直接与城镇比较，须补齐复数替代代词 those in provincial towns。",
                    "errorTag": "core:comparative_target",
                },
            },
            {
                "drillId": "g12_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "equative_comparative",
                "errorTags": ["core:comparative_degree"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "微小差距比较级修饰精准选词",
                    "questions": [
                        make_mcq_question(
                            "g12_s3_d6_q1",
                            "Survey results show that satisfaction scores for hybrid courses were ____ higher than the benchmark for purely online modules, rising from 78% to 80%.",
                            "marginally",
                            [
                                (
                                    "extremely",
                                    "原级程度副词 extremely 不能直接修饰比较级 higher，且 78% 到 80% 仅微增而非剧增。",
                                    "core:comparative_degree",
                                ),
                                (
                                    "dramatically",
                                    "从 78% 到 80% 仅上升两个百分点，用表巨幅跃升的 dramatically 与客观数据严重失实。",
                                    "core:comparative_degree",
                                ),
                                (
                                    "very much more",
                                    "higher 已是单音节形容词比较级，前面叠加 more 造成双重比较级语法硬伤。",
                                    "core:comparative_degree",
                                ),
                            ],
                            "78% 到 80% 属于微幅领先，用 marginally（或 slightly）修饰比较级 higher 既合语法又精准忠于图表数据。",
                        )
                    ],
                },
            },
            {
                "drillId": "g12_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "multipliers_margins",
                "errorTags": ["core:multiplier_order"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "阅读与图表差额量化句辨析",
                    "questions": [
                        make_mcq_question(
                            "g12_s3_d7_q1",
                            "图表显示：太阳能新增装机为 45 GW，风电为 30 GW。下列哪项英文定量比较既符合语法又忠实于差额与倍数关系？",
                            "Newly installed solar capacity exceeded wind additions by a margin of 15 gigawatts.",
                            [
                                (
                                    "Newly installed solar capacity was three times as large as wind additions that year.",
                                    "45 GW 除以 30 GW 仅为 1.5 倍而非 3 倍，属于雅思阅读与写作最典型的倍数换算失真。",
                                    "core:multiplier_order",
                                ),
                                (
                                    "Newly installed solar capacity was as 1.5 times large as wind additions during that year.",
                                    "把倍数 1.5 times 错塞到第一个 as 后面，违背英文倍数词前置的刚性语序。",
                                    "core:multiplier_order",
                                ),
                                (
                                    "Newly installed solar capacity exceeded than wind additions by 15 gigawatts in total.",
                                    "及物动词 exceed 本身已含“超过……”，直接带宾语 wind additions，绝不能多加比较连词 than。",
                                    "core:verb_valency",
                                ),
                            ],
                            "及物动词 exceeded 直接跟比较对象 wind additions，再以 by a margin of 15 gigawatts 点明净领先差额（45 - 30 = 15），准确严谨。",
                        )
                    ],
                },
            },
            {
                "drillId": "g12_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "parallel_targets",
                "errorTags": ["core:comparative_target"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单复数比较替代词 that vs those 辨析",
                    "questions": [
                        make_mcq_question(
                            "g12_s3_d8_q1",
                            "The biodiversity index recorded in restored peatlands proved considerably richer than ____ documented in drained farmland.",
                            "that",
                            [
                                (
                                    "those",
                                    "主语中心词为单数名词 the biodiversity index，替代词若用复数 those 会造成单复数失配。",
                                    "core:comparative_target",
                                ),
                                (
                                    "which",
                                    "关系代词 which 用于引导从句，此处后接过去分词短语 documented in...，需要的是指示代词而非关系词。",
                                    "core:grammar_g12",
                                ),
                                (
                                    "what",
                                    "what 相当于 the thing that 且必须引导带限定谓语的名词性从句，不能接过去分词短语充当比较替代词。",
                                    "core:grammar_g12",
                                ),
                            ],
                            "单数核心名词 the biodiversity index 在比较连词 than 后须用单数指示代词 that 指代，再接过去分词后置修饰。",
                        )
                    ],
                },
            },
            {
                "drillId": "g12_s3_d9",
                "tierLabel": "transform",
                "branchTag": "parallel_targets",
                "errorTags": ["core:comparative_target"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "复数比较对象对等代词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Graduate employment rates at polytechnic institutes are now comparable to ____ of traditional research universities.",
                    "answers": [["those"]],
                    "explanation": "主语中心词 employment rates 为复数名词，与后方介词短语 of traditional research universities 构成对等比较时，唯一正确的复数替代代词是 those。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g12_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "multipliers_margins",
                "errorTags": ["core:multiplier_order"],
                "drill": _spotter(
                    "在这句 23 词图表分析长句中，请剥离前置时间状语与后方倍数同级结构，点选出全句的【主语中心词】与【唯一限定谓语】：",
                    "Between 2015 and 2024, municipal solar installations generated nearly three times as much clean power as older biomass plants across the province.",
                    ["installations", "generated"],
                    "剥离句首时间介词短语后，主语中心词为 installations，唯一过去式谓语为 generated，后接 three times as much...as 倍数宾语结构。",
                ),
            },
            {
                "drillId": "g12_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "parallel_targets",
                "errorTags": ["core:comparative_target"],
                "drill": _spotter(
                    "在这句 24 词学术比较句中，请同时点选出【复数主语中心词】与在 than 后实现严格对等的【复数替代代词】：",
                    "Air quality benchmarks enforced in densely populated port districts remain substantially stricter than those applied across inland agricultural counties during winter.",
                    ["benchmarks", "those"],
                    "复数主语中心词 benchmarks（后接过去分词短语 enforced in...）由 than 后的复数指示代词 those（后接 applied across...）精准对等承接。",
                ),
            },
            {
                "drillId": "g12_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "equative_comparative",
                "errorTags": ["core:comparative_degree"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "在城市群之间出行时，城际高铁远比短途航班更加准时可靠。（请用 far 或 considerably 修饰比较级，严禁用 very）",
                    "scene": "城际交通与基础设施",
                    "keySkeleton": "Intercity high-speed trains are far / considerably more punctual and reliable than short-haul flights...",
                    "hintKeywords": ["high-speed trains", "far more", "punctual", "short-haul flights"],
                    "requiredPatterns": ["more", "than"],
                    "acceptableAnswers": [
                        "Intercity high-speed trains are far more punctual and reliable than short-haul flights between urban clusters.",
                        "High-speed rail is considerably more punctual and reliable than short-haul flights between metropolitan areas.",
                    ],
                    "naturalRef": "Intercity high-speed trains are far more punctual and reliable than short-haul flights between urban clusters.",
                    "formalRef": "Intercity high-speed rail services prove considerably more punctual and dependable than short-haul aviation across metropolitan corridors.",
                    "pitfallTip": "修饰比较级 more punctual 时必须用 far / much / considerably，千万不可写成 very more punctual。",
                    "errorTag": "core:comparative_degree",
                },
            },
            {
                "drillId": "g12_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "multipliers_margins",
                "errorTags": ["core:multiplier_order"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "滴灌系统消耗的淡水不到传统漫灌方式的一半，而作物产量却高出两倍。（请用 twice as ... as 或 twice / half 倍数比较结构表达：新型节能路灯的寿命是老式灯具的两倍）",
                    "scene": "市政节能改造图表",
                    "keySkeleton": "New energy-saving streetlights last twice as long as traditional lamps.",
                    "hintKeywords": ["streetlights", "twice as", "traditional"],
                    "requiredPatterns": ["twice"],
                    "acceptableAnswers": [
                        "New energy-saving streetlights last twice as long as traditional lamps.",
                        "Modern LED streetlights have a lifespan twice as long as that of older lamps.",
                    ],
                    "naturalRef": "New energy-saving streetlights last twice as long as traditional lamps.",
                    "formalRef": "Modern energy-efficient streetlamps exhibit an operational lifespan twice as long as that of conventional fixtures.",
                    "pitfallTip": "倍数词 twice 必须放在第一个 as 之前（twice as long as），切忌语序倒装写成 as twice long as。",
                    "errorTag": "core:multiplier_order",
                },
            },
            {
                "drillId": "g12_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "parallel_targets",
                "errorTags": ["core:comparative_target"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "市中心医院的门诊预约等候时间明显长于社区诊所的等候时间。（请用 higher/longer than that in/of 保持单数比较对象严格对等）",
                    "scene": "公共医疗资源配置",
                    "keySkeleton": "The waiting time at downtown hospitals is noticeably longer than that at community clinics.",
                    "hintKeywords": ["waiting time", "longer than", "that", "community clinics"],
                    "requiredPatterns": ["than that"],
                    "acceptableAnswers": [
                        "The appointment waiting time at central hospitals is noticeably longer than that at community clinics.",
                        "The outpatient waiting time in city-centre hospitals is considerably longer than that in community clinics.",
                    ],
                    "naturalRef": "The outpatient waiting time in city-centre hospitals is noticeably longer than that in community clinics.",
                    "formalRef": "Outpatient consultation waiting duration within metropolitan hospitals remains substantially longer than that observed in neighbourhood clinics.",
                    "pitfallTip": "不能直接写 longer than community clinics；必须补上单数替代词 that（指代 waiting time）实现同类对等。",
                    "errorTag": "core:comparative_target",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g12_1",
                "cardType": "rule",
                "ruleTitleZh": "比较级程度修饰禁令与倍数词前置铁律",
                "coreFormula": "far / considerably / slightly + 比较级 + than (禁 very / 禁双比较)  |  倍数词 + as + 原级 + as",
                "pitfallSummaryZh": "严禁用原级副词 very 修饰比较级或叠加 more faster；倍数词 twice / three times 必须置于第一个 as 之前。",
                "remediationRoute": {
                    "unitId": "G12",
                    "atomId": "atom:clinic:grammar_g12",
                    "stageIndex": 2,
                    "sliceId": "g12_sl2_multipliers",
                    "targetHash": "#/foundation/grammar?unit=G12&stage=2",
                    "labelZh": "回看 G12 差级程度修饰与倍数前置公式切片",
                },
                "variants": [
                    make_variant(
                        "g12_dep1_v1",
                        "下列哪一句对比较级的程度修饰完全符合学术英语规范？",
                        "Subsurface drip irrigation proves considerably more efficient than open-channel flooding.",
                        [
                            (
                                "Subsurface drip irrigation proves very more efficient than open-channel flooding in summer.",
                                "原级副词 very 不能修饰比较级 more efficient，必须替换为 considerably / far / much。",
                                "core:comparative_degree",
                            ),
                            (
                                "Subsurface drip irrigation proves more cheaper to maintain than open-channel concrete canals.",
                                "cheaper 本身已是单音节形容词比较级，前面叠加 more 造成双重比较级语法硬伤。",
                                "core:comparative_degree",
                            ),
                            (
                                "Subsurface drip irrigation proves as more efficient as pressurized overhead sprinkler systems.",
                                "as...as 同级比较框架内只能放形容词原级 efficient，混入比较级 more efficient 结构错误。",
                                "core:comparative_degree",
                            ),
                        ],
                        "considerably 专职量化比较级领先幅度，配多音节比较级 more efficient + than 规范得体。",
                        example_sentence="Subsurface drip irrigation proves considerably more efficient than open-channel flooding.",
                        example_zh="地下滴灌被证实比明渠漫灌高效得多。",
                    ),
                    make_variant(
                        "g12_dep1_v2",
                        "表达“高速列车运送的旅客人数是支线客机的三倍”，哪一句倍数语序完全正确？",
                        "Express trains carried three times as many passengers as regional aircraft on that corridor.",
                        [
                            (
                                "Express trains carried as three times many passengers as regional aircraft on that corridor.",
                                "把倍数词 three times 误塞到第一个 as 后面，违背英文倍数词必须前置的铁律。",
                                "core:multiplier_order",
                            ),
                            (
                                "Express trains carried three times as much passengers as regional aircraft on that corridor.",
                                "passengers 为可数复数名词，同级比较量词必须用 as many passengers as 而不能用修饰不可数的 much。",
                                "core:comparative_degree",
                            ),
                            (
                                "Express trains carried three times more passengers as regional aircraft on that corridor.",
                                "使用比较级 more passengers 时，后面的连接词必须用 than 而不能混搭 as。",
                                "core:comparative_degree",
                            ),
                        ],
                        "倍数词 three times 位于最前端，可数复数名词 passengers 准确搭配 as many...as，语序与量词双双合规。",
                        example_sentence="Express trains carried three times as many passengers as regional aircraft on that corridor.",
                        example_zh="在该走廊航线上，高速列车运送的旅客数量是支线客机的三倍。",
                    ),
                    make_variant(
                        "g12_dep1_v3",
                        "哪一句准确运用了双比较级递进结构（The + 比较级..., the + 比较级...）？",
                        "The more transparently agencies publish audit reports, the stronger public trust becomes.",
                        [
                            (
                                "More transparently agencies publish audit reports, stronger public trust becomes over time.",
                                "双比较递进句式的前后两个分句句首都必须带定冠词 The，漏掉冠词则无法构成合法从属关联。",
                                "core:comparative_degree",
                            ),
                            (
                                "The most transparently agencies publish audit reports, the strongest public trust becomes.",
                                "表达“越……就越……”的动态联动必须使用比较级 more / stronger，不能误用最高级 most / strongest。",
                                "core:comparative_degree",
                            ),
                            (
                                "The more transparently agencies publish audit reports, but the stronger public trust becomes.",
                                "The + 比较级, the + 比较级 本身已是主从关联整体，中间严禁插入并列转折连词 but。",
                                "core:conjunction_double",
                            ),
                        ],
                        "前半句 The more transparently + 主谓表条件递进，后半句 the stronger + 主系表呈现联动结果，工整严密。",
                        example_sentence="The more transparently agencies publish audit reports, the stronger public trust becomes.",
                        example_zh="机构公布审计报告越透明，公众信任度就越稳固。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g12_2",
                "cardType": "rule",
                "ruleTitleZh": "比较对象严格对等：that of 单数/不可数 vs those of 复数",
                "coreFormula": "单数/不可数属性 of A + 比较级 + than + that of/in B  |  复数属性 of A + 比较级 + than + those of/in B",
                "pitfallSummaryZh": "切勿把“某地的房价/能耗/标准”直接与“另一座城市/国家”画不等号；务必核对替代代词 that 与 those 的单复数。",
                "remediationRoute": {
                    "unitId": "G12",
                    "atomId": "atom:clinic:grammar_g12",
                    "stageIndex": 2,
                    "sliceId": "g12_sl3_parallel_target",
                    "targetHash": "#/foundation/grammar?unit=G12&stage=2",
                    "labelZh": "回看 G12 比较对象对等与 that/those 替代切片",
                },
                "variants": [
                    make_variant(
                        "g12_dep2_v1",
                        "下列哪一句彻底根治了“属性与地点错位比较”的顽疾？",
                        "Annual rainfall on the western peninsula is nearly twice as heavy as that on the eastern plain.",
                        [
                            (
                                "Annual rainfall on the western peninsula is nearly twice as heavy as the eastern plain.",
                                "漏掉替代词 that on，导致把“年降雨量 rainfall”直接与“东部平原 plain”做跨类别错位比较。",
                                "core:comparative_target",
                            ),
                            (
                                "Annual rainfall on the western peninsula is nearly twice as heavy as those on the eastern plain.",
                                "比较本体 annual rainfall 是不可数名词，替代代词必须用单数 that 而不能误用复数 those。",
                                "core:comparative_target",
                            ),
                            (
                                "Annual rainfall on the western peninsula is nearly twice as heavy than that on the eastern plain.",
                                "同级倍数结构 as heavy... 后面必须配对第二个 as，不能中途篡改为比较级连词 than。",
                                "core:comparative_degree",
                            ),
                        ],
                        "不可数名词 annual rainfall 由单数指示代词 that 对等接棒，使西部半岛降雨量与东部平原降雨量精准对齐。",
                        example_sentence="Annual rainfall on the western peninsula is nearly twice as heavy as that on the eastern plain.",
                        example_zh="西部半岛的年降雨量几乎是东部平原的两倍。",
                    ),
                    make_variant(
                        "g12_dep2_v2",
                        "当主语为复数短语 'Entry requirements for medical faculties' 时，后半句应如何闭合比较？",
                        "Entry requirements for medical faculties remain far more rigorous than those for general arts programmes.",
                        [
                            (
                                "Entry requirements for medical faculties remain far more rigorous than general arts programmes.",
                                "复数“录取要求 requirements”直接与“文科专业 programmes”相比，缺少对等代词支撑。",
                                "core:comparative_target",
                            ),
                            (
                                "Entry requirements for medical faculties remain far more rigorous than that for general arts programmes.",
                                "主语中心词 requirements 为复数，用单数代词 that 接应触发代词单复数不一致错误。",
                                "core:comparative_target",
                            ),
                            (
                                "Entry requirements for medical faculties remain far more rigorous than them for general arts programmes.",
                                "宾格人称代词 them 不能后接介词短语作同类名词指代，比较句替代复数名词只能用指示代词 those。",
                                "core:comparative_target",
                            ),
                        ],
                        "复数中心词 requirements 由复数指示代词 those 精准复指，介词 for 与前文 for medical faculties 对称呼应。",
                        example_sentence="Entry requirements for medical faculties remain far more rigorous than those for general arts programmes.",
                        example_zh="医学院系的录取要求依然远比普通文科课程严格得多。",
                    ),
                    make_variant(
                        "g12_dep2_v3",
                        "挑出比较结构与差额表达均无语法瑕疵的一项：",
                        "Broadband upload speeds in fibre-optic districts surpassed those in copper-wire suburbs by 80 megabits.",
                        [
                            (
                                "Broadband upload speeds in fibre-optic districts surpassed than copper-wire suburbs by 80 megabits.",
                                "surpassed 是及物动词不可加 than，且漏掉复数代词 those in 造成网速与郊区错位比较。",
                                "core:comparative_target",
                            ),
                            (
                                "Broadband upload speeds in fibre-optic districts were higher than that in copper-wire suburbs by far.",
                                "主语中心词 upload speeds 为复数名词，than 后误用单数替代词 that，单复数指代失配。",
                                "core:comparative_target",
                            ),
                            (
                                "Broadband upload speeds in fibre-optic districts were very faster than those in copper-wire suburbs.",
                                "虽然 those 指代正确，但前面误用原级副词 very 修饰比较级 faster，程度修饰违规。",
                                "core:comparative_degree",
                            ),
                        ],
                        "及物动词 surpassed 直接统领复数对等代词 those（指代 upload speeds），再由 by + 数值交代具体差额，紧凑地道。",
                        example_sentence="Broadband upload speeds in fibre-optic districts surpassed those in copper-wire suburbs by 80 megabits.",
                        example_zh="光纤街区的宽带上传速率比铜线郊区高出 80 兆比特。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊打磨比较与程度表达",
            "descriptionZh": "通过场景微造句强化比较级程度修饰、递进比较与对等指代肌肉记忆。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Course — G12"),
}


# =============================================================================
# Unit G13 — 学术情态推测梯度与虚拟假设语气 (High-Level Required: NO CAT Exemption)
# =============================================================================

UNIT_G13: Dict[str, Any] = {
    "unitId": "G13",
    "atomId": "atom:clinic:grammar_g13",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 13,
    "code": "G13",
    "titleZh": "学术情态推测梯度与虚拟假设语气",
    "subtitleZh": "破除绝对化武断表达，掌握阅读与大作文认识情态梯度、过去情态推测及现在/过去/建议三大虚拟语气",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["G12", "atom:clinic:spine_g12"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么大作文写 Remote work will definitely ruin teamwork 会被扣论证分，阅读题干一旦把原文 may 换成 must 又几乎必判 FALSE / NO？",
        "scenarioContextZh": "社科与自然科学现象极少存在 100% 绝对因果：母语学者靠认识情态词标定证据把握度，靠虚拟语气把“非真实推演”和“既定事实”彻底隔离。",
        "contrastivePair": {
            "wrongSentence": "Unregulated algorithmic feeds will definitely destroy critical reading habits among all teenagers.",
            "wrongNoteZh": "will definitely + all 把复杂社会现象说成零例外的绝对宿命，既暴露论证漏洞又极易被反例推翻。",
            "rightSentence": "Unregulated algorithmic feeds may erode sustained reading habits among adolescents.",
            "rightNoteZh": "用审慎认识情态词 may + erode 留出合理学术边界，论证客观克制、无懈可击。",
            "highlights": [
                {"text": "Unregulated algorithmic feeds", "role": "subject", "label": "主语 S"},
                {"text": "may erode", "role": "verb", "label": "审慎情态谓语 V"},
                {"text": "sustained reading habits", "role": "object", "label": "宾语 O"},
            ],
            "speakRightText": "Unregulated algorithmic feeds may erode sustained reading habits among adolescents.",
        },
        "cognitiveInsightZh": "把情态与虚拟看成一把“现实刻度尺”：客观趋势用 may / might / could / tend to 留余地；回溯过去可能性用 could/might have done；一旦脱离现实做反事实推演，动词时态立刻整体往过去退一格。",
        "entryQuickCheck": make_quick_check(
            "g13_s1_qc",
            "在探讨“城市绿地对居民心理健康的潜在积极作用”时，下列哪一句最符合雅思学术写作审慎严谨的认识情态规范？",
            "Accessible neighbourhood parks appear to alleviate chronic stress among office commuters.",
            [
                (
                    "Accessible neighbourhood parks will inevitably eliminate chronic stress for all commuters.",
                    "will inevitably + all commuters 把正向缓解作用夸大为绝对根除，违背学术议论文客观留余地的原则。",
                    "core:modal_hedging",
                ),
                (
                    "Accessible neighbourhood parks might alleviated chronic stress among office commuters daily.",
                    "情态动词 might 后面直接跟过去式/过去分词 alleviated 属于基础动词形态错误，应接动词原形。",
                    "core:modal_form",
                ),
                (
                    "Accessible neighbourhood parks must definitely eliminating all stress for city residents today.",
                    "情态动词 must 后误接现在分词 eliminating，且叠用 definitely + all 犯了双重绝对化大忌。",
                    "core:modal_hedging",
                ),
            ],
            "appear to alleviate 体现了经典的学术留余地表达（Hedging），既清晰亮出正向关联又不过度夸大因果确定性。",
            speak_text="Accessible neighbourhood parks appear to alleviate chronic stress among office commuters.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g13_sl1_hedging",
                "branchTag": "epistemic_hedging",
                "badge": "机制切片 1",
                "headlineZh": "认识情态推测梯度与过去回溯：打通阅读程度陷阱与大作文客观留白",
                "explanationZh": "现在与普遍趋势按把握度递进：might / could（弱可能）→ may / appear to / seem to（中度可能）→ tend to / be likely to（高频倾向）→ must / will inevitably（极高确定/武断红线，阅读 TFNG/YNNG 常把原文 may 偷换为 must/will 设 FALSE/NO 陷阱）。回溯已发生事件：could/might have done（过去可能造成）、must have done（过去必定已发生）、can't have done（过去绝无可能发生）vs should have done（过去本该做却未做的遗憾或批评）。",
                "formulaText": "现在留余地：may / might / could / tend to + V原形  |  过去推测：might/must/can't + have done  vs  过去复盘批评：should + have done",
                "contrastivePair": {
                    "wrongSentence": "Prolonged drought might caused the sudden collapse of that Bronze Age settlement.",
                    "wrongNoteZh": "对三千年前已结束历史事件做推测，情态动词 might 后不能直接拼过去式 caused。",
                    "rightSentence": "Prolonged drought might have caused the sudden collapse of that Bronze Age settlement.",
                    "rightNoteZh": "might + have caused 精准表达对过去历史成因的审慎学术假说，时态锚点与把握分寸俱佳。",
                    "highlights": [
                        {"text": "Prolonged drought", "role": "subject", "label": "主语 S"},
                        {"text": "might have caused", "role": "verb", "label": "过去或然推测谓语"},
                        {"text": "the sudden collapse", "role": "object", "label": "核心宾语 O"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g13_s2_qc1",
                    "审计报告批评：“管理层本应在上线新计费系统前先备份全部用户档案（实际没备份导致丢失）。”应选哪一句？",
                    "The IT directorate should have backed up all subscriber records before deploying the billing upgrade.",
                    [
                        (
                            "The IT directorate must have backed up all subscriber records before deploying the billing upgrade.",
                            "must have done 表示“根据证据断定过去肯定已经备份了”，与实际未备份遭批评的语境完全相反。",
                            "core:modal_past",
                        ),
                        (
                            "The IT directorate should backed up all subscriber records before deploying the new billing upgrade.",
                            "情态动词 should 后漏掉完成助动词原形 have，直接拼过去分词 backed 属于语法错构。",
                            "core:modal_form",
                        ),
                        (
                            "The IT directorate might back up all subscriber records before they deployed the billing upgrade.",
                            "might + 原形只能推测现在或将来，无法表达对过去失职行为的复盘追责。",
                            "core:modal_past",
                        ),
                    ],
                    "should have backed up 专用于表达“过去本应该做某事却实际上未履行”的复盘检讨与批评。",
                ),
            },
            {
                "sliceId": "g13_sl2_counterfactual",
                "branchTag": "counterfactual_if",
                "badge": "机制切片 2",
                "headlineZh": "非真实条件虚拟句“时态后退一格”：现在虚拟用过去，过去虚拟用 had done",
                "explanationZh": "当假设明显违背客观事实时，动词时态整体向过去退一格做标记：①与现在/普遍现状相反：If + 过去式（be 动词一律用 were）, 主句 would / could / might + 动词原形；②与过去既成事实相反：If + had done, 主句 would / could / might + have done。铁律：绝不在 If 条件从句内部重复塞入 would！",
                "formulaText": "现在反事实：If + S + V-ed/were, S + would/could + V  |  过去反事实：If + S + had done, S + would/could + have done",
                "contrastivePair": {
                    "wrongSentence": "If coastal planners would have preserved mangrove belts, storm surges had caused far less damage.",
                    "wrongNoteZh": "从句误塞 would have 而主句漏掉情态动词只写 had caused，把主从句虚拟标记彻底装反。",
                    "rightSentence": "If coastal planners had preserved mangrove belts, storm surges would have caused far less damage.",
                    "rightNoteZh": "与过去事实相反：If 从句用过去完成时 had preserved，主句配 would have caused，严丝合缝。",
                    "highlights": [
                        {"text": "If", "role": "signal", "label": "虚拟条件词"},
                        {"text": "had preserved", "role": "verb", "label": "从句过去完成时"},
                        {"text": "storm surges", "role": "subject", "label": "主句主语 S"},
                        {"text": "would have caused", "role": "verb", "label": "主句过去虚拟结果"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g13_s2_qc2",
                    "现状是“城郊铁路发车间隔太长，通勤者普遍开车上班”。若用现在虚拟语气假设“如果发车更密集，更多人就会把车留在家里”，应写？",
                    "If suburban trains ran more frequently, far more commuters would leave private cars at home.",
                    [
                        (
                            "If suburban trains would run more frequently, far more commuters would leave private cars at home.",
                            "在 If 虚拟条件从句内部误塞情态词 would，违背『从句用过去式退格、主句用 would』的分工铁律。",
                            "core:subjunctive_tense",
                        ),
                        (
                            "If suburban trains had run more frequently today, far more commuters will leave private cars at home.",
                            "前半句用过去虚拟 had run 却配 today，后半句主句又跳回真实将来时 will leave，时空与语气彻底撕裂。",
                            "core:subjunctive_tense",
                        ),
                        (
                            "If suburban trains run more frequently, far more commuters would have left private cars at home.",
                            "从句是一般现在时真实条件，主句却接过去虚拟结果 would have left，主从虚拟层级严重错配。",
                            "core:subjunctive_tense",
                        ),
                    ],
                    "针对当下常态做反事实推演：If 从句退一格用一般过去式 ran，主句配 would + 原形 leave，清晰传达虚拟假设。",
                ),
            },
            {
                "sliceId": "g13_sl3_mandative",
                "branchTag": "mandative_subjunctive",
                "badge": "机制切片 3",
                "headlineZh": "建议、要求与紧迫性虚拟（Mandative Subjunctive）：正式学术与考试语体首选 (should) + 动词原形",
                "explanationZh": "在建议/要求动词（recommend / propose / suggest / demand / insist / urge）以及紧迫性主系表（It is essential / vital / imperative / crucial that...）统领的名词性从句中，正式学术写作与考试语体首选『that + (should) + 动词原形』（如 urge that emissions (should) be curbed），不受主句过去时或从句第三人称单数主语影响！（注：英式非严格语体偶见陈述语气，但学术与考试写作统一首选 (should) + 原形；另 suggest 表“数据显示/暗示客观事实”时不用虚拟，正常随时态变形。）",
                "formulaText": "recommend / demand / It is essential + that + S + (should) + V原形 / be done",
                "contrastivePair": {
                    "wrongSentence": "The parliamentary inquiry recommended that the water authority publishes monthly lead-testing data.",
                    "wrongNoteZh": "在建议动词 recommended 后的 that 从句里误加第三人称单数 -es，忽略了建议虚拟原形规则。",
                    "rightSentence": "The parliamentary inquiry recommended that the water authority publish monthly lead-testing data.",
                    "rightNoteZh": "省略 should 后直接保留动词原形 publish，精准体现正式学术与政策建议文体的虚拟规范。",
                    "highlights": [
                        {"text": "recommended that", "role": "signal", "label": "建议虚拟触发器"},
                        {"text": "the water authority", "role": "subject", "label": "从句单数主语"},
                        {"text": "publish", "role": "verb", "label": "(should)+动词原形"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g13_s2_qc3",
                    "请选出建议与紧迫性虚拟语气（含主被动区分）完全规范的一项：",
                    "It is imperative that hazardous laboratory waste be neutralised before disposal.",
                    [
                        (
                            "It is imperative that hazardous laboratory waste is neutralising before routine municipal disposal.",
                            "紧迫性句式 It is imperative that 从句须用 (should) be done，且废弃物是“被中和”而非主动动作。",
                            "core:mandative_subjunctive",
                        ),
                        (
                            "Public health advisers insisted that every food factory maintains strict cold-chain logs last year.",
                            "insisted 表“坚决要求”时，that 从句谓语应使用虚拟原形 maintain（或 should maintain），不能加 -s。",
                            "core:mandative_subjunctive",
                        ),
                        (
                            "Recent satellite measurements suggest that Arctic sea ice melt faster during late September last decade.",
                            "此处 measurements suggest 表“实证测量数据表明客观事实”而非提出建议，不能滥用虚拟原形 melt。",
                            "core:mandative_subjunctive",
                        ),
                    ],
                    "It is imperative that 触发紧迫性虚拟，单数不可数主语 waste 与动词 neutralise 为被动关系，故用原形被动 be neutralised。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g13_s3_d1",
                "tierLabel": "locate",
                "branchTag": "epistemic_hedging",
                "errorTags": ["core:modal_hedging"],
                "drill": _spotter(
                    "在这句客观学术报告句中，请点选出宾语从句中体现审慎推测梯度的【情态助动词】及其紧接的【实义动词原形】：",
                    "Longitudinal nutrition studies indicate that ultra-processed snacks may disrupt adolescent sleep cycles.",
                    ["may", "disrupt"],
                    "indicate（数据表明）引出客观实证结论，从句使用认识情态词 may + 原形 disrupt 审慎界定潜在风险。",
                ),
            },
            {
                "drillId": "g13_s3_d2",
                "tierLabel": "locate",
                "branchTag": "counterfactual_if",
                "errorTags": ["core:subjunctive_tense"],
                "drill": _spotter(
                    "在与过去既成事实相反的虚拟条件句中，请点选出 If 从句中标志“时态退至过去完成”的两个【谓语构成词】：",
                    "If regional aviation regulators had enforced stricter maintenance audits, the fleet could have avoided costly groundings.",
                    ["had", "enforced"],
                    "与过去事实相反时，If 条件从句退至过去完成时 had enforced，主句对应使用 could have avoided。",
                ),
            },
            {
                "drillId": "g13_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "epistemic_hedging",
                "errorTags": ["core:modal_past"],
                "drill": make_spot_and_fix_choice(
                    "g13_s3_d3_spot",
                    "考古学家谨慎推测：持续数年的季风减弱可能促成了那座古代绿洲城邦的迁徙。",
                    [
                        "Archaeologists cautiously hypothesise",
                        "that weakened summer monsoons",
                        "could triggered",
                        "the gradual abandonment",
                        "of that oasis settlement.",
                    ],
                    2,
                    "could have triggered",
                    [
                        (
                            "will definitely trigger",
                            "针对早已结束的古代遗址成因做假说推演，不能用将来绝对断言 will definitely trigger。",
                            "core:modal_hedging",
                        ),
                        (
                            "must trigger",
                            "must + 原形只能对现在状态做高把握推断，既缺过去完成回溯标记又与 cautiously（谨慎假说）冲突。",
                            "core:modal_past",
                        ),
                        (
                            "should have triggered",
                            "should have done 表达“本该促成却没促成”的主观责备或遗憾，不用于客观科学历史溯因。",
                            "core:modal_past",
                        ),
                    ],
                    "Archaeologists cautiously hypothesise that weakened summer monsoons could have triggered the gradual abandonment of that oasis settlement.",
                    "对过去历史成因做或然性学术推演，须用情态动词 could / might + have + 过去分词 triggered。",
                    grammar_hint="情态动词后面不能直接跟过去式；同时思考对过去已发生历史事件做谨慎推测的完成体公式。",
                    error_tag="core:modal_past",
                ),
            },
            {
                "drillId": "g13_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "counterfactual_if",
                "errorTags": ["core:subjunctive_tense"],
                "drill": make_spot_and_fix_choice(
                    "g13_s3_d4_spot",
                    "如果上个月施工队提前加固了河堤，暴雨就不会淹没低洼仓库了。",
                    [
                        "If engineering crews",
                        "had reinforced the embankment",
                        "last month,",
                        "torrential rain",
                        "would not flood the warehouses.",
                    ],
                    4,
                    "would not have flooded the warehouses.",
                    [
                        (
                            "will not flood the warehouses.",
                            "If 从句已是过去完成虚拟 had reinforced（上月未加固），主句不能用真实将来时 will not flood。",
                            "core:subjunctive_tense",
                        ),
                        (
                            "had not flooded the warehouses.",
                            "过去虚拟句的主句必须包含情态动词 would / could / might + have done，不能裸用过去完成时。",
                            "core:subjunctive_tense",
                        ),
                        (
                            "would not flooded the warehouses.",
                            "情态动词 would not 后漏掉了完成助动词 have，直接接过去分词 flooded 违反助动词形态规则。",
                            "core:modal_form",
                        ),
                    ],
                    "If engineering crews had reinforced the embankment last month, torrential rain would not have flooded the warehouses.",
                    "全句均针对上个月已发生的过去事件做反事实复盘，主句必须与 had reinforced 对齐使用 would not have flooded。",
                    grammar_hint="观察从句的时间状语 last month 与过去完成时，检查主句结果是否漏掉了过去虚拟的完成体标记。",
                    error_tag="core:subjunctive_tense",
                ),
            },
            {
                "drillId": "g13_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "mandative_subjunctive",
                "errorTags": ["core:mandative_subjunctive"],
                "drill": {
                    "kind": "spot_and_fix",
                    "zhIntent": "独立评审专家组建议每所公立医院都设立专门的抗生素处方复核机制。",
                    "segments": [
                        "The independent review panel",
                        "recommended that",
                        "every public hospital",
                        "establishes",
                        "an antibiotic stewardship team.",
                    ],
                    "flawedSegmentIndex": 3,
                    "grammarHint": "观察主句谓语是表“正式建议”的触发动词，正式学术写作与考试语体中其统领的名词性从句谓语首选（可省情态词的）动词原形。",
                    "fixMode": "input",
                    "acceptedFixes": ["establish", "should establish"],
                    "correctedFullSentence": "The independent review panel recommended that every public hospital establish an antibiotic stewardship team.",
                    "explanationZh": "recommended that 触发建议虚拟语气，正式学术写作与考试语体首选 that + (should) + 动词原形，故单数主语 every public hospital 后填 establish 或 should establish。",
                    "errorTag": "core:mandative_subjunctive",
                },
            },
            {
                "drillId": "g13_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "epistemic_hedging",
                "errorTags": ["core:modal_hedging"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "阅读 YNNG 情态梯度匹配辨析",
                    "questions": [
                        make_mcq_question(
                            "g13_s3_d6_q1",
                            "阅读原文：'Carbon labelling on supermarket packaging could encourage certain price-insensitive shoppers to choose lower-emission foods.' 下列哪项改写忠实保留了原文认识情态分寸？",
                            "Emission labels might prompt a subset of consumers to select greener grocery options.",
                            [
                                (
                                    "Emission labels will inevitably compel all supermarket customers to abandon high-carbon foods.",
                                    "把弱可能 could 偷换为必然发生 will inevitably，并把部分顾客夸大为 all，属于典型程度篡改陷阱。",
                                    "core:modal_hedging",
                                ),
                                (
                                    "Supermarket chains should have introduced mandatory carbon labels several decades ago.",
                                    "原文仅讨论碳标签未来潜在引导效果，并未用 should have done 追责超市过去延迟推行。",
                                    "core:modal_past",
                                ),
                                (
                                    "Consumers must check carbon labels carefully before they are allowed to purchase groceries.",
                                    "将认识推测情态词 could 歪曲为强制义务情态词 must（必须查阅才准买），彻底偏离原意。",
                                    "core:modal_hedging",
                                ),
                            ],
                            "might prompt 与原文 could encourage 同属审慎或然推测梯度，a subset of consumers 亦精准对应 certain...shoppers。",
                        )
                    ],
                },
            },
            {
                "drillId": "g13_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "counterfactual_if",
                "errorTags": ["core:subjunctive_tense"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "现在虚拟条件句标准形态辨析",
                    "questions": [
                        make_mcq_question(
                            "g13_s3_d7_q1",
                            "If I ____ responsible for drafting the campus transport plan today, I would prioritise covered bicycle parking near lecture halls.",
                            "were",
                            [
                                (
                                    "would be",
                                    "虚拟条件从句 If 内部严禁直接塞入 would be，须用过去式退格形式 were。",
                                    "core:subjunctive_tense",
                                ),
                                (
                                    "have been",
                                    "现在完成时 have been 不能与主句 would prioritise 搭配构成与当下现状相反的虚拟条件句。",
                                    "core:subjunctive_tense",
                                ),
                                (
                                    "will be",
                                    "主句已是虚拟语气 would prioritise，从句若填真实将来时 will be 会造成真实与虚拟语气冲突。",
                                    "core:clause_tense",
                                ),
                            ],
                            "与当前事实相反的虚拟条件句中，be 动词在正式学术与考试语体下一律规范退格为 were（If I were...）。",
                        )
                    ],
                },
            },
            {
                "drillId": "g13_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "mandative_subjunctive",
                "errorTags": ["core:mandative_subjunctive"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "建议类动词与实证暗示动词的虚拟边界",
                    "questions": [
                        make_mcq_question(
                            "g13_s3_d8_q1",
                            "对比 suggest 的双重用法，下列哪一句在时态与虚拟语气选型上完全精准？",
                            "Ice-core records suggest that atmospheric methane rose sharply, so scientists urge that emissions be curbed.",
                            [
                                (
                                    "Ice-core records suggest that atmospheric methane rise sharply during the nineteenth century.",
                                    "冰芯记录 suggest 意为“客观证据表明”而非“提议”，描述十九世纪历史事实须用一般过去时 rose 而非虚拟原形。",
                                    "core:mandative_subjunctive",
                                ),
                                (
                                    "Ice-core records suggest that atmospheric methane rose sharply, so scientists urge that emissions curbed rapidly.",
                                    "后半句 emissions 与及物动词 curb 为被动关系，正式学术写作与考试语体首选 that + (should) + 动词原形（如 urge that emissions (should) be curbed），漏掉被动原形 be 导致从句语态与谓语残缺。",
                                    "core:mandative_subjunctive",
                                ),
                                (
                                    "Scientists suggested that the ministry allocates more funding to methane monitoring stations yesterday.",
                                    "科学家 suggested 表“提出政策建议”且带过去时间状语 yesterday，从句用现在时单数 allocates 造成时态冲突，正式学术语体首选 (should) allocate。",
                                    "core:mandative_subjunctive",
                                ),
                            ],
                            "前半句冰芯记录 suggest 表“实证表明”正常用过去时 rose；后半句 urge 表“敦促”，正式学术写作与考试语体首选 that + (should) + 动词原形（被动即 (should) be curbed）。",
                        )
                    ],
                },
            },
            {
                "drillId": "g13_s3_d9",
                "tierLabel": "transform",
                "branchTag": "counterfactual_if",
                "errorTags": ["core:subjunctive_tense"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "过去反事实虚拟条件助动词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "If the polar expedition ____ departed forty-eight hours earlier, the research vessel could have escaped the pack ice.",
                    "answers": [["had"]],
                    "explanation": "主句 could have escaped 明确标示“与过去既成事实相反”，因此 If 条件从句必须补齐过去完成时助动词 had（had departed）。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g13_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "epistemic_hedging",
                "errorTags": ["core:modal_hedging"],
                "drill": _spotter(
                    "在这句 24 词学术研究结论句中，请穿透前置介词短语与后置分词修饰，点选出主句的【主语中心词】与体现学术审慎态度的【半情态系表核心词】：",
                    "Across rapidly ageing industrial regions, community volunteering programmes financed by municipal grants appear to reduce social isolation among retired factory workers.",
                    ["programmes", "appear"],
                    "主语中心词为 programmes（后接过去分词短语 financed by...），谓语核心 appear（appear to reduce）体现严谨克制的学术留余地表达。",
                ),
            },
            {
                "drillId": "g13_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "mandative_subjunctive",
                "errorTags": ["core:mandative_subjunctive"],
                "drill": _spotter(
                    "在这句 24 词政策建议长句中，请同时点选出触发虚拟语气的【主句过去式谓语】与 that 从句中被强制还原的【虚拟动词原形】：",
                    "Following extensive groundwater surveys, environmental advisers recommended that every chemical manufacturer install closed-loop filtration units before renewing annual permits.",
                    ["recommended", "install"],
                    "主句谓语 recommended 触发建议虚拟语气，因此从句单数主语 every chemical manufacturer 后直接使用动词原形 install。",
                ),
            },
            {
                "drillId": "g13_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "epistemic_hedging",
                "errorTags": ["core:modal_hedging"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "过度依赖短视频平台可能会削弱青少年持续深度阅读的专注力。（请用 may / might / could / tend to 保持学术客观审慎，严禁使用 will definitely 等武断词）",
                    "scene": "数字媒体与教育大作文",
                    "keySkeleton": "Heavy reliance on short-video platforms may / might weaken teenagers' concentration...",
                    "hintKeywords": ["reliance", "short-video platforms", "may", "weaken", "reading"],
                    "requiredPatterns": ["reading"],
                    "acceptableAnswers": [
                        "Heavy reliance on short-video platforms may weaken teenagers' ability to sustain deep reading.",
                        "Excessive reliance on short-video platforms might erode adolescents' concentration during deep reading.",
                    ],
                    "naturalRef": "Heavy reliance on short-video platforms may weaken teenagers' ability to sustain deep reading.",
                    "formalRef": "Excessive dependence on short-form video platforms may erode adolescents' capacity for sustained analytical reading.",
                    "pitfallTip": "大作文讨论社会影响时务必用 may / might / could / tend to 留出余地，避免写 will definitely destroy 这类易被反驳的绝对句。",
                    "errorTag": "core:modal_hedging",
                },
            },
            {
                "drillId": "g13_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "counterfactual_if",
                "errorTags": ["core:subjunctive_tense"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "如果我们提前一个月预订机票，原本就能省下将近一半的差旅费用。（请用 If + had done, ... could/would have done 写过去反事实虚拟句）",
                    "scene": "职场差旅与成本复盘",
                    "keySkeleton": "If we had booked the flights a month earlier, we could have saved nearly half...",
                    "hintKeywords": ["If", "had booked", "earlier", "could have saved"],
                    "requiredPatterns": ["had", "have"],
                    "acceptableAnswers": [
                        "If we had booked the flights a month earlier, we could have saved nearly half the travel cost.",
                        "If we had booked tickets a month earlier, we would have saved almost half of the travel expenses.",
                    ],
                    "naturalRef": "If we had booked the flights a month earlier, we could have saved nearly half the travel cost.",
                    "formalRef": "Had airfares been reserved one month in advance, the department could have saved nearly half of its travel expenditure.",
                    "pitfallTip": "与过去事实相反时，If 从句用 had booked，主句必须配 could/would have saved，切忌在从句里写 would。",
                    "errorTag": "core:subjunctive_tense",
                },
            },
            {
                "drillId": "g13_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "mandative_subjunctive",
                "errorTags": ["core:mandative_subjunctive"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "城市规划专家建议市政府在新建住宅区周边预留充足的公共绿地。（请用 recommend / propose that + 主语 + (should) + 动词原形）",
                    "scene": "城市规划政策建议",
                    "keySkeleton": "Urban planners recommend that the city council reserve sufficient public green space...",
                    "hintKeywords": ["recommend that", "city council", "reserve", "green space"],
                    "requiredPatterns": ["that"],
                    "acceptableAnswers": [
                        "Urban planners recommend that the city council reserve sufficient public green space around new housing estates.",
                        "Urban planners recommended that the municipal council should reserve ample green space near new residential districts.",
                    ],
                    "naturalRef": "Urban planners recommend that the city council reserve sufficient public green space around new housing estates.",
                    "formalRef": "Urban planning specialists recommend that the municipal authority allocate ample public green space adjacent to new residential developments.",
                    "pitfallTip": "在 recommend / propose that 从句中，即使主语 the city council 为单数，动词 reserve / allocate 也一律保持原形不加 -s。",
                    "errorTag": "core:mandative_subjunctive",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g13_1",
                "cardType": "rule",
                "ruleTitleZh": "学术认识情态推测梯度与过去情态 modal + have done 分工",
                "coreFormula": "现在留余地：may/might/could/tend to + V  |  过去推测：might/must/can't + have done vs 追责：should + have done",
                "pitfallSummaryZh": "阅读警惕 may 被偷换为 must/will inevitably；写作避免无证据绝对断言；回溯过去切勿漏掉完成助动词 have。",
                "remediationRoute": {
                    "unitId": "G13",
                    "atomId": "atom:clinic:grammar_g13",
                    "stageIndex": 2,
                    "sliceId": "g13_sl1_hedging",
                    "targetHash": "#/foundation/grammar?unit=G13&stage=2",
                    "labelZh": "回看 G13 学术情态推测梯度与过去回溯切片",
                },
                "variants": [
                    make_variant(
                        "g13_dep1_v1",
                        "下列哪一句最符合雅思 Task 2 议论文审慎客观的学术语气（Hedging）？",
                        "Flexible working arrangements tend to improve staff retention in knowledge-intensive sectors.",
                        [
                            (
                                "Flexible working arrangements will inevitably eliminate staff turnover across all industries.",
                                "will inevitably + all industries 属于缺乏实证边界的武断概括，极易因行业属性差异而丧失学术说服力。",
                                "core:modal_hedging",
                            ),
                            (
                                "Flexible working arrangements might improving staff retention across modern technology companies.",
                                "情态动词 might 后必须接动词原形 improve，直接跟现在分词 improving 违反基础助动词规则。",
                                "core:modal_form",
                            ),
                            (
                                "Flexible working arrangements must guaranteed higher productivity for every employee at home.",
                                "情态动词 must 后误接过去分词 guaranteed，且对争议议题下绝对断言违背学术客观性。",
                                "core:modal_form",
                            ),
                        ],
                        "tend to improve（往往有助于提升）结合限定范围 in knowledge-intensive sectors，展现了成熟的学术分寸感。",
                        example_sentence="Flexible working arrangements tend to improve staff retention in knowledge-intensive sectors.",
                        example_zh="弹性工作安排往往有助于提升知识密集型行业的员工留存率。",
                    ),
                    make_variant(
                        "g13_dep1_v2",
                        "“他昨晚正在海外出差，因此绝无可能出席了昨晚的社区听证会。”应选哪一句过去情态表达？",
                        "He was travelling overseas on business, so he cannot have attended last night's community hearing.",
                        [
                            (
                                "He was travelling overseas on business, so he should not have attended last night's hearing.",
                                "should not have attended 意为“本不该出席（但实际上却去了）”，与人在国外未出席的前提矛盾。",
                                "core:modal_past",
                            ),
                            (
                                "He was travelling overseas on business, so he must not attended last night's community hearing.",
                                "英语表“过去一定没发生”的否定推测必须用 cannot/couldn't have done，且此处还漏了助动词 have。",
                                "core:modal_past",
                            ),
                            (
                                "He was travelling overseas on business, so he cannot attend last night's community hearing.",
                                "cannot attend 是一般现在时，无法对昨晚（last night）已经结束的事件做过去否定回溯推测。",
                                "core:modal_past",
                            ),
                        ],
                        "cannot (can't) have attended 专用于基于确凿证据对过去事件做出“绝无可能发生过”的否定逻辑推断。",
                        example_sentence="He was travelling overseas on business, so he cannot have attended last night's community hearing.",
                        example_zh="他当时正在海外出差，因此绝无可能出席了昨晚的社区听证会。",
                    ),
                    make_variant(
                        "g13_dep1_v3",
                        "地质学家对远古湖泊干涸原因提出或然假说：“一次剧烈的地壳抬升可能切断了上游补给河道。”应译为？",
                        "An abrupt tectonic uplift might have severed the upstream tributary feeding the ancient lake.",
                        [
                            (
                                "An abrupt tectonic uplift might severed the upstream tributary feeding the ancient lake.",
                                "情态动词 might 后直接接过去式 severed 属于形态硬伤，回溯过去事件必须补齐 have severed。",
                                "core:modal_form",
                            ),
                            (
                                "An abrupt tectonic uplift should have severed the upstream tributary feeding the ancient lake.",
                                "should have done 表主观道义上的“本应该做却未做”，不能用于自然地质历史成因的客观推测。",
                                "core:modal_past",
                            ),
                            (
                                "An abrupt tectonic uplift will definitely sever the upstream tributary of the ancient lake.",
                                "对远古已结束的地质演化误用将来绝对断言 will definitely sever，时态与学术审慎度双双失当。",
                                "core:modal_hedging",
                            ),
                        ],
                        "might have severed 精准结合了弱可能认识情态 might 与过去回溯完成体 have done，是学术溯因的标准范式。",
                        example_sentence="An abrupt tectonic uplift might have severed the upstream tributary feeding the ancient lake.",
                        example_zh="一次剧烈的地壳构造抬升可能切断了补给该远古湖泊的上游支流。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g13_2",
                "cardType": "rule",
                "ruleTitleZh": "现在/过去反事实虚拟退格法则与建议类 (should) + 原形虚拟",
                "coreFormula": "现在虚拟：If + V-ed/were, would + V  |  过去虚拟：If + had done, would + have done  |  建议紧迫：that + S + (should) + V原形",
                "pitfallSummaryZh": "If 虚拟条件从句内绝不写 would；建议/紧迫性 that 从句在正式学术写作与考试语体中首选 that + (should) + 动词原形（被动用 (should) be done）。",
                "remediationRoute": {
                    "unitId": "G13",
                    "atomId": "atom:clinic:grammar_g13",
                    "stageIndex": 2,
                    "sliceId": "g13_sl2_counterfactual",
                    "targetHash": "#/foundation/grammar?unit=G13&stage=2",
                    "labelZh": "回看 G13 反事实虚拟退格与建议虚拟切片",
                },
                "variants": [
                    make_variant(
                        "g13_dep2_v1",
                        "哪一句准确构建了“与过去事实相反”的虚拟条件复句？",
                        "If port authorities had installed automated cranes earlier, cargo backlogs would have cleared swiftly.",
                        [
                            (
                                "If port authorities would have installed automated cranes earlier, cargo backlogs had cleared swiftly.",
                                "把 would have 误塞进 If 从句而让主句裸用 had cleared，主从句虚拟谓语标记完全颠倒。",
                                "core:subjunctive_tense",
                            ),
                            (
                                "If port authorities installed automated cranes ten years ago, cargo backlogs would clear last winter.",
                                "针对十年前与去年冬天的既成往事做虚拟，主从句都漏了过去完成级标记 had done 与 would have done。",
                                "core:subjunctive_tense",
                            ),
                            (
                                "If port authorities had installed automated cranes earlier, cargo backlogs will clear swiftly then.",
                                "从句用过去虚拟 had installed，主句却跳回真实将来助动词 will clear，主从语气断裂。",
                                "core:subjunctive_tense",
                            ),
                        ],
                        "过去反事实推演标准配对：If 从句用过去完成时 had installed，主句配 would have cleared，时间轴清晰严谨。",
                        example_sentence="If port authorities had installed automated cranes earlier, cargo backlogs would have cleared swiftly.",
                        example_zh="如果港务局早些安装自动化起重机，货物积压原本就能迅速疏通。",
                    ),
                    make_variant(
                        "g13_dep2_v2",
                        "在正式学术与考试语体中，选择紧迫性主系表虚拟语气（It is vital / essential that...）完全合规的一项：",
                        "It is vital that every clinical trial participant sign an informed consent document.",
                        [
                            (
                                "It was vital that every clinical trial participant signs an informed consent document last year.",
                                "主句为过去时 It was vital 且带过去时间状语 last year，从句误用现在时单数 signs，违背正式学术语体 (should) sign 规范。",
                                "core:mandative_subjunctive",
                            ),
                            (
                                "It is vital that every clinical trial participant to sign an informed consent document first.",
                                "将 It is vital for sb to do 与 that 从句杂糅：that 从句内部须用 (should) + 动词原形 sign，不能用不定式 to sign 充当谓语。",
                                "core:mandative_subjunctive",
                            ),
                            (
                                "It is vital that every clinical trial participant signing an informed consent document clearly.",
                                "that 名词性从句缺少限定谓语形态，单个现在分词 signing 无法独立充当从句谓语。",
                                "core:non_finite",
                            ),
                        ],
                        "It is vital that 触发紧迫性建议虚拟，正式学术写作与考试语体首选 that + (should) + 动词原形，故单数主语后直接用 sign。",
                        example_sentence="It is vital that every clinical trial participant sign an informed consent document.",
                        example_zh="每名临床试验受试者都必须签署知情同意书，这一点至关重要。",
                    ),
                    make_variant(
                        "g13_dep2_v3",
                        "针对当下城市现状做反事实假设：“倘若市中心拥有更多地下蓄水池，夏季内涝风险就会低得多”，应选？",
                        "If the city centre possessed more underground reservoirs, summer flood risks would be far lower.",
                        [
                            (
                                "If the city centre would possess more underground reservoirs, summer flood risks would be far lower.",
                                "If 条件从句内部误用情态动词 would possess，应改为一般过去式 possessed 表现在虚拟退格。",
                                "core:subjunctive_tense",
                            ),
                            (
                                "If the city centre possesses more underground reservoirs now, summer flood risks would have been lower.",
                                "从句用一般现在时真实语气，主句却用过去虚拟 would have been，主从时间与虚拟层级完全错位。",
                                "core:subjunctive_tense",
                            ),
                            (
                                "If the city centre had possessed more reservoirs today, summer flood risks will become far lower.",
                                "描述当下（today）现状假设误用了过去完成时，且主句误配真实将来时 will become。",
                                "core:subjunctive_tense",
                            ),
                        ],
                        "对当前现状做反事实推演：从句动词退至一般过去式 possessed，主句使用 would + 原形 be，表意精准。",
                        example_sentence="If the city centre possessed more underground reservoirs, summer flood risks would be far lower.",
                        example_zh="倘若市中心拥有更多地下蓄水池，夏季洪涝风险就会低得多。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊演练情态推测与虚拟造句",
            "descriptionZh": "在真实复盘与学术表达中巩固 modal + have done 与反事实虚拟条件句肌肉记忆。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Course — G13"),
}


# =============================================================================
# Unit G14 — 强调句、否定半倒装与 25～35 词多重嵌套长难句总通关 (Capstone Required)
# =============================================================================

UNIT_G14: Dict[str, Any] = {
    "unitId": "G14",
    "atomId": "atom:clinic:grammar_g14",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 14,
    "code": "G14",
    "titleZh": "强调句、否定半倒装与 25～35 词多重嵌套长难句总通关",
    "subtitleZh": "用剥壳法秒辨 It is...that 强调句与形式主语，攻克否定词/Only 句首助动词半倒装与三遍剥壳组装长难句",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L2.6", "atom:clinic:spine_l2_6"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么同样以 It is/was...that... 开头，有的句子剥掉外壳依然完整，有的却当场散架？而 Not only 放句首又为什么不能把实义动词直接搬到主语前？",
        "scenarioContextZh": "来到 L2 语法总通关，阅读与高分写作里最硬的三块骨头终于会师：聚光灯强调句、句首否定半倒装，以及融合了从句、非谓语和双逗号插入语的 30 词学术长难句。",
        "contrastivePair": {
            "wrongSentence": "Not only the agency cut industrial emissions, but it was strict monitoring what restored river ecosystems.",
            "wrongNoteZh": "前半句句首 Not only 漏了助动词半倒装；后半句强调句误用 what 顶替专用连接词 that。",
            "rightSentence": "Not only did the agency cut industrial emissions, but it was strict monitoring that restored river ecosystems.",
            "rightNoteZh": "前半句提取助动词 did 置于主语前并将 cut 还原为原形；后半句用 It was...that 聚光灯精准锁定强调主语 strict monitoring。",
            "highlights": [
                {"text": "Not only did", "role": "signal", "label": "否定词+助动词半倒装"},
                {"text": "the agency", "role": "subject", "label": "前半句主语 S"},
                {"text": "cut", "role": "verb", "label": "还原动词原形 V"},
                {"text": "it was strict monitoring that", "role": "modifier", "label": "强调句聚光灯框"},
            ],
            "speakRightText": "Not only did the agency cut industrial emissions, but it was strict monitoring that restored river ecosystems.",
        },
        "cognitiveInsightZh": "攻克高阶长难句靠三大铁律：①『剥壳测试』秒辨强调句与 G10 形式主语；②句首否定词/Only 半倒装『只提助动词、实义动词留原位』；③面对 25～35 词嵌套长句，严格执行『括介词与插入语 → 切从句与非谓语 → 抓唯一主句 S+V 心脏』三遍剥壳法。",
        "entryQuickCheck": make_quick_check(
            "g14_s1_qc",
            "下列哪一句同时做到了“句首否定词助动词半倒装”与“主谓形态还原”零失误？",
            "Rarely have marine biologists documented such rapid coral recovery after a bleaching event.",
            [
                (
                    "Rarely marine biologists have documented such rapid coral recovery after a bleaching event.",
                    "否定频率副词 Rarely 置于句首时，必须触发主句部分倒装，不能保留主语在助动词 have 之前的陈述语序。",
                    "core:partial_inversion",
                ),
                (
                    "Rarely documented marine biologists such rapid coral recovery after a severe bleaching event.",
                    "误把实义过去式/分词 documented 整个搬到主语前做全倒装，半倒装只允许提前助动词、情态动词或系动词。",
                    "core:partial_inversion",
                ),
                (
                    "Not only did marine biologists documented rapid coral recovery, but fish populations also rebounded.",
                    "虽然提取了过去时助动词 did 提前，但后面的实义动词 documented 忘记还原为动词原形 document。",
                    "core:partial_inversion",
                ),
            ],
            "否定副词 Rarely 放句首，精准提取现在完成时助动词 have 置于主语 marine biologists 之前，过去分词 documented 留在原位。",
            speak_text="Rarely have marine biologists documented such rapid coral recovery after a bleaching event.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g14_sl1_cleft",
                "branchTag": "cleft_vs_formal_it",
                "badge": "机制切片 1",
                "headlineZh": "强调句 It is/was + X + that/who vs G10 形式主语句：三秒“剥壳检验法”",
                "explanationZh": "遇到 It is/was ... that ...，立刻把 It is/was 和 that 强行抠掉：①若剩下的词不增不减直接拼成语法完整、语义闭合的独立句，就是【强调句】（专门给主语、宾语或时间/地点/原因状语打聚光灯；注意即便强调时间/地点介词短语，后面连接词也必须用 that，绝不能误换成 when / where！）；②若抠掉外壳后只剩孤立形容词或过去分词（如 *widely acknowledged public transit cuts congestion ❌），则是 G10 讲过的【形式主语名词性从句】。",
                "formulaText": "强调句剥壳测试：It is/was + [被强调成分 X] + that/who + 其余部分  ==>  抠掉 It is/was...that 后仍为 100% 完整独立句！",
                "contrastivePair": {
                    "wrongSentence": "It was during the postwar reconstruction decade when municipal tramways expanded rapidly.",
                    "wrongNoteZh": "被强调部分已是带介词短语 during...decade（而非单纯先行名词），误用定从关系副词 when 破坏强调句闭环。",
                    "rightSentence": "It was during the postwar reconstruction decade that municipal tramways expanded rapidly.",
                    "rightNoteZh": "剥去 It was 与 that 后得到 Municipal tramways expanded rapidly during the postwar reconstruction decade，完整无缺！",
                    "highlights": [
                        {"text": "It was", "role": "signal", "label": "强调句前框"},
                        {"text": "during the postwar reconstruction decade", "role": "modifier", "label": "被强调时间状语"},
                        {"text": "that", "role": "signal", "label": "强调句唯一连接词"},
                        {"text": "municipal tramways", "role": "subject", "label": "原句主语 S"},
                        {"text": "expanded", "role": "verb", "label": "原句谓语 V"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g14_s2_qc1",
                    "运用“剥壳检验法”判断：下列四个 It is/was...that 句子中，哪一句是真正的【强调句】（而非 G10 形式主语句）？",
                    "It was coordinated vaccine distribution across rural clinics that halted the seasonal outbreak.",
                    [
                        (
                            "It is widely acknowledged that coordinated vaccine distribution protects vulnerable rural clinics.",
                            "剥去 It is 与 that 后剩下 widely acknowledged coordinated...，形容词/分词短语悬空无主语，属 G10 形式主语句。",
                            "core:cleft_vs_formal_it",
                        ),
                        (
                            "It remains highly uncertain whether regional reservoirs will replenish before late autumn.",
                            "连接词为 whether 且剥去外壳后 uncertain 无法贴回句中独立成句，属于典型的形式主语主语从句。",
                            "core:cleft_vs_formal_it",
                        ),
                        (
                            "It was essential that every cold-chain warehouse maintain backup generators during summer storms.",
                            "剥去 It was 与 that 后孤立形容词 essential 无处安放，且从句用了虚拟原形 maintain，属 G10/G13 形式主语句。",
                            "core:cleft_vs_formal_it",
                        ),
                    ],
                    "抠掉 It was 与 that 后，剩余部分 Coordinated vaccine distribution across rural clinics halted the seasonal outbreak 本身就是语法完备的 SVO 独立句！",
                ),
            },
            {
                "sliceId": "g14_sl2_inversion",
                "branchTag": "partial_inversion",
                "badge": "机制切片 2",
                "headlineZh": "否定词与 Only + 状语置于句首：只提助动词的“半倒装”及主从倒装边界",
                "explanationZh": "当否定词（Not only / Never / Rarely / Seldom / Hardly / Scarcely / Little / Under no circumstances）或『Only + 介词短语/副词/状语从句』置于句首加强语气时，必须执行部分倒装（如同一般疑问句语序）：仅把助动词（do/does/did/have/has/had）、情态动词或系动词 be 提到主语前，实义动词留在主语后（do/does/did 后必须还原动词原形！）。黄金防坑边界：Only when / Only after + 从句放句首时，【从句内部绝不倒装，倒装只发生在后面的主句】！",
                "formulaText": "否定词 / (Only + 状语或状从) + 助动词/情态词/be + 主句 S + 实义动词 (原形/分词)...  [切记：Only 统领的状从内部不倒装！]",
                "contrastivePair": {
                    "wrongSentence": "Only when did the upstream dam seal groundwater levels finally recovered across the valley.",
                    "wrongNoteZh": "把倒装错安在了 when 引导的时间从句内部，反而让真正该倒装的主句 groundwater levels recovered 保持了陈述语序。",
                    "rightSentence": "Only when the upstream dam was sealed did groundwater levels finally recover across the valley.",
                    "rightNoteZh": "when 从句内部 the upstream dam was sealed 保持正常陈述语序；主句提取过去助动词 did 提前，并将 recover 还原为原形！",
                    "highlights": [
                        {"text": "Only when", "role": "signal", "label": "句首 Only+状从"},
                        {"text": "the upstream dam was sealed", "role": "modifier", "label": "从句保持正常语序"},
                        {"text": "did", "role": "verb", "label": "主句前置助动词"},
                        {"text": "groundwater levels", "role": "subject", "label": "主句主语 S"},
                        {"text": "recover", "role": "verb", "label": "主句还原原形 V"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g14_s2_qc2",
                    "下列哪一句准确执行了句首否定词或 Only + 状语的半倒装规则？",
                    "Not only does regenerative farming enrich topsoil carbon, but it also curbs fertiliser runoff.",
                    [
                        (
                            "Not only regenerative farming enriches topsoil carbon, but it also curbs fertiliser runoff.",
                            "Not only 置于全句句首时前半句必须半倒装，漏提第三人称单数助动词 does。",
                            "core:partial_inversion",
                        ),
                        (
                            "Not only does regenerative farming enriches topsoil carbon, but it also curbs fertiliser runoff.",
                            "助动词 does 已经承担了第三人称单数标记，主语后的实义动词 enriches 必须还原为原形 enrich。",
                            "core:partial_inversion",
                        ),
                        (
                            "Not only does regenerative farming enrich topsoil carbon, but also does it curb fertiliser runoff.",
                            "Not only...but also 句首倒装规则只倒装前半句（Not only 分句），后半句 but it also curbs 必须保持正常陈述语序。",
                            "core:partial_inversion",
                        ),
                    ],
                    "前半句提取助动词 does 置于主语前并还原原形 enrich，后半句 but it also curbs 保持正常主谓语序，分毫不差。",
                ),
            },
            {
                "sliceId": "g14_sl3_capstone",
                "branchTag": "nested_dissection",
                "badge": "机制切片 3",
                "headlineZh": "25～35 词多重嵌套长难句总通关：三遍剥壳法（拆解）与主干挂载法（组装）",
                "explanationZh": "面对融合了状语从句、定语从句、非谓语分词与双逗号插入语的 25～35 词雅思阅读/写作长难句，按固定三步破局：①第一遍【括出介词短语与双逗号插入语】（跳过背景枝叶）；②第二遍【切开连词引导的从句与后置 -ing/-ed/to do 浓缩挂件】（防伪装谓语干扰）；③第三遍【锁定唯一独立主句 S + 限定谓语 V】（写作自检时反向核查主句是否误把真谓语写成了分词 -ing 而沦为无谓语碎句！）。",
                "formulaText": "[状从 While/Although...] + 主句 S + [, 分词/同位插入语 ,] + [定从 who/which...] + 主句唯一限定 V + O + [后置非谓语/介词挂件]",
                "contrastivePair": {
                    "wrongSentence": "Regional seed banks, established by botanists who surveyed alpine valleys for decades, preserving rare crop varieties against climate extremes.",
                    "wrongNoteZh": "长主语后跟了过去分词插入语与 who 定语从句，作者迷失在修饰丛林里，把主句唯一真谓语错写成了非谓语分词 preserving！",
                    "rightSentence": "Regional seed banks, established by botanists who surveyed alpine valleys for decades, preserve rare crop varieties against climate extremes.",
                    "rightNoteZh": "剥离双逗号内 established...decades 插入修饰层后，复数主语 seed banks 直接配唯一限定谓语 preserve，30 词骨架稳如磐石。",
                    "highlights": [
                        {"text": "Regional seed banks", "role": "subject", "label": "主句核心主语 S"},
                        {"text": "established by botanists who surveyed alpine valleys for decades", "role": "modifier", "label": "分词+定从嵌套修饰层"},
                        {"text": "preserve", "role": "verb", "label": "主句唯一真谓语 V"},
                        {"text": "rare crop varieties", "role": "object", "label": "主句核心宾语 O"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g14_s2_qc3",
                    "对 28 词长句做三遍剥壳：'Although tidal lagoons built along shallow estuaries require costly turbines, long-term monitoring data collected across coastal Wales confirm stable power output.' 全句唯一的【主句主语中心词 + 主句真谓语】是？",
                    "data + confirm",
                    [
                        (
                            "lagoons + require",
                            "lagoons require 位于句首从属连词 Although 统领的让步状语从句内部，属于背景配角而非主句主干。",
                            "core:nested_backbone",
                        ),
                        (
                            "estuaries + built",
                            "built 是修饰 lagoons 的过去分词后置定语，estuaries 则是介词 along 的宾语，两者均非主句主谓。",
                            "core:nested_backbone",
                        ),
                        (
                            "Wales + collected",
                            "collected across coastal Wales 是修饰 data 的过去分词短语（被收集的数据），不能误认作主动过去式谓语。",
                            "core:nested_backbone",
                        ),
                    ],
                    "切掉句首 Although...turbines 让步从句，再括掉 data 后的过去分词修饰语 collected across coastal Wales，主句核心骨架即 data + confirm + output。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g14_s3_d1",
                "tierLabel": "locate",
                "branchTag": "cleft_vs_formal_it",
                "errorTags": ["core:cleft_vs_formal_it"],
                "drill": _spotter(
                    "在这句强调句中，请同时点选出被 It was...that 聚光灯聚焦的【核心名词中心词】与剥壳后原句真正的【动作谓语动词】：",
                    "It was sustained municipal investment in wastewater filtration that revived coastal fisheries within five years.",
                    ["investment", "revived"],
                    "剥去 It was 与 that 后，原句主语中心词为 investment（后带介词短语 in wastewater filtration），真正谓语动词为 revived。",
                ),
            },
            {
                "drillId": "g14_s3_d2",
                "tierLabel": "locate",
                "branchTag": "partial_inversion",
                "errorTags": ["core:partial_inversion"],
                "drill": _spotter(
                    "在句首 Only + 介词短语触发的半倒装句中，请点选出被提到主语前的【情态助动词】与主语后的【实义动词原形】：",
                    "Only through coordinated cross-border watershed treaties can downstream nations secure equitable dry-season irrigation supplies.",
                    ["can", "secure"],
                    "Only through...treaties 置于句首触发主句半倒装：情态助动词 can 移至主语 downstream nations 之前，实义动词 secure 保持原形。",
                ),
            },
            {
                "drillId": "g14_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "cleft_vs_formal_it",
                "errorTags": ["core:cleft_vs_formal_it"],
                "drill": make_spot_and_fix_choice(
                    "g14_s3_d3_spot",
                    "正是由于冷链物流网络不够完善，偏远山区的鲜果过去才经常在运输途中损耗。",
                    [
                        "It was",
                        "because of inadequate cold-chain logistics",
                        "why fresh orchard harvests",
                        "frequently spoiled",
                        "during mountain transit.",
                    ],
                    2,
                    "that fresh orchard harvests",
                    [
                        (
                            "which fresh orchard harvests",
                            "强调句被强调成分是介词原因状语 because of...，不能误套非限制性定语从句的关系代词 which。",
                            "core:cleft_vs_formal_it",
                        ),
                        (
                            "when fresh orchard harvests",
                            "强调句 It is/was... 的固定闭合连接词是 that（指人可用 who），绝不能因前面有状语而乱换关系副词。",
                            "core:cleft_vs_formal_it",
                        ),
                        (
                            "what fresh orchard harvests",
                            "what 用于引导缺主宾的名词性从句，塞入强调句框架会导致剥壳后句子结构断裂。",
                            "core:cleft_vs_formal_it",
                        ),
                    ],
                    "It was because of inadequate cold-chain logistics that fresh orchard harvests frequently spoiled during mountain transit.",
                    "It was + [原因介词短语] + that... 是标准强调句，无论强调时间、地点还是原因状语，连接词一律锁定 that。",
                    grammar_hint="用剥壳测试检验：前面已经是完整的 It was + 原因状语，闭合强调句框架只能用哪一个连接词？",
                    error_tag="core:cleft_vs_formal_it",
                ),
            },
            {
                "drillId": "g14_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "partial_inversion",
                "errorTags": ["core:partial_inversion"],
                "drill": make_spot_and_fix_choice(
                    "g14_s3_d4_spot",
                    "直到独立实验室复核完水样后，市政水务部门才重新开放了那座水库。",
                    [
                        "Only after independent chemists",
                        "had verified the water samples",
                        "municipal engineers reopened",
                        "the upland reservoir.",
                    ],
                    2,
                    "did municipal engineers reopen",
                    [
                        (
                            "reopened municipal engineers",
                            "把实义过去式动词 reopened 整个搬到主语前属于全倒装错误，半倒装必须借用助动词 did。",
                            "core:partial_inversion",
                        ),
                        (
                            "did municipal engineers reopened",
                            "提取过去时助动词 did 提前后，主语后面的实义动词 reopened 忘记还原为动词原形 reopen。",
                            "core:partial_inversion",
                        ),
                        (
                            "had municipal engineers reopen",
                            "历史动作“重新开放”是一般过去时，若借助动词 had 则后面不能接动词原形 reopen。",
                            "core:partial_inversion",
                        ),
                    ],
                    "Only after independent chemists had verified the water samples did municipal engineers reopen the upland reservoir.",
                    "Only after + 时间状语从句放句首：从句内部保持正常语序 had verified，主句执行半倒装 did municipal engineers reopen。",
                    grammar_hint="句首出现了 Only + 时间状语从句，从句本身不倒装，但后面的主句必须执行助动词半倒装。",
                    error_tag="core:partial_inversion",
                ),
            },
            {
                "drillId": "g14_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "partial_inversion",
                "errorTags": ["core:partial_inversion"],
                "drill": {
                    "kind": "spot_and_fix",
                    "zhIntent": "新上线的自动化工作流不仅缩短了响应时间，还显著减少了人为录入差错。",
                    "segments": [
                        "Not only",
                        "the automated workflow cut",
                        "customer response times,",
                        "but it also significantly reduced",
                        "manual data-entry errors.",
                    ],
                    "flawedSegmentIndex": 1,
                    "grammarHint": "否定关联词置于全句最开头，搭配后半句一般过去时，前半句须提取过去时助动词置于主语之前。",
                    "fixMode": "input",
                    "acceptedFixes": ["did the automated workflow cut"],
                    "correctedFullSentence": "Not only did the automated workflow cut customer response times, but it also significantly reduced manual data-entry errors.",
                    "explanationZh": "Not only 放句首且全句为一般过去时（reduced），前半句须提取过去助动词 did 置于主语前，cut 还原为原形 cut。",
                    "errorTag": "core:partial_inversion",
                },
            },
            {
                "drillId": "g14_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "cleft_vs_formal_it",
                "errorTags": ["core:cleft_vs_formal_it"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "强调句与形式主语句最小对比排雷",
                    "questions": [
                        make_mcq_question(
                            "g14_s3_d6_q1",
                            "如果我们要用强调句突出“正是那些在一线走访农户的农艺师（agronomists）发现了耐旱稻种”，下列哪句完全地道？",
                            "It was the agronomists working alongside village farmers who identified the drought-tolerant rice strain.",
                            [
                                (
                                    "It was the agronomists working alongside village farmers whom identified the drought-tolerant rice strain.",
                                    "被强调部分 agronomists 在后半句充当谓语 identified 的主语而非宾语，指人作主语不能用宾格 whom。",
                                    "core:cleft_vs_formal_it",
                                ),
                                (
                                    "It was the agronomists working alongside village farmers which identified the drought-tolerant rice strain.",
                                    "强调句中当被强调成分是“人”时，连接词只能选用 who 或 that，严禁使用指物的 which。",
                                    "core:cleft_vs_formal_it",
                                ),
                                (
                                    "It were the agronomists working alongside village farmers who identified the drought-tolerant rice strain.",
                                    "强调句开头的虚词 It 永远搭配单数系动词 It is 或 It was，即便被强调名词为复数也绝不改用 It were。",
                                    "core:sv_agreement",
                                ),
                            ],
                            "强调句句首固定用单数过去时 It was（不受复数名词 agronomists 影响），被强调的是人且作主语，配 who（或 that）完全规范。",
                        )
                    ],
                },
            },
            {
                "drillId": "g14_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "nested_dissection",
                "errorTags": ["core:nested_backbone"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "29 词多重嵌套长难句主干精准解剖",
                    "questions": [
                        make_mcq_question(
                            "g14_s3_d7_q1",
                            "运用三遍剥壳法解剖长难句：'While satellite imagery tracks deforestation across remote tropical basins, conservation treaties signed by neighbouring ministries lack enforceable financial penalties that deter illegal logging.' 该复合句的【主句唯一谓语动词】及其句法地位是？",
                            "lack —— 承接主句复数主语 treaties 并直接统领核心宾语 penalties",
                            [
                                (
                                    "tracks —— 位于句首直接统领 deforestation，是全句最先出现的单数限定动词",
                                    "tracks 隶属于句首 While 引导的让步状语从句，只是退让背景，并非逗号后独立主句的真谓语。",
                                    "core:nested_backbone",
                                ),
                                (
                                    "signed —— 紧跟在主句核心名词 conservation treaties 之后描述多国部门签署",
                                    "条约不能自己主动“签署”别人，signed by neighbouring ministries 是过去分词短语作后置定语而非主句谓语。",
                                    "core:nested_backbone",
                                ),
                                (
                                    "deter —— 位于句末且直接支配宾语 illegal logging，承担阻遏非法伐木的动作",
                                    "deter 位于关系代词 that 引导的定语从句内部修饰 penalties，属于从属修饰层动词而非主句主干。",
                                    "core:nested_backbone",
                                ),
                            ],
                            "切掉句首 While 状从、括掉 signed by... 分词定语和句尾 that deter... 定语从句后，独立主句骨架清晰浮现：treaties + lack + penalties。",
                        )
                    ],
                },
            },
            {
                "drillId": "g14_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "nested_dissection",
                "errorTags": ["core:nested_backbone"],
                "drill": make_spot_and_fix_choice(
                    "g14_s3_d8_spot",
                    "由两百余座沿海气象站汇总而成的长期海温档案，为预测极端台风路径提供了关键基准数据。",
                    [
                        "Long-term sea-temperature archives,",
                        "compiled from over two hundred coastal weather stations",
                        "that operate continuously,",
                        "providing indispensable baseline records",
                        "for forecasting typhoon tracks.",
                    ],
                    3,
                    "provide indispensable baseline records",
                    [
                        (
                            "provides indispensable baseline records",
                            "主句真正的核心主语是复数名词 archives（而非从句词或不可数名词），一般现在时谓语不能加 -s。",
                            "core:sv_agreement",
                        ),
                        (
                            "which provide indispensable baseline records",
                            "若再加关系代词 which，整句话就会变成只有主语和两个定语从句、却没有任何主句谓语的残缺碎句。",
                            "core:nested_backbone",
                        ),
                        (
                            "to provide indispensable baseline records",
                            "不定式 to provide 同样属于非谓语形态，无法为主句复数主语 archives 提供必需的限定谓语心脏。",
                            "core:non_finite",
                        ),
                    ],
                    "Long-term sea-temperature archives, compiled from over two hundred coastal weather stations that operate continuously, provide indispensable baseline records for forecasting typhoon tracks.",
                    "剥离双逗号内『过去分词 compiled... + 定从 that operate...』双重嵌套修饰层后，复数主语 archives 必须配限定谓语 provide。",
                    grammar_hint="跳过双逗号之间的分词与定语从句修饰层，检查主句核心主语是否缺少真正的带时态谓语动词。",
                    error_tag="core:nested_backbone",
                ),
            },
            {
                "drillId": "g14_s3_d9",
                "tierLabel": "transform",
                "branchTag": "partial_inversion",
                "errorTags": ["core:partial_inversion"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "句首否定副词完成时半倒装助动词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Seldom ____ urban archaeologists uncovered such intact timber wharves beneath modern docklands.",
                    "answers": [["have", "had"]],
                    "explanation": "否定频率副词 Seldom 置于句首触发部分倒装；主语 urban archaeologists 为复数，后方实义动词为过去分词 uncovered，故前置完成时助动词填 have（或过去完成时 had）。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g14_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "nested_dissection",
                "errorTags": ["core:nested_backbone"],
                "drill": _spotter(
                    "【总通关 1 · 27 词四层嵌套解剖】请穿透让步状从、双逗号分词插入语与后置分词定语，精准点选出全句唯一的【主句主语中心词】与【主句限定谓语】：",
                    "Although coastal wetlands, degraded by decades of industrial reclamation, cover only a tiny fraction of national territory, restoration programmes funded by regional councils protect vulnerable estuarine ecosystems.",
                    ["programmes", "protect"],
                    "第一遍括掉双逗号插入语 degraded...reclamation；第二遍切掉句首 Although...territory 让步从句及 programmes 后的过去分词短语 funded by regional councils；第三遍锁定唯一主句心脏：programmes + protect + ecosystems。",
                    min_words=25,
                    max_words=35,
                ),
            },
            {
                "drillId": "g14_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "partial_inversion",
                "errorTags": ["core:partial_inversion"],
                "drill": _spotter(
                    "【总通关 2 · 28 词倒装嵌套解剖】在包含句首 Only 时间状从与分词插入语的长句中，请依次点选出主句半倒装的【前置助动词】、【主句主语】与【还原动词原形】：",
                    "Only after independent auditors, appointed by the parliamentary committee, had verified emission records from twenty regional factories did regulators approve long-term operating permits for the coastal energy park.",
                    ["did", "regulators", "approve"],
                    "Only after...factories 整段为前置时间状语从句（内嵌双逗号分词插入语 appointed...committee，从句谓语 had verified 不倒装）；主句执行严整半倒装：did + regulators + approve。",
                    min_words=25,
                    max_words=35,
                ),
            },
            {
                "drillId": "g14_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "cleft_vs_formal_it",
                "errorTags": ["core:cleft_vs_formal_it"],
                "drill": _spotter(
                    "【总通关 3 · 30 词让步+强调+插入语解剖】请穿透句首让步从句与双逗号对比插入语，点选出主句强调框架中被聚焦的【核心名词中心词】与该强调句真正的【动作谓语动词】：",
                    "While automated sensors monitor reservoir levels continuously, it was coordinated water rationing across three agricultural provinces, rather than emergency cloud seeding, that prevented crop failures during the prolonged summer drought.",
                    ["rationing", "prevented"],
                    "切掉句首 While...continuously 让步从句，再括掉双逗号对比插入语 rather than emergency cloud seeding；主句采用 It was [coordinated water rationing...] that prevented... 强调句，核心名词中心词为 rationing，核心动作谓语为 prevented。",
                    min_words=25,
                    max_words=35,
                ),
            },
            {
                "drillId": "g14_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "cleft_vs_formal_it",
                "errorTags": ["core:cleft_vs_formal_it"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "正是跨部门团队之间的及时沟通化解了那次供应链交付延误。（请用 It was ... that ... 强调句结构造句）",
                    "scene": "跨团队项目复盘",
                    "keySkeleton": "It was timely communication across teams that resolved / fixed the delivery delay.",
                    "hintKeywords": ["It was", "timely communication", "that", "delivery delay"],
                    "requiredPatterns": ["it was", "that"],
                    "acceptableAnswers": [
                        "It was timely communication across teams that fixed the supply-chain delivery delay.",
                        "It was timely cross-team communication that resolved the delivery delay.",
                    ],
                    "naturalRef": "It was timely communication across teams that fixed the delivery delay.",
                    "formalRef": "It was swift coordination across departments that resolved the supply-chain delivery bottleneck.",
                    "pitfallTip": "写完后用剥壳测试自检：删去 It was 与 that 后，Timely communication across teams fixed the delivery delay 必须是一句完整独立句。",
                    "errorTag": "core:cleft_vs_formal_it",
                },
            },
            {
                "drillId": "g14_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "partial_inversion",
                "errorTags": ["core:partial_inversion"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "唯有从源头改变日常消费习惯，我们才能真正削减塑料废弃物。（请将 Only by + 动名词短语置于句首，并在主句执行情态动词 can 半倒装）",
                    "scene": "环境治理高分议论文",
                    "keySkeleton": "Only by changing our everyday consumption habits can we truly cut plastic waste at the source.",
                    "hintKeywords": ["Only by", "changing", "consumption habits", "can we", "plastic waste"],
                    "requiredPatterns": ["only", "can we"],
                    "acceptableAnswers": [
                        "Only by changing our everyday consumption habits can we truly cut plastic waste at the source.",
                        "Only by reforming daily consumption habits can we genuinely reduce plastic waste at its source.",
                    ],
                    "naturalRef": "Only by changing our everyday consumption habits can we truly cut plastic waste at the source.",
                    "formalRef": "Only by transforming routine consumption patterns can society substantially curtail plastic waste at its source.",
                    "pitfallTip": "Only by changing... 放句首时，主句必须把情态动词 can 提到主语 we 前面（can we cut），切勿写成正常语序 we can cut。",
                    "errorTag": "core:partial_inversion",
                },
            },
            {
                "drillId": "g14_s4_d6",
                "tierLabel": "transfer",
                "branchTag": "nested_dissection",
                "errorTags": ["core:nested_backbone"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "尽管由市政拨款资助的社区图书馆面临预算缩减，但它们依然为老年居民提供免费的数字技能培训。（请综合运用让步从句 + 过去分词后置修饰组装复合长句，确保主句拥有唯一限定谓语且不加 but）",
                    "scene": "公共文化服务长句组装通关",
                    "keySkeleton": "Although community libraries funded by municipal grants face budget cuts, they still provide free digital training...",
                    "hintKeywords": ["Although", "community libraries", "funded by", "provide", "elderly residents"],
                    "requiredPatterns": ["libraries", "provide"],
                    "acceptableAnswers": [
                        "Although community libraries funded by municipal grants face budget cuts, they still provide free digital skills training for elderly residents.",
                        "While community libraries financed by municipal grants face tighter budgets, they continue to provide free digital training for older residents.",
                    ],
                    "naturalRef": "Although community libraries funded by municipal grants face budget cuts, they still provide free digital skills training for elderly residents.",
                    "formalRef": "While neighbourhood libraries financed through municipal grants confront fiscal constraints, they continue to provide complimentary digital-literacy instruction for senior residents.",
                    "pitfallTip": "组装多修饰长句时紧盯三处：① funded by... 用过去分词作后置定语；② Although/While 不配 but；③ 主句必须有真谓语 provide 而非分词 providing。",
                    "errorTag": "core:nested_backbone",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g14_1",
                "cardType": "rule",
                "ruleTitleZh": "It is/was...that 强调句剥壳检验法 vs G10 形式主语句",
                "coreFormula": "剥去 It is/was 与 that/who ==> 剩余词零增删即为完整独立句 = 强调句（强调状语也必用 that，禁换 when/where/what）",
                "pitfallSummaryZh": "切勿把强调时间/地点介词短语后的 that 误写为 when/where；切勿混淆强调句与剥壳后剩孤立形容词/分词的形式主语句。",
                "remediationRoute": {
                    "unitId": "G14",
                    "atomId": "atom:clinic:grammar_g14",
                    "stageIndex": 2,
                    "sliceId": "g14_sl1_cleft",
                    "targetHash": "#/foundation/grammar?unit=G14&stage=2",
                    "labelZh": "回看 G14 强调句剥壳检验法切片",
                },
                "variants": [
                    make_variant(
                        "g14_dep1_v1",
                        "下列哪一句在强调介词地点状语时选用了唯一合法的强调句闭合词？",
                        "It was in coastal mangrove nurseries that biologists discovered juvenile fish thriving.",
                        [
                            (
                                "It was in coastal mangrove nurseries where biologists discovered juvenile fish thriving.",
                                "被强调成分已是完整的介词地点状语 in...nurseries（而非单纯先行名词），误用 where 混淆了定从与强调句。",
                                "core:cleft_vs_formal_it",
                            ),
                            (
                                "It was in coastal mangrove nurseries which biologists discovered juvenile fish thriving.",
                                "强调句框架闭合词绝不使用 which，且若作定语从句看则后面主谓宾完整，which 无语法槽位可占。",
                                "core:cleft_vs_formal_it",
                            ),
                            (
                                "It was in coastal mangrove nurseries what biologists discovered juvenile fish thriving.",
                                "what 只能引导缺主宾的名词性从句，放入强调句框架会导致语法彻底崩塌。",
                                "core:cleft_vs_formal_it",
                            ),
                        ],
                        "剥掉 It was 与 that 后，Biologists discovered juvenile fish thriving in coastal mangrove nurseries 完整闭合，连接词锁定 that。",
                        example_sentence="It was in coastal mangrove nurseries that biologists discovered juvenile fish thriving.",
                        example_zh="正是在沿海红树林育苗区，生物学家发现了茁壮成长的幼鱼群。",
                    ),
                    make_variant(
                        "g14_dep1_v2",
                        "用“剥壳检验法”辨析：哪一句属于【G10 形式主语句】而非【G14 强调句】？",
                        "It is widely recognised that early childhood nutrition shapes lifelong metabolic health.",
                        [
                            (
                                "It was targeted nutritional supplementation that reduced rural infant anaemia rates.",
                                "剥去 It was 与 that 后，Targeted nutritional supplementation reduced... 直接成立，属于标准强调主语的强调句。",
                                "core:cleft_vs_formal_it",
                            ),
                            (
                                "It was after three consecutive dry winters that regional reservoirs hit historic lows.",
                                "剥去 It was 与 that 后，时间状语 after...winters 无缝贴回独立句，属于强调时间状语的强调句。",
                                "core:cleft_vs_formal_it",
                            ),
                            (
                                "It was the frontline community nurses who persuaded hesitant families to attend check-ups.",
                                "剥去 It was 与 who 后，The frontline community nurses persuaded... 完整闭合，属于强调人的强调句。",
                                "core:cleft_vs_formal_it",
                            ),
                        ],
                        "抠掉 It is 与 that 后剩下 widely recognised early childhood nutrition shapes...，分词短语悬空无法成句，故 It 为形式主语。",
                        example_sentence="It is widely recognised that early childhood nutrition shapes lifelong metabolic health.",
                        example_zh="人们普遍认识到，儿童早期营养塑造终生代谢健康。",
                    ),
                    make_variant(
                        "g14_dep1_v3",
                        "若要用强调句聚焦复数主语 'strict building codes'（正是严格的抗震建筑规范在地震中保护了校舍），应选？",
                        "It was strict seismic building codes that protected municipal schools during the tremor.",
                        [
                            (
                                "It were strict seismic building codes that protected municipal schools during the tremor.",
                                "强调句引导词 It 永远要求单数系动词 It is 或 It was，绝不随被强调复数名词 codes 变成 It were。",
                                "core:sv_agreement",
                            ),
                            (
                                "It was strict seismic building codes who protected municipal schools during the tremor.",
                                "被强调成分 building codes 为无生命法规事物而非人，强调句连接词必须用 that 而不能用 who。",
                                "core:cleft_vs_formal_it",
                            ),
                            (
                                "It was strict seismic building codes protected municipal schools during the strong tremor.",
                                "漏掉强调句必不可少的连接词 that，导致 was 与 protected 在同一单句内产生双谓语碰撞。",
                                "core:double_verb",
                            ),
                        ],
                        "强调句句首恒用单数过去时 It was，被强调物 codes 后由 that 引出谓语 protected，剥壳还原后语法严整。",
                        example_sentence="It was strict seismic building codes that protected municipal schools during the tremor.",
                        example_zh="正是严格的抗震建筑规范在震动中保护了市立学校。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g14_2",
                "cardType": "rule",
                "ruleTitleZh": "句首否定词/Only 助动词半倒装与多重嵌套长难句三遍剥壳法",
                "coreFormula": "否定词 / Only+状语(从句不倒装!) + 助动词/情态词/be + 主句 S + 实义动词原形/分词  |  三遍剥壳锁唯一主句 S+V",
                "pitfallSummaryZh": "半倒装严禁把实义动词整个搬到主语前，且 did/does 后实义动词必还原原形；组装多修饰长句时严防主句真谓语退化为 -ing 碎句。",
                "remediationRoute": {
                    "unitId": "G14",
                    "atomId": "atom:clinic:grammar_g14",
                    "stageIndex": 2,
                    "sliceId": "g14_sl2_inversion",
                    "targetHash": "#/foundation/grammar?unit=G14&stage=2",
                    "labelZh": "回看 G14 句首助动词半倒装与长难句剥壳切片",
                },
                "variants": [
                    make_variant(
                        "g14_dep2_v1",
                        "下列哪一句严格遵守了『Only + 时间状语从句放句首，从句不倒装、主句半倒装』的黄金边界？",
                        "Only when the laboratory published raw trial data did sceptical clinicians endorse the therapy.",
                        [
                            (
                                "Only when did the laboratory publish raw trial data sceptical clinicians endorsed the therapy.",
                                "倒装位置完全搞反：误在 when 从句内部倒装，却让真正的主句 sceptical clinicians endorsed 保持陈述语序。",
                                "core:partial_inversion",
                            ),
                            (
                                "Only when the laboratory published raw trial data sceptical clinicians did endorse the therapy.",
                                "助动词 did 仍留在主句主语 sceptical clinicians 之后，未能完成句首 Only 要求的疑问句式语序。",
                                "core:partial_inversion",
                            ),
                            (
                                "Only when the laboratory published raw trial data did sceptical clinicians endorsed the therapy.",
                                "主句已提取过去时助动词 did 置于主语前，但主语后的实义动词 endorsed 漏还原为原形 endorse。",
                                "core:partial_inversion",
                            ),
                        ],
                        "when 从句 the laboratory published... 保持正常陈述语序；主句精准提取助动词 did 置于主语前并将 endorse 还原为原形。",
                        example_sentence="Only when the laboratory published raw trial data did sceptical clinicians endorse the therapy.",
                        example_zh="直到实验室公布了原始试验数据，持怀疑态度的临床医生才认可该疗法。",
                    ),
                    make_variant(
                        "g14_dep2_v2",
                        "检查下列四句多重修饰长句，哪一句的主句核心骨架完整闭合（没有沦为无真谓语的分词碎句）？",
                        "Urban wetlands, restored by volunteers who removed invasive reeds for years, now shelter migratory birds.",
                        [
                            (
                                "Urban wetlands, restored by volunteers who removed invasive reeds for years, now sheltering migratory birds.",
                                "双逗号插入语之后误用现在分词 sheltering 充当主句谓语，导致全句缺失唯一主句限定动词。",
                                "core:nested_backbone",
                            ),
                            (
                                "Urban wetlands, restored by volunteers who removed invasive reeds for years, which now shelter migratory birds.",
                                "在主句谓语前多套了一层关系代词 which，致使主句主语 Urban wetlands 悬空失去主句谓语。",
                                "core:nested_backbone",
                            ),
                            (
                                "Urban wetlands, restored by volunteers who removed invasive reeds for years, now shelters migratory birds.",
                                "主句核心主语 wetlands 为复数名词，一般现在时谓语动词误加单数词尾 -s 构成远距主谓不一致。",
                                "core:sv_agreement",
                            ),
                        ],
                        "括掉双逗号内『过去分词 restored... + 定从 who removed...』嵌套修饰后，复数主语 Urban wetlands 精准对接限定谓语 shelter。",
                        example_sentence="Urban wetlands, restored by volunteers who removed invasive reeds for years, now shelter migratory birds.",
                        example_zh="由多年来清理入侵芦苇的志愿者修复的城市湿地，如今为候鸟提供了栖息之所。",
                    ),
                    make_variant(
                        "g14_dep2_v3",
                        "句首放置否定短语 'Under no circumstances'（在任何情况下受试者隐私数据都不得向商业广告商披露），哪句半倒装正确？",
                        "Under no circumstances should confidential patient records be disclosed to commercial advertisers.",
                        [
                            (
                                "Under no circumstances confidential patient records should be disclosed to commercial advertisers.",
                                "否定介词短语 Under no circumstances 置于句首时必须触发主句部分倒装，情态词 should 须移至主语前。",
                                "core:partial_inversion",
                            ),
                            (
                                "Under no circumstances should confidential patient records disclosed to commercial advertisers.",
                                "提取情态词 should 提前后，主语后面漏掉了被动语态必需的原形系动词 be（应为 be disclosed）。",
                                "core:passive_voice",
                            ),
                            (
                                "Under no circumstances be confidential patient records should disclosed to commercial advertisers.",
                                "半倒装只提取第一个助动词或情态动词 should 提前，不能把原形系动词 be 拆到主语前面。",
                                "core:partial_inversion",
                            ),
                        ],
                        "句首否定短语触发半倒装：仅将情态助动词 should 移至主语 confidential patient records 之前，被动原形 be disclosed 留在原位。",
                        example_sentence="Under no circumstances should confidential patient records be disclosed to commercial advertisers.",
                        example_zh="在任何情况下，机密患者档案都不得向商业广告商披露。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊完成高阶长句总演练",
            "descriptionZh": "综合运用强调句、否定/Only 半倒装与多重从句分词嵌套完成 80 句主动输出通关。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Course — G14"),
}


UNITS: List[Dict[str, Any]] = [
    UNIT_G11,
    UNIT_G12,
    UNIT_G13,
    UNIT_G14,
]


# =============================================================================
# Deterministic 80-Item `sentence_builder.json` -> `G01..G14` Anchor Mapping
# =============================================================================
# Covers all 80 itemIds across all 14 canonical V10 L2 Grammar units (`G01..G14`),
# explicitly filling previously unmapped `G02`, `G08`, and `G12` buckets per P1-01.

SENTENCE_BUILDER_GRAMMAR_ANCHORS: Dict[str, str] = {
    # Group 1: sb_core_verbs (G01 SVO backbone, G02 noun/article countability, G03 prep stripping, G04 verb valency)
    "sb_core_verbs_01": "G04",  # depend on (intransitive valency + prep)
    "sb_core_verbs_02": "G04",  # prevent sb from doing (verb valency)
    "sb_core_verbs_03": "G02",  # A lack of sleep (uncountable zero-article & singular agreement)
    "sb_core_verbs_04": "G04",  # deal with (intransitive valency + with)
    "sb_core_verbs_05": "G04",  # focus on doing (prep + gerund object valency)
    "sb_core_verbs_06": "G02",  # Plastic waste / marine life (uncountable) vs a huge negative impact
    "sb_core_verbs_07": "G03",  # Wider use [of clean energy] contributes... (prep bracket & distant S-V)
    "sb_core_verbs_08": "G01",  # Many commuters benefit from... (active SV backbone vs wrong passive)
    "sb_core_verbs_09": "G03",  # resulted [from a lack [of clear communication]] (chained prep phrases)
    "sb_core_verbs_10": "G02",  # invest more money in public transport (uncountable nouns money & transport)

    # Group 2: sb_tense_voice (G05 tense timeline, G06 active/passive & no-passive intransitives, G07/G13)
    "sb_tense_voice_01": "G05",  # have worked ... for five years (present perfect duration)
    "sb_tense_voice_02": "G05",  # moved ... three years ago (past simple specific point)
    "sb_tense_voice_03": "G05",  # has changed ... over the past ten years (present perfect trend)
    "sb_tense_voice_04": "G06",  # has been postponed until (present perfect passive)
    "sb_tense_voice_05": "G05",  # used to drive ..., but now I take ... (past vs present timeline)
    "sb_tense_voice_06": "G13",  # People tend to make ... (academic epistemic hedging tendency)
    "sb_tense_voice_07": "G06",  # is designed to help ... (objective passive construction)
    "sb_tense_voice_08": "G06",  # is currently being repaired (present continuous passive)
    "sb_tense_voice_09": "G06",  # A funding shortage occurred (intransitive no-passive red line)
    "sb_tense_voice_10": "G07",  # is used to getting up early (preposition to + -ing non-finite)

    # Group 3: sb_clauses_mod (G03 post-modifier S-V, G07 non-finite, G08 comma-splice cure, G09 relative, G10 noun clause)
    "sb_clauses_mod_01": "G09",  # a designer who has ... (restrictive relative clause)
    "sb_clauses_mod_02": "G09",  # ..., which greatly reduced ... (non-restrictive relative clause, no that)
    "sb_clauses_mod_03": "G09",  # Office workers who sit ... are ... (embedded relative clause + main verb)
    "sb_clauses_mod_04": "G09",  # the small hotel where I stayed ... (relative adverb where vs which)
    "sb_clauses_mod_05": "G03",  # The data [collected in this study] show ... (stripping modifier to lock main V)
    "sb_clauses_mod_06": "G07",  # Residents living near the airport ... (active -ing post-modifier vs -ed)
    "sb_clauses_mod_07": "G10",  # the fact that ... (appositive noun clause)
    "sb_clauses_mod_08": "G10",  # What really impressed me was ... (what subject noun clause)
    "sb_clauses_mod_09": "G08",  # ..., saving the team hours (curing comma splice at clause boundary)
    "sb_clauses_mod_10": "G10",  # Whether this new policy works depends on ... (whether subject noun clause)

    # Group 4: sb_contrast_logic (G02 pronoun agreement, G08 parallel coordination, G11 adverbial clauses, G12 double comparative)
    "sb_contrast_logic_01": "G11",  # Although ..., ... (concession clause, zero but)
    "sb_contrast_logic_02": "G11",  # Despite + noun phrase, ... (concession prep vs conjunction)
    "sb_contrast_logic_03": "G02",  # donate old books ... instead of throwing them away (plural pronoun agreement)
    "sb_contrast_logic_04": "G08",  # not only improves ..., but also helps ... (parallel coordinate structure)
    "sb_contrast_logic_05": "G11",  # ..., whereas ... (symmetric contrast adverbial clause)
    "sb_contrast_logic_06": "G11",  # While ..., ... (concession background vs main-clause weight)
    "sb_contrast_logic_07": "G11",  # because of + noun phrase (causal prep vs because clause)
    "sb_contrast_logic_08": "G11",  # Unless you practice ..., ... (negative conditional clause)
    "sb_contrast_logic_09": "G11",  # ... so that more students can ... (purpose adverbial clause)
    "sb_contrast_logic_10": "G12",  # The earlier ..., the calmer ... (correlative comparative construction)

    # Group 5: sb_it_patterns (G01 There be + N + doing, G07 gerund idioms, G10 formal it & noun clauses, G12 degree + comparative, G13 hedging)
    "sb_it_patterns_01": "G07",  # It is worth spending ... (non-finite -ing pattern)
    "sb_it_patterns_02": "G10",  # It usually takes ... to build ... (formal subject It takes...to do)
    "sb_it_patterns_03": "G10",  # The main reason why ... is that ... (predicative that-clause, no because)
    "sb_it_patterns_04": "G07",  # ended up spending ... (non-finite -ing complement)
    "sb_it_patterns_05": "G12",  # makes it much easier for people to switch (much + comparative degree modifier)
    "sb_it_patterns_06": "G10",  # It is widely believed that ... (formal subject It is + done + that-clause)
    "sb_it_patterns_07": "G10",  # It is necessary to leave ... (formal subject It is + adj + to do)
    "sb_it_patterns_08": "G07",  # have trouble remembering ... (non-finite -ing after trouble/difficulty)
    "sb_it_patterns_09": "G13",  # it seems that users prefer ... (epistemic hedging vs over-absolute claim)
    "sb_it_patterns_10": "G01",  # There is no point arguing ... (There be single finite verb + -ing)

    # Group 6: sb_workplace_daily (G05 tense pair, G08 FANBOYS boundary, G10 whether, G11 conditional/concession, G12 comparative, G13 modal)
    "sb_workplace_daily_01": "G10",  # check if/whether you received ... (whether/if object noun clause)
    "sb_workplace_daily_02": "G13",  # Perhaps we could run a small test ... (tentative modal hedging)
    "sb_workplace_daily_03": "G05",  # So far, we have finished ... and are now ... (perfect + continuous timeline)
    "sb_workplace_daily_04": "G11",  # While outsourcing can save ..., it may ... (While concession without but)
    "sb_workplace_daily_05": "G13",  # could we move tomorrow afternoon's call ... (polite modal request)
    "sb_workplace_daily_06": "G12",  # due to supply chain delays rather than weaker demand (comparative contrast)
    "sb_workplace_daily_07": "G08",  # I understand your concern, but I think ... (FANBOYS comma + but boundary)
    "sb_workplace_daily_08": "G08",  # I can't make it ..., but I'd be happy to ... (FANBOYS coordinate clauses)
    "sb_workplace_daily_09": "G11",  # As long as we clarify ..., we can avoid ... (real conditional present-for-future)
    "sb_workplace_daily_10": "G11",  # Please feel free to let me know if ... (real conditional if-clause)

    # Group 7: sb_modals_valency (G01 single finite verb, G04 verb valency & to do vs doing, G07 non-finite condensers)
    "sb_modals_valency_01": "G04",  # suggested booking ... to avoid waiting (verb + doing valency)
    "sb_modals_valency_02": "G07",  # Walking briskly ... helps ... without hurting (gerund subject & prep + -ing)
    "sb_modals_valency_03": "G07",  # Written in plain language, this guide ... (fronted past participle -ed)
    "sb_modals_valency_04": "G04",  # allow employees to balance ... (allow/enable sb to do valency)
    "sb_modals_valency_05": "G04",  # try clearing ... and remember to save ... (to do vs doing object division)
    "sb_modals_valency_06": "G04",  # discussed the new plan / replied to all client emails (transitive vs intransitive)
    "sb_modals_valency_07": "G04",  # explain this expense rule to the new members (explain sth to sb valency)
    "sb_modals_valency_08": "G01",  # left twenty minutes early to avoid ... (single finite verb + downgraded purpose)
    "sb_modals_valency_09": "G04",  # considering moving / afford to do (consider doing vs afford to do)
    "sb_modals_valency_10": "G07",  # looking forward to meeting ... (prep to + -ing non-finite)

    # Group 8: sb_cond_compare (G13 past modals & counterfactual subjunctives, G14 cleft & fronted partial inversion)
    "sb_cond_compare_01": "G13",  # must have already left (high-certainty past modal deduction)
    "sb_cond_compare_02": "G13",  # should have backed up (past modal critique/regret)
    "sb_cond_compare_03": "G13",  # can't have attended (negative past modal deduction)
    "sb_cond_compare_04": "G13",  # If the train ran ..., more commuters would leave ... (present counterfactual)
    "sb_cond_compare_05": "G13",  # If I were in your shoes, I would test ... (present counterfactual were)
    "sb_cond_compare_06": "G13",  # If we had booked ..., we could have saved ... (past counterfactual)
    "sb_cond_compare_07": "G14",  # It was timely communication ... that fixed ... (cleft sentence + removal test)
    "sb_cond_compare_08": "G14",  # Not only did the automated workflow cut ... (fronted negative partial inversion)
    "sb_cond_compare_09": "G14",  # Only by changing ... can we cut ... (Only + adverbial partial inversion)
    "sb_cond_compare_10": "G13",  # Would you mind moving ... (polite modal subjunctive request)
}

__all__ = [
    "SHARD_ID",
    "TARGET_PACK_KEY",
    "UNITS",
    "SENTENCE_BUILDER_GRAMMAR_ANCHORS",
]
